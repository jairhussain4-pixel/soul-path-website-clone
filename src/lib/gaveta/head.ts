import appCss from "@/styles/app.css?url";

export function appHead() {
  return {
    meta: [
      { title: "A Gaveta · 52 Encontros com Jesus" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "theme-color", content: "#111a2e" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "A Gaveta" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/apple-touch-icon.png" },
    ],
  };
}
