import type { Metadata } from "next";
import "@/components/home/home.css";
import "@/components/layout/steel.css";
import { History } from "@/components/history/History";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { historyChapters } from "@/lib/history";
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
        <section className="steel-masthead section-invert">
          <div className="home-inner contact-top">
            <div>
              <h1 className="font-display text-display-lg text-ice">
                A história da Riberfuso
              </h1>
              <p className="mt-3 max-w-xl text-body-md text-mute sm:text-body-lg">
                De Ribeirão Preto, nos anos 60, às duas lojas de Poços de Caldas.
              </p>
            </div>
            <ol className="about-milestones" aria-label="Marcos da história">
              {historyChapters.map((chapter) => (
                <li key={chapter.id}>
                  <strong className="font-display text-xl font-semibold text-ice">
                    {chapter.year}
                  </strong>
                  <span className="text-base text-mute">{chapter.context}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <History />
      </main>
      <SiteFooter />
    </>
  );
}
