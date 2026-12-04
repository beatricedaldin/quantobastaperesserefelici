import { cx } from './cx';
import { Card } from './ui';

export type Datum = { label: string; value: number };

export function BarList({
  title,
  data,
  empty = 'Ancora nessun dato.',
  format,
}: {
  title: string;
  data: Datum[];
  empty?: string;
  /** Con un formato (es. importi in euro) la colonna dei valori si allarga. */
  format?: (value: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <Card title={title}>
      {data.length === 0 ? (
        <p className="ak-muted">{empty}</p>
      ) : (
        <ul className={cx('ak-barlist', format && 'ak-barlist--wide')}>
          {data.map((d) => (
            <li key={d.label}>
              <span className="ak-barlist__label" title={d.label}>
                {d.label}
              </span>
              <span className="ak-barlist__track" aria-hidden>
                <span style={{ width: `${(d.value / max) * 100}%` }} />
              </span>
              <span className="ak-barlist__value">{format ? format(d.value) : d.value}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function ColumnChart({ title, data }: { title: string; data: Datum[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <Card title={title}>
      <ol className="ak-columnchart">
        {data.map((d, i) => (
          <li key={i}>
            <span className="ak-sr">{`${d.label}: ${d.value}`}</span>
            <span className="ak-columnchart__value" aria-hidden>
              {d.value || ''}
            </span>
            <span className="ak-columnchart__plot" aria-hidden>
              <span style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 0 }} />
            </span>
            <span className="ak-columnchart__label" aria-hidden>
              {d.label}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
