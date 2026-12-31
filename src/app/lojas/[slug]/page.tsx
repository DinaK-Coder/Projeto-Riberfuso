import { StoreAddress } from "@/components/stores/StoreAddress";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SITE_URL, storeJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";
import {
  storeBySlug,
  storeEmbedUrl,
  storeLandlines,
  stores,
  storeWhatsapp,
} from "@/lib/stores";

type StorePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return stores.map((store) => ({ slug: store.slug }));
}

export async function generateMetadata({
  params,
}: StorePageProps): Promise<Metadata> {
  const { slug } = await params;
  const store = storeBySlug(slug);
  if (!store) return { title: "Loja" };

  const title = `${store.typeLabel} ${store.name} em Poços de Caldas`;
  const description = `${site.name} ${store.typeLabel} ${store.name}: ${store.street}, ${store.neighborhood}. Traçar rota, ligar ou falar no WhatsApp.`;

  return {
    title,
    description,
    alternates: { canonical: `/lojas/${store.slug}` },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url: `${SITE_URL}/lojas/${store.slug}`,
      images: [{ url: store.photoSrc, alt: store.photoAlt }],
    },
  };
}

export default async function StorePage({ params }: StorePageProps) {
  const { slug } = await params;
  const store = storeBySlug(slug);
  if (!store) notFound();
  const whatsapp = storeWhatsapp(store);

  return (
    <>
      <JsonLd data={storeJsonLd(store)} />
      <SiteHeader />
      <main>
        <section className="page-masthead section-invert bg-steel px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
          <div className="mx-auto grid max-w-[90rem] gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <div>
              <h1 className="font-display text-display-lg text-ice">
                {store.typeLabel} {store.name}
              </h1>
              <dl className="mt-5 divide-y divide-ice/15 text-body-md">
                <div className="contact-row">
                  <dt>Endereço</dt>
                  <dd className="py-2.5"><StoreAddress store={store} /></dd>
                </div>
                <div className="contact-row">
                  <dt>Horário</dt>
                  <dd className="py-2.5">
                    {store.hours}
                    <span className="block text-[0.9375rem] text-mute">
                      {store.hoursNote}
                    </span>
                  </dd>
                </div>
                <div className="contact-row">
                  <dt>Telefone</dt>
                  <dd className="flex flex-wrap gap-x-6">
                    {storeLandlines(store).map((phone) => (
                      <a key={phone.href} href={phone.href}>
                        {phone.display}
                      </a>
                    ))}
                  </dd>
                </div>
                {whatsapp ? (
                  <div className="contact-row">
                    <dt>WhatsApp</dt>
                    <dd>
                      <a href={whatsapp.href} target="_blank" rel="noopener noreferrer">
                        {whatsapp.display}
                      </a>
                    </dd>
                  </div>
                ) : null}
              </dl>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {whatsapp ? (
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="store-card-cta"
                  >
                    Falar no WhatsApp
                  </a>
                ) : null}
                <a
                  href={store.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="store-card-cta store-card-cta--ghost"
                >
                  Traçar rota
                </a>
              </div>
            </div>
            <div className="relative aspect-[16/11] overflow-hidden rounded-xl">
              <Image
                src={store.photoSrc}
                alt={store.photoAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </section>
        <section className="bg-void px-6 py-10 sm:px-10 lg:px-16 lg:py-16">
          <div className="mx-auto max-w-[90rem]">
            <h2 className="font-display text-display-md text-ice">
              Como chegar
            </h2>
            <iframe
              title={`Mapa da ${store.typeLabel} ${store.name} em ${store.city}`}
              src={storeEmbedUrl(store)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mt-6 h-80 w-full rounded-xl border border-ice/15 lg:h-[26rem]"
            />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
