import { BarList, Card, ColumnChart, Columns, EmptyState, LinkButton, List, ListRow, SectionTitle, Stack, StatGrid, type StatItem } from '@/admin-kit';
import { computeStats, type StatsRow } from '@/lib/data/stats';
import { formatDate, formatEuro, romeToday } from '@/lib/format';
import { StatusChip } from './chips';
import { DayBlock, dueTone } from './due-date';

const SHOWN = 5;

export function Dashboard({ rows, now = new Date(), base = '/admin' }: { rows: StatsRow[]; now?: Date; base?: string }) {
  const s = computeStats(rows, now);
  const today = romeToday(now);
  const list = `${base}/richieste`;

  const urgent = s.deadlines.filter((r) => r.due_date! <= today);
  const upcoming = s.deadlines.filter((r) => r.due_date! > today);
  const isUrgent = new Set(urgent.map((r) => r.id));
  // Le righe arrivano dalla più recente: chi aspetta da più tempo va in cima.
  const waiting = (status: StatsRow['status']) => rows.filter((r) => r.status === status && !isUrgent.has(r.id)).reverse();

  const todo = [
    { title: 'Scadute o per oggi', rows: urgent, href: `${list}?stato=tutte&ordina=scadenza` },
    { title: 'Nuove, da rispondere', rows: waiting('nuova'), href: `${list}?stato=da-gestire` },
    { title: 'Pronte, da consegnare', rows: waiting('pronta'), href: `${list}?stato=in-corso` },
    { title: 'In attesa di informazioni', rows: waiting('in_attesa_info'), href: `${list}?stato=da-gestire` },
  ].filter((g) => g.rows.length > 0);

  const current: StatItem[] = [
    { label: 'Da gestire', value: s.kpi.toHandle, href: `${list}?stato=da-gestire`, tone: 'primary' },
    { label: 'In corso', value: s.kpi.active, href: `${list}?stato=in-corso`, tone: 'info' },
    { label: 'Ancora da incassare', value: formatEuro(s.kpi.outstanding), href: `${base}/conti`, tone: 'warning' },
    { label: 'Incassato quest’anno', value: formatEuro(s.kpi.earnedYear), href: `${base}/conti`, tone: 'success' },
  ];
  const trend: StatItem[] = [
    { label: 'Richieste questo mese', value: s.kpi.thisMonth },
    { label: 'Richieste diventate ordini', value: s.kpi.conversion == null ? '—' : `${s.kpi.conversion}%` },
    { label: 'Giorni medi fino alla consegna', value: s.kpi.avgDays ?? '—' },
  ];

  const row = (r: StatsRow) => (
    <ListRow
      key={r.id}
      href={`${list}/${r.id}`}
      leading={<DayBlock date={r.due_date} tone={dueTone(r.due_date, r.status, today)} />}
      title={r.customer_name}
      subtitle={r.product_name}
      meta={r.due_date ? `serve entro il ${formatDate(r.due_date)}` : `arrivata il ${formatDate(r.created_at)}`}
      badges={<StatusChip status={r.status} />}
    />
  );

  return (
    <Stack gap="lg">
      <StatGrid items={current} />

      <Columns>
        <Stack>
          <SectionTitle>Da fare</SectionTitle>
          {todo.length === 0 && (
            <EmptyState title="Sei in pari" icon="check">
              Niente di urgente e nessuna richiesta in attesa.
            </EmptyState>
          )}
          {todo.map((g) => (
            <Card key={g.title} title={`${g.title} (${g.rows.length})`}>
              <List>{g.rows.slice(0, SHOWN).map(row)}</List>
              {g.rows.length > SHOWN && (
                <LinkButton href={g.href} variant="ghost" size="sm" block>
                  Vedi tutte
                </LinkButton>
              )}
            </Card>
          ))}
        </Stack>
        <Stack>
          <SectionTitle>Prossimi 14 giorni</SectionTitle>
          {upcoming.length === 0 ? <EmptyState title="Nessuna scadenza vicina" icon="calendar" /> : <List>{upcoming.map(row)}</List>}
        </Stack>
      </Columns>

      <Stack>
        <SectionTitle>Come sta andando</SectionTitle>
        <StatGrid items={trend} />
        <ColumnChart title="Richieste negli ultimi 12 mesi" data={s.months} />
        <Columns>
          <BarList title="Cosa ti chiedono" data={s.byProduct} />
          <BarList title="Da dove arrivano" data={s.bySource} />
          <BarList title="Per quale occasione" data={s.byOccasion} />
          <BarList title="Da quali città" data={s.byCity} />
          <BarList title="Come preferiscono essere contattati" data={s.byContact} />
        </Columns>
      </Stack>
    </Stack>
  );
}
