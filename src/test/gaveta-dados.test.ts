import { describe, expect, it } from "vitest";

import { ATUALIZACOES } from "@/data/atualizacoes";
import { CONVERSAS, NIVEIS } from "@/data/conversas";
import { CICLOS, ENCONTROS } from "@/data/encontros";
import { AREAS, AVISO, PERGUNTAS } from "@/data/raiox";

const TERMOS_PROIBIDOS = [
  "Notification",
  "PushManager",
  "pushManager",
  "WhatsApp",
  "pornografia",
  "vício",
  "apostas",
];

describe("Integridade dos dados de A Gaveta", () => {
  it("contém 52 encontros sequenciais nos 4 ciclos esperados", () => {
    expect(CICLOS).toHaveLength(4);
    expect(ENCONTROS).toHaveLength(52);
    const numeros = ENCONTROS.map((e) => e.numero);
    expect(numeros).toEqual(Array.from({ length: 52 }, (_, i) => i + 1));

    const primeiro = ENCONTROS[0];
    expect(primeiro?.status).toBe("completo");
    expect(primeiro?.cena?.length).toBeGreaterThan(0);
    expect(primeiro?.oracao?.length).toBeGreaterThan(0);
    expect(primeiro?.gaveta).toBeTruthy();
  });

  it("contém 30 conversas em 3 níveis com amostras completas", () => {
    expect(NIVEIS).toHaveLength(3);
    expect(CONVERSAS).toHaveLength(30);
    expect(CONVERSAS.filter((c) => c.nivel === 1)).toHaveLength(10);
    expect(CONVERSAS.filter((c) => c.nivel === 2)).toHaveLength(10);
    expect(CONVERSAS.filter((c) => c.nivel === 3)).toHaveLength(10);
    expect(CONVERSAS.filter((c) => c.status === "completo").length).toBeGreaterThanOrEqual(3);
  });

  it("contém pelo menos uma atualização inicial e não contém termos proibidos", () => {
    expect(ATUALIZACOES.length).toBeGreaterThanOrEqual(1);

    const blob = JSON.stringify({
      CICLOS,
      ENCONTROS,
      CONVERSAS,
      NIVEIS,
      ATUALIZACOES,
      AREAS,
      PERGUNTAS,
      AVISO,
    });

    for (const termo of TERMOS_PROIBIDOS) {
      expect(blob).not.toContain(termo);
    }
  });
});
