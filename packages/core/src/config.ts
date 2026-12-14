import type { ServerConfig } from './types.js';

const LOG_LEVELS: ServerConfig['logLevel'][] = ['debug', 'info', 'warn', 'error'];

/**
 * `MCP_TRANSPORT` decides when it is set. Unset, a `PORT` means a host runs the server (Render, a
 * container): nobody is on its stdin there and the host waits for the port, so it serves HTTP; with
 * neither it is a local process a desktop MCP client talks to over stdio.
 */
function parseTransport(
  value: string | undefined,
  hostPort: string | undefined,
): ServerConfig['transport'] {
  if (value === 'http' || value === 'stdio') return value;
  return hostPort === undefined || hostPort.length === 0 ? 'stdio' : 'http';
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
    transport: parseTransport(process.env.MCP_TRANSPORT, process.env.PORT),
    // A host that runs the server names its port in PORT; MCP_HTTP_PORT, set by `start:http`, wins locally.
    httpPort: parseHttpPort(process.env.MCP_HTTP_PORT ?? process.env.PORT),
    logLevel: parseLogLevel(process.env.LOG_LEVEL),
  };
}
