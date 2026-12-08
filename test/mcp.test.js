import { describe, expect, it } from 'vitest';
import { createMcpClient } from '../chain/mcp.js';
import { jsonResponse, toolResult } from './helpers/fakeFetch.js';

const client = (fetchImpl) => createMcpClient({ url: 'https://mcp.test/mcp', fetchImpl });

describe('chain/mcp', () => {
  it('parses a JSON tool result', async () => {
    const mcp = client(async () => jsonResponse(toolResult({ active: true })));
    expect(await mcp.callTool('is_active', { token_id: '1' })).toEqual({ active: true });
  });

  it('parses an event-stream tool result', async () => {
    const sse = `event: message\ndata: ${JSON.stringify(toolResult({ ok: 1 }))}\n\n`;
    const mcp = client(async () => jsonResponse(sse, { contentType: 'text/event-stream' }));
    expect(await mcp.callTool('x', {})).toEqual({ ok: 1 });
  });

  it('sends a JSON-RPC tools/call with the tool name and arguments', async () => {
    let sent;
    const mcp = client(async (_url, init) => {
      sent = JSON.parse(init.body);
      return jsonResponse(toolResult('null'));
    });
    expect(await mcp.callTool('get_metadata', { key: 'k' })).toBeNull();
    expect(sent).toMatchObject({ jsonrpc: '2.0', method: 'tools/call', params: { name: 'get_metadata', arguments: { key: 'k' } } });
  });

  it.each([
    ['network failure', async () => Promise.reject(new Error('ECONNRESET'))],
    ['HTTP 502', async () => jsonResponse('bad gateway', { status: 502 })],
    ['JSON-RPC error', async () => jsonResponse({ jsonrpc: '2.0', id: 1, error: { code: -32000, message: 'x' } })],
    ['tool isError', async () => jsonResponse(toolResult('boom', true))],
    ['invalid JSON', async () => jsonResponse('<html>')],
  ])('fails closed with CHAIN_UNREACHABLE on %s', async (_label, fetchImpl) => {
    await expect(client(fetchImpl).callTool('agent_of', {})).rejects.toMatchObject({ code: 'CHAIN_UNREACHABLE', retryable: true });
  });
});
