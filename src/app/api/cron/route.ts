import { NextResponse, type NextRequest } from 'next/server';
import { logError } from '@/lib/log';
import { createServiceClient } from '@/lib/supabase/service';

const DAY = 86_400_000;
const ANONYMIZE_AFTER_MONTHS = 12;
const OPEN_STATUSES = '(accettata,in_lavorazione,pronta)';

// Chiamato ogni notte dalla funzione programmata di Netlify (netlify/functions/cron.ts). Quattro compiti:
// 1. cancella le foto delle richieste consegnate/annullate da più di photo_retention_days giorni;
// 2. tiene attivo il progetto Supabase gratuito, che si sospende dopo ~7 giorni senza traffico;
// 3. cancella dal registro gli errori risolti da più di 30 giorni e tutti quelli più vecchi di 90;
// 4. anonimizza le richieste non in lavorazione create più di 12 mesi fa: restano solo i dati per le statistiche.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const db = createServiceClient();
  const { data: settings, error: settingsError } = await db.from('settings').select('photo_retention_days').single();
  if (settingsError) return NextResponse.json({ error: settingsError.message }, { status: 500 });

  const cutoff = new Date(Date.now() - settings.photo_retention_days * DAY).toISOString();
  const { data: expired, error } = await db
    .from('requests')
    .select('id, request_photos(path)')
    .is('photos_deleted_at', null)
    .or(`and(status.eq.consegnata,delivered_at.lt.${cutoff}),and(status.eq.annullata,updated_at.lt.${cutoff})`);
  if (error) {
    await logError({ source: 'cron', error, context: { step: 'ricerca foto scadute' } });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let removedFiles = 0;
  const failed: string[] = [];
  for (const r of expired ?? []) {
    const paths = (r.request_photos as { path: string }[]).map((p) => p.path);
    if (paths.length) {
      const { error: rmError } = await db.storage.from('request-photos').remove(paths);
      if (rmError) {
        failed.push(r.id);
        await logError({ source: 'cron', error: rmError, context: { step: 'cancellazione foto', requestId: r.id } });
        continue;
      }
      await db.from('request_photos').delete().eq('request_id', r.id);
      removedFiles += paths.length;
    }
    await db.from('requests').update({ photos_deleted_at: new Date().toISOString() }).eq('id', r.id);
  }

  const anonymized = await anonymizeOldRequests(db);

  const now = Date.now();
  await db.from('error_logs').delete().lt('resolved_at', new Date(now - 30 * DAY).toISOString());
  await db.from('error_logs').delete().lt('last_seen_at', new Date(now - 90 * DAY).toISOString());
  // Gli hash degli IP del limite di invii servono solo per la finestra corrente.
  await db.from('rate_limits').delete().lt('window_start', new Date(now - DAY).toISOString());

  return NextResponse.json({ requests: expired?.length ?? 0, removedFiles, failed, anonymized });
}

async function anonymizeOldRequests(db: ReturnType<typeof createServiceClient>) {
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - ANONYMIZE_AFTER_MONTHS);

  const { data: old, error } = await db
    .from('requests')
    .select('id, request_photos(path)')
    .is('anonymized_at', null)
    .lt('created_at', cutoff.toISOString())
    .not('status', 'in', OPEN_STATUSES);
  if (error) {
    await logError({ source: 'cron', error, context: { step: 'ricerca richieste da anonimizzare' } });
    return 0;
  }

  let done = 0;
  for (const r of old ?? []) {
    const paths = (r.request_photos as { path: string }[]).map((p) => p.path);
    if (paths.length) {
      const { error: rmError } = await db.storage.from('request-photos').remove(paths);
      if (rmError) {
        await logError({ source: 'cron', error: rmError, context: { step: 'anonimizzazione: foto', requestId: r.id } });
        continue;
      }
      await db.from('request_photos').delete().eq('request_id', r.id);
    }
    // Restano creazione, date, stato, prezzi, provenienza, occasione e città: servono alle statistiche
    // e da soli non identificano il cliente.
    const { error: upError } = await db
      .from('requests')
      .update({
        customer_name: 'Anonimo',
        customer_email: null,
        customer_phone: null,
        customer_instagram: null,
        customer_notes: null,
        admin_notes: null,
        shipping_address: null,
        answers: [],
        history: [],
        recap_token: null,
        recap_expires_at: null,
        photos_deleted_at: new Date().toISOString(),
        anonymized_at: new Date().toISOString(),
      })
      .eq('id', r.id);
    if (upError) {
      await logError({ source: 'cron', error: upError, context: { step: 'anonimizzazione', requestId: r.id } });
      continue;
    }
    done++;
  }
  return done;
}
