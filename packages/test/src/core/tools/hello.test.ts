import { describe, it, expect } from 'vitest';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { helloTool } from '@eywaria-tpl-mcp/core/tools';

type HelloHandler = (args: { name: string }) => Promise<{
  content: Array<{ type: string; text: string }>;
}>;

describe('hello tool', () => {
  it('should greet with the given name', async () => {
    let handler: HelloHandler | undefined;

    // Capture the real handler registered by `helloTool` instead of
    // re-implementing its logic, so the test exercises the actual code.
    const fakeServer = {
      tool: (_name: string, _description: string, _schema: unknown, cb: HelloHandler) => {
        handler = cb;
      },
    } as unknown as McpServer;

    helloTool(fakeServer);

    expect(handler).toBeDefined();

    const result = await handler!({ name: 'World' });

    expect(result.content).toEqual([
      { type: 'text', text: 'Hello, World! Welcome to the MCP server.' },
    ]);
  });
});
