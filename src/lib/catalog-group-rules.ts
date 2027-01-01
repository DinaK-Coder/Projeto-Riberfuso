import type { CatalogProduct } from "./catalog";
import type { DetailsByCode } from "./catalog-details";
import type { CatalogGroup } from "./catalog-groups";

/**
 * Só os scripts e os testes usam este arquivo; o site lê o resultado em catalog-grupos.json.
 * Subgrupos de cada linha, na ordem em que aparecem no site.
 * Cada item entra no primeiro subgrupo cuja regra combina com o nome claro (sem acento, minúsculo).
 * O que não combina com nenhuma regra vai para o último da lista, sem regra.
 * Depois de mudar algo aqui, rode "npm run catalog:data".
 */
type GroupRule = [id: string, label: string, rule?: RegExp];

export const GROUP_RULES: Record<string, GroupRule[]> = {
  parafusos: [
    // Do sextavado ao Fixer, a ordem é a do balcão, informada pela loja em 31/12/2026.
    ["sextavado-mm", "Sextavados em mm", /^parafuso sextavado\D* (?:[4-9]|\d\d)(?:[.,]\d+)? ?x/],
    ["sextavado-pol", "Sextavados em polegadas", /^parafuso sextavado/],
    ["allen-mm", "Allen em mm", /^parafuso allen\D* (?:[2-9]|\d\d)(?:[.,]\d+)? ?x/],
    ["allen-pol", "Allen em polegadas", /^parafuso allen/],
    ["frances", "Franceses", /^parafuso frances/],
    ["autobrocante", "Autobrocantes", /^parafuso (autobrocante|a perfurante|autoatarraxante .*pt broca)/],
    ["autoatarraxante", "Autoatarraxantes", /^parafuso (auto)?atarraxante/],
    ["fixer", "Fixer", /^parafuso .*\bfixer\b/],
    ["fenda-madeira", "Fenda para madeira", /^parafuso (fenda|fen|fe)[ -]madeira/],
    ["fenda-maquina", "Fenda para máquina", /^parafuso (fenda|fen|fe)\b/],
    ["casa", "Móveis, cama, vaso e telha", /^parafuso (cama|para moveis|vaso|(haste para )?telha)|vaso sanitario|parafusos com bucha/],
    ["barra-roscada", "Barras roscadas", /^barra roscada/],
    ["cravo-pino", "Cravo, pino e olhal", /^parafuso (cravo|pino|olhal)/],
    ["outros", "Outros parafusos"],
  ],
  "porcas-arruelas": [
    ["porca-sextavada", "Porcas sextavadas", /^porca sextavada/],
    ["porca-autotravante", "Porcas autotravantes", /^porca autotravante/],
    ["arruela-lisa", "Arruelas lisas", /^arruela lisa/],
    ["arruela-pressao", "Arruelas de pressão", /^arruela (de )?pressao/],
    ["porca-borboleta-calota", "Porcas borboleta e calota", /^porcas? (borboleta|calota)/],
    ["anel-elastico", "Anéis elásticos", /^anel elastico/],
    ["oring", "Anéis O'ring", /^anel o/],
    ["arruela-vedacao", "Arruelas de alumínio e cobre", /^arruela (de )?(aluminio|cobre)/],
    ["porca-roda", "Porcas de roda", /^porca (de |da )?roda/],
    ["porca-dupla-castelo", "Porcas duplas e castelo", /^porca (dupla|castelo)/],
    ["outras-arruelas", "Outras arruelas", /^arruela/],
    ["outros", "Outras porcas"],
  ],
  "ferramentas-manuais": [
    ["chave-combinada", "Chaves combinadas, fixas e estrela", /^chave (combinada|fixa|estrela)/],
    ["chave-soquete", "Soquetes", /^chave (soquete|vela soquete)/],
    ["chave-allen-torx", "Chaves Allen e Torx", /^chave (allen|torx)/],
    ["chave-fenda-phillips", "Chaves de fenda e Phillips", /^chave (de )?(fenda|phillips)/],
    ["alicate", "Alicates e torqueses", /^(alicate|torques)/],
    ["martelo", "Martelos e marretas", /^(martelo|marreta)/],
    ["chave-ajustavel", "Chaves inglesas e de grifo", /^chave (inglesa|grifo)/],
    ["chave-biela-roda", "Chaves biela, canhão e de roda", /^chave (biela|canhao|(de )?roda)/],
    ["corte", "Serras, serrotes e tesouras", /^(serra|serrote|tesoura|arco de serra|cortador)/],
    ["madeira", "Formões, plainas e limas", /^(formao|plaina|lima|grosa|verruma|ferro de pua)/],
    ["obra", "Pedreiro e jardim", /^(desempenadeira|espatula|colher|enxad|pa |cavadeira|chibanca|alavanca|picareta|foice|machad|cabo (de )?(para |p\/ )?(enxada|pa|cavadeira|martelo|marreta|picareta|machado|foice)|chave (de )?virar)/],
    ["caixa", "Caixas de ferramentas", /^(caixa|maleta)/],
    ["oficina", "Extratores, vazadores e pontas", /^(saca|vazador|ponta|extrator|puncao|talhadeira)/],
    ["outras-chaves", "Outras chaves", /^chave/],
    ["outros", "Outras ferramentas"],
  ],
  "ferramentas-eletricas": [
    ["furadeira", "Furadeiras e parafusadeiras", /^(furadeira(?!.*martelete)|parafusadeira)/],
    ["martelete", "Marteletes", /martelete/],
    ["esmerilhadeira", "Esmerilhadeiras", /^esmeril/],
    ["serra", "Serras", /^serra/],
    ["tupia-politriz", "Tupias e politrizes", /^(tupia|politriz)/],
    ["outros", "Baterias, carregadores e outros"],
  ],
  maquinas: [
    ["solda", "Máquinas de solda", /^maquina (de |para )?solda/],
    ["compressor", "Compressores", /^compressor/],
    ["motobomba", "Motobombas e lavadoras", /^(motobomba|lavadora)/],
    ["gerador-motor", "Motores, geradores e transformadores", /^(motor|gerador|transformador)/],
    ["macaco", "Macacos", /^macaco/],
    ["guincho-talha", "Guinchos e talhas", /^(guincho|talha|moitao)/],
    ["polia", "Polias", /^polia/],
    ["torno", "Tornos de bancada", /^torno/],
    ["corte-desbaste", "Policortes, retíficas e esmeris", /^(policorte|retific|moto esmeril)/],
    ["outros", "Outras máquinas"],
  ],
  "linha-trator": [
    ["lamina", "Parafusos de lâmina", /^parafuso (para |de |da )?lamina/],
    ["arado", "Parafusos de arado", /^parafuso (de |do )?arado/],
    ["trator", "Parafusos de trator", /^parafuso (para |de |do )?trator/],
    ["outros", "Recuperadores, porcas e outros"],
  ],
  serralheria: [
    ["dobradica", "Dobradiças", /^dobradica/],
    ["cadeado", "Cadeados e fechaduras", /^(cadeado|porta cadeado|fechadura)/],
    ["fecho", "Fechos, targetas e aldravas", /^(fecho|targeta|kit (aldrava|targeta))/],
    ["cabo-corrente", "Cabos de aço, correntes e cordas", /^(cabo de aco|corrente|corda)/],
    ["acessorio-cabo", "Clips, esticadores e manilhas", /^(clips|esticador|manilha|sapatilha)/],
    ["eletrodo", "Eletrodos", /^(porta )?eletrodo/],
    ["rodizio", "Rodízios e rodas", /^(rodizio|roda )/],
    ["roldana", "Roldanas e trilhos", /^(roldana|trilho)/],
    ["cantoneira", "Cantoneiras e suportes", /^(cantoneira|suporte)/],
    ["arame", "Arames", /^arame/],
    ["mola", "Molas", /^mola/],
    ["outros", "Outras ferragens"],
  ],
  abrasivos: [
    ["disco-corte", "Discos de corte e desbaste", /^disco (de )?(corte|desb)/],
    ["disco-diamantado", "Discos diamantados", /^disco diamant/],
    ["disco-lixa", "Discos de lixa e flap", /^disco (de )?(lixa|flap)/],
    ["lixa", "Lixas em folha", /^lixa (d|agua|ferro|madeira|massa)/],
    ["lixadeira", "Lixadeiras e lixas de cinta", /^(lixadeira|lixa (de )?cinta)/],
    ["escova", "Escovas de aço", /^escova/],
    ["rebolo", "Rebolos", /^rebolo/],
    ["ponta-montada", "Pontas montadas", /^ponta/],
    ["outros", "Outros discos e boinas"],
  ],
  acessorios: [
    ["broca-aco", "Brocas de aço rápido", /^broca (a\/r|aco rapido|multi)/],
    ["broca-widea", "Brocas de widea", /^broca (de )?widea/],
    ["broca-madeira", "Brocas para madeira", /^broca (chata|para (madeira|mourao)|ch\/fresa)/],
    ["serra-copo", "Serras copo", /^serra copo/],
    ["serra-circular", "Serras e lâminas", /^(serra|lamina)/],
    ["abracadeira", "Abraçadeiras", /^abracadeira/],
    ["macho", "Machos para rosca", /^(macho|vira macho)/],
    ["cossinete", "Cossinetes", /cossinete/],
    ["mandril", "Mandris, fresas e ponteiros", /^(mandril|fresa|ponteiro|talhadeira|adaptador|prolongador)/],
    ["outros", "Outros acessórios"],
  ],
  "equipamentos-profissionais": [
    ["trena", "Trenas e metros", /^(trena|metro )/],
    ["nivel", "Níveis e prumos", /^(nivel|prumo)/],
    ["esquadro", "Esquadros e réguas", /^(esquadro|regua)/],
    ["precisao", "Paquímetros e medidores", /^(paquimetro|medidor|micrometro|multimetro|calibre|termometro)/],
    ["protecao", "Máscaras, óculos e luvas", /^(mascara|oculos|luva|lente|protetor(?!\/capa| eletronico))/],
    ["escada", "Escadas", /^escada/],
    ["outros", "Outros equipamentos"],
  ],
  "pinos-rebites": [
    ["prego", "Pregos", /^(prego|kit prego|tachinha)/],
    ["bucha", "Buchas de fixação", /^bucha (fix|gesso)/],
    ["chumbador", "Chumbadores", /^chumbador/],
    ["rebite", "Rebites", /^rebite/],
    ["gancho", "Ganchos, pitões e escápulas", /^(gancho|pitao|escapula|kit (gancho|pitao|escapula))/],
    ["pino-elastico", "Pinos elásticos", /^pino elastico/],
    ["contrapino", "Contrapinos e travas", /^(contra-?pino|pino trava)/],
    ["prisioneiro", "Prisioneiros e buchas roscadas", /^(prisioneiro|bucha)/],
    ["grampo-veiculo", "Grampos para veículos", /^grampo para (mercedes|toyota|f-?\d|m b|d-?\d)/],
    ["grampo", "Outros grampos", /^grampo/],
    ["outros", "Outros pinos e fixadores"],
  ],
  "ar-pintura-lubrificacao": [
    ["pistola", "Pistolas de pintura", /^(pistola|kit)/],
    ["conexao", "Conexões de ar", /^(conexao|bujao|anilha)/],
    ["bico", "Bicos", /^bico/],
    ["mangueira", "Mangueiras e reguladores", /^(mangueira|mangote|regulador|manometro)/],
    ["graxeira", "Graxeiras e lubrificação", /^(graxeir|almotolia|bomba)/],
    ["trincha", "Trinchas, rolos e sprays", /^(trincha|rolo|spray)/],
    ["outros", "Gaxetas"],
  ],
  "colas-quimicos": [
    ["cola", "Colas e vedantes", /^(cola|vedante|refil|massa|catalisador)/],
    ["fita", "Fitas", /^fita/],
    ["oleo-graxa", "Óleos, graxas e vaselina", /^(oleo|graxa|grafitex|vaselina)/],
    ["solda", "Estanho e pasta para solda", /^(estanho|pasta)/],
    ["outros", "Solventes e outros químicos"],
  ],
  "linha-automotiva": [
    ["parafuso-roda", "Parafusos e porcas de roda", /^(parafuso|porca) (de |da )?roda/],
    ["parafuso-centro", "Parafusos de centro", /^parafuso (de )?centro/],
    ["grampo", "Grampos", /^grampo/],
    ["fix", "Fixadores", /^fix /],
    ["kit", "Kits", /^kit/],
    ["porca", "Outras porcas", /^porca/],
    ["outros", "Outras peças"],
  ],
  // Diversos não tem tipos que se repitam; abre a lista inteira.
  outros: [["outros", "Diversos"]],
};

const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Posição do subgrupo do item dentro da linha. */
export function groupIndex(line: string, name: string): number {
  const text = plain(name);
  const rules = GROUP_RULES[line];
  const found = rules.findIndex(([, , rule]) => rule?.test(text));
  return found === -1 ? rules.length - 1 : found;
}

/**
 * Allen em polegadas sem rosca no nome é rosca grossa (NC), informado pela loja em 01/01/2027.
 * Entra no filtro e no nome claro. Quem já traz NC, NF ou WW fica como está.
 */
export function withThreads(products: CatalogProduct[], details: DetailsByCode): DetailsByCode {
  const result = { ...details };
  for (const { c, g } of products) {
    const item = details[c];
    if (g !== "parafusos" || !item || item[3]) continue;
    const [name, material, brand] = item;
    if (GROUP_RULES.parafusos[groupIndex(g, name)][0] !== "allen-pol") continue;
    result[c] = [name.replace(/( - Inox)?$/, " NC$1"), material, brand, "NC"];
  }
  return result;
}

/** Coloca o subgrupo em cada item, pelo nome claro. */
export function withGroups(products: CatalogProduct[], details: DetailsByCode): CatalogProduct[] {
  return products.map((product) => {
    const index = groupIndex(product.g, details[product.c]?.[0] ?? product.n);
    const rules = GROUP_RULES[product.g];
    return { ...product, s: rules.length > 1 ? rules[index][0] : undefined };
  });
}

/** Subgrupos com a quantidade de itens. Linha com um só subgrupo fica de fora. */
export function countGroups(products: CatalogProduct[]): Record<string, CatalogGroup[]> {
  return Object.fromEntries(
    Object.entries(GROUP_RULES)
      .filter(([, rules]) => rules.length > 1)
      .map(([line, rules]) => [
        line,
        rules.map(([id, label]) => ({
          id,
          label,
          count: products.filter((product) => product.g === line && product.s === id).length,
        })),
      ]),
  );
}
