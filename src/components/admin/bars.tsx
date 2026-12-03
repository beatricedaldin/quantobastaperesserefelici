import type { Bucket } from '@/lib/data/stats';

export function HBars({ title, data, color = 'bg-rosa' }: { title: string; data: Bucket[]; color?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <section className="card">
      <h2 className="mb-3 font-display text-xl font-medium">{title}</h2>
      {data.length === 0 ? (
        <p className="text-sm text-inchiostro/70">Ancora nessun dato.</p>
      ) : (
        <ul className="grid gap-2">
          {data.map((d) => (
            <li key={d.label} className="grid grid-cols-[minmax(0,8rem)_1fr_2rem] items-center gap-2 text-sm">
              <span className="truncate" title={d.label}>
                {d.label}
              </span>
              <span className="h-4 overflow-hidden rounded-full bg-inchiostro/5">
                <span className={`block h-full rounded-full ${color}`} style={{ width: `${(d.value / max) * 100}%` }} />
              </span>
              <span className="text-right font-semibold tabular-nums">{d.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function MonthBars({ data }: { data: Bucket[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <section className="card">
      <h2 className="mb-3 font-display text-xl font-medium">Richieste negli ultimi 12 mesi</h2>
      <div className="flex h-40 items-end gap-1.5">
        {data.map((d, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-xs font-semibold tabular-nums">{d.value || ''}</span>
            <span
              className="w-full rounded-t bg-viola"
              style={{ height: `${(d.value / max) * 7}rem`, minHeight: d.value ? '0.25rem' : 0 }}
            />
            <span className="text-[11px] text-inchiostro/70">{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
