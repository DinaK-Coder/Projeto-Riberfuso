import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/brands/BrandLogo";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { brandHasCatalogItems, brandPageHref, brandSearchTerm, brands, getBrand } from "@/lib/brands";
import { PedirOrcamentoButton } from "@/components/quote/PedirOrcamentoButton";
import { searchCatalog } from "@/lib/catalog";
import { decodeCatalog, type EncodedCatalog } from "@/lib/catalog-data";
import { displayName } from "@/lib/catalog-details";
import { buildCatalogUrl } from "@/lib/catalog-url";
import { site } from "@/lib/site";
import encoded from "../../../../public/catalog/catalogo.json";

const catalog = decodeCatalog(encoded as unknown as EncodedCatalog);

type BrandPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return brands.map((brand) => ({ id: brand.id }));
}

export async function generateMetadata({
  params,
}: BrandPageProps): Promise<Metadata> {
  const { id } = await params;
  const brand = getBrand(id);
  if (!brand) return { title: "Marca" };

  return {
    title: `${brand.title ?? brand.name} em Poços de Caldas`,
    description: `${brand.title ?? brand.name} na ${site.name}. ${brand.description}`,
    alternates: { canonical: brandPageHref(brand) },
  };
}

export default async function BrandPage({ params }: BrandPageProps) {
  const { id } = await params;
  const brand = getBrand(id);
  if (!brand) notFound();

  const found = brandHasCatalogItems(brand)
    ? searchCatalog(catalog.products, brandSearchTerm(brand), "description")
    : [];
  const catalogHref = buildCatalogUrl({ q: brandSearchTerm(brand), mode: "description" });
  const name = brand.title ?? brand.name;

  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-masthead section-invert bg-steel px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
          <div className="mx-auto grid max-w-[90rem] gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-center lg:gap-14">
            <div className="partner-feature-plate flex h-36 w-full min-w-0 max-w-[22rem] items-center justify-center overflow-hidden px-3 ring-1 ring-black/10 sm:h-44 sm:px-5 lg:h-52">
              <BrandLogo brand={brand} featured />
            </div>
            <div>
              <h1 className="font-display text-display-lg text-ice uppercase">
                {name}
              </h1>
              <p className="mt-2 text-body-lg text-ice">{brand.classification}</p>
              <p className="mt-4 max-w-2xl text-body-md text-mute sm:text-body-lg">
                {brand.description}
              </p>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="itens-heading"
          className="bg-void px-6 py-10 sm:px-10 lg:px-16 lg:py-16"
        >
          <div className="mx-auto max-w-[90rem]">
            <h2
              id="itens-heading"
              className="font-display text-display-md text-ice uppercase"
            >
              {found.length ? `${brand.name} no catálogo` : `Procura algo da ${brand.name}?`}
            </h2>
            {found.length ? (
              <>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {found.slice(0, 9).map((product) => (
                    <li key={product.c}>
                      <Link
                        href={buildCatalogUrl({ q: product.c, mode: "code" })}
                        className="flex h-full flex-col border border-ice/15 bg-panel px-4 py-3.5 transition-colors hover:border-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
                      >
                        <span className="text-body-md text-ice">
                          {displayName(product, catalog.details)}
                        </span>
                        <span className="mt-1 text-[0.875rem] text-mute">
                          Código {product.c}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={catalogHref}
                  className="mt-6 inline-flex min-h-12 items-center bg-signal px-5 font-body text-[0.8125rem] font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#c4242c] focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
                >
                  {found.length === 1
                    ? "Ver o item no catálogo"
                    : `Ver os ${found.length.toLocaleString("pt-BR")} itens no catálogo`}
                </Link>
              </>
            ) : (
              <>
                <p className="mt-3 mb-6 max-w-2xl text-body-md text-mute sm:text-body-lg">
                  Os itens desta marca não aparecem na busca do catálogo. Diga o que
                  precisa e a loja responde pelo WhatsApp.
                </p>
                <PedirOrcamentoButton />
              </>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
