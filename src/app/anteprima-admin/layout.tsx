import type { Metadata } from 'next';
import '@/admin-kit/styles/kit.css';
import '@/admin-kit/themes/limone.css';
import '@/admin-kit/themes/notte.css';
import '@/admin-kit/themes/salvia.css';
import { fontClassNames } from '@/components/admin/appearance';
import '../admin/theme.css';
import { previewOnly } from './guard';
import { ThemeProvider } from './theme-provider';

export const metadata: Metadata = {
  title: { default: 'Anteprima pannello', template: '%s · Anteprima' },
  robots: { index: false },
};

export default function PreviewLayout({ children }: LayoutProps<'/anteprima-admin'>) {
  previewOnly();
  return <ThemeProvider className={fontClassNames}>{children}</ThemeProvider>;
}
