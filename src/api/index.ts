import { Hono } from 'hono';
import { cors } from 'hono/cors';

const app = new Hono().basePath('api');

app.use(cors({ origin: '*' }));

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

// ── Live monitor proxy ────────────────────────────────────────────────────────
// Proxies to the brand monitor's live-monitor endpoint if it's running locally,
// otherwise returns an empty stream gracefully.
app.get('/live-monitor', async (c) => {
  try {
    const url = 'http://localhost:3004/api/live-monitor';
    const upstream = await fetch(url, {
      headers: { accept: 'text/event-stream' },
      signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok || !upstream.body) {
      return c.json({ error: 'Brand monitor unavailable' }, 503);
    }
    return new Response(upstream.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return c.json({ error: 'Brand monitor unavailable' }, 503);
  }
});

export default app;
