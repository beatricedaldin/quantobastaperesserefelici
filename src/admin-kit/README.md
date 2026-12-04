# admin-kit

Pannello di amministrazione "operativo", pensato prima per il telefono. Server e Client Component per Next.js App Router, CSS semplice (non richiede Tailwind), nessuna dipendenza oltre a `next` e `react`.

## Copiarlo in un altro progetto

1. Copia la cartella `admin-kit/` in `src/`.
2. Nel layout dell'area admin (`app/admin/layout.tsx`):

```tsx
import { AdminTheme } from '@/admin-kit';
import '@/admin-kit/styles/kit.css';
import './theme.css';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminTheme>{children}</AdminTheme>;
}
```

3. Nelle pagine con navigazione, avvolgi il contenuto in `AdminShell`:

```tsx
<AdminShell
  config={{
    brand: { name: 'Il mio negozio', tagline: 'Pannello', href: '/admin' },
    nav: [
      { href: '/admin', label: 'Oggi', icon: 'home', exact: true },
      { href: '/admin/ordini', label: 'Ordini', icon: 'inbox' },
      { href: '/admin/impostazioni', label: 'Impostazioni', icon: 'settings', secondary: true },
    ],
    quickAction: { href: '/admin/ordini/nuovo', label: 'Nuovo ordine', shortLabel: 'Ordine' },
    siteLink: { href: '/', label: 'Vedi sito' },
  }}
  logoutAction={logout}
>
  {children}
</AdminShell>
```

Tieni al massimo 4 voci non `secondary`: stanno nella barra in basso insieme ad "Altro".

## Cambiare tema

Colori, raggi, densità e font stanno in un solo file, `theme.css`, che ridefinisce le variabili `--ak-*` su `.ak-root`. I valori di riserva e l'elenco completo sono all'inizio di `styles/kit.css`.

I font si dichiarano con `next/font` usando l'opzione `variable`; la classe va su un antenato del pannello (o su `AdminTheme` tramite `className`) e il tema la richiama:

```tsx
const testo = Inter({ variable: '--font-testo', subsets: ['latin'] });
```

```css
.ak-root {
  --ak-primary: #0b6b3a;
  --ak-on-primary: #ffffff;
  --ak-font-body: var(--font-testo), system-ui, sans-serif;
  --ak-radius: 8px;
  --ak-control-height: 2.75rem; /* densità: non scendere sotto 2.75rem (44px) */
  --ak-space: 1rem;
}
```

Temi di esempio in `themes/` (`notte`, `limone`): importa il file e passa `theme="notte"` ad `AdminTheme`, oppure copiane le variabili nel tuo `theme.css`.

Contrasto (WCAG AA): ogni coppia `--ak-X` / `--ak-on-X` deve stare almeno a 4,5:1, così come `--ak-text` e `--ak-text-muted` sui tre fondi (`bg`, `surface`, `surface-sunken`); `--ak-border-strong` e `--ak-focus` almeno a 3:1.

Tutti gli stili sono limitati a `.ak-root`, quindi il sito pubblico non cambia.

## Aspetto modificabile dal pannello

`AppearanceForm` offre tema, colore principale, caratteri, forma e dimensione del testo. Il progetto dichiara in un solo file un `AppearanceConfig` (temi, abbinamenti di font, valori predefiniti; vedi `components/admin/appearance.ts`) e:

1. salva i campi del modulo dopo `normalizeAppearance()`;
2. nel layout admin passa `appearanceProps(valore, config)` ad `AdminTheme`;
3. importa il CSS dei temi elencati.

Il colore personalizzato viene scurito o schiarito quando serve a mantenere il contrasto AA.

## Componenti

| File | Contenuto |
| --- | --- |
| `shell.tsx`, `nav.tsx` | `AdminTheme`, `AdminShell` (barra laterale su desktop, barra in basso su telefono) |
| `ui.tsx` | `PageHeader`, `BackLink`, `Card`, `Stack`, `Columns`, `Button`, `LinkButton`, `AnchorButton`, `ActionGrid`, `Badge`, `Notice`, `Disclosure`, `CodeBlock` |
| `data.tsx` | `StatGrid`, `List`, `ListRow`, `DateBlock`, `Thumb`, `DataTable`, `Tabs`, `SearchBar`, `KeyValue`, `Prose`, `Timeline`, `Gallery` |
| `charts.tsx` | `BarList` (con `format` per gli importi), `ColumnChart` |
| `form.tsx` | `Field`, `Input`, `Select`, `Textarea`, `Check`, `Switch`, `FieldRow`, `FieldGroup` |
| `actions.tsx` | `ActionForm` (salvataggio con esito), `ConfirmAction` (finestra di conferma), `CopyButton` |
| `states.tsx`, `error-state.tsx` | `EmptyState`, `LoadingState`, `ErrorState` |
| `login.tsx` | `LoginScreen`, `LoginForm` |

Contratti con il server:

- `ActionForm` e `ConfirmAction` ricevono un'azione che restituisce `{ ok: true, at } | { ok: false, error } | null`.
- `LoginForm` riceve un'azione `(erroreprecedente, formData) => Promise<string | null>`.

Le etichette predefinite sono in italiano e si sostituiscono tramite props (`ShellConfig`, `labels`, `submitLabel`, ...).
