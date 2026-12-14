import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent } from "react";

import { buildCheckoutUrl, CHECKOUT_LINKS, LEGAL_CONFIG } from "@/config/offer";
import {
  CICLOS_ENCONTROS,
  DEMOS_FAIXA_2,
  DEMOS_FAIXA_3,
  ENCONTRO_1_PAGINAS,
  FAQ_ITENS,
  GUIA_PAGINAS,
  HERO_VARIANT_STORAGE_KEY,
  HERO_VARIANTS,
  normalizeHeroVariant,
  PARTES_ENCONTRO,
  type CarouselImage,
  type HeroVariant,
} from "@/data/landing-data";

const SHOW_TESTIMONIALS = false;

type SearchParams = {
  aParam?: HeroVariant | "unknown";
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): SearchParams => {
    const raw = search["a"];
    if (raw === undefined || raw === null || raw === "") {
      return {};
    }
    const normalized = normalizeHeroVariant(raw);
    return { aParam: normalized ?? "unknown" };
  },
  component: Index,
});

function SecurityMicro({
  text = "Acesso imediato · Compra segura",
}: {
  text?: string | undefined;
}) {
  return (
    <p className="micro">
      <svg aria-hidden="true">
        <use href="#i-lock" />
      </svg>
      <span>{text}</span>
    </p>
  );
}

function scrollToPlanos(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  document.documentElement.classList.add("nocv");
  const planos = document.getElementById("planos");
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  planos?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function PlanAnchorCta({
  label,
  microText,
}: {
  label: string;
  microText?: string | undefined;
}) {
  return (
    <>
      <div className="cta buy-w">
        <a className="buy" href="#planos" onClick={scrollToPlanos}>
          {label}
        </a>
      </div>
      <SecurityMicro text={microText} />
    </>
  );
}

function CicloDetails({
  titulo,
  start,
  defaultOpen,
  encontros,
}: (typeof CICLOS_ENCONTROS)[number]) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)} open={open}>
      <summary>{titulo}</summary>
      <ol start={start}>
        {encontros.map(([tema, ref]) => (
          <li key={tema}>
            {tema} <span>{ref}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

function WebpPicture({
  src,
  alt,
  width,
  height,
  loading = "lazy",
  fetchPriority,
}: CarouselImage & {
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}) {
  return (
    <picture>
      <source srcSet={src} type="image/webp" />
      <img
        alt={alt}
        decoding="async"
        fetchPriority={fetchPriority}
        height={height}
        loading={loading}
        src={src}
        width={width}
      />
    </picture>
  );
}

function handleCheckoutClick(event: MouseEvent<HTMLAnchorElement>, plano: "basico" | "completo") {
  event.preventDefault();
  const baseUrl = CHECKOUT_LINKS[plano];
  if (baseUrl.startsWith("[")) {
    return;
  }
  window.location.href = buildCheckoutUrl(baseUrl, window.location.search);
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Index() {
  const { aParam } = Route.useSearch();

  const initialVariant: HeroVariant =
    aParam === "esposa" || aParam === "dois" ? aParam : "homem";

  const [variant, setVariant] = useState<HeroVariant>(initialVariant);

  useIsoLayoutEffect(() => {
    if (aParam === "esposa" || aParam === "dois" || aParam === "homem") {
      setVariant(aParam);
      try {
        window.sessionStorage.setItem(HERO_VARIANT_STORAGE_KEY, aParam);
      } catch {
        // Ignora indisponibilidade de sessionStorage
      }
      return;
    }

    if (aParam === "unknown") {
      setVariant("homem");
      try {
        window.sessionStorage.setItem(HERO_VARIANT_STORAGE_KEY, "homem");
      } catch {
        // Ignora indisponibilidade de sessionStorage
      }
      return;
    }

    try {
      const saved = normalizeHeroVariant(window.sessionStorage.getItem(HERO_VARIANT_STORAGE_KEY));
      if (saved) {
        setVariant(saved);
      }
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }, [aParam]);

  useEffect(() => {
    const doc = document;
    const root = doc.documentElement;
    const reduzirMovimento =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const planos = doc.getElementById("planos");
    const topo = doc.getElementById("topo");
    const barra = doc.getElementById("bar");

    if (window.location.hash === "#planos") {
      root.classList.add("nocv");
    }

    const cleanups: Array<() => void> = [];

    // Carrosséis de imagens (idêntico ao comportamento original)
    if (!reduzirMovimento) {
      const faixas = doc.querySelectorAll<HTMLElement>("[data-mq]");
      faixas.forEach((faixa) => {
        if (faixa.classList.contains("on")) return;
        const trilho = faixa.firstElementChild;
        if (!trilho) return;
        const itens = Array.from(trilho.children);
        if (itens.length === 0) return;

        const largura = Number(faixa.getAttribute("data-w"));
        const segundos = Number(faixa.getAttribute("data-s"));
        const ecra = Math.max(window.screen.width, window.screen.height, window.innerWidth);
        const copias = Math.max(1, Math.ceil(ecra / (itens.length * largura)));

        const clonedNodes: Element[] = [];
        for (let i = 1; i < 2 * copias; i++) {
          itens.forEach((item) => {
            const clone = item.cloneNode(true) as Element;
            clone.setAttribute("aria-hidden", "true");
            clone.setAttribute("data-mq-clone", "true");
            clone.querySelectorAll("img").forEach((img) => {
              img.alt = "";
            });
            trilho.appendChild(clone);
            clonedNodes.push(clone);
          });
        }

        faixa.style.setProperty("--d", `${copias * itens.length * segundos}s`);
        faixa.classList.add("on");

        const onPointerDown = () => faixa.classList.add("hold");
        const onContextMenu = (e: Event) => e.preventDefault();
        faixa.addEventListener("pointerdown", onPointerDown);
        faixa.addEventListener("contextmenu", onContextMenu);

        cleanups.push(() => {
          faixa.classList.remove("on", "hold");
          faixa.style.removeProperty("--d");
          faixa.removeEventListener("pointerdown", onPointerDown);
          faixa.removeEventListener("contextmenu", onContextMenu);
          clonedNodes.forEach((node) => node.remove());
        });
      });

      if ("IntersectionObserver" in window) {
        const obsImg = new IntersectionObserver(
          (entradas) => {
            entradas.forEach((entrada) => {
              if (entrada.isIntersecting) {
                obsImg.unobserve(entrada.target);
                entrada.target.querySelectorAll("img").forEach((img) => {
                  img.loading = "eager";
                });
              }
            });
          },
          { rootMargin: "600px 0px" },
        );
        faixas.forEach((faixa) => obsImg.observe(faixa));
        cleanups.push(() => obsImg.disconnect());
      }

      const soltar = () => {
        faixas.forEach((faixa) => faixa.classList.remove("hold"));
      };
      const releaseEvents = ["pointerup", "pointercancel", "blur"] as const;
      releaseEvents.forEach((evt) => window.addEventListener(evt, soltar));
      cleanups.push(() => {
        releaseEvents.forEach((evt) => window.removeEventListener(evt, soltar));
      });
    }

    // Barra fixa e animações de entrada
    if ("IntersectionObserver" in window) {
      let topoVisivel = true;
      let planosVisiveis = false;
      const atualizarBarra = () => {
        barra?.classList.toggle("on", !topoVisivel && !planosVisiveis);
      };

      if (topo) {
        const obsTopo = new IntersectionObserver((entries) => {
          topoVisivel = entries[0]?.isIntersecting ?? false;
          atualizarBarra();
        });
        obsTopo.observe(topo);
        cleanups.push(() => obsTopo.disconnect());
      }

      if (planos) {
        const obsPlanos = new IntersectionObserver((entries) => {
          planosVisiveis = entries[0]?.isIntersecting ?? false;
          atualizarBarra();
        });
        obsPlanos.observe(planos);
        cleanups.push(() => obsPlanos.disconnect());
      }

      if (!reduzirMovimento) {
        const obsRv = new IntersectionObserver(
          (entradas) => {
            entradas.forEach((entrada) => {
              if (entrada.isIntersecting) {
                obsRv.unobserve(entrada.target);
                Array.from(entrada.target.children).forEach((child) => {
                  child.classList.remove("rv-h");
                });
              }
            });
          },
          { rootMargin: "0px 0px -6% 0px" },
        );

        doc.querySelectorAll(".cv").forEach((sec) => {
          if (sec.getBoundingClientRect().top >= window.innerHeight) {
            Array.from(sec.children).forEach((child) => {
              child.classList.add("rv", "rv-h");
            });
            obsRv.observe(sec);
          }
        });

        cleanups.push(() => obsRv.disconnect());
      }
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const hero = HERO_VARIANTS[variant];

  return (
    <>
      <svg aria-hidden="true" height="0" style={{ position: "absolute" } as CSSProperties} width="0">
        <symbol id="i-lock" viewBox="0 0 24 24">
          <path d="M12 1a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 8V6a3 3 0 0 1 6 0v3H9z" />
        </symbol>
      </svg>

      <main>
        {/* Secção 0: Hero */}
        <section className="hero" id="topo">
          <div className="wrap">
            <div className="hero-t">
              <p className="selo">{hero.eyebrow}</p>
              <h1>
                {hero.h1Prefix} <span className="hl">{hero.h1Highlight}</span>
              </h1>
            </div>
            <div className="hero-i">
              <WebpPicture
                alt="Livro 52 Encontros com Jesus para Homens, páginas dos encontros, tablet, celular e a gaveta com o Diário da Gaveta"
                fetchPriority="high"
                height={670}
                loading="eager"
                src="/images/52-encontros-mockup-hero.webp"
                width={1200}
              />
            </div>
            <ul className="chk cards">
              {hero.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <PlanAnchorCta label="QUERO MEUS 52 ENCONTROS" />
          </div>
        </section>

        {/* Secção 1: Veja por dentro (3 carrosséis infinitos + tabela) */}
        <section className="sec bge cv" id="d2">
          <div className="wrap">
            <h2>Veja por dentro um dos encontros que você vai receber</h2>
            <p className="ctr nar">
              Este é o <strong>Encontro 1: O Pai que Corre: Voltar para Casa de Verdade</strong>{" "}
              (Lucas 15:11-24), página por página. Os 52 seguem o mesmo padrão.
            </p>
          </div>

          <div className="mq" data-mq="" data-s="7" data-w="230">
            <ul aria-label="Páginas do Encontro 1" className="mq-t">
              {ENCONTRO_1_PAGINAS.map((img) => (
                <li key={img.src}>
                  <WebpPicture {...img} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mq mq-p" data-mq="" data-s="5" data-w="132">
            <ul aria-label="Capas de outros encontros" className="mq-t">
              {DEMOS_FAIXA_2.map((img) => (
                <li key={img.src}>
                  <WebpPicture {...img} />
                </li>
              ))}
            </ul>
          </div>

          <div className="mq mq-p rev" data-mq="" data-s="5" data-w="132">
            <ul aria-label="Mais capas de encontros" className="mq-t">
              {DEMOS_FAIXA_3.map((img) => (
                <li key={img.src}>
                  <WebpPicture {...img} />
                </li>
              ))}
            </ul>
          </div>

          <div className="wrap">
            <div className="nar mt2">
              <h3 className="ctr">Cada encontro já vem com o caminho pronto:</h3>
              <div className="tbl-w">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">Parte do encontro</th>
                      <th scope="col">O que ela resolve</th>
                      <th scope="col">Tempo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PARTES_ENCONTRO.map(([parte, resolve, tempo]) => (
                      <tr key={parte}>
                        <td>{parte}</td>
                        <td>{resolve}</td>
                        <td>{tempo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PlanAnchorCta label="QUERO MEUS 52 ENCONTROS" />
            </div>
          </div>
        </section>

        {/* Secção 2: Benefícios */}
        <section className="sec cv" id="d3">
          <div className="wrap">
            <h2>Por que este formato cabe em uma noite comum</h2>
            <div className="ben-g">
              <div className="ben-f">
                <WebpPicture
                  alt="Homem segurando o Encontro 43 impresso na sala, à noite, com o celular na gaveta"
                  height={1029}
                  src="/images/52-encontros-demo-7.webp"
                  width={768}
                />
              </div>
              <ul className="ben">
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M12 6.5V12l3.5 2" />
                  </svg>
                  <div>
                    <strong>Nada para preparar.</strong> O encontro está pronto. Você abre a página
                    da semana, lê e ora. Sem planejamento, sem pilha de leitura.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 6.5C10 4.8 7 4 3 4v15c4 0 7 .8 9 2.5 2-1.7 5-2.5 9-2.5V4c-4 0-7 .8-9 2.5zM12 6.5v15" />
                  </svg>
                  <div>
                    <strong>Uma cena, não um sermão.</strong> Cada encontro parte de um momento da
                    vida de Jesus. Dá para entender sem ter estudado teologia.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8ZM3 10h18l-2-4H5l-2 4Z" />
                    <path d="M9.5 14h5" />
                  </svg>
                  <div>
                    <strong>Termina em algo que se vê em casa.</strong> Um devocional comum acaba na
                    leitura. Este termina no Método da Gaveta: o celular guardado até de manhã.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <div>
                    <strong>Serve sozinho ou a dois.</strong> Cada encontro traz uma pergunta para
                    quem está sozinho e outra para quem está acompanhado.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect height="17" rx="2.5" width="18" x="3" y="4.5" />
                    <path d="M3 10h18M8 2.5v4M16 2.5v4M8 14.5h3M13 14.5h3M8 18h3" />
                  </svg>
                  <div>
                    <strong>Sem dívida de leitura.</strong> Se uma semana passou em branco, você
                    segue na próxima. Ninguém cobra, nada fica atrasado.
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Secção 3: Sua próxima noite */}
        <section className="sec nv key cv" id="d4">
          <div className="wrap nar ctr">
            <h2>
              Sua próxima noite já pode começar com o <span className="hl">Encontro 1</span>
            </h2>
            <p>
              Você não precisa esperar a segunda-feira nem o começo do mês. Escolha o plano e receba
              o acesso agora. Ainda hoje, faça este gesto simples:{" "}
              <strong>abra uma gaveta e deixe o celular lá dentro.</strong> O Encontro 1 começa por
              aí.
            </p>
            <PlanAnchorCta label="QUERO COMEÇAR ESTA NOITE" />
            <div className="frame">
              <WebpPicture
                alt="Primeira página do Encontro 1: O Pai que Corre: Voltar para Casa de Verdade"
                height={1029}
                src="/images/52-encontros-pagina-1.webp"
                width={768}
              />
            </div>
          </div>
        </section>

        {/* Secção 3b: Só visível com ?a=esposa */}
        {variant === "esposa" && (
          <section className="sec bge cv" id="sec3b">
            <div className="wrap nar">
              <h2>Um presente que não cobra nada dele</h2>
              <div className="gift-box">
                <p>
                  Nem todo convite precisa de conversa difícil. Você compra o{" "}
                  <strong>52 Encontros com Jesus para Homens</strong>, recebe o acesso no seu e-mail
                  e encaminha para ele, com um recado curto, como:{" "}
                  <em>
                    &ldquo;Achei isso e lembrei de você. Quando quiser, é só abrir a noite de
                    hoje.&rdquo;
                  </em>{" "}
                  Sem cobrança, sem prazo. Se ele topar, os encontros também são para fazer a dois.
                </p>
                <ol className="gift-steps">
                  <li>
                    <b aria-hidden="true">1</b>
                    <span>Compre pelo seu e-mail (ou coloque o e-mail dele no checkout).</span>
                  </li>
                  <li>
                    <b aria-hidden="true">2</b>
                    <span>Encaminhe o e-mail de acesso, ou compartilhe o link da área de membros.</span>
                  </li>
                  <li>
                    <b aria-hidden="true">3</b>
                    <span>
                      Se quiser, imprima o Encontro 1 e deixe na mesa de cabeceira com um bilhete
                      seu.
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          </section>
        )}

        {/* Secção 4: Ideal para quem */}
        <section className="sec bge cv" id="d5">
          <div className="wrap nar">
            <h2>Este material é ideal para você que deseja...</h2>
            <ul className="chk cards">
              <li>
                <strong>Terminar a noite com uma cena de Jesus</strong> em vez de mais uma rolagem de
                tela
              </li>
              <li>
                <strong>Orar em casa com uma frase pronta</strong>, sem precisar &quot;saber falar
                bonito&quot;
              </li>
              <li>
                <strong>Ter um momento semanal a dois</strong> com a sua esposa, sem discussão e sem
                cobrança
              </li>
              <li>
                <strong>Começar de novo sem culpa</strong>, mesmo que as últimas semanas tenham
                passado em branco
              </li>
              <li>
                <strong>Ler a Bíblia por cenas curtas</strong>, em cerca de 7 minutos, sem entrar
                em capítulos longos
              </li>
              <li>
                <strong>Presentear o marido ou a esposa</strong> com um caminho simples, sem sermão
              </li>
              <li>
                <strong>Ter um ano inteiro de noites marcadas</strong> e parar de pensar
                &quot;amanhã eu começo&quot;
              </li>
            </ul>
          </div>
        </section>

        {/* Secção 5: Tudo o que você recebe (com Faixa 4 do Guia da Gaveta) */}
        <section className="sec cv" id="d6">
          <div className="wrap">
            <h2>Veja tudo o que você recebe</h2>
            <div className="nar">
              <div className="card split">
                <div className="split-i">
                  <WebpPicture
                    alt="52 Encontros com Jesus para Homens, com as páginas dos encontros, o tablet, o app 52 Encontros no celular e a gaveta com o Diário da Gaveta"
                    height={670}
                    src="/images/cartao-52-encontros-app.webp"
                    width={1200}
                  />
                </div>
                <div>
                  <h3>52 Encontros Prontos (1 por semana, 1 ano completo)</h3>
                  <p className="mt">
                    Cada encontro tem 2 páginas: a cena de Jesus recontada, versículo-chave, 1
                    pergunta, oração escrita, frase da semana e o Método da Gaveta. Tudo também no
                    app 52 Encontros no seu celular, com cronômetro de 7 minutos e Diário da Gaveta.
                  </p>
                </div>
              </div>

              <p className="mt2">
                <strong>Veja os 52 temas:</strong>
              </p>
              <details className="acc">
                <summary>Ver os 52 encontros</summary>
                <div className="cyc">
                  {CICLOS_ENCONTROS.map((ciclo) => (
                    <CicloDetails key={ciclo.titulo} {...ciclo} />
                  ))}
                </div>
              </details>

              <h3 className="mt2 ctr">Guia da Gaveta: como começar em 10 minutos (12 páginas)</h3>
              <p className="mt ctr">
                O manual curto que acompanha os encontros. Mesmo quem nunca orou em voz alta
                consegue começar na primeira noite.
              </p>
            </div>
          </div>

          <div className="mq" data-mq="" data-s="7" data-w="230">
            <ul aria-label="Páginas do Guia da Gaveta" className="mq-t">
              {GUIA_PAGINAS.map((img) => (
                <li key={img.src}>
                  <WebpPicture {...img} />
                </li>
              ))}
            </ul>
          </div>

          <div className="wrap">
            <div className="nar mt2">
              <p>
                <strong>Dentro do Guia:</strong>
              </p>
              <ul className="chk cards">
                <li>
                  <strong>A primeira noite, pronta</strong>: o Encontro 1 roteirizado minuto a minuto,
                  com <strong>as palavras exatas para começar</strong>, mesmo que você nunca tenha
                  orado em voz alta
                </li>
                <li>
                  <strong>A gaveta que funciona de verdade</strong>: onde deixar o celular, como
                  trocar o alarme do telefone por <strong>um despertador comum</strong> e{" "}
                  <strong>o que fazer nos primeiros 3 dias</strong>, quando a mão procura a tela
                </li>
                <li>
                  <strong>Mapa das 52 semanas</strong>: para cada encontro,{" "}
                  <strong>um objeto para colocar na mesa</strong> (bacia e toalha, rede, pão,
                  lanterna) e <strong>a pergunta que abre a conversa</strong>
                </li>
                <li>
                  <strong>Os 5 passos do encontro explicados</strong>: a cena, o versículo-chave, a
                  pergunta, a oração e a gaveta, com <strong>erros comuns</strong> e{" "}
                  <strong>falas prontas</strong> para começar
                </li>
                <li>
                  <strong>&quot;O encontro certo para a hora certa&quot;</strong>: qual usar quando
                  a semana foi pesada, <strong>depois de uma discussão</strong>, com culpa, cansado
                  ou com problema de dinheiro
                </li>
                <li>
                  <strong>3 formas de usar</strong>: <strong>sozinho</strong>,{" "}
                  <strong>a dois com a esposa</strong> ou{" "}
                  <strong>em família com os filhos</strong>, e o que muda em cada uma
                </li>
                <li>
                  <strong>Quando a noite não sai como planejado</strong>: cansaço, visita em casa,
                  viagem, semana em branco. <strong>Como retomar sem culpa</strong>
                </li>
                <li>
                  <strong>O Pacto da Gaveta</strong>: <strong>7 combinados simples</strong> para ler
                  e assinar no primeiro encontro
                </li>
                <li>
                  <strong>Quando o celular chama de volta</strong>: o que fazer com{" "}
                  <strong>a notificação &quot;urgente&quot;</strong>, o trabalho que invade a noite e
                  a vontade de &quot;só dar uma olhada&quot;
                </li>
                <li>
                  <strong>Fichas para imprimir</strong>: a ficha do encontro e{" "}
                  <strong>um marcador para acompanhar as 52 semanas</strong>
                </li>
              </ul>
              <PlanAnchorCta label="QUERO MEUS 52 ENCONTROS" />
            </div>
          </div>
        </section>

        {/* Secção 6: Bônus */}
        <section className="sec bge cv" id="d7">
          <div className="wrap">
            <h2>
              Não para por aí: no Plano Ano Completo{" "}
              <span className="hl">você também recebe 3 bônus exclusivos</span>
            </h2>
            <div className="bonus-all">
              <WebpPicture
                alt="Os 3 bônus juntos: 30 Conversas que Todo Homem Adia em Casa, Raio-X da Casa e Encontros no App + Atualizações no E-mail"
                height={373}
                src="/images/52-encontros-bonus-conjunto.webp"
                width={669}
              />
            </div>

            <div className="bonus-g">
              <article className="bonus">
                <span className="bb">BÔNUS 1</span>
                <div className="bonus-i">
                  <WebpPicture
                    alt="Livro 30 Conversas que Todo Homem Adia em Casa, com as folhas dos 3 níveis (Confessar, Consertar e Voltar) e um tablet com um roteiro de conversa"
                    height={373}
                    src="/images/52-encontros-bonus-1-30-conversas.webp"
                    width={669}
                  />
                </div>
                <h3>30 Conversas que Todo Homem Adia em Casa</h3>
                <p>
                  <strong>Ele chega em casa, diz &apos;tá tudo bem&apos;... e se tranca no celular.</strong>{" "}
                  A dívida que não fecha e que ela nem sabe. A pornografia escondida numa aba aberta.
                  Os olhos presos em outras mulheres na tela, enquanto{" "}
                  <strong>a mulher que espera por ele dorme sozinha do outro lado da cama</strong>.
                  O filho chama, e ouve &apos;já vou&apos;. Um &apos;já vou&apos; que nunca chega.
                </p>
                <p>
                  <strong>Em muita casa é assim. E quase nenhum homem tem coragem de falar.</strong>
                </p>
                <p>
                  Aqui estão <strong>30 roteiros prontos para abrir essas conversas</strong>: com
                  Deus, com a esposa e com os filhos. Com a Bíblia na mão, sem expor ninguém e sem
                  improvisar. 3 níveis: <strong>Confessar</strong> (o que está escondido),{" "}
                  <strong>Consertar</strong> (a esposa e o dinheiro) e <strong>Voltar</strong> (os
                  filhos e a casa).
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 2</span>
                <div className="bonus-i">
                  <WebpPicture
                    alt="Telas do Raio-X da Casa no celular: uma pergunta do teste, a tela inicial do teste privado e o resultado com as áreas e o encontro recomendado"
                    height={373}
                    src="/images/52-encontros-bonus-2-raio-x.webp"
                    width={669}
                  />
                </div>
                <h3>Raio-X da Casa (teste privado, só você vê)</h3>
                <p>
                  <strong>Ele acha que está tudo sob controle.</strong> Até o dia em que a esposa
                  para de perguntar como foi o dia. Até o filho parar de chamar.{" "}
                  <strong>A distância não chega de uma vez. Chega uma noite de cada vez.</strong>
                </p>
                <p>
                  Este teste rápido você responde sozinho, no app, e{" "}
                  <strong>ninguém vê o resultado além de você</strong>. No final, aparece{" "}
                  <strong>onde a sua casa está mais longe de você</strong>: casamento, filhos,
                  dinheiro, olhar, oração e tela à noite. E também{" "}
                  <strong>por qual encontro e qual conversa começar ainda esta semana</strong>.
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 3</span>
                <div className="bonus-i">
                  <WebpPicture
                    alt="Celular com o app 52 Encontros aberto no encontro da semana, com o cronômetro de 7 minutos, e uma caixa de e-mail com a mensagem Seu encontro da semana chegou e o PDF em anexo"
                    height={373}
                    src="/images/52-encontros-bonus-3-app-email.webp"
                    width={669}
                  />
                </div>
                <h3>Encontros no App + Atualizações no E-mail</h3>
                <p>
                  <strong>
                    O celular que hoje rouba as suas noites vai passar a trabalhar a seu favor.
                  </strong>{" "}
                  É nele que o encontro da semana se abre, com o cronômetro de 7 minutos e o Diário
                  da Gaveta. Quando acaba,{" "}
                  <strong>ele vai para a gaveta, e você fica com quem importa.</strong>
                </p>
                <p>
                  Tudo chega no seu e-mail e fica guardado no app 52 Encontros, sem procurar nada.
                  Quando sair encontro novo, material de apoio ou atualização,{" "}
                  <strong>ele aparece no app e no seu e-mail, sem custo extra.</strong>
                </p>
              </article>
            </div>

            <div className="res nv nar">
              <p>
                <strong>
                  Tudo o que você levaria meses para montar sozinho, pronto para esta noite:
                </strong>
              </p>
              <p>
                52 encontros prontos + Guia da Gaveta + 30 Conversas que Todo Homem Adia em Casa +
                Raio-X da Casa + encontros no app e atualizações no e-mail.{" "}
                <strong>
                  Sem sermão. Sem improviso. Só 7 minutos, o celular na gaveta e a sua casa de
                  volta.
                </strong>
              </p>
            </div>
          </div>
        </section>

        {/* Secção 7: Planos */}
        <section className="sec cv" id="planos">
          <div className="wrap">
            <h2>Escolha o seu plano</h2>
            <div className="plans">
              <article className="plan plan-b">
                <h3>PLANO BÁSICO</h3>
                <p className="plan-s">
                  <strong>6 meses de encontros</strong>
                </p>
                <div className="plan-i">
                  <WebpPicture
                    alt="Plano Básico: 26 encontros e o Guia da Gaveta, sem bônus"
                    height={373}
                    src="/images/52-encontros-plano-basico.webp"
                    width={669}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>26 Encontros Prontos</strong> (encontros 1 a 26: Ciclos 1 e 2)
                  </li>
                  <li>Guia da Gaveta completo</li>
                  <li>Acesso por e-mail e área de membros</li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Encontros 27 a 52
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 1: 30 Conversas que Todo Homem Adia em Casa
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 2: Raio-X da Casa
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 3: Encontros no App + Atualizações no E-mail
                  </li>
                </ul>
                <p className="price">
                  <small>R$</small>17,90
                </p>
                <p className="per">pagamento único · menos de R$0,70 por encontro</p>
                <div className="cta">
                  <a
                    className="buy alt"
                    data-plan="basico"
                    href={CHECKOUT_LINKS.basico}
                    onClick={(event) => handleCheckoutClick(event, "basico")}
                  >
                    QUERO O PLANO BÁSICO
                  </a>
                </div>
                <SecurityMicro text="Acesso imediato · Compra segura · Pix ou cartão" />
                <a className="up" href="#plano-completo">
                  <strong>Atenção:</strong> tem uma opção mais completa{" "}
                  <span className="up-m">logo abaixo</span>
                  <span className="up-d">logo ao lado</span>
                </a>
              </article>

              <article className="plan plan-c" id="plano-completo">
                <span className="tag">RECOMENDADO</span>
                <h3>PLANO COMPLETO</h3>
                <p className="plan-s">
                  <strong>1 ano inteiro de encontros: 52 semanas</strong>
                </p>
                <div className="plan-i">
                  <WebpPicture
                    alt="Plano Completo: os 52 encontros, o Guia da Gaveta e os 3 bônus"
                    height={373}
                    src="/images/52-encontros-plano-completo.webp"
                    width={669}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>52 Encontros Prontos</strong>: 1 por semana, o ano todo
                  </li>
                  <li>Guia da Gaveta completo</li>
                  <li>
                    <strong>Bônus 1:</strong> 30 Conversas que Todo Homem Adia em Casa
                  </li>
                  <li>
                    <strong>Bônus 2:</strong> Raio-X da Casa (teste privado)
                  </li>
                  <li>
                    <strong>Bônus 3:</strong> Encontros no App + Atualizações no E-mail, sem custo
                    extra
                  </li>
                  <li>Acesso por e-mail e área de membros</li>
                </ul>
                <div className="val">
                  <p className="price">
                    <small>R$</small>27,90
                  </p>
                  <p className="per">pagamento único · cerca de R$0,54 por encontro</p>
                </div>
                <div className="cta">
                  <a
                    className="buy"
                    data-plan="completo"
                    href={CHECKOUT_LINKS.completo}
                    onClick={(event) => handleCheckoutClick(event, "completo")}
                  >
                    QUERO O PLANO COMPLETO
                  </a>
                </div>
                <SecurityMicro text="Acesso imediato · Compra segura · Pix ou cartão" />
              </article>
            </div>
          </div>
        </section>

        {/* Secção 8: Garantia */}
        <section className="sec bge cv" id="gar">
          <div className="wrap nar">
            <div className="gar">
              <svg aria-label="Selo de garantia de 15 dias" role="img" viewBox="0 0 124 124">
                <defs>
                  <linearGradient id="gs" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#f7e3a1" />
                    <stop offset=".55" stopColor="#d4a64a" />
                    <stop offset="1" stopColor="#8a621d" />
                  </linearGradient>
                  <g id="lau">
                    <path
                      d="M55.7 106.6A45 45 0 0 1 36.8 24.7"
                      fill="none"
                      stroke="#d4a64a"
                      strokeWidth=".9"
                    />
                    <path
                      d="M52.6 106Q48 105.1 44.8 108.6Q49.5 109.5 52.6 106zM52.6 106Q51.1 101.6 46.6 100.5Q48.1 105 52.6 106zM40.7 101.6Q36.5 99.5 32.5 101.9Q36.7 104.1 40.7 101.6zM40.7 101.6Q40.5 96.9 36.4 94.7Q36.6 99.4 40.7 101.6zM30.5 94.1Q27.1 90.8 22.5 92Q25.9 95.3 30.5 94.1zM30.5 94.1Q31.6 89.5 28.3 86.2Q27.1 90.8 30.5 94.1zM22.7 84Q20.4 79.9 15.7 79.8Q18 83.9 22.7 84zM22.7 84Q25.1 79.9 22.8 75.8Q20.5 79.9 22.7 84zM18.2 72.1Q17 67.6 12.6 66.1Q13.7 70.7 18.2 72.1zM18.2 72.1Q21.6 68.9 20.6 64.3Q17.2 67.5 18.2 72.1zM17.1 59.4Q17.3 54.8 13.4 52.1Q13.2 56.8 17.1 59.4zM17.1 59.4Q21.2 57.3 21.6 52.6Q17.4 54.8 17.1 59.4zM19.6 47Q21.1 42.5 18.1 38.9Q16.6 43.4 19.6 47zM19.6 47Q24.2 46.1 25.8 41.7Q21.2 42.6 19.6 47zM25.5 35.7Q28.2 31.9 26.3 27.6Q23.6 31.4 25.5 35.7zM25.5 35.7Q30.2 36.1 33 32.3Q28.3 31.9 25.5 35.7zM34.3 26.5Q38 23.6 37.4 18.9Q33.7 21.9 34.3 26.5zM34.3 26.5Q38.7 28.2 42.4 25.4Q38 23.7 34.3 26.5z"
                      fill="#d4a64a"
                    />
                  </g>
                </defs>
                <circle cx="62" cy="62" fill="url(#gs)" r="61" />
                <circle cx="62" cy="62" fill="#111a2e" r="56.5" />
                <circle cx="62" cy="62" fill="none" r="54" stroke="#d4a64a" strokeWidth=".8" />
                <use href="#lau" />
                <use href="#lau" transform="matrix(-1 0 0 1 124 0)" />
                <g
                  fill="#f7e3a1"
                  fontFamily="Cinzel Num,Cinzel,Georgia,serif"
                  fontWeight="700"
                  textAnchor="middle"
                >
                  <text fontSize="7.6" letterSpacing=".6" x="62.3" y="42.5">
                    GARANTIA
                  </text>
                  <text fontSize="36" x="62" y="74">
                    15
                  </text>
                  <text fontSize="9.5" letterSpacing=".8" x="62.4" y="87">
                    DIAS
                  </text>
                </g>
              </svg>
              <h3>GARANTIA DE 15 DIAS</h3>
              <p>
                Abra o Guia da Gaveta, faça o Encontro 1 e deixe o celular na gaveta uma noite. Se
                achar que o material não é para você, peça o reembolso em até 15 dias e devolvemos
                100% do valor, sem perguntas e sem burocracia.
              </p>
            </div>
          </div>
        </section>

        {/* Secção 9: Como é o acesso */}
        <section className="sec cv" id="ace">
          <div className="wrap">
            <h2>COMO É O ACESSO</h2>
            <ol className="steps">
              <li>
                <b aria-hidden="true">I</b>
                <span>
                  Você escolhe o plano e finaliza a compra pelo Pix ou cartão, em ambiente seguro da
                  Cakto.
                </span>
              </li>
              <li>
                <b aria-hidden="true">II</b>
                <span>
                  Na hora, recebe no <strong>e-mail</strong> o acesso à área de membros e aos PDFs do{" "}
                  <strong>52 Encontros com Jesus para Homens</strong>. No{" "}
                  <strong>Plano Completo</strong>, também recebe tudo no{" "}
                  <strong>app 52 Encontros</strong> e as atualizações no e-mail.
                </span>
              </li>
              <li>
                <b aria-hidden="true">III</b>
                <span>Imprima ou abra no celular, faça o Encontro 1 e feche a gaveta hoje à noite.</span>
              </li>
            </ol>

            <div className="nar">
              <p className="support-note">
                Pagamento aprovado, acesso por e-mail e área de membros em segundos. Se algo não
                chegar, confira o spam ou escreva para {LEGAL_CONFIG.emailSuporte} (respondemos em{" "}
                {LEGAL_CONFIG.prazoResposta}).
              </p>
            </div>

            <PlanAnchorCta label="QUERO MEUS 52 ENCONTROS" />
          </div>
        </section>

        {/* Secção 9b: Depoimentos (desativada por padrão até haver depoimentos reais) */}
        {SHOW_TESTIMONIALS && <section aria-hidden="true" className="sec bge cv" id="depoimentos" />}

        {/* Secção 10: FAQ */}
        <section className="sec bge cv" id="d9">
          <div className="wrap nar faq">
            <h2>Perguntas frequentes</h2>
            {FAQ_ITENS.map(([pergunta, resposta]) => (
              <details key={pergunta}>
                <summary>{pergunta}</summary>
                <p>{resposta}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap nar">
          <p className="legal">
            © 2026 · 52 Encontros com Jesus para Homens · Todos os direitos reservados · Material de
            apoio devocional. Não substitui orientação pastoral, aconselhamento profissional nem
            tratamento de saúde.
            <br />
            {LEGAL_CONFIG.responsavel} · Contato: {LEGAL_CONFIG.emailSuporte}
          </p>
          <div className="legal-links">
            <Link to="/termos-de-uso">Termos de uso</Link>
            <Link to="/politica-de-privacidade">Política de privacidade</Link>
          </div>
        </div>
      </footer>

      <div className="bar" id="bar">
        <p>52 Encontros com Jesus + guia + 3 bônus</p>
        <a className="buy" href="#planos" onClick={scrollToPlanos}>
          QUERO AGORA
        </a>
      </div>
    </>
  );
}
