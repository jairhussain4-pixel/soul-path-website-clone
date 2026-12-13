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
  h1: string;
  subheadline: string;
  supportLine: string;
  bullets: [string, string, string, string, string];
}

const SHARED_BULLET_2 =
  "Cada encontro parte de uma cena real de Jesus: o pai que corre, a tempestade, o poço, o jardim";
const SHARED_BULLET_3 = "Três passos simples: abra a cena, fale e ore, feche a gaveta";
const SHARED_BULLET_4 = "Uma noite por semana, cerca de 7 minutos, sozinho ou a dois";

export const HERO_VARIANTS: Record<HeroVariant, HeroCopy> = {
  homem: {
    eyebrow: "52 ENCONTROS SEMANAIS COM JESUS",
    h1: "23h. A casa dorme. A tela não.",
    subheadline:
      "Uma cena de Jesus, uma oração e o celular na gaveta. 52 encontros prontos, uma noite por semana, sem precisar saber pregar.",
    supportLine:
      "Celular na Gaveta · 52 encontros prontos para voltar para casa de verdade, baseados em cenas da vida de Jesus.",
    bullets: [
      "52 encontros prontos, de uma página para a cena e uma página para a conversa, para ler no celular ou imprimir",
      SHARED_BULLET_2,
      SHARED_BULLET_3,
      SHARED_BULLET_4,
      "Você não precisa ser pastor, nem saber pregar, nem ter feito curso nenhum",
    ],
  },
  esposa: {
    eyebrow: "UM PRESENTE PARA O CASAL",
    h1: "Um presente para ele. Sem sermão.",
    subheadline:
      "52 encontros curtos com Jesus, no ritmo dele: uma cena, uma oração e o celular na gaveta. Você compra, ele abre quando quiser e, se ele topar, vocês fazem juntos.",
    supportLine: "Celular na Gaveta · 52 encontros prontos para voltar para casa de verdade.",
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
    h1: "Topa 7 minutos comigo hoje?",
    subheadline:
      "52 encontros semanais para largar a tela, ler uma cena de Jesus e orar juntos antes de dormir. Uma noite por semana, sem preparo.",
    supportLine: "Celular na Gaveta · 52 encontros prontos para voltar para casa de verdade.",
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
  {
    parte: "Abra a cena",
    acontece: "Um momento da vida de Jesus, recontado em linguagem simples",
    tempo: "3 min",
    isTotal: false,
  },
  {
    parte: "Uma pergunta",
    acontece: "Uma única pergunta para pensar (ou responder em voz alta)",
    tempo: "1 min",
    isTotal: false,
  },
  {
    parte: "Fale e ore",
    acontece: "Uma oração já escrita, para ler sozinho ou a dois",
    tempo: "1 min",
    isTotal: false,
  },
  {
    parte: "Uma frase para a semana",
    acontece: "Um pequeno passo para levar até o próximo encontro",
    tempo: "1 min",
    isTotal: false,
  },
  {
    parte: "Feche a gaveta",
    acontece: "O celular fica guardado até de manhã",
    tempo: "1 min",
    isTotal: false,
  },
  {
    parte: "Total",
    acontece: "",
    tempo: "cerca de 7 minutos",
    isTotal: true,
  },
] as const;

export const CICLOS_ENCONTROS = [
  {
    titulo: "Ciclo 1 — Voltar para Casa (1 a 13)",
    start: 1,
    defaultOpen: true,
    encontros: [
      ["O Pai que Corre ao Encontro", "(Lc 15:11-24)"],
      ["A Única Coisa Necessária", "(Lc 10:38-42)"],
      ["Um Lugar Deserto, Antes do Amanhecer", "(Mc 1:35-39)"],
      ["A Toalha e a Bacia", "(Jo 13:1-17)"],
      ["Fica Conosco, Já É Tarde", "(Lc 24:13-35)"],
      ["A Porta Fechada e o Pai que Vê", "(Mt 6:5-8)"],
      ["Zaqueu, Hoje Eu Fico na Sua Casa", "(Lc 19:1-10)"],
      ["Venham para um Lugar Sossegado", "(Mc 6:30-32)"],
      ["Deixar as Redes", "(Lc 5:1-11)"],
      ["Pedro Afunda ao Olhar para o Vento", "(Mt 14:22-33)"],
      ["Deixem as Crianças Chegar", "(Mc 10:13-16)"],
      ["O Solo do Coração", "(Lc 8:4-15)"],
      ["A Casa Sobre a Rocha", "(Mt 7:24-29)"],
    ],
  },
  {
    titulo: "Ciclo 2 — Orar e Confiar (14 a 26)",
    start: 14,
    defaultOpen: false,
    encontros: [
      ["Senhor, Ensina-nos a Orar", "(Lc 11:1-13)"],
      ["A Viúva que Não Desiste", "(Lc 18:1-8)"],
      ["Duas Orações no Templo", "(Lc 18:9-14)"],
      ["A Mulher que Tocou o Manto", "(Mc 5:25-34)"],
      ["Bartimeu Grita da Beira da Estrada", "(Mc 10:46-52)"],
      ["Quatro Amigos e um Telhado Aberto", "(Mc 2:1-12)"],
      ["Calma, Mar", "(Mc 4:35-41)"],
      ["Cinco Pães e Dois Peixes", "(Jo 6:1-13)"],
      ["Sem Ansiedade pelo Amanhã", "(Mt 6:25-34)"],
      ["O Jovem que Foi Embora Triste", "(Mc 10:17-27)"],
      ["O Bom Samaritano", "(Lc 10:25-37)"],
      ["Dez Curados, Um Volta para Agradecer", "(Lc 17:11-19)"],
      ["Jesus Chora diante do Túmulo", "(Jo 11:17-44)"],
    ],
  },
  {
    titulo: "Ciclo 3 — Casa e Casamento (27 a 39)",
    start: 27,
    defaultOpen: false,
    encontros: [
      ["O Vinho Acaba na Festa de Caná", "(Jo 2:1-11)"],
      ["A Mulher no Poço ao Meio-Dia", "(Jo 4:1-30)"],
      ["Ninguém Atira a Primeira Pedra", "(Jo 8:1-11)"],
      ["Recomeço à Beira do Lago", "(Jo 21:1-19)"],
      ["O Filho que Ficou do Lado de Fora", "(Lc 15:25-32)"],
      ["Setenta Vezes Sete", "(Mt 18:21-35)"],
      ["Reconciliar Antes de Oferecer", "(Mt 5:23-24)"],
      ["Quem É a Minha Família?", "(Mc 3:31-35)"],
      ["O Menino de Doze Anos no Templo", "(Lc 2:41-52)"],
      ["Uma Casa que Acolhe", "(Mc 1:29-31)"],
      ["Levi Abre a Mesa", "(Mc 2:13-17)"],
      ["Palavras que Saem do Coração", "(Mt 12:33-37)"],
      ["O Maior Entre Vocês Serve", "(Mc 10:35-45)"],
    ],
  },
  {
    titulo: "Ciclo 4 — Firmeza (40 a 52)",
    start: 40,
    defaultOpen: false,
    encontros: [
      ["O Servo que Vigia", "(Lc 12:35-40)"],
      ["O Que Fazer com o que Recebeu", "(Mt 25:14-30)"],
      ["Permanecer na Videira", "(Jo 15:1-11)"],
      ["Venham a Mim e Descansem", "(Mt 11:28-30)"],
      ["Quarenta Dias no Deserto", "(Mt 4:1-11)"],
      ["O Maior Mandamento", "(Mt 22:34-40)"],
      ["A Oferta da Viúva", "(Mc 12:41-44)"],
      ["A Última Ceia", "(Lc 22:14-20)"],
      ["Podem Vigiar Uma Hora?", "(Mt 26:36-46)"],
      ["O Ladrão e a Promessa", "(Lc 23:39-43)"],
      ["O Jardim Vazio", "(Jo 20:1-18)"],
      ["Tomé e as Marcas", "(Jo 20:24-29)"],
      ["Eu Estou com Vocês", "(Mt 28:16-20)"],
    ],
  },
] as const;

export const FAQ_ITENS = [
  [
    "1. Como e quando eu recebo o acesso?",
    `Logo depois da confirmação do pagamento, que no Pix é em segundos, você recebe um e-mail com o acesso à área de membros e aos PDFs. Se não aparecer em alguns minutos, olhe o spam ou a aba Promoções. Se mesmo assim não chegar, escreva para ${LEGAL_CONFIG.emailSuporte} e resolvemos.`,
  ],
  [
    "2. Preciso ser pastor ou saber pregar?",
    "Não. O material foi feito para o homem e a mulher comuns. Cada encontro já traz a cena, a pergunta e a oração escritas. Você só lê e conversa.",
  ],
  [
    "3. Quanto tempo leva cada encontro?",
    "Em torno de 7 minutos. É uma noite por semana, sem preparo. Se quiser conversar mais depois, o Guia mostra como esticar para 15 ou 20 minutos.",
  ],
  [
    "4. E se eu falhar uma semana?",
    "Segue na próxima. Aqui não existe atraso nem pilha de leitura: você abre o encontro da semana em que está e pronto. O Calendário das 52 Noites (Plano Completo) foi feito para recomeçar sem culpa.",
  ],
  [
    "5. Como a esposa entrega o acesso ao marido?",
    "O acesso chega no e-mail de quem comprou. Você pode encaminhar esse e-mail para ele com um recado curto, ou comprar já com o e-mail dele no checkout. Se quiser, imprima o Cartão-Convite (bônus do Plano Completo) e deixe na mesa de cabeceira. Ele abre quando quiser, no ritmo dele.",
  ],
  [
    "6. Posso fazer sozinho, a dois ou com os filhos?",
    "Pode. Cada encontro tem uma pergunta para quem está sozinho e outra para quem está acompanhado. O Guia da Gaveta explica como adaptar para o casal e para a família.",
  ],
  [
    "7. Qual a diferença entre os planos?",
    "O Plano Básico traz 26 encontros (6 meses) e o Guia da Gaveta. O Plano Completo traz os 52 encontros (1 ano), o Guia, as 20 Perguntas para Abrir a Conversa em Casa, o Cartão-Convite e o Calendário das 52 Noites.",
  ],
  [
    "8. É impresso ou digital? Qual tradução da Bíblia?",
    "É digital, em PDF e na área de membros. Você pode imprimir quantas cópias quiser para uso em casa. As cenas são recontadas em linguagem simples, com a referência bíblica no começo de cada encontro; você lê o texto na Bíblia que já tem em casa.",
  ],
] as const;
