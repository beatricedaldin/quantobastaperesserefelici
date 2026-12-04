import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { deleteEvent, saveEvent } from '@/app/admin/actions';
import { ActionForm, BackLink, Card, Check, ConfirmAction, Field, FieldRow, Input, LoadingState, PageHeader, Textarea } from '@/admin-kit';
import { requireAdmin } from '@/lib/auth';
import { isoToRomeLocal } from '@/lib/format';
import type { EventItem } from '@/lib/types';

export const instant = false;

export default function EventEditPage({ params }: PageProps<'/admin/eventi/[id]'>) {
  return (
    <div className="ak-narrow">
      <BackLink href="/admin/eventi" label="Eventi" />
      <Suspense fallback={<LoadingState />}>
        <EventEditor params={params} />
      </Suspense>
    </div>
  );
}

async function EventEditor({ params }: Pick<PageProps<'/admin/eventi/[id]'>, 'params'>) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const isNew = id === 'nuovo';

  let event: EventItem | null = null;
  if (!isNew) {
    const { data } = await supabase.from('events').select('*').eq('id', id).maybeSingle();
    if (!data) notFound();
    event = data as EventItem;
  }

  return (
    <>
      <PageHeader
        title={isNew ? 'Nuovo evento' : 'Modifica evento'}
        actions={event && <ConfirmAction action={deleteEvent.bind(null, event.id)} label="Elimina" variant="danger" confirmText="Eliminare questo evento?" />}
      />
      <Card>
        <ActionForm action={saveEvent.bind(null, event?.id ?? null)} stickySubmit>
          <Field label="Nome dell'evento">
            <Input name="title" defaultValue={event?.title} required placeholder="Mercatino di Natale" />
          </Field>
          <FieldRow>
            <Field label="Inizio">
              <Input name="starts_at" type="datetime-local" defaultValue={isoToRomeLocal(event?.starts_at)} required />
            </Field>
            <Field label="Fine (facoltativa)">
              <Input name="ends_at" type="datetime-local" defaultValue={isoToRomeLocal(event?.ends_at)} />
            </Field>
          </FieldRow>
          <FieldRow>
            <Field label="Luogo">
              <Input name="location_name" defaultValue={event?.location_name} placeholder="Piazza Garibaldi" />
            </Field>
            <Field label="Città">
              <Input name="city" defaultValue={event?.city} />
            </Field>
          </FieldRow>
          <Field label="Indirizzo" help="Serve per il link alla mappa">
            <Input name="address" defaultValue={event?.address} />
          </Field>
          <Field label="Descrizione">
            <Textarea name="description" rows={4} defaultValue={event?.description} />
          </Field>
          <Field label="Link (facoltativo)" help="Pagina dell'evento, post Instagram…">
            <Input name="link" type="url" defaultValue={event?.link ?? ''} placeholder="https://" />
          </Field>
          <Check name="live_portraits" label="Faccio ritrattini dal vivo" defaultChecked={event?.live_portraits} />
          <Check name="published" label="Visibile sul sito" defaultChecked={event?.published ?? true} />
        </ActionForm>
      </Card>
    </>
  );
}
