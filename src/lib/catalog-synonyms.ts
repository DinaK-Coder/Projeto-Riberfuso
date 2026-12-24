/**
 * O cadastro da loja usa abreviações ("PARAF. SEXT."), mas o cliente escreve
 * por extenso ("parafuso sextavado"). Este dicionário liga os dois.
 *
 * Chave: começo da palavra digitada, sem acento e em minúsculas.
 * Valor: começos de palavra equivalentes no cadastro. O sinal "=" exige a
 * palavra inteira e evita que siglas curtas casem com outras palavras.
 */
const SYNONYMS: Record<string, string[]> = {
  parafus: ["paraf", "=prf", "=prfu"],
  sextavad: ["sext", "=sx"],
  autotrav: ["trav"],
  autoatarrax: ["atarrax", "=atarrx"],
  atarraxante: ["atarrax", "=atarrx"],
  frances: ["franc"],
  rosquead: ["rosq"],
  roscad: ["rosq"],
  combinad: ["comb"],
  estrel: ["=estr", "estrel"],
  filips: ["phil", "=phl", "=phi"],
  philips: ["phil", "=phl", "=phi"],
  phillips: ["phil", "=phl", "=phi"],
  soquete: ["=soq", "soquet"],
  cilindric: ["=cil"],
  zincad: ["=zn", "zinc", "zincad"],
  latao: ["=lat", "latao"],
  alumini: ["alum"],
  maquina: ["=maq", "maquin"],
  madeira: ["=madr"],
  macho: ["=mch"],
  prisioneir: ["=pris"],
  conex: ["=cnx"],
  conector: ["=cnx"],
  abracadeira: ["abracad", "=abrac"],
  chumbador: ["chumb"],
  extern: ["=ext"],
  intern: ["=int"],
  importad: ["=imp", "import"],
  tramontina: ["=tram"],
  starrett: ["starr"],
  videa: ["widea"],
  vidia: ["widea"],
  esmerilhadeir: ["esmerilh"],
  circular: ["circ"],
  galvanizad: ["galv"],
  borracha: ["borr"],
  profissional: ["prof"],
  hidraulic: ["hidr"],
  pneumatic: ["pneum"],
  lubrificacao: ["lubrif"],
  desempenadeira: ["desemp"],
  ferramenta: ["ferrament"],
  flangead: ["flang"],
  dentad: ["dent"],
  reforcad: ["reforc"],
  engate: ["=eng"],
  rapid: ["=rap"],
  carbono: ["carb"],
  universal: ["univ"],
  giratori: ["girat"],
};

/** Expressões do balcão que o cadastro escreve com uma sigla. */
const PHRASES: [RegExp, string][] = [
  [/\ba[cç]o r[aá]pido\b/gi, "a/r"],
  [/\bparabolts?\b/gi, "chumbador"],
  [/\bbrocas? (de |para |p\/ ?)?concreto\b/gi, "broca widea"],
];

export function expandPhrases(query: string): string {
  return PHRASES.reduce((text, [pattern, value]) => text.replace(pattern, value), query);
}

/** Palavras que o cliente digita e que o cadastro só tem abreviadas. */
export const COMMON_WORDS = [
  "parafuso", "sextavado", "atarraxante", "autotravante", "francês", "roscada",
  "combinada", "estrela", "phillips", "soquete", "zincado", "madeira", "máquina",
  "abraçadeira", "chumbador", "esmerilhadeira", "furadeira", "arruela", "dobradiça",
];

const STOP_WORDS = new Set([
  "de", "da", "do", "das", "dos", "e", "a", "o", "as", "os",
  "para", "pra", "com", "em", "no", "na", "um", "uma",
]);

export type SearchForm = { value: string; exact: boolean };

export function isStopWord(word: string): boolean {
  return STOP_WORDS.has(word);
}

/** Tira plural e a vogal de gênero: "sextavados" → "sextavad". */
export function stemWord(word: string): string {
  if (word.length < 5 || /\d/.test(word)) return word;

  const singular = word
    .replace(/(a|e|o)is$/, "$1l")
    .replace(/oes$/, "ao")
    .replace(/res$/, "r")
    .replace(/s$/, "");

  return singular.length >= 6 ? singular.replace(/[aeo]$/, "") : singular;
}

/** Formas equivalentes de uma palavra já normalizada (sem acento, minúscula). */
export function expandSearchWord(word: string): SearchForm[] {
  const forms: SearchForm[] = [];
  const add = (value: string, exact = false) => {
    if (!forms.some((form) => form.value === value && form.exact === exact)) {
      forms.push({ value, exact });
    }
  };

  // "10mm" também encontra "10".
  const measure = word.match(/^(\d+(?:[.,]\d+)?)(mm|cm|m|pol)$/);
  if (measure) add(measure[1], true);

  // "M10" também encontra a medida 10 do cadastro.
  const metric = word.match(/^m(\d{1,2})$/);
  if (metric) add(metric[1], true);

  const stem = stemWord(word);
  if (stem !== word) add(stem);

  for (const [key, values] of Object.entries(SYNONYMS)) {
    if (!word.startsWith(key) && stem !== key) continue;
    for (const value of values) {
      if (value.startsWith("=")) add(value.slice(1), true);
      else add(value);
    }
  }

  return forms;
}
