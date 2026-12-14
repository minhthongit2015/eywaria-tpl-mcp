import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { mcpCoreAPI } from '@eywaria-tpl-mcp/core';
import {
  mcpEywarianAPI,
  mcpEywarianDef,
  mcpEywarianRuntimeSummary,
} from '@eywaria-tpl-mcp/eywarian';

describe('mcpEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(mcpEywarianDef.id).toBe(eywarianId(mcpEywarianRuntimeSummary.id));
    expect(mcpEywarianDef.info.name).toBeTruthy();
    expect(mcpEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(mcpEywarianDef.api).toBe(mcpEywarianAPI);
    expect(mcpEywarianAPI.core.ping()).toBe('pong');
  });

  it('should report the same configuration the transport adapter booted from', () => {
    expect(mcpEywarianAPI.core.getConfig()).toEqual(mcpCoreAPI.getConfig());
  });
});
