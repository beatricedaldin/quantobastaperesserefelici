import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { getSettings } from '@/lib/data/public';
import { formatDate, formatEuro, whatsAppLink } from '@/lib/format';
import { amountDue, availableMethods, formatIban, loadPaymentSettings, paypalLink, type PaymentSettings } from '@/lib/payments';
import { RECAP_TOKEN_RE, recapState } from '@/lib/recap';
import { createServiceClient } from '@/lib/supabase/service';
import { CONTACT_LABEL, DELIVERY_LABEL, type RequestRow } from '@/lib/types';
import { ConfirmButton } from './confirm-button';
import { CopyText } from './copy-text';

export const metadata: Metadata = { title: 'Riepilogo della richiesta', robots: { index: false, follow: false } };
export const instant = false;

export default function RiepilogoPage({ params }: PageProps<'/riepilogo/[token]'>) {
  return (
    <section className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <Suspense fallback={<p className="text-inchiostro/70">Carico il riepilogo…</p>}>
        <Recap params={params} />
      </Suspense>
    </section>
  );
}

async function Recap({ params }: Pick<PageProps<'/riepilogo/[token]'>, 'params'>) {
  const { token } = await params;
  const settings = await getSettings();

  // Stessa risposta per token inesistente, scaduto o già usato: non si rivela nulla sulla richiesta.
  const r = RECAP_TOKEN_RE.test(token) ? await loadByToken(token) : null;
  const state = r ? recapState(r) : 'scaduto';

  if (!r || state === 'scaduto' || state === 'nessuno') {
    return <Closed title="Questo link non è più valido" settings={settings} />;
  }
  const payments = await loadPaymentSettings(createServiceClient());

  if (state === 'confermato') {
    return (
      <>
        <Closed
          title="Riepilogo confermato, grazie"
          text={`Hai confermato il ${formatDate(r.customer_confirmed_at)}. Se vuoi cambiare qualcosa, scrivimi indicando il codice ${r.code}.`}
          settings={settings}
          code={r.code}
        />
        <PaymentInfo r={r} payments={payments} />
      </>
    );
  }

  const answers = Array.isArray(r.answers) ? r.answers : [];
  const rows: [string, string][] = [
    ['Creazione', `${r.product_name}${r.quantity > 1 ? ` × ${r.quantity}` : ''}`],
    ...answers.map((a): [string, string] => [a.label, a.value]),
    ...(r.occasion ? [['Occasione', r.occasion.replace(' 💛', '')] as [string, string]] : []),
    ...(r.due_date ? [['Serve entro', formatDate(r.due_date)] as [string, string]] : []),
    ...(r.customer_notes ? [['Le tue note', r.customer_notes] as [string, string]] : []),
    ...(r.price != null ? [['Prezzo concordato', formatEuro(r.price)] as [string, string]] : []),
    ...(r.payment_status === 'acconto' && r.deposit > 0 ? [['Già versati', formatEuro(r.deposit)] as [string, string]] : []),
    ...(r.payment_status === 'pagato' ? [['Pagamento', 'Già ricevuto, grazie'] as [string, string]] : []),
    ...(r.delivery !== 'da_definire' ? [['Consegna', DELIVERY_LABEL[r.delivery]] as [string, string]] : []),
    ...(r.shipping_address ? [['Indirizzo di spedizione', r.shipping_address] as [string, string]] : []),
  ];
  const contacts: [string, string][] = [
    ['Nome', r.customer_name],
    ['Ti contatto su', CONTACT_LABEL[r.contact_pref]],
    ...(r.customer_phone ? [['Telefono', r.customer_phone] as [string, string]] : []),
    ...(r.customer_email ? [['Email', r.customer_email] as [string, string]] : []),
    ...(r.customer_instagram ? [['Instagram', `@${r.customer_instagram}`] as [string, string]] : []),
    ...(r.city ? [['Città', r.city] as [string, string]] : []),
  ];
  const change = changeLink(settings, r.code);
  const methods = r.payment_status === 'pagato' ? [] : availableMethods(payments, r.delivery);

  return (
    <>
      <p className="occhiello text-rosa">Richiesta {r.code}</p>
      <h1 className="titolo-pagina mt-4">Ricontrolla la tua richiesta</h1>
      <p className="mt-5 text-lg">
        Prima di iniziare a dipingere, dai un&apos;occhiata: se è tutto giusto confermalo, altrimenti scrivimi cosa
        cambiare.
      </p>

      <Block title="Cosa realizzo" rows={rows} />
      <Block title="I tuoi dati" rows={contacts} />
      <p className="mt-4 text-sm text-inchiostro/70">
        {r.publish_consent
          ? 'Mi hai dato il permesso di pubblicare la foto della creazione finita.'
          : 'Non pubblicherò la foto della creazione finita.'}
      </p>

      <div className="mt-10 grid gap-4 rounded-2xl bg-giallo-chiaro p-6 sm:p-8">
        <p className="text-sm">
          Confermando accetti le{' '}
          <Link className="link" href="/condizioni" target="_blank">
            condizioni di vendita
          </Link>
          . La creazione è fatta su misura per te: dopo la conferma non c&apos;è il diritto di recesso di 14 giorni
          (art. 59 del Codice del Consumo).
        </p>
        <ConfirmButton token={token} methods={methods} />
        {change ? (
          <a href={change.href} target="_blank" rel="noreferrer" className="btn-bianco w-full sm:w-fit">
            Voglio cambiare qualcosa ({change.label})
          </a>
        ) : (
          <p className="text-sm">Per cambiare qualcosa rispondi al messaggio con cui ti ho mandato questo link.</p>
        )}
        <p className="text-sm text-inchiostro/70">
          Puoi confermare entro il {formatDate(r.recap_expires_at)}.
          {methods.length > 0 && ' Dopo la conferma, da questo link trovi i dati per pagare.'}
        </p>
      </div>
    </>
  );
}

async function loadByToken(token: string) {
  const { data } = await createServiceClient()
    .from('requests')
    .select('*')
    .eq('recap_token', token)
    .maybeSingle<RequestRow>();
  return data;
}

type Settings = Awaited<ReturnType<typeof getSettings>>;

function changeLink(s: Settings, code: string) {
  const wa = whatsAppLink(s.whatsapp_number, `Ciao! Per la richiesta ${code} vorrei cambiare: `);
  if (wa) return { href: wa, label: 'WhatsApp' };
  if (s.instagram_handle) return { href: `https://instagram.com/${s.instagram_handle}`, label: 'Instagram' };
  return null;
}

function PaymentInfo({ r, payments }: { r: RequestRow; payments: PaymentSettings }) {
  const due = amountDue(r);
  if (!r.payment_method || due === 0) return null;
  const amount = due == null ? 'l’importo che ti confermo' : formatEuro(due);

  return (
    <section className="card mt-8 grid gap-3">
      <h2 className="font-display text-2xl font-medium">Come pagare</h2>
      {r.payment_method === 'contanti' && (
        <p className="text-lg">Paghi {amount} in contanti quando ti consegno la creazione.</p>
      )}
      {r.payment_method === 'bonifico' && payments.iban && (
        <>
          <p className="text-lg">Bonifico di {amount}, con questi dati:</p>
          <dl className="grid gap-3">
            {payments.iban_holder && (
              <div>
                <dt className="text-sm font-semibold text-inchiostro/70">Intestatario</dt>
                <dd className="text-lg">{payments.iban_holder}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-semibold text-inchiostro/70">IBAN</dt>
              <dd className="flex flex-wrap items-center gap-3 text-lg">
                <span className="font-mono break-all">{formatIban(payments.iban)}</span>
                <CopyText text={payments.iban.replace(/\s+/g, '')} label="Copia IBAN" />
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-inchiostro/70">Causale</dt>
              <dd className="text-lg">Richiesta {r.code}</dd>
            </div>
          </dl>
        </>
      )}
      {r.payment_method === 'paypal' && payments.paypal_me && (
        <>
          <p className="text-lg">Paghi {amount} con PayPal, scegliendo “beni e servizi”. Nella nota scrivi “Richiesta {r.code}”.</p>
          <a href={paypalLink(payments.paypal_me, due)} target="_blank" rel="noreferrer" className="btn-rosa w-full sm:w-fit">
            Paga con PayPal
          </a>
        </>
      )}
      <p className="text-sm text-inchiostro/70">
        Questi dati restano su questa pagina: puoi tornarci con lo stesso link quando devi pagare.
      </p>
    </section>
  );
}

function Block({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="card mt-8">
      <h2 className="border-b border-inchiostro/15 pb-3 font-display text-2xl font-medium">{title}</h2>
      <dl className="mt-4 grid gap-4">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm font-semibold text-inchiostro/70">{k}</dt>
            <dd className="text-lg whitespace-pre-line">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Closed({ title, text, settings, code }: { title: string; text?: string; settings: Settings; code?: string }) {
  const change = changeLink(settings, code ?? '');
  return (
    <>
      <h1 className="titolo-sezione">{title}</h1>
      <p className="mt-5 text-lg">
        {text ?? 'Il link è scaduto, è già stato usato oppure non è corretto. Se hai bisogno, scrivimi in chat.'}
      </p>
      {change && (
        <a href={change.href} target="_blank" rel="noreferrer" className="btn-bianco mt-8">
          Scrivimi su {change.label}
        </a>
      )}
    </>
  );
}
