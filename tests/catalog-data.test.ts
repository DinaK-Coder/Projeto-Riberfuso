import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { searchCatalog, type CatalogPayload } from "../src/lib/catalog";
import { decodeCatalog, encodeCatalog, type EncodedCatalog } from "../src/lib/catalog-data";
import type { DetailsByCode } from "../src/lib/catalog-details";
import { countGroups, withGroups, withThreads } from "../src/lib/catalog-group-rules";
import { groupsOf } from "../src/lib/catalog-groups";
import groupCounts from "../src/lib/catalog-grupos.json";
import initial from "../src/lib/catalog-inicial.json";
import { buildCatalogUrl, parseCatalogUrl } from "../src/lib/catalog-url";
import { categories } from "../src/lib/categories";
import { sortProductsByMeasurement } from "../src/lib/catalog-measurements";

const text = (name: string) => readFileSync(`public/catalog/${name}`, "utf8");
const source = JSON.parse(text("details.json")) as DetailsByCode;
const cadastro = (JSON.parse(text("products.json")) as CatalogPayload).products;
const details = withThreads(cadastro, source);
const products = withGroups(cadastro, details);
const file = text("catalogo.json");
const data = decodeCatalog(JSON.parse(file) as EncodedCatalog);

test("o arquivo do navegador está em dia com o cadastro (senão: npm run catalog:data)", () => {
  const sorted = sortProductsByMeasurement(products);
  assert.ok(JSON.stringify(encodeCatalog(sorted, details)) === file);
  assert.equal(initial.version, createHash("sha256").update(file).digest("hex").slice(0, 10));
  assert.equal(initial.total, products.length);
  assert.deepEqual(data.products, sorted);
  assert.deepEqual(data.details, details);
  assert.deepEqual(groupCounts, countGroups(products));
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

test("todo item aparece em um subgrupo da sua linha, e nenhum subgrupo fica vazio", () => {
  for (const { id: line, productCount } of categories) {
    const groups = groupsOf(line);
    if (line === "outros") {
      assert.equal(groups.length, 0);
      continue;
    }
    const items = data.products.filter((product) => product.g === line);
    assert.equal(items.length, productCount, line);
    let reached = 0;
    for (const { id, label, count } of groups) {
      const inGroup = items.filter((product) => product.s === id).length;
      assert.equal(inGroup, count, label);
      assert.ok(count > 0, label);
      reached += inGroup;
    }
    assert.equal(reached, items.length, line);
    assert.equal(new Set(groups.map(({ id }) => id)).size, groups.length, line);
  }
});

test("Parafusos abre pelos sextavados, com a barra roscada depois", () => {
  const list = searchCatalog(data.products, "", "description", { categoryId: "parafusos" });
  assert.equal(list.length, 2524);
  assert.ok(list.slice(0, 40).every((product) => product.s === "sextavado-mm"));
  assert.ok(list.findIndex((product) => product.s === "barra-roscada") > 2000);
});

test("o endereço guarda o subgrupo, mas só junto com a linha", () => {
  const url = buildCatalogUrl({ categoria: "parafusos", grupo: "allen-mm" });
  assert.equal(url, "/catalogo?categoria=parafusos&grupo=allen-mm");
  assert.equal(parseCatalogUrl(new URL(url, "https://x.test").searchParams).grupo, "allen-mm");
  assert.equal(buildCatalogUrl({ grupo: "allen-mm" }), "/catalogo");
});

test("Allen em polegadas sem rosca no nome é NC; os outros parafusos não mudam", () => {
  const changed = cadastro.filter(({ c }) => details[c] !== source[c]);
  assert.equal(changed.length, 160);
  assert.deepEqual(details["00011381"], ["Parafuso Allen Aço 1/4 X 5/8 CIL NC", "Aço", "", "NC"]);
  assert.equal(details["00021091"][0], "Parafuso Allen 1/4 X 1 CH NC - Inox");
  assert.ok(products.every((item) => item.s !== "allen-pol" || details[item.c][3]));
  assert.ok(changed.every(({ c }) => !source[c][3] && products.find((item) => item.c === c)?.s === "allen-pol"));
  for (const code of ["00011427", "00011650", "00011528"]) assert.equal(details[code], source[code]);
});

test("buscar com nc encontra o Allen em polegadas que não traz a rosca no cadastro", () => {
  const codes = (query: string) => searchCatalog(data.products, query, "description").map(({ c }) => c);
  assert.ok(codes("allen 1/4 x 5/8 nc").includes("00011381"));
  const all = codes("parafuso allen nc");
  const expected = data.products.filter(({ c, s }) => s === "allen-pol" && details[c][3] === "NC");
  assert.equal(all.length, 166);
  assert.ok(expected.every(({ c }) => all.includes(c)));
});
