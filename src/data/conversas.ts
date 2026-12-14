// 30 Conversas que Todo Homem Adia em Casa (Bônus 1, só Plano Completo).
// 3 níveis x 10 conversas, todas completas.
// Linguagem do app: sem termos explícitos; as conversas falam de "o que está escondido", "esposa" e "filhos".

export interface Conversa {
  numero: number; // 1..30
  nivel: 1 | 2 | 3;
  titulo: string;
  status: "completo" | "pendente";
  frase?: string; // "Leia em voz alta"
  perguntas?: string[];
  evitar?: string[];
}

export const NIVEIS = [
  { nivel: 1, nome: "Confessar", descricao: "O que está escondido" },
  { nivel: 2, nome: "Consertar", descricao: "A conversa com a esposa e o dinheiro" },
  { nivel: 3, nome: "Voltar", descricao: "A conversa com os filhos e a casa" },
] as const;

export const CONVERSAS: Conversa[] = [
  {
    numero: 1,
    nivel: 1,
    titulo: "O que está escondido",
    status: "completo",
    frase:
      "“Senhor, há coisas que eu escondi até de mim mesmo. Hoje eu não quero mais me esconder. Fica aqui comigo enquanto eu falo.”",
    perguntas: [
      "O que eu tenho evitado dizer em casa?",
      "O que eu faço no celular que não faria diante dela?",
    ],
    evitar: ["Contar só meia verdade", "Prometer mudar tudo de uma vez"],
  },
  {
    numero: 2,
    nivel: 1,
    titulo: "O que eu faço quando ninguém vê",
    status: "completo",
    frase:
      "“Senhor, o Senhor vê o que eu faço quando a porta fecha. Eu não quero mais viver dois homens dentro de um só. Me ajuda a ser o mesmo em casa, no trabalho e sozinho.”",
    perguntas: [
      "O que eu faço sozinho que me afasta de casa?",
      "Que hábito eu teria vergonha de explicar?",
    ],
    evitar: [
      "Minimizar: “todo mundo faz”",
      "Prometer mudança total de uma vez",
      "Esconder de novo amanhã",
    ],
  },
  {
    numero: 3,
    nivel: 1,
    titulo: "A raiva que eu levo para casa",
    status: "completo",
    frase:
      "“Senhor, eu chego em casa com raiva de coisas que não são da minha casa. Quem paga é quem eu mais amo. Tira de mim o que não é deles.”",
    perguntas: [
      "Com quem eu descarreguei a raiva que era de outro lugar?",
      "O que costuma me fazer explodir?",
    ],
    evitar: [
      "Culpar o trabalho ou o trânsito",
      "Pedir desculpas e repetir no dia seguinte",
      "Falar quando ainda está quente",
    ],
  },
  {
    numero: 4,
    nivel: 1,
    titulo: "O cansaço que virou desculpa",
    status: "completo",
    frase:
      "“Senhor, eu uso o cansaço como desculpa para não estar presente. O cansaço é real, mas a minha casa também é. Me dá forças para o pouco que eu posso hoje.”",
    perguntas: [
      "Para que coisas o meu cansaço tem servido de desculpa?",
      "O que eu ainda consigo dar, mesmo cansado?",
    ],
    evitar: [
      "Dizer “eu trabalho o dia inteiro” como ponto final",
      "Comparar quem está mais cansado",
    ],
  },
  {
    numero: 5,
    nivel: 1,
    titulo: "O tempo que eu dou para a tela",
    status: "completo",
    frase:
      "“Senhor, eu dou para a tela o tempo que eu digo que não tenho para a minha casa. Hoje eu quero devolver esse tempo a quem é dele.”",
    perguntas: [
      "Quanto da minha noite vai para a tela?",
      "Quem da minha casa ficou sem esse tempo?",
    ],
    evitar: ["Mentir para si mesmo sobre o tempo de tela", "Trocar uma tela por outra"],
  },
  {
    numero: 6,
    nivel: 1,
    titulo: "O dinheiro que eu não contei",
    status: "completo",
    frase:
      "“Senhor, há contas e decisões que eu escondi em casa. Eu tive medo e vergonha. Hoje eu quero colocar tudo na luz, para começar a consertar.”",
    perguntas: [
      "Que conta ou gasto eu ainda não contei em casa?",
      "Do que eu tenho medo se ela souber?",
    ],
    evitar: [
      "Contar só uma parte",
      "Prometer resolver sozinho em segredo",
      "Fazer isso por mensagem",
    ],
  },
  {
    numero: 7,
    nivel: 1,
    titulo: "O que o meu olhar procura",
    status: "completo",
    frase:
      "“Senhor, o meu olhar tem ido para onde não faz bem à minha casa. Guarda os meus olhos e volta o meu coração para a mulher que o Senhor me deu.”",
    perguntas: [
      "Onde o meu olhar se perde quando estou cansado ou sozinho?",
      "O que eu posso mudar no ambiente para me proteger?",
    ],
    evitar: [
      "Fingir que “só olhar” não afeta nada",
      "Contar com a força de vontade sem mudar o ambiente",
    ],
  },
  {
    numero: 8,
    nivel: 1,
    titulo: "A distância de Deus",
    status: "completo",
    frase:
      "“Pai, faz tempo que eu não falo com o Senhor de verdade. Não foi o Senhor que se afastou. Fui eu. Hoje eu volto, do jeito que estou.”",
    perguntas: [
      "Quando foi a última vez que eu orei com sinceridade?",
      "O que me fez parar de orar?",
    ],
    evitar: ["Esperar estar “pronto” para voltar", "Achar que precisa de palavras bonitas"],
  },
  {
    numero: 9,
    nivel: 1,
    titulo: "O pai que eu não quero repetir",
    status: "completo",
    frase:
      "“Senhor, eu trago marcas da minha própria casa. Há coisas que eu jurei não repetir e estou repetindo. Cura em mim o que eu herdei e não quero passar adiante.”",
    perguntas: [
      "O que eu vi em casa quando criança e hoje repito?",
      "O que eu quero que os meus filhos lembrem de mim?",
    ],
    evitar: ["Culpar só o passado", "Achar que não há mais jeito"],
  },
  {
    numero: 10,
    nivel: 1,
    titulo: "O pedido de ajuda que eu adio",
    status: "completo",
    frase:
      "“Senhor, há coisas que eu não vou resolver sozinho. Me dá humildade para pedir ajuda a quem pode me ajudar, sem vergonha.”",
    perguntas: [
      "Em que eu preciso de ajuda que ainda não pedi?",
      "A quem eu posso pedir, nesta semana?",
    ],
    evitar: ["Esperar a situação piorar", "Achar que pedir ajuda é fraqueza"],
  },
  {
    numero: 11,
    nivel: 2,
    titulo: "A conversa com a esposa",
    status: "completo",
    frase:
      "“Amor, posso falar com calma? Eu não vim me defender. Vim te ouvir e assumir o que é meu.”",
    perguntas: [
      "O que eu deixei de fazer que pesou em você?",
      "O que precisamos acertar sobre o dinheiro?",
    ],
    evitar: [
      "Interromper ou se justificar",
      "Prometer o que não vai cumprir",
      "Falar com o celular na mão",
    ],
  },
  {
    numero: 12,
    nivel: 2,
    titulo: "O pedido de perdão sem “mas”",
    status: "completo",
    frase:
      "“Eu errei com você. Não vou explicar nem me justificar agora. Eu só quero dizer que sinto muito e que quero fazer diferente.”",
    perguntas: [
      "O que eu preciso reconhecer sem acrescentar desculpas?",
      "O que você precisa ouvir de mim?",
    ],
    evitar: [
      "Usar “mas” depois do perdão",
      "Cobrar perdão imediato",
      "Trazer as falhas dela para a conversa",
    ],
  },
  {
    numero: 13,
    nivel: 2,
    titulo: "As contas da casa, com calma",
    status: "completo",
    frase:
      "“Amor, eu quero que a gente olhe as contas juntos, sem briga e sem culpa. Eu quero cuidar disso com você, e não sozinho nem escondido.”",
    perguntas: [
      "Quanto entra, quanto sai e o que está atrasado?",
      "Que primeiro passo a gente pode dar este mês?",
    ],
    evitar: [
      "Fazer a conversa no fim de um dia ruim",
      "Apontar culpados",
      "Decidir sozinho no fim",
    ],
  },
  {
    numero: 14,
    nivel: 2,
    titulo: "O tempo só para nós",
    status: "completo",
    frase:
      "“Eu sinto falta de nós dois. Não só dos pais, nem dos que resolvem problemas. Posso marcar um tempo só para nós nesta semana?”",
    perguntas: [
      "Quando foi a última vez que ficamos a sós sem falar de problemas?",
      "O que você gostaria de fazer comigo?",
    ],
    evitar: ["Marcar e cancelar", "Levar o celular para esse tempo"],
  },
  {
    numero: 15,
    nivel: 2,
    titulo: "O que pesa nela",
    status: "completo",
    frase:
      "“Eu percebi que você anda carregando muita coisa. Eu quero saber o que está pesando, e o que eu posso tirar das suas costas.”",
    perguntas: ["O que tem pesado mais em você?", "Que tarefa eu posso assumir de vez?"],
    evitar: ["Dar soluções antes de ouvir", "Dizer “é só pedir”"],
  },
  {
    numero: 16,
    nivel: 2,
    titulo: "As palavras que machucaram",
    status: "completo",
    frase:
      "“Houve palavras minhas que te machucaram. Eu quero saber quais foram, mesmo que doa ouvir, para não repetir.”",
    perguntas: [
      "Que palavra minha ainda dói em você?",
      "Como você gostaria que eu falasse quando estou bravo?",
    ],
    evitar: ["Negar que disse", "Dizer que ela é “sensível demais”"],
  },
  {
    numero: 17,
    nivel: 2,
    titulo: "A tela entre nós",
    status: "completo",
    frase:
      "“Eu percebo que o celular tem ficado entre nós à noite. Quero propor um combinado para a gente se proteger disso, juntos.”",
    perguntas: [
      "Em que momentos a tela mais nos atrapalha?",
      "Que combinado é possível para nós dois?",
    ],
    evitar: ["Cobrar só dela", "Fazer um combinado impossível de cumprir"],
  },
  {
    numero: 18,
    nivel: 2,
    titulo: "Os planos que a gente esqueceu",
    status: "completo",
    frase:
      "“Lembra do que a gente sonhava quando começou? Eu quero conversar sobre o que ainda dá para viver juntos.”",
    perguntas: ["Que sonho nosso ficou pelo caminho?", "O que ainda é possível começar este ano?"],
    evitar: [
      "Transformar a conversa em lista de frustrações",
      "Prometer o que não dá para cumprir",
    ],
  },
  {
    numero: 19,
    nivel: 2,
    titulo: "A família dela e a minha",
    status: "completo",
    frase:
      "“Eu sei que as nossas famílias às vezes pesam entre nós. Quero que a gente se proteja como casal, com respeito pelos dois lados.”",
    perguntas: ["Onde as famílias têm interferido em nós?", "Que limite a gente precisa combinar?"],
    evitar: ["Atacar a família dela", "Decidir sem ela"],
  },
  {
    numero: 20,
    nivel: 2,
    titulo: "Orar juntos pela primeira vez",
    status: "completo",
    frase:
      "“Eu nunca fiz isso direito, mas eu queria orar com você hoje. Pode ser curto, sem palavras bonitas. Eu começo.”",
    perguntas: [
      "Pelo que você gostaria que a gente orasse?",
      "Podemos repetir isso uma vez por semana?",
    ],
    evitar: ["Fazer um sermão", "Forçar se ela não quiser hoje"],
  },
  {
    numero: 21,
    nivel: 3,
    titulo: "A conversa com os filhos",
    status: "completo",
    frase:
      "“Filho, quando você me chamou e eu disse ‘já vou’, eu errei. Hoje eu vim ficar com você.”",
    perguntas: [
      "O que você gostaria de fazer comigo esta semana?",
      "Do que você sente falta em casa?",
    ],
    evitar: ["Explicar demais em vez de ficar junto", "Prometer e não cumprir"],
  },
  {
    numero: 22,
    nivel: 3,
    titulo: "O “já vou” que eu nunca cumpri",
    status: "completo",
    frase:
      "“Filho, tantas vezes você me chamou e eu disse que já ia, e não fui. Me desculpa. A partir de hoje, quando eu disser que vou, eu vou.”",
    perguntas: [
      "Em que momento você mais queria que eu fosse?",
      "O que a gente pode fazer junto esta noite?",
    ],
    evitar: ["Prometer tudo e não cumprir", "Explicar demais em vez de agir"],
  },
  {
    numero: 23,
    nivel: 3,
    titulo: "Os gritos",
    status: "completo",
    frase:
      "“Filho, eu gritei com você mais do que devia. A culpa não é sua. Eu estou aprendendo a falar com calma e quero que você me ajude, me avisando quando eu levantar a voz.”",
    perguntas: ["Como você se sente quando eu grito?", "O que te ajudaria quando eu fico bravo?"],
    evitar: ["Dizer que “ele mereceu”", "Pedir desculpas gritando"],
  },
  {
    numero: 24,
    nivel: 3,
    titulo: "O que ele está vivendo",
    status: "completo",
    frase:
      "“Eu quero saber como está a sua vida de verdade: escola, amigos, o que te alegra e o que te preocupa. Eu só quero ouvir.”",
    perguntas: [
      "O que está bom e o que está difícil agora?",
      "Tem alguma coisa que você queria me contar e não contou?",
    ],
    evitar: ["Interrogar como um juiz", "Usar o que ele contar para dar bronca depois"],
  },
  {
    numero: 25,
    nivel: 3,
    titulo: "A tela dele e a minha",
    status: "completo",
    frase:
      "“Eu sei que eu cobro você pelo celular, mas eu também passo tempo demais nele. Vamos fazer um combinado que valha para mim também?”",
    perguntas: [
      "Que horário da casa pode ficar sem tela para todos?",
      "O que a gente pode fazer nesse horário?",
    ],
    evitar: ["Cobrar dele o que você não faz", "Tirar o celular sem conversa"],
  },
  {
    numero: 26,
    nivel: 3,
    titulo: "A bênção do pai",
    status: "completo",
    frase:
      "“Filho, eu quero te abençoar. Você é amado por Deus e por mim, do jeito que você é. Eu tenho orgulho de você.”",
    perguntas: ["O que você gostaria de ouvir mais de mim?", "Posso orar por você agora?"],
    evitar: ["Acrescentar uma cobrança depois da bênção", "Fazer isso só em dia especial"],
  },
  {
    numero: 27,
    nivel: 3,
    titulo: "Quando eu errei na frente dele",
    status: "completo",
    frase:
      "“Você viu eu errar. Não quero fingir que não aconteceu. Eu errei, pedi perdão a Deus e quero te pedir também.”",
    perguntas: ["O que você pensou quando viu aquilo?", "Tem algo que te deixou com medo?"],
    evitar: ["Esconder o erro", "Pôr a culpa em outra pessoa da casa"],
  },
  {
    numero: 28,
    nivel: 3,
    titulo: "Uma tradição nossa",
    status: "completo",
    frase:
      "“Eu quero que a gente tenha uma coisa só nossa, toda semana: um passeio, um jogo, um café. Você escolhe.”",
    perguntas: [
      "O que você gostaria que fosse a nossa tradição?",
      "Qual dia da semana fica melhor?",
    ],
    evitar: ["Escolher por ele", "Cancelar na primeira semana"],
  },
  {
    numero: 29,
    nivel: 3,
    titulo: "A casa que eu quero construir",
    status: "completo",
    frase:
      "“Eu quero que a nossa casa seja um lugar de paz. Quero ouvir de cada um: o que falta para a nossa casa ser um lugar bom de voltar?”",
    perguntas: ["O que faz a nossa casa ser boa de voltar?", "O que precisa mudar primeiro?"],
    evitar: ["Fazer a reunião virar bronca", "Ouvir e não mudar nada"],
  },
  {
    numero: 30,
    nivel: 3,
    titulo: "O encontro em família",
    status: "completo",
    frase:
      "“Hoje eu quero fazer um encontro com todos: uma cena de Jesus, uma pergunta, uma oração, e os celulares na gaveta. Sete minutos. Quem topa?”",
    perguntas: ["Pelo que cada um quer agradecer?", "Por quem cada um quer orar?"],
    evitar: ["Transformar em sermão", "Obrigar quem não quiser hoje"],
  },
];
