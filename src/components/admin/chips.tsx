import { Badge, type Tone } from '@/admin-kit';
import { PAYMENT_LABEL, STATUS_LABEL, type PaymentStatus, type RequestStatus } from '@/lib/types';

const STATUS_LOOK: Record<RequestStatus, { tone: Tone; solid?: boolean; struck?: boolean }> = {
  nuova: { tone: 'primary', solid: true },
  in_attesa_info: { tone: 'warning' },
  accettata: { tone: 'success' },
  in_lavorazione: { tone: 'info', solid: true },
  pronta: { tone: 'success', solid: true },
  consegnata: { tone: 'neutral' },
  annullata: { tone: 'neutral', struck: true },
};

const PAYMENT_TONE: Record<PaymentStatus, Tone> = { da_pagare: 'danger', acconto: 'warning', pagato: 'success' };

export function StatusChip({ status }: { status: RequestStatus }) {
  return <Badge {...STATUS_LOOK[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function PaymentChip({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONE[status]}>{PAYMENT_LABEL[status]}</Badge>;
}
