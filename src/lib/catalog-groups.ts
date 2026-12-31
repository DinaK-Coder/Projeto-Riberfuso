import groups from "@/lib/catalog-grupos.json";

export type CatalogGroup = { id: string; label: string; count: number };

const GROUPS = groups as Record<string, CatalogGroup[]>;
const NONE: CatalogGroup[] = [];

/** Subgrupos de uma linha, na ordem do site. Gerados por "npm run catalog:data". */
export const groupsOf = (line: string): CatalogGroup[] => GROUPS[line] ?? NONE;

/** A linha inteira abre na ordem dos subgrupos; dentro de cada um, vale a ordem recebida. */
export function sortByGroup<T extends { s?: string }>(products: T[], line: string): T[] {
  const order = new Map(groupsOf(line).map(({ id }, index) => [id, index]));
  const position = (product: T) => order.get(product.s ?? "") ?? order.size;
  return [...products].sort((a, b) => position(a) - position(b));
}
