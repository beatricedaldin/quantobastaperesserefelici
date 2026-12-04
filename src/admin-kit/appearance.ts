import type { CSSProperties } from 'react';

export type ShapeId = 'tema' | 'morbidi' | 'netti';
export type SizeId = 'normale' | 'grande';

export type Appearance = { theme: string; color: string | null; font: string; shape: ShapeId; size: SizeId };

export type ThemeOption = {
  id: string;
  label: string;
  /** Valore di `data-ak-theme`; assente per il tema base del progetto. */
  dataTheme?: string;
  dark?: boolean;
  /** Devono coincidere con --ak-bg, --ak-surface, --ak-text e --ak-primary del tema: servono ad anteprima e calcolo del contrasto. */
  swatch: { bg: string; surface: string; text: string; primary: string };
};

export type FontOption = { id: string; label: string; hint: string; body: string; display: string };

export type AppearanceConfig = { themes: ThemeOption[]; fonts: FontOption[]; defaults: Appearance };

export const SHAPES: { id: ShapeId; label: string }[] = [
  { id: 'tema', label: 'Come il tema' },
  { id: 'morbidi', label: 'Angoli morbidi' },
  { id: 'netti', label: 'Angoli netti' },
];

export const SIZES: { id: SizeId; label: string }[] = [
  { id: 'normale', label: 'Normale' },
  { id: 'grande', label: 'Grande' },
];

const RADII: Record<Exclude<ShapeId, 'tema'>, Record<string, string>> = {
  morbidi: { '--ak-radius': '18px', '--ak-radius-control': '999px', '--ak-radius-pill': '999px', '--ak-radius-multiline': '14px' },
  netti: { '--ak-radius': '4px', '--ak-radius-control': '4px', '--ak-radius-pill': '4px', '--ak-radius-multiline': '4px' },
};

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

/** Accetta qualunque valore salvato: le scelte sconosciute tornano a quelle predefinite. */
export function normalizeAppearance(raw: unknown, { themes, fonts, defaults }: AppearanceConfig): Appearance {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const pick = <T extends string>(value: unknown, list: { id: T }[], fallback: T) => list.find((o) => o.id === value)?.id ?? fallback;
  return {
    theme: pick(v.theme, themes, defaults.theme),
    color: isHexColor(v.color) ? v.color.toLowerCase() : defaults.color,
    font: pick(v.font, fonts, defaults.font),
    shape: pick(v.shape, SHAPES, defaults.shape),
    size: pick(v.size, SIZES, defaults.size),
  };
}

type Rgb = [number, number, number];

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const toHex = (c: Rgb) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
const mix = (a: string, b: string, amount: number) => {
  const [x, y] = [toRgb(a), toRgb(b)];
  return toHex(x.map((n, i) => n + (y[i] - n) * amount) as Rgb);
};
const luminance = (hex: string) => {
  const [r, g, b] = toRgb(hex).map((n) => {
    const c = n / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Avvicina `color` a `target` finché raggiunge 4,5:1 su tutti i fondi indicati. */
function readable(color: string, target: string, backgrounds: string[]) {
  for (let step = 0; step < 20; step++) {
    const candidate = mix(color, target, step / 20);
    if (backgrounds.every((bg) => contrast(candidate, bg) >= 4.5)) return candidate;
  }
  return target;
}

/** Varianti del colore principale che rispettano il contrasto AA sul tema scelto. */
export function primaryScale(color: string, theme: ThemeOption) {
  const { bg, surface, text } = theme.swatch;
  const primary = readable(color, theme.dark ? '#ffffff' : '#000000', [bg, surface]);
  const onPrimary = contrast(primary, '#ffffff') >= 4.5 ? '#ffffff' : '#000000';
  const soft = mix(surface, primary, 0.16);
  return {
    '--ak-primary': primary,
    '--ak-on-primary': onPrimary,
    '--ak-primary-hover': mix(primary, onPrimary === '#ffffff' ? '#000000' : '#ffffff', 0.22),
    '--ak-primary-soft': soft,
    '--ak-on-primary-soft': readable(primary, text, [soft]),
    '--ak-chart': primary,
  };
}

export function appearanceProps(appearance: Appearance, config: AppearanceConfig) {
  const theme = config.themes.find((t) => t.id === appearance.theme) ?? config.themes[0];
  const font = config.fonts.find((f) => f.id === appearance.font) ?? config.fonts[0];
  const style = {
    '--ak-font-body': font.body,
    '--ak-font-display': font.display,
    ...(appearance.shape === 'tema' ? {} : RADII[appearance.shape]),
    ...(appearance.color ? primaryScale(appearance.color, theme) : {}),
  } as CSSProperties;
  return { theme: theme.dataTheme, style, size: appearance.size };
}
