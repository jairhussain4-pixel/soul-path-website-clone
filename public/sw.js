// Service worker do app A Gaveta. Só cuida do shell offline de /app e dos ficheiros estáticos.
// NÃO usa push, NÃO usa notificações, NÃO toca na página de vendas.
const VERSAO = "gaveta-v1";
const PAGINAS = VERSAO + "-paginas";
const ESTATICOS = VERSAO + "-estaticos";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (!k.startsWith(VERSAO)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase e tudo externo: direto à rede

  if (req.mode === "navigate") {
    if (!url.pathname.startsWith("/app")) return; // página de vendas e restante site: intactos
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r.ok) (await caches.open(PAGINAS)).put(req, r.clone());
        return r;
      } catch {
        return (await caches.match(req)) || (await caches.match("/app")) || (await caches.match("/app/login")) ||
          new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font-family:system-ui;background:#0a0e1a;color:#f8edcf;padding:2rem'><h1>Sem ligação</h1><p>Abra o app uma vez com internet para ele ficar disponível offline.</p>",
            { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
      }
    })());
    return;
  }

  const p = url.pathname;
  let referrerApp = false;
  try { referrerApp = !!req.referrer && new URL(req.referrer).pathname.startsWith("/app"); } catch {}
  const estatico = p.startsWith("/assets/") || p.startsWith("/icons/") || p === "/manifest.webmanifest" ||
    (p.startsWith("/images/") && referrerApp);
  if (!estatico) return;
  e.respondWith((async () => {
    const cache = await caches.open(ESTATICOS);
    const guardado = await cache.match(req);
    const rede = fetch(req).then((r) => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => guardado);
    return guardado || rede;
  })());
});
