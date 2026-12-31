import type { Metadata } from "next";
import Link from "next/link";
import { ProductCatalog } from "@/components/catalog/ProductCatalog";
import { CatalogDownloadButton } from "@/components/catalog/CatalogDownloadButton";
import { PedirOrcamentoButton } from "@/components/quote/PedirOrcamentoButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { decodeCatalog, type EncodedCatalog } from "@/lib/catalog-data";
import initial from "@/lib/catalog-inicial.json";
import { getSiteContent } from "@/lib/firebase/content";
import { homeSection } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/catalogo" },
  title: "Catálogo",
  description:
    "Consulte o cadastro de produtos da Riberfuso em Poços de Caldas: parafusos, ferramentas, máquinas e ferragens. Busca por código ou descrição.",
};

const firstPage = decodeCatalog(initial.first as EncodedCatalog);

/** Quem chega com uma busca no endereço não vê a lista geral antes do resultado. */
const hideListScript =
  'if(/[?&](q|mode|categoria)=/.test(location.search))document.documentElement.setAttribute("data-busca","")';

export default async function CatalogoPage() {
  const content = await getSiteContent();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-masthead section-invert bg-steel px-6 py-14 sm:px-10 lg:px-16 lg:py-16">
          <div className="mx-auto max-w-[90rem]">
            <p className="font-body text-kicker text-signal uppercase">
              Cadastro · {content.city}
            </p>
            <h1 className="font-display text-display-lg mt-3 max-w-4xl text-ice uppercase">
              Catálogo de produtos
            </h1>
            <p className="mt-5 max-w-2xl text-body-md text-mute sm:text-body-lg">
              Mais de 7 mil itens no cadastro comercial. Use a busca para conferir
              códigos e descrições, ou descreva o que precisa e envie pelo WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PedirOrcamentoButton />
              <CatalogDownloadButton />
              <Link
                href={homeSection("produtos")}
                className="inline-flex min-h-12 items-center text-[0.8125rem] font-semibold tracking-[0.08em] text-ice uppercase transition-colors hover:text-signal"
              >
                Voltar às linhas de produto
              </Link>
            </div>
          </div>
        </section>

        <section className="catalog-backdrop section-atmosphere section-atmosphere-flow bg-void px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
          <script dangerouslySetInnerHTML={{ __html: hideListScript }} />
          <ProductCatalog
            whatsappUrl={content.whatsapp}
            initialCatalog={firstPage}
            initialTotal={initial.total}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
