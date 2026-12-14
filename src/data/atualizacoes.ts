// Atualizações do app e do material (aparecem em "Atualizações", só Plano Completo).
// Acrescente novas entradas NO TOPO. Só publique o que realmente existe.

export interface Atualizacao {
  data: string;
  titulo: string;
  texto: string;
}

export const ATUALIZACOES: Atualizacao[] = [
  {
    data: "2026-12-14",
    titulo: "O app A Gaveta chegou",
    texto:
      "Aqui você abre o encontro da noite, usa o cronômetro de 7 minutos, escreve o Diário da Gaveta e acompanha a sua caminhada. Quando houver encontro novo ou material de apoio, ele aparece nesta lista.",
  },
];
