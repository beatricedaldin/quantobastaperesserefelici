import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { createPublicClient } from '../supabase/public';
import type { EventItem, ProductWithQuestions, Settings } from '../types';

export const TAG = {
  settings: 'settings',
  products: 'products',
  events: 'events',
} as const;

export async function getSettings(): Promise<Settings> {
  'use cache';
  cacheLife('hours');
  cacheTag(TAG.settings);

  const { data, error } = await createPublicClient().from('settings').select('*').single();
  if (error) throw error;
  return data as Settings;
}

export async function getActiveProducts(): Promise<ProductWithQuestions[]> {
  'use cache';
  cacheLife('hours');
  cacheTag(TAG.products);

  const { data, error } = await createPublicClient()
    .from('product_types')
    .select('*, product_questions(*)')
    .eq('active', true)
    .order('sort')
    .order('sort', { referencedTable: 'product_questions' });
  if (error) throw error;
  return data as ProductWithQuestions[];
}

export async function getActiveProduct(slug: string): Promise<ProductWithQuestions | null> {
  const products = await getActiveProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getUpcomingEvents(): Promise<EventItem[]> {
  'use cache';
  // 'hours' basta: un evento finito resta visibile al massimo un'ora in più.
  cacheLife('hours');
  cacheTag(TAG.events);

  const now = new Date().toISOString();
  const { data, error } = await createPublicClient()
    .from('events')
    .select('*')
    .eq('published', true)
    .or(`ends_at.gte.${now},and(ends_at.is.null,starts_at.gte.${startOfToday()})`)
    .order('starts_at');
  if (error) throw error;
  return data as EventItem[];
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
