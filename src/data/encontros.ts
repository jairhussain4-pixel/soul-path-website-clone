// FONTE ÚNICA do conteúdo dos 52 encontros do app "A Gaveta".
// Preencha aqui os encontros que ainda estão "pendente". NÃO cole texto de ARC/NVI nem de outra tradução:
// as cenas são recontadas em palavras próprias, com a referência bíblica ao lado.
// status: "completo" = cena + pergunta + oração; "parcial" = só a cena e a frase; "pendente" = só título e referência.

export type StatusConteudo = "completo" | "parcial" | "pendente";

export interface Encontro {
  numero: number; // 1..52
  ciclo: 1 | 2 | 3 | 4;
  titulo: string;
  subtitulo?: string;
  ref: string; // ex.: "Lc 15:11-24"
  status: StatusConteudo;
  antes?: string;
  cena?: string[]; // parágrafos
  frase?: { texto: string; ref: string };
  perguntaSozinho?: string;
  perguntaADois?: string;
  oracao?: string[]; // linhas
  gaveta?: string;
  desafio?: string;
  objeto?: string; // "Na mesa" (Mapa das 52 semanas)
  perguntaAbertura?: string;
}

export const CICLOS = [
  { numero: 1, nome: "Voltar para Casa", de: 1, ate: 13 },
  { numero: 2, nome: "Orar e Confiar", de: 14, ate: 26 },
  { numero: 3, nome: "Casa e Casamento", de: 27, ate: 39 },
  { numero: 4, nome: "Firmeza", de: 40, ate: 52 },
] as const;

export const LIMITE_POR_PLANO = { basico: 26, completo: 52 } as const;

export const ENCONTROS: Encontro[] = [
  {
    numero: 1,
    ciclo: 1,
    titulo: "O Pai que Corre",
    subtitulo: "Voltar para Casa de Verdade",
    ref: "Lc 15:11-24",
    status: "completo",
    antes:
      "Sente-se onde costuma terminar o dia. Se estiver sozinho, ótimo. Se estiver acompanhado, escolha quem lê a cena em voz alta. Passo 0, o único obrigatório: abra uma gaveta e deixe o celular lá dentro, com o som desligado.",
    cena: [
      "Jesus contava histórias para quem queria entender como Deus é. Esta é uma delas.",
      "Um pai tinha dois filhos. O mais novo chegou um dia e disse: “Pai, eu quero a minha parte agora.” Era um pedido duro, quase como dizer “para mim, você já não importa tanto.” Mesmo assim, o pai não discutiu. Dividiu o que tinha, e o filho partiu.",
      "Longe de casa, o jovem gastou tudo. Gastou com festas, com gente que só estava ali enquanto havia dinheiro, com escolhas que ele mesmo, depois, preferiria esquecer. Quando o dinheiro acabou, veio uma fome forte na região, e ele acabou cuidando de porcos para ter o que comer. Para um jovem judeu, era o fundo do poço.",
      "Foi ali, no chão, que ele “caiu em si”. Pensou: “Na casa do meu pai, até os empregados têm pão de sobra, e eu aqui sem nada. Vou voltar. Vou dizer: pai, errei. Já não mereço ser chamado de filho. Me aceite como um dos seus empregados.”",
      "Ele levantou e pegou a estrada de volta, ensaiando o discurso no caminho.",
      "Agora vem a parte que Jesus quis que ninguém esquecesse. Quando o filho ainda estava longe, o pai o viu. Ele estava olhando para a estrada. Teve compaixão, saiu correndo, abraçou e beijou o filho. O rapaz começou o discurso, mas o pai nem esperou o final. Mandou trazer a melhor roupa, um anel, sandálias, e preparar uma festa. E explicou: “Este meu filho estava perdido e foi achado; estava como morto e voltou a viver.”",
    ],
    frase: { texto: "Quando ele ainda estava longe, o pai o viu e correu.", ref: "Lucas 15:20" },
    perguntaSozinho:
      "Em que parte da minha casa e da minha noite eu estive perto de todo mundo e, mesmo assim, longe?",
    perguntaADois:
      "O que você gostaria que a nossa noite tivesse mais, e o que eu posso fazer esta semana para isso?",
    oracao: [
      "Pai, obrigado porque o Senhor não cruza os braços esperando eu me explicar. Obrigado por me ver ainda de longe e vir ao meu encontro.",
      "Hoje eu quero voltar para casa de verdade: para a minha casa, para as pessoas que estão perto de mim e para o Senhor.",
      "Me ajuda a ficar presente nesta noite. Me ensina a escutar e a falar com carinho.",
      "Se eu me distraí, me perdoa. Se eu errei, me levanta.",
      "Eu deixo o celular na gaveta e o meu coração aberto. Amém.",
    ],
    gaveta:
      "Feche a gaveta com calma, como quem fecha a porta de casa à noite. Se precisar de despertador, use um comum ou deixe o celular fora do quarto, com o alarme ligado. Se hoje não deu para ficar sem ele a noite toda, tudo bem: fique ao menos até o fim deste encontro. O próximo encontro é uma nova chance, sem dívida nenhuma.",
    desafio:
      "Antes de dormir em um dia desta semana, diga a alguém da sua casa (ou escreva num papel): “Eu quero voltar para casa de verdade.”",
    objeto: "Uma chave de casa",
    perguntaAbertura: "Onde a gente se sente em casa de verdade?",
  },
  {
    numero: 2,
    ciclo: 1,
    titulo: "Uma Coisa Só",
    subtitulo: "Presente com Quem Está ao Seu Lado",
    ref: "Lc 10:38-42",
    status: "pendente",
    objeto: "Uma cadeira vazia",
    perguntaAbertura: "O que mais tirou a nossa atenção esta semana?",
  },
  {
    numero: 3,
    ciclo: 1,
    titulo: "Antes do Amanhecer",
    subtitulo: "O Homem que Ora Primeiro",
    ref: "Mc 1:35-39",
    status: "parcial",
    cena: [
      "A noite anterior tinha sido cheia: a cidade inteira na porta da casa, gente pedindo ajuda até tarde. Mesmo assim, de madrugada, ainda escuro, Jesus se levantou e saiu. Foi para um lugar deserto e ali ficou orando.",
      "Os discípulos o procuraram e disseram: “Todos estão procurando o Senhor.” Ele já sabia para onde ir. O silêncio com o Pai vinha antes de tudo.",
    ],
    frase: { texto: "De madrugada, ainda escuro, ele saiu para orar.", ref: "Marcos 1:35" },
    objeto: "Um despertador comum",
    perguntaAbertura: "Qual é a hora mais calma do seu dia?",
  },
  {
    numero: 4,
    ciclo: 1,
    titulo: "A Toalha e a Bacia",
    subtitulo: "Liderar a Casa Servindo",
    ref: "Jo 13:1-17",
    status: "pendente",
    objeto: "Uma toalha dobrada",
    perguntaAbertura: "Quem cuidou de você esta semana?",
  },
  {
    numero: 5,
    ciclo: 1,
    titulo: "Fica Conosco",
    subtitulo: "Desacelerar ao Fim do Dia",
    ref: "Lc 24:13-35",
    status: "parcial",
    cena: [
      "Dois amigos voltavam para casa, tristes, conversando sobre tudo o que tinha dado errado. Um homem começou a caminhar com eles e perguntou por que estavam assim. Eles não perceberam que era Jesus.",
      "Quando chegaram, insistiram: “Fica conosco, já é tarde.” Na mesa, ele pegou o pão, agradeceu e partiu. Naquele gesto simples, eles o reconheceram. Depois disseram: “O nosso coração não ardia enquanto ele falava pelo caminho?”",
    ],
    frase: { texto: "Fica conosco, porque já é tarde e o dia está acabando.", ref: "Lucas 24:29" },
    objeto: "Um pão",
    perguntaAbertura: "O que faz uma noite valer a pena?",
  },
  {
    numero: 6,
    ciclo: 1,
    titulo: "A Porta Fechada",
    subtitulo: "Oração sem Plateia",
    ref: "Mt 6:5-8",
    status: "pendente",
    objeto: "Uma porta fechada",
    perguntaAbertura: "Onde você consegue orar sem pressa?",
  },
  {
    numero: 7,
    ciclo: 1,
    titulo: "Zaqueu",
    subtitulo: "Quando Jesus Entra em Sua Casa",
    ref: "Lc 19:1-10",
    status: "parcial",
    cena: [
      "Zaqueu era rico e mal falado na cidade. Queria ver Jesus, mas era baixo, e a multidão não deixava. Então correu na frente e subiu numa árvore à beira do caminho.",
      "Quando Jesus passou, parou, olhou para cima e chamou pelo nome: “Zaqueu, desce depressa. Hoje eu preciso ficar na sua casa.” Ele desceu e recebeu Jesus com alegria. Naquela casa, a vida de Zaqueu começou a mudar.",
    ],
    frase: { texto: "Hoje eu preciso ficar na sua casa.", ref: "Lucas 19:5" },
    objeto: "Um galho ou uma folha",
    perguntaAbertura: "Quem você gostaria de receber em casa?",
  },
  {
    numero: 8,
    ciclo: 1,
    titulo: "Um Lugar Sossegado",
    subtitulo: "O Descanso que a Tela Não Dá",
    ref: "Mc 6:30-32",
    status: "pendente",
    objeto: "Uma vela apagada",
    perguntaAbertura: "Do que você precisa descansar?",
  },
  {
    numero: 9,
    ciclo: 1,
    titulo: "Deixar as Redes",
    subtitulo: "O que Você Larga para Segui-Lo",
    ref: "Lc 5:1-11",
    status: "pendente",
    objeto: "Um pedaço de corda",
    perguntaAbertura: "O que é difícil de largar à noite?",
  },
  {
    numero: 10,
    ciclo: 1,
    titulo: "Pedro e o Vento",
    subtitulo: "Firmeza Quando a Cabeça Afunda",
    ref: "Mt 14:22-33",
    status: "pendente",
    objeto: "Um copo com água",
    perguntaAbertura: "O que mais tira a sua paz hoje?",
  },
  {
    numero: 11,
    ciclo: 1,
    titulo: "Deixem as Crianças",
    subtitulo: "Tempo Inteiro para os Filhos",
    ref: "Mc 10:13-16",
    status: "pendente",
    objeto: "Um brinquedo ou um desenho",
    perguntaAbertura: "Qual lembrança de infância faz você sorrir?",
  },
  {
    numero: 12,
    ciclo: 1,
    titulo: "O Solo do Coração",
    subtitulo: "Onde a Palavra Cria Raiz",
    ref: "Lc 8:4-15",
    status: "pendente",
    objeto: "Um punhado de terra ou sementes",
    perguntaAbertura: "O que tem crescido em você?",
  },
  {
    numero: 13,
    ciclo: 1,
    titulo: "A Casa Sobre a Rocha",
    subtitulo: "Um Lar que Aguenta a Tempestade",
    ref: "Mt 7:24-29",
    status: "pendente",
    objeto: "Uma pedra",
    perguntaAbertura: "O que dá firmeza à nossa casa?",
  },
  {
    numero: 14,
    ciclo: 2,
    titulo: "Oração que se Aprende em Casa",
    ref: "Lc 11:1-13",
    status: "pendente",
  },
  { numero: 15, ciclo: 2, titulo: "Oração que Não Desiste", ref: "Lc 18:1-8", status: "pendente" },
  {
    numero: 16,
    ciclo: 2,
    titulo: "Humildade que Abre o Céu",
    ref: "Lc 18:9-14",
    status: "pendente",
  },
  {
    numero: 17,
    ciclo: 2,
    titulo: "Coragem de se Aproximar",
    ref: "Mc 5:25-34",
    status: "pendente",
  },
  {
    numero: 18,
    ciclo: 2,
    titulo: "Clamor que Jesus Escuta",
    ref: "Mc 10:46-52",
    status: "pendente",
  },
  {
    numero: 19,
    ciclo: 2,
    titulo: "Irmãos que Carregam o Fardo",
    ref: "Mc 2:1-12",
    status: "pendente",
  },
  {
    numero: 20,
    ciclo: 2,
    titulo: "Calma no Meio do Caos",
    ref: "Mc 4:35-41",
    status: "parcial",
    cena: [
      "O dia tinha sido longo. Jesus pediu para atravessar o lago e, cansado, dormiu na parte de trás do barco. No meio da travessia, o vento virou e as ondas começaram a encher o barco de água.",
      "Os discípulos, pescadores experientes, ficaram com medo. Acordaram Jesus: “Mestre, o Senhor não se importa que a gente morra?” Ele levantou, falou com o vento e com o mar, e tudo ficou calmo. Depois perguntou: “Por que vocês estão com tanto medo?”",
    ],
    frase: { texto: "Ele levantou, falou com o vento, e tudo ficou calmo.", ref: "Marcos 4:39" },
  },
  { numero: 21, ciclo: 2, titulo: "Entrega que Multiplica", ref: "Jo 6:1-13", status: "pendente" },
  { numero: 22, ciclo: 2, titulo: "Descanso sem Ansiedade", ref: "Mt 6:25-34", status: "pendente" },
  { numero: 23, ciclo: 2, titulo: "Desapego que Liberta", ref: "Mc 10:17-27", status: "pendente" },
  {
    numero: 24,
    ciclo: 2,
    titulo: "Presença com Quem Está Perto",
    ref: "Lc 10:25-37",
    status: "pendente",
  },
  { numero: 25, ciclo: 2, titulo: "O Coração Agradecido", ref: "Lc 17:11-19", status: "pendente" },
  { numero: 26, ciclo: 2, titulo: "Jesus Presente na Dor", ref: "Jo 11:17-44", status: "pendente" },
  { numero: 27, ciclo: 3, titulo: "Quando Falta em Casa", ref: "Jo 2:1-11", status: "pendente" },
  {
    numero: 28,
    ciclo: 3,
    titulo: "A Sede que a Tela Não Mata",
    ref: "Jo 4:1-30",
    status: "parcial",
    cena: [
      "Era meio-dia, a hora mais quente. Jesus, cansado da viagem, sentou-se ao lado de um poço. Chegou uma mulher para tirar água, sozinha, numa hora em que ninguém ia ao poço.",
      "Jesus puxou conversa e pediu água. Ela estranhou: um judeu falando com uma samaritana? A conversa foi longe. Jesus conhecia a história dela e, mesmo assim, não a afastou. Ela largou o jarro e correu para a cidade contando o que tinha ouvido.",
    ],
    frase: { texto: "Quem beber da água que eu dou nunca mais terá sede.", ref: "João 4:14" },
  },
  {
    numero: 29,
    ciclo: 3,
    titulo: "Misericórdia que Restaura",
    ref: "Jo 8:1-11",
    status: "pendente",
  },
  {
    numero: 30,
    ciclo: 3,
    titulo: "Restauração Depois da Queda",
    ref: "Jo 21:1-19",
    status: "parcial",
    cena: [
      "Pedro tinha negado Jesus três vezes. Depois de tudo, voltou para o que sabia fazer: pescar. A noite inteira no lago, e nenhum peixe.",
      "De manhã, alguém na praia chamou. Era Jesus, com uma fogueira acesa, peixe e pão. Ele não começou cobrando nada. Serviu o café da manhã. Depois perguntou três vezes a Pedro: “Você me ama?” Três perguntas para um recomeço inteiro.",
    ],
    frase: { texto: "Venham comer.", ref: "João 21:12" },
  },
  {
    numero: 31,
    ciclo: 3,
    titulo: "Perto de Casa, Longe do Pai",
    ref: "Lc 15:25-32",
    status: "pendente",
  },
  {
    numero: 32,
    ciclo: 3,
    titulo: "Perdoar Dentro de Casa",
    ref: "Mt 18:21-35",
    status: "pendente",
  },
  { numero: 33, ciclo: 3, titulo: "Reconciliar Primeiro", ref: "Mt 5:23-24", status: "pendente" },
  { numero: 34, ciclo: 3, titulo: "A Família de Deus", ref: "Mc 3:31-35", status: "pendente" },
  {
    numero: 35,
    ciclo: 3,
    titulo: "O Pai que Procura o Filho",
    ref: "Lc 2:41-52",
    status: "pendente",
  },
  { numero: 36, ciclo: 3, titulo: "Uma Casa que Acolhe", ref: "Mc 1:29-31", status: "pendente" },
  {
    numero: 37,
    ciclo: 3,
    titulo: "Mesa com Lugar para Todos",
    ref: "Mc 2:13-17",
    status: "pendente",
  },
  {
    numero: 38,
    ciclo: 3,
    titulo: "Palavras que Edificam a Casa",
    ref: "Mt 12:33-37",
    status: "pendente",
  },
  {
    numero: 39,
    ciclo: 3,
    titulo: "Liderar como Jesus Lidera",
    ref: "Mc 10:35-45",
    status: "pendente",
  },
  {
    numero: 40,
    ciclo: 4,
    titulo: "A Luz Acesa na Vigília",
    ref: "Lc 12:35-40",
    status: "pendente",
  },
  {
    numero: 41,
    ciclo: 4,
    titulo: "Multiplicar o que Deus Confiou",
    ref: "Mt 25:14-30",
    status: "pendente",
  },
  { numero: 42, ciclo: 4, titulo: "Raiz que Sustenta", ref: "Jo 15:1-11", status: "pendente" },
  {
    numero: 43,
    ciclo: 4,
    titulo: "O Descanso que Só Jesus Dá",
    ref: "Mt 11:28-30",
    status: "parcial",
    cena: [
      "Jesus olhou para as pessoas à sua volta: gente que trabalhava pesado, carregava muito e voltava para casa sem forças. E fez um convite simples, sem exigir nada antes.",
      "Ele não prometeu uma vida sem peso. Prometeu caminhar junto e ensinar um jeito mais leve de carregar. “Aprendam de mim, que sou manso e humilde de coração.”",
    ],
    frase: {
      texto: "Venham a mim, todos os que estão cansados, e eu darei descanso.",
      ref: "Mateus 11:28",
    },
  },
  { numero: 44, ciclo: 4, titulo: "Firmeza na Tentação", ref: "Mt 4:1-11", status: "pendente" },
  {
    numero: 45,
    ciclo: 4,
    titulo: "Amor que Começa em Casa",
    ref: "Mt 22:34-40",
    status: "pendente",
  },
  { numero: 46, ciclo: 4, titulo: "Dar o Melhor a Deus", ref: "Mc 12:41-44", status: "pendente" },
  { numero: 47, ciclo: 4, titulo: "A Mesa que Une", ref: "Lc 22:14-20", status: "pendente" },
  { numero: 48, ciclo: 4, titulo: "Acordado com Jesus", ref: "Mt 26:36-46", status: "pendente" },
  {
    numero: 49,
    ciclo: 4,
    titulo: "Nunca É Tarde para Voltar",
    ref: "Lc 23:39-43",
    status: "pendente",
  },
  { numero: 50, ciclo: 4, titulo: "A Manhã que Muda Tudo", ref: "Jo 20:1-18", status: "pendente" },
  { numero: 51, ciclo: 4, titulo: "Fé que Vence a Dúvida", ref: "Jo 20:24-29", status: "pendente" },
  {
    numero: 52,
    ciclo: 4,
    titulo: "Nunca Mais Sozinho",
    ref: "Mt 28:16-20",
    status: "parcial",
    cena: [
      "Os onze foram para o monte que Jesus tinha indicado na Galileia. Alguns adoraram, outros ainda tinham dúvidas. Jesus se aproximou mesmo assim e falou com todos.",
      "Ele deu uma missão e, no fim, deixou uma promessa para o caminho inteiro: não estariam sozinhos em nenhum dia. É o último encontro do ano, e termina com essa companhia.",
    ],
    frase: { texto: "Eu estou com vocês todos os dias.", ref: "Mateus 28:20" },
  },
];

export const encontroPorNumero = (n: number): Encontro | undefined =>
  ENCONTROS.find((e) => e.numero === n);
