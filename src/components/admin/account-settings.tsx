import { ActionForm, Field, FieldGroup, Input, Switch, type ActionResult } from '@/admin-kit';

export const PASSWORD_MIN = 8;

export function AccountSettings({ email, action }: { email: string; action: (formData: FormData) => Promise<ActionResult> }) {
  return (
    <ActionForm action={action} submitLabel="Cambia password" pendingLabel="Cambio…" successText="Password cambiata" resetOnSuccess>
      <FieldGroup title="La tua password">
        <p className="ak-muted">Accedi come {email}.</p>
        {/* Campo nascosto per i gestori di password: abbina la nuova password all'account giusto. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <Field label="Password attuale">
          <Input name="current_password" type="password" autoComplete="current-password" required />
        </Field>
        <Field label="Nuova password" help={`Almeno ${PASSWORD_MIN} caratteri`}>
          <Input name="new_password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} maxLength={72} />
        </Field>
        <Field label="Ripeti la nuova password">
          <Input name="confirm_password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} maxLength={72} />
        </Field>
        <Switch name="sign_out_others" label="Esci dagli altri dispositivi" defaultChecked />
      </FieldGroup>
    </ActionForm>
  );
}
