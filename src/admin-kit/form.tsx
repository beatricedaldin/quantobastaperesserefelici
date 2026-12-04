import type { ComponentProps, ReactNode } from 'react';
import { cx } from './cx';

export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="ak-field">
      <span className="ak-label">{label}</span>
      {help && <span className="ak-help">{help}</span>}
      {children}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cx('ak-input', className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cx('ak-input', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cx('ak-input', className)} {...props} />;
}

export function Check({ label, ...props }: { label: string } & Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <label className="ak-check">
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}

/** Interruttore acceso/spento: nel modulo si comporta come una checkbox. */
export function Switch({ label, ...props }: { label: string } & Omit<ComponentProps<'input'>, 'type' | 'role'>) {
  return (
    <label className="ak-check ak-switch">
      <input type="checkbox" role="switch" {...props} />
      <span>{label}</span>
    </label>
  );
}

/** `fixed` mantiene le colonne anche su telefono: solo per campi corti. */
export function FieldRow({ children, columns = 2, fixed }: { children: ReactNode; columns?: 2 | 3; fixed?: boolean }) {
  return <div className={cx('ak-fieldrow', `ak-fieldrow--${columns}`, fixed && 'ak-fieldrow--fixed')}>{children}</div>;
}

export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="ak-fieldgroup">
      <legend className="ak-h2">{title}</legend>
      {children}
    </fieldset>
  );
}
