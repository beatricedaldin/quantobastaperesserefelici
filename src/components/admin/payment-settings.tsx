import { ActionForm, Field, FieldGroup, Input, Notice, Stack, Switch, type ActionResult } from '@/admin-kit';
import { formatIban, type PaymentSettings } from '@/lib/payments';

export function PaymentSettingsForm({
  value,
  action,
}: {
  /** null: tabella assente, cioè migrazione dei pagamenti non ancora eseguita. */
  value: PaymentSettings | null;
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  if (!value) {
    return (
      <Notice tone="warning">
        Per attivare i pagamenti va eseguita la migrazione del database <code>20261207000000_pagamenti.sql</code>.
      </Notice>
    );
  }
  return (
    <ActionForm action={action}>
      <Stack>
        <p className="ak-muted">
          I metodi attivi compaiono nel riepilogo che mandi al cliente: lui sceglie come pagherà e tu lo vedi nella richiesta.
        </p>
        <FieldGroup title="Contanti">
          <Switch name="cash_enabled" label="Pagamento in contanti alla consegna" defaultChecked={value.cash_enabled} />
          <p className="ak-help">Compare solo quando la creazione non viene spedita.</p>
        </FieldGroup>
        <FieldGroup title="Bonifico">
          <Switch name="bank_enabled" label="Pagamento con bonifico" defaultChecked={value.bank_enabled} />
          <Field label="IBAN">
            <Input name="iban" defaultValue={value.iban ? formatIban(value.iban) : ''} autoComplete="off" spellCheck={false} />
          </Field>
          <Field label="Intestatario del conto">
            <Input name="iban_holder" defaultValue={value.iban_holder ?? ''} />
          </Field>
        </FieldGroup>
        <FieldGroup title="PayPal">
          <Switch name="paypal_enabled" label="Pagamento con PayPal" defaultChecked={value.paypal_enabled} />
          <Field label="Nome utente PayPal.me" help="Solo il nome: per paypal.me/mariarossi scrivi mariarossi">
            <Input name="paypal_me" defaultValue={value.paypal_me ?? ''} autoComplete="off" spellCheck={false} />
          </Field>
          <p className="ak-help">Chiedi i pagamenti come “beni e servizi”: tutela te e il cliente.</p>
        </FieldGroup>
      </Stack>
    </ActionForm>
  );
}
