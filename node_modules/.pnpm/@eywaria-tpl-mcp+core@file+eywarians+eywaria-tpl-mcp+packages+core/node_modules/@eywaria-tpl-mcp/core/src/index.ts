// Public barrel for the core domain layer. Runtime adapters (e.g. the
// `@eywaria-tpl-mcp/server` package) import everything they need from
// here instead of reaching into internal file paths.

export { registerTools, TOOL_NAMES } from './tools/index.js';
export { registerResources } from './resources/index.js';
export { registerPrompts } from './prompts/index.js';

export { appHome } from './appHome.js';
export { loadConfig } from './config.js';
export { createLogger, type Logger } from './logger.js';
export type { ServerConfig } from './types.js';

export type { McpCoreAPI, McpStatusSnapshot } from './McpCoreAPI.js';
export { McpCoreService, mcpCoreAPI } from './McpCoreService.js';
export * from './notes/index.js';
