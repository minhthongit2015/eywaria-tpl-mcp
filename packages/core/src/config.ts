import type { ServerConfig } from './types.js';

const LOG_LEVELS: ServerConfig['logLevel'][] = ['debug', 'info', 'warn', 'error'];

function parseTransport(value: string | undefined): ServerConfig['transport'] {
  return value === 'http' ? 'http' : 'stdio';
}

function parseLogLevel(value: string | undefined): ServerConfig['logLevel'] {
  return (LOG_LEVELS as string[]).includes(value ?? '')
    ? (value as ServerConfig['logLevel'])
    : 'info';
}

function parseHttpPort(value: string | undefined): number {
  const parsed = parseInt(value ?? '4320', 10);
  return Number.isNaN(parsed) ? 4320 : parsed;
}

/**
 * Loads and validates server configuration from environment variables.
 */
export function loadConfig(): ServerConfig {
  return {
    transport: parseTransport(process.env.MCP_TRANSPORT),
    // A host that runs the server names its port in PORT; MCP_HTTP_PORT, set by `start:http`, wins locally.
    httpPort: parseHttpPort(process.env.MCP_HTTP_PORT ?? process.env.PORT),
    logLevel: parseLogLevel(process.env.LOG_LEVEL),
  };
}
