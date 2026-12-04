import { AdminTheme, appearanceProps, normalizeAppearance } from '@/admin-kit';
import '@/admin-kit/styles/kit.css';
import '@/admin-kit/themes/limone.css';
import '@/admin-kit/themes/notte.css';
import '@/admin-kit/themes/salvia.css';
import { appearanceConfig, fontClassNames } from '@/components/admin/appearance';
import { getSettings } from '@/lib/data/public';
import './theme.css';

// Il pannello deve restare utilizzabile anche se le impostazioni non si leggono.
async function savedAppearance() {
  try {
    return normalizeAppearance((await getSettings()).admin_theme, appearanceConfig);
  } catch {
    return appearanceConfig.defaults;
  }
}

export default async function AdminRootLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <AdminTheme {...appearanceProps(await savedAppearance(), appearanceConfig)} className={fontClassNames}>
      {children}
    </AdminTheme>
  );
}
