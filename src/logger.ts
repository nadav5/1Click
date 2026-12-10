import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  // Never log secrets that may appear in env-derived objects.
  redact: ['*.apiKey', '*.token', '*.ANTHROPIC_API_KEY', '*.TELEGRAM_BOT_TOKEN', '*.OPENAI_API_KEY'],
});
