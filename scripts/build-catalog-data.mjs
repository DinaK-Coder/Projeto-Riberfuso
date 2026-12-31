/**
 * Junta products.json e details.json no arquivo que o navegador baixa, já em ordem de medida.
 * Rode "npm run catalog:data" sempre que um dos dois mudar; os testes avisam se faltar.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import { PAGE_SIZE, encodeCatalog } from "../src/lib/catalog-data.ts";
import { sortProductsByMeasurement } from "../src/lib/catalog-measurements.ts";

const read = (name) => JSON.parse(fs.readFileSync(`public/catalog/${name}`, "utf8"));
const products = sortProductsByMeasurement(read("products.json").products);
const details = read("details.json");

const full = JSON.stringify(encodeCatalog(products, details));
const version = createHash("sha256").update(full).digest("hex").slice(0, 10);
const first = encodeCatalog(products.slice(0, PAGE_SIZE), details);

fs.writeFileSync("public/catalog/catalogo.json", full);
fs.writeFileSync(
  "src/lib/catalog-inicial.json",
  `${JSON.stringify({ version, total: products.length, first })}\n`,
);
console.log(`${products.length} itens, versão ${version}`);
