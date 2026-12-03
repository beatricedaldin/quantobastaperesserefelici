import type { Metadata } from 'next';
import { Suspense } from 'react';
import { saveSettings } from '@/app/admin/actions';
import { ActionForm } from '@/components/admin/action-form';
import { Check, Labeled, Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import type { Settings } from '@/lib/types';

export const metadata: Metadata = { title: 'Impostazioni' };
export const instant = false;

export default function ImpostazioniPage() {
  return (
    <>
      <PageTitle>Impostazioni</PageTitle>
      <Suspense fallback={<Loading />}>
        <SettingsForm />
      </Suspense>
    </>
  );
}

async function SettingsForm() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from('settings').select('*').single();
  if (error) throw error;
  const s = data as Settings;

  return (
    <div className="card max-w-2xl">
      <ActionForm action={saveSettings} className="grid gap-6">
        <fieldset className="grid gap-4">
          <legend className="mb-2 font-display text-xl font-medium">Richieste</legend>
          <Check name="accepting_requests" label="Accetto nuove richieste dal sito" defaultChecked={s.accepting_requests} />
          <Labeled label="Messaggio quando sono chiuse" help="Es. nel periodo di Natale quando sei piena">
            <textarea name="closed_message" rows={2} defaultValue={s.closed_message} className="input" />
          </Labeled>
          <Labeled label="Giorni dopo la consegna in cui cancellare le foto">
            <input name="photo_retention_days" type="number" min={1} max={365} defaultValue={s.photo_retention_days} className="input w-28" />
          </Labeled>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 font-display text-xl font-medium">Contatti</legend>
          <Labeled label="Numero WhatsApp" help="Con prefisso, es. +39 333 1234567">
            <input name="whatsapp_number" defaultValue={s.whatsapp_number ?? ''} className="input" />
          </Labeled>
          <Labeled label="Instagram">
            <input name="instagram_handle" defaultValue={s.instagram_handle ?? ''} placeholder="@quantobastaperesserefelici" className="input" />
          </Labeled>
          <Labeled label="Email pubblica">
            <input name="contact_email" type="email" defaultValue={s.contact_email ?? ''} className="input" />
          </Labeled>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 font-display text-xl font-medium">Chi sono (home page)</legend>
          <Labeled label="Titolo">
            <input name="about_title" defaultValue={s.about_title} className="input" />
          </Labeled>
          <Labeled label="Testo">
            <textarea name="about_text" rows={6} defaultValue={s.about_text} className="input" />
          </Labeled>
        </fieldset>
      </ActionForm>
    </div>
  );
}
