import type { MetadataRoute } from 'next';
import { getActiveProducts } from '@/lib/data/public';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getActiveProducts();
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/richiesta`, changeFrequency: 'weekly', priority: 0.9 },
    ...products.map((p) => ({ url: `${SITE_URL}/richiesta/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    { url: `${SITE_URL}/eventi`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/condizioni`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
