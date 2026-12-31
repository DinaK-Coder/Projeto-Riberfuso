import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { searchCatalog, type CatalogPayload } from "../src/lib/catalog";
import { decodeCatalog, encodeCatalog, type EncodedCatalog } from "../src/lib/catalog-data";
import type { DetailsByCode } from "../src/lib/catalog-details";
import initial from "../src/lib/catalog-inicial.json";
import { sortProductsByMeasurement } from "../src/lib/catalog-measurements";

const text = (name: string) => readFileSync(`public/catalog/${name}`, "utf8");
const { products } = JSON.parse(text("products.json")) as CatalogPayload;
const details = JSON.parse(text("details.json")) as DetailsByCode;
const file = text("catalogo.json");
const data = decodeCatalog(JSON.parse(file) as EncodedCatalog);

test("o arquivo do navegador está em dia com o cadastro (senão: npm run catalog:data)", () => {
  const sorted = sortProductsByMeasurement(products);
  assert.ok(JSON.stringify(encodeCatalog(sorted, details)) === file);
  assert.equal(initial.version, createHash("sha256").update(file).digest("hex").slice(0, 10));
  assert.equal(initial.total, products.length);
  assert.deepEqual(data.products, sorted);
  assert.deepEqual(data.details, details);
});

test("a primeira página do HTML é igual à que a busca vazia mostra", () => {
  const first = decodeCatalog(initial.first as EncodedCatalog);
  assert.deepEqual(first.products, searchCatalog(products, "", "description").slice(0, 40));
});

test("a ordem guardada não muda o resultado de nenhuma busca", () => {
  for (const query of ["", "p", "parafuso", "parafuso m8", "broca", "sextavado 10x30", "disco"]) {
    const codes = (list: typeof products) => searchCatalog(list, query, "description").map((item) => item.c);
    assert.deepEqual(codes(data.products), codes(products), query);
  }
  const byCode = (list: typeof products) => searchCatalog(list, "123", "code").map((item) => item.c);
  assert.deepEqual(byCode(data.products), byCode(products));
});
