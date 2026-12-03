import type { Metadata } from 'next';
import { getSettings } from '@/lib/data/public';

export const metadata: Metadata = { title: 'Informativa privacy' };

// Testo base: va fatto rivedere e completato con i dati del titolare (nome, P.IVA/CF, indirizzo).
export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_p]:mt-3">
      <h1 className="font-display text-4xl font-bold">Informativa privacy</h1>

      <h2>Chi tratta i tuoi dati</h2>
      <p>
        Il titolare del trattamento è la persona che gestisce &quot;Quanto basta per essere felici&quot;
        {s.contact_email ? `, contattabile all'indirizzo ${s.contact_email}` : ''}.
      </p>

      <h2>Quali dati e perché</h2>
      <p>
        Quando invii una richiesta raccolgo il tuo nome, i recapiti che scegli di lasciare, la città, le risposte al
        modulo e le foto che carichi. Li uso solo per valutare la richiesta, ricontattarti e realizzare la creazione.
        La base giuridica è l&apos;esecuzione di misure precontrattuali e del contratto richiesto da te.
      </p>

      <h2>Le foto</h2>
      <p>
        Le foto sono conservate in uno spazio privato, visibile solo a me, e vengono cancellate automaticamente{' '}
        {s.photo_retention_days} giorni dopo la consegna. Se carichi foto di altre persone (compresi minori), confermi
        di avere il loro consenso o quello di chi ne esercita la responsabilità genitoriale.
      </p>

      <h2>Pubblicazione</h2>
      <p>
        Pubblico la foto della creazione finita sui miei social solo se me lo hai permesso spuntando l&apos;apposita
        casella. Puoi revocare il permesso in qualsiasi momento.
      </p>

      <h2>Per quanto tempo</h2>
      <p>
        I dati della richiesta restano conservati per il tempo necessario alla gestione dell&apos;ordine e agli
        eventuali obblighi di legge; le foto come indicato sopra.
      </p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedere in qualsiasi momento di accedere ai tuoi dati, correggerli o cancellarli, e puoi proporre reclamo
        al Garante per la protezione dei dati personali.
      </p>

      <h2>Fornitori tecnici</h2>
      <p>
        Il sito usa servizi di hosting e database (Vercel, Supabase) che trattano i dati per mio conto come
        responsabili del trattamento.
      </p>
    </article>
  );
}
