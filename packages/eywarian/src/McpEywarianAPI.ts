import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { mcpCoreAPI, type McpCoreAPI } from '@eywaria-tpl-mcp/core';

/**
 * The contract this MCP server exposes to the Eywaria ecosystem through `eywarian.api`.
 *
 * Core-owned capabilities live on the short `core` branch and are the *same*
 * instance the transport adapter reads — the proxy wraps it rather than
 * reimplementing it, so the Eywaria platform and an MCP client never see two
 * different servers.
 */
export interface McpEywarianAPI {
  core: McpCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const mcpEywarianAPI = materializeAPI<McpEywarianAPI>({
  core: mcpCoreAPI,
});
