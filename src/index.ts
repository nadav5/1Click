import { buildApp } from './app.js';
import { CliChannel } from './channels/cli.js';
import { loadConfig } from './config.js';
import { logger } from './logger.js';

async function main() {
  const config = loadConfig();
  const cliMode = process.argv.includes('--cli');
  let app: ReturnType<typeof buildApp> | undefined;
  const channels = [];
  if (cliMode) {
    channels.push(
      new CliChannel(process.stdin, process.stdout, () => {
        void app?.idle().then(() => app?.stop()).then(() => process.exit(0));
      }),
    );
  }
  app = buildApp(config, { channels });
  await app.start();
  if (!cliMode && app.channels.size === 0) {
    logger.warn('no channels configured; use --cli or set channel credentials');
  }
  const shutdown = () => void app?.stop().finally(() => process.exit(0));
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  logger.fatal({ err }, 'fatal');
  process.exit(1);
});
