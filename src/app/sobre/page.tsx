import type { Metadata } from "next";
import { History } from "@/components/history/History";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre a Riberfuso",
  description: `História da ${site.name} em ${site.city}: origem em Ribeirão Preto, chegada em 1991 e as duas unidades de hoje.`,
  alternates: { canonical: "/sobre" },
};

export default function SobrePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-masthead section-invert bg-steel px-6 py-8 sm:px-10 lg:px-16 lg:py-12">
          <div className="mx-auto max-w-[90rem]">
            <h1 className="font-display text-display-lg max-w-4xl text-ice uppercase">
              A história da Riberfuso
            </h1>
            <p className="mt-3 max-w-2xl text-body-md text-mute sm:text-body-lg">
              De Ribeirão Preto, nos anos 60, às duas lojas de Poços de Caldas.
            </p>
          </div>
        </section>
        <History asPage />
      </main>
      <SiteFooter />
    </>
  );
}
