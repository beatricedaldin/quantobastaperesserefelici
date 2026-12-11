import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/data/public';
import { ownerSedi, taxIdLine } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Condizioni di vendita',
  description: 'Come si ordina una creazione su misura: prezzi, pagamento, tempi, consegna, recesso e garanzia.',
};

const ULTIMO_AGGIORNAMENTO = '11 dicembre 2026';

export default async function CondizioniPage() {
  const s = await getSettings();
  const sedi = ownerSedi(s);
  const contatti = [
    s.contact_email && `email ${s.contact_email}`,
    s.whatsapp_number && `WhatsApp ${s.whatsapp_number}`,
    s.instagram_handle && `Instagram @${s.instagram_handle}`,
  ].filter(Boolean);
  const venditore = [
    s.owner_name ?? 'Quanto basta per essere felici',
    taxIdLine(s.owner_tax_id),
    sedi.legale ? `sede legale in ${sedi.legale}` : s.owner_city,
    sedi.operativa && `sede operativa in ${sedi.operativa}`,
  ].filter(Boolean);

  return (
    <article className="mx-auto max-w-2xl px-5 py-14 sm:py-20 [&_h2]:mt-10 [&_h2]:border-t [&_h2]:border-inchiostro/20 [&_h2]:pt-6 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-medium [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
      <h1 className="titolo-pagina">Condizioni di vendita</h1>
      <p className="text-sm text-inchiostro/70">Ultimo aggiornamento: {ULTIMO_AGGIORNAMENTO}</p>

      <h2>Chi vende</h2>
      <p>
        Le creazioni di “Quanto basta per essere felici” sono realizzate e vendute da {venditore.join(', ')}.
        {contatti.length > 0 && <> Mi trovi qui: {contatti.join(', ')}.</>}
      </p>

      <h2>Le creazioni</h2>
      <p>
        Ogni creazione è dipinta a mano e realizzata su misura, a partire dalle tue indicazioni. Piccole differenze di
        colore, tratto o forma rispetto a bozze, foto di esempio o lavori precedenti sono normali in un oggetto fatto a
        mano e lo rendono unico.
      </p>

      <h2>Come si ordina</h2>
      <ul>
        <li>
          Mandi una richiesta dal sito (o in chat, o al mercatino). La richiesta non ti impegna a nulla: serve a me per
          capire cosa desideri.
        </li>
        <li>Ti ricontatto per definire i dettagli, il prezzo, i tempi e il modo di consegna.</li>
        <li>
          Ti mando un link con il riepilogo di tutto quello che abbiamo concordato. L&apos;ordine è confermato, e il
          contratto concluso, quando premi “È tutto giusto, confermo”. Fino a quel momento puoi cambiare idea senza
          alcun costo.
        </li>
      </ul>

      <h2>Prezzo e pagamento</h2>
      <p>
        Il prezzo è quello indicato nel riepilogo. Le eventuali spese di spedizione sono a parte e te le comunico prima
        che tu confermi. Non chiedo acconti.
      </p>
      <p>
        Puoi pagare con i metodi che trovi nel riepilogo: contanti alla consegna a mano, bonifico o PayPal. Con bonifico
        o PayPal il pagamento va fatto prima della spedizione o della consegna; dopo la conferma, dallo stesso link
        trovi i dati per pagare.
      </p>

      <h2>Tempi</h2>
      <p>
        La data entro cui ti serve la creazione viene concordata e riportata nel riepilogo. Faccio il possibile per
        rispettarla; se per un imprevisto non ci riuscissi, ti avviso subito e decidiamo insieme se aspettare o
        annullare l&apos;ordine. In caso di annullamento ti restituisco per intero quanto hai già pagato.
      </p>

      <h2>Consegna</h2>
      <ul>
        <li>
          <strong>A mano</strong>: ritiro concordato o consegna a un mercatino o evento a cui partecipo, senza costi
          aggiuntivi.
        </li>
        <li>
          <strong>Spedizione</strong>: con Poste Italiane all&apos;indirizzo che mi indichi, al costo delle tariffe di
          Poste Italiane per il pacco scelto. Ti mando il codice di tracciamento quando parte.
        </li>
      </ul>
      <p>
        Fino alla consegna nelle tue mani la creazione viaggia a mio rischio. Se arriva danneggiata, scrivimi appena
        possibile con qualche foto della creazione e dell&apos;imballo, così troviamo una soluzione.
      </p>

      <h2>Diritto di recesso</h2>
      <p>
        Le creazioni sono realizzate su misura e personalizzate per te: per questo, una volta confermato l&apos;ordine,
        non si applica il diritto di recesso di 14 giorni previsto per gli acquisti a distanza (art. 59, comma 1, lettera
        c, del Codice del Consumo). Prima della conferma puoi invece rinunciare liberamente.
      </p>

      <h2>Garanzia</h2>
      <p>
        Se acquisti come consumatore hai sempre diritto alla garanzia legale di conformità (artt. 128 e seguenti del
        Codice del Consumo), valida due anni dalla consegna. Se la creazione presenta un difetto o non corrisponde a
        quanto concordato nel riepilogo, scrivimi appena te ne accorgi: a seconda dei casi la sistemo, la rifaccio o ti
        restituisco il prezzo.
      </p>

      <h2>Diritti sulle creazioni</h2>
      <p>
        La creazione che acquisti è tua. Disegni, idee e immagini restano mie: non possono essere riprodotti o usati a
        fini commerciali senza il mio permesso. Per la pubblicazione delle foto del lavoro finito vale quanto scritto
        nell&apos;
        <Link className="link" href="/privacy">
          informativa privacy
        </Link>
        .
      </p>

      <h2>Reclami e controversie</h2>
      <p>
        Per qualsiasi problema scrivimi ai contatti indicati sopra: rispondo il prima possibile e cerco sempre una
        soluzione insieme. Il contratto è regolato dalla legge italiana. Se sei un consumatore, per eventuali
        controversie è competente il giudice del luogo in cui risiedi.
      </p>
    </article>
  );
}
