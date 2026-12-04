import { Figtree, Fraunces, IBM_Plex_Sans, Manrope, Newsreader, Nunito, Nunito_Sans, Source_Sans_3 } from 'next/font/google';
import type { AppearanceConfig, FontOption } from '@/admin-kit';

// preload: false: il browser scarica solo i file dell'abbinamento effettivamente usato.
const bottegaDisplay = Fraunces({ variable: '--font-bottega-display', subsets: ['latin'], axes: ['opsz', 'SOFT'], preload: false });
const bottegaBody = Figtree({ variable: '--font-bottega-body', subsets: ['latin'], preload: false });
const manrope = Manrope({ variable: '--font-pulito', subsets: ['latin'], preload: false });
const newsreader = Newsreader({ variable: '--font-editoriale-display', subsets: ['latin'], preload: false });
const sourceSans = Source_Sans_3({ variable: '--font-editoriale-body', subsets: ['latin'], preload: false });
const nunito = Nunito({ variable: '--font-morbido-display', subsets: ['latin'], preload: false });
const nunitoSans = Nunito_Sans({ variable: '--font-morbido-body', subsets: ['latin'], preload: false });
const plex = IBM_Plex_Sans({ variable: '--font-tecnico', subsets: ['latin'], preload: false });

export const fontClassNames = [bottegaDisplay, bottegaBody, manrope, newsreader, sourceSans, nunito, nunitoSans, plex]
  .map((f) => f.variable)
  .join(' ');

const pair = (id: string, label: string, hint: string, display: string, body: string, serif = false): FontOption => ({
  id,
  label,
  hint,
  display: `var(${display}), ${serif ? 'ui-serif, Georgia, serif' : 'ui-sans-serif, system-ui, sans-serif'}`,
  body: `var(${body}), ui-sans-serif, system-ui, sans-serif`,
});

export const appearanceConfig: AppearanceConfig = {
  themes: [
    { id: 'bottega', label: 'Bottega', swatch: { bg: '#fbf6ec', surface: '#fffdf9', text: '#2a2135', primary: '#a82253' } },
    { id: 'salvia', label: 'Salvia', dataTheme: 'salvia', swatch: { bg: '#eef3ee', surface: '#ffffff', text: '#1d2b24', primary: '#1f5a45' } },
    { id: 'limone', label: 'Limone', dataTheme: 'limone', swatch: { bg: '#fff6b8', surface: '#ffffff', text: '#0f2a1d', primary: '#0b6b3a' } },
    { id: 'notte', label: 'Notte', dataTheme: 'notte', dark: true, swatch: { bg: '#0e1116', surface: '#171b22', text: '#eef1f6', primary: '#c6f24e' } },
  ],
  fonts: [
    pair('bottega', 'Bottega', 'Caldo, artigianale', '--font-bottega-display', '--font-bottega-body', true),
    pair('pulito', 'Pulito', 'Moderno, neutro', '--font-pulito', '--font-pulito'),
    pair('editoriale', 'Editoriale', 'Elegante, da rivista', '--font-editoriale-display', '--font-editoriale-body', true),
    pair('morbido', 'Morbido', 'Amichevole, tondo', '--font-morbido-display', '--font-morbido-body'),
    pair('tecnico', 'Tecnico', 'Preciso, gestionale', '--font-tecnico', '--font-tecnico'),
  ],
  defaults: { theme: 'bottega', color: null, font: 'bottega', shape: 'tema', size: 'normale' },
};
