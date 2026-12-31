import type { CatalogProduct } from "./catalog";
import type { DetailsByCode } from "./catalog-details";
import { groupsOf } from "./catalog-groups";
import { rememberOrder } from "./catalog-measurements";

export const PAGE_SIZE = 40;

/** Código, nome do cadastro, posição da linha em `lines`, posição do subgrupo na linha e, se houver, nome claro, material, marca e rosca. */
type Row = [code: string, name: string, line: number, group: number, ...details: string[]];
export type EncodedCatalog = { lines: string[]; rows: Row[] };
export type CatalogData = { products: CatalogProduct[]; details: DetailsByCode };

/** Recebe os produtos já em ordem de medida e com o subgrupo. */
export function encodeCatalog(products: CatalogProduct[], details: DetailsByCode): EncodedCatalog {
  const lines = [...new Set(products.map((product) => product.g))];
  return {
    lines,
    rows: products.map(({ c, n, g, s }) => [c, n, lines.indexOf(g), groupsOf(g).findIndex(({ id }) => id === s), ...(details[c] ?? [])]),
  };
}

export function decodeCatalog({ lines, rows }: EncodedCatalog): CatalogData {
  const details: DetailsByCode = {};
  const products = rows.map(([c, n, line, group, name, material, brand, thread]) => {
    if (name !== undefined) details[c] = [name, material, brand, thread];
    return { c, n, g: lines[line], s: groupsOf(lines[line])[group]?.id };
  });
  rememberOrder(products);
  return { products, details };
}
