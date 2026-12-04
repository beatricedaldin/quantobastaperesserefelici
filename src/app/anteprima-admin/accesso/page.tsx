import Link from 'next/link';
import { LoginForm, LoginScreen } from '@/admin-kit';
import { PiattoDipinto } from '@/components/decorazioni';
import { fakeLogin } from '../actions';
import { BASE } from '../data';
import { previewOnly } from '../guard';

export const metadata = { title: 'Accesso' };

export default function PreviewLogin() {
  previewOnly();
  return (
    <LoginScreen
      brand={{ name: 'Quanto basta', tagline: 'per essere felici' }}
      eyebrow="Area riservata"
      title="Accedi al pannello"
      description="Anteprima: qualsiasi dato mostra il messaggio di errore."
      aside={<PiattoDipinto />}
      back={
        <Link href={BASE} className="ak-textlink">
          ← Torna all’anteprima
        </Link>
      }
    >
      <LoginForm action={fakeLogin} />
    </LoginScreen>
  );
}
