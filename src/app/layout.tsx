import type { Metadata, Viewport } from 'next';
import { Figtree, Fraunces } from 'next/font/google';
import { SiteAnalytics } from '@/components/analytics';
import { ErrorReporter } from '@/components/error-reporter';
import { BRAND, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

const titoli = Fraunces({ variable: '--font-titoli', subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz', 'SOFT'] });
const testo = Figtree({ variable: '--font-testo', subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: 'website', locale: 'it_IT', siteName: SITE_NAME, title: SITE_NAME, description: SITE_DESCRIPTION },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = { themeColor: BRAND.crema };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="it" className={`${titoli.variable} ${testo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <ErrorReporter />
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
