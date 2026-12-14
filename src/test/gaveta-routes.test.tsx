import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

import { entrarNaGaveta, lerEmailSalvo, normalizarEmail, sairDaGaveta } from "@/lib/gaveta/auth";
import { routeTree } from "@/routeTree.gen";

describe("Rotas e acesso simples do app A Gaveta", () => {
  it("resolve todas as rotas /app/* e mantém /app/login fora do layout autenticado", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const caminhosAutenticados = [
      "/app",
      "/app/encontros",
      "/app/encontro/1",
      "/app/timer/1",
      "/app/caminhada",
      "/app/diario",
      "/app/mais",
      "/app/raio-x",
      "/app/conversas",
      "/app/atualizacoes",
    ];

    for (const caminho of caminhosAutenticados) {
      const matches = router.matchRoutes(caminho);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
      expect(matches.some((m) => m.routeId === "/app")).toBe(true);
    }

    const loginMatches = router.matchRoutes("/app/login");
    expect(loginMatches.at(-1)?.routeId).toBe("/app_/login");
    expect(loginMatches.some((m) => m.routeId === "/app")).toBe(false);
  });

  it("normaliza e guarda o e-mail no localStorage sem código de verificação", () => {
    const store = new Map<string, string>();
    const storageMock: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    vi.stubGlobal("localStorage", storageMock);

    try {
      expect(normalizarEmail("  Joao@Exemplo.COM ")).toBe("joao@exemplo.com");
      expect(() => entrarNaGaveta("invalido")).toThrow("Digite um e-mail válido.");
      expect(entrarNaGaveta("  Joao@Exemplo.COM ")).toBe("joao@exemplo.com");
      expect(lerEmailSalvo()).toBe("joao@exemplo.com");
      sairDaGaveta();
      expect(lerEmailSalvo()).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
