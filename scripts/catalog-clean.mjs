/**
 * Limpa o cadastro antes de publicar: tira lançamentos internos, restos de
 * digitação e preços antigos escritos dentro da descrição.
 */
const INTERNAL_CODES = new Set([
  "00999999", // DESPESAS - MOTO TAXI
  "00999998", // CONSERTO DE MAQUINA
  "00100000", // IMPRESSORA FISCAL
  "00088022", // CE
  "01000040", // ROD
  "00048288", // SER
  "00048286", // PARAFUS.
  "01000051", // T
]);

export function cleanProducts(products) {
  return products
    .filter((product) => !INTERNAL_CODES.has(product.c))
    .map((product) => ({
      ...product,
      n: product.n.replace(/\s*R\$\s*\d+(?:[.,]\d+)?/g, "").trim(),
    }));
}
