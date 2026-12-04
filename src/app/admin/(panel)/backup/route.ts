import { requireAdmin } from '@/lib/auth';
import { buildBackup } from '@/lib/backup';
import { romeToday } from '@/lib/format';

export async function GET() {
  const { supabase } = await requireAdmin();
  const backup = await buildBackup(supabase);
  return new Response(JSON.stringify(backup), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="backup-quantobasta-${romeToday()}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
