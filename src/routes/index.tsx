import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useState, type CSSProperties, type MouseEvent } from "react";

import { buildCheckoutUrl, CHECKOUT_LINKS, LEGAL_CONFIG } from "@/config/offer";
import {
  CICLOS_ENCONTROS,
  FAQ_ITENS,
  HERO_VARIANT_STORAGE_KEY,
  HERO_VARIANTS,
  normalizeHeroVariant,
  PARTES_ENCONTRO,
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

function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <span className={light ? "footer-brand" : "brand"}>
      <span aria-hidden="true" className="brand-mark">
        <svg fill="none" viewBox="0 0 24 24">
          <path
            d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8Z"
            fill="#152C52"
            stroke="#F5B24A"
            strokeWidth="1.7"
          />
          <path
            d="M3 10h18l-2-4H5l-2 4Z"
            fill="#6B1F2E"
            stroke="#F5B24A"
            strokeWidth="1.5"
          />
          <rect fill="#F5B24A" height="2.4" rx="1.2" width="6" x="9" y="13.8" />
        </svg>
      </span>
      <span>Celular na Gaveta</span>
    </span>
  );
}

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
    const reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const planos = doc.getElementById("planos");
    const topo = doc.getElementById("topo");
    const barra = doc.getElementById("bar");

    if (window.location.hash === "#planos") {
      root.classList.add("nocv");
    }

    const cleanups: Array<() => void> = [];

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
              <div>
                <BrandLogo />
              </div>
              <p className="selo">{hero.eyebrow}</p>
              <h1>{hero.h1}</h1>
              <p className="hero-sub">{hero.subheadline}</p>
              <p className="hero-sup">{hero.supportLine}</p>
            </div>
            <div className="hero-i">
              <img
                alt="Mockup do material Celular na Gaveta: 52 encontros semanais com Jesus, em PDF, no tablet e impressos"
                decoding="async"
                fetchPriority="high"
                height={600}
                loading="eager"
                src="/assets/celular-na-gaveta-mockup-hero.svg"
                width={960}
              />
            </div>
            <ul className="chk cards">
              {hero.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <PlanAnchorCta
              label="QUERO MEUS 52 ENCONTROS"
              microText="Pagamento aprovado · acesso por e-mail e área de membros em instantes · 15 dias de garantia"
            />
          </div>
        </section>

        {/* Secção 1: Veja por dentro (Encontro 1 em HTML/CSS + Tabela) */}
        <section className="sec bge cv" id="d2">
          <div className="wrap">
            <h2>Veja por dentro o Encontro 1: o Pai que Corre ao Encontro</h2>
            <p className="ctr nar">
              Este é o Encontro 1, com base em Lucas 15:11-24, página por página. Os 52 seguem o
              mesmo caminho.
            </p>

            <div className="sample-grid">
              <article className="sample-card">
                <span className="sample-badge">Página 1 · A Cena</span>
                <h3>Encontro 1 — O Pai que Corre ao Encontro</h3>
                <p className="sample-meta">Referência: Lucas 15:11-24 · cerca de 7 minutos</p>

                <div className="sample-block">
                  <h4>Antes de começar (30 segundos)</h4>
                  <p>
                    Sente-se onde costuma terminar o dia. Se estiver sozinho, ótimo. Se estiver
                    acompanhado, escolha quem lê a cena em voz alta.
                  </p>
                  <p className="sample-note-box">
                    <strong>Passo 0 (o único obrigatório):</strong> abra uma gaveta e deixe o celular
                    lá dentro, com o som desligado. A gaveta fica fechada até de manhã.
                  </p>
                </div>

                <div className="sample-block">
                  <h4>1. Abra a cena (3 minutos)</h4>
                  <p>
                    Jesus contava histórias para quem queria entender como Deus é. Esta é uma delas.
                  </p>
                  <p>
                    Um pai tinha dois filhos. O mais novo chegou um dia e disse: &quot;Pai, eu
                    quero a minha parte agora.&quot; Era um pedido duro, quase como dizer &quot;para
                    mim, você já não importa tanto.&quot; Mesmo assim, o pai não discutiu. Dividiu o
                    que tinha, e o filho partiu.
                  </p>
                  <p>
                    Longe de casa, o jovem gastou tudo. Quando o dinheiro acabou, veio uma fome
                    forte na região, e ele acabou cuidando de porcos para ter o que comer. Foi ali,
                    no chão, que ele &quot;caiu em si&quot; e decidiu voltar ensaiando pedir para
                    ser aceito como empregado.
                  </p>
                  <p>
                    Quando o filho ainda estava <strong>longe</strong>, o pai o viu. Ele estava
                    olhando para a estrada. Teve compaixão, saiu <strong>correndo</strong>, abraçou
                    e beijou o filho. O rapaz começou o discurso, mas o pai nem esperou o final:
                    mandou trazer a melhor roupa, um anel, sandálias e preparar uma festa.
                  </p>
                </div>
              </article>

              <article className="sample-card">
                <span className="sample-badge">Página 2 · Pergunta + Oração</span>
                <h3>2. Fale e Ore</h3>
                <p className="sample-meta">Em voz alta ou em silêncio · cerca de 2 minutos</p>

                <div className="sample-block">
                  <h4>Uma frase para guardar</h4>
                  <blockquote className="sample-quote">
                    &ldquo;Quando ele ainda estava longe, o pai o viu e correu.&rdquo; (Lucas
                    15:20, em palavras próprias)
                  </blockquote>
                </div>

                <div className="sample-block">
                  <h4>Uma pergunta (escolha a sua)</h4>
                  <ul className="sample-list">
                    <li>
                      <strong>Se estiver sozinho:</strong> Em que parte da minha casa e da minha
                      noite eu estive perto de todo mundo e, mesmo assim, longe?
                    </li>
                    <li>
                      <strong>Se estiver a dois:</strong> O que você gostaria que a nossa noite de
                      quarta tivesse mais, e o que eu posso fazer esta semana para isso?
                    </li>
                  </ul>
                </div>

                <div className="sample-block">
                  <h4>Oração escrita (sozinho ou a dois, linha por linha)</h4>
                  <blockquote className="sample-prayer">
                    Pai, obrigado porque o Senhor não cruza os braços esperando eu me explicar.
                    Obrigado por me ver ainda de longe e vir ao meu encontro. Hoje eu quero voltar
                    para casa de verdade: para a minha casa, para as pessoas que estão perto de mim
                    e para o Senhor. Me ajuda a ficar presente nesta noite. Me ensina a escutar e a
                    falar com carinho. Se eu me distraí, me perdoa. Se eu errei, me levanta. Eu
                    deixo o celular na gaveta e o meu coração aberto. Amém.
                  </blockquote>
                </div>
              </article>

              <article className="sample-card">
                <span className="sample-badge">Página 2 · Gaveta + Desafio</span>
                <h3>3. Feche a Gaveta</h3>
                <p className="sample-meta">Gesto prático da noite · 1 minuto</p>

                <div className="sample-block">
                  <h4>O celular fica guardado até de manhã</h4>
                  <ul className="sample-list">
                    <li>
                      Se precisar de despertador, use um comum ou deixe o celular{" "}
                      <strong>fora do quarto</strong>, com o alarme ligado.
                    </li>
                    <li>
                      Ele só volta amanhã de manhã. Se alguém precisar de você de verdade, o telefone
                      toca da gaveta e você ouve.
                    </li>
                    <li>
                      Se hoje não deu para ficar sem ele a noite toda, tudo bem: fique ao menos até
                      o fim deste encontro. A próxima semana é uma nova chance, sem dívida nenhuma.
                    </li>
                  </ul>
                </div>

                <div className="sample-block">
                  <h4>Desafio da semana (opcional, 1 frase)</h4>
                  <p className="sample-note-box">
                    Antes de dormir em um dia desta semana, diga a alguém da sua casa (ou escreva
                    num papel): <strong>&ldquo;Eu quero voltar para casa de verdade.&rdquo;</strong>
                  </p>
                </div>

                <div className="sample-block">
                  <h4>Anotações</h4>
                  <div aria-hidden="true" className="sample-lines">
                    <span />
                    <span />
                  </div>
                </div>

                <p className="sample-next">
                  Próxima semana: Encontro 2 · A Única Coisa Necessária (Lucas 10:38-42)
                </p>
              </article>
            </div>

            <div className="nar mt2">
              <h3 className="ctr">Cada encontro já vem com o caminho pronto</h3>
              <div className="tbl-w">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">Parte do encontro</th>
                      <th scope="col">O que acontece</th>
                      <th scope="col">Tempo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PARTES_ENCONTRO.map((row) => (
                      <tr className={row.isTotal ? "tbl-total" : undefined} key={row.parte}>
                        <td>{row.parte}</td>
                        <td>{row.acontece}</td>
                        <td>{row.tempo}</td>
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
          <div className="wrap nar">
            <h2>Por que este formato cabe em uma noite comum</h2>
            <ul className="ben">
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9.5" />
                  <path d="M12 6.5V12l3.5 2" />
                </svg>
                <div>
                  <strong>Nada para preparar.</strong> O encontro está pronto. Você abre a página da
                  semana, lê e ora. Sem planejamento, sem pilha de leitura.
                </div>
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M12 6.5C10 4.8 7 4 3 4v15c4 0 7 .8 9 2.5 2-1.7 5-2.5 9-2.5V4c-4 0-7 .8-9 2.5zM12 6.5v15" />
                </svg>
                <div>
                  <strong>Uma cena, não um sermão.</strong> Cada encontro parte de um momento da vida
                  de Jesus. Dá para entender sem ter estudado teologia.
                </div>
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8ZM3 10h18l-2-4H5l-2 4Z" />
                  <path d="M9.5 14h5" />
                </svg>
                <div>
                  <strong>Termina em algo que se vê em casa.</strong> Um devocional comum acaba na
                  leitura. Este acaba em um gesto concreto: o celular na gaveta até de manhã.
                </div>
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <div>
                  <strong>Serve sozinho ou a dois.</strong> Cada encontro tem uma pergunta para quem
                  está sozinho e uma para quem está acompanhado.
                </div>
              </li>
              <li>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <rect height="17" rx="2.5" width="18" x="3" y="4.5" />
                  <path d="M3 10h18M8 2.5v4M16 2.5v4M8 15l2.5 2.5L16 12" />
                </svg>
                <div>
                  <strong>Sem dívida de leitura.</strong> Se uma semana passou em branco, você segue
                  na próxima. Ninguém cobra, nada fica atrasado.
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* Secção 3: Sua próxima noite */}
        <section className="sec nv key cv" id="d4">
          <div className="wrap nar ctr">
            <h2>
              Sua próxima noite já pode ser o <span className="hl">Encontro 1</span>
            </h2>
            <p>
              Você não precisa esperar a segunda-feira nem o começo do mês. Escolha o plano, receba
              o acesso e, ainda hoje, faça este gesto simples:{" "}
              <strong>abra uma gaveta e deixe o celular lá dentro.</strong> O Encontro 1 começa por
              aí.
            </p>
            <PlanAnchorCta label="QUERO COMEÇAR ESTA NOITE" />
          </div>
        </section>

        {/* Secção 3b: Só visível com ?a=esposa */}
        {variant === "esposa" && (
          <section className="sec bge cv" id="sec3b">
            <div className="wrap nar">
              <h2>Um presente que não cobra nada dele</h2>
              <div className="gift-box">
                <p>
                  Nem todo convite precisa de conversa difícil. Você compra o Celular na Gaveta,
                  recebe o acesso no seu e-mail e encaminha para ele, com um recado curto, como:{" "}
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
                      Se quiser, imprima o Cartão-Convite (bônus do Plano Completo) e deixe na mesa
                      de cabeceira.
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
            <h2>Este material é para quem quer...</h2>
            <ul className="chk cards">
              <li>
                Terminar a noite com uma cena de Jesus em vez de mais uma rolagem de tela
              </li>
              <li>
                Orar em casa com uma frase pronta, sem precisar &quot;saber falar bonito&quot;
              </li>
              <li>Ter um momento semanal a dois, sem discussão e sem cobrança</li>
              <li>
                Começar de novo sem culpa, mesmo que as últimas semanas tenham passado em branco
              </li>
              <li>Ler a Bíblia por cenas curtas, sem entrar em capítulos longos</li>
              <li>Presentear o marido ou a esposa com um caminho simples, sem sermão</li>
              <li>
                Ter um ano inteiro de noites marcadas e parar de pensar &quot;amanhã eu começo&quot;
              </li>
            </ul>
          </div>
        </section>

        {/* Secção 5: Tudo o que você recebe */}
        <section className="sec cv" id="d6">
          <div className="wrap">
            <h2>Veja tudo o que você recebe</h2>
            <div className="nar">
              <div className="card split">
                <div className="split-i">
                  <img
                    alt="Mockup Celular na Gaveta: 52 Encontros Prontos e Guia da Gaveta"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-completo.svg"
                    width={680}
                  />
                </div>
                <div>
                  <h3>52 Encontros Prontos (1 por semana, o ano inteiro)</h3>
                  <p className="mt">
                    Cada encontro tem duas páginas e cabe em cerca de 7 minutos: a cena de Jesus
                    recontada, uma pergunta, uma oração escrita, uma frase para a semana e a
                    instrução da gaveta. Veja os 52 temas:
                  </p>
                </div>
              </div>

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

              <ul className="chk cards mt">
                <li>
                  <strong>Como montar a sua gaveta:</strong> onde deixar o celular, o carregador e
                  um despertador comum, para a noite funcionar
                </li>
                <li>
                  <strong>O encontro-modelo, passo a passo:</strong> o Encontro 1 explicado, com o
                  que fazer e o que dizer
                </li>
                <li>
                  <strong>Sozinho, a dois ou em família:</strong> 3 formas de conduzir o mesmo
                  encontro
                </li>
                <li>
                  <strong>Quando a noite não sai como planejado:</strong> cansaço, visita em casa,
                  viagem, semana em branco. O que fazer sem culpa
                </li>
                <li>
                  <strong>O encontro certo para a hora certa:</strong> qual escolher quando a semana
                  foi pesada, quando houve discussão ou quando a pessoa está cansada
                </li>
                <li>
                  <strong>Mapa das 52 semanas:</strong> um objeto simples para colocar na mesa em
                  cada encontro (bacia, rede, pão, lanterna...)
                </li>
              </ul>

              <PlanAnchorCta label="QUERO MEUS 52 ENCONTROS" />
            </div>
          </div>
        </section>

        {/* Secção 6: Bônus */}
        <section className="sec bge cv" id="d7">
          <div className="wrap">
            <h2>Não para por aí: no Plano Completo você também recebe 3 bônus</h2>

            <div className="bonus-g">
              <article className="bonus">
                <span className="bb">BÔNUS 1</span>
                <div className="bonus-i">
                  <img
                    alt="Mockup do Bônus 1: 20 Perguntas para Abrir a Conversa em Casa"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-bonus-1.svg"
                    width={680}
                  />
                </div>
                <h3>20 Perguntas para Abrir a Conversa em Casa</h3>
                <p>
                  Perguntas curtas e leves para fazer à mesa ou na cama, depois do encontro. Servem
                  para quem não sabe como puxar assunto sobre fé em casa, sem constrangimento e sem
                  expor ninguém.
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 2</span>
                <div className="bonus-i">
                  <img
                    alt="Mockup do Bônus 2: Cartão-Convite para Imprimir"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-bonus-2.svg"
                    width={680}
                  />
                </div>
                <h3>Cartão-Convite para Imprimir</h3>
                <p>
                  Um cartão pronto para imprimir (ou enviar por mensagem) com o convite: &quot;Topa
                  7 minutos comigo hoje?&quot;. Ótimo para deixar na mesa de cabeceira ou para
                  presentear.
                </p>
              </article>

              <article className="bonus">
                <span className="bb">BÔNUS 3</span>
                <div className="bonus-i">
                  <img
                    alt="Mockup do Bônus 3: Calendário das 52 Noites (sem culpa)"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-bonus-3.svg"
                    width={680}
                  />
                </div>
                <h3>Calendário das 52 Noites (sem culpa)</h3>
                <p>
                  Uma folha para imprimir ou usar no celular, onde você marca as noites feitas.
                  Semana em branco não conta contra você: o calendário foi feito para recomeçar, não
                  para cobrar.
                </p>
              </article>
            </div>

            <div className="res nv nar">
              <p>
                <strong>Resumo do que você recebe no Plano Completo:</strong>
              </p>
              <p>
                52 encontros prontos + Guia da Gaveta + 20 Perguntas para Abrir a Conversa +
                Cartão-Convite + Calendário das 52 Noites, tudo com acesso imediato por e-mail e
                área de membros.
              </p>
            </div>
          </div>
        </section>

        {/* Secção 7: Escolha o seu plano */}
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
                  <img
                    alt="Mockup Plano Básico: 26 Encontros Prontos e Guia da Gaveta"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-basico.svg"
                    width={680}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>26 Encontros Prontos</strong> (1 a 26: Ciclos 1 e 2)
                  </li>
                  <li>Guia da Gaveta completo</li>
                  <li>Acesso por e-mail + área de membros</li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Encontros 27 a 52
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 1: 20 Perguntas para Abrir a Conversa em Casa
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 2: Cartão-Convite para Imprimir
                  </li>
                  <li className="no">
                    <strong>NÃO RECEBE:</strong> Bônus 3: Calendário das 52 Noites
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
                  <strong>1 ano inteiro: 52 semanas</strong>
                </p>
                <div className="plan-i">
                  <img
                    alt="Mockup Plano Completo: 52 Encontros Prontos, Guia da Gaveta e 3 Bônus"
                    decoding="async"
                    height={380}
                    loading="lazy"
                    src="/assets/celular-na-gaveta-mockup-completo.svg"
                    width={680}
                  />
                </div>
                <ul className="chk">
                  <li>
                    <strong>52 Encontros Prontos</strong> (1 por semana, o ano todo)
                  </li>
                  <li>Guia da Gaveta completo</li>
                  <li>
                    <strong>Bônus 1:</strong> 20 Perguntas para Abrir a Conversa em Casa
                  </li>
                  <li>
                    <strong>Bônus 2:</strong> Cartão-Convite para Imprimir
                  </li>
                  <li>
                    <strong>Bônus 3:</strong> Calendário das 52 Noites (sem culpa)
                  </li>
                  <li>Acesso por e-mail + área de membros</li>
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
              <svg aria-label="Garantia de 15 dias" role="img" viewBox="0 0 124 124">
                <defs>
                  <linearGradient id="gs" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#fde2ae" />
                    <stop offset=".55" stopColor="#f5b24a" />
                    <stop offset="1" stopColor="#b57414" />
                  </linearGradient>
                  <g id="lau">
                    <path
                      d="M55.7 106.6A45 45 0 0 1 36.8 24.7"
                      fill="none"
                      stroke="#f5b24a"
                      strokeWidth=".9"
                    />
                    <path
                      d="M52.6 106Q48 105.1 44.8 108.6Q49.5 109.5 52.6 106zM52.6 106Q51.1 101.6 46.6 100.5Q48.1 105 52.6 106zM40.7 101.6Q36.5 99.5 32.5 101.9Q36.7 104.1 40.7 101.6zM40.7 101.6Q40.5 96.9 36.4 94.7Q36.6 99.4 40.7 101.6zM30.5 94.1Q27.1 90.8 22.5 92Q25.9 95.3 30.5 94.1zM30.5 94.1Q31.6 89.5 28.3 86.2Q27.1 90.8 30.5 94.1zM22.7 84Q20.4 79.9 15.7 79.8Q18 83.9 22.7 84zM22.7 84Q25.1 79.9 22.8 75.8Q20.5 79.9 22.7 84zM18.2 72.1Q17 67.6 12.6 66.1Q13.7 70.7 18.2 72.1zM18.2 72.1Q21.6 68.9 20.6 64.3Q17.2 67.5 18.2 72.1zM17.1 59.4Q17.3 54.8 13.4 52.1Q13.2 56.8 17.1 59.4zM17.1 59.4Q21.2 57.3 21.6 52.6Q17.4 54.8 17.1 59.4zM19.6 47Q21.1 42.5 18.1 38.9Q16.6 43.4 19.6 47zM19.6 47Q24.2 46.1 25.8 41.7Q21.2 42.6 19.6 47zM25.5 35.7Q28.2 31.9 26.3 27.6Q23.6 31.4 25.5 35.7zM25.5 35.7Q30.2 36.1 33 32.3Q28.3 31.9 25.5 35.7zM34.3 26.5Q38 23.6 37.4 18.9Q33.7 21.9 34.3 26.5zM34.3 26.5Q38.7 28.2 42.4 25.4Q38 23.7 34.3 26.5z"
                      fill="#f5b24a"
                    />
                  </g>
                </defs>
                <circle cx="62" cy="62" fill="url(#gs)" r="61" />
                <circle cx="62" cy="62" fill="#0b1b33" r="56.5" />
                <circle cx="62" cy="62" fill="none" r="54" stroke="#f5b24a" strokeWidth=".8" />
                <use href="#lau" />
                <use href="#lau" transform="matrix(-1 0 0 1 124 0)" />
                <g
                  fill="#fde2ae"
                  fontFamily="Playfair Display,Georgia,serif"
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
              <h3>Garantia de 15 dias, sem perguntas</h3>
              <p>
                Abra o Guia, faça o Encontro 1 e deixe o celular na gaveta uma noite. Se achar que o
                material não é para você, peça o reembolso em até 15 dias e devolvemos 100% do
                valor, sem perguntas e sem burocracia.
              </p>
            </div>
          </div>
        </section>

        {/* Secção 9: Como você recebe */}
        <section className="sec cv" id="ace">
          <div className="wrap">
            <h2>Como você recebe</h2>
            <ol className="steps">
              <li>
                <b aria-hidden="true">I</b>
                <span>
                  <strong>Escolha o plano e finalize a compra</strong> pelo Pix ou cartão, em ambiente
                  seguro da Cakto.
                </span>
              </li>
              <li>
                <b aria-hidden="true">II</b>
                <span>
                  <strong>Pagamento aprovado, acesso na hora.</strong> Você recebe no e-mail o acesso
                  à área de membros e aos PDFs, em instantes. Se não achar, confira o spam ou a aba
                  Promoções.
                </span>
              </li>
              <li>
                <b aria-hidden="true">III</b>
                <span>
                  <strong>Abra a noite de hoje.</strong> Leia no celular ou imprima, e comece pelo
                  Encontro 1.
                </span>
              </li>
            </ol>

            <div className="nar">
              <p className="support-note">
                <strong>Entrega e suporte:</strong> Pagamento aprovado, acesso por e-mail e área de
                membros em segundos. Se algo não chegar, nosso suporte responde em{" "}
                {LEGAL_CONFIG.prazoResposta} pelo e-mail {LEGAL_CONFIG.emailSuporte}.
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

        {/* Secção 11: CTA final */}
        <section className="sec nv key cv" id="cta-final">
          <div className="wrap nar ctr">
            <h2>Esta noite pode ser a primeira de 52</h2>
            <p>
              Um encontro por semana. Uma cena de Jesus, uma oração e o celular na gaveta. Sem
              sermão, sem pressa, sem cobrança.
            </p>
            <PlanAnchorCta
              label="QUERO MEUS 52 ENCONTROS"
              microText="Pagamento aprovado · acesso na hora · 15 dias de garantia"
            />
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap nar">
          <BrandLogo light />
          <p className="legal">
            © 2026 · Celular na Gaveta · Todos os direitos reservados · Material de apoio devocional.
            Não substitui orientação pastoral, aconselhamento profissional nem tratamento de saúde.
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
        <p>Celular na Gaveta · 52 encontros semanais</p>
        <a className="buy" href="#planos" onClick={scrollToPlanos}>
          QUERO AGORA
        </a>
      </div>
    </>
  );
}
