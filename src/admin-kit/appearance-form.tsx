'use client';

import { useState, type ReactNode } from 'react';
import { ActionForm, type ActionResult } from './actions';
import { appearanceProps, SHAPES, SIZES, type Appearance, type AppearanceConfig } from './appearance';
import { FieldGroup } from './form';
import { cx } from './cx';

function Choice({ name, value, checked, onChange, children }: { name: string; value: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={cx('ak-choice', checked && 'ak-choice--on')}>
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="ak-choice__body">{children}</span>
    </label>
  );
}

/** Invia i campi `theme`, `color` (vuoto = colore del tema), `font`, `shape` e `size`. */
export function AppearanceForm({
  config,
  value,
  action,
}: {
  config: AppearanceConfig;
  value: Appearance;
  action: (formData: FormData) => Promise<ActionResult>;
}) {
  const [draft, setDraft] = useState(value);
  const set = (patch: Partial<Appearance>) => setDraft((d) => ({ ...d, ...patch }));
  const theme = config.themes.find((t) => t.id === draft.theme) ?? config.themes[0];
  const preview = appearanceProps(draft, config);

  return (
    <ActionForm action={action} stickySubmit submitLabel="Salva aspetto">
      <div className="ak-root ak-preview" data-ak-theme={preview.theme} style={{ ...preview.style, zoom: draft.size === 'grande' ? 1.125 : 1 }} aria-hidden>
        <p className="ak-eyebrow">Anteprima</p>
        <p className="ak-title">Ordini di oggi</p>
        <p className="ak-muted">Così appariranno testi e pulsanti.</p>
        <div className="ak-row">
          <span className="ak-btn ak-btn--primary">Salva</span>
          <span className="ak-btn ak-btn--secondary">Annulla</span>
          <span className="ak-badge ak-tone-primary">Nuovo</span>
        </div>
      </div>

      <FieldGroup title="Tema">
        <div className="ak-choices">
          {config.themes.map((t) => (
            <Choice key={t.id} name="theme" value={t.id} checked={draft.theme === t.id} onChange={() => set({ theme: t.id })}>
              <span className="ak-swatch" style={{ background: t.swatch.bg }}>
                <span style={{ background: t.swatch.surface }} />
                <span style={{ background: t.swatch.primary }} />
                <span style={{ background: t.swatch.text }} />
              </span>
              {t.label}
            </Choice>
          ))}
        </div>
      </FieldGroup>

      <FieldGroup title="Colore principale">
        <label className="ak-check">
          <input type="checkbox" checked={draft.color !== null} onChange={(e) => set({ color: e.target.checked ? theme.swatch.primary : null })} />
          <span>Usa un colore personalizzato</span>
        </label>
        {draft.color !== null && (
          <label className="ak-colorfield">
            <input type="color" value={draft.color} onChange={(e) => set({ color: e.target.value })} />
            <span className="ak-muted ak-small">Se serve per la leggibilità, la tonalità viene scurita o schiarita.</span>
          </label>
        )}
        <input type="hidden" name="color" value={draft.color ?? ''} />
      </FieldGroup>

      <FieldGroup title="Caratteri">
        <div className="ak-choices">
          {config.fonts.map((f) => (
            <Choice key={f.id} name="font" value={f.id} checked={draft.font === f.id} onChange={() => set({ font: f.id })}>
              <span className="ak-fontsample" style={{ fontFamily: f.display }}>
                {f.label}
              </span>
              <span className="ak-muted ak-small" style={{ fontFamily: f.body }}>
                {f.hint}
              </span>
            </Choice>
          ))}
        </div>
      </FieldGroup>

      <FieldGroup title="Forma">
        <div className="ak-choices">
          {SHAPES.map((s) => (
            <Choice key={s.id} name="shape" value={s.id} checked={draft.shape === s.id} onChange={() => set({ shape: s.id })}>
              {s.label}
            </Choice>
          ))}
        </div>
      </FieldGroup>

      <FieldGroup title="Dimensione del testo">
        <div className="ak-choices">
          {SIZES.map((s) => (
            <Choice key={s.id} name="size" value={s.id} checked={draft.size === s.id} onChange={() => set({ size: s.id })}>
              {s.label}
            </Choice>
          ))}
        </div>
      </FieldGroup>
    </ActionForm>
  );
}
