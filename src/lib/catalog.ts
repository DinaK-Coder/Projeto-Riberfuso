import { categories } from "@/lib/categories";
import { PAGE_SIZE, decodeCatalog, type CatalogData, type EncodedCatalog } from "@/lib/catalog-data";
import { sortByGroup } from "@/lib/catalog-groups";
import initial from "@/lib/catalog-inicial.json";
import { compareProductsByMeasurement, sortProductsByMeasurement } from "@/lib/catalog-measurements";
import {
  joinMixedNumbers,
  measurePieces,
  parseMeasureQuery,
  scoreMeasures,
  type MeasureQuery,
} from "@/lib/catalog-numbers";
import {
  CATALOG_SUGGESTIONS,
  POPULAR_SUGGESTIONS,
  resolveDescriptionSearch,
} from "@/lib/catalog-shortcuts";
import { COMMON_WORDS, expandPhrases, expandSearchWord, isStopWord, stemWord } from "@/lib/catalog-synonyms";

export type CatalogProduct = {
  c: string;
  n: string;
  g: string;
  /** Subgrupo dentro da linha (ver catalog-groups.ts) */
  s?: string;
};

export type CatalogPayload = {
  generatedAt: string;
  source: string;
  count: number;
  products: CatalogProduct[];
};

export type CatalogSearchMode = "code" | "description";

export { PAGE_SIZE };

/** Muda sozinha quando "npm run catalog:data" encontra dados novos. */
const CATALOG_VERSION = initial.version;
export const CATALOG_DOWNLOAD_HREF = `/catalog/catalogo-riberfuso.pdf?v=${CATALOG_VERSION}`;
export const CATALOG_DOWNLOAD_FILENAME = "catalogo-riberfuso.pdf";

const categoryLabels = Object.fromEntries(
  categories.map((item) => [item.id, item.name]),
) as Record<string, string>;

export function categoryLabel(slug: string): string {
  return categoryLabels[slug] ?? slug.replace(/-/g, " ");
}

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

export function tokenizeSearch(value: string): string[] {
  return normalizeSearch(value)
    .split(/\s+/)
    .filter((word) => word.length > 0);
}

type IndexedText = { text: string; tokens: string[]; pieces: string[] };
const indexedTexts = new Map<string, IndexedText>();

/** As descrições não mudam: normaliza uma vez e reaproveita a cada tecla. */
function indexText(value: string): IndexedText {
  let entry = indexedTexts.get(value);
  if (!entry) {
    const text = normalizeSearch(value);
    entry = {
      text,
      tokens: text.replace(/[^\p{L}\p{N}]+/gu, " ").split(/\s+/).filter(Boolean),
      pieces: measurePieces(text),
    };
    indexedTexts.set(value, entry);
  }
  return entry;
}

export function tokenizeDescription(text: string): string[] {
  return indexText(text).tokens;
}

/**
 * Uma palavra digitada casa com a descrição se ela, ou alguma abreviação
 * equivalente do cadastro ("parafuso" → "paraf"), aparecer no texto.
 */
function descriptionMatchesWord(
  text: string,
  word: string,
  forms = expandSearchWord(word),
): boolean {
  const { text: normalized, tokens } = indexText(text);
  if (normalized.includes(word)) return true;

  return forms.some((form) =>
    form.exact
      ? tokens.includes(form.value)
      : tokens.some((token) => token.startsWith(form.value)),
  );
}

/** Allen em polegadas sem rosca escrita no cadastro é NC (ver withThreads), então também responde a "nc". */
function productMatchesWord(
  { n, s }: CatalogProduct,
  word: string,
  forms: ReturnType<typeof expandSearchWord>,
): boolean {
  return (
    descriptionMatchesWord(n, word, forms) ||
    (word === "nc" && s === "allen-pol" && !/NF|WW/i.test(n))
  );
}

function productMatchesAllWords(text: string, words: string[]): boolean {
  return words.every((word) => descriptionMatchesWord(text, word));
}

function scoreDescriptionMatch(text: string, words: string[]): number {
  const normalized = normalizeSearch(text);
  let score = 0;

  for (const word of words) {
    score += 12;
    const idx = normalized.indexOf(word);
    if (idx >= 0 && idx < 20) score += 4;
  }

  const phrase = words.join(" ");
  score += 40;
  if (normalized.includes(phrase)) score += 35;
  if (normalized.startsWith(words[0])) score += 8;

  return score;
}

function scoreProductAgainstGroups(
  product: CatalogProduct,
  groups: string[],
): number {
  let bestScore = -1;

  for (const group of groups) {
    const words = tokenizeSearch(group);
    if (words.length === 0) continue;
    if (!productMatchesAllWords(product.n, words)) continue;
    bestScore = Math.max(bestScore, scoreDescriptionMatch(product.n, words));
  }

  return bestScore;
}

function padCode(digits: string): string {
  return digits.padStart(8, "0");
}

type ScoredProduct = { product: CatalogProduct; score: number };

/**
 * Code-only search: exact match first, then codes that contain the typed digits.
 */
export function searchByCode(
  products: CatalogProduct[],
  query: string,
): CatalogProduct[] {
  const compact = query.trim().replace(/\s/g, "");
  if (!compact) return [];

  const digits = compact.replace(/\D/g, "");
  const normalized = normalizeSearch(compact);
  const scored: ScoredProduct[] = [];

  for (const product of products) {
    const code = product.c;
    let score = 0;

    if (digits) {
      const padded = padCode(digits);
      if (code === padded || code === digits) {
        score = 1000;
      } else if (code.endsWith(digits) && digits.length >= 2) {
        score = 700 - (code.length - digits.length);
      } else if (code.startsWith(digits) && digits.length >= 2) {
        score = 650 - (code.length - digits.length);
      } else if (code.includes(digits)) {
        score = 500 - (code.length - digits.length);
      }
    }

    if (!score && normalized) {
      const codeNorm = normalizeSearch(code);
      if (codeNorm === normalized) score = 900;
      else if (codeNorm.includes(normalized)) score = 200;
    }

    if (score > 0) scored.push({ product, score });
  }

  return byScore(scored);
}

function byScore(scored: ScoredProduct[]): CatalogProduct[] {
  return scored
    .sort((a, b) => b.score - a.score || compareProductsByMeasurement(a.product, b.product))
    .map((item) => item.product);
}

/** Todas as palavras e todas as medidas precisam estar na descrição. */
function searchByMeasure(
  products: CatalogProduct[],
  query: MeasureQuery,
  options: { lastIsPartial: boolean; excludePattern?: RegExp },
): CatalogProduct[] {
  const words = query.words.filter((word) => !isStopWord(word));
  const forms = words.map((word) => expandSearchWord(word));
  const scored: ScoredProduct[] = [];

  for (const product of products) {
    if (options.excludePattern?.test(product.n)) continue;
    if (!words.every((word, index) => productMatchesWord(product, word, forms[index]))) continue;
    const measure = scoreMeasures(indexText(product.n).pieces, query, options);
    if (measure === null) continue;
    scored.push({ product, score: measure + (words.length > 0 ? scoreDescriptionMatch(product.n, words) : 0) });
  }
  return byScore(scored);
}

/**
 * Description-only search: every token must appear in the description (AND).
 * Does not use product code as a search field.
 */
export function searchByDescription(
  products: CatalogProduct[],
  query: string,
): CatalogProduct[] {
  const { terms, excludePattern, searchAnyOf, match } = resolveDescriptionSearch(query);
  if (match) {
    return sortProductsByMeasurement(
      products.filter((product) => match.test(indexText(product.n).text.toUpperCase())),
    );
  }

  const plain = normalizeSearch(expandPhrases(terms));
  // Busca com medida: exata primeiro; se não houver, aceita o número pela metade ("10 x 3").
  for (const text of new Set([joinMixedNumbers(plain), plain])) {
    const measured = searchAnyOf?.length ? null : parseMeasureQuery(tokenizeSearch(text));
    if (!measured) break;
    for (const lastIsPartial of measured.metric ? [false] : [false, true]) {
      const found = searchByMeasure(products, measured, { lastIsPartial, excludePattern });
      if (found.length > 0) return found;
    }
  }
  if (!searchAnyOf?.length && /\d/.test(plain)) return [];

  const typedWords = tokenizeSearch(plain);
  const meaningful = typedWords.filter((word) => !isStopWord(word));
  const words = meaningful.length > 0 ? meaningful : typedWords;
  if (words.length === 0 && !searchAnyOf?.length) return [];

  const phrase = words.join(" ");
  const forms = words.map((word) => expandSearchWord(word));
  const scored: ScoredProduct[] = [];

  for (const product of products) {
    if (excludePattern?.test(product.n)) continue;

    if (searchAnyOf?.length) {
      const score = scoreProductAgainstGroups(product, searchAnyOf);
      if (score < 0) continue;
      scored.push({ product, score });
      continue;
    }

    const { text } = indexText(product.n);
    let matched = 0;
    let score = 0;

    for (const [index, word] of words.entries()) {
      if (!productMatchesWord(product, word, forms[index])) {
        matched = -1;
        break;
      }
      matched += 1;
      score += 12;
      const idx = text.indexOf(word);
      if (idx >= 0 && idx < 20) score += 4;
    }

    if (matched !== words.length) continue;

    score += 40;
    if (text.includes(phrase)) score += 35;
    if (text.startsWith(words[0])) score += 8;

    scored.push({ product, score });
  }

  return byScore(scored);
}

function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** Reduz a palavra ao som: "sexttavadiios" e "sestavadios" ficam próximas. */
function soundOf(word: string): string {
  return word
    .replace(/ph/g, "f")
    .replace(/ch/g, "x")
    .replace(/qu|k/g, "c")
    .replace(/[zç]/g, "s")
    .replace(/y/g, "i")
    .replace(/w/g, "v")
    .replace(/h/g, "")
    .replace(/m(?=[^aeiou])/g, "n")
    .replace(/(.)\1+/g, "$1")
    .replace(/s$/, "");
}

type VocabularyWord = { display: string; sound: string; uses: number };
const vocabularies = new WeakMap<CatalogProduct[], Map<string, VocabularyWord>>();

/** Palavras que a busca conhece: as do balcão primeiro, depois as do cadastro. */
function vocabularyOf(products: CatalogProduct[]): Map<string, VocabularyWord> {
  const cached = vocabularies.get(products);
  if (cached) return cached;

  const vocabulary = new Map<string, VocabularyWord>();
  const add = (display: string, uses: number) => {
    const word = normalizeSearch(display);
    if (word.length < 4 || /\d/.test(word) || isStopWord(word)) return;
    const entry = vocabulary.get(word);
    if (entry) entry.uses += uses;
    else vocabulary.set(word, { display: display.toLowerCase(), sound: soundOf(word), uses });
  };

  for (const word of COMMON_WORDS) add(word, 1000);
  for (const { description } of CATALOG_SUGGESTIONS) {
    for (const word of description.split(/[^\p{L}]+/u)) add(word, 500);
  }
  for (const product of products) {
    for (const token of tokenizeDescription(product.n)) add(token, 1);
  }
  vocabularies.set(products, vocabulary);
  return vocabulary;
}

/** Palavras conhecidas mais parecidas com a digitada, da melhor para a pior. */
function similarWords(
  vocabulary: Map<string, VocabularyWord>,
  word: string,
  options: { limit?: number; minUses?: number } = {},
): string[] {
  const sound = soundOf(word);
  const limit = options.limit ?? Math.min(4, Math.max(1, Math.floor(sound.length / 4)));
  const found: { display: string; score: number; uses: number }[] = [];

  for (const [candidate, entry] of vocabulary) {
    if (entry.uses < (options.minUses ?? 0)) continue;
    if (Math.abs(entry.sound.length - sound.length) > limit) continue;
    const distance = editDistance(sound, entry.sound);
    if (distance > limit) continue;
    // Errar a primeira letra é raro: só vale quando o resto está quase igual.
    if (distance > 1 && entry.sound[0] !== sound[0]) continue;
    found.push({
      display: entry.display,
      score: distance + editDistance(word, candidate) / 10,
      uses: entry.uses,
    });
  }

  // "parafusosextavado" → "parafuso sextavado"
  for (let cut = 4; cut <= word.length - 4; cut += 1) {
    const left = vocabulary.get(word.slice(0, cut));
    const right = vocabulary.get(word.slice(cut));
    if (left && right) {
      found.push({
        display: `${left.display} ${right.display}`,
        score: 0.5,
        uses: Math.min(left.uses, right.uses),
      });
    }
  }

  // "sxtvdo" → "sextavado": quem abrevia costuma comer as vogais.
  const consonants = sound.replace(/[aeiou]/g, "");
  if (found.length === 0 && !options.limit && consonants.length >= 3) {
    for (const entry of vocabulary.values()) {
      if (entry.uses < 500 || entry.sound[0] !== sound[0]) continue;
      const distance = editDistance(consonants, entry.sound.replace(/[aeiou]/g, ""));
      if (distance <= 1) found.push({ display: entry.display, score: distance, uses: entry.uses });
    }
  }

  // Fica com o singular e não repete variações da mesma palavra.
  const picked: string[] = [];
  const sounds: string[] = [];
  for (const { display } of found.sort((a, b) => a.score - b.score || b.uses - a.uses)) {
    const single = vocabulary.get(normalizeSearch(display).replace(/s$/, ""))?.display ?? display;
    const stem = soundOf(stemWord(normalizeSearch(single)));
    if (sounds.some((other) => other.startsWith(stem) || stem.startsWith(other))) continue;
    sounds.push(stem);
    picked.push(single);
    if (picked.length === 3) break;
  }
  return picked;
}

export type SearchHelp = {
  /** Buscas parecidas com a digitada; todas encontram produtos */
  corrections: string[];
  /** Sugestões do catálogo ligadas ao que foi digitado, ou as mais buscadas */
  related: string[];
};

/** Caminhos para quem buscou e não encontrou nada. Nunca volta sem sugestões. */
export function suggestSearches(products: CatalogProduct[], query: string): SearchHelp {
  const vocabulary = vocabularyOf(products);
  const words = tokenizeSearch(query)
    .filter((word) => !isStopWord(word) && (word.length > 2 || /\d/.test(word)))
    .slice(0, 8);

  const options = words.map((word) => {
    const readable = word.length >= 4 && !/\d/.test(word);
    // "xave" existe dentro de "xavetas", mas soa como "chave": vale a mais comum.
    if (readable && !vocabulary.has(word)) {
      const common = similarWords(vocabulary, word, { limit: 1, minUses: 500 });
      if (common.length > 0) return common;
    }
    if (/\d/.test(word)) return searchByDescription(products, word).length > 0 ? [word] : [];
    const forms = expandSearchWord(word);
    if (products.some((product) => descriptionMatchesWord(product.n, word, forms))) return [word];
    return readable ? similarWords(vocabulary, word) : [];
  });
  // Sem entender o produto (a primeira palavra), corrigir o resto só confunde.
  const known = options[0]?.length ? options.filter((list) => list.length > 0) : [];
  const best = known.map((list) => list[0]);
  const bestWords = best.flatMap((word) => word.split(" "));

  const typed = words.join(" ");
  const corrections: string[] = [];
  const tryWords = (list: string[]) => {
    const text = list.join(" ");
    if (!text || normalizeSearch(text) === typed || corrections.includes(text)) return;
    if (searchByDescription(products, text).length > 0) corrections.push(text);
  };

  tryWords(best);
  // As palavras existem, mas não juntas: tira uma de cada vez, da última à primeira.
  if (corrections.length === 0) {
    for (let index = bestWords.length - 1; index >= 0; index -= 1) {
      tryWords(bestWords.filter((_, position) => position !== index));
    }
  }
  known.forEach((list, index) => {
    for (const other of list.slice(1)) {
      tryWords(best.map((word, position) => (position === index ? other : word)));
    }
  });

  const stems = bestWords
    .map(normalizeSearch)
    .filter((word) => word.length >= 3 && !/\d/.test(word))
    .map(stemWord);
  const related = CATALOG_SUGGESTIONS.map(({ description }) => {
    const tokens = tokenizeDescription(description);
    const hits = stems.filter((stem) => tokens.some((token) => token.startsWith(stem)));
    return { description, hits: hits.length };
  })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((item) => item.description);

  return {
    corrections: corrections.slice(0, 3),
    related: (related.length > 0 ? related : POPULAR_SUGGESTIONS).slice(0, 6),
  };
}

export type CatalogSearchOptions = {
  categoryId?: string;
};

export function filterProductsByCategory(
  products: CatalogProduct[],
  categoryId?: string,
): CatalogProduct[] {
  if (!categoryId) return products;
  return products.filter((product) => product.g === categoryId);
}

export function searchCatalog(
  products: CatalogProduct[],
  query: string,
  mode: CatalogSearchMode,
  options: CatalogSearchOptions = {},
): CatalogProduct[] {
  const { categoryId } = options;
  const scoped = filterProductsByCategory(products, categoryId);
  const trimmed = query.trim();

  if (!trimmed) {
    if (mode !== "description") return [];
    const sorted = sortProductsByMeasurement(scoped);
    return categoryId ? sortByGroup(sorted, categoryId) : sorted;
  }

  return mode === "code"
    ? searchByCode(scoped, trimmed)
    : searchByDescription(scoped, trimmed);
}

let catalogPromise: Promise<CatalogData> | null = null;

/** Baixa o catálogo uma vez por visita. O endereço muda junto com os dados. */
export function loadCatalog(): Promise<CatalogData> {
  catalogPromise ??= fetch(`/catalog/catalogo.json?v=${CATALOG_VERSION}`)
    .then((response) => {
      if (!response.ok) throw new Error("Falha ao carregar catálogo");
      return response.json() as Promise<EncodedCatalog>;
    })
    .then(decodeCatalog)
    .catch((error: unknown) => {
      catalogPromise = null;
      throw error;
    });
  return catalogPromise;
}

/** Prepara os textos da busca aos poucos, para a primeira tecla não travar. */
export function warmUpSearch(products: CatalogProduct[]): () => void {
  let next = 0;
  let timer = 0;
  const step = () => {
    const stop = performance.now() + 8;
    while (next < products.length && performance.now() < stop) indexText(products[next++].n);
    if (next < products.length) timer = window.setTimeout(step, 16);
  };
  timer = window.setTimeout(step, 200);
  return () => window.clearTimeout(timer);
}

export function whatsappConsultUrl(baseUrl: string, product: CatalogProduct) {
  const text = [
    "Olá, gostaria de consultar este produto.",
    "",
    `Código: ${product.c}`,
    `Descrição: ${product.n}`,
    "",
    "Pode informar disponibilidade e preço?",
    "Quantidade (unidades):",
  ].join("\n");
  return `${baseUrl}?text=${encodeURIComponent(text)}`;
}

export function whatsappNotFoundUrl(baseUrl: string, term: string) {
  const text = `Olá! Estou procurando por ${term} e não encontrei no catálogo do site. Poderiam me ajudar?`;
  return `${baseUrl}?text=${encodeURIComponent(text)}`;
}