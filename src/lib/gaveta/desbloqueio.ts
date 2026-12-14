// Regras de desbloqueio (puras e testáveis). Mesmas regras do trigger SQL validar_progresso.
export type Plano = "basico" | "completo";
export const limiteDoPlano = (p: Plano): number => (p === "completo" ? 52 : 26);

export interface Entrada {
  numeros: number[];
  dias: string[];
  hoje: string;
  plano: Plano;
}
export type EstadoHoje =
  | { tipo: "disponivel"; numero: number }
  | { tipo: "feito-hoje"; numero: number; proximo: number | null }
  | { tipo: "fim-do-plano"; feitos: number };

/** "hoje" e "dias" no formato AAAA-MM-DD, no fuso do aparelho. */
export function estadoHoje({ numeros, dias, hoje, plano }: Entrada): EstadoHoje {
  const feitos = numeros.length ? Math.max(...numeros) : 0;
  const limite = limiteDoPlano(plano);
  if (dias.includes(hoje))
    return { tipo: "feito-hoje", numero: feitos, proximo: feitos < limite ? feitos + 1 : null };
  if (feitos >= limite) return { tipo: "fim-do-plano", feitos };
  return { tipo: "disponivel", numero: feitos + 1 };
}

export const hojeLocal = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function cicloDe(numero: number): 1 | 2 | 3 | 4 {
  return numero <= 13 ? 1 : numero <= 26 ? 2 : numero <= 39 ? 3 : 4;
}
