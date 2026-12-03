import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { deleteProduct, deleteQuestion, saveProduct, saveQuestion } from '@/app/admin/actions';
import { ActionForm, ConfirmAction } from '@/components/admin/action-form';
import { Check, Labeled, Loading, PageTitle } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { QUESTION_KIND_LABEL, QUESTION_KINDS, type ProductQuestion, type ProductWithQuestions } from '@/lib/types';

export const instant = false;

export default function ProductEditPage({ params }: PageProps<'/admin/creazioni/[id]'>) {
  return (
    <>
      <Link href="/admin/creazioni" className="mb-4 link inline-block text-sm">
        ← Creazioni
      </Link>
      <Suspense fallback={<Loading />}>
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
      <PageTitle
        action={
          product && (
            <div className="flex flex-wrap items-center gap-2">
              {product.active && (
                <Link href={`/richiesta/${product.slug}`} target="_blank" className="btn-bianco btn-piccolo">
                  Vedi il modulo
                </Link>
              )}
              <ConfirmAction
                action={deleteProduct.bind(null, product.id)}
                label="Elimina"
                confirmText="Eliminare questa creazione e le sue domande? Le richieste già arrivate restano. Se vuoi solo nasconderla, togli la spunta 'Visibile sul sito'."
              />
            </div>
          )
        }
      >
        {product ? `${product.emoji} ${product.name}` : 'Nuova creazione'}
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card content-start self-start">
          <h2 className="mb-4 font-display text-xl font-medium">Scheda</h2>
          <ActionForm action={saveProduct.bind(null, product?.id ?? null)}>
            <div className="grid grid-cols-[5rem_1fr] gap-3">
              <Labeled label="Emoji">
                <input name="emoji" defaultValue={product?.emoji ?? '🎨'} className="input text-center" />
              </Labeled>
              <Labeled label="Nome">
                <input name="name" defaultValue={product?.name} className="input" required />
              </Labeled>
            </div>
            <Labeled label="Indirizzo della pagina" help="Es. tazza → /richiesta/tazza. Solo minuscole e trattini.">
              <input name="slug" defaultValue={product?.slug} className="input" required pattern="[a-z0-9\-]+" />
            </Labeled>
            <Labeled label="Descrizione">
              <textarea name="description" rows={3} defaultValue={product?.description} className="input" />
            </Labeled>
            <div className="grid items-end gap-3 sm:grid-cols-3">
              <Labeled label="Da € (facoltativo)">
                <input name="price_from" inputMode="decimal" defaultValue={product?.price_from ?? ''} className="input" />
              </Labeled>
              <Labeled label="Giorni di lavoro">
                <input name="lead_time_days" type="number" min={0} defaultValue={product?.lead_time_days ?? ''} className="input" />
              </Labeled>
              <Labeled label="Max foto">
                <input name="max_photos" type="number" min={0} max={10} defaultValue={product?.max_photos ?? 5} className="input" />
              </Labeled>
            </div>
            <Labeled label="Consigli per le foto">
              <textarea name="photo_hint" rows={2} defaultValue={product?.photo_hint} className="input" />
            </Labeled>
            <Labeled label="Ordine" help="Numeri più bassi compaiono prima">
              <input name="sort" type="number" defaultValue={product?.sort ?? 0} className="input w-28" />
            </Labeled>
            <Check name="active" label="Visibile sul sito" defaultChecked={product?.active ?? true} />
          </ActionForm>
        </section>

        {product && (
          <section className="grid content-start gap-4">
            <h2 className="font-display text-xl font-medium">Domande del modulo</h2>
            <p className="-mt-2 text-sm text-inchiostro/70">
              Occasione, data, foto e contatti vengono chiesti sempre: qui metti solo le domande specifiche.
            </p>
            {product.product_questions.map((q) => (
              <details key={q.id} className="card p-4">
                <summary className="cursor-pointer font-display text-lg font-medium">
                  {q.label} {q.required && <span className="text-rosa">*</span>}
                  <span className="ml-2 text-sm font-normal text-inchiostro/70">{QUESTION_KIND_LABEL[q.kind]}</span>
                </summary>
                <div className="mt-4 grid gap-3">
                  <QuestionForm productId={product.id} question={q} />
                  <ConfirmAction action={deleteQuestion.bind(null, q.id)} label="Elimina domanda" confirmText="Eliminare questa domanda?" />
                </div>
              </details>
            ))}
            <div className="card bg-menta-chiaro p-4">
              <h3 className="mb-3 font-display text-lg font-medium">+ Aggiungi una domanda</h3>
              <QuestionForm productId={product.id} nextSort={(product.product_questions.at(-1)?.sort ?? 0) + 1} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}

function QuestionForm({ productId, question, nextSort = 0 }: { productId: string; question?: ProductQuestion; nextSort?: number }) {
  return (
    <ActionForm
      action={saveQuestion.bind(null, productId, question?.id ?? null)}
      submitLabel={question ? 'Salva' : 'Aggiungi'}
      successText={question ? 'Salvato ✓' : 'Aggiunta ✓'}
      resetOnSuccess={!question}
      className="grid gap-3"
    >
      <Labeled label="Domanda">
        <input name="label" defaultValue={question?.label} className="input" required />
      </Labeled>
      <Labeled label="Aiuto (facoltativo)" help="Testo piccolo sotto la domanda">
        <input name="help" defaultValue={question?.help} className="input" />
      </Labeled>
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <Labeled label="Tipo di risposta">
          <select name="kind" defaultValue={question?.kind ?? 'text'} className="input">
            {QUESTION_KINDS.map((k) => (
              <option key={k} value={k}>
                {QUESTION_KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </Labeled>
        <Labeled label="Ordine">
          <input name="sort" type="number" defaultValue={question?.sort ?? nextSort} className="input" />
        </Labeled>
      </div>
      <Labeled label="Opzioni" help="Solo per le domande a scelta: una per riga">
        <textarea name="options" rows={3} defaultValue={question?.options.join('\n')} className="input" />
      </Labeled>
      <Check name="required" label="Obbligatoria" defaultChecked={question?.required} />
    </ActionForm>
  );
}
