import type { ReactNode } from 'react';
import { Icon, type IconName } from './icon';

export function EmptyState({ title, children, icon = 'inbox', action }: { title: string; children?: ReactNode; icon?: IconName; action?: ReactNode }) {
  return (
    <div className="ak-empty">
      <span className="ak-empty__icon">
        <Icon name={icon} size={24} />
      </span>
      <p className="ak-empty__title">{title}</p>
      {children && <p className="ak-muted">{children}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Carico…', rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div role="status" className="ak-loading">
      <span className="ak-sr">{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="ak-skeleton" aria-hidden />
      ))}
    </div>
  );
}
