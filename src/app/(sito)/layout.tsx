import Link from 'next/link';
import { getSettings } from '@/lib/data/public';
import { whatsAppLink } from '@/lib/format';

export default function SitoLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b-2 border-inchiostro bg-crema/95 backdrop-blur">
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="font-display text-lg font-bold leading-tight sm:text-xl">
            quanto basta <span className="text-rosa">per essere felici</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-3">
            <Link href="/eventi" className="rounded-full px-3 py-1.5 font-display font-semibold hover:bg-giallo-chiaro">
              Eventi
            </Link>
            <Link href="/richiesta" className="btn-rosa btn-piccolo">
              Richiedi
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </>
  );
}

async function Footer() {
  const s = await getSettings();
  const wa = whatsAppLink(s.whatsapp_number);
  return (
    <footer className="mt-16 border-t-2 border-inchiostro bg-viola-chiaro">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg">
          Fatto a mano, con il cuore <span aria-hidden>💛</span>
        </p>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          {s.instagram_handle && (
            <a className="underline" href={`https://instagram.com/${s.instagram_handle}`} target="_blank" rel="noreferrer">
              Instagram @{s.instagram_handle}
            </a>
          )}
          {wa && (
            <a className="underline" href={wa} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          )}
          {s.contact_email && (
            <a className="underline" href={`mailto:${s.contact_email}`}>
              {s.contact_email}
            </a>
          )}
          <Link className="underline" href="/privacy">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
