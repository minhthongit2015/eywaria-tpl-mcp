import type { ServerConfig } from './types.js';

/** What the server reports about itself when the Eywaria server asks. */
export interface McpStatusSnapshot {
  status: 'ok';
  transport: ServerConfig['transport'];
  startedAt: string;
  uptimeSeconds: number;
  toolNames: readonly string[];
}

/**
 * Every transport-independent capability this MCP server owns, as one contract.
 *
 * The stdio/HTTP adapter reaches product behaviour only through the exported
 * instance of this interface, and the Eywarian API exposes that same instance
 * under its `core` branch — so an MCP client and the Eywaria server see one
 * server, not two views of it.
 */
export interface McpCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  getConfig(): ServerConfig;
  /** @eywariaEffect read */
  listToolNames(): readonly string[];
  /** @eywariaEffect read */
  getStatus(): McpStatusSnapshot;
}
