import {
  createServer as createHttpServer,
  type IncomingMessage,
  type Server as HttpServer,
  type ServerResponse,
} from 'node:http';
import type { createLogger } from '@eywaria-tpl-mcp/core';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

/**
 * Starts a minimal HTTP/SSE transport, and returns the HTTP server so it can be closed.
 *
 * GET  /messages — establishes the SSE stream (calls `server.connect`, which
 *                  starts the transport and sends the `endpoint` event).
 * POST /messages — delivers a JSON-RPC message to the active SSE session.
 *
 * Only one SSE session is supported at a time, which is sufficient for a
 * template/dev server. For multi-session support, use
 * `StreamableHTTPServerTransport` instead.
 */
export async function startHttpTransport(
  server: McpServer,
  port: number,
  logger: ReturnType<typeof createLogger>,
): Promise<HttpServer> {
  let transport: SSEServerTransport | undefined;

  const httpServer = createHttpServer((req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);

    if (url.pathname !== '/messages') {
      res.writeHead(404).end('Not found');
      return;
    }

    if (req.method === 'GET') {
      transport = new SSEServerTransport('/messages', res);
      server.connect(transport).catch((error: unknown) => {
        logger.error('Failed to establish SSE connection:', error);
      });
      return;
    }

    if (req.method === 'POST') {
      if (!transport) {
        res.writeHead(400).end('No active SSE connection. Open a GET /messages stream first.');
        return;
      }
      transport.handlePostMessage(req, res).catch((error: unknown) => {
        logger.error('Failed to handle POST message:', error);
      });
      return;
    }

    res.writeHead(405).end('Method not allowed');
  });

  await new Promise<void>((resolve) => {
    httpServer.listen(port, () => resolve());
  });

  logger.info(`HTTP transport listening on http://localhost:${port}/messages`);
  return httpServer;
}
