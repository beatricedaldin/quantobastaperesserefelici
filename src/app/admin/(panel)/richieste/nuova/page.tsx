import type { Metadata } from 'next';
import { Suspense } from 'react';
import { createManualRequest } from '@/app/admin/actions';
import { ActionForm, Card, Field, FieldRow, Input, LoadingState, PageHeader, Select, Textarea } from '@/admin-kit';
import { requireAdmin } from '@/lib/auth';
import { CONTACT_LABEL, CONTACT_PREFS, OCCASIONS, REQUEST_SOURCES, SOURCE_LABEL } from '@/lib/types';

export const metadata: Metadata = { title: 'Nuova richiesta' };
export const instant = false;

export default function NewRequestPage() {
  return (
    <div className="ak-narrow">
      <PageHeader
        back={{ href: '/admin/richieste', label: 'Richieste' }}
        title="Aggiungi una richiesta"
        description="Per le richieste arrivate su Instagram, WhatsApp o al mercatino: così finiscono anche loro nelle statistiche e nei promemoria."
      />
      <Suspense fallback={<LoadingState />}>
        <NewRequestForm />
      </Suspense>
    </div>
  );
}

async function NewRequestForm() {
  const { supabase } = await requireAdmin();
  const { data: products } = await supabase.from('product_types').select('id, name, emoji').order('sort');

  return (
    <Card>
      <ActionForm action={createManualRequest} submitLabel="Crea richiesta" stickySubmit>
        <FieldRow>
          <Field label="Creazione">
            <Select name="product_type_id" required>
              {(products ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.emoji} {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Arrivata da">
            <Select name="source" defaultValue="instagram">
              {REQUEST_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {SOURCE_LABEL[s]}
                </option>
              ))}
            </Select>
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Nome cliente">
            <Input name="customer_name" required />
          </Field>
          <Field label="Contatto preferito">
            <Select name="contact_pref" defaultValue="instagram">
              {CONTACT_PREFS.map((c) => (
                <option key={c} value={c}>
                  {CONTACT_LABEL[c]}
                </option>
              ))}
            </Select>
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Telefono">
            <Input name="customer_phone" type="tel" />
          </Field>
          <Field label="Instagram">
            <Input name="customer_instagram" placeholder="@profilo" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Email">
            <Input name="customer_email" type="email" />
          </Field>
          <Field label="Città">
            <Input name="city" />
          </Field>
        </FieldRow>
        <FieldRow>
          <Field label="Occasione">
            <Select name="occasion" defaultValue="">
              <option value="">—</option>
              {OCCASIONS.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          </Field>
          <Field label="Serve entro">
            <Input name="due_date" type="date" />
          </Field>
        </FieldRow>
        <FieldRow fixed>
          <Field label="Pezzi">
            <Input name="quantity" type="number" min={1} defaultValue={1} />
          </Field>
          <Field label="Prezzo concordato €">
            <Input name="price" inputMode="decimal" />
          </Field>
        </FieldRow>
        <Field label="Cosa ha chiesto">
          <Textarea name="description" rows={4} />
        </Field>
      </ActionForm>
    </Card>
  );
}
