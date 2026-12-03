import 'server-only';
import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { logError } from './log';

async function clientIp() {
  const h = await headers();
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'sconosciuto';
}

/**
 * Conta un'azione per IP e dice se è ancora sotto il limite.
 * L'IP viene salvato solo come HMAC. Se il controllo stesso fallisce lascia passare: un guasto
 * del limitatore non deve bloccare le richieste dei clienti.
 */
export async function allowAction(action: string, max: number, windowSeconds: number): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return true;

  const ipHash = createHmac('sha256', key).update(await clientIp()).digest('base64url').slice(0, 32);
  try {
    const res = await fetch(`${url}/rest/v1/rpc/consume_rate_limit`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_key: `${action}:${ipHash}`, p_max: max, p_window_seconds: windowSeconds }),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`consume_rate_limit ${res.status}: ${await res.text()}`);
    return (await res.json()) !== false;
  } catch (error) {
    await logError({ source: 'action', error, context: { step: 'rate limit', action } });
    return true;
  }
}
