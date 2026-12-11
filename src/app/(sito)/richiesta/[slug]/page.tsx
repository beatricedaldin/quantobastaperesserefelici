import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DisegnoCreazione } from '@/components/disegni';
import { RequestForm } from '@/components/request-form';
import { getActiveProduct, getActiveProducts, getSettings } from '@/lib/data/public';
import { formatEuro } from '@/lib/format';

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/richiesta/[slug]'>): Promise<Metadata> {
  const product = await getActiveProduct((await params).slug);
  if (!product) return { title: 'Richiedi una creazione' };
  return { title: `Richiedi: ${product.name}`, description: product.description || undefined };
}

export default async function ProductRequestPage({ params }: PageProps<'/richiesta/[slug]'>) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getActiveProduct(slug), getSettings()]);
  if (!product) notFound();

  const facts = [
    product.price_from != null && ['A partire da', formatEuro(product.price_from)],
    product.lead_time_days && ['Tempi di realizzazione', `circa ${product.lead_time_days} giorni`],
  ].filter((f): f is string[] => Array.isArray(f));

  return (
    <>
      <div className="border-b border-inchiostro/10 bg-giallo-chiaro">
        <header className="mx-auto max-w-2xl px-5 py-7 sm:py-12">
          <Link href="/richiesta" className="link text-sm">
            ← Tutte le creazioni
          </Link>
          <div className="mt-6 flex items-center gap-4 sm:mt-8">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-carta sm:h-16 sm:w-16">
              <DisegnoCreazione slug={product.slug} className="h-9 w-9 sm:h-10 sm:w-10" />
            </span>
            <h1 className="font-display text-4xl leading-none font-medium tracking-tight sm:text-6xl">{product.name}</h1>
          </div>
          {product.description && <p className="mt-4 text-lg">{product.description}</p>}
          {facts.length > 0 && (
            <dl className="mt-5 flex flex-wrap gap-2">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-1.5 rounded-full bg-carta px-3.5 py-1.5 text-sm">
                  <dt className="text-inchiostro/70">{label}:</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>
      </div>

      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-5 sm:py-14">
        {settings.accepting_requests ? (
          <RequestForm
            product={product}
            whatsappNumber={settings.whatsapp_number}
            instagramHandle={settings.instagram_handle}
          />
        ) : (
          <p className="rounded-2xl bg-giallo-chiaro p-7 text-lg">{settings.closed_message}</p>
        )}
      </div>
    </>
  );
}
