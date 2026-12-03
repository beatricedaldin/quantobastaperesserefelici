import type { Metadata } from 'next';
import { Figtree, Fraunces } from 'next/font/google';
import { ErrorReporter } from '@/components/error-reporter';
import './globals.css';

const titoli = Fraunces({ variable: '--font-titoli', subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz', 'SOFT'] });
const testo = Figtree({ variable: '--font-testo', subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Quanto basta per essere felici',
    template: '%s · Quanto basta per essere felici',
  },
  description:
    'Creazioni dipinte a mano: tazze, ritrattini, fuoriporta, palline di Natale e piatti personalizzati con ritratti e scritte.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="it" className={`${titoli.variable} ${testo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ErrorReporter />
        {children}
      </body>
    </html>
  );
}
