import { describe, expect, it } from "vitest";

import { cicloDe, estadoHoje, hojeLocal, limiteDoPlano } from "@/lib/gaveta/desbloqueio";

describe("Regras de desbloqueio de A Gaveta", () => {
  it("respeita o limite de encontros por plano", () => {
    expect(limiteDoPlano("basico")).toBe(26);
    expect(limiteDoPlano("completo")).toBe(52);
  });

  it("abre o Encontro 1 no primeiro dia", () => {
    expect(estadoHoje({ numeros: [], dias: [], hoje: "2026-12-14", plano: "basico" })).toEqual({
      tipo: "disponivel",
      numero: 1,
    });
  });

  it("bloqueia novo encontro no mesmo dia após concluir o de hoje", () => {
    expect(
      estadoHoje({
        numeros: [1, 2],
        dias: ["2026-12-13", "2026-12-14"],
        hoje: "2026-12-14",
        plano: "basico",
      }),
    ).toEqual({ tipo: "feito-hoje", numero: 2, proximo: 3 });
  });

  it("mantém o próximo encontro esperando se o usuário ficar dias sem abrir", () => {
    expect(
      estadoHoje({
        numeros: [1, 2, 3],
        dias: ["2026-12-01", "2026-12-02", "2026-12-05"],
        hoje: "2026-12-14",
        plano: "completo",
      }),
    ).toEqual({ tipo: "disponivel", numero: 4 });
  });

  it("respeita o fim do Plano Básico no encontro 26", () => {
    expect(
      estadoHoje({
        numeros: [26],
        dias: ["2026-12-14"],
        hoje: "2026-12-14",
        plano: "basico",
      }),
    ).toEqual({ tipo: "feito-hoje", numero: 26, proximo: null });

    expect(
      estadoHoje({
        numeros: [26],
        dias: ["2026-12-10"],
        hoje: "2026-12-14",
        plano: "basico",
      }),
    ).toEqual({ tipo: "fim-do-plano", feitos: 26 });
  });

  it("respeita o fim do Plano Completo no encontro 52", () => {
    expect(
      estadoHoje({
        numeros: [52],
        dias: ["2026-12-10"],
        hoje: "2026-12-14",
        plano: "completo",
      }),
    ).toEqual({ tipo: "fim-do-plano", feitos: 52 });
  });

  it("mapeia ciclos e formata data local AAAA-MM-DD", () => {
    expect(cicloDe(1)).toBe(1);
    expect(cicloDe(13)).toBe(1);
    expect(cicloDe(14)).toBe(2);
    expect(cicloDe(26)).toBe(2);
    expect(cicloDe(27)).toBe(3);
    expect(cicloDe(40)).toBe(4);
    expect(cicloDe(52)).toBe(4);

    const dataLocal = new Date(2026, 11, 14, 22, 30, 0);
    expect(hojeLocal(dataLocal)).toBe("2026-12-14");
  });
});
