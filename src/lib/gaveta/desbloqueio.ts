// Regras de desbloqueio sequencial (1 encontro por dia, até 52 encontros).
export const TOTAL_ENCONTROS = 52;

export interface Entrada {
  numeros: number[];
  dias: string[];
  hoje: string;
}

export type EstadoHoje =
  | { tipo: "disponivel"; numero: number }
  | { tipo: "feito-hoje"; numero: number; proximo: number | null }
  | { tipo: "fim-da-jornada"; feitos: number };

/** "hoje" e "dias" no formato AAAA-MM-DD, no fuso do aparelho. */
export function estadoHoje({ numeros, dias, hoje }: Entrada): EstadoHoje {
  const feitos = numeros.length ? Math.max(...numeros) : 0;
  if (dias.includes(hoje)) {
    return {
      tipo: "feito-hoje",
      numero: feitos,
      proximo: feitos < TOTAL_ENCONTROS ? feitos + 1 : null,
    };
  }
  if (feitos >= TOTAL_ENCONTROS) {
    return { tipo: "fim-da-jornada", feitos };
  }
  return { tipo: "disponivel", numero: feitos + 1 };
}

export const hojeLocal = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function cicloDe(numero: number): 1 | 2 | 3 | 4 {
  return numero <= 13 ? 1 : numero <= 26 ? 2 : numero <= 39 ? 3 : 4;
}
