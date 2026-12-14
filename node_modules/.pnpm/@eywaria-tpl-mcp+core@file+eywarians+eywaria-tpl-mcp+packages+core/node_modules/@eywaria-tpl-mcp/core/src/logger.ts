import type { ServerConfig } from './types.js';

type LogLevel = ServerConfig['logLevel'];

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

export interface Logger {
  debug(...args: unknown[]): void;
  info(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
}

/**
 * Creates a leveled logger gated by `LOG_LEVEL`.
 *
 * All output goes to stderr (`console.error`) so it never corrupts the
 * stdout JSON-RPC stream used by the stdio transport.
 */
export function createLogger(level: LogLevel): Logger {
  const threshold = LEVEL_WEIGHT[level];

  const log = (messageLevel: LogLevel, args: unknown[]): void => {
    if (LEVEL_WEIGHT[messageLevel] < threshold) return;
    console.error(`[${messageLevel}]`, ...args);
  };

  return {
    debug: (...args) => log('debug', args),
    info: (...args) => log('info', args),
    warn: (...args) => log('warn', args),
    error: (...args) => log('error', args),
  };
}
