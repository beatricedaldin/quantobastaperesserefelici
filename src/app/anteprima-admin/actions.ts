'use server';

import type { ActionResult } from '@/admin-kit';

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
