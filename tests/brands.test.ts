import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { brandHasCatalogItems, brands, brandSearchTerm } from "../src/lib/brands";
import { searchCatalog, type CatalogPayload } from "../src/lib/catalog";

const { products } = JSON.parse(
  readFileSync("public/catalog/products.json", "utf8"),
) as CatalogPayload;

test("a página de marca só promete itens que o catálogo tem", () => {
  for (const brand of brands) {
    const total = searchCatalog(products, brandSearchTerm(brand), "description").length;
    assert.equal(total > 0, brandHasCatalogItems(brand), `${brand.id}: ${total}`);
  }
});
