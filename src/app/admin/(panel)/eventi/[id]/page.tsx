import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { deleteEvent, saveEvent } from '@/app/admin/actions';
import { ActionForm, ConfirmAction } from '@/components/admin/action-form';
import { Check, Labeled, Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { isoToRomeLocal } from '@/lib/format';
import type { EventItem } from '@/lib/types';

export const instant = false;

export default function EventEditPage({ params }: PageProps<'/admin/eventi/[id]'>) {
  return (
    <>
      <Link href="/admin/eventi" className="mb-4 inline-block font-semibold underline">
        ← Eventi
      </Link>
      <Suspense fallback={<Loading />}>
        <EventEditor params={params} />
      </Suspense>
    </>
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
      <PageTitle
        action={
          event && (
            <ConfirmAction action={deleteEvent.bind(null, event.id)} label="Elimina" confirmText="Eliminare questo evento?" />
          )
        }
      >
        {isNew ? 'Nuovo evento' : 'Modifica evento'}
      </PageTitle>
      <div className="card max-w-2xl">
        <ActionForm action={saveEvent.bind(null, event?.id ?? null)}>
          <Labeled label="Nome dell'evento">
            <input name="title" defaultValue={event?.title} className="input" required placeholder="Mercatino di Natale" />
          </Labeled>
          <div className="grid gap-4 sm:grid-cols-2">
            <Labeled label="Inizio">
              <input name="starts_at" type="datetime-local" defaultValue={isoToRomeLocal(event?.starts_at)} className="input" required />
            </Labeled>
            <Labeled label="Fine" help="Facoltativa">
              <input name="ends_at" type="datetime-local" defaultValue={isoToRomeLocal(event?.ends_at)} className="input" />
            </Labeled>
            <Labeled label="Luogo">
              <input name="location_name" defaultValue={event?.location_name} className="input" placeholder="Piazza Garibaldi" />
            </Labeled>
            <Labeled label="Città">
              <input name="city" defaultValue={event?.city} className="input" />
            </Labeled>
          </div>
          <Labeled label="Indirizzo" help="Serve per il link alla mappa">
            <input name="address" defaultValue={event?.address} className="input" />
          </Labeled>
          <Labeled label="Descrizione">
            <textarea name="description" rows={4} defaultValue={event?.description} className="input" />
          </Labeled>
          <Labeled label="Link (facoltativo)" help="Pagina dell'evento, post Instagram…">
            <input name="link" type="url" defaultValue={event?.link ?? ''} className="input" placeholder="https://" />
          </Labeled>
          <Check name="live_portraits" label="✏️ Faccio ritrattini dal vivo" defaultChecked={event?.live_portraits} />
          <Check name="published" label="Visibile sul sito" defaultChecked={event?.published ?? true} />
        </ActionForm>
      </div>
    </>
  );
}
