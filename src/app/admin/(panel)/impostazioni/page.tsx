import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  analyzeBackup,
  changeOwnPassword,
  restoreBackup,
  saveAppearance,
  saveContactSettings,
  saveOwnerSettings,
  savePaymentSettings,
  saveRequestSettings,
  saveSiteSettings,
} from '@/app/admin/actions';
import { AppearanceForm, LoadingState, normalizeAppearance, PageHeader } from '@/admin-kit';
import { AccountSettings } from '@/components/admin/account-settings';
import { appearanceConfig } from '@/components/admin/appearance';
import { BackupPanel } from '@/components/admin/backup-panel';
import { PaymentSettingsForm } from '@/components/admin/payment-settings';
import { settingsSection, SettingsView } from '@/components/admin/settings-view';
import { requireAdmin } from '@/lib/auth';
import type { PaymentSettings } from '@/lib/payments';
import type { Settings } from '@/lib/types';

export const metadata: Metadata = { title: 'Impostazioni' };
export const instant = false;

export default function ImpostazioniPage({ searchParams }: PageProps<'/admin/impostazioni'>) {
  return (
    <div className="ak-narrow">
      <PageHeader title="Impostazioni" />
      <Suspense fallback={<LoadingState />}>
        <Sections searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Sections({ searchParams }: Pick<PageProps<'/admin/impostazioni'>, 'searchParams'>) {
  const section = settingsSection((await searchParams).sezione);
  const { supabase, email } = await requireAdmin();
  const { data, error } = await supabase.from('settings').select('*').single();
  if (error) throw error;
  const settings = data as Settings;
  const payments = section === 'pagamenti' ? await supabase.from('payment_settings').select('*').maybeSingle() : null;

  return (
    <SettingsView
      base="/admin"
      section={section}
      settings={settings}
      appearance={<AppearanceForm config={appearanceConfig} value={normalizeAppearance(settings.admin_theme, appearanceConfig)} action={saveAppearance} />}
      account={<AccountSettings email={email} action={changeOwnPassword} />}
      payments={<PaymentSettingsForm value={(payments?.data as PaymentSettings | null) ?? null} action={savePaymentSettings} />}
      backup={<BackupPanel downloadHref="/admin/backup" analyze={analyzeBackup} restore={restoreBackup} />}
      actions={{ requests: saveRequestSettings, contacts: saveContactSettings, site: saveSiteSettings, owner: saveOwnerSettings }}
    />
  );
}

