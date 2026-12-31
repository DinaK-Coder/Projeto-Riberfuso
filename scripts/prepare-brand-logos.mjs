/**
 * Prepara os logotipos oficiais de public/brands para as placas claras: tira o fundo,
 * corta a sobra e reduz ao tamanho usado. O resultado vai para public/brands/prontos.
 * Antes isso era feito no celular de cada visitante. Rode de novo se trocar um arquivo:
 *   node scripts/prepare-brand-logos.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

/**
 * so-reduz: já serve em fundo claro
 * tira-preto: remove o fundo preto
 * tira-branco: remove o fundo quase branco
 * letra-escura: remove o preto e escurece as letras claras
 * branco-para-escuro: igual, para logotipos quase todos brancos
 */
const LOGOS = {
  "mtx.png": "tira-preto",
  "stels.png": "tira-preto",
  "irwin.png": "tira-preto",
  "fertak.png": "letra-escura",
  "orbi.png": "letra-escura",
  "aeme.png": "branco-para-escuro",
  "denver-white.png": "branco-para-escuro",
  "GROSS.webp": "tira-branco",
  "ROCAST.png": "tira-branco",
  "VIP.webp": "tira-branco",
  "GRAFF.png": "tira-branco",
  "NOLL.png": "tira-branco",
  "western.png": "tira-branco",
  "ESAB.png": "tira-branco",
  "starrett.png": "so-reduz",
};
/** Maior placa: 104 px de altura, em tela com 3 pontos por pixel. */
const MAX = { width: 900, height: 320 };
const INK = [26, 28, 32];

function clean(pixel, mode) {
  const [r, g, b] = pixel;
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const max = Math.max(r, g, b);
  const sat = max === 0 ? 0 : (max - Math.min(r, g, b)) / max;
  const clear = [r, g, b, 0];
  const ink = [...INK, 255];

  if (mode === "tira-preto") return luma < 28 && sat < 0.2 ? clear : pixel;
  if (mode === "tira-branco") return luma > 225 && sat < 0.14 ? clear : pixel;
  if (mode === "letra-escura") {
    if (luma < 32 && sat < 0.2) return clear;
    return sat < 0.22 && luma > 70 ? ink : pixel;
  }
  if (luma < 36 && sat < 0.22) return clear;
  return luma > 186 && sat < 0.16 ? ink : pixel;
}

async function prepare(file, mode) {
  const source = sharp(path.join("public/brands", file)).ensureAlpha();
  if (mode === "so-reduz") return source;

  const { data, info } = await source.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  let [minX, minY, maxX, maxY] = [width, height, -1, -1];
  for (let i = 0; i < data.length; i += 4) {
    // Ponto invisível pode guardar uma cor qualquer no arquivo; não deixa ela aparecer.
    const pixel = data[i + 3] === 0 ? [0, 0, 0, 0] : clean([...data.subarray(i, i + 4)], mode);
    data.set(pixel, i);
    if (pixel[3] <= 20) continue;
    const x = (i / 4) % width;
    const y = Math.floor(i / 4 / width);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  const pad = Math.max(2, Math.round(Math.max(maxX - minX + 1, maxY - minY + 1) * 0.05));
  const left = Math.max(0, minX - pad);
  const top = Math.max(0, minY - pad);
  return sharp(data, { raw: { width, height, channels: 4 } }).extract({
    left,
    top,
    width: Math.min(width - left, maxX - left + 1 + pad),
    height: Math.min(height - top, maxY - top + 1 + pad),
  });
}

fs.mkdirSync("public/brands/prontos", { recursive: true });
for (const [file, mode] of Object.entries(LOGOS)) {
  const out = `public/brands/prontos/${path.parse(file).name.toLowerCase()}.webp`;
  const cut = await (await prepare(file, mode)).png().toBuffer();
  const { width, height, size } = await sharp(cut)
    .resize({ ...MAX, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(out);
  console.log(`${out} ${width}x${height} ${(size / 1024).toFixed(1)} KB`);
}
