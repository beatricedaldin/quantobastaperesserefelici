import { SiteShell } from '@/components/site-shell';

export default function SitoLayout({ children }: LayoutProps<'/'>) {
  return <SiteShell>{children}</SiteShell>;
}
