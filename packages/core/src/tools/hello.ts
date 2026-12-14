import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

export function helloTool(server: McpServer): void {
  server.tool(
    'hello',
    'Say hello to someone',
    { name: z.string().describe('Name to greet') },
    async ({ name }) => ({
      content: [{ type: 'text', text: `Hello, ${name}! Welcome to the MCP server.` }],
    }),
  );
}
