import type { Metadata } from 'next';
import { AdminShell } from '@/admin-kit';
import { shellConfig } from '@/components/admin/config';
import { logout } from '../login/actions';

export const metadata: Metadata = {
  title: { default: 'Pannello', template: '%s · Pannello' },
  robots: { index: false },
};

export default function PanelLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <AdminShell config={shellConfig()} logoutAction={logout}>
      {children}
    </AdminShell>
  );
}
