import type { Metadata } from 'next';
import { Fredoka, Nunito } from 'next/font/google';
import { ErrorReporter } from '@/components/error-reporter';
import './globals.css';

const fredoka = Fredoka({ variable: '--font-fredoka', subsets: ['latin'] });
const nunito = Nunito({ variable: '--font-nunito', subsets: ['latin'] });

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
    <html lang="it" className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ErrorReporter />
        {children}
      </body>
    </html>
  );
}
