import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";

import {
  CAPAS_ESTUDOS_LINHA_1,
  CAPAS_ESTUDOS_LINHA_2,
  CICLOS_ESTUDOS,
  ESTUDO_1_PAGINAS,
  FAQ_ITENS,
  GUIA_LIDER_PAGINAS,
  PARTES_ESTUDO,
  type ResponsiveImage,
} from "@/data/landing-data";

// Preencha os links abaixo para ligar os botões ao checkout.
const LINKS_CHECKOUT: Record<"basico" | "completo", string> = {
  basico: "[LINK_CAKTO_BASICO]",
  completo: "[LINK_CAKTO_COMPLETO]",
};

export const Route = createFileRoute("/")({
  component: Index,
});

function ResponsivePicture({
  img,
  loading = "lazy",
  fetchPriority,
}: {
  img: ResponsiveImage;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}) {
  return (
    <picture>
      <source sizes={img.sizes} srcSet={img.avifSrcSet} type="image/avif" />
      <source sizes={img.sizes} srcSet={img.webpSrcSet} type="image/webp" />
      <img
        alt={img.alt}
        decoding="async"
        fetchPriority={fetchPriority}
        height={img.height}
        loading={loading}
        src={img.src}
        width={img.width}
      />
    </picture>
  );
}

function SecurityMicro() {
  return (
    <p className="micro">
      <svg aria-hidden="true">
        <use href="#i-lock" />
      </svg>
      <span>Acesso imediato · Compra segura</span>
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

function PlanAnchorCta({ label }: { label: string }) {
  return (
    <>
      <div className="cta buy-w">
        <a className="buy" href="#planos" onClick={scrollToPlanos}>
          {label}
        </a>
      </div>
      <SecurityMicro />
    </>
  );
}

function CicloDetails({
  titulo,
  start,
  defaultOpen,
  estudos,
}: (typeof CICLOS_ESTUDOS)[number]) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      open={open}
    >
      <summary>{titulo}</summary>
      <ol start={start}>
        {estudos.map(([tema, ref]) => (
          <li key={tema}>
            {tema} <span>{ref}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}
function openCheckout(plano: "basico" | "completo") {
  const link = LINKS_CHECKOUT[plano];
  if (link && link.startsWith("http")) {
    const params = window.location.search
      ? (link.includes("?") ? "&" : "?") + window.location.search.slice(1)
      : "";
    window.location.href = link + params;
  }
}

function Index() {
  useEffect(() => {
    const doc = document;
    const root = doc.documentElement;
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const planos = doc.getElementById("planos");
    const topo = doc.getElementById("topo");
    const barra = doc.getElementById("bar");

    if (window.location.hash === "#planos") {
      root.classList.add("nocv");
    }

    const cleanups: Array<() => void> = [];

    // Carrosséis de imagens
    if (!reduceMotion) {
      const faixas = doc.querySelectorAll<HTMLElement>("[data-mq]");
      faixas.forEach((faixa) => {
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

      if (!reduceMotion) {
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

  return (
    <>
      <svg aria-hidden="true" height="0" style={{ position: "absolute" } as CSSProperties} width="0">
        <symbol id="i-lock" viewBox="0 0 24 24">
          <path d="M12 1a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 8V6a3 3 0 0 1 6 0v3H9z" />
        </symbol>
      </svg>

      <main>
        <section className="hero" id="topo">
          <div className="wrap">
            <div className="hero-t">
              <p className="selo">ESTUDOS BÍBLICOS · LIDERANÇA CRISTÃ DE HOMENS</p>
              <h1>
                52 Estudos Bíblicos Prontos para Quem Lidera Homens na Igreja, Baseados em{" "}
                <span className="hl">Cenas da Vida de Jesus</span>
              </h1>
            </div>
            <div className="hero-i">
              <ResponsivePicture
                fetchPriority="high"
                img={{
                  avifSrcSet:
                    "/assets/mockup-1-hero-principal-768.ee21feff00.avif 768w, /assets/mockup-1-hero-principal-1200.bbeb90ca46.avif 1200w",
                  webpSrcSet: "/assets/mockup-1-hero-principal-768.6fc941d714.webp 768w",
                  src: "/assets/mockup-1-hero-principal-768.6fc941d714.webp",
                  sizes: "(min-width:1000px) 560px, 78vw",
                  alt: "Livro com os 52 Estudos Bíblicos, Guia do Líder, estudos impressos, tablet e celular mostrando o material",
                  width: 1376,
                  height: 768,
                }}
                loading="eager"
              />
            </div>
            <ul className="chk cards">
              <li>52 estudos completos de 4 páginas, prontos para imprimir ou usar no celular</li>
              <li>
                Cada estudo parte de uma cena real de Jesus: a toalha, a tempestade, o deserto, a
                cruz
              </li>
              <li>
                Use como <strong>pregação no culto de homens</strong> ou como estudo no grupo, na
                célula e no discipulado
              </li>
              <li>Funciona em 30, 60 ou 90 minutos, com a igreja cheia ou com um homem só</li>
              <li>Você não precisa ser pastor nem ter feito teologia</li>
            </ul>
            <PlanAnchorCta label="QUERO OS 52 ESTUDOS PRONTOS" />
          </div>
        </section>

        <section className="sec bge cv" id="d2">
          <div className="wrap">
            <h2>Veja por dentro um dos estudos que você vai receber</h2>
            <p className="ctr nar">
              Este é o <strong>Estudo 1: Liderar é Servir</strong> (João 13:1-17), página por
              página. Os 52 seguem o mesmo padrão.
            </p>
          </div>
          <div className="mq" data-mq="" data-s="7" data-w="230">
            <ul aria-label="Páginas do Estudo 1" className="mq-t">
              {ESTUDO_1_PAGINAS.map((img) => (
                <li key={img.src}>
                  <ResponsivePicture img={img} />
                </li>
              ))}
            </ul>
          </div>
          <div className="mq mq-p" data-mq="" data-s="5" data-w="132">
            <ul aria-label="Capas de outros estudos" className="mq-t">
              {CAPAS_ESTUDOS_LINHA_1.map((img) => (
                <li key={img.src}>
                  <ResponsivePicture img={img} />
                </li>
              ))}
            </ul>
          </div>
          <div className="mq mq-p rev" data-mq="" data-s="5" data-w="132">
            <ul aria-label="Mais capas de estudos" className="mq-t">
              {CAPAS_ESTUDOS_LINHA_2.map((img) => (
                <li key={img.src}>
                  <ResponsivePicture img={img} />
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
                      <th scope="col">Parte do estudo</th>
                      <th scope="col">O que ela resolve no encontro</th>
                      <th scope="col">Tempo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PARTES_ESTUDO.map(([parte, descricao, tempo]) => (
                      <tr key={parte}>
                        <td>{parte}</td>
                        <td>{descricao}</td>
                        <td>{tempo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PlanAnchorCta label="QUERO OS 52 ESTUDOS PRONTOS" />
            </div>
          </div>
        </section>

        <section className="sec cv" id="d3">
          <div className="wrap">
            <h2>Por que líderes de homens estão usando esses estudos</h2>
            <div className="ben-g">
              <div className="ben-f">
                <ResponsivePicture
                  img={{
                    avifSrcSet:
                      "/assets/demonstrativo-7-480.88777705da.avif 480w, /assets/demonstrativo-7-768.06d5a84e4e.avif 768w",
                    webpSrcSet: "/assets/demonstrativo-7-768.39cbb87cea.webp 768w",
                    src: "/assets/demonstrativo-7-768.39cbb87cea.webp",
                    sizes: "(min-width:1000px) 460px, (min-width:768px) 40vw, 100vw",
                    alt: "Homem segurando o Estudo 20 impresso em uma sala com cadeiras e Bíblias abertas",
                    width: 896,
                    height: 1200,
                  }}
                />
              </div>
              <ul className="ben">
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M12 6.5V12l3.5 2" />
                  </svg>
                  <div>
                    <strong>Fim do sábado à noite preparando estudo ou pregação.</strong> O conteúdo
                    está pronto. Seu tempo vai para orar pelos homens, não para montar material.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect height="11.5" rx="3" width="6" x="9" y="2.5" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" />
                  </svg>
                  <div>
                    <strong>Do púlpito à roda de conversa.</strong> A mesma cena de Jesus vira
                    mensagem no culto de homens ou estudo em grupo. Você escolhe o formato.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M12 6.5C10 4.8 7 4 3 4v15c4 0 7 .8 9 2.5 2-1.7 5-2.5 9-2.5V4c-4 0-7 .8-9 2.5zM12 6.5v15" />
                  </svg>
                  <div>
                    <strong>Tudo amarrado na Bíblia.</strong> Cada princípio traz o versículo. O
                    grupo confere no texto e você não fica refém de opinião.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z" />
                    <path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" />
                  </svg>
                  <div>
                    <strong>Os homens falam.</strong> Perguntas pensadas para homem: diretas,
                    práticas, sobre casa, trabalho e igreja. Sem constrangimento.
                  </div>
                </li>
                <li>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <rect height="17" rx="2.5" width="18" x="3" y="4.5" />
                    <path d="M3 10h18M8 2.5v4M16 2.5v4M8 14.5h3M13 14.5h3M8 18h3" />
                  </svg>
                  <div>
                    <strong>Um ano planejado.</strong> Você sabe o que vai ensinar em cada semana,
                    de janeiro a dezembro, e o grupo cresce com começo, meio e fim.
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="sec nv key cv" id="d4">
          <div className="wrap nar ctr">
            <h2>
              Seu próximo encontro já pode começar com o <span className="hl">Estudo 1</span>
            </h2>
            <p>
              Você não precisa esperar o ano virar nem montar um planejamento do zero. Escolha o
              plano e receba o material agora. No próximo culto de homens ou encontro do grupo,
              coloque <strong>uma bacia e uma toalha à frente</strong>. O Estudo 1 começa por aí.
            </p>
            <PlanAnchorCta label="QUERO COMEÇAR NO PRÓXIMO ENCONTRO" />
            <div className="frame">
              <ResponsivePicture
                img={{
                  avifSrcSet: "/assets/estudo-1-pagina-1-768.89fee66547.avif 768w",
                  webpSrcSet: "/assets/estudo-1-pagina-1-768.a71d9fb29c.webp 768w",
                  src: "/assets/estudo-1-pagina-1-768.a71d9fb29c.webp",
                  sizes: "250px",
                  alt: "Primeira página do Estudo 1: Liderar é Servir",
                  width: 896,
                  height: 1200,
                }}
              />
            </div>
          </div>
        </section>

        <section className="sec bge cv" id="d5">
          <div className="wrap nar">
            <h2>Este material é ideal para você que deseja...</h2>
            <ul className="chk cards">
              <li>
                <strong>Ministrar no culto de homens</strong> da sua igreja com uma mensagem bíblica
                pronta, baseada numa cena de Jesus
              </li>
              <li>
                Liderar o <strong>grupo de homens, a célula ou a classe masculina</strong> com um
                conteúdo sério e bíblico
              </li>
              <li>
                <strong>Começar um grupo de homens</strong> e não sabe por onde começar
              </li>
              <li>
                <strong>Discipular um homem</strong> de perto, em dupla, toda semana
              </li>
              <li>
                Conduzir <strong>café de homens, retiro ou encontro de sábado</strong> sem
                improvisar
              </li>
              <li>
                Fazer o <strong>culto doméstico</strong> com esposa e filhos usando as cenas de
                Jesus
              </li>
              <li>
                Ter <strong>um ano inteiro de conteúdo</strong> e parar de pensar &quot;o que eu vou
                ensinar essa semana?&quot;
              </li>
            </ul>
          </div>
        </section>

        <section className="sec cv" id="d6">
          <div className="wrap">
            <h2>Veja tudo o que você recebe</h2>
            <div className="nar">
              <div className="card split">
                <div className="split-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet:
                        "/assets/mockup-1-hero-principal-768.ee21feff00.avif 768w, /assets/mockup-1-hero-principal-1200.bbeb90ca46.avif 1200w",
                      webpSrcSet: "/assets/mockup-1-hero-principal-768.6fc941d714.webp 768w",
                      src: "/assets/mockup-1-hero-principal-768.6fc941d714.webp",
                      sizes: "(min-width:768px) 380px, 100vw",
                      alt: "Os 52 Estudos Bíblicos e o Guia do Líder, lado a lado",
                      width: 1376,
                      height: 768,
                    }}
                  />
                </div>
                <div>
                  <h3>52 Estudos Bíblicos Prontos (1 por semana, 1 ano completo)</h3>
                  <p className="mt">
                    Cada estudo tem 4 páginas: cena, versículo-chave, 3 princípios, aprofundamento,
                    aplicação em casa/trabalho/igreja, 4 perguntas, desafio da semana, oração e
                    anotações.
                  </p>
                </div>
              </div>

              <p className="mt2">
                <strong>Veja os 52 temas:</strong>
              </p>
              <details className="acc">
                <summary>Ver os 52 estudos</summary>
                <div className="cyc">
                  {CICLOS_ESTUDOS.map((ciclo) => (
                    <CicloDetails key={ciclo.titulo} {...ciclo} />
                  ))}
                </div>
              </details>

              <h3 className="mt2 ctr">Guia do Líder: como conduzir cada encontro (36 páginas)</h3>
              <p className="mt ctr">
                O manual que acompanha os estudos. Mesmo quem nunca liderou consegue conduzir o
                primeiro encontro em 15 minutos de leitura.
              </p>
            </div>
          </div>

          <div className="mq" data-mq="" data-s="7" data-w="230">
            <ul aria-label="Páginas do Guia do Líder" className="mq-t">
              {GUIA_LIDER_PAGINAS.map((img) => (
                <li key={img.src}>
                  <ResponsivePicture img={img} />
                </li>
              ))}
              <li>
                <div className="ph" style={{ aspectRatio: "595/841" }}>
                  <span className="ph-t">O Estudo Certo para a Hora Certa</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="wrap">
            <div className="nar mt2">
              <p>
                <strong>Dentro do Guia:</strong>
              </p>
              <ul className="chk cards">
                <li>
                  <strong>Encontro-modelo minuto a minuto</strong>: o roteiro completo da semana 1,
                  com o que fazer e o que dizer
                </li>
                <li>
                  <strong>Mapa das 52 semanas</strong>: para cada estudo,{" "}
                  <strong>um objeto para colocar na mesa</strong> (bacia e toalha, remo, rede vazia,
                  pregos) e <strong>a pergunta que abre a conversa</strong>
                </li>
                <li>
                  <strong>As 10 partes do estudo explicadas</strong>, com passos, erros comuns e{" "}
                  <strong>falas prontas</strong> para o líder
                </li>
                <li>
                  <strong>12 dinâmicas para o grupo</strong>: leitura em vozes, caça aos verbos,
                  objeto na mesa, estudo em caminhada e outras
                </li>
                <li>
                  <strong>&quot;O estudo certo para a hora certa&quot;</strong>: qual estudo usar
                  quando o homem está cansado, com culpa, tentado, de luto, com problema de dinheiro
                  ou em conflito
                </li>
                <li>
                  <strong>4 séries prontas</strong>, incluindo{" "}
                  <strong>um retiro de fim de semana em 4 sessões</strong>
                </li>
                <li>
                  <strong>7 formatos de uso</strong>: 60 min, 90 min à mesa, 30 min no café da
                  manhã, em dupla, com a família, a distância e{" "}
                  <strong>em classe grande ou culto de homens</strong> (cena e princípios
                  ministrados à frente, perguntas em mesas menores)
                </li>
                <li>
                  <strong>O Pacto do Grupo</strong>: 7 combinados bíblicos para ler e assinar no
                  primeiro encontro
                </li>
                <li>
                  <strong>Quando o encontro sai do trilho</strong>: o que fazer com quem fala
                  demais, com o calado e com quem quer debater tudo
                </li>
                <li>
                  <strong>Forme o próximo líder</strong> e <strong>fichas para imprimir</strong>
                </li>
              </ul>
              <PlanAnchorCta label="QUERO OS 52 ESTUDOS PRONTOS" />
            </div>
          </div>
        </section>

        <section className="sec bge cv" id="d7">
          <div className="wrap">
            <h2>Não para por aí: no Plano Ano Completo você também recebe 3 bônus exclusivos</h2>
            <div className="bonus-all">
              <ResponsivePicture
                img={{
                  avifSrcSet: "/assets/mockup-2-bonus-geral-669.0415960b6f.avif 669w",
                  webpSrcSet: "/assets/mockup-2-bonus-geral-669.4a35c2f22c.webp 669w",
                  src: "/assets/mockup-2-bonus-geral-669.4a35c2f22c.webp",
                  sizes: "(min-width:768px) 669px, 100vw",
                  alt: "Os 3 bônus juntos: 30 Conversas que Ninguém Tem Coragem de Puxar, Raio-X do Homem no celular e entrega dos estudos no WhatsApp",
                  width: 669,
                  height: 373,
                }}
              />
            </div>

            <div className="bonus-g">
              <article className="bonus">
                <span className="bb">BÔNUS 1</span>
                <div className="bonus-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet: "/assets/mockup-3-bonus-30-conversa-669.d08d76f891.avif 669w",
                      webpSrcSet: "/assets/mockup-3-bonus-30-conversa-669.0410b0d9d1.webp 669w",
                      src: "/assets/mockup-3-bonus-30-conversa-669.0410b0d9d1.webp",
                      sizes: "(min-width:1000px) 340px, 92vw",
                      alt: "Livro 30 Conversas que Ninguém Tem Coragem de Puxar, com os 3 níveis e as 7 Regras de Ouro da Roda",
                      width: 669,
                      height: 373,
                    }}
                  />
                </div>
                <h3>30 Conversas que Ninguém Tem Coragem de Puxar na Igreja</h3>
                <p>
                  <strong>
                    O irmão chega sorrindo, diz &quot;tô tranquilo&quot;... e volta para casa
                    esmagado.
                  </strong>{" "}
                  Dívida que não fecha, casamento que esfriou, raiva que explode com os filhos,
                  pornografia escondida no celular, bebida, solidão, vontade de sumir.{" "}
                  <strong>Todo grupo de homens tem isso. E quase ninguém fala.</strong>
                </p>
                <p>
                  Aqui estão <strong>30 roteiros prontos para você abrir essas conversas</strong>{" "}
                  com a Bíblia na mão, sem expor ninguém e sem improvisar.
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 2</span>
                <div className="bonus-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet: "/assets/mockup-4-bonus-raio-x-669.78bc21ce01.avif 669w",
                      webpSrcSet: "/assets/mockup-4-bonus-raio-x-669.618e4b255c.webp 669w",
                      src: "/assets/mockup-4-bonus-raio-x-669.618e4b255c.webp",
                      sizes: "(min-width:1000px) 340px, 92vw",
                      alt: "Telas do Raio-X do Homem no celular: tela inicial do teste anônimo, uma pergunta com opções e resultado com as áreas e os estudos recomendados",
                      width: 669,
                      height: 373,
                    }}
                  />
                </div>
                <h3>Raio-X do Homem (teste anônimo)</h3>
                <p>
                  <strong>
                    Um teste rápido e anônimo que cada homem do grupo responde pelo celular.
                  </strong>{" "}
                  No final, ele vê <strong>em quais áreas está mais fraco</strong> (casamento,
                  finanças, pureza, ira, solidão, fé, paternidade...) e{" "}
                  <strong>qual estudo e qual conversa vão ajudar mais</strong>.
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 3</span>
                <div className="bonus-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet: "/assets/mokcup-5-bonus-whatsapp-669.2640c447be.avif 669w",
                      webpSrcSet: "/assets/mokcup-5-bonus-whatsapp-669.343e9dfc2e.webp 669w",
                      src: "/assets/mokcup-5-bonus-whatsapp-669.343e9dfc2e.webp",
                      sizes: "(min-width:1000px) 340px, 92vw",
                      alt: "Celular com conversa no WhatsApp recebendo o PDF Estudo 1: Liderar é Servir e o PDF do Guia do Líder",
                      width: 669,
                      height: 373,
                    }}
                  />
                </div>
                <h3>Estudos no seu WhatsApp + atualizações</h3>
                <p>
                  <strong>Você recebe o material direto no WhatsApp</strong>, sem procurar e-mail nem
                  baixar nada de novo. Quando sair estudo novo, material de apoio ou atualização,{" "}
                  <strong>chega para você sem custo extra</strong>.
                </p>
              </article>
            </div>

            <div className="res nv nar">
              <p>
                <strong>Resumo do que um pastor ou líder levaria semanas para montar:</strong>
              </p>
              <p>
                52 estudos prontos + Guia do Líder + 30 Conversas que Ninguém Tem Coragem de Puxar +
                Raio-X do Homem + entrega e atualizações no WhatsApp.
              </p>
            </div>
          </div>
        </section>

        <section className="sec cv" id="planos">
          <div className="wrap">
            <h2>Escolha o seu plano</h2>
            <div className="plans">
              <article className="plan plan-b">
                <h3>PLANO BÁSICO</h3>
                <p className="plan-s">
                  <strong>6 meses de estudos</strong>
                </p>
                <div className="plan-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet: "/assets/mockup-plano-basico-669.02e6ced95e.avif 669w",
                      webpSrcSet: "/assets/mockup-plano-basico-669.48d5d4ec48.webp 669w",
                      src: "/assets/mockup-plano-basico-669.48d5d4ec48.webp",
                      sizes: "(min-width:1000px) 380px, 90vw",
                      alt: "Plano Básico: 26 estudos e o Guia do Líder, sem bônus",
                      width: 669,
                      height: 373,
                    }}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>26 Estudos Bíblicos Prontos</strong> (estudos 1 a 26: Ciclos 1 e 2)
                  </li>
                  <li>Guia do Líder completo</li>
                  <li>Acesso pelo e-mail</li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Estudos 27 a 52
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 1: 30 Conversas que Ninguém Tem Coragem de
                    Puxar
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 2: Raio-X do Homem
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 3: Entrega no WhatsApp + atualizações
                  </li>
                </ul>
                <p className="price">
                  <small>R$</small>17,90
                </p>
                <p className="per">pagamento único · menos de R$0,70 por encontro</p>
                <div className="cta">
                  <button
                    className="buy alt"
                    data-plan="basico"
                    onClick={() => openCheckout("basico")}
                    type="button"
                  >
                    QUERO O PLANO BÁSICO
                  </button>
                </div>
                <SecurityMicro />
                <a className="up" href="#plano-completo">
                  <strong>Atenção:</strong> tem uma opção muito mais vantajosa{" "}
                  <span className="up-m">logo abaixo</span>
                  <span className="up-d">logo ao lado</span>
                </a>
              </article>

              <article className="plan plan-c" id="plano-completo">
                <span className="tag">MAIS ESCOLHIDO</span>
                <h3>PLANO ANO COMPLETO</h3>
                <p className="plan-s">
                  <strong>1 ano inteiro de estudos: 52 semanas</strong>
                </p>
                <div className="plan-i">
                  <ResponsivePicture
                    img={{
                      avifSrcSet: "/assets/mockup-plano-completo-669.f135047f0a.avif 669w",
                      webpSrcSet: "/assets/mockup-plano-completo-669.b26703fa35.webp 669w",
                      src: "/assets/mockup-plano-completo-669.b26703fa35.webp",
                      sizes: "(min-width:1000px) 500px, 90vw",
                      alt: "Plano Ano Completo: os 52 estudos, o Guia do Líder e os 3 bônus",
                      width: 669,
                      height: 373,
                    }}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>52 Estudos Bíblicos Prontos</strong>: 1 por semana, o ano todo
                  </li>
                  <li>Guia do Líder completo</li>
                  <li>
                    <strong>Bônus 1:</strong> 30 Conversas que Ninguém Tem Coragem de Puxar na
                    Igreja
                  </li>
                  <li>
                    <strong>Bônus 2:</strong> Raio-X do Homem (teste anônimo)
                  </li>
                  <li>
                    <strong>Bônus 3:</strong> Entrega no WhatsApp + atualizações sem custo
                  </li>
                  <li>Acesso também pelo e-mail</li>
                </ul>
                <div className="val">
                  <p className="old">
                    <s>De R$97,00</s>
                  </p>
                  <p className="price">
                    <small>R$</small>27,90
                  </p>
                  <p className="per">pagamento único · cerca de R$0,54 por encontro</p>
                </div>
                <div className="cta">
                  <button
                    className="buy"
                    data-plan="completo"
                    onClick={() => openCheckout("completo")}
                    type="button"
                  >
                    QUERO O ANO COMPLETO
                  </button>
                </div>
                <SecurityMicro />
              </article>
            </div>
          </div>
        </section>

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
                Abra os estudos, leia o Guia e conduza o primeiro encontro. Se achar que o material
                não serve para o seu grupo, peça o reembolso em até 15 dias e devolvemos 100% do
                valor. Sem perguntas.
              </p>
            </div>
          </div>
        </section>

        <section className="sec cv" id="ace">
          <div className="wrap">
            <h2>COMO É O ACESSO</h2>
            <ol className="steps">
              <li>
                <b aria-hidden="true">I</b>
                <span>Você escolhe o plano e finaliza a compra pelo Pix.</span>
              </li>
              <li>
                <b aria-hidden="true">II</b>
                <span>
                  Na hora, recebe no <strong>e-mail</strong> o acesso aos PDFs. No{" "}
                  <strong>Plano Ano Completo</strong>, também recebe tudo no{" "}
                  <strong>WhatsApp</strong>.
                </span>
              </li>
              <li>
                <b aria-hidden="true">III</b>
                <span>Imprima ou abra no celular e conduza o seu primeiro encontro.</span>
              </li>
            </ol>
            <PlanAnchorCta label="QUERO OS 52 ESTUDOS PRONTOS" />
          </div>
        </section>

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
            © 2026 · 52 Estudos Bíblicos para Líderes de Homens · Todos os direitos reservados
          </p>
        </div>
      </footer>

      <div className="bar" id="bar">
        <p>52 estudos bíblicos com guia + 3 bônus</p>
        <a className="buy" href="#planos" onClick={scrollToPlanos}>
          QUERO AGORA
        </a>
      </div>
    </>
  );
}
