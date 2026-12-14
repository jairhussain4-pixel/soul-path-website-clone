// 30 Conversas que Todo Homem Adia em Casa (Bônus 1, só Plano Completo).
// 3 níveis x 10 conversas. Só há 1 conversa-amostra por nível; as outras estão "pendente" (a preencher).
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

const pend = (numero: number, nivel: 1 | 2 | 3): Conversa => ({
  numero,
  nivel,
  titulo: `Conversa ${numero}`,
  status: "pendente",
});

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
  },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => pend(n, 1)),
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
  ...[12, 13, 14, 15, 16, 17, 18, 19, 20].map((n) => pend(n, 2)),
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
  },
  ...[22, 23, 24, 25, 26, 27, 28, 29, 30].map((n) => pend(n, 3)),
];
