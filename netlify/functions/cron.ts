// Funzione programmata di Netlify: sostituisce il cron di vercel.json chiamando /api/cron ogni notte.
// Gira solo sui deploy di produzione pubblicati; dal pannello Netlify (Functions > cron) si può avviare a mano.
// Limite di Netlify: 30 secondi per esecuzione.
export default async function cron() {
  const site = process.env.URL ?? process.env.NEXT_PUBLIC_SITE_URL;
  const secret = process.env.CRON_SECRET;
  if (!site || !secret) {
    console.error('cron: mancano URL/NEXT_PUBLIC_SITE_URL o CRON_SECRET');
    return new Response('configurazione mancante', { status: 500 });
  }
  const res = await fetch(new URL('/api/cron', site), { headers: { Authorization: `Bearer ${secret}` } });
  const body = await res.text();
  if (!res.ok) console.error(`cron: /api/cron ha risposto ${res.status}: ${body.slice(0, 500)}`);
  return new Response(body, { status: res.status });
}

// Ore 3 UTC, come in vercel.json.
export const config = { schedule: '0 3 * * *' };
