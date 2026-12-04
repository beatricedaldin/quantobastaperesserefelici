'use client';

import type { ReactNode } from 'react';
import { Icon } from './icon';
import { buttonClass } from './ui';

export function ErrorState({
  title = 'Qualcosa non ha funzionato',
  children = 'Riprova tra un attimo.',
  detail,
  retry,
  retryLabel = 'Riprova',
}: {
  title?: string;
  children?: ReactNode;
  detail?: string;
  retry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div role="alert" className="ak-empty">
      <span className="ak-empty__icon ak-tone-danger">
        <Icon name="alert" size={24} />
      </span>
      <h1 className="ak-empty__title">{title}</h1>
      <p className="ak-muted">{children}</p>
      {detail && <p className="ak-muted ak-small">{detail}</p>}
      {retry && (
        <button type="button" onClick={retry} className={buttonClass({ variant: 'primary' })}>
          {retryLabel}
        </button>
      )}
    </div>
  );
}
