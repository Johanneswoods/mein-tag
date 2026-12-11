// Mein Tag – Sync- und Trading-Server (Cloudflare Worker)
// Benötigt im Worker: KV-Bindung MEINTAG, Secret APP_TOKEN, optional Secrets ALPACA_KEY und ALPACA_SECRET.
const CORS = {
  'Access-Control-Allow-Origin': 'https://johanneswoods.github.io',
  'Access-Control-Allow-Methods': 'GET,PUT,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type',
  'Access-Control-Max-Age': '86400'
};
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    const auth = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!env.APP_TOKEN || auth.length < 20 || auth !== env.APP_TOKEN) return json({ error: 'unauthorized' }, 401);

    if (url.pathname === '/data') {
      if (req.method === 'GET') {
        const v = await env.MEINTAG.get('state');
        return v ? new Response(v, { headers: { ...CORS, 'Content-Type': 'application/json' } }) : json({ ts: 0, data: null });
      }
      if (req.method === 'PUT') {
        const body = await req.text();
        if (body.length > 2_000_000) return json({ error: 'too large' }, 413);
        let o; try { o = JSON.parse(body); } catch { return json({ error: 'bad json' }, 400); }
        if (typeof o.ts !== 'number' || !o.data) return json({ error: 'bad format' }, 400);
        const cur = await env.MEINTAG.get('state', 'json');
        if (cur && cur.ts > o.ts) return json({ error: 'stale', ts: cur.ts }, 409);
        await env.MEINTAG.put('state', body);
        return json({ ok: true, ts: o.ts });
      }
    }

    if (url.pathname === '/alpaca' && req.method === 'GET') {
      if (!env.ALPACA_KEY || !env.ALPACA_SECRET) return json({ error: 'not configured' }, 404);
      const h = { 'APCA-API-KEY-ID': env.ALPACA_KEY, 'APCA-API-SECRET-KEY': env.ALPACA_SECRET };
      const base = env.ALPACA_BASE || 'https://paper-api.alpaca.markets';
      const [a, p] = await Promise.all([fetch(base + '/v2/account', { headers: h }), fetch(base + '/v2/positions', { headers: h })]);
      if (!a.ok) return json({ error: 'alpaca ' + a.status }, 502);
      const acc = await a.json(), pos = p.ok ? await p.json() : [];
      const eq = +acc.equity, last = +acc.last_equity;
      return json({
        equity: eq, lastEquity: last, dayPL: eq - last, dayPct: last ? (eq - last) / last * 100 : 0,
        cash: +acc.cash, positions: pos.map(x => ({ s: x.symbol, pl: +x.unrealized_intraday_pl, pct: +x.unrealized_intraday_plpc * 100 })),
        paper: base.includes('paper'), at: Date.now()
      });
    }
    return json({ error: 'not found' }, 404);
  }
};
