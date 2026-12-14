import { loadConfig } from './config.js';
import { TOOL_NAMES } from './tools/index.js';
import type { ServerConfig } from './types.js';
import type { McpCoreAPI, McpStatusSnapshot } from './McpCoreAPI.js';

/**
 * The one owner of this server's configuration and capability inventory.
 *
 * Configuration is read once, at construction: an MCP server that re-read the
 * environment per call could answer two requests with two different transports.
 */
export class McpCoreService implements McpCoreAPI {
  readonly #config: ServerConfig;
  readonly #startedAt: Date;

  constructor(config: ServerConfig = loadConfig(), startedAt: Date = new Date()) {
    this.#config = config;
    this.#startedAt = startedAt;
  }

  ping(): string {
    return 'pong';
  }

  getConfig(): ServerConfig {
    return this.#config;
  }

  listToolNames(): readonly string[] {
    return TOOL_NAMES;
  }

  getStatus(): McpStatusSnapshot {
    return {
      status: 'ok',
      transport: this.#config.transport,
      startedAt: this.#startedAt.toISOString(),
      uptimeSeconds: Math.max(0, (Date.now() - this.#startedAt.getTime()) / 1000),
      toolNames: TOOL_NAMES,
    };
  }
}

/** The one instance the adapter and the Eywaria definition both read. */
export const mcpCoreAPI: McpCoreAPI = new McpCoreService();
