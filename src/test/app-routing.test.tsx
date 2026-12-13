import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { buildCheckoutUrl, isTrackingConfigured } from "@/config/offer";
import { normalizeHeroVariant } from "@/data/landing-data";
import { routeTree } from "@/routeTree.gen";

describe("App routing and offer helpers", () => {
  it("matches /, /termos-de-uso, and /politica-de-privacidade", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    for (const path of ["/", "/termos-de-uso", "/politica-de-privacidade"]) {
      const matches = router.matchRoutes(path);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });

  it("whitelists ?a= variants strictly", () => {
    expect(normalizeHeroVariant("homem")).toBe("homem");
    expect(normalizeHeroVariant("esposa")).toBe("esposa");
    expect(normalizeHeroVariant("dois")).toBe("dois");
    expect(normalizeHeroVariant("<script>alert(1)</script>")).toBeNull();
    expect(normalizeHeroVariant("outro")).toBeNull();
    expect(normalizeHeroVariant(undefined)).toBeNull();
  });

  it("forwards campaign query params using ? or & without altering real base links", () => {
    const search = "?utm_source=meta&utm_campaign=c1&fbclid=fb123&src=ad1&sck=s1&a=esposa&ignored=x";

    expect(buildCheckoutUrl("https://pay.cakto.com.br/abc", search)).toBe(
      "https://pay.cakto.com.br/abc?utm_source=meta&utm_campaign=c1&fbclid=fb123&src=ad1&sck=s1&a=esposa",
    );
    expect(buildCheckoutUrl("https://pay.cakto.com.br/abc?ref=1", search)).toBe(
      "https://pay.cakto.com.br/abc?ref=1&utm_source=meta&utm_campaign=c1&fbclid=fb123&src=ad1&sck=s1&a=esposa",
    );
    expect(buildCheckoutUrl("[LINK_CAKTO_BASICO]", "")).toBe("[LINK_CAKTO_BASICO]");
  });

  it("keeps tracking disabled while placeholders are active", () => {
    expect(isTrackingConfigured("[PIXEL_META_NOVO]")).toBe(false);
    expect(isTrackingConfigured("[UTMIFY_NOVO]")).toBe(false);
    expect(isTrackingConfigured("123456789012345")).toBe(true);
  });
});
