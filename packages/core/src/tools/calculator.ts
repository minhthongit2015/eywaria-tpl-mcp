import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

export function calculatorTool(server: McpServer): void {
  server.tool(
    'calculate',
    'Perform basic arithmetic',
    {
      operation: z.enum(['add', 'subtract', 'multiply', 'divide']).describe('Math operation'),
      a: z.number().describe('First number'),
      b: z.number().describe('Second number'),
    },
    async ({ operation, a, b }) => {
      let result: number;

      switch (operation) {
        case 'add':
          result = a + b;
          break;
        case 'subtract':
          result = a - b;
          break;
        case 'multiply':
          result = a * b;
          break;
        case 'divide':
          if (b === 0) {
            return { content: [{ type: 'text', text: 'Error: Division by zero' }], isError: true };
          }
          result = a / b;
          break;
      }

      return {
        content: [{ type: 'text', text: `${a} ${operation} ${b} = ${result}` }],
      };
    },
  );
}
