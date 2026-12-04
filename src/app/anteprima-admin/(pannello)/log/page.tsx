import { Badge, ButtonRow, Card, CodeBlock, ConfirmAction, Disclosure, EmptyState, LoadingState, Notice, PageHeader, Stack } from '@/admin-kit';
import { fakeConfirm } from '../../actions';
import { ErrorDemo } from './error-demo';
import { previewOnly } from '../../guard';

export const metadata = { title: 'Stati' };

export default function PreviewStates() {
  previewOnly();
  return (
    <>
      <PageHeader title="Registro e stati" description="Voce di registro, avvisi, caricamento, vuoto ed errore." />
      <Stack>
        <Card>
          <Stack gap="sm">
            <ButtonRow>
              <Badge tone="warning">Salvataggio</Badge>
              <Badge tone="danger" solid>
                ×3
              </Badge>
            </ButtonRow>
            <p className="ak-mono">Errore di prova: connessione interrotta durante il salvataggio</p>
            <Disclosure summary="Dettagli tecnici">
              <CodeBlock>{'at salva (app/esempio.ts:12:7)\nat async esegui (app/esempio.ts:40:3)'}</CodeBlock>
            </Disclosure>
            <ConfirmAction action={fakeConfirm} label="Segna risolto" confirmText="Segnare questo errore come risolto?" />
          </Stack>
        </Card>
        <Notice tone="success">Confermato dal cliente.</Notice>
        <Notice tone="warning">Questo account non è abilitato al pannello.</Notice>
        <LoadingState rows={2} />
        <EmptyState title="Nessun errore. Tutto in ordine." icon="check" />
        <ErrorDemo />
      </Stack>
    </>
  );
}
