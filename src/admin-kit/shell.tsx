import Link from 'next/link';
import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { Icon, type IconName } from './icon';
import { ActiveBottomLinks, ActiveSideLinks, BottomLinks, SideLinks } from './nav';

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  /** Attiva solo sul percorso esatto (tipico della home del pannello). */
  exact?: boolean;
  /** Su telefono finisce nel menu "Altro" invece che nella barra in basso. */
  secondary?: boolean;
};

export type ShellConfig = {
  brand: { name: string; tagline: string; href: string };
  nav: NavItem[];
  quickAction?: { href: string; label: string; shortLabel: string };
  siteLink?: { href: string; label: string };
  logoutLabel?: string;
  moreLabel?: string;
  closeLabel?: string;
  navLabel?: string;
  skipLabel?: string;
};

/** Applica i token del tema: tutti gli stili del kit sono limitati a questo elemento. */
export function AdminTheme({
  children,
  theme,
  className,
  style,
  size,
}: {
  children: ReactNode;
  theme?: string;
  className?: string;
  style?: CSSProperties;
  size?: 'normale' | 'grande';
}) {
  return (
    <div className={className ? `ak-root ${className}` : 'ak-root'} data-ak-theme={theme} data-ak-size={size} style={style}>
      {children}
    </div>
  );
}

export function AdminShell({
  config,
  logoutAction,
  banner,
  children,
}: {
  config: ShellConfig;
  logoutAction?: () => void | Promise<void>;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const {
    brand,
    nav,
    quickAction,
    siteLink,
    logoutLabel = 'Esci',
    moreLabel = 'Altro',
    closeLabel = 'Chiudi',
    navLabel = 'Pannello',
    skipLabel = 'Vai al contenuto',
  } = config;

  const footer = (siteLink || logoutAction) && (
    <div className="ak-shellfoot">
      {siteLink && (
        <Link href={siteLink.href} target="_blank" className="ak-sidelink">
          <Icon name="external" size={22} />
          <span>{siteLink.label}</span>
        </Link>
      )}
      {logoutAction && (
        <form action={logoutAction}>
          <button type="submit" className="ak-sidelink">
            <Icon name="logout" size={22} />
            <span>{logoutLabel}</span>
          </button>
        </form>
      )}
    </div>
  );

  const brandLink = (
    <Link href={brand.href} className="ak-brand">
      <span className="ak-brand__name">{brand.name}</span>
      <span className="ak-brand__tagline">{brand.tagline}</span>
    </Link>
  );

  const bar = { items: nav, moreLabel, closeLabel, footer };

  return (
    <div className="ak-shell">
      <a href="#ak-content" className="ak-skip">
        {skipLabel}
      </a>

      <aside className="ak-sidebar">
        {brandLink}
        {quickAction && (
          <Link href={quickAction.href} className="ak-btn ak-btn--primary ak-btn--block">
            <Icon name="plus" size={18} />
            {quickAction.label}
          </Link>
        )}
        <nav aria-label={navLabel} className="ak-sidenav">
          <Suspense fallback={<SideLinks items={nav} />}>
            <ActiveSideLinks items={nav} />
          </Suspense>
        </nav>
        {footer}
      </aside>

      <header className="ak-topbar">
        {brandLink}
        {quickAction && (
          <Link href={quickAction.href} className="ak-btn ak-btn--primary ak-btn--sm" aria-label={quickAction.label}>
            <Icon name="plus" size={18} />
            {quickAction.shortLabel}
          </Link>
        )}
      </header>

      <main id="ak-content" tabIndex={-1} className="ak-main">
        {banner}
        {children}
      </main>

      <nav aria-label={navLabel} className="ak-bottombar">
        <Suspense fallback={<BottomLinks {...bar} />}>
          <ActiveBottomLinks {...bar} />
        </Suspense>
      </nav>
    </div>
  );
}
