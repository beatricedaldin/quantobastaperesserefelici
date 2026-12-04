import { DateBlock, type Tone } from '@/admin-kit';
import { addDays, formatDate } from '@/lib/format';
import type { RequestStatus } from '@/lib/types';

const CLOSED: RequestStatus[] = ['consegnata', 'annullata'];

export function dueTone(due: string | null, status: RequestStatus, today: string): Tone {
  if (!due || CLOSED.includes(status)) return 'neutral';
  if (due <= today) return 'danger';
  return due <= addDays(today, 3) ? 'warning' : 'neutral';
}

export function DayBlock({ date, tone }: { date: string | null; tone?: Tone }) {
  if (!date) return <DateBlock main="–" top="data" />;
  return (
    <DateBlock
      tone={tone}
      main={formatDate(date, { month: undefined, year: undefined })}
      top={formatDate(date, { day: undefined, year: undefined, month: 'short' })}
    />
  );
}
