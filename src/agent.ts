import { query, type Options, type SDKUserMessage, type McpServerConfig, type CanUseTool } from '@anthropic-ai/claude-agent-sdk';
import type { Config } from './config.js';
import type { DB } from './db.js';
import { now } from './db.js';
import { buildSystemPrompt } from './persona.js';
import type { AgentEvent, AgentRunInput, AgentRunner, Attachment } from './types.js';
import { logger } from './logger.js';

export type QueryFn = typeof query;

export interface ClaudeAgentDeps {
  config: Config;
  db: DB;
  /** In-process + external MCP servers. */
  mcpServers: Record<string, McpServerConfig>;
  canUseTool?: CanUseTool;
  /** Extra text appended to the system prompt each run (memory etc). */
  contextProvider?: () => string;
  queryFn?: QueryFn;
}

function contentBlocks(text: string, attachments: Attachment[]) {
  const blocks: unknown[] = [];
  for (const a of attachments) {
    if (a.kind === 'image') {
      blocks.push({ type: 'image', source: { type: 'base64', media_type: a.mime, data: a.data } });
    } else if (a.kind === 'pdf') {
      blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: a.data } });
    } else {
      blocks.push({ type: 'text', text: `<attachment name="${a.name ?? 'file'}">\n${a.data}\n</attachment>` });
    }
  }
  blocks.push({ type: 'text', text: text || '(ללא טקסט)' });
  return blocks;
}

export function buildPrompt(input: AgentRunInput): string | AsyncIterable<SDKUserMessage> {
  if (!input.attachments?.length) return input.text;
  const msg = {
    type: 'user',
    parent_tool_use_id: null,
    message: { role: 'user', content: contentBlocks(input.text, input.attachments) },
  } as unknown as SDKUserMessage;
  return (async function* () {
    yield msg;
  })();
}

export class ClaudeAgent implements AgentRunner {
  constructor(private deps: ClaudeAgentDeps) {}

  private getSession(chatKey: string): string | undefined {
    const row = this.deps.db.prepare('SELECT session_id FROM sessions WHERE chat_key = ?').get(chatKey) as
      | { session_id: string }
      | undefined;
    return row?.session_id;
  }

  private saveSession(chatKey: string, sessionId: string) {
    this.deps.db
      .prepare(
        'INSERT INTO sessions(chat_key, session_id, updated_at) VALUES(?,?,?) ON CONFLICT(chat_key) DO UPDATE SET session_id=excluded.session_id, updated_at=excluded.updated_at',
      )
      .run(chatKey, sessionId, now());
  }

  async *run(input: AgentRunInput): AsyncGenerator<AgentEvent> {
    const { config, mcpServers, canUseTool } = this.deps;
    const q = this.deps.queryFn ?? query;
    const resume = this.getSession(input.chatKey);
    const options: Options = {
      systemPrompt: buildSystemPrompt(this.deps.contextProvider?.() ?? ''),
      mcpServers,
      // Built-in coding tools are NOT exposed to chat; only web lookups. Everything else goes through MCP tools.
      tools: ['WebSearch', 'WebFetch'],
      canUseTool,
      maxTurns: 25,
      settingSources: [],
      ...(config.JARVIS_MODEL ? { model: config.JARVIS_MODEL } : {}),
      ...(resume ? { resume } : {}),
    };
    // allowedTools bypasses canUseTool; list only our trusted in-process server (its tools self-gate).
    options.allowedTools = ['WebSearch', 'WebFetch', ...Object.keys(mcpServers).filter((n) => n === 'jarvis').map((n) => `mcp__${n}__*`)];

    try {
      let sessionId: string | undefined;
      for await (const msg of q({ prompt: buildPrompt(input), options })) {
        if (msg.type === 'assistant') {
          for (const block of msg.message.content) {
            if (block.type === 'text' && block.text) yield { type: 'text', text: block.text };
            else if (block.type === 'tool_use') yield { type: 'tool', name: block.name };
          }
        } else if (msg.type === 'result') {
          sessionId = msg.session_id;
          if (sessionId) this.saveSession(input.chatKey, sessionId);
          if (msg.subtype !== 'success') {
            yield { type: 'error', message: `agent ended: ${msg.subtype}` };
          }
          yield { type: 'done', sessionId, costUsd: msg.total_cost_usd };
          return;
        }
      }
      yield { type: 'done', sessionId };
    } catch (err) {
      logger.error({ err }, 'agent run failed');
      yield { type: 'error', message: err instanceof Error ? err.message : String(err) };
    }
  }
}

/** Deterministic stand-in used for smoke tests and when no API key is configured. */
export class FakeAgent implements AgentRunner {
  async *run(input: AgentRunInput): AsyncGenerator<AgentEvent> {
    yield { type: 'text', text: `echo: ${input.text}` };
    yield { type: 'done' };
  }
}

export class NoKeyAgent implements AgentRunner {
  // eslint-disable-next-line require-yield
  async *run(): AsyncGenerator<AgentEvent> {
    yield { type: 'error', message: 'ANTHROPIC_API_KEY לא הוגדר — ראה README (מה אתה צריך לעשות).' };
  }
}
