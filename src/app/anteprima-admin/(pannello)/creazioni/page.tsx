import { Badge, Card, DataTable, PageHeader } from '@/admin-kit';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Creazioni' };

const PRODUCTS = [
  { name: 'Tazza con ritratto', questions: 4, price: '25 €', visible: true },
  { name: 'Piatto di nozze', questions: 6, price: '55 €', visible: true },
  { name: 'Pallina di Natale', questions: 2, price: '12 €', visible: true },
  { name: 'Fuoriporta', questions: 3, price: '30 €', visible: false },
];

export default function PreviewProducts() {
  previewOnly();
  return (
    <>
      <PageHeader title="Creazioni" description="Esempio della tabella del kit: su telefono ogni riga diventa una scheda." />
      <Card>
        <DataTable
          caption="Creazioni"
          rows={PRODUCTS}
          rowKey={(p) => p.name}
          columns={[
            { header: 'Nome', cell: (p) => <strong>{p.name}</strong> },
            { header: 'Domande', cell: (p) => p.questions, align: 'end' },
            { header: 'Da', cell: (p) => p.price, align: 'end' },
            { header: 'Sul sito', cell: (p) => <Badge tone={p.visible ? 'success' : 'neutral'}>{p.visible ? 'Visibile' : 'Nascosta'}</Badge> },
          ]}
        />
      </Card>
    </>
  );
}
