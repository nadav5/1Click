import path from 'node:path';
import { ClaudeAgent, FakeAgent, NoKeyAgent } from './agent.js';
import type { Config } from './config.js';
import { openDb, now, type DB } from './db.js';
import { Gateway } from './gateway.js';
import { logger } from './logger.js';
import type { AgentRunner, Channel, InboundMessage } from './types.js';

export interface App {
  db: DB;
  gateway: Gateway;
  channels: Map<string, Channel>;
  start(): Promise<void>;
  stop(): Promise<void>;
  /** Resolves when all in-flight turns have finished. */
  idle(): Promise<void>;
}

export interface AppOptions {
  agent?: AgentRunner;
  channels?: Channel[];
  dbFile?: string;
}

export function buildApp(config: Config, opts: AppOptions = {}): App {
  const db = openDb(opts.dbFile ?? path.join(config.JARVIS_DATA_DIR, 'jarvis.sqlite'));
  const channels = new Map<string, Channel>();
  for (const c of opts.channels ?? []) channels.set(c.name, c);

  let agent: AgentRunner;
  if (opts.agent) agent = opts.agent;
  else if (config.JARVIS_FAKE_AGENT) agent = new FakeAgent();
  else if (!config.ANTHROPIC_API_KEY) agent = new NoKeyAgent();
  else agent = new ClaudeAgent({ config, db, mcpServers: {} });

  const inflight = new Set<Promise<void>>();
  const gateway = new Gateway({
    agent,
    channels,
    isOwner: (m: InboundMessage) => m.chatKey.startsWith('cli:'),
    onTurn: (chatKey, role, text) => {
      db.prepare('INSERT INTO turns(chat_key, role, text, ts) VALUES(?,?,?,?)').run(chatKey, role, text, now());
    },
  });

  const dispatch = (m: InboundMessage) => {
    const p = gateway.handle(m).finally(() => inflight.delete(p));
    inflight.add(p);
  };

  return {
    db,
    gateway,
    channels,
    async start() {
      for (const ch of channels.values()) {
        await ch.start(dispatch);
        logger.info({ channel: ch.name }, 'channel started');
      }
    },
    async stop() {
      for (const ch of channels.values()) await ch.stop();
      db.close();
    },
    async idle() {
      while (inflight.size) await Promise.allSettled([...inflight]);
    },
  };
}
