/** A chat is identified globally by "<channel>:<id>", e.g. "telegram:123", "whatsapp:self", "cli:local". */
export type ChatKey = string;

export interface Attachment {
  kind: 'image' | 'pdf' | 'text';
  mime: string;
  /** base64 for image/pdf; raw text for text */
  data: string;
  name?: string;
}

export interface InboundMessage {
  chatKey: ChatKey;
  /** Channel-specific sender id, already authenticated as the owner by the channel layer is NOT assumed: gateway re-checks. */
  senderId: string;
  text: string;
  attachments?: Attachment[];
}

export interface Channel {
  readonly name: string;
  start(onMessage: (m: InboundMessage) => void): Promise<void>;
  stop(): Promise<void>;
  /** Send a text to the given chat key (must belong to this channel). */
  send(chatKey: ChatKey, text: string): Promise<void>;
  /** Hint that the agent is working (typing indicator). Optional. */
  typing?(chatKey: ChatKey): Promise<void>;
}

/** What the agent runtime yields back to the gateway. */
export type AgentEvent =
  | { type: 'text'; text: string }
  | { type: 'tool'; name: string }
  | { type: 'done'; sessionId?: string; costUsd?: number }
  | { type: 'error'; message: string };

export interface AgentRunInput {
  chatKey: ChatKey;
  text: string;
  attachments?: Attachment[];
  /** True when triggered by the scheduler rather than a live owner message. */
  scheduled?: boolean;
}

export interface AgentRunner {
  run(input: AgentRunInput): AsyncIterable<AgentEvent>;
}
