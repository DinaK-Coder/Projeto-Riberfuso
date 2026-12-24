import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PedirOrcamentoButton } from "@/components/quote/PedirOrcamentoButton";

export const metadata = { title: "Página não encontrada" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-masthead section-invert bg-steel px-6 py-14 sm:px-10 lg:px-16 lg:py-16">
          <div className="mx-auto max-w-[90rem]">
            <h1 className="font-display text-display-lg max-w-4xl text-ice uppercase">
              Página não encontrada
            </h1>
            <p className="mt-5 max-w-2xl text-body-md text-mute sm:text-body-lg">
              O endereço pode ter mudado. Procure o produto no catálogo ou fale com
              a loja.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PedirOrcamentoButton />
              <Link
                href="/catalogo"
                className="inline-flex min-h-12 items-center text-[0.8125rem] font-semibold tracking-[0.08em] text-ice uppercase transition-colors hover:text-signal"
              >
                Abrir o catálogo
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
