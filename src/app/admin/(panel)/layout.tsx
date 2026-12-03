import type { Metadata } from 'next';
import Link from 'next/link';
import { logout } from '../login/actions';

export const metadata: Metadata = {
  title: { default: 'Pannello', template: '%s · Pannello' },
  robots: { index: false },
};

const NAV = [
  ['/admin', '📊', 'Panoramica'],
  ['/admin/richieste', '📥', 'Richieste'],
  ['/admin/eventi', '📅', 'Eventi'],
  ['/admin/creazioni', '🎨', 'Creazioni'],
  ['/admin/impostazioni', '⚙️', 'Impostazioni'],
  ['/admin/log', '🐞', 'Log'],
] as const;

export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="flex flex-1 flex-col pb-20 sm:pb-0">
      <header className="border-b-2 border-inchiostro bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/admin" className="font-display text-lg font-bold">
            quanto basta <span className="text-rosa">· pannello</span>
          </Link>
          <nav className="hidden gap-1 sm:flex">
            {NAV.map(([href, icon, label]) => (
              <Link key={href} href={href} className="rounded-full px-3 py-1.5 font-semibold hover:bg-giallo-chiaro">
                {icon} {label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="underline" target="_blank">
              Vedi sito
            </Link>
            <form action={logout}>
              <button className="underline">Esci</button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</div>

      {/* Barra in basso su telefono: il pannello si usa soprattutto da lì. */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t-2 border-inchiostro bg-white sm:hidden">
        {NAV.map(([href, icon, label]) => (
          <Link key={href} href={href} className="flex flex-col items-center py-2 text-[10px] font-semibold">
            <span className="text-xl" aria-hidden>
              {icon}
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
