import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { normalizeSearch, searchCatalog, type CatalogPayload } from "../src/lib/catalog";
import { NO_FACETS, facetOptions, filterByFacets, type DetailsByCode } from "../src/lib/catalog-details";
import { isNumberPiece, measurePieces } from "../src/lib/catalog-numbers";
import { buildQuoteWhatsAppUrl, readQuoteItems } from "../src/lib/quote";

const read = (name: string) => JSON.parse(readFileSync(new URL(`../public/catalog/${name}`, import.meta.url), "utf8"));
const products = (read("products.json") as CatalogPayload).products;
const details = read("details.json") as DetailsByCode;
const find = (query: string) => searchCatalog(products, query, "description");
const codes = (query: string) => find(query).map((item) => item.c).sort();

test("todo item tem nome por extenso", () => {
  assert.equal(Object.keys(details).length, products.length);
  assert.ok(products.every((item) => details[item.c]?.[0]));
});

test("M8 traz a medida 8, e não 3/8 ou 80", () => {
  const first = (name: string) => measurePieces(normalizeSearch(name)).find(isNumberPiece);
  const found = find("parafuso m8");
  assert.ok(found.length > 50);
  assert.ok(found.every((item) => first(item.n) === "8"));
});

test("a medida vale com ou sem espaço, M ou unidade", () => {
  const base = codes("parafuso sextavado 10x30");
  assert.ok(base.length >= 8);
  assert.deepEqual(codes("parafuso sextavado 10 x 30"), base);
  assert.deepEqual(codes("parafuso sextavado M10x30"), base);
  assert.deepEqual(codes("chave 13mm"), codes("chave 13"));
  assert.deepEqual(codes("disco 4 1/2"), codes("disco 4.1/2"));
});

test("os filtros combinam, e a quantidade mostrada é a que aparece", () => {
  const selected = { ...NO_FACETS, material: "Inox", rosca: "MA" };
  const base = find("parafuso");
  const result = filterByFacets(base, details, selected);
  assert.ok(result.length > 0);
  assert.ok(result.every((item) => details[item.c][1] === "Inox" && details[item.c][3] === "MA"));
  const shown = facetOptions(base, details, { ...selected, rosca: "" }).rosca.find((option) => option.value === "MA");
  assert.equal(shown?.count, result.length);
});

test("o pedido leva itens, quantidades e observação para a loja escolhida", () => {
  const items = readQuoteItems([{ code: "1", name: "Porca", quantity: 50 }, { code: "2", name: "Arruela", quantity: -3 }, null, { code: 3 }]);
  assert.equal(items.length, 2);
  const url = new URL(buildQuoteWhatsAppUrl("1 broca 10", "filial", items));
  const text = url.searchParams.get("text") ?? "";
  assert.equal(url.pathname, "/5535999032197");
  assert.match(text, /50 x Porca \(cód\. 1\)\n1 x Arruela \(cód\. 2\)\n\nTambém preciso de:\n1 broca 10$/);
  assert.match(new URL(buildQuoteWhatsAppUrl("só texto", "matriz")).searchParams.get("text") ?? "", /O que preciso:\nsó texto$/);
});
