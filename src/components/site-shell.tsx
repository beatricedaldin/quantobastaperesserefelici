import type { ReactNode } from 'react';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { getSettings } from '@/lib/data/public';
import { whatsAppLink } from '@/lib/format';
import { ownerSedi, taxIdLine } from '@/lib/legal';

/** Header, contenuto e footer del sito pubblico; usato anche dalla pagina 404, che sta fuori dal gruppo (sito). */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#contenuto" className="btn-giallo sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-30">
        Vai al contenuto
      </a>
      <header className="sticky top-0 z-20 border-b border-inchiostro/12 bg-crema/95 backdrop-blur">
        <nav aria-label="Principale" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link href="/" className="font-display leading-none">
            <span className="block text-xl font-semibold tracking-tight sm:text-2xl">Quanto basta</span>
            <span className="block text-sm text-rosa italic sm:text-base">per essere felici</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-5">
            <Link href="/eventi" className="px-2 py-2 font-semibold underline-offset-8 hover:underline">
              Eventi
            </Link>
            <Link href="/richiesta" className="btn-rosa btn-piccolo">
              Richiedi
            </Link>
          </div>
        </nav>
      </header>

      <main id="contenuto" className="flex-1">
        {children}
      </main>

      <Footer />
    </>
  );
}

// Con cacheComponents new Date() fuori da una cache bloccherebbe il prerender del layout.
async function currentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

async function Footer() {
  const s = await getSettings();
  const wa = whatsAppLink(s.whatsapp_number);
  const sedi = ownerSedi(s);
  // Partita IVA in home page: obbligatoria per i siti di attività (art. 35 DPR 633/72).
  const legale = [
    s.owner_name,
    taxIdLine(s.owner_tax_id),
    sedi.legale && `Sede legale: ${sedi.legale}`,
    sedi.operativa && `Sede operativa: ${sedi.operativa}`,
  ].filter(Boolean);
  return (
    <footer className="su-scuro bg-inchiostro text-crema">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 sm:py-12 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="font-display text-2xl leading-none font-medium tracking-tight sm:text-3xl">
            Quanto basta
            <span className="block text-giallo italic">per essere felici</span>
          </p>
          <p className="mt-4 text-crema/80">Creazioni su misura, dipinte a mano.</p>
          <p className="mt-6 text-xs text-crema/70">
            © {await currentYear()} Quanto basta per essere felici. Tutti i diritti riservati: creazioni, immagini e testi
            non possono essere riprodotti senza permesso.
          </p>
          {legale.length > 0 && <p className="mt-2 text-xs text-crema/70">{legale.join(' · ')}</p>}
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm md:justify-end">
          {s.instagram_handle && (
            <li>
              <a className="link inline-flex min-h-11 items-center" href={`https://instagram.com/${s.instagram_handle}`} target="_blank" rel="noreferrer">
                Instagram @{s.instagram_handle}
              </a>
            </li>
          )}
          {wa && (
            <li>
              <a className="link inline-flex min-h-11 items-center" href={wa} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            </li>
          )}
          {s.contact_email && (
            <li>
              <a className="link inline-flex min-h-11 items-center break-all" href={`mailto:${s.contact_email}`}>
                {s.contact_email}
              </a>
            </li>
          )}
          <li>
            <Link className="link inline-flex min-h-11 items-center" href="/condizioni">
              Condizioni di vendita
            </Link>
          </li>
          <li>
            <Link className="link inline-flex min-h-11 items-center" href="/privacy">
              Privacy
            </Link>
          </li>
          <li>
            <Link className="link inline-flex min-h-11 items-center" href="/privacy#cookie">
              Cookie
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
