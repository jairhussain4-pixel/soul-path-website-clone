// Comportamento visual da página (sem rastreamento, sem checkout externo).
// Para ligar ao checkout, preencha os links abaixo.
var LINKS_CHECKOUT = {
  basico: "[LINK_CAKTO_BASICO]",
  completo: "[LINK_CAKTO_COMPLETO]"
};

(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var reduzirMovimento = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var planos = doc.getElementById("planos");
  var topo = doc.getElementById("topo");
  var barra = doc.getElementById("bar");

  if (location.hash === "#planos") root.classList.add("nocv");

  // Botões de plano e âncoras para os planos
  doc.addEventListener("click", function (ev) {
    var alvo = ev.target.closest ? ev.target.closest("[data-plan],a[href='#planos']") : null;
    if (!alvo) return;
    if (alvo.hasAttribute("data-plan")) {
      var plano = alvo.getAttribute("data-plan");
      var link = LINKS_CHECKOUT[plano];
      if (link && link.indexOf("http") === 0) {
        var params = location.search ? (link.indexOf("?") > -1 ? "&" : "?") + location.search.slice(1) : "";
        location.href = link + params;
      }
    } else if (planos) {
      ev.preventDefault();
      root.classList.add("nocv");
      planos.scrollIntoView({ behavior: reduzirMovimento ? "auto" : "smooth", block: "start" });
    }
  });

  // Carrosséis de imagens
  if (!reduzirMovimento) {
    var faixas = doc.querySelectorAll("[data-mq]");
    faixas.forEach(function (faixa) {
      var trilho = faixa.firstElementChild;
      var itens = [].slice.call(trilho.children);
      var largura = Number(faixa.getAttribute("data-w"));
      var segundos = Number(faixa.getAttribute("data-s"));
      var ecra = Math.max(screen.width, screen.height, innerWidth);
      var copias = Math.ceil(ecra / (itens.length * largura));
      for (var i = 1; i < 2 * copias; i++) {
        itens.forEach(function (item) {
          var c = item.cloneNode(true);
          c.setAttribute("aria-hidden", "true");
          c.querySelectorAll("img").forEach(function (img) { img.alt = ""; });
          trilho.appendChild(c);
        });
      }
      faixa.style.setProperty("--d", copias * itens.length * segundos + "s");
      faixa.classList.add("on");
      faixa.addEventListener("pointerdown", function () { faixa.classList.add("hold"); });
      faixa.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    });
    if ("IntersectionObserver" in window) {
      var obsImg = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            obsImg.unobserve(en.target);
            en.target.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
          }
        });
      }, { rootMargin: "600px 0px" });
      faixas.forEach(function (f) { obsImg.observe(f); });
    }
    var soltar = function () { faixas.forEach(function (f) { f.classList.remove("hold"); }); };
    ["pointerup", "pointercancel", "blur"].forEach(function (n) { addEventListener(n, soltar); });
  }

  // Barra fixa e animações de entrada
  if ("IntersectionObserver" in window) {
    var topoVisivel = true, planosVisiveis = false;
    function atualizarBarra() { if (barra) barra.classList.toggle("on", !topoVisivel && !planosVisiveis); }
    if (topo) new IntersectionObserver(function (e) { topoVisivel = e[0].isIntersecting; atualizarBarra(); }).observe(topo);
    if (planos) new IntersectionObserver(function (e) { planosVisiveis = e[0].isIntersecting; atualizarBarra(); }).observe(planos);
    if (!reduzirMovimento) {
      var obsRv = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
          if (en.isIntersecting) {
            obsRv.unobserve(en.target);
            [].forEach.call(en.target.children, function (c) { c.classList.remove("rv-h"); });
          }
        });
      }, { rootMargin: "0px 0px -6% 0px" });
      doc.querySelectorAll(".cv").forEach(function (sec) {
        if (sec.getBoundingClientRect().top >= innerHeight) {
          [].forEach.call(sec.children, function (c) { c.classList.add("rv", "rv-h"); });
          obsRv.observe(sec);
        }
      });
    }
  }
})();
