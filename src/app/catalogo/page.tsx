import type { Metadata } from "next";
import { ProductCatalog } from "@/components/catalog/ProductCatalog";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { decodeCatalog, type EncodedCatalog } from "@/lib/catalog-data";
import initial from "@/lib/catalog-inicial.json";
import { getSiteContent } from "@/lib/firebase/content";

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
        <section className="page-masthead section-invert bg-steel px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
          <div className="mx-auto max-w-[90rem]">
            <h1 className="font-display text-display-lg max-w-4xl text-ice uppercase">
              Catálogo de produtos
            </h1>
            <p className="mt-3 max-w-2xl text-body-md text-mute sm:text-body-lg">
              Mais de 7 mil itens. Adicione o que precisa à lista e peça o
              orçamento pelo WhatsApp.
            </p>
          </div>
        </section>

        <section className="catalog-backdrop section-atmosphere section-atmosphere-flow bg-void px-4 py-6 sm:px-10 lg:px-16 lg:py-16">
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
