import type { CatalogProduct } from "@/lib/catalog";

/**
 * Nomes por extenso no catálogo, com o nome do cadastro logo abaixo.
 * Para voltar a mostrar só o nome do cadastro, troque para `false`.
 */
export const CLEAR_NAMES = true;

/** Nome por extenso, material, marca e rosca, gerados por scripts/build-catalog-details.py. */
export type ProductDetails = [name: string, material: string, brand: string, thread: string];
export type DetailsByCode = Record<string, ProductDetails>;

export const FACETS = [
  { id: "marca", label: "Marca", all: "Todas as marcas", index: 2 },
  { id: "material", label: "Material", all: "Todos os materiais", index: 1 },
  { id: "rosca", label: "Rosca", all: "Todas as roscas", index: 3 },
] as const;
export type FacetId = (typeof FACETS)[number]["id"];
export type FacetSelection = Record<FacetId, string>;
export const NO_FACETS: FacetSelection = { marca: "", material: "", rosca: "" };

/** Siglas como estão na página 2 do catálogo em PDF. */
const THREAD_LABELS: Record<string, string> = {
  MA: "MA, métrica grossa",
  MB: "MB, métrica fina",
  NC: "NC, polegada grossa",
  NF: "NF, polegada fina",
};
export const facetLabel = (id: FacetId, value: string) =>
  id === "rosca" ? (THREAD_LABELS[value] ?? value) : value;

function matches(details: ProductDetails | undefined, selected: FacetSelection, skip?: FacetId) {
  return FACETS.every(
    ({ id, index }) => id === skip || !selected[id] || details?.[index] === selected[id],
  );
}

export function filterByFacets(
  products: CatalogProduct[],
  details: DetailsByCode,
  selected: FacetSelection,
): CatalogProduct[] {
  if (FACETS.every(({ id }) => !selected[id])) return products;
  return products.filter((product) => matches(details[product.c], selected));
}

/** Opções de cada filtro, com a quantidade que sobra ao escolher. */
export function facetOptions(
  products: CatalogProduct[],
  details: DetailsByCode,
  selected: FacetSelection,
): Record<FacetId, { value: string; count: number }[]> {
  const list = (id: FacetId, index: number) => {
    const counts = new Map<string, number>();
    if (selected[id]) counts.set(selected[id], 0);
    for (const product of products) {
      const value = details[product.c]?.[index];
      if (value && matches(details[product.c], selected, id)) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => a.value.localeCompare(b.value, "pt-BR"));
  };
  return { marca: list("marca", 2), material: list("material", 1), rosca: list("rosca", 3) };
}

/** Nome mostrado ao cliente. */
export const displayName = (product: CatalogProduct, details: DetailsByCode) =>
  (CLEAR_NAMES && details[product.c]?.[0]) || product.n;

let detailsPromise: Promise<DetailsByCode> | null = null;

/** Se este arquivo falhar, o catálogo continua com os nomes do cadastro e sem os filtros. */
export function loadCatalogDetails(): Promise<DetailsByCode> {
  detailsPromise ??= fetch("/catalog/details.json?v=2026-12-31")
    .then((response) => {
      if (!response.ok) throw new Error("Falha ao carregar os detalhes");
      return response.json() as Promise<DetailsByCode>;
    })
    .catch(() => {
      detailsPromise = null;
      return {};
    });
  return detailsPromise;
}
