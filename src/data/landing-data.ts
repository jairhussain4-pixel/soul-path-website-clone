import { LEGAL_CONFIG } from "@/config/offer";

export type HeroVariant = "homem" | "esposa" | "dois";

export const HERO_VARIANT_STORAGE_KEY = "cng_hero_variant";

export function normalizeHeroVariant(raw: unknown): HeroVariant | null {
  if (raw === "homem" || raw === "esposa" || raw === "dois") {
    return raw;
  }
  return null;
}

export interface HeroCopy {
  eyebrow: string;
  h1Prefix: string;
  h1Highlight: string;
  bullets: [string, string, string, string, string];
}

const SHARED_BULLET_2 =
  "Cada encontro parte de uma cena real de Jesus: o pai que corre, a tempestade, o poço, o jardim";
const SHARED_BULLET_3 = "Use sozinho antes de dormir ou a dois, com a sua esposa, lado a lado";
const SHARED_BULLET_4 = "Funciona em 7, 15 ou 30 minutos, uma noite por semana";

export const HERO_VARIANTS: Record<HeroVariant, HeroCopy> = {
  homem: {
    eyebrow: "52 ENCONTROS COM JESUS · PARA HOMENS",
    h1Prefix:
      "52 Encontros Prontos para o Homem que Quer Voltar para Casa de Verdade, Baseados em",
    h1Highlight: "Cenas da Vida de Jesus",
    bullets: [
      "52 encontros completos, de uma cena e uma conversa, prontos para imprimir ou usar no celular",
      SHARED_BULLET_2,
      SHARED_BULLET_3,
      SHARED_BULLET_4,
      "Você não precisa saber pregar nem ter feito teologia",
    ],
  },
  esposa: {
    eyebrow: "UM PRESENTE PARA O CASAL",
    h1Prefix: "Um Presente para Ele: 52 Encontros com Jesus, Sem Sermão, Baseados em",
    h1Highlight: "Cenas da Vida de Jesus",
    bullets: [
      "Presente digital: o acesso chega no seu e-mail e você encaminha para ele em um minuto",
      SHARED_BULLET_2,
      SHARED_BULLET_3,
      SHARED_BULLET_4,
      "Sem sermão e sem cobrança: ele faz no ritmo dele, e vocês fazem juntos quando ele quiser",
    ],
  },
  dois: {
    eyebrow: "PARA FAZER A DOIS",
    h1Prefix: "52 Encontros Prontos para o Casal Largar a Tela e Orar Junto, Baseados em",
    h1Highlight: "Cenas da Vida de Jesus",
    bullets: [
      "52 encontros pensados para duas pessoas lado a lado, com uma pergunta para cada um",
      SHARED_BULLET_2,
      SHARED_BULLET_3,
      SHARED_BULLET_4,
      "Sem preparo: abra a página, leiam, orem, guardem os celulares",
    ],
  },
};

export const PARTES_ENCONTRO = [
  ["A Cena", "O que Jesus fez, de fato?", "2 min"],
  ["Versículo-chave", "Que frase eu levo para a semana?", "1 min"],
  ["A Pergunta", "Onde essa cena me atinge?", "2 min"],
  ["A Oração", "O que vou dizer a Deus sobre isso?", "1 min"],
  ["A Gaveta", "O celular fica guardado até de manhã", "1 min"],
] as const;

export interface CarouselImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const ENCONTRO_1_PAGINAS: CarouselImage[] = [
  {
    src: "/images/52-encontros-pagina-1.webp",
    alt: "Página 1 do Encontro 1, O Pai que Corre: Voltar para Casa de Verdade — Antes de começar e Abra a cena",
    width: 768,
    height: 1029,
  },
  {
    src: "/images/52-encontros-pagina-2.webp",
    alt: "Página 2 do Encontro 1: Três momentos da cena",
    width: 768,
    height: 1029,
  },
  {
    src: "/images/52-encontros-pagina-3.webp",
    alt: "Página 3 do Encontro 1: Fale e ore, com a pergunta, a oração escrita e o Método da Gaveta",
    width: 768,
    height: 1029,
  },
  {
    src: "/images/52-encontros-pagina-4.webp",
    alt: "Página 4 do Encontro 1: Feche a gaveta, desafio da semana e anotações",
    width: 768,
    height: 1029,
  },
];

export const DEMOS_FAIXA_2: CarouselImage[] = [
  {
    src: "/images/52-encontros-demo-1.webp",
    alt: "Encontro 3: Antes do Amanhecer: O Homem que Ora Primeiro, impresso, nas mãos de um homem",
    width: 480,
    height: 643,
  },
  {
    src: "/images/52-encontros-demo-4.webp",
    alt: "Página do Encontro 20: Calma no Meio do Caos",
    width: 480,
    height: 679,
  },
  {
    src: "/images/52-encontros-demo-2.webp",
    alt: "Encontro 30: Restauração Depois da Queda, impresso, nas mãos de um homem",
    width: 480,
    height: 643,
  },
  {
    src: "/images/52-encontros-demo-6.webp",
    alt: "Página do Encontro 5: Fica Conosco: Desacelerar ao Fim do Dia",
    width: 480,
    height: 679,
  },
];

export const DEMOS_FAIXA_3: CarouselImage[] = [
  {
    src: "/images/52-encontros-demo-7.webp",
    alt: "Encontro 43: O Descanso que Só Jesus Dá, impresso, nas mãos de um homem na sala",
    width: 768,
    height: 1029,
  },
  {
    src: "/images/52-encontros-demo-5.webp",
    alt: "Página do Encontro 28: A Sede que a Tela Não Mata",
    width: 480,
    height: 679,
  },
  {
    src: "/images/52-encontros-demo-8.webp",
    alt: "Página do Encontro 7: Zaqueu: Quando Jesus Entra em Sua Casa",
    width: 480,
    height: 678,
  },
  {
    src: "/images/52-encontros-demo-3.webp",
    alt: "Encontro 52: Nunca Mais Sozinho, impresso, nas mãos de um homem",
    width: 480,
    height: 643,
  },
];

export const GUIA_PAGINAS: CarouselImage[] = [
  {
    src: "/images/52-encontros-guia-1.webp",
    alt: "Primeira página do Guia da Gaveta: para quem é este guia e o que você tem nas mãos",
    width: 595,
    height: 841,
  },
  {
    src: "/images/52-encontros-guia-4.webp",
    alt: "Guia da Gaveta: A anatomia de cada encontro",
    width: 595,
    height: 841,
  },
  {
    src: "/images/52-encontros-guia-3.webp",
    alt: "Guia da Gaveta: Mapa das 52 semanas, com objeto e pergunta de abertura de cada encontro",
    width: 595,
    height: 841,
  },
  {
    src: "/images/52-encontros-guia-2.webp",
    alt: "Guia da Gaveta: O encontro-modelo, passo a passo",
    width: 595,
    height: 841,
  },
];

export const CICLOS_ENCONTROS = [
  {
    titulo: "Ciclo 1 — Voltar para Casa (1 a 13)",
    start: 1,
    defaultOpen: true,
    encontros: [
      ["O Pai que Corre: Voltar para Casa de Verdade", "(Lc 15:11-24)"],
      ["Uma Coisa Só: Presente com Quem Está ao Seu Lado", "(Lc 10:38-42)"],
      ["Antes do Amanhecer: O Homem que Ora Primeiro", "(Mc 1:35-39)"],
      ["A Toalha e a Bacia: Liderar a Casa Servindo", "(Jo 13:1-17)"],
      ["Fica Conosco: Desacelerar ao Fim do Dia", "(Lc 24:13-35)"],
      ["A Porta Fechada: Oração sem Plateia", "(Mt 6:5-8)"],
      ["Zaqueu: Quando Jesus Entra em Sua Casa", "(Lc 19:1-10)"],
      ["Um Lugar Sossegado: O Descanso que a Tela Não Dá", "(Mc 6:30-32)"],
      ["Deixar as Redes: O que Você Larga para Segui-Lo", "(Lc 5:1-11)"],
      ["Pedro e o Vento: Firmeza Quando a Cabeça Afunda", "(Mt 14:22-33)"],
      ["Deixem as Crianças: Tempo Inteiro para os Filhos", "(Mc 10:13-16)"],
      ["O Solo do Coração: Onde a Palavra Cria Raiz", "(Lc 8:4-15)"],
      ["A Casa Sobre a Rocha: Um Lar que Aguenta a Tempestade", "(Mt 7:24-29)"],
    ],
  },
  {
    titulo: "Ciclo 2 — Orar e Confiar (14 a 26)",
    start: 14,
    defaultOpen: false,
    encontros: [
      ["Oração que se Aprende em Casa", "(Lc 11:1-13)"],
      ["Oração que Não Desiste", "(Lc 18:1-8)"],
      ["Humildade que Abre o Céu", "(Lc 18:9-14)"],
      ["Coragem de se Aproximar", "(Mc 5:25-34)"],
      ["Clamor que Jesus Escuta", "(Mc 10:46-52)"],
      ["Irmãos que Carregam o Fardo", "(Mc 2:1-12)"],
      ["Calma no Meio do Caos", "(Mc 4:35-41)"],
      ["Entrega que Multiplica", "(Jo 6:1-13)"],
      ["Descanso sem Ansiedade", "(Mt 6:25-34)"],
      ["Desapego que Liberta", "(Mc 10:17-27)"],
      ["Presença com Quem Está Perto", "(Lc 10:25-37)"],
      ["O Coração Agradecido", "(Lc 17:11-19)"],
      ["Jesus Presente na Dor", "(Jo 11:17-44)"],
    ],
  },
  {
    titulo: "Ciclo 3 — Casa e Casamento (27 a 39)",
    start: 27,
    defaultOpen: false,
    encontros: [
      ["Quando Falta em Casa", "(Jo 2:1-11)"],
      ["A Sede que a Tela Não Mata", "(Jo 4:1-30)"],
      ["Misericórdia que Restaura", "(Jo 8:1-11)"],
      ["Restauração Depois da Queda", "(Jo 21:1-19)"],
      ["Perto de Casa, Longe do Pai", "(Lc 15:25-32)"],
      ["Perdoar Dentro de Casa", "(Mt 18:21-35)"],
      ["Reconciliar Primeiro", "(Mt 5:23-24)"],
      ["A Família de Deus", "(Mc 3:31-35)"],
      ["O Pai que Procura o Filho", "(Lc 2:41-52)"],
      ["Uma Casa que Acolhe", "(Mc 1:29-31)"],
      ["Mesa com Lugar para Todos", "(Mc 2:13-17)"],
      ["Palavras que Edificam a Casa", "(Mt 12:33-37)"],
      ["Liderar como Jesus Lidera", "(Mc 10:35-45)"],
    ],
  },
  {
    titulo: "Ciclo 4 — Firmeza (40 a 52)",
    start: 40,
    defaultOpen: false,
    encontros: [
      ["A Luz Acesa na Vigília", "(Lc 12:35-40)"],
      ["Multiplicar o que Deus Confiou", "(Mt 25:14-30)"],
      ["Raiz que Sustenta", "(Jo 15:1-11)"],
      ["O Descanso que Só Jesus Dá", "(Mt 11:28-30)"],
      ["Firmeza na Tentação", "(Mt 4:1-11)"],
      ["Amor que Começa em Casa", "(Mt 22:34-40)"],
      ["Dar o Melhor a Deus", "(Mc 12:41-44)"],
      ["A Mesa que Une", "(Lc 22:14-20)"],
      ["Acordado com Jesus", "(Mt 26:36-46)"],
      ["Nunca É Tarde para Voltar", "(Lc 23:39-43)"],
      ["A Manhã que Muda Tudo", "(Jo 20:1-18)"],
      ["Fé que Vence a Dúvida", "(Jo 20:24-29)"],
      ["Nunca Mais Sozinho", "(Mt 28:16-20)"],
    ],
  },
] as const;

export const FAQ_ITENS = [
  [
    "1. Como e quando eu recebo o acesso?",
    `Logo depois da confirmação do pagamento, que no Pix é em segundos, você recebe um e-mail com o acesso à área de membros e aos PDFs do 52 Encontros com Jesus para Homens. No Plano Completo, também recebe tudo pelo e-mail e dentro do app 52 Encontros, por onde chegam as atualizações. Se não aparecer em alguns minutos, olhe o spam ou a aba Promoções. Se mesmo assim não chegar, escreva para ${LEGAL_CONFIG.emailSuporte} e resolvemos.`,
  ],
  [
    "2. Preciso ser pastor ou saber pregar?",
    "Não. O material foi feito para o homem e a mulher comuns. Cada encontro já traz a cena, a pergunta e a oração escritas. Você só lê e conversa.",
  ],
  [
    "3. Quanto tempo leva cada encontro?",
    "Em torno de 7 minutos. É uma noite por semana, sem preparo. Se quiser conversar mais depois, o Guia da Gaveta mostra como esticar para 15 ou 30 minutos.",
  ],
  [
    "4. E se eu falhar uma semana?",
    "Segue na próxima. Aqui não existe atraso nem pilha de leitura: você abre o encontro da semana em que está no PDF ou dentro do app 52 Encontros e recomeça sem culpa.",
  ],
  [
    "5. Como a esposa entrega o acesso ao marido?",
    "O acesso chega no e-mail de quem comprou. Você pode encaminhar esse e-mail para ele com um recado curto, ou comprar já com o e-mail dele no checkout. Se quiser, imprima o Encontro 1 e deixe na mesa de cabeceira. Ele abre quando quiser, no ritmo dele.",
  ],
  [
    "6. Posso fazer sozinho, a dois ou com os filhos?",
    "Pode. Cada encontro tem uma pergunta para quem está sozinho e outra para quem está acompanhado. O Guia da Gaveta explica como adaptar o 52 Encontros com Jesus para o casal e para a família.",
  ],
  [
    "7. Qual a diferença entre os planos?",
    "O Plano Básico traz 26 encontros (6 meses) e o Guia da Gaveta. O Plano Completo traz os 52 Encontros com Jesus (1 ano), o Guia da Gaveta, as 30 Conversas que Todo Homem Adia em Casa, o Raio-X da Casa (teste privado) e os encontros no app 52 Encontros com atualizações no e-mail.",
  ],
  [
    "8. É impresso ou digital? Qual tradução da Bíblia?",
    "É digital, em PDF e na área de membros. Você pode imprimir quantas cópias quiser para uso em casa. As cenas são recontadas em linguagem simples, com a referência bíblica no começo de cada encontro; você lê o texto na Bíblia que já tem em casa.",
  ],
] as const;
