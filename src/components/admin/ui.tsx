import type { ReactNode } from 'react';
import { STATUS_COLOR, STATUS_LABEL, PAYMENT_LABEL, type PaymentStatus, type RequestStatus } from '@/lib/types';

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{children}</h1>
      {action}
    </div>
  );
}

export function Loading() {
  return <p role="status" className="py-10 text-center font-display text-lg text-inchiostro/70 italic">Carico…</p>;
}

export function StatusChip({ status }: { status: RequestStatus }) {
  return <span className={`chip ${STATUS_COLOR[status]}`}>{STATUS_LABEL[status]}</span>;
}

const PAYMENT_COLOR: Record<PaymentStatus, string> = {
  da_pagare: 'bg-rosa-chiaro text-rosa',
  acconto: 'bg-giallo-chiaro text-inchiostro',
  pagato: 'bg-menta-chiaro text-inchiostro',
};

export function PaymentChip({ status }: { status: PaymentStatus }) {
  return <span className={`chip ${PAYMENT_COLOR[status]}`}>{PAYMENT_LABEL[status]}</span>;
}

export function Labeled({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {help && <span className="field-help">{help}</span>}
      {children}
    </label>
  );
}

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-center gap-3 font-semibold">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 shrink-0 accent-rosa" />
      {label}
    </label>
  );
}
