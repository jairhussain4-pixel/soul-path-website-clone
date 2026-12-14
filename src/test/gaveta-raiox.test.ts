import { describe, expect, it } from "vitest";

import { AREAS, AVISO, calcular, ESCALA, PERGUNTAS } from "@/data/raiox";

describe("Raio-X da Casa", () => {
  it("define 6 áreas, 12 perguntas e 4 pontos na escala", () => {
    expect(AREAS).toHaveLength(6);
    expect(PERGUNTAS).toHaveLength(12);
    expect(ESCALA).toHaveLength(4);
    expect(AVISO.length).toBeGreaterThan(20);
  });

  it("retorna null quando nenhuma pergunta foi respondida ou todas são 'Não se aplica'", () => {
    const todasNull = Object.fromEntries(PERGUNTAS.map((p) => [p.id, null]));
    const resultado = calcular(todasNull);
    expect(resultado).toHaveLength(6);
    for (const item of resultado) {
      expect(item.pct).toBeNull();
      expect(item.faixa).toBeNull();
    }
  });

  it("ignora 'Não se aplica' no cálculo de uma área com uma resposta válida", () => {
    const resultado = calcular({
      1: 3,
      2: null,
      3: 0,
      4: 0,
    });
    const casamento = resultado.find((r) => r.area === "casamento");
    const filhos = resultado.find((r) => r.area === "filhos");
    expect(casamento).toEqual({ area: "casamento", pct: 100, faixa: "perto" });
    expect(filhos).toEqual({ area: "filhos", pct: 0, faixa: "longe" });
  });

  it("classifica corretamente as faixas perto, meio e longe", () => {
    const resultado = calcular({
      1: 3,
      2: 3, // 100% -> perto
      3: 2,
      4: 2, // 67% -> perto
      5: 1,
      6: 1, // 33% -> longe
      7: 2,
      8: 1, // 50% -> meio
    });

    expect(resultado.find((r) => r.area === "casamento")?.faixa).toBe("perto");
    expect(resultado.find((r) => r.area === "filhos")?.faixa).toBe("perto");
    expect(resultado.find((r) => r.area === "dinheiro")).toEqual({
      area: "dinheiro",
      pct: 33,
      faixa: "longe",
    });
    expect(resultado.find((r) => r.area === "olhar")).toEqual({
      area: "olhar",
      pct: 50,
      faixa: "meio",
    });
  });
});
