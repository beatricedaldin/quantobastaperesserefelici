import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { createManualRequest } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/action-form';
import { Labeled, Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { CONTACT_LABEL, CONTACT_PREFS, OCCASIONS, REQUEST_SOURCES, SOURCE_LABEL } from '@/lib/types';

export const metadata: Metadata = { title: 'Nuova richiesta' };
export const instant = false;

export default function NewRequestPage() {
  return (
    <>
      <Link href="/admin/richieste" className="mb-4 inline-block font-semibold underline">
        ← Richieste
      </Link>
      <PageTitle>Aggiungi una richiesta</PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-inchiostro/70">
        Per le richieste arrivate su Instagram, WhatsApp o al mercatino: così finiscono anche loro nelle statistiche e
        nei promemoria.
      </p>
      <Suspense fallback={<Loading />}>
        <NewRequestForm />
      </Suspense>
    </>
  );
}

async function NewRequestForm() {
  const { supabase } = await requireAdmin();
  const { data: products } = await supabase.from('product_types').select('id, name, emoji').order('sort');

  return (
    <div className="card max-w-2xl">
      <ActionForm action={createManualRequest} submitLabel="Crea richiesta">
        <div className="grid gap-4 sm:grid-cols-2">
          <Labeled label="Creazione">
            <select name="product_type_id" className="input" required>
              {(products ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.emoji} {p.name}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Arrivata da">
            <select name="source" defaultValue="instagram" className="input">
              {REQUEST_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABEL[s]}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Nome cliente">
            <input name="customer_name" className="input" required />
          </Labeled>
          <Labeled label="Contatto preferito">
            <select name="contact_pref" defaultValue="instagram" className="input">
              {CONTACT_PREFS.map((c) => (
                <option key={c} value={c}>
                  {CONTACT_LABEL[c]}
                </option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Telefono">
            <input name="customer_phone" type="tel" className="input" />
          </Labeled>
          <Labeled label="Instagram">
            <input name="customer_instagram" placeholder="@profilo" className="input" />
          </Labeled>
          <Labeled label="Email">
            <input name="customer_email" type="email" className="input" />
          </Labeled>
          <Labeled label="Città">
            <input name="city" className="input" />
          </Labeled>
          <Labeled label="Occasione">
            <select name="occasion" defaultValue="" className="input">
              <option value="">—</option>
              {OCCASIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Labeled>
          <Labeled label="Serve entro">
            <input name="due_date" type="date" className="input" />
          </Labeled>
          <Labeled label="Pezzi">
            <input name="quantity" type="number" min={1} defaultValue={1} className="input" />
          </Labeled>
          <Labeled label="Prezzo concordato €">
            <input name="price" inputMode="decimal" className="input" />
          </Labeled>
        </div>
        <Labeled label="Cosa ha chiesto">
          <textarea name="description" rows={4} className="input" />
        </Labeled>
      </ActionForm>
    </div>
  );
}
