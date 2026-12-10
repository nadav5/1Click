import type { AgentRunner, Channel, ChatKey, InboundMessage } from './types.js';
import { logger } from './logger.js';

export interface GatewayDeps {
  agent: AgentRunner;
  channels: Map<string, Channel>;
  /** Final authority on who may talk to the agent. */
  isOwner: (m: InboundMessage) => boolean;
  /** Optional pre-handlers (confirmations, rate limits). Return true if the message was consumed. */
  intercept?: (m: InboundMessage) => boolean | Promise<boolean>;
  onTurn?: (chatKey: ChatKey, role: 'user' | 'assistant', text: string) => void;
  /** Wrap an agent run so tools know which chat they serve. */
  runInContext?: <T>(chatKey: ChatKey, fn: () => Promise<T>) => Promise<T>;
}

export function channelOf(chatKey: ChatKey): string {
  return chatKey.split(':', 1)[0] ?? '';
}

export class Gateway {
  private queues = new Map<ChatKey, Promise<void>>();

  constructor(private deps: GatewayDeps) {}

  /** Entry point for channels. Never throws. */
  async handle(m: InboundMessage): Promise<void> {
    try {
      if (!this.deps.isOwner(m)) {
        logger.warn({ chatKey: m.chatKey, sender: m.senderId }, 'rejected non-owner message');
        return;
      }
      if (this.deps.intercept && (await this.deps.intercept(m))) return;
      // Serialise turns per chat; different chats run concurrently.
      const prev = this.queues.get(m.chatKey) ?? Promise.resolve();
      const next = prev.then(() => this.process(m)).catch((err) => logger.error({ err }, 'turn failed'));
      this.queues.set(m.chatKey, next);
      await next;
      if (this.queues.get(m.chatKey) === next) this.queues.delete(m.chatKey);
    } catch (err) {
      logger.error({ err }, 'gateway.handle failed');
    }
  }

  async reply(chatKey: ChatKey, text: string): Promise<void> {
    const ch = this.deps.channels.get(channelOf(chatKey));
    if (!ch) {
      logger.warn({ chatKey }, 'no channel for reply');
      return;
    }
    await ch.send(chatKey, text);
  }

  /** Run the agent and return the concatenated reply text (used by scheduler as well). */
  async runAgent(chatKey: ChatKey, text: string, opts: { scheduled?: boolean; attachments?: InboundMessage['attachments'] } = {}): Promise<string> {
    const exec = async () => {
      const parts: string[] = [];
      let error: string | undefined;
      for await (const ev of this.deps.agent.run({ chatKey, text, attachments: opts.attachments, scheduled: opts.scheduled })) {
        if (ev.type === 'text') parts.push(ev.text);
        else if (ev.type === 'error') error = ev.message;
      }
      const out = parts.join('\n\n').trim();
      if (error && !out) return `⚠️ שגיאה: ${error}`;
      return error ? `${out}\n\n⚠️ ${error}` : out || '…';
    };
    return this.deps.runInContext ? this.deps.runInContext(chatKey, exec) : exec();
  }

  private async process(m: InboundMessage): Promise<void> {
    const ch = this.deps.channels.get(channelOf(m.chatKey));
    void ch?.typing?.(m.chatKey)?.catch(() => undefined);
    this.deps.onTurn?.(m.chatKey, 'user', m.text);
    const reply = await this.runAgent(m.chatKey, m.text, { attachments: m.attachments });
    this.deps.onTurn?.(m.chatKey, 'assistant', reply);
    await this.reply(m.chatKey, reply);
  }
}
