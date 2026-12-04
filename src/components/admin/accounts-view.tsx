import { BarList, Card, DataTable, EmptyState, List, ListRow, SectionTitle, Stack, StatGrid, Tabs } from '@/admin-kit';
import { computeAccounts, dueAmount, paidAmount, type MonthTotals } from '@/lib/data/accounts';
import type { StatsRow } from '@/lib/data/stats';
import { formatDate, formatEuro } from '@/lib/format';
import { PaymentChip, StatusChip } from './chips';

function monthName(m: string) {
  const name = new Intl.DateTimeFormat('it-IT', { month: 'long', timeZone: 'UTC' }).format(new Date(`${m}-15T12:00:00Z`));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function AccountsView({ rows, year, base = '/admin' }: { rows: StatsRow[]; year: number; base?: string }) {
  const a = computeAccounts(rows, year);
  const totalRow: MonthTotals = { month: 'Totale', orders: a.totals.orders, value: a.totals.value, paid: a.totals.paid, due: a.totals.due };

  return (
    <Stack gap="lg">
      {a.years.length > 1 && (
        <Tabs label="Scegli l’anno" items={a.years.map((y) => ({ label: String(y), href: `${base}/conti?anno=${y}`, active: y === year }))} />
      )}

      <StatGrid
        items={[
          { label: `Incassato nel ${year}`, value: formatEuro(a.totals.paid), tone: 'success' },
          { label: `Ancora da incassare sul ${year}`, value: formatEuro(a.totals.due), tone: 'warning' },
          { label: 'Ordini', value: a.totals.orders },
          { label: 'Prezzo medio per ordine', value: a.totals.average == null ? '—' : formatEuro(a.totals.average) },
        ]}
      />

      <Stack gap="sm">
        <SectionTitle>{`Da incassare (${formatEuro(a.toCollectTotal)})`}</SectionTitle>
        {a.toCollect.length === 0 ? (
          <EmptyState title="Tutto incassato" icon="check">
            Nessun ordine aspetta un pagamento.
          </EmptyState>
        ) : (
          <List label="Ordini da incassare">
            {a.toCollect.map((r) => (
              <ListRow
                key={r.id}
                href={`${base}/richieste/${r.id}`}
                title={r.customer_name}
                subtitle={
                  <>
                    {r.product_name} · <strong>mancano {formatEuro(dueAmount(r))}</strong>
                  </>
                }
                meta={
                  <>
                    {`Prezzo ${formatEuro(r.price)}`}
                    {paidAmount(r) > 0 && `, già versati ${formatEuro(paidAmount(r))}`}
                    {r.due_date && ` · consegna ${formatDate(r.due_date)}`}
                  </>
                }
                badges={
                  <>
                    <StatusChip status={r.status} />
                    <PaymentChip status={r.payment_status} />
                  </>
                }
              />
            ))}
          </List>
        )}
      </Stack>

      <Stack gap="sm">
        <SectionTitle>{`Mese per mese, ${year}`}</SectionTitle>
        <p className="ak-muted">
          Ogni ordine conta nel mese in cui l’hai accettato. Acconti e saldi sono quelli segnati nella richiesta.
        </p>
        {a.months.length === 0 ? (
          <EmptyState title={`Nessun ordine nel ${year}`} icon="wallet" />
        ) : (
          <Card>
            <DataTable
              caption={`Ordini e incassi per mese nel ${year}`}
              rowKey={(m) => m.month}
              rows={[...a.months, totalRow]}
              columns={[
                { header: 'Mese', cell: (m) => (m === totalRow ? <strong>Totale</strong> : monthName(m.month)) },
                { header: 'Ordini', cell: (m) => m.orders, align: 'end' },
                { header: 'Valore', cell: (m) => formatEuro(m.value), align: 'end' },
                { header: 'Incassato', cell: (m) => formatEuro(m.paid), align: 'end' },
                { header: 'Da incassare', cell: (m) => formatEuro(m.due), align: 'end' },
              ]}
            />
          </Card>
        )}
      </Stack>

      {a.byProduct.length > 0 && (
        <BarList title={`Incassato per creazione nel ${year}`} data={a.byProduct} format={formatEuro} />
      )}
    </Stack>
  );
}
