export const SITE_NAME = 'Quanto basta per essere felici';
export const SITE_DESCRIPTION =
  'Creazioni dipinte a mano: tazze, ritrattini, fuoriporta, palline di Natale e piatti personalizzati con ritratti e scritte.';

// NEXT_PUBLIC_* è inserita in build: i link assoluti (sitemap, Open Graph) prendono il dominio di quel momento.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const BRAND = {
  crema: '#fbf6ec',
  inchiostro: '#2a2135',
  rosa: '#a82253',
  giallo: '#f3bd45',
} as const;
