import readline from 'node:readline';
import type { Channel, ChatKey, InboundMessage } from '../types.js';

export const CLI_CHAT: ChatKey = 'cli:local';

export class CliChannel implements Channel {
  readonly name = 'cli';
  private rl?: readline.Interface;

  constructor(
    private input: NodeJS.ReadableStream = process.stdin,
    private output: NodeJS.WritableStream = process.stdout,
    private onClose?: () => void,
  ) {}

  async start(onMessage: (m: InboundMessage) => void): Promise<void> {
    this.rl = readline.createInterface({ input: this.input, output: this.output, terminal: false });
    const tty = (this.input as NodeJS.ReadStream).isTTY;
    if (tty) this.output.write('Jarvis CLI — כתוב הודעה (Ctrl+D ליציאה)\n> ');
    this.rl.on('line', (line) => {
      const text = line.trim();
      if (text) onMessage({ chatKey: CLI_CHAT, senderId: 'local', text });
    });
    this.rl.on('close', () => this.onClose?.());
  }

  async stop(): Promise<void> {
    this.rl?.close();
  }

  async send(_chatKey: ChatKey, text: string): Promise<void> {
    this.output.write(`${text}\n`);
  }
}
