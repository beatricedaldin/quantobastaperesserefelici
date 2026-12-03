import { formatDate, formatTime } from '@/lib/format';
import { tinta } from '@/components/disegni';
import type { EventItem } from '@/lib/types';

export function EventCard({ event, index = 0 }: { event: EventItem; index?: number }) {
  const start = new Date(event.starts_at);
  const day = new Intl.DateTimeFormat('it-IT', { day: 'numeric', timeZone: 'Europe/Rome' }).format(start);
  const month = new Intl.DateTimeFormat('it-IT', { month: 'short', timeZone: 'Europe/Rome' }).format(start);
  const sameDay = event.ends_at && formatDate(event.ends_at) === formatDate(event.starts_at);
  const mapsQuery = [event.location_name, event.address, event.city].filter(Boolean).join(', ');

  return (
    <article className="card flex gap-4 sm:gap-6">
      <div
        className={`flex h-24 w-18 shrink-0 flex-col items-center justify-center self-start rounded-t-full rounded-b-xl pt-2 sm:w-20 ${tinta(index)}`}
      >
        <span className="font-display text-3xl leading-none font-medium">{day}</span>
        <span className="occhiello mt-1">{month}</span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-2xl leading-tight font-medium">{event.title}</h3>
        <p className="mt-1 text-sm text-inchiostro/80">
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
          <span className="chip mt-3 bg-rosa-chiaro text-rosa">Ritrattini dal vivo</span>
        )}
        {event.description && <p className="mt-3 whitespace-pre-line">{event.description}</p>}
        {event.link && (
          <a className="link mt-3 block w-fit text-sm" href={event.link} target="_blank" rel="noreferrer">
            Maggiori info →
          </a>
        )}
      </div>
    </article>
  );
}
