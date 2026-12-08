import { GET as api } from '../api/index.js';
import { createServer } from 'node:http';

const PORT = Number(process.env.API_PORT || 3001);

async function toRequest(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  return new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body });
}

createServer(async (req, res) => {
  const response = await api(await toRequest(req));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () => console.log(`Behest API on http://localhost:${PORT} (store: ${process.env.MONGODB_URI ? 'mongo' : 'memory'})`));
