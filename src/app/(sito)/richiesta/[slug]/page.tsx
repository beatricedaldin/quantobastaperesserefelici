import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RequestForm } from '@/components/request-form';
import { getActiveProduct, getActiveProducts, getSettings } from '@/lib/data/public';
import { formatEuro } from '@/lib/format';

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/richiesta/[slug]'>): Promise<Metadata> {
  const product = await getActiveProduct((await params).slug);
  return { title: product ? `Richiedi: ${product.name}` : 'Richiedi una creazione' };
}

export default async function ProductRequestPage({ params }: PageProps<'/richiesta/[slug]'>) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getActiveProduct(slug), getSettings()]);
  if (!product) notFound();

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <Link href="/richiesta" className="font-semibold underline">
        ← Tutte le creazioni
      </Link>
      <h1 className="mt-4 font-display text-4xl font-bold">
        <span aria-hidden>{product.emoji}</span> {product.name}
      </h1>
      {product.description && <p className="mt-2 text-lg">{product.description}</p>}
      <p className="mt-2 text-inchiostro/70">
        {[
          product.price_from != null && `A partire da ${formatEuro(product.price_from)}`,
          product.lead_time_days && `tempi di realizzazione circa ${product.lead_time_days} giorni`,
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>

      <div className="mt-8">
        {settings.accepting_requests ? (
          <RequestForm product={product} whatsappNumber={settings.whatsapp_number} />
        ) : (
          <p className="card bg-giallo-chiaro text-lg">{settings.closed_message}</p>
        )}
      </div>
    </section>
  );
}
