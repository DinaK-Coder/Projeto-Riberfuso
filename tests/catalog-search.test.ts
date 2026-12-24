import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { searchCatalog, suggestSearches, type CatalogPayload } from "../src/lib/catalog";
import { CATALOG_SHORTCUTS, CATALOG_SUGGESTIONS } from "../src/lib/catalog-shortcuts";
import { CATALOG_ITEMS_ROUNDED, categories } from "../src/lib/categories";

const { products } = JSON.parse(
  readFileSync("public/catalog/products.json", "utf8"),
) as CatalogPayload;

const find = (query: string) => searchCatalog(products, query, "description");

test("nomes por extenso encontram as abreviações do cadastro", () => {
  const full = find("parafuso sextavado");
  assert.ok(full.length >= 1000, `esperava 1000+, veio ${full.length}`);
  assert.ok(full.some((item) => item.n.includes("PARAF.SEXT")));
});

test("a abreviação antiga continua funcionando", () => {
  assert.ok(find("paraf sext").length >= 1000);
});

test("plural, acento e maiúsculas não mudam o resultado", () => {
  const base = find("parafuso sextavado").length;
  assert.equal(find("Parafusos Sextavados").length, base);
  assert.equal(find("parafuso francês").length, find("PARAFUSO FRANCES").length);
});

test("buscas comuns de balcão têm resultado", () => {
  for (const query of [
    "porca autotravante", "chave philips", "cabo de aço", "disco de corte",
    "barra roscada", "barra rosqueada", "chave combinada", "abraçadeira",
    "rebite", "broca de vídea", "parafuso para madeira", "furadeira bosch",
    "chave estrela", "parafuso allen", "engate rápido", "serra circular",
    "arruelas lisas", "eletrodo", "parafuso sextavado 10mm", "parafuso m10",
  ]) {
    assert.ok(find(query).length > 0, `sem resultado para "${query}"`);
  }
});

test("siglas curtas não casam com palavras erradas", () => {
  assert.ok(find("latão").every((item) => /\bLAT/i.test(item.n.normalize("NFD").replace(/\p{M}/gu, ""))));
});

test("busca sem sentido não inventa produto", () => {
  assert.equal(find("xyzabc").length, 0);
});

test("todos os atalhos levam a produtos", () => {
  for (const shortcut of CATALOG_SHORTCUTS) {
    assert.ok(find(shortcut.description).length > 0, shortcut.description);
  }
});

test("a contagem de cada categoria bate com o catálogo", () => {
  for (const category of categories) {
    const count = products.filter((item) => item.g === category.id).length;
    assert.equal(category.productCount, count, category.id);
  }
});

test("o total anunciado na página inicial é verdadeiro", () => {
  assert.equal(CATALOG_ITEMS_ROUNDED, Math.floor(products.length / 100) * 100);
});

test("todas as sugestões da página do catálogo têm produtos e não se repetem", () => {
  const names = CATALOG_SUGGESTIONS.map((item) => item.description);
  assert.equal(new Set(names).size, names.length);
  const covered = new Set<string>();
  for (const name of names) {
    const found = find(name);
    assert.ok(found.length > 0, name);
    found.forEach((item) => covered.add(item.c));
  }
  assert.ok(covered.size / products.length > 0.75, `cobre ${covered.size}`);
});

test("toda linha do cadastro pode ser aberta", () => {
  const ids = new Set(categories.map((item) => item.id));
  assert.ok(products.every((item) => ids.has(item.g)));
});

test("lançamentos internos e preços não vão para o site", () => {
  assert.ok(products.every((item) => !/R\$|DESPESA|CONSERTO|IMPRESSORA FISCAL/.test(item.n)));
});

test("expressões do balcão e erros de digitação", () => {
  assert.ok(find("broca de aço rápido").length > 0);
  assert.ok(find("broca para concreto").length > 0);
});

test("erros de escrita grandes ainda encontram a palavra certa", () => {
  const cases = {
    "parafuzo sextavado": "parafuso sextavado",
    "parafuso sexttavadiios": "parafuso sextavado",
    "parrafuzzo sestavadu": "parafuso sextavado",
    brocamadeira: "broca madeira",
    "paafso sxtvdo": "parafuso sextavado",
    "disco di corti": "disco corte",
    "xave combinda": "chave combinada",
    esmerilhadera: "esmerilhadeira",
    dobradisa: "dobradiça",
  };
  for (const [typed, expected] of Object.entries(cases)) {
    const { corrections } = suggestSearches(products, typed);
    assert.ok(corrections.some((text) => text.replace(/s\b/g, "") === expected), `${typed}: ${corrections}`);
    corrections.forEach((text) => assert.ok(find(text).length > 0, text));
  }
});

test("busca sem resultado sempre oferece sugestões que funcionam", () => {
  const names = new Set(CATALOG_SUGGESTIONS.map((item) => item.description));
  for (const typed of ["xyzabc", "????", "geladeira azul", "999999", "parafuso lunar"]) {
    const { related } = suggestSearches(products, typed);
    assert.ok(related.length > 0, typed);
    assert.ok(related.every((name) => names.has(name)), typed);
  }
});

test("os exemplos mostrados no campo de busca têm produtos", () => {
  const source = readFileSync("src/components/catalog/ProductCatalog.tsx", "utf8");
  const examples = source.match(/Ex\.: ([a-zà-ú][^"<\n]*)/i)?.[1].split(",") ?? [];
  assert.ok(examples.length > 1);
  for (const example of examples) assert.ok(find(example.trim()).length > 0, example);
});
