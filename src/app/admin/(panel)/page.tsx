import Link from 'next/link';
import { Suspense } from 'react';
import { HBars, MonthBars } from '@/components/admin/bars';
import { Loading, PageTitle, StatusChip } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { computeStats, STATS_COLUMNS, type StatsRow } from '@/lib/data/stats';
import { formatDate, formatEuro } from '@/lib/format';

export const instant = false;

export default function AdminHome() {
  return (
    <>
      <PageTitle
        action={
          <Link href="/admin/richieste/nuova" className="btn-giallo btn-piccolo">
            + Richiesta da Instagram o WhatsApp
          </Link>
        }
      >
        Panoramica
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from('requests').select(STATS_COLUMNS).order('created_at', { ascending: false });
  if (error) throw error;
  const s = computeStats((data ?? []) as StatsRow[]);

  const kpis = [
    { label: 'Da gestire', value: s.kpi.toHandle, href: '/admin/richieste?stato=da-gestire', bg: 'bg-rosa-chiaro' },
    { label: 'In corso', value: s.kpi.active, href: '/admin/richieste?stato=in-corso', bg: 'bg-viola-chiaro' },
    { label: 'Richieste questo mese', value: s.kpi.thisMonth, bg: 'bg-carta' },
    { label: 'Incassato quest’anno', value: formatEuro(s.kpi.earnedYear), bg: 'bg-carta' },
    { label: 'Ancora da incassare', value: formatEuro(s.kpi.outstanding), href: '/admin/richieste?pagamento=da-incassare', bg: 'bg-giallo-chiaro' },
    { label: 'Richieste diventate ordini', value: s.kpi.conversion == null ? '—' : `${s.kpi.conversion}%`, bg: 'bg-carta' },
    { label: 'Giorni medi fino alla consegna', value: s.kpi.avgDays ?? '—', bg: 'bg-carta' },
  ];

  return (
    <div className="grid gap-6">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kpis.map((k) => {
          const inner = (
            <>
              <span className="block font-display text-3xl font-medium tabular-nums sm:text-4xl">{k.value}</span>
              <span className="mt-1 block text-sm font-semibold text-inchiostro/80">{k.label}{k.href && <span aria-hidden> →</span>}</span>
            </>
          );
          return (
            <li key={k.label}>
              {k.href ? (
                <Link href={k.href} className={`card card-link block h-full p-4! ${k.bg}`}>
                  {inner}
                </Link>
              ) : (
                <div className={`card h-full p-4! ${k.bg}`}>{inner}</div>
              )}
            </li>
          );
        })}
      </ul>

      <section className="card">
        <h2 className="mb-3 font-display text-xl font-medium">Scadenze nei prossimi 14 giorni</h2>
        {s.deadlines.length === 0 ? (
          <p className="text-sm text-inchiostro/70">Nessuna scadenza vicina.</p>
        ) : (
          <ul className="divide-y divide-inchiostro/10">
            {s.deadlines.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/richieste/${r.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                  <span className="w-28 font-display text-lg font-medium">{formatDate(r.due_date, { year: undefined })}</span>
                  <span className="flex-1">
                    {r.product_name} · {r.customer_name}
                  </span>
                  <StatusChip status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MonthBars data={s.months} />

      <div className="grid gap-4 md:grid-cols-2">
        <HBars title="Cosa ti chiedono" data={s.byProduct} color="bg-rosa" />
        <HBars title="Da dove arrivano" data={s.bySource} color="bg-bosco" />
        <HBars title="Per quale occasione" data={s.byOccasion} color="bg-giallo" />
        <HBars title="Da quali città" data={s.byCity} color="bg-viola" />
        <HBars title="Come preferiscono essere contattati" data={s.byContact} color="bg-arancio" />
      </div>
    </div>
  );
}
