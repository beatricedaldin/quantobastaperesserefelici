import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { deleteProduct, deleteQuestion, saveProduct, saveQuestion } from '@/app/admin/actions';
import {
  ActionForm,
  BackLink,
  Badge,
  ButtonRow,
  Card,
  Check,
  Columns,
  ConfirmAction,
  Disclosure,
  Field,
  FieldRow,
  Input,
  LinkButton,
  LoadingState,
  PageHeader,
  SectionTitle,
  Select,
  Stack,
  Textarea,
} from '@/admin-kit';
import { requireAdmin } from '@/lib/auth';
import { QUESTION_KIND_LABEL, QUESTION_KINDS, type ProductQuestion, type ProductWithQuestions } from '@/lib/types';

export const instant = false;

export default function ProductEditPage({ params }: PageProps<'/admin/creazioni/[id]'>) {
  return (
    <>
      <BackLink href="/admin/creazioni" label="Creazioni" />
      <Suspense fallback={<LoadingState />}>
        <ProductEditor params={params} />
      </Suspense>
    </>
  );
}

async function ProductEditor({ params }: Pick<PageProps<'/admin/creazioni/[id]'>, 'params'>) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const isNew = id === 'nuova';

  let product: ProductWithQuestions | null = null;
  if (!isNew) {
    const { data } = await supabase
      .from('product_types')
      .select('*, product_questions(*)')
      .eq('id', id)
      .order('sort', { referencedTable: 'product_questions' })
      .maybeSingle();
    if (!data) notFound();
    product = data as ProductWithQuestions;
  }

  return (
    <>
      <PageHeader
        title={product ? `${product.emoji} ${product.name}` : 'Nuova creazione'}
        actions={
          product && (
            <ButtonRow>
              {product.active && (
                <LinkButton href={`/richiesta/${product.slug}`} target="_blank" size="sm" icon="external">
                  Vedi il modulo
                </LinkButton>
              )}
              <ConfirmAction
                action={deleteProduct.bind(null, product.id)}
                label="Elimina"
                variant="danger"
                confirmText="Eliminare questa creazione e le sue domande? Le richieste già arrivate restano. Se vuoi solo nasconderla, togli la spunta 'Visibile sul sito'."
              />
            </ButtonRow>
          )
        }
      />

      <Columns>
        <Card title="Scheda">
          <ActionForm action={saveProduct.bind(null, product?.id ?? null)} stickySubmit>
            <Field label="Nome">
              <Input name="name" defaultValue={product?.name} required />
            </Field>
            <Field label="Emoji">
              <Input name="emoji" defaultValue={product?.emoji ?? '🎨'} />
            </Field>
            <Field label="Indirizzo della pagina" help="Es. tazza → /richiesta/tazza. Solo minuscole e trattini.">
              <Input name="slug" defaultValue={product?.slug} required pattern="[a-z0-9\-]+" />
            </Field>
            <Field label="Descrizione">
              <Textarea name="description" rows={3} defaultValue={product?.description} />
            </Field>
            <FieldRow columns={3}>
              <Field label="Da € (facoltativo)">
                <Input name="price_from" inputMode="decimal" defaultValue={product?.price_from ?? ''} />
              </Field>
              <Field label="Giorni di lavoro">
                <Input name="lead_time_days" type="number" min={0} defaultValue={product?.lead_time_days ?? ''} />
              </Field>
              <Field label="Max foto">
                <Input name="max_photos" type="number" min={0} max={10} defaultValue={product?.max_photos ?? 5} />
              </Field>
            </FieldRow>
            <Field label="Consigli per le foto">
              <Textarea name="photo_hint" rows={2} defaultValue={product?.photo_hint} />
            </Field>
            <Field label="Ordine" help="Numeri più bassi compaiono prima">
              <Input name="sort" type="number" defaultValue={product?.sort ?? 0} />
            </Field>
            <Check name="active" label="Visibile sul sito" defaultChecked={product?.active ?? true} />
          </ActionForm>
        </Card>

        {product && (
          <Stack>
            <SectionTitle>Domande del modulo</SectionTitle>
            <p className="ak-muted">Occasione, data, foto e contatti vengono chiesti sempre: qui metti solo le domande specifiche.</p>
            {product.product_questions.map((q) => (
              <Disclosure
                key={q.id}
                boxed
                summary={
                  <>
                    {q.label}
                    {q.required && <Badge tone="primary">Obbligatoria</Badge>}
                    <span className="ak-muted ak-small">{QUESTION_KIND_LABEL[q.kind]}</span>
                  </>
                }
              >
                <QuestionForm productId={product.id} question={q} />
                <ConfirmAction action={deleteQuestion.bind(null, q.id)} label="Elimina domanda" variant="danger" confirmText="Eliminare questa domanda?" />
              </Disclosure>
            ))}
            <Card title="Aggiungi una domanda">
              <QuestionForm productId={product.id} nextSort={(product.product_questions.at(-1)?.sort ?? 0) + 1} />
            </Card>
          </Stack>
        )}
      </Columns>
    </>
  );
}

function QuestionForm({ productId, question, nextSort = 0 }: { productId: string; question?: ProductQuestion; nextSort?: number }) {
  return (
    <ActionForm
      action={saveQuestion.bind(null, productId, question?.id ?? null)}
      submitLabel={question ? 'Salva' : 'Aggiungi'}
      successText={question ? 'Salvato' : 'Aggiunta'}
      resetOnSuccess={!question}
    >
      <Field label="Domanda">
        <Input name="label" defaultValue={question?.label} required />
      </Field>
      <Field label="Aiuto (facoltativo)" help="Testo piccolo sotto la domanda">
        <Input name="help" defaultValue={question?.help} />
      </Field>
      <FieldRow>
        <Field label="Tipo di risposta">
          <Select name="kind" defaultValue={question?.kind ?? 'text'}>
            {QUESTION_KINDS.map((k) => (
              <option key={k} value={k}>
                {QUESTION_KIND_LABEL[k]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Ordine">
          <Input name="sort" type="number" defaultValue={question?.sort ?? nextSort} />
        </Field>
      </FieldRow>
      <Field label="Opzioni" help="Solo per le domande a scelta: una per riga">
        <Textarea name="options" rows={3} defaultValue={question?.options.join('\n')} />
      </Field>
      <Check name="required" label="Obbligatoria" defaultChecked={question?.required} />
    </ActionForm>
  );
}
