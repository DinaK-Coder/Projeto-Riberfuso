/**
 * Junta products.json e details.json no arquivo que o navegador baixa, já em ordem de medida
 * e com o subgrupo de cada item.
 * Rode "npm run catalog:data" sempre que um dos dois, ou as regras em catalog-group-rules.ts,
 * mudar; os testes avisam se faltar.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import { countGroups, withGroups, withThreads } from "../src/lib/catalog-group-rules.ts";

const read = (name) => JSON.parse(fs.readFileSync(`public/catalog/${name}`, "utf8"));
const cadastro = read("products.json").products;
const details = withThreads(cadastro, read("details.json"));
const grouped = withGroups(cadastro, details);

// catalog-data.ts lê a lista de subgrupos, então ela precisa estar pronta antes.
fs.writeFileSync("src/lib/catalog-grupos.json", `${JSON.stringify(countGroups(grouped))}\n`);
const { PAGE_SIZE, encodeCatalog } = await import("../src/lib/catalog-data.ts");
const { sortProductsByMeasurement } = await import("../src/lib/catalog-measurements.ts");

const products = sortProductsByMeasurement(grouped);
const full = JSON.stringify(encodeCatalog(products, details));
const version = createHash("sha256").update(full).digest("hex").slice(0, 10);
const first = encodeCatalog(products.slice(0, PAGE_SIZE), details);

fs.writeFileSync("public/catalog/catalogo.json", full);
fs.writeFileSync(
  "src/lib/catalog-inicial.json",
  `${JSON.stringify({ version, total: products.length, first })}\n`,
);
console.log(`${products.length} itens, versão ${version}`);
