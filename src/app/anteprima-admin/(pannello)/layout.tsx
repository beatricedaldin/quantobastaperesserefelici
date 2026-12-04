import { AdminShell } from '@/admin-kit';
import { shellConfig } from '@/components/admin/config';
import { BASE } from '../data';

export default function PreviewShell({ children }: { children: React.ReactNode }) {
  const config = { ...shellConfig(BASE), siteLink: { href: `${BASE}/accesso`, label: 'Schermata di accesso' } };
  return (
    <AdminShell config={config}>
      {children}
    </AdminShell>
  );
}
