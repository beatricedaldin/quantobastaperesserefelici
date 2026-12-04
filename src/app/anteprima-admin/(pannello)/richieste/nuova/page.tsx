import { ActionForm, Card, Check, Field, FieldRow, Input, PageHeader, Select, Textarea } from '@/admin-kit';
import { REQUEST_SOURCES, SOURCE_LABEL } from '@/lib/types';
import { fakeSave } from '../../../actions';
import { BASE } from '../../../data';
import { previewOnly } from '../../../guard';

export const metadata = { title: 'Nuova richiesta' };

export default function PreviewForm() {
  previewOnly();
  return (
    <div className="ak-narrow">
      <PageHeader back={{ href: `${BASE}/richieste`, label: 'Richieste' }} title="Aggiungi una richiesta" description="Modulo di prova: non salva nulla." />
      <Card>
        <ActionForm action={fakeSave} submitLabel="Crea richiesta" stickySubmit>
          <Field label="Nome cliente" help="Scrivi «errore» per provare il messaggio di errore">
            <Input name="customer_name" required />
          </Field>
          <FieldRow>
            <Field label="Arrivata da">
              <Select name="source" defaultValue="instagram">
                {REQUEST_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {SOURCE_LABEL[s]}
                  </option>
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
            <Field label="Prezzo €">
              <Input name="price" inputMode="decimal" />
            </Field>
          </FieldRow>
          <Field label="Cosa ha chiesto">
            <Textarea name="description" rows={4} />
          </Field>
          <Check name="consent" label="Può pubblicare la foto del lavoro finito" />
        </ActionForm>
      </Card>
    </div>
  );
}
