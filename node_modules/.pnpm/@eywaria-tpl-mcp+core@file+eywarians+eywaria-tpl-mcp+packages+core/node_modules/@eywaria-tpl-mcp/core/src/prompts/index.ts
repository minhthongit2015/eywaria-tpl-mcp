import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

export function registerPrompts(server: McpServer): void {
  server.prompt(
    'review-code',
    'Generate a code review prompt',
    {
      language: z.string().describe('Programming language'),
      code: z.string().describe('Code to review'),
    },
    ({ language, code }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Please review the following ${language} code for bugs, performance issues, and best practices:\n\n\`\`\`${language}\n${code}\n\`\`\``,
          },
        },
      ],
    }),
  );
}
