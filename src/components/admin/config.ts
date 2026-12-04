import type { ShellConfig } from '@/admin-kit';

export function shellConfig(base = '/admin'): ShellConfig {
  return {
    brand: { name: 'Quanto basta', tagline: 'Pannello', href: base },
    nav: [
      { href: base, label: 'Oggi', icon: 'home', exact: true },
      { href: `${base}/richieste`, label: 'Richieste', icon: 'inbox' },
      { href: `${base}/eventi`, label: 'Eventi', icon: 'calendar' },
      { href: `${base}/creazioni`, label: 'Creazioni', icon: 'brush' },
      { href: `${base}/impostazioni`, label: 'Impostazioni', icon: 'settings', secondary: true },
    ],
    quickAction: { href: `${base}/richieste/nuova`, label: 'Aggiungi richiesta', shortLabel: 'Richiesta' },
    siteLink: { href: '/', label: 'Vedi sito' },
  };
}
