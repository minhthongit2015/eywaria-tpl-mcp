import { describe, expect, it } from 'vitest';
import { McpCoreService, TOOL_NAMES } from '@eywaria-tpl-mcp/core';

const config = { transport: 'stdio', httpPort: 4320, logLevel: 'info' } as const;

describe('McpCoreService', () => {
  it('should answer ping so a connected server can prove the process is alive', () => {
    expect(new McpCoreService(config).ping()).toBe('pong');
  });

  it('should hold the configuration it was constructed with rather than re-reading the environment', () => {
    const core = new McpCoreService(config);

    expect(core.getConfig()).toEqual(config);
    expect(core.getConfig()).toBe(core.getConfig());
  });

  it('should report the tools the server actually registers', () => {
    expect(new McpCoreService(config).listToolNames()).toEqual(TOOL_NAMES);
  });

  it('should report the transport, the start time, and a non-negative uptime', () => {
    const core = new McpCoreService(config, new Date('2026-01-01T00:00:00.000Z'));

    const status = core.getStatus();

    expect(status).toMatchObject({
      status: 'ok',
      transport: 'stdio',
      startedAt: '2026-01-01T00:00:00.000Z',
    });
    expect(status.uptimeSeconds).toBeGreaterThanOrEqual(0);
  });
});
