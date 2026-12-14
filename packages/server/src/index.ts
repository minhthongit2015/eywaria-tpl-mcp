import 'dotenv/config';
import { createLogger, mcpCoreAPI } from '@eywaria-tpl-mcp/core';
import { McpServerApp } from './McpServerApp.js';

const config = mcpCoreAPI.getConfig();
const logger = createLogger(config.logLevel);

async function main(): Promise<void> {
  const app = new McpServerApp(config, logger);

  // From source (`pnpm dev`): signals clean up and, on a terminal, Ctrl+R restarts. Development
  // mode writes its own lines to stderr, so the stdio transport's stdout stays protocol-only. The
  // import is dynamic so the bundle never carries development tooling.
  if (new URL('.', import.meta.url).pathname.endsWith('/src/')) {
    const { runInDevelopment } = await import('@eywaria-libs/eywarian-vite/dev-mode');
    runInDevelopment(app, { name: 'mcp-server', hot: Reflect.get(import.meta, 'hot') });
    return;
  }

  await app.start();
  const shutdown = (): void => {
    void app.stop().finally(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error: unknown) => {
  logger.error('Fatal error:', error);
  process.exit(1);
});
