/* =================================================================
   Martins | Criação de Sites — início da página (carregado no <head>,
   sem defer, antes da primeira pintura)

   1. Tema: aplica o tema escolhido (ou o do aparelho) sem piscar.
   2. Modo leve: celular, tablet ou economia de dados.
   3. Movimento: decide se a abertura animada roda (uma vez por visita).
   4. Fontes: carrega a Orbitron sem travar a pintura.
   5. Rolagem: configura assets/fx/rolagem.js (e escolhe como a cena
      "por dentro do site" acompanha a rolagem).

   Fica em arquivo próprio (e não dentro do HTML) para a política de
   segurança do site (Content-Security-Policy) poder proibir scripts
   escritos dentro da página.
   ================================================================= */
(function () {
  "use strict";
  var r = document.documentElement;
  r.classList.add("js");

  /* 1. Tema ------------------------------------------------------- */
  var CHAVE_TEMA = "martins-tema";
  var escolhido = null;
  try { escolhido = window.localStorage.getItem(CHAVE_TEMA); } catch (e) { escolhido = null; }
  var aparelhoEscuro = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  var tema = escolhido === "claro" || escolhido === "escuro" ? escolhido : (aparelhoEscuro ? "escuro" : "claro");
  r.setAttribute("data-tema", tema);
  if (escolhido !== "claro" && escolhido !== "escuro") r.setAttribute("data-tema-auto", "");
  var cor = document.querySelector('meta[name="theme-color"]');
  if (cor) cor.setAttribute("content", tema === "escuro" ? "#0C0C0E" : "#F1F1EE");

  /* 2. Celular/tablet (tela de toque) ou economia de dados: modo leve,
        com menos coisa animando ao mesmo tempo durante a rolagem ------- */
  var toque = !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  var economia = !!(navigator.connection && navigator.connection.saveData);
  if (toque || economia) r.classList.add("leve");

  /* 3. Movimento e abertura --------------------------------------- */
  var reduzir = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!reduzir) {
    r.classList.add("motion");
    var visto = false;
    try { visto = window.sessionStorage.getItem("martins-intro") === "1"; } catch (e) { visto = false; }
    // Só a página inicial tem a abertura (o <script> dela leva data-abertura)
    var eu = document.currentScript;
    if (!visto && eu && eu.hasAttribute("data-abertura")) r.classList.add("intro-on");
    // Segurança: se o script principal falhar, nada fica escondido.
    window.setTimeout(function () { r.classList.remove("intro-on"); r.classList.add("hero-go"); }, 4200);
    // Cena "por dentro do site": guiada pela rolagem no CSS quando o navegador
    // sabe fazer isso; senão, o portfolio.js informa o quanto já rolou.
    var rolagemCSS = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: contain 0% contain 100%"));
    r.classList.add("cena-anima", rolagemCSS ? "cena-sd" : "cena-js");
  }

  /* 4. Fonte de títulos (Google Fonts), sem bloquear a página ----- */
  var fonte = document.createElement("link");
  fonte.rel = "stylesheet";
  fonte.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;800;900&display=swap";
  document.head.appendChild(fonte);

  /* 5. Rolagem cinematográfica (opções em assets/fx/rolagem.js) ---- */
  window.ROLAGEM = {
    area: "#conteudo",
    excluir: ["[data-stage]", ".hero-visual", ".cena", ".frase", ".polaroides", ".faq-lista", ".titulo-abre"],
    secoes: [".stage", ".night"],
    saida: ".hero-copy",
    destaque: [".wordmark"],
    barra: false
  };
})();
