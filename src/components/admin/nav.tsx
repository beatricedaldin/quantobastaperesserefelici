'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  ['/admin', 'Panoramica', 'M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z'],
  ['/admin/richieste', 'Richieste', 'M4 13l2-8h12l2 8v6H4zM4 13h5l1 2h4l1-2h5'],
  ['/admin/eventi', 'Eventi', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],
  ['/admin/creazioni', 'Creazioni', 'M4 20c4 0 6-1 6-4a3 3 0 0 0-6 1c0 1 0 2-1 3zM10 13l9-9 2 2-9 9'],
  ['/admin/impostazioni', 'Impostazioni', 'Opzioni', 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6'],
  ['/admin/log', 'Log', 'M12 4l9 16H3zM12 10v4M12 17v.5'],
] as const;

type Variant = 'top' | 'bottom';

export function AdminNav({ variant }: { variant: Variant }) {
  return <AdminNavLinks variant={variant} pathname={usePathname()} />;
}

type Item = readonly [string, string, string] | readonly [string, string, string, string];

export function AdminNavLinks({ variant, pathname }: { variant: Variant; pathname?: string }) {
  return (NAV as readonly Item[]).map((item) => {
    const [href, label] = item;
    const short = item.length === 4 ? item[2] : label;
    const icon = item[item.length - 1];
    const active = href === '/admin' ? pathname === href : pathname?.startsWith(href);
    const style =
      variant === 'top'
        ? `flex items-center gap-2 border-b-3 px-3 py-2.5 text-sm font-semibold ${active ? 'border-rosa text-rosa' : 'border-transparent hover:border-inchiostro/30'}`
        : `flex min-w-0 flex-col items-center gap-1 border-t-3 py-2 text-[11px] font-semibold -outline-offset-3 ${active ? 'border-rosa text-rosa' : 'border-transparent'}`;
    return (
      <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={style}>
        <svg
          viewBox="0 0 24 24"
          aria-hidden
          className={variant === 'top' ? 'h-4 w-4' : 'h-5 w-5'}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={icon} />
        </svg>
        <span className="max-w-full truncate">{variant === 'top' ? label : short}</span>
      </Link>
    );
  });
}
