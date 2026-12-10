import { z } from 'zod';

const bool = (def: boolean) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : /^(1|true|yes|on)$/i.test(v)));

const list = z
  .string()
  .optional()
  .transform((v) =>
    (v ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

const int = (def: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : Number.parseInt(v, 10)))
    .pipe(z.number().int().positive());

const schema = z.object({
  ANTHROPIC_API_KEY: z.string().optional(),
  JARVIS_MODEL: z.string().optional(),
  OWNER_TELEGRAM_ID: z.string().optional(),
  OWNER_WHATSAPP_NUMBER: z.string().optional(),
  WHATSAPP_MODE: z.enum(['self', 'dedicated']).default('self'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  WHISPER_BASE_URL: z.string().default('https://api.openai.com/v1'),
  WHISPER_MODEL: z.string().default('whisper-1'),
  CODE_WORKSPACES_ROOT: z.string().optional(),
  CLAUDE_CODE_REQUIRE_CONFIRM: bool(true),
  AUTO_APPROVE_RECIPIENTS: list,
  RATE_LIMIT_PER_MINUTE: int(20),
  OUTBOUND_LIMIT_PER_HOUR: int(30),
  TZ: z.string().default('Asia/Jerusalem'),
  JARVIS_DATA_DIR: z.string().default('./data'),
  JARVIS_MCP_CONFIG: z.string().default('config/mcp.json'),
  JARVIS_MCP_ENABLE: list,
  MORNING_BRIEF_CRON: z.string().default('30 7 * * *'),
  MORNING_BRIEF_CITY: z.string().default('Tel Aviv'),
  LOG_LEVEL: z.string().default('info'),
  JARVIS_FAKE_AGENT: bool(false),
  CONFIRM_TIMEOUT_SEC: int(300),
});

export type Config = z.infer<typeof schema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid configuration: ${msg}`);
  }
  return parsed.data;
}

/** Strip everything but digits from a phone number / JID user part. */
export function digits(s: string | undefined | null): string {
  return (s ?? '').replace(/\D/g, '');
}
