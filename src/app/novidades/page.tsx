import type { Metadata } from "next";
import Image from "next/image";
import "@/components/home/home.css";
import "@/components/layout/steel.css";
import { OffersBoard } from "@/components/offers/OffersBoard";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PedirOrcamentoButton } from "@/components/quote/PedirOrcamentoButton";
import { Videos } from "@/components/videos/Videos";
import { getOffers } from "@/lib/firebase/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ofertas e novidades",
  description: `Ofertas do balcão e vídeos do canal da ${site.name} em ${site.city}. Consulte promoções, estoque e novidades de ferramentas.`,
  alternates: { canonical: "/novidades" },
};

export default async function NovidadesPage() {
  const offers = await getOffers();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="steel-masthead section-invert">
          <div className="catalog-top-photo news-top-photo" aria-hidden>
            <Image
              src="/inicio/serra-circular.webp"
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
              Ofertas e novidades
            </h1>
            <p className="mt-3 max-w-2xl text-body-md text-mute sm:text-body-lg">
              Promoções e condições do momento, mais os vídeos recentes do canal
              Manual das Ferramentas. Preço e estoque sempre sob consulta.
            </p>
            <div className="mt-5">
              <PedirOrcamentoButton />
            </div>
          </div>
        </section>

        <section
          id="ofertas"
          aria-labelledby="ofertas-heading"
          className="steel-page news-offers"
        >
          <div className="home-inner">
            <h2
              id="ofertas-heading"
              className="font-display text-display-lg text-ice"
            >
              No balcão
            </h2>
            <p className="mt-3 max-w-xl text-body-md text-mute sm:text-body-lg">
              Confira o que está em destaque e fale com a loja para quantidade,
              medida e disponibilidade.
            </p>
            <OffersBoard offers={offers} />
          </div>
        </section>

        <Videos sectionId="canal" />
      </main>
      <SiteFooter />
    </>
  );
}
