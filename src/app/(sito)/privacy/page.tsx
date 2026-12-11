import type { Metadata } from 'next';
import { getSettings } from '@/lib/data/public';
import { PHOTO_UPLOAD } from '@/lib/features';
import { ownerSedi, taxIdLine } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Informativa privacy',
  description: 'Come tratto i dati di chi mi chiede una creazione: cosa raccolgo, perché, per quanto tempo e i tuoi diritti.',
};

const ULTIMO_AGGIORNAMENTO = '11 dicembre 2026';

export default async function PrivacyPage() {
  const s = await getSettings();
  const contatti = [
    s.contact_email && `email ${s.contact_email}`,
    s.whatsapp_number && 'WhatsApp',
    s.instagram_handle && `Instagram @${s.instagram_handle}`,
  ].filter(Boolean);
  // Dati del titolare obbligatori per l'art. 13 GDPR (Impostazioni → Dati legali): le voci vuote non vengono mostrate.
  const sedi = ownerSedi(s);
  const titolare = [s.owner_name, taxIdLine(s.owner_tax_id), sedi.legale ? `con sede in ${sedi.legale}` : s.owner_city].filter(Boolean);

  return (
    <article className="mx-auto max-w-2xl px-5 py-14 sm:py-20 [&_h2]:mt-10 [&_h2]:border-t [&_h2]:border-inchiostro/20 [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-medium [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="titolo-pagina">Informativa privacy</h1>
      <p className="text-sm text-inchiostro/70">Ultimo aggiornamento: {ULTIMO_AGGIORNAMENTO}</p>

      <h2>Chi tratta i tuoi dati</h2>
      <p>
        Il titolare del trattamento è{' '}
        {titolare.length ? titolare.join(', ') : 'la persona che gestisce “Quanto basta per essere felici”'}.
        {contatti.length > 0 && <> Puoi scrivermi per qualsiasi domanda sui tuoi dati: {contatti.join(', ')}.</>}
      </p>

      <h2>Quali dati raccolgo e perché</h2>
      <p>Quando invii una richiesta dal sito raccolgo:</p>
      <ul>
        <li>il tuo nome e i recapiti che scegli di lasciare (telefono, email o profilo Instagram);</li>
        <li>la città, l&apos;occasione, la data entro cui ti serve la creazione e le risposte alle domande del modulo;</li>
        <li>le note che decidi di scrivermi;</li>
        <li>quando confermi il riepilogo, il metodo con cui scegli di pagare.</li>
      </ul>
      <p>
        Li uso solo per valutare la richiesta, ricontattarti, concordare prezzo e tempi e realizzare la creazione. La base
        giuridica è l&apos;esecuzione di misure precontrattuali e del contratto richiesti da te (art. 6.1.b GDPR). Senza
        questi dati non posso gestire la richiesta.
      </p>

      <h2>Il riepilogo prima di iniziare</h2>
      <p>
        Prima di iniziare il lavoro posso mandarti un link personale con il riepilogo della richiesta, da ricontrollare e
        confermare. Il link è segreto, vale al massimo 14 giorni e smette di funzionare quando confermi. Le modifiche
        che mi chiedi vengono annotate con la data, così entrambi sappiamo cosa è stato concordato.
      </p>

      <h2>Le foto</h2>
      {PHOTO_UPLOAD ? (
        <p>
          Le foto che carichi sono conservate in uno spazio privato, visibile solo a me, e vengono cancellate
          automaticamente {s.photo_retention_days} giorni dopo la consegna.
        </p>
      ) : (
        <p>
          Il sito non raccoglie foto. Dopo l&apos;invio della richiesta ricevi un codice e, se la creazione le richiede,
          mi mandi le foto su WhatsApp o Instagram indicando quel codice.
        </p>
      )}
      <p>
        Uso le foto solo come riferimento per realizzare la tua creazione: non le pubblico e non le condivido con
        nessuno. Le cancello quando la creazione è stata consegnata. Se mi mandi foto di altre persone, compresi minori,
        confermi di avere il loro consenso o quello di chi ne esercita la responsabilità genitoriale.
      </p>

      <h2>Pubblicazione del lavoro finito</h2>
      <p>
        A volte mostro sui miei canali la foto della creazione finita, mai le foto che mi hai mandato. Lo faccio solo se
        me lo hai permesso spuntando l&apos;apposita casella del modulo (art. 6.1.a GDPR). Se la creazione ritrae altre
        persone, spuntandola confermi di avere anche il loro consenso. Puoi revocare il permesso in qualsiasi momento:
        rimuovo la foto dai miei canali appena possibile.
      </p>

      <h2>Per quanto tempo</h2>
      <p>
        Conservo i dati della richiesta per tutto il tempo in cui la seguo. Dodici mesi dopo la richiesta, se non è
        ancora in lavorazione, il sito cancella in automatico nome, recapiti, note e risposte: resta solo un dato anonimo
        (tipo di creazione, data, prezzo, occasione e città) che uso per statistiche sulla mia attività. I documenti
        fiscali, se previsti, sono conservati a parte per il tempo richiesto dalla legge.
      </p>

      <h2>Con chi li condivido</h2>
      <p>
        Non vendo né cedo i tuoi dati. Per far funzionare il sito mi appoggio a fornitori tecnici che li trattano per
        mio conto come responsabili del trattamento: Vercel (hosting del sito e statistiche delle visite), Supabase (database) e, per avvisarmi
        delle nuove richieste via email, Resend. Questi fornitori possono conservare i dati anche fuori dall&apos;Unione
        europea, in particolare negli Stati Uniti. Il trasferimento avviene con le garanzie previste dal GDPR: decisione
        di adeguatezza (EU-U.S. Data Privacy Framework) o clausole contrattuali standard della Commissione europea.
      </p>
      <p>
        Se mi scrivi su WhatsApp o Instagram, quei servizi sono gestiti da Meta, che tratta i dati secondo la propria
        informativa.
      </p>
      <p>
        Il sito non incassa pagamenti e non vede mai i dati della tua carta o del tuo conto. Se paghi con bonifico o
        PayPal, i dati del pagamento li trattano la tua banca o PayPal secondo le loro informative; io vedo solo che il
        pagamento è arrivato e da chi, come per qualsiasi bonifico o pagamento ricevuto.
      </p>

      <h2 id="cookie">Cookie e dati tecnici</h2>
      <p>
        Il sito non usa cookie di profilazione, e i caratteri tipografici sono caricati dal sito stesso, senza servizi
        esterni. Per sapere quante persone visitano le pagine uso Vercel Web Analytics, che non usa cookie e non
        riconosce i singoli visitatori: conta le visite in forma aggregata (pagina vista, paese, tipo di dispositivo e
        browser), senza conservare l&apos;indirizzo IP. La base giuridica è il mio legittimo interesse a capire come
        viene usato il sito (art. 6.1.f GDPR). L&apos;unico cookie è quello tecnico di accesso all&apos;area
        riservata, che riguarda solo me. Per bloccare gli invii automatici di spam il sito conserva per al massimo un
        giorno una versione cifrata dell&apos;indirizzo IP, da cui non si può risalire all&apos;indirizzo. In caso di
        malfunzionamento registra il tipo di browser usato, per poter correggere l&apos;errore.
      </p>

      <h2>I tuoi diritti</h2>
      <p>
        Puoi chiedermi in qualsiasi momento di accedere ai tuoi dati, correggerli, cancellarli, limitarne l&apos;uso,
        riceverli in un formato leggibile o opporti al trattamento, e puoi revocare il consenso alla pubblicazione.
        Basta scrivermi ai contatti indicati sopra. Hai anche il diritto di proporre reclamo al Garante per la
        protezione dei dati personali (
        <a className="link" href="https://www.garanteprivacy.it" target="_blank" rel="noreferrer">
          garanteprivacy.it
        </a>
        ).
      </p>
    </article>
  );
}
