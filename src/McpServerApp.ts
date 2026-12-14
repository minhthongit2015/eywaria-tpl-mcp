import type { Server as HttpServer } from 'node:http';
import type { AppLifecycle } from '@eywaria-libs/eywarian-vite/dev-mode';
import type { createLogger, mcpCoreAPI } from '@eywaria-tpl-mcp/core';
import { bootstrapEywariaClient, type StandaloneEywarianConnection } from '@eywaria-tpl-mcp/client';
import { mcpEywarianDef } from '@eywaria-tpl-mcp/eywarian';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { createServer } from './server.js';
import { startHttpTransport } from './startHttpTransport.js';

/** The MCP server as something that can be started and stopped: its transport, then the registration. */
export class McpServerApp implements AppLifecycle {
  private server: McpServer | undefined;
  private httpServer: HttpServer | undefined;
  private client: Promise<StandaloneEywarianConnection | undefined> | undefined;
  /**
   * Cancels the connection being opened: aborted by `stop`, it ends a first connect still waiting
   * for a server that is not up, which would otherwise keep the process alive for as long
   * as the server stays down.
   */
  private opening: AbortController | undefined;

  constructor(
    private readonly config: ReturnType<typeof mcpCoreAPI.getConfig>,
    private readonly logger: ReturnType<typeof createLogger>,
  ) {}

  async start(): Promise<void> {
    const server = createServer();
    this.server = server;

    if (this.config.transport === 'http') {
      this.httpServer = await startHttpTransport(server, this.config.httpPort, this.logger);
    } else {
      await server.connect(new StdioServerTransport());
    }

    this.logger.info(`MCP server running on ${this.config.transport} transport`);

    /**
     * Registering with Eywaria is what makes this process addressable by the
     * platform. Its failure is logged rather than fatal: an MCP server that
     * cannot reach Eywaria must still answer its own clients.
     */
    const opening = new AbortController();
    this.opening = opening;
    this.client = bootstrapEywariaClient(mcpEywarianDef, { signal: opening.signal }).catch(
      (error: unknown) => {
        // Ended by `stop` - nothing went wrong, so there is nothing to report.
        if (opening.signal.aborted) return undefined;
        this.logger.warn(`running without an Eywaria connection: ${String(error)}`);
        return undefined;
      },
    );
  }

  async stop(): Promise<void> {
    this.opening?.abort(new Error('the MCP server is stopping'));
    this.opening = undefined;
    const client = await this.client;
    this.client = undefined;
    await client?.dispose();
    await this.server?.close();
    this.server = undefined;
    const httpServer = this.httpServer;
    this.httpServer = undefined;
    if (httpServer) await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  }
}
