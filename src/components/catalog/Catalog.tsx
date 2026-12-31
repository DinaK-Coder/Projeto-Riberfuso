import Image from "next/image";
import Link from "next/link";
import {
  CATALOG_SHORTCUTS,
  buildShortcutCatalogUrl,
} from "@/lib/catalog-shortcuts";
import { categories } from "@/lib/categories";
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

const searches = COMMON_SEARCHES.flatMap(
  (name) => CATALOG_SHORTCUTS.find((item) => item.description === name) ?? [],
);

const TOTAL = categories.reduce((sum, line) => sum + line.productCount, 0);

export function Catalog() {
  return (
    <section
      id="produtos"
      aria-labelledby="catalog-heading"
      className="home-lines px-6 py-14 sm:px-10 lg:px-16 lg:py-20"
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

        <div className="quick-block">
          <div className="forma-texto">
            <h3 className="font-display text-display-md text-ice">Buscas prontas</h3>
            <p className="mt-2 text-body-md text-mute">
              Escolha um nome e veja os itens no catálogo.
            </p>
            <ul className="quick-list">
              {searches.map((item) => (
                <li key={item.description}>
                  <Link href={buildShortcutCatalogUrl(item)} className="line-option">
                    <span className="line-option-name">{item.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="pdf-piece forma">
            <Image
              src="/catalog/capa.webp"
              alt=""
              width={312}
              height={367}
              unoptimized
              className="pdf-piece-cover"
            />
            <div className="pdf-piece-copy">
              <h3 className="font-display text-display-md">Catálogo em PDF</h3>
              <p className="mt-2 text-body-md">
                Os {TOTAL.toLocaleString("pt-BR")} itens com código, para
                consultar sem internet.
              </p>
            </div>
            <CatalogDownloadButton
              variant="solid"
              label="Baixar PDF (3 MB)"
              className="pdf-piece-button"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
