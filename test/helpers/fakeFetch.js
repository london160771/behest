export function jsonResponse(body, { status = 200, contentType = 'application/json' } = {}) {
  return { ok: status < 400, status, headers: new Map([['content-type', contentType]]), text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) };
}

export function toolResult(value, isError = false) {
  return { jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }], isError } };
}

export function fakeMcp(tools) {
  const calls = [];
  return {
    calls,
    async callTool(name, args) {
      calls.push({ name, args });
      if (!(name in tools)) throw new Error(`unexpected tool ${name}`);
      const handler = tools[name];
      return typeof handler === 'function' ? handler(args) : handler;
    },
  };
}
