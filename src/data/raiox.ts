// Raio-X da Casa (Bônus 2, só Plano Completo). Teste privado, NÃO é diagnóstico.
// Escala: 0 = Não · 1 = Uma vez · 2 = Algumas vezes · 3 = Quase sempre. "Não se aplica" (null) tira a pergunta da conta.

export type AreaId = "casamento" | "filhos" | "dinheiro" | "olhar" | "oracao" | "tela";

export interface Area {
  id: AreaId;
  nome: string;
  encontro: number; // encontro sugerido (pode ser lido via ?via=raiox sem contar no progresso)
  nivelConversa: 1 | 2 | 3; // 1 Confessar · 2 Consertar · 3 Voltar
  textoPerto: string;
  textoMeio: string;
  textoLonge: string;
}

export const AREAS: Area[] = [
  {
    id: "casamento",
    nome: "Casamento",
    encontro: 33,
    nivelConversa: 2,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve alguns momentos de presença e outros nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
  {
    id: "filhos",
    nome: "Filhos",
    encontro: 11,
    nivelConversa: 3,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve alguns momentos de presença e outros nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
  {
    id: "dinheiro",
    nome: "Dinheiro",
    encontro: 41,
    nivelConversa: 2,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve alguns momentos de clareza e outros nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
  {
    id: "olhar",
    nome: "Olhar",
    encontro: 44,
    nivelConversa: 1,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve alguns momentos de cuidado e outros nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
  {
    id: "oracao",
    nome: "Oração",
    encontro: 6,
    nivelConversa: 1,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve alguns momentos de oração e outros nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
  {
    id: "tela",
    nome: "Tela à noite",
    encontro: 8,
    nivelConversa: 1,
    textoPerto: "Esta semana você ficou mais perto neste ponto. Vale manter.",
    textoMeio: "Houve noites com menos tela e outras nem tanto. Um passo pequeno já ajuda.",
    textoLonge:
      "Esta semana pode ter ficado mais distância neste ponto. Não é um veredito: é um convite para começar por aqui.",
  },
];

export interface Pergunta {
  id: number;
  area: AreaId;
  texto: string;
}

export const PERGUNTAS: Pergunta[] = [
  {
    id: 1,
    area: "casamento",
    texto: "Tive pelo menos uma conversa com calma com a minha esposa, sem tela por perto.",
  },
  { id: 2, area: "casamento", texto: "Perguntei como ela está de verdade e escutei até o fim." },
  {
    id: 3,
    area: "filhos",
    texto:
      "Dei atenção inteira a um filho (ou a uma criança da casa) por alguns minutos, sem o celular na mão.",
  },
  {
    id: 4,
    area: "filhos",
    texto: "Quando fui chamado em casa, vim na hora, em vez de dizer “já vou”.",
  },
  {
    id: 5,
    area: "dinheiro",
    texto: "Conversei com clareza sobre as contas da casa com quem divide isso comigo.",
  },
  {
    id: 6,
    area: "dinheiro",
    texto: "Sei dizer, sem enrolar, como estão as contas da minha casa neste mês.",
  },
  {
    id: 7,
    area: "olhar",
    texto: "Cuidei do que deixei ocupar o meu olhar e a minha cabeça nos momentos livres.",
  },
  {
    id: 8,
    area: "olhar",
    texto:
      "Quando percebi a minha atenção indo para onde não faz bem, voltei o olhar para a minha casa.",
  },
  {
    id: 9,
    area: "oracao",
    texto: "Orei pelo menos uma vez, em silêncio ou em voz alta, sem pressa.",
  },
  { id: 10, area: "oracao", texto: "Li uma cena de Jesus (um encontro ou a Bíblia) esta semana." },
  { id: 11, area: "tela", texto: "Larguei o celular antes de dormir em pelo menos uma noite." },
  {
    id: 12,
    area: "tela",
    texto: "Passei alguns minutos da noite com a minha casa, sem tela na mão.",
  },
];

export const ESCALA = [
  { valor: 0, rotulo: "Não" },
  { valor: 1, rotulo: "Uma vez" },
  { valor: 2, rotulo: "Algumas vezes" },
  { valor: 3, rotulo: "Quase sempre" },
] as const;

export const AVISO =
  "Este teste não é diagnóstico nem avaliação psicológica, médica ou pastoral. Serve só como um espelho simples para escolher por onde começar. As respostas ficam guardadas na sua conta, e só você as vê no app.";

/** respostas: id da pergunta -> 0..3, ou null (não se aplica). Devolve % por área (null se nada respondido). */
export function calcular(respostas: Record<number, number | null>) {
  return AREAS.map((a) => {
    const vals = PERGUNTAS.filter((p) => p.area === a.id)
      .map((p) => respostas[p.id])
      .filter((v): v is number => typeof v === "number");
    const pct = vals.length
      ? Math.round((vals.reduce((s, v) => s + v, 0) / (vals.length * 3)) * 100)
      : null;
    const faixa = pct === null ? null : pct >= 67 ? "perto" : pct >= 34 ? "meio" : "longe";
    return { area: a.id, pct, faixa } as const;
  });
}
