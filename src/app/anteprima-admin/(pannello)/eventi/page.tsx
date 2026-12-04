import { Badge, DateBlock, EmptyState, LinkButton, List, ListRow, PageHeader, SectionTitle, Stack } from '@/admin-kit';
import { BASE } from '../../data';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Eventi' };

export default function PreviewEvents() {
  previewOnly();
  return (
    <>
      <PageHeader
        title="Eventi e mercatini"
        actions={
          <LinkButton href={`${BASE}/richieste/nuova`} variant="primary" icon="plus">
            Nuovo evento
          </LinkButton>
        }
      />
      <Stack gap="lg">
        <Stack gap="sm">
          <SectionTitle>In arrivo</SectionTitle>
          <List>
            <ListRow leading={<DateBlock main="8" top="dic" tone="info" />} title="Mercatino di Natale" subtitle="Treviso" meta="8 dicembre alle ore 10:00" badges={<Badge tone="primary">Dal vivo</Badge>} />
            <ListRow leading={<DateBlock main="20" top="dic" tone="info" />} title="Fiera dell’artigianato" subtitle="Padova" meta="20 dicembre alle ore 15:00" badges={<Badge>Bozza</Badge>} />
          </List>
        </Stack>
        <Stack gap="sm">
          <SectionTitle>Passati</SectionTitle>
          <EmptyState title="Ancora nessun evento passato." icon="calendar" />
        </Stack>
      </Stack>
    </>
  );
}
