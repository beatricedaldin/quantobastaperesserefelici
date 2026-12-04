'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import { Icon } from './icon';
import type { NavItem } from './shell';

function isActive(item: NavItem, pathname?: string) {
  if (!pathname) return false;
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavLink({ item, pathname, className, onClick }: { item: NavItem; pathname?: string; className: string; onClick?: () => void }) {
  return (
    <Link href={item.href} className={className} aria-current={isActive(item, pathname) ? 'page' : undefined} onClick={onClick}>
      <Icon name={item.icon} size={22} />
      <span className="ak-nav__label">{item.label}</span>
    </Link>
  );
}

export function SideLinks({ items, pathname }: { items: NavItem[]; pathname?: string }) {
  return items.map((item) => <NavLink key={item.href} item={item} pathname={pathname} className="ak-sidelink" />);
}

export function ActiveSideLinks({ items }: { items: NavItem[] }) {
  return <SideLinks items={items} pathname={usePathname()} />;
}

type BarProps = { items: NavItem[]; moreLabel: string; closeLabel: string; footer?: ReactNode };

export function BottomLinks({ items, moreLabel, closeLabel, footer, pathname }: BarProps & { pathname?: string }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const primary = items.filter((i) => !i.secondary);
  const secondary = items.filter((i) => i.secondary);
  const hasMore = secondary.length > 0 || !!footer;
  const close = () => sheet.current?.close();

  return (
    <>
      {primary.map((item) => (
        <NavLink key={item.href} item={item} pathname={pathname} className="ak-bottomlink" />
      ))}
      {hasMore && (
        <button
          type="button"
          aria-haspopup="dialog"
          className={cx('ak-bottomlink', secondary.some((i) => isActive(i, pathname)) && 'ak-bottomlink--active')}
          onClick={() => sheet.current?.showModal()}
        >
          <Icon name="more" size={22} />
          <span className="ak-nav__label">{moreLabel}</span>
        </button>
      )}
      {hasMore && (
        <dialog ref={sheet} className="ak-dialog" aria-labelledby={titleId} onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="ak-sheet">
            <div className="ak-card__head">
              <h2 id={titleId} className="ak-h2">
                {moreLabel}
              </h2>
              <button type="button" className="ak-btn ak-btn--ghost ak-btn--sm" onClick={close}>
                {closeLabel}
              </button>
            </div>
            {secondary.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} className="ak-sidelink" onClick={close} />
            ))}
            {footer}
          </div>
        </dialog>
      )}
    </>
  );
}

export function ActiveBottomLinks(props: BarProps) {
  return <BottomLinks {...props} pathname={usePathname()} />;
}
