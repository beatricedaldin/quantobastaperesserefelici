import type { ReactNode } from 'react';
import { ActionForm, Card, Field, FieldGroup, Input, LinkButton, Stack, Switch, Tabs, Textarea, type ActionResult } from '@/admin-kit';
import type { Settings } from '@/lib/types';

const SECTIONS = [
  ['aspetto', 'Aspetto'],
  ['richieste', 'Richieste'],
  ['contatti', 'Contatti'],
  ['sito', 'Sito'],
  ['account', 'Account'],
  ['sistema', 'Sistema'],
] as const;

type SectionId = (typeof SECTIONS)[number][0];
type Save = (formData: FormData) => Promise<ActionResult>;

export const settingsSection = (value: unknown): SectionId => SECTIONS.find(([id]) => id === value)?.[0] ?? 'aspetto';

export function SettingsView({
  base,
  section,
  settings: s,
  appearance,
  account,
  backup,
  actions,
}: {
  base: string;
  section: SectionId;
  settings: Settings;
  appearance: ReactNode;
  account: ReactNode;
  backup: ReactNode;
  actions: { requests: Save; contacts: Save; site: Save };
}) {
  return (
    <Stack>
      <Tabs
        label="Sezioni delle impostazioni"
        items={SECTIONS.map(([id, label]) => ({ label, href: `${base}/impostazioni?sezione=${id}`, active: id === section }))}
      />
      {/* key: cambiando sezione i campi non controllati e l'esito del salvataggio vanno azzerati. */}
      <Card key={section}>
        {section === 'aspetto' && appearance}
        {section === 'richieste' && (
          <ActionForm action={actions.requests}>
            <FieldGroup title="Richieste">
              <Switch name="accepting_requests" label="Accetto nuove richieste dal sito" defaultChecked={s.accepting_requests} />
              <Field label="Messaggio quando sono chiuse" help="Es. nel periodo di Natale quando sei piena">
                <Textarea name="closed_message" rows={3} defaultValue={s.closed_message} />
              </Field>
              <Field label="Giorni dopo la consegna in cui cancellare le foto">
                <Input name="photo_retention_days" type="number" min={1} max={365} defaultValue={s.photo_retention_days} />
              </Field>
            </FieldGroup>
          </ActionForm>
        )}
        {section === 'contatti' && (
          <ActionForm action={actions.contacts}>
            <FieldGroup title="Contatti">
              <Field label="Numero WhatsApp" help="Con prefisso, es. +39 333 1234567">
                <Input name="whatsapp_number" type="tel" defaultValue={s.whatsapp_number ?? ''} />
              </Field>
              <Field label="Instagram">
                <Input name="instagram_handle" defaultValue={s.instagram_handle ?? ''} placeholder="@quantobastaperesserefelici" />
              </Field>
              <Field label="Email pubblica">
                <Input name="contact_email" type="email" defaultValue={s.contact_email ?? ''} />
              </Field>
            </FieldGroup>
          </ActionForm>
        )}
        {section === 'sito' && (
          <ActionForm action={actions.site}>
            <FieldGroup title="Chi sono (home page)">
              <Field label="Titolo">
                <Input name="about_title" defaultValue={s.about_title} />
              </Field>
              <Field label="Testo">
                <Textarea name="about_text" rows={8} defaultValue={s.about_text} />
              </Field>
            </FieldGroup>
          </ActionForm>
        )}
        {section === 'account' && account}
        {section === 'sistema' && (
          <Stack gap="lg">
            {backup}
            <Stack>
              <h2 className="ak-h2">Registro errori</h2>
              <p className="ak-muted">Pagine che non si caricano, salvataggi falliti e problemi nel browser dei visitatori.</p>
              <div className="ak-row">
                <LinkButton href={`${base}/log`} icon="alert">
                  Apri il registro errori
                </LinkButton>
              </div>
            </Stack>
          </Stack>
        )}
      </Card>
    </Stack>
  );
}
