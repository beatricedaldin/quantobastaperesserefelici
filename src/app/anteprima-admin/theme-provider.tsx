'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import { AdminTheme, AppearanceForm, appearanceProps, normalizeAppearance, type Appearance } from '@/admin-kit';
import { appearanceConfig } from '@/components/admin/appearance';

const Context = createContext<{ appearance: Appearance; setAppearance: (a: Appearance) => void }>({
  appearance: appearanceConfig.defaults,
  setAppearance: () => {},
});

export function ThemeProvider({ children, className }: { children: ReactNode; className: string }) {
  const [appearance, setAppearance] = useState(appearanceConfig.defaults);
  return (
    <Context value={{ appearance, setAppearance }}>
      <AdminTheme {...appearanceProps(appearance, appearanceConfig)} className={className}>
        {children}
      </AdminTheme>
    </Context>
  );
}

/** Nell'anteprima il salvataggio resta in memoria e si perde ricaricando la pagina. */
export function PreviewAppearance() {
  const { appearance, setAppearance } = useContext(Context);
  return (
    <AppearanceForm
      config={appearanceConfig}
      value={appearance}
      action={async (fd) => {
        setAppearance(normalizeAppearance(Object.fromEntries(fd), appearanceConfig));
        return { ok: true, at: Date.now() };
      }}
    />
  );
}
