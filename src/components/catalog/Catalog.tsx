import Link from "next/link";
import {
  CATALOG_SHORTCUTS,
  buildShortcutCatalogUrl,
} from "@/lib/catalog-shortcuts";
import { CatalogDownloadButton } from "./CatalogDownloadButton";
import { LineGrid } from "./LineGrid";

/** Buscas prontas mostradas embaixo das linhas. */
const COMMON_SEARCHES = [
  "Parafusos sextavados",
  "Parafusos Allen",
  "Porcas autotravantes",
  "Barras rosqueadas",
  "Materiais em inox",
  "Cabo de aço",
  "Chaves combinadas",
  "Soquetes",
];

const searches = CATALOG_SHORTCUTS.filter((item) =>
  COMMON_SEARCHES.includes(item.description),
);

export function Catalog() {
  return (
    <section
      id="produtos"
      aria-labelledby="catalog-heading"
      className="bg-void px-6 py-14 sm:px-10 lg:px-16 lg:py-20"
    >
      <div className="mx-auto max-w-[90rem]">
        <h2
          id="catalog-heading"
          className="forma-texto font-display text-display-lg text-ice"
        >
          Linhas de produtos
        </h2>
        <p className="forma-texto mt-3 mb-8 max-w-2xl text-body-md text-mute sm:text-body-lg lg:mb-10">
          Escolha uma linha para ver os itens, os códigos e pedir o orçamento.
        </p>

        <LineGrid />

        <div className="forma-texto mt-10 flex flex-col gap-8 lg:mt-12 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <h3 className="text-lg font-semibold text-ice">
              Buscas prontas
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {searches.map((item) => (
                <li key={item.description}>
                  <Link
                    href={buildShortcutCatalogUrl(item)}
                    className="inline-flex min-h-11 rounded-md items-center border border-ice/20 bg-panel px-4 text-base text-ice transition-colors hover:border-signal hover:text-signal focus-visible:ring-2 focus-visible:ring-signal focus-visible:outline-none"
                  >
                    {item.description}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <CatalogDownloadButton
            label="Baixar catálogo em PDF"
            className="shrink-0 self-start lg:self-end"
          />
        </div>
      </div>
    </section>
  );
}
