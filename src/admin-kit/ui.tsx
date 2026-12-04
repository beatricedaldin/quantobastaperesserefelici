import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx';
import { Icon, type IconName } from './icon';

export type Tone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'danger';
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'md' | 'sm';

type ButtonLook = { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; icon?: IconName };

export function buttonClass({ variant = 'secondary', size = 'md', block }: ButtonLook = {}) {
  return cx('ak-btn', `ak-btn--${variant}`, size === 'sm' && 'ak-btn--sm', block && 'ak-btn--block');
}

export function Button({ variant, size, block, icon, className, children, type = 'button', ...rest }: ButtonLook & ComponentProps<'button'>) {
  return (
    <button type={type} className={cx(buttonClass({ variant, size, block }), className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function LinkButton({ variant, size, block, icon, className, children, ...rest }: ButtonLook & ComponentProps<typeof Link>) {
  return (
    <Link className={cx(buttonClass({ variant, size, block }), className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}

/** Per link esterni, tel:, mailto: e download: niente prefetch né navigazione client. */
export function AnchorButton({ variant, size, block, icon, className, children, ...rest }: ButtonLook & ComponentProps<'a'>) {
  return (
    <a className={cx(buttonClass({ variant, size, block }), className)} {...rest}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </a>
  );
}

export function ButtonRow({ children }: { children: ReactNode }) {
  return <div className="ak-row">{children}</div>;
}

/** Griglia di pulsanti di pari larghezza, per le azioni rapide. */
export function ActionGrid({ children }: { children: ReactNode }) {
  return <div className="ak-actiongrid">{children}</div>;
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="ak-back">
      <Icon name="back" size={18} />
      {label}
    </Link>
  );
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  back,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="ak-pagehead">
      {back && <BackLink {...back} />}
      <div className="ak-pagehead__bar">
        <div className="ak-pagehead__text">
          {eyebrow && <p className="ak-eyebrow">{eyebrow}</p>}
          <h1 className="ak-title">{title}</h1>
          {description && <p className="ak-muted ak-pagehead__desc">{description}</p>}
        </div>
        {actions && <div className="ak-row">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({
  title,
  description,
  actions,
  tone,
  id,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** `highlight` per il riquadro principale dove si agisce. */
  tone?: 'highlight' | 'success';
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cx('ak-card', tone && `ak-card--${tone}`, className)}>
      {(title || actions) && (
        <div className="ak-card__head">
          {title && <h2 className="ak-h2">{title}</h2>}
          {actions}
        </div>
      )}
      {description && <p className="ak-muted ak-card__desc">{description}</p>}
      {children}
    </section>
  );
}

export function Stack({ children, gap = 'md', className }: { children: ReactNode; gap?: 'sm' | 'md' | 'lg'; className?: string }) {
  return <div className={cx('ak-stack', `ak-stack--${gap}`, className)}>{children}</div>;
}

export function Columns({ children, layout = 'even' }: { children: ReactNode; layout?: 'even' | 'aside' }) {
  return <div className={cx('ak-columns', `ak-columns--${layout}`)}>{children}</div>;
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="ak-sectiontitle">
      <h2 className="ak-h2">{children}</h2>
      {aside}
    </div>
  );
}

export function Badge({ tone = 'neutral', solid, struck, children }: { tone?: Tone; solid?: boolean; struck?: boolean; children: ReactNode }) {
  return <span className={cx('ak-badge', `ak-tone-${tone}`, solid && 'ak-badge--solid', struck && 'ak-badge--struck')}>{children}</span>;
}

export function Notice({ tone = 'info', children, role }: { tone?: Tone; children: ReactNode; role?: 'status' | 'alert' }) {
  return (
    <div role={role} className={cx('ak-notice', `ak-tone-${tone}`)}>
      {children}
    </div>
  );
}

export function Disclosure({ summary, children, boxed }: { summary: ReactNode; children: ReactNode; boxed?: boolean }) {
  return (
    <details className={cx('ak-disclosure', boxed && 'ak-card ak-disclosure--boxed')}>
      <summary>
        <span className="ak-disclosure__label">{summary}</span>
        <Icon name="chevron" size={18} />
      </summary>
      <div className="ak-disclosure__body">{children}</div>
    </details>
  );
}

export function CodeBlock({ children }: { children: ReactNode }) {
  // tabIndex: il blocco scorre in orizzontale e deve essere raggiungibile da tastiera.
  return (
    <pre className="ak-code" tabIndex={0}>
      {children}
    </pre>
  );
}
