export type CategoryShowcaseSize = "hero" | "large" | "medium" | "compact";

export type Category = {
  id: string;
  index: string;
  name: string;
  description: string;
  spec: string;
  /** Approximate count from commercial catalog export */
  productCount: number;
  examples: string[];
  showcaseSize: CategoryShowcaseSize;
  /** Optional default search when opening the catalog for this line */
  catalogQuery?: string;
};

export const categories: Category[] = [
  {
    id: "parafusos",
    index: "01",
    name: "Parafusos",
    description:
      "Sextavados, francês, auto atarraxantes, brocantes e linha métrica. A base da fixação.",
    spec: "M3–M24 · ABNT · métrico / imperial",
    productCount: 2524,
    examples: [
      "Parafuso sextavado",
      "Auto atarraxante",
      "Linha inox",
    ],
    showcaseSize: "hero",
    catalogQuery: "PARAF SEXT",
  },
  {
    id: "porcas-arruelas",
    index: "02",
    name: "Porcas e arruelas",
    description:
      "Travamento, encosto e distribuição de carga. O conjunto que segura o trabalho.",
    spec: "Sextavada · autotravante · lisa / pressão",
    productCount: 735,
    examples: ["Porca sextavada", "Arruela", "Anel elástico"],
    showcaseSize: "medium",
    catalogQuery: "PORCA",
  },
  {
    id: "ferramentas-manuais",
    index: "03",
    name: "Ferramentas manuais",
    description:
      "Chaves, alicates, allen, torx e combinadas. Precisão no aperto, no corte e no ajuste.",
    spec: "Profissional · hobby · oficina",
    productCount: 1119,
    examples: ["Alicate", "Chave combinada", "Soquete"],
    showcaseSize: "medium",
    catalogQuery: "CHAVE COMB",
  },
  {
    id: "ferramentas-eletricas",
    index: "04",
    name: "Ferramentas elétricas",
    description:
      "Furadeiras, parafusadeiras, marteletes e serras. Potência para quem não pode parar.",
    spec: "Bosch Professional",
    productCount: 78,
    examples: ["Furadeira", "Parafusadeira", "Esmerilhadeira"],
    showcaseSize: "compact",
    catalogQuery: "FURADEIRA",
  },
  {
    id: "maquinas",
    index: "05",
    name: "Máquinas",
    description:
      "Serras, compressores e equipamentos de oficina. Estrutura para produção e manutenção.",
    spec: "Oficina · indústria · serviço pesado",
    productCount: 193,
    examples: ["Compressor", "Prensa", "Equipamento de oficina"],
    showcaseSize: "compact",
  },
  {
    id: "linha-trator",
    index: "06",
    name: "Linha trator",
    description:
      "Arado, lâmina, porcas e recuperadores. Fixação para o campo e a manutenção agrícola.",
    spec: "Arado · lâmina · recuperador",
    productCount: 56,
    examples: ["Parafuso arado", "Recuperador", "Linha agrícola"],
    showcaseSize: "compact",
  },
  {
    id: "serralheria",
    index: "07",
    name: "Ferragens e serralheria",
    description:
      "Dobradiças, grampos, barras e cabos de aço. Material para quem corta, solda e monta.",
    spec: "Ferragens · barras · cabos de aço",
    productCount: 356,
    examples: ["Dobradiça", "Cabo de aço", "Grampo"],
    showcaseSize: "large",
    catalogQuery: "CABO DE ACO",
  },
  {
    id: "abrasivos",
    index: "08",
    name: "Abrasivos",
    description:
      "Discos de corte, desbaste e acabamento. O consumo certo para cada material.",
    spec: "Corte · desbaste · acabamento",
    productCount: 232,
    examples: ["Disco de corte", "Disco flap", "Lixa"],
    showcaseSize: "compact",
    catalogQuery: "DISCO",
  },
  {
    id: "acessorios",
    index: "09",
    name: "Acessórios",
    description:
      "Bits, soquetes, extensões e consumo de bancada. O que completa a ferramenta.",
    spec: "Encaixe · bits · soquetes",
    productCount: 520,
    examples: ["Abraçadeira", "Broca", "Adaptador"],
    showcaseSize: "medium",
    catalogQuery: "BROCA",
  },
  {
    id: "equipamentos-profissionais",
    index: "10",
    name: "Medição e proteção",
    description:
      "Linha para medição, proteção e trabalho contínuo. O que a obra e a indústria pedem.",
    spec: "Medição · proteção · serviço",
    productCount: 114,
    examples: ["Esquadro", "Trena", "EPI"],
    showcaseSize: "compact",
  },
  {
    id: "pinos-rebites",
    index: "11",
    name: "Pregos, rebites e buchas",
    description: "Pinos, prisioneiros, chumbadores e buchas para fixar em metal, madeira e alvenaria.",
    spec: "Pinos · rebites · chumbadores",
    productCount: 645,
    examples: ["Rebite pop","Prego","Chumbador"],
    showcaseSize: "compact",
  },
  {
    id: "ar-pintura-lubrificacao",
    index: "12",
    name: "Ar, pintura e lubrificação",
    description: "Conexões, engates, pistolas de pintura, bicos e graxeiros.",
    spec: "Conexões · pistolas · graxeiros",
    productCount: 186,
    examples: ["Engate rápido","Pistola de pintura","Graxeiro"],
    showcaseSize: "compact",
  },
  {
    id: "colas-quimicos",
    index: "13",
    name: "Colas e químicos",
    description: "Colas, silicones, fitas, graxas e produtos de manutenção.",
    spec: "Vedação · colagem · lubrificação",
    productCount: 87,
    examples: ["Silicone","Fita isolante","Cola"],
    showcaseSize: "compact",
  },
  {
    id: "linha-automotiva",
    index: "14",
    name: "Linha automotiva",
    description: "Parafusos de roda e de centro, grampos de mola e fixações para Fusca, Kombi e caminhões.",
    spec: "Roda · molas · carroceria",
    productCount: 282,
    examples: ["Parafuso de roda", "Grampo de mola", "Parafuso de centro"],
    showcaseSize: "compact",
  },
  {
    id: "outros",
    index: "15",
    name: "Diversos",
    description: "Elétrica, acessórios avulsos e outros itens da loja.",
    spec: "Elétrica · avulsos",
    productCount: 99,
    examples: ["Tomada", "Rolamento", "Lona"],
    showcaseSize: "compact",
  },
];

/** Total de itens do cadastro, arredondado para baixo. Conferido em teste. */
export const CATALOG_ITEMS_ROUNDED = 7200;
