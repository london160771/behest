import { BehestError } from '../core/errors.js';
import { MCP_TIMEOUT_MS } from '../config/app.js';

function parseBody(text, contentType) {
  if (!contentType.includes('text/event-stream')) return JSON.parse(text);
  const data = text
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice('data:'.length).trim());
  return JSON.parse(data[data.length - 1]);
}

function unreachable(what, cause) {
  return new BehestError('CHAIN_UNREACHABLE', `Concordium MCP ${what}: ${cause}`);
}

export function createMcpClient({ url, fetchImpl = globalThis.fetch, timeoutMs = MCP_TIMEOUT_MS }) {
  let nextId = 1;

  async function rpc(method, params) {
    let res;
    try {
      res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id: nextId++, method, params }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      throw unreachable(`${method} failed`, e.message);
    }
    if (!res.ok) throw unreachable(`${method} HTTP ${res.status}`, await res.text().catch(() => ''));
    let body;
    try {
      body = parseBody(await res.text(), res.headers.get('content-type') || '');
    } catch (e) {
      throw unreachable(`${method} returned invalid JSON`, e.message);
    }
    if (body.error) throw unreachable(`${method} error`, JSON.stringify(body.error));
    return body.result;
  }

  async function callToolRaw(name, args) {
    const result = await rpc('tools/call', { name, arguments: args });
    const text = result?.content?.[0]?.text;
    if (result?.isError || typeof text !== 'string') throw unreachable(`tool ${name} failed`, text ?? 'no content');
    return text;
  }

  async function callTool(name, args) {
    const text = await callToolRaw(name, args);
    try {
      return JSON.parse(text);
    } catch (e) {
      throw unreachable(`tool ${name} returned non-JSON`, e.message);
    }
  }

  async function listTools() {
    const result = await rpc('tools/list', {});
    return result.tools;
  }

  return { callTool, callToolRaw, listTools };
}
