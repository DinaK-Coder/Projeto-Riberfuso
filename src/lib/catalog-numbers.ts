/**
 * Medidas do cadastro e da busca escritas de um jeito só, para comparar
 * "10X30MB", "10 x 30" e "M10x30" sem confundir 8 com 3/8 nem com 80.
 */

/** Número misto (1.1/4), fração (3/8), decimal (2,5) ou inteiro (08). */
const PIECE = /(\d+)[.,]\s*(\d+)\/(\d+)|(\d+)\/(\d+)|\d+(?:[.,]\d+)?|\p{L}+/gu;
const UNITS = new Set(["mm", "cm", "m", "pol", "mt", "mts"]);

function numberText(value: string): string {
  return String(Number(value.replace(",", ".")));
}

/** Separa letras e números já normalizados (sem acento, minúsculas). */
export function measurePieces(text: string): string[] {
  return Array.from(text.matchAll(PIECE), (match) => {
    const [piece, whole, top, bottom, onlyTop, onlyBottom] = match;
    if (whole) return `${Number(whole)}.${Number(top)}/${Number(bottom)}`;
    if (onlyTop) return `${Number(onlyTop)}/${Number(onlyBottom)}`;
    return /^\d/.test(piece) ? numberText(piece) : piece;
  });
}

export const isNumberPiece = (piece: string) => /^\d/.test(piece);

export type MeasureQuery = {
  /** Palavras comuns, para a busca por texto */
  words: string[];
  /** Medidas na ordem digitada; "10 x 30" vem junto, em uma sequência */
  measures: string[][];
  /** Veio como "M8": é a medida principal da peça, em milímetros */
  metric: boolean;
  units: string[];
};

/** Entende as medidas digitadas. Devolve `null` quando a busca não tem número. */
export function parseMeasureQuery(typed: string[]): MeasureQuery | null {
  const query: MeasureQuery = { words: [], measures: [], metric: false, units: [] };
  let previousNumber = false;
  let joined = false;

  for (const word of typed) {
    const pieces = /\d/.test(word) || word === "x" ? measurePieces(word) : [word];
    for (const [index, piece] of pieces.entries()) {
      if (isNumberPiece(piece)) {
        if (joined) query.measures[query.measures.length - 1].push(piece);
        else query.measures.push([piece]);
        previousNumber = true;
        joined = false;
      } else if (piece === "x" && previousNumber) {
        joined = true;
        previousNumber = false;
      } else if (piece === "m" && isNumberPiece(pieces[index + 1] ?? "")) {
        query.metric = true;
      } else {
        if (previousNumber && UNITS.has(piece)) query.units.push(piece);
        else if (piece !== "x") query.words.push(piece);
        previousNumber = false;
        joined = false;
      }
    }
  }
  return query.measures.length > 0 ? query : null;
}

/** "1 1/4" digitado com espaço costuma querer dizer 1.1/4. */
export function joinMixedNumbers(text: string): string {
  return text.replace(/(^|[\sx])(\d+)\s+(\d+\/\d+)/g, "$1$2.$3");
}

/** Nota da medida na descrição, ou `null` quando ela não está lá. */
export function scoreMeasures(
  pieces: string[],
  query: MeasureQuery,
  options: { lastIsPartial?: boolean } = {},
): number | null {
  const line = ` ${pieces.join(" ")} `;
  const first = pieces.findIndex(isNumberPiece);
  let score = 0;

  for (const [index, measure] of query.measures.entries()) {
    const partial = options.lastIsPartial && index === query.measures.length - 1;
    const at = line.indexOf(` ${measure.join(" x ")}${partial ? "" : " "}`);
    if (at < 0) return null;
    score += 12;
    if (pieces[first] === measure[0]) score += 20;
    else if (query.metric && index === 0) return null;
  }
  // "M8" pede parafuso ou porca: os que têm comprimento ("8 X 20") vêm antes, os em polegada, depois.
  if (query.metric && pieces[first + 1] === "x") score += 60;
  if (query.metric && pieces.some((piece) => piece.includes("/"))) score -= 60;
  if (query.units.some((unit) => pieces.includes(unit))) score += 3;
  return score;
}
