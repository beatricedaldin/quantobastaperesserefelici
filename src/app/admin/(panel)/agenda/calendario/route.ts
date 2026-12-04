import { OPEN_STATUSES } from '@/components/admin/agenda-view';
import { requireAdmin } from '@/lib/auth';
import { addDays, romeToday } from '@/lib/format';
import { STATUS_LABEL, type EventItem, type RequestStatus } from '@/lib/types';

type Delivery = { id: string; code: string; status: RequestStatus; product_name: string; customer_name: string; due_date: string };

const HOUR = 3_600_000;

export async function GET(req: Request) {
  const { supabase } = await requireAdmin();
  const origin = new URL(req.url).origin;
  const [requests, events] = await Promise.all([
    supabase
      .from('requests')
      .select('id, code, status, product_name, customer_name, due_date')
      .in('status', OPEN_STATUSES)
      .not('due_date', 'is', null),
    supabase.from('events').select('*').gte('starts_at', new Date(Date.now() - 30 * 24 * HOUR).toISOString()),
  ]);
  if (requests.error) throw requests.error;
  if (events.error) throw events.error;

  const stamp = utc(new Date().toISOString());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Quanto basta//Pannello//IT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Quanto basta',
    ...((requests.data ?? []) as Delivery[]).flatMap((r) => [
      'BEGIN:VEVENT',
      // UID stabile: reimportando il file il calendario aggiorna l'evento invece di duplicarlo.
      `UID:richiesta-${r.id}@quantobasta`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${r.due_date.replaceAll('-', '')}`,
      `DTEND;VALUE=DATE:${addDays(r.due_date, 1).replaceAll('-', '')}`,
      `SUMMARY:${text(`Consegna: ${r.product_name} per ${r.customer_name}`)}`,
      `DESCRIPTION:${text(`${r.code} · ${STATUS_LABEL[r.status]}`)}`,
      `URL:${origin}/admin/richieste/${r.id}`,
      'END:VEVENT',
    ]),
    ...((events.data ?? []) as EventItem[]).flatMap((e) => [
      'BEGIN:VEVENT',
      `UID:evento-${e.id}@quantobasta`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utc(e.starts_at)}`,
      `DTEND:${utc(e.ends_at ?? new Date(Date.parse(e.starts_at) + 2 * HOUR).toISOString())}`,
      `SUMMARY:${text(e.title)}`,
      `LOCATION:${text([e.location_name, e.address, e.city].filter(Boolean).join(', '))}`,
      `URL:${origin}/admin/eventi/${e.id}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];

  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="agenda-${romeToday()}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}

function utc(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
}

// RFC 5545: backslash, punto e virgola, virgola e a capo vanno preceduti da backslash.
function text(s: string) {
  return s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
}

// RFC 5545: righe di al massimo 75 byte, le successive iniziano con uno spazio. Non spezza i caratteri UTF-8.
function fold(line: string) {
  const parts: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const size = Buffer.byteLength(ch);
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}
