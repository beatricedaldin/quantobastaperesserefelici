import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { AdminNav, AdminNavLinks } from '@/components/admin/nav';
import { logout } from '../login/actions';

export const metadata: Metadata = {
  title: { default: 'Pannello', template: '%s · Pannello' },
  robots: { index: false },
};

export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="flex flex-1 flex-col pb-20 md:pb-0">
      <header className="border-b border-inchiostro/12 bg-carta">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/admin" className="font-display leading-none">
            <span className="block text-lg font-semibold">Quanto basta</span>
            <span className="occhiello text-rosa">Pannello</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="link" target="_blank">
              Vedi sito
            </Link>
            <form action={logout}>
              <button className="link cursor-pointer">Esci</button>
            </form>
          </div>
        </div>
        <nav aria-label="Pannello" className="mx-auto hidden max-w-6xl gap-1 px-2 md:flex">
          <Suspense fallback={<AdminNavLinks variant="top" />}>
            <AdminNav variant="top" />
          </Suspense>
        </nav>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</div>

      {/* Barra in basso su telefono: il pannello si usa soprattutto da lì. */}
      <nav
        aria-label="Pannello"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-inchiostro/15 bg-carta pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <Suspense fallback={<AdminNavLinks variant="bottom" />}>
          <AdminNav variant="bottom" />
        </Suspense>
      </nav>
    </div>
  );
}
