import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerTools, registerResources, registerPrompts } from '@eywaria-tpl-mcp/core';

export function createServer(): McpServer {
  const server = new McpServer({
    name: 'eywaria-tpl-mcp',
    version: '1.0.0',
  });

  registerTools(server);
  registerResources(server);
  registerPrompts(server);

  return server;
}
