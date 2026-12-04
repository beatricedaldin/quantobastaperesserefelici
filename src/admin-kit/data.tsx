import Link from 'next/link';
import type { ReactNode } from 'react';
import { cx } from './cx';
import { Icon } from './icon';
import type { Tone } from './ui';

export type StatItem = { label: string; value: ReactNode; href?: string; tone?: Tone };

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <ul className="ak-stats">
      {items.map((s) => {
        const cls = cx('ak-stat', s.tone && `ak-stat--toned ak-tone-${s.tone}`);
        const inner = (
          <>
            <span className="ak-stat__value">{s.value}</span>
            <span className="ak-stat__label">
              {s.label}
              {s.href && <Icon name="chevron" size={14} />}
            </span>
          </>
        );
        return (
          <li key={s.label}>
            {s.href ? (
              <Link href={s.href} className={cls}>
                {inner}
              </Link>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function List({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul className="ak-list" aria-label={label}>
      {children}
    </ul>
  );
}

export function ListRow({
  href,
  leading,
  title,
  subtitle,
  meta,
  badges,
  actions,
  dimmed,
}: {
  href?: string;
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  badges?: ReactNode;
  /** Controlli propri della riga: stanno fuori dal link per non annidare elementi interattivi. */
  actions?: ReactNode;
  dimmed?: boolean;
}) {
  const body = (
    <>
      {leading && <span className="ak-listrow__leading">{leading}</span>}
      <span className="ak-listrow__main">
        <span className="ak-listrow__title">{title}</span>
        {subtitle && <span className="ak-listrow__subtitle">{subtitle}</span>}
        {meta && <span className="ak-listrow__meta">{meta}</span>}
        {badges && <span className="ak-listrow__badges">{badges}</span>}
      </span>
      {href && (
        <span className="ak-listrow__chevron">
          <Icon name="chevron" size={18} />
        </span>
      )}
    </>
  );
  return (
    <li className={cx('ak-listitem', dimmed && 'ak-listitem--dimmed')}>
      {href ? (
        <Link href={href} className="ak-listrow ak-listrow--link">
          {body}
        </Link>
      ) : (
        <div className="ak-listrow">{body}</div>
      )}
      {actions && <div className="ak-listitem__actions">{actions}</div>}
    </li>
  );
}

export function DateBlock({ top, main, tone = 'neutral' }: { top: ReactNode; main: ReactNode; tone?: Tone }) {
  return (
    <span className={cx('ak-date', `ak-tone-${tone}`)}>
      <span className="ak-date__main">{main}</span>
      <span className="ak-date__top">{top}</span>
    </span>
  );
}

export function Thumb({ children }: { children: ReactNode }) {
  return (
    <span className="ak-thumb" aria-hidden>
      {children}
    </span>
  );
}

export type Column<T> = { header: string; cell: (row: T) => ReactNode; align?: 'end' };

/** Tabella su schermo largo; sotto i 640px ogni riga diventa una scheda con le intestazioni come etichette. */
export function DataTable<T>({ caption, columns, rows, rowKey }: { caption: string; columns: Column<T>[]; rows: T[]; rowKey: (row: T) => string }) {
  // I ruoli espliciti servono perché il layout a schede cambia display e alcuni browser perdono la semantica.
  return (
    <table className="ak-table" role="table">
      <caption className="ak-sr">{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((c) => (
            <th key={c.header} role="columnheader" scope="col" data-align={c.align}>
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((r) => (
          <tr key={rowKey(r)} role="row">
            {columns.map((c) => (
              <td key={c.header} role="cell" data-label={c.header} data-align={c.align}>
                {c.cell(r)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export type TabItem = { label: string; href: string; active?: boolean; count?: number };

export function Tabs({ label, items, size = 'md', prefix }: { label: string; items: TabItem[]; size?: 'md' | 'sm'; prefix?: string }) {
  return (
    <nav aria-label={label} className={cx('ak-tabs', size === 'sm' && 'ak-tabs--sm')}>
      {prefix && <span className="ak-tabs__prefix">{prefix}</span>}
      {items.map((t) => (
        <Link key={t.label} href={t.href} aria-current={t.active ? 'page' : undefined} className="ak-tab">
          {t.label}
          {t.count != null && <span className="ak-tab__count">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Form GET sull'URL corrente: i parametri da conservare vanno in `keep`. */
export function SearchBar({
  label,
  placeholder,
  defaultValue,
  name = 'q',
  keep = {},
  submitLabel = 'Cerca',
}: {
  label: string;
  placeholder?: string;
  defaultValue?: string;
  name?: string;
  keep?: Record<string, string | undefined>;
  submitLabel?: string;
}) {
  return (
    <form role="search" className="ak-search">
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      {/* key: il campo non controllato va ricreato quando cambia la ricerca nell'URL. */}
      <input key={defaultValue} type="search" name={name} aria-label={label} placeholder={placeholder} defaultValue={defaultValue} className="ak-input" />
      <button type="submit" className="ak-btn ak-btn--secondary">
        <Icon name="search" size={18} />
        <span className="ak-search__label">{submitLabel}</span>
      </button>
    </form>
  );
}

export function KeyValue({ items }: { items: ([ReactNode, ReactNode] | false | null | undefined | '')[] }) {
  return (
    <dl className="ak-kv">
      {items.map(
        (item, i) =>
          item && (
            <div key={i}>
              <dt>{item[0]}</dt>
              <dd>{item[1]}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

export function Prose({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <dl className="ak-prose">
      {items.map((a, i) => (
        <div key={i}>
          <dt>{a.label}</dt>
          <dd>{a.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Timeline({ entries }: { entries: { when: ReactNode; what: ReactNode }[] }) {
  return (
    <ol className="ak-timeline">
      {entries.map((e, i) => (
        <li key={i}>
          <span className="ak-muted">{e.when}</span>
          <span>{e.what}</span>
        </li>
      ))}
    </ol>
  );
}

export function Gallery({ images }: { images: { src: string; alt: string }[] }) {
  return (
    <ul className="ak-gallery">
      {images.map((img) => (
        <li key={img.src}>
          <a href={img.src} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- accetta URL temporanei o esterni non ottimizzabili */}
            <img src={img.src} alt={img.alt} />
          </a>
        </li>
      ))}
    </ul>
  );
}
