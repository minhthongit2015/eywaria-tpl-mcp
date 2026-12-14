import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { helloTool } from './hello.js';
import { calculatorTool } from './calculator.js';

/**
 * The tools this server registers, named once.
 *
 * The list is declared here rather than derived from the SDK because
 * `McpServer` does not expose its registry — and a status read that reported a
 * different set from the one actually registered would be worse than none.
 * Add a tool below and to `registerTools` in the same edit.
 */
export { helloTool } from './hello.js';
export { calculatorTool } from './calculator.js';

export const TOOL_NAMES = ['hello', 'calculator'] as const;

export function registerTools(server: McpServer): void {
  helloTool(server);
  calculatorTool(server);
}
