/**
 * Gera public/catalog/catalogo-riberfuso.pdf a partir de products.json, para o
 * download ter sempre os mesmos itens do site.
 *
 * Uso: npm run catalog:pdf
 * Precisa do Microsoft Edge ou do Google Chrome. Se não estiver no lugar
 * padrão, informe o caminho em BROWSER_PATH.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { sortProductsByMeasurement } from "../src/lib/catalog-measurements";
import type { CatalogPayload } from "../src/lib/catalog";
import { categories } from "../src/lib/categories";
import { contact } from "../src/lib/contact";
import { storeAddress, storeLandlines, stores, storeWhatsapp } from "../src/lib/stores";

const OUTPUT = path.resolve("public/catalog/catalogo-riberfuso.pdf");
const { products } = JSON.parse(
  fs.readFileSync("public/catalog/products.json", "utf8"),
) as CatalogPayload;

const browser = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((file) => file && fs.existsSync(file));
if (!browser) throw new Error("Navegador não encontrado. Informe BROWSER_PATH.");

const esc = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const number = (value: number) => value.toLocaleString("pt-BR");

const groups = categories
  .map((category) => ({
    ...category,
    items: sortProductsByMeasurement(products.filter((item) => item.g === category.id)),
  }))
  .filter((group) => group.items.length > 0);

const listed = groups.reduce((total, group) => total + group.items.length, 0);
if (listed !== products.length) throw new Error("Há itens sem linha de produto.");

const month = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
}).format(new Date());
const logo = pathToFileURL(path.resolve("public/brand/marca.png")).href;

const LEGEND = [
  ["MA", "Rosca métrica grossa"],
  ["MB", "Rosca métrica fina"],
  ["NC / UNC", "Rosca em polegada, grossa"],
  ["NF / UNF", "Rosca em polegada, fina"],
  ["ZN", "Zincado"],
  ["SEXT", "Sextavado"],
];

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<title>Catálogo de produtos | Riberfuso Vila Nova</title><style>
@page { size: A4; margin: 14mm 13mm 16mm;
  @bottom-left { content: "Riberfuso Vila Nova · Preço e estoque sob consulta"; font: 8pt Arial; color: #55617a; }
  @bottom-right { content: "Página " counter(page) " de " counter(pages); font: 8pt Arial; color: #55617a; } }
@page cover { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font: 8pt/1.3 Arial, sans-serif; color: #121f35; -webkit-print-color-adjust: exact; }
.cover { page: cover; height: 297mm; overflow: hidden; padding: 26mm 20mm 18mm; background: #121f35; color: #fff; display: flex; flex-direction: column; }
.cover img { width: 68mm; }
.cover h1 { margin-top: 38mm; font-size: 42pt; line-height: 1.02; }
.cover .lead { margin-top: 7mm; font-size: 14pt; line-height: 1.45; max-width: 140mm; }
.stores { margin-top: auto; padding-top: 7mm; border-top: 1mm solid #e83038; display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; font-size: 10pt; line-height: 1.55; }
.stores strong { font-size: 13pt; }
.cover a { color: #fff; }
.updated { margin-top: 9mm; font-size: 9pt; }
.index { break-after: page; }
h2 { font-size: 17pt; line-height: 1.2; }
.index p { margin: 2mm 0 5mm; font-size: 10pt; }
.index li { list-style: none; border-bottom: .2mm solid #cfd7e4; }
.index li a { display: flex; justify-content: space-between; padding: 2.4mm 0; font-size: 11.5pt; color: #121f35; text-decoration: none; }
.legend { margin-top: 9mm; display: grid; grid-template-columns: 1fr 1fr; gap: 2mm 10mm; font-size: 10pt; }
.legend h3 { grid-column: 1 / -1; font-size: 13pt; }
.legend b { display: inline-block; width: 24mm; }
section.line { break-before: page; }
section.line header { display: flex; justify-content: space-between; align-items: baseline; padding-bottom: 2mm; margin-bottom: 3mm; border-bottom: .8mm solid #e83038; }
section.line header span { font-size: 9.5pt; }
.items { columns: 2; column-gap: 8mm; column-rule: .2mm solid #cfd7e4; }
.items div { display: grid; grid-template-columns: 17mm 1fr; break-inside: avoid; padding: .55mm 0; border-bottom: .1mm solid #e4e9f1; }
.items b { font-weight: 400; color: #b3171f; }
</style></head><body>
<div class="cover"><img src="${logo}" alt="Riberfuso Vila Nova">
<h1>Catálogo<br>de produtos</h1>
<p class="lead">${number(products.length)} itens entre parafusos, ferramentas, máquinas e ferragens. Para saber preço e estoque, envie o código do item pelo WhatsApp.</p>
<div class="stores">${stores
  .map((store) => {
    const whatsapp = storeWhatsapp(store);
    return `<div><strong>${esc(store.typeLabel)} ${esc(store.name)}</strong><br>${esc(storeAddress(store).replace(" — ", ", "))}<br>${esc(store.hours)}<br>Telefone: ${storeLandlines(store).map((phone) => esc(phone.display)).join(" / ")}${whatsapp ? `<br>WhatsApp: <a href="${whatsapp.href}">${esc(whatsapp.display)}</a>` : ""}</div>`;
  })
  .join("")}</div>
<p class="updated">${esc(contact.email.display)} · Atualizado em ${month}</p></div>
<div class="index"><h2>Linhas de produto</h2><p>Clique em uma linha para ir direto a ela.</p><ul>${groups
  .map((group) => `<li><a href="#${group.id}"><span>${esc(group.name)}</span><span>${number(group.items.length)} itens</span></a></li>`)
  .join("")}</ul>
<div class="legend"><h3>Siglas mais usadas</h3>${LEGEND.map(([key, value]) => `<div><b>${key}</b>${value}</div>`).join("")}</div></div>
${groups
  .map((group) => `<section class="line" id="${group.id}"><header><h2>${esc(group.name)}</h2><span>${number(group.items.length)} itens</span></header><div class="items">${group.items
    .map((item) => `<div><b>${item.c}</b><span>${esc(item.n)}</span></div>`)
    .join("")}</div></section>`)
  .join("")}
</body></html>`;

const work = fs.mkdtempSync(path.join(os.tmpdir(), "catalogo-"));
try {
  const page = path.join(work, "catalogo.html");
  const pdf = path.join(work, "catalogo.pdf");
  fs.writeFileSync(page, html);
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-pdf-header-footer",
      "--generate-pdf-document-outline",
      `--user-data-dir=${path.join(work, "perfil")}`,
      `--print-to-pdf=${pdf}`,
      pathToFileURL(page).href,
    ],
    { stdio: "ignore", timeout: 90_000 },
  );
  // Só troca o arquivo publicado depois de confirmar que o novo saiu inteiro.
  const data = fs.readFileSync(pdf);
  if (data.length < 100_000 || data.subarray(0, 5).toString() !== "%PDF-") {
    throw new Error("O PDF gerado está incompleto.");
  }
  fs.writeFileSync(OUTPUT, data);
  console.log(`PDF com ${number(products.length)} itens, ${Math.round(data.length / 1024)} KB`);
} finally {
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
