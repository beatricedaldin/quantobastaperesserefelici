// Scrive nel registro errori (tabella error_logs) tramite l'RPC log_error.
// Usa fetch diretto e non supabase-js perché viene chiamato anche da instrumentation.ts e dal proxy.
// Non lancia mai: un errore nel logging non deve rompere la richiesta che lo ha generato.

export type LogSource = 'render' | 'route' | 'action' | 'proxy' | 'client' | 'form' | 'cron' | 'email';

export type LogEntry = {
  source: LogSource;
  error: unknown;
  path?: string | null;
  digest?: string | null;
  context?: Record<string, unknown>;
};

export async function logError({ source, error, path, digest, context }: LogEntry) {
  const { message, stack } = describe(error);
  console.error(`[${source}]${path ? ` ${path}` : ''}`, error);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;

  try {
    await fetch(`${url}/rest/v1/rpc/log_error`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        p_source: source,
        p_message: message,
        p_stack: stack,
        p_path: path ?? null,
        p_digest: digest ?? null,
        p_context: context ?? {},
      }),
      cache: 'no-store',
    });
  } catch (err) {
    console.error('logError: scrittura del log non riuscita', err);
  }
}

export function describe(error: unknown): { message: string; stack: string | null } {
  if (error instanceof Error) return { message: error.message || error.name, stack: error.stack ?? null };
  // Gli errori di supabase-js (PostgrestError, StorageError) sono oggetti semplici, non Error.
  if (error && typeof error === 'object') {
    const e = error as Record<string, unknown>;
    const message = [e.message, e.details, e.hint, e.code].filter((v) => typeof v === 'string' && v).join(' · ');
    return { message: message || JSON.stringify(error).slice(0, 2000), stack: null };
  }
  return { message: String(error), stack: null };
}
