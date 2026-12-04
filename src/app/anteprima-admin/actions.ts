'use server';

import type { ActionResult } from '@/admin-kit';
import type { BackupResult } from '@/app/admin/actions';

const wait = () => new Promise((r) => setTimeout(r, 500));

export async function fakeSave(formData: FormData): Promise<ActionResult> {
  await wait();
  if ([...formData.values()].some((v) => v === 'errore')) return { ok: false, error: 'Errore di prova: dato non valido' };
  return { ok: true, at: Date.now() };
}

export async function fakeConfirm(): Promise<ActionResult> {
  await wait();
  return { ok: true, at: Date.now() };
}

export async function fakeLogin(): Promise<string | null> {
  await wait();
  return 'Email o password non corretti';
}

export async function fakeAnalyze(): Promise<BackupResult> {
  return fakeBackupResult(false);
}

export async function fakeRestore(): Promise<BackupResult> {
  return fakeBackupResult(true);
}

async function fakeBackupResult(restored: boolean): Promise<BackupResult> {
  await wait();
  return {
    ok: true,
    restored,
    summary: {
      exportedAt: new Date().toISOString(),
      requests: { add: 12, present: 40, conflict: 1 },
      events: { add: 2, present: 3, conflict: 0 },
      product_types: { add: 0, present: 0, conflict: 5 },
      product_questions: { add: 0, present: 0, conflict: 9 },
    },
  };
}
