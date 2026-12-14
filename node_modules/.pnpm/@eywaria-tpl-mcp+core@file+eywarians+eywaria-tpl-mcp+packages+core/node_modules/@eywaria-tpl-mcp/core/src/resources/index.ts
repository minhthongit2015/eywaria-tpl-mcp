import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerResources(server: McpServer): void {
  server.resource('config', 'config://app', async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: 'application/json',
        text: JSON.stringify(
          {
            name: 'eywaria-tpl-mcp',
            version: '1.0.0',
            environment: process.env.NODE_ENV ?? 'development',
          },
          null,
          2,
        ),
      },
    ],
  }));
}
