import { Suspense } from 'react';
import { LoadingState, PageHeader } from '@/admin-kit';
import { AccountSettings } from '@/components/admin/account-settings';
import { BackupPanel } from '@/components/admin/backup-panel';
import { settingsSection, SettingsView } from '@/components/admin/settings-view';
import { fakeAnalyze, fakeRestore, fakeSave } from '../../actions';
import { BASE } from '../../data';
import { previewOnly } from '../../guard';
import { PreviewAppearance } from '../../theme-provider';

export const metadata = { title: 'Impostazioni' };

const SETTINGS = {
  accepting_requests: true,
  closed_message: 'Riapro le richieste a breve.',
  whatsapp_number: '+39 000 0000000',
  instagram_handle: 'profilo_di_prova',
  contact_email: 'prova@example.com',
  about_title: 'Chi sono',
  about_text: 'Testo di prova.',
  photo_retention_days: 30,
};

export default function PreviewSettings({ searchParams }: PageProps<'/anteprima-admin/impostazioni'>) {
  previewOnly();
  return (
    <div className="ak-narrow">
      <PageHeader title="Impostazioni" />
      <Suspense fallback={<LoadingState />}>
        <Sections searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Sections({ searchParams }: Pick<PageProps<'/anteprima-admin/impostazioni'>, 'searchParams'>) {
  const section = settingsSection((await searchParams).sezione);
  return (
    <SettingsView
      base={BASE}
      section={section}
      settings={SETTINGS}
      appearance={<PreviewAppearance />}
      account={<AccountSettings email="prova@example.com" action={fakeSave} />}
      backup={<BackupPanel downloadHref="#" analyze={fakeAnalyze} restore={fakeRestore} />}
      actions={{ requests: fakeSave, contacts: fakeSave, site: fakeSave }}
    />
  );
}
