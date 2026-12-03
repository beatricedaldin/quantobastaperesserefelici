import { formatDate, formatTime } from '@/lib/format';
import type { EventItem } from '@/lib/types';

const ACCENTS = ['bg-giallo', 'bg-menta', 'bg-rosa', 'bg-viola', 'bg-arancio', 'bg-cielo'];

export function EventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const start = new Date(event.starts_at);
  const day = new Intl.DateTimeFormat('it-IT', { day: 'numeric', timeZone: 'Europe/Rome' }).format(start);
  const month = new Intl.DateTimeFormat('it-IT', { month: 'short', timeZone: 'Europe/Rome' }).format(start);
  const sameDay = event.ends_at && formatDate(event.ends_at) === formatDate(event.starts_at);
  const mapsQuery = [event.location_name, event.address, event.city].filter(Boolean).join(', ');

  return (
    <article className="card flex gap-4">
      <div
        className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-inchiostro ${ACCENTS[index % ACCENTS.length]}`}
      >
        <span className="font-display text-3xl font-bold leading-none">{day}</span>
        <span className="font-display text-sm font-semibold uppercase">{month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-xl font-bold">{event.title}</h3>
        <p className="text-sm text-inchiostro/80">
          {formatTime(event.starts_at)}
          {event.ends_at && (sameDay ? ` – ${formatTime(event.ends_at)}` : ` → ${formatDate(event.ends_at)}`)}
          {mapsQuery && ' · '}
          {mapsQuery && (
            <a
              className="underline"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`}
              target="_blank"
              rel="noreferrer"
            >
              {[event.location_name, event.city].filter(Boolean).join(', ') || event.address}
            </a>
          )}
        </p>
        {event.live_portraits && (
          <span className="chip mt-2 bg-rosa-chiaro text-rosa">✏️ Ritrattini dal vivo</span>
        )}
        {event.description && <p className="mt-2 whitespace-pre-line">{event.description}</p>}
        {event.link && (
          <a className="mt-2 inline-block text-sm font-semibold underline" href={event.link} target="_blank" rel="noreferrer">
            Maggiori info →
          </a>
        )}
      </div>
    </article>
  );
}
