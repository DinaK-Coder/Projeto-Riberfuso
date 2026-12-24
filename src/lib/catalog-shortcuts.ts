import { buildCatalogUrl } from "@/lib/catalog-url";

export type ShortcutGroup =
  | "fixacao"
  | "ferramentas"
  | "corte"
  | "materiais"
  | "maquinas"
  | "veiculos";

export type CatalogShortcut = {
  /** Texto exibido no chip (descrição amigável) */
  description: string;
  /** Abreviação preenchida no campo de busca */
  abbreviation: string;
  /** Termos usados na busca (nomenclatura do cadastro) */
  searchTerms: string;
  /** Grupos alternativos (OR): cada string é um AND de palavras */
  searchAnyOf?: string[];
  /** Descrições a ignorar (ex.: escovas com "cabo" = cabo da escova) */
  excludePattern?: RegExp;
  /** Agrupamento na vitrine da Home */
  group: ShortcutGroup;
  /** Destaque na seção "Mais buscados" */
  featured?: boolean;
};

export const SHORTCUT_GROUPS: {
  id: ShortcutGroup;
  label: string;
  description: string;
}[] = [
  {
    id: "fixacao",
    label: "Fixação",
    description: "Parafusos, porcas e brocantes para todo tipo de montagem.",
  },
  {
    id: "ferramentas",
    label: "Ferramentas manuais",
    description: "Chaves, soquetes e acessórios de aperto.",
  },
  {
    id: "materiais",
    label: "Materiais e ferragens",
    description: "Inox, zincado, cabos de aço e barras rosqueadas.",
  },
];

/**
 * Atalhos: o usuário vê a descrição no chip e a abreviação vai para o campo de busca.
 */
export const CATALOG_SHORTCUTS: CatalogShortcut[] = [
  {
    description: "Parafusos sextavados",
    abbreviation: "PARAF SEXT",
    searchTerms: "parafuso sextavado",
    group: "fixacao",
    featured: true,
  },
  {
    description: "Porcas sextavadas",
    abbreviation: "Porca sext",
    searchTerms: "PORCA SEXT",
    group: "fixacao",
  },
  {
    description: "Porcas autotravantes",
    abbreviation: "Porca Auto",
    searchTerms: "PORCA TRAV",
    group: "fixacao",
  },
  {
    description: "Parafusos Allen",
    abbreviation: "PARAF ALLEN",
    searchTerms: "parafuso allen",
    group: "fixacao",
  },
  {
    description: "Chaves Allen",
    abbreviation: "CHAVE ALLEN",
    searchTerms: "CHAVE ALLEN",
    excludePattern: /soquete/i,
    group: "ferramentas",
  },
  {
    description: "Chaves soquete Allen",
    abbreviation: "SOQUETE ALLEN",
    searchTerms: "SOQUETE ALLEN",
    group: "ferramentas",
  },
  {
    description: "Chaves combinadas",
    abbreviation: "COMB",
    searchTerms: "CHAVE COMB",
    group: "ferramentas",
    featured: true,
  },
  {
    description: "Chaves fixas",
    abbreviation: "FIXA",
    searchTerms: "CHAVE FIXA",
    group: "ferramentas",
  },
  {
    description: "Chaves estrela",
    abbreviation: "Estrela",
    searchTerms: "CHAVE ESTRELA",
    group: "ferramentas",
  },
  {
    description: "Parafusos francês",
    abbreviation: "Francês",
    searchTerms: "parafuso frances",
    group: "fixacao",
  },
  {
    description: "Materiais zincados",
    abbreviation: "ZN",
    searchTerms: "ZN",
    group: "materiais",
  },
  {
    description: "Materiais em inox",
    abbreviation: "INOX",
    searchTerms: "INOX",
    group: "materiais",
    featured: true,
  },
  {
    description: "Cabo de aço",
    abbreviation: "CABO DE ACO",
    searchTerms: "CABO ACO",
    excludePattern: /^escova/i,
    group: "materiais",
    featured: true,
  },
  {
    description: "Barras rosqueadas",
    abbreviation: "BARRA ROSQ",
    searchTerms: "BARRA ROSQ",
    group: "materiais",
  },
  {
    description: "Parafusos Fixer",
    abbreviation: "FIXER",
    searchTerms: "FIXER",
    group: "fixacao",
  },
  {
    description: "Brocantes sextavados e atarraxantes ponta broca",
    abbreviation: "PONTA BROCA",
    searchTerms: "BROCANTE",
    searchAnyOf: ["BROCANTE", "PT BROCA"],
    group: "fixacao",
  },
  {
    description: "Chaves Torx",
    abbreviation: "CHAVE TORX",
    searchTerms: "CHAVE TORX",
    group: "ferramentas",
  },
  {
    description: "Soquetes",
    abbreviation: "SOQUETE",
    searchTerms: "SOQUETE",
    group: "ferramentas",
  },
];

/** Sugestão exibida só na página do catálogo, com regra própria de busca. */
export type CatalogSuggestion = {
  description: string;
  group: ShortcutGroup;
  /** Testado na descrição do cadastro, em maiúsculas e sem acento */
  match?: RegExp;
};

export const SUGGESTION_GROUPS: { id: ShortcutGroup; label: string }[] = [
  { id: "fixacao", label: "Fixação" },
  { id: "ferramentas", label: "Ferramentas manuais" },
  { id: "corte", label: "Corte e furação" },
  { id: "materiais", label: "Materiais e ferragens" },
  { id: "maquinas", label: "Máquinas e oficina" },
  { id: "veiculos", label: "Veículos e trator" },
];

const EXTRA_SUGGESTIONS: CatalogSuggestion[] = [
  { description: "Arruelas lisas", match: /ARRUELA LISA/, group: "fixacao" },
  { description: "Arruelas de pressão", match: /ARRUELA PRESSAO/, group: "fixacao" },
  { description: "Anéis elásticos", match: /ANEL ELASTICO/, group: "fixacao" },
  { description: "Parafusos para madeira", match: /(PARAF|PARAFU|PARAFUSO).*(MADEIRA|MADR)/, group: "fixacao" },
  { description: "Parafusos atarraxantes", match: /ATARR/, group: "fixacao" },
  { description: "Parafusos máquina", match: /PARAFU.*MAQ/, group: "fixacao" },
  { description: "Parafusos de latão", match: /^LATAO.*PARAF/, group: "fixacao" },
  { description: "Anéis de vedação (O-ring)", match: /O.?RING|^ANEL O\b/, group: "fixacao" },
  { description: "Porcas borboleta e castelo", match: /PORCA (BORBOLETA|CASTELO)/, group: "fixacao" },
  { description: "Rebites", match: /^REBITE\b/, group: "fixacao" },
  { description: "Pregos", match: /^(KIT\.? ?)?PREGO/, group: "fixacao" },
  { description: "Buchas de fixação", match: /^BUCHA (FIX|GESSO|NYLON)/, group: "fixacao" },
  { description: "Chumbadores", match: /CHUMBADOR/, group: "fixacao" },
  { description: "Prisioneiros", match: /^PRISIONEIRO/, group: "fixacao" },
  { description: "Contrapinos", match: /CONTRA.?PINO/, group: "fixacao" },
  { description: "Pinos elásticos", match: /PINO ELASTICO/, group: "fixacao" },
  { description: "Chaves de fenda e Phillips", match: /CHAVE (FENDA|PHI)/, group: "ferramentas" },
  { description: "Chaves inglesas e grifo", match: /CHAVE (INGLESA|GRIFO)/, group: "ferramentas" },
  { description: "Chaves biela e canhão", match: /CHAVE (BIELA|CANHAO)/, group: "ferramentas" },
  { description: "Alicates", match: /^ALICATE/, group: "ferramentas" },
  { description: "Martelos e marretas", match: /^(MARTELO (?!ROMP|PERF|DEMOL)|MARRETA)/, group: "ferramentas" },
  { description: "Limas e formões", match: /^(LIMA|FORMAO|GROSA)/, group: "ferramentas" },
  { description: "Serrotes e arcos de serra", match: /^(SERROTE|ARCO)/, group: "ferramentas" },
  { description: "Trenas, esquadros e níveis", match: /^(TRENA|ESQUADRO|NIVEL|PRUMO)/, group: "ferramentas" },
  { description: "Caixas e gaveteiros", match: /^(CAIXA FERR|GAVETEIRO|ESTANTE)/, group: "ferramentas" },
  { description: "Brocas de aço rápido", match: /BROCA A[/]R/, group: "corte" },
  { description: "Brocas de vídea (concreto)", match: /BROCA WIDEA/, group: "corte" },
  { description: "Brocas para madeira", match: /BROCA .*(MADEIRA|MOURAO)/, group: "corte" },
  { description: "Serras copo", match: /SERRA COPO/, group: "corte" },
  { description: "Serras circulares (discos)", match: /^SERRA CIRC.*(WIDEA|\d ?X ?\d)/, group: "corte" },
  { description: "Machos de rosca", match: /^MACHO\b/, group: "corte" },
  { description: "Cossinetes", match: /^COSSINET/, group: "corte" },
  { description: "Discos de corte", match: /DISCO.? (DE )?CORTE/, group: "corte" },
  { description: "Discos diamantados", match: /DISCO DIAMANTE/, group: "corte" },
  { description: "Discos de desbaste e flap", match: /DISCO.*(DESB|FLAP)/, group: "corte" },
  { description: "Lixas", match: /^(LIXA |DISCO.*LIXA)/, group: "corte" },
  { description: "Escovas de aço", match: /^ESCOVA.*ACO/, group: "corte" },
  { description: "Rebolos e pontas montadas", match: /^(REBOLO|PONTA MONTADA)/, group: "corte" },
  { description: "Dobradiças", match: /^DOBRADICA/, group: "materiais" },
  { description: "Cadeados e fechaduras", match: /^(CADEADO|FECHADURA)/, group: "materiais" },
  { description: "Correntes", match: /^CORRENTE/, group: "materiais" },
  { description: "Rodízios", match: /^RODIZIO/, group: "materiais" },
  { description: "Ganchos e olhais", match: /GANCHO|OLHAL/, group: "materiais" },
  { description: "Abraçadeiras", match: /^(INOX[. ]*)?ABRACAD/, group: "materiais" },
  { description: "Clips e esticadores para cabo", match: /^(CLIPS|ESTICADOR|SAPATILHA|MANILHA)/, group: "materiais" },
  { description: "Cordas e arames", match: /^(CORDA|ARAME)/, group: "materiais" },
  { description: "Eletrodos", match: /^ELETRODO/, group: "materiais" },
  { description: "Colas e silicones", match: /^(COLA|SILICONE|ADESIVO)/, group: "materiais" },
  { description: "Furadeiras e parafusadeiras", match: /^(FURADEIRA|PARAFUSADEIRA)/, group: "maquinas" },
  { description: "Esmerilhadeiras e lixadeiras", match: /^(ESMERILH|LIXADEIRA|POLITRIZ)/, group: "maquinas" },
  { description: "Marteletes", match: /MARTELETE/, group: "maquinas" },
  { description: "Compressores", match: /^COMPRESSOR/, group: "maquinas" },
  { description: "Máquinas de solda", match: /MAQ.? ?SOLDA/, group: "maquinas" },
  { description: "Geradores e motobombas", match: /^(GERADOR|MOTOBOMBA)/, group: "maquinas" },
  { description: "Tornos de bancada", match: /^TORNO/, group: "maquinas" },
  { description: "Macacos, talhas e guinchos", match: /^(MACACO|TALHA |GUINCHO|MOITAO)/, group: "maquinas" },
  { description: "Polias", match: /^POLIA/, group: "maquinas" },
  { description: "Pistolas de pintura", match: /^PISTOLA.*(PINT|ARPREX)/, group: "maquinas" },
  { description: "Conexões e engates de ar", match: /^(CNX|CONEXAO|ENGATE)/, group: "maquinas" },
  { description: "Pincéis e trinchas", match: /^(TRINCHA|PINCEL|ROLO)/, group: "maquinas" },
  { description: "Proteção individual (EPI)", match: /^(LUVA(?! DE ARR)|OCULOS|MASCARA|AVENTAL|CAPACETE|PROTETOR.*OUVIDO)/, group: "maquinas" },
  { description: "Graxeiros", match: /^GRAXEIRO/, group: "maquinas" },
  { description: "Parafusos e porcas de roda", match: /^(PRF\.? ?RODA|PARAFUSO.* RODA|PORCA.*RODA)/, group: "veiculos" },
  { description: "Parafusos de centro (molas)", match: /PARAFUSO CENTRO/, group: "veiculos" },
  { description: "Grampos de mola", match: /^GRAMPO.*P[/\\] ?(M|CARROC|F|D20)/, group: "veiculos" },
  { description: "Fixações para Fusca e Kombi", match: /^Z\W*FIX|KOMBI|SEDAN/, group: "veiculos" },
  { description: "Parafusos para arado e trator", match: /^P\w+.*(ARADO|TRATOR)/, group: "veiculos" },
  { description: "Recuperadores de rosca", match: /RECUPER/, group: "veiculos" },
];

export const CATALOG_SUGGESTIONS: CatalogSuggestion[] = [
  ...CATALOG_SHORTCUTS,
  ...EXTRA_SUGGESTIONS,
];

/** Mostradas quando não dá para entender o que foi digitado. */
export const POPULAR_SUGGESTIONS = [
  "Parafusos sextavados",
  "Porcas sextavadas",
  "Brocas de aço rápido",
  "Chaves combinadas",
  "Cabo de aço",
  "Discos de corte",
];

export function buildShortcutCatalogUrl(shortcut: CatalogShortcut): string {
  return buildCatalogUrl({ q: shortcut.description });
}

export type ResolvedDescriptionSearch = {
  terms: string;
  excludePattern?: RegExp;
  searchAnyOf?: string[];
  match?: RegExp;
};

function findDescriptionShortcut(query: string): CatalogShortcut | undefined {
  const lower = query.trim().toLowerCase();
  if (!lower) return undefined;

  const match = CATALOG_SHORTCUTS.find(
    (item) =>
      item.abbreviation.toLowerCase() === lower ||
      item.description.toLowerCase() === lower,
  );
  if (match) return match;

  if (lower === "cabo aco" || lower === "cabo de aco") {
    return CATALOG_SHORTCUTS.find((item) => item.abbreviation === "CABO DE ACO");
  }

  if (lower === "brocante" || lower === "pt broca") {
    return CATALOG_SHORTCUTS.find((item) => item.abbreviation === "PONTA BROCA");
  }

  if (lower === "allen" || lower === "parafuso allen" || lower === "parafusos allen") {
    return CATALOG_SHORTCUTS.find((item) => item.abbreviation === "PARAF ALLEN");
  }

  if (lower === "chave soquete allen" || lower === "chaves soquete allen") {
    return CATALOG_SHORTCUTS.find((item) => item.abbreviation === "SOQUETE ALLEN");
  }

  if (lower === "chave allen" || lower === "chaves allen") {
    return CATALOG_SHORTCUTS.find((item) => item.abbreviation === "CHAVE ALLEN");
  }

  return undefined;
}

export function resolveDescriptionSearch(query: string): ResolvedDescriptionSearch {
  const trimmed = query.trim();
  if (!trimmed) return { terms: trimmed };

  const extra = EXTRA_SUGGESTIONS.find(
    (item) => item.description.toLowerCase() === trimmed.toLowerCase(),
  );
  if (extra) return { terms: trimmed, match: extra.match };

  const shortcut = findDescriptionShortcut(trimmed);
  if (shortcut) {
    return {
      terms: shortcut.searchTerms,
      excludePattern: shortcut.excludePattern,
      searchAnyOf: shortcut.searchAnyOf,
    };
  }

  return { terms: trimmed };
}
