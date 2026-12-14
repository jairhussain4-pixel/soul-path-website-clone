import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "gaveta:install-dispensado";
const SETE_DIAS_MS = 7 * 24 * 60 * 60 * 1000;

function estaInstalado(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

function foiDispensadoRecentemente(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < SETE_DIAS_MS;
  } catch {
    return false;
  }
}

type Plataforma = "android" | "ios-safari" | "ios-outro" | "outro";

function detectarPlataforma(): Plataforma {
  if (typeof navigator === "undefined") return "outro";
  const ua = navigator.userAgent || "";
  const ehIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) &&
      typeof navigator.maxTouchPoints === "number" &&
      navigator.maxTouchPoints > 1);
  if (ehIos) {
    const outroNavegadorIos =
      /CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line|MicroMessenger|TikTok/i.test(ua);
    return outroNavegadorIos ? "ios-outro" : "ios-safari";
  }
  return "outro";
}

export function InstallBanner({
  forceShow = false,
  onClose,
}: {
  forceShow?: boolean;
  onClose?: () => void;
}) {
  const [instalado, setInstalado] = useState(false);
  const [dispensado, setDispensado] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [plataforma, setPlataforma] = useState<Plataforma>("outro");
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setInstalado(estaInstalado());
    setDispensado(foiDispensadoRecentemente());
    setPlataforma(detectarPlataforma());

    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setPlataforma("android");
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (instalado) {
    return forceShow ? (
      <div className="gaveta-card gaveta-install">
        <p className="gaveta-install-title">O app já está instalado neste aparelho.</p>
        {onClose && (
          <button className="gaveta-btn-sec" onClick={onClose} type="button">
            Fechar
          </button>
        )}
      </div>
    ) : null;
  }

  if (!forceShow && dispensado) {
    return null;
  }

  const podeMostrarAutomatico =
    Boolean(deferredPrompt) || plataforma === "ios-safari" || plataforma === "ios-outro";

  if (!forceShow && !podeMostrarAutomatico) {
    return null;
  }

  const dispensar = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // Ignora falha de localStorage
    }
    setDispensado(true);
    onClose?.();
  };

  const instalarAndroid = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const escolha = await deferredPrompt.userChoice;
    if (escolha.outcome === "accepted") {
      setInstalado(true);
    }
    setDeferredPrompt(null);
  };

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/app`);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 3000);
    } catch {
      // Ignora indisponibilidade de clipboard
    }
  };

  return (
    <div className="gaveta-card gaveta-install">
      {deferredPrompt ? (
        <>
          <p className="gaveta-install-title">Instale o app no seu celular</p>
          <p className="gaveta-muted">
            Fica na tela inicial como um aplicativo, com acesso rápido e leitura sem internet.
          </p>
          <div className="gaveta-install-actions">
            <button className="gaveta-btn-gold" onClick={instalarAndroid} type="button">
              Instalar
            </button>
            <button className="gaveta-btn-ghost" onClick={dispensar} type="button">
              Agora não
            </button>
          </div>
        </>
      ) : plataforma === "ios-safari" ? (
        <>
          <p className="gaveta-install-title">Instale o app no seu iPhone</p>
          <p>
            Para instalar: toque em Compartilhar (o ícone do quadrado com a seta) e depois em
            &ldquo;Adicionar à Tela de Início&rdquo;.
          </p>
          <div className="gaveta-install-actions">
            <button className="gaveta-btn-ghost" onClick={dispensar} type="button">
              Agora não
            </button>
          </div>
          <div aria-hidden="true" className="gaveta-ios-arrow">
            ↓
          </div>
        </>
      ) : plataforma === "ios-outro" ? (
        <>
          <p className="gaveta-install-title">Instale o app no seu iPhone</p>
          <p>Abra este link no Safari para instalar o app.</p>
          <div className="gaveta-install-actions">
            <button className="gaveta-btn-gold" onClick={copiarLink} type="button">
              {copiado ? "Link copiado" : "Copiar link"}
            </button>
            <button className="gaveta-btn-ghost" onClick={dispensar} type="button">
              Agora não
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="gaveta-install-title">Instalar o app A Gaveta</p>
          <p className="gaveta-muted">
            No menu do navegador do seu celular, toque em &ldquo;Instalar aplicativo&rdquo; ou
            &ldquo;Adicionar à tela inicial&rdquo;.
          </p>
          <div className="gaveta-install-actions">
            <button className="gaveta-btn-ghost" onClick={dispensar} type="button">
              Fechar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
