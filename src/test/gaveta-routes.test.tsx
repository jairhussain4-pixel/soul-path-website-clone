import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { appConfigurado, CHECKOUT_COMPLETO_URL } from "@/config/app";
import { routeTree } from "@/routeTree.gen";

describe("Rotas e configuração do app A Gaveta", () => {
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

  it("mantém o modo de configuração pendente com placeholders e link do Plano Completo", () => {
    expect(appConfigurado()).toBe(false);
    expect(CHECKOUT_COMPLETO_URL).toBe("https://pay.cakto.com.br/nambdke");
  });
});
