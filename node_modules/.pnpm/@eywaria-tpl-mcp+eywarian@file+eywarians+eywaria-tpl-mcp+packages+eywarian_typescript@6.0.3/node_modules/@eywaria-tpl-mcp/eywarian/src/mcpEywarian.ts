import { defineEywarian } from '@eywaria/eywarian-core';
import { mcpEywarianAPI, type McpEywarianAPI } from './McpEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './mcpEywarianEcosystem.js';

export interface McpEywarianPrivateFields {
  templateId: string;
}

export const mcpEywarianRuntimeSummary = {
  id: 'eywaria-tpl-mcp',
  name: 'MCP Server',
  description: 'Model Context Protocol server exposed to the Eywaria ecosystem.',
} as const;

export const mcpEywarianDef = defineEywarian<McpEywarianPrivateFields, McpEywarianAPI>({
  id: mcpEywarianRuntimeSummary.id,
  info: {
    name: mcpEywarianRuntimeSummary.name,
    description: mcpEywarianRuntimeSummary.description,
  },
  privateFields: {
    templateId: mcpEywarianRuntimeSummary.id,
  },
  api: mcpEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('mcpEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return {
        type: 'text',
        data: `${mcpEywarianRuntimeSummary.id} received task: ${task.id}`,
      };
    },
  },
});
