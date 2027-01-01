import type { Metadata } from "next";
import Image from "next/image";
import "@/components/home/home.css";
import "@/components/layout/steel.css";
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
        <section className="steel-masthead section-invert">
          <div className="catalog-top-photo" aria-hidden>
            <Image
              src="/inicio/abertura-clara.webp"
              alt=""
              fill
              priority
              quality={60}
              sizes="(max-width: 1023px) 1px, 44vw"
              className="object-cover"
            />
          </div>
          <div className="home-inner catalog-top">
            <h1 className="font-display text-display-lg text-ice">
              Catálogo de produtos
            </h1>
            <p className="mt-3 text-body-md text-mute sm:text-body-lg">
              Mais de 7 mil itens. Adicione o que precisa à lista e peça o
              orçamento pelo WhatsApp.
            </p>
          </div>
        </section>

        <section className="catalog-page steel-page">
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
