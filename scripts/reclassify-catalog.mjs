/**
 * Reaplica a limpeza e as categorias em public/catalog/products.json sem precisar do PDF.
 * Uso: node scripts/reclassify-catalog.mjs
 */
import fs from "node:fs";
import { categoryFor } from "./catalog-category.mjs";
import { cleanProducts } from "./catalog-clean.mjs";

const file = "public/catalog/products.json";
const payload = JSON.parse(fs.readFileSync(file, "utf8"));
const counts = {};

payload.products = cleanProducts(payload.products);
payload.count = payload.products.length;

for (const product of payload.products) {
  product.g = categoryFor(product.n);
  counts[product.g] = (counts[product.g] ?? 0) + 1;
}

fs.writeFileSync(file, JSON.stringify(payload));
fs.writeFileSync(
  "public/catalog/index.json",
  JSON.stringify({ count: payload.count, categories: counts }, null, 2),
);
console.log(payload.count, counts);
