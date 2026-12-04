import { Badge, EmptyState, LinkButton, List, ListRow, SectionTitle, Stack } from '@/admin-kit';
import type { StatsRow } from '@/lib/data/stats';
import { addDays, formatDate, formatTime, romeToday } from '@/lib/format';
import type { EventItem, RequestStatus } from '@/lib/types';
import { StatusChip } from './chips';
import { DayBlock, dueTone } from './due-date';

export const OPEN_STATUSES: RequestStatus[] = ['nuova', 'in_attesa_info', 'accettata', 'in_lavorazione', 'pronta'];

export type AgendaEvent = Pick<EventItem, 'id' | 'title' | 'city' | 'starts_at' | 'published' | 'live_portraits'>;

type Entry =
  | { kind: 'request'; date: string; row: StatsRow }
  | { kind: 'event'; date: string; event: AgendaEvent };

function weekStart(date: string) {
  const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}

function weekTitle(start: string, thisWeek: string) {
  if (start === thisWeek) return 'Questa settimana';
  if (start === addDays(thisWeek, 7)) return 'La prossima settimana';
  return `Settimana dal ${formatDate(start, { year: undefined })}`;
}

export function AgendaView({
  requests,
  events,
  now,
  base = '/admin',
}: {
  requests: StatsRow[];
  events: AgendaEvent[];
  now: Date;
  base?: string;
}) {
  const today = romeToday(now);
  const open = requests.filter((r) => OPEN_STATUSES.includes(r.status));
  const undated = open.filter((r) => !r.due_date).length;

  const entries: Entry[] = [
    ...open.filter((r) => r.due_date).map((row): Entry => ({ kind: 'request', date: row.due_date!, row })),
    ...events
      .map((event): Entry => ({ kind: 'event', date: romeToday(new Date(event.starts_at)), event }))
      .filter((e) => e.date >= today),
  ].sort((a, b) => a.date.localeCompare(b.date) || (a.kind === 'event' ? -1 : 1));

  const late = entries.filter((e) => e.date < today);
  const thisWeek = weekStart(today);
  const weeks = new Map<string, Entry[]>();
  for (const e of entries.filter((e) => e.date >= today)) {
    const key = weekStart(e.date);
    weeks.set(key, [...(weeks.get(key) ?? []), e]);
  }

  const row = (e: Entry) => {
    if (e.kind === 'event') {
      const ev = e.event;
      return (
        <ListRow
          key={`e-${ev.id}`}
          href={`${base}/eventi/${ev.id}`}
          leading={<DayBlock date={e.date} tone="info" />}
          title={ev.title}
          subtitle={ev.city}
          meta={`Evento, ${formatDate(e.date, { weekday: 'long', year: undefined })} alle ${formatTime(ev.starts_at)}`}
          badges={
            <>
              <Badge tone="info">Evento</Badge>
              {ev.live_portraits && <Badge tone="primary">Dal vivo</Badge>}
              {!ev.published && <Badge>Bozza</Badge>}
            </>
          }
        />
      );
    }
    const r = e.row;
    return (
      <ListRow
        key={`r-${r.id}`}
        href={`${base}/richieste/${r.id}`}
        leading={<DayBlock date={r.due_date} tone={dueTone(r.due_date, r.status, today)} />}
        title={r.customer_name}
        subtitle={r.product_name}
        meta={`Consegna ${formatDate(e.date, { weekday: 'long', year: undefined })} · ${r.code}`}
        badges={<StatusChip status={r.status} />}
      />
    );
  };

  return (
    <Stack gap="lg">
      {late.length > 0 && (
        <Stack gap="sm">
          <SectionTitle>{`In ritardo (${late.length})`}</SectionTitle>
          <List label="In ritardo">{late.map(row)}</List>
        </Stack>
      )}

      {weeks.size === 0 && late.length === 0 && (
        <EmptyState title="Niente in programma" icon="calendar">
          Qui compaiono le consegne delle richieste aperte e gli eventi in arrivo.
        </EmptyState>
      )}

      {[...weeks.entries()].map(([start, items]) => {
        const title = weekTitle(start, thisWeek);
        return (
          <Stack key={start} gap="sm">
            <SectionTitle>{title}</SectionTitle>
            <List label={title}>{items.map(row)}</List>
          </Stack>
        );
      })}

      {undated > 0 && (
        <Stack gap="sm">
          <p className="ak-muted">
            {undated === 1 ? 'C’è 1 richiesta aperta senza data di consegna.' : `Ci sono ${undated} richieste aperte senza data di consegna.`}
          </p>
          <div>
            <LinkButton href={`${base}/richieste?stato=tutte&ordina=scadenza`} size="sm" variant="ghost">
              Vedi le richieste
            </LinkButton>
          </div>
        </Stack>
      )}
    </Stack>
  );
}
