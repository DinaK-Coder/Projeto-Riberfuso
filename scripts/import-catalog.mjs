/**
 * Regenera public/catalog/products.json a partir do PDF de cadastro.
 *
 * Uso:
 *   npm i -D pdf-parse
 *   node scripts/import-catalog.mjs "C:\caminho\listaprodutosprecoriberfusovilanova.pdf"
 *
 * Não publica preços. Apenas código + descrição + linha aproximada.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { categoryFor } from "./catalog-category.mjs";
import { cleanProducts } from "./catalog-clean.mjs";

const require = createRequire(import.meta.url);
const pdfPath = process.argv[2];

if (!pdfPath) {
  console.error("Informe o caminho do PDF.");
  process.exit(1);
}

const { PDFParse } = require("pdf-parse");
const parser = new PDFParse({ data: fs.readFileSync(pdfPath) });
const result = await parser.getText();
const lines = result.text
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter(Boolean);
const rows = [];
const seen = new Set();

for (const line of lines) {
  const match = line.match(/^(\d{8})\s+(.+)$/);
  if (!match || seen.has(match[1])) continue;
  seen.add(match[1]);
  const name = match[2].replace(/\s+/g, " ").trim();
  rows.push({ c: match[1], n: name });
}

const products = cleanProducts(rows).map((row) => ({
  ...row,
  g: categoryFor(row.n),
}));
products.sort((a, b) => a.n.localeCompare(b.n, "pt-BR"));
const outDir = path.join(process.cwd(), "public", "catalog");
fs.mkdirSync(outDir, { recursive: true });
const payload = {
  generatedAt: new Date().toISOString().slice(0, 10),
  source: path.basename(pdfPath),
  count: products.length,
  products,
};
fs.writeFileSync(path.join(outDir, "products.json"), JSON.stringify(payload));
const counts = {};
for (const product of products) counts[product.g] = (counts[product.g] || 0) + 1;
fs.writeFileSync(
  path.join(outDir, "index.json"),
  JSON.stringify({ count: products.length, categories: counts }, null, 2),
);
console.log(`Exportados ${products.length} produtos → public/catalog/products.json`);
