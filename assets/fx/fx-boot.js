/* =================================================================
   Efeitos do showroom (abertura, títulos, vitrine) — inicialização
   Carregue no <head>, logo depois do bloco window.FX = { ... }.
   Decide antes da primeira pintura se a abertura roda (uma vez por
   visita) e esconde o título principal até ele ser "digitado".
   ================================================================= */
(function () {
  "use strict";
  var C = window.FX || {};
  var r = document.documentElement;
  r.classList.add("fx");
  // Celular/tablet ou economia de dados: menos coisa animando durante a rolagem
  if ((window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches) ||
      (navigator.connection && navigator.connection.saveData)) r.classList.add("leve");
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  r.classList.add("fx-mov");
  // A rolagem cinematográfica (rolagem.js) cuida dos elementos [data-reveal]
  if (C.rolagem !== false) r.classList.add("fx-rolar");

  var chave = "fx-intro:" + (C.chave || location.pathname);
  var visto = false;
  try { visto = window.sessionStorage.getItem(chave) === "1"; } catch (e) { visto = false; }
  var cores = C.cores || {};
  if (cores.fundo) r.style.setProperty("--fx-intro-fundo", cores.fundo);
  if (C.intro !== false && !visto) r.classList.add("fx-intro-on");

  // Esconde o título principal até o efeito de digitação começar.
  var hero = C.digitar && C.digitar.hero;
  if (hero) {
    r.classList.add("fx-espera");
    var sel = [].concat(hero).map(function (s) { return "html.fx-espera " + s; }).join(",");
    var st = document.createElement("style");
    st.textContent = sel + "{visibility:hidden}";
    document.head.appendChild(st);
  }

  // Segurança: se o script principal falhar, nada fica escondido.
  window.setTimeout(function () { r.classList.remove("fx-intro-on", "fx-espera"); }, 5200);
})();
