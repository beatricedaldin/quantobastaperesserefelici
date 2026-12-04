import { EmptyState, LinkButton } from '@/admin-kit';

export default function PanelNotFound() {
  return (
    <EmptyState title="Non trovato" icon="search" action={<LinkButton href="/admin">Torna a oggi</LinkButton>}>
      Forse è stato eliminato.
    </EmptyState>
  );
}
