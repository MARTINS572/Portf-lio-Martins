/* =================================================================
   Rolagem cinematográfica — revela o conteúdo durante a rolagem
   Carregue com defer, DEPOIS dos outros scripts da página:
     <link rel="stylesheet" href="../../assets/fx/rolagem.css">
     <script src="../../assets/fx/rolagem.js" defer></script>

   Funciona sozinho (detecta títulos, grades de cartões e fotos), e pode
   ser ajustado no bloco de efeitos da página:

   window.FX = { ..., rolagem: {
     area: "main",                    // onde procurar (padrão: <main>)
     hero: ".hero",                   // topo: não é revelado (padrão: 1ª seção)
     excluir: [".algo"],              // nunca animar
     grupos: [".lista"],              // filhos entram em sequência
     itens: [".bloco"],               // sobem ao entrar
     fotos: [".foto"],                // entram com escala suave
     destaque: [".preco"],            // "pop" discreto para o que importa
     parallax: [".hero__foto img"],   // movimento lento (foto em moldura)
     saida: [".hero__texto"],         // some com profundidade ao rolar
     secoes: true,                    // seções com fundo próprio "abrem"
     barra: true,                     // barra fina de progresso no topo
     cor: "#F2A93B",                  // cor da barra (padrão: cores.destaque)
     sistema: false                   // painel: só cartões, sem barra/seções
   } };
   (No portfólio, use window.ROLAGEM = { ... } com as mesmas opções.)

   Garantias:
   - Com "reduzir movimento" ligado, nada é animado.
   - Sem suporte a animação por rolagem, usa IntersectionObserver.
   - Sem os dois, ou se algo falhar, a página fica como está (visível).
   - Nada bloqueia clique: só opacity, translate, scale e clip-path.
   ================================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var C = window.ROLAGEM || (window.FX && window.FX.rolagem) || {};
  if (C === false || (window.FX && window.FX.rolagem === false)) return;
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Celular/tablet (modo leve): cada elemento entra uma vez quando aparece e depois
  // fica parado. Com animação ligada à rolagem, o navegador recalcula todas elas a
  // cada quadro, mesmo as que estão fora da tela, e isso pesa no celular.
  var leve = root.classList.contains("leve") ||
    !!(window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  var forcarTempo = /[?&]rolagem=tempo\b/.test(location.search) || C.forcarTempo === true ||
    (leve && C.forcarTempo !== false && !/[?&]rolagem=css\b/.test(location.search));
  var CSS_OK = !forcarTempo && !!(window.CSS && CSS.supports &&
    CSS.supports("animation-timeline: view()") &&
    CSS.supports("animation-range: entry 0% entry 50%"));
  var IO_OK = "IntersectionObserver" in window;
  if (!CSS_OK && !IO_OK) return;

  var MAX_PASSO = 4;
  var SEL_EXCLUIR = [
    "header", "nav", "footer", "dialog", "template", "noscript", "table", "form", "select",
    "[hidden]", "[aria-hidden='true']", "[role='dialog']", "[role='status']", "[aria-live]",
    "[data-rl-nao]", "details > :not(summary)", ".fx-intro", ".fx-faixas", ".fx-vitrine", ".skip-link", ".comum-toast"
  ].concat(lista(C.excluir)).join(",");
  var SEL_FOTO = "img, picture, video, svg, [role='img'], canvas";
  var FXs = window.FX && window.FX.sistema;
  var sistema = C.sistema !== undefined ? !!C.sistema : !!FXs;

  function lista(v) { return v ? [].concat(v) : []; }
  function $$(s, c) { try { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); } catch (e) { return []; } }
  function css(n) { return window.getComputedStyle(n); }
  function safe(fn, nome) { try { fn(); } catch (e) { if (window.console) console.warn("[rolagem] " + nome + ":", e); } }

  var area = (C.area && doc.querySelector(C.area)) ||
    (sistema && FXs && FXs.area && doc.querySelector(FXs.area)) ||
    doc.querySelector("main") || doc.body;
  var heroes = [];
  var marcados = typeof WeakSet === "function" ? new WeakSet() : null;
  var io = null;

  function jaMarcado(n) { return marcados ? marcados.has(n) : !!n._rl; }
  function guardar(n) { if (marcados) marcados.add(n); else n._rl = true; }

  /* Elemento (ou um ancestral) marcado? Assim não animamos nada duas vezes. */
  function dentroDeMarcado(n) {
    for (var p = n.parentElement; p && p !== area.parentElement; p = p.parentElement) {
      if (jaMarcado(p) && p.classList.contains("rl")) return true;
    }
    return false;
  }
  function excluido(n) {
    if (n.closest(SEL_EXCLUIR)) return true;
    for (var i = 0; i < heroes.length; i++) if (heroes[i].contains(n)) return true;
    return false;
  }
  function visivel(n) {
    if (!n.getClientRects().length) return false;
    var r = n.getBoundingClientRect();
    return r.width > 2 && r.height > 2;
  }

  /* Qual "rolador" manda neste elemento?
     modo "ok"    → a página (ou um painel que rola de verdade): dá para usar a rolagem
     modo "tempo" → algum ancestral recorta (overflow) sem rolar: usamos IntersectionObserver
     modo "nao"   → dentro de algo fixo/grudado: melhor não mexer */
  function rolador(n) {
    // Durante a abertura animada o <html> trava a rolagem (overflow hidden) só por um instante
    var travaAbertura = root.classList.contains("fx-intro-on") || root.classList.contains("intro-on");
    var htmlVisivel = travaAbertura || (css(root).overflowY === "visible" && css(root).overflowX === "visible");
    for (var p = n.parentElement; p; p = p.parentElement) {
      if (p === root) return { modo: "ok", el: null };
      if (p === doc.body && htmlVisivel) return { modo: "ok", el: null };
      var s = css(p);
      if (s.position === "fixed" || s.position === "sticky") return { modo: "nao" };
      var ox = s.overflowX, oy = s.overflowY;
      if (/(hidden|auto|scroll)/.test(ox) || /(hidden|auto|scroll)/.test(oy)) {
        if (/(auto|scroll)/.test(oy) && p.scrollHeight > p.clientHeight + 4) return { modo: "ok", el: p };
        return { modo: "tempo" };
      }
    }
    return { modo: "ok", el: null };
  }

  /* Quanto ainda dá para rolar abaixo do topo do elemento (no rolador dele) */
  function sobraRolagem(n, rol) {
    var r = n.getBoundingClientRect();
    if (rol && rol.el) {
      var b = rol.el.getBoundingClientRect();
      return rol.el.scrollHeight - (r.top - b.top + rol.el.scrollTop);
    }
    var total = Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight);
    return total - (r.top + window.pageYOffset);
  }
  function naTela(n) {
    var r = n.getBoundingClientRect();
    return r.top < window.innerHeight * 0.92 && r.bottom > 0;
  }

  /* ---------- Marcar ---------- */
  function marcar(n, tipo, i, opc) {
    if (!n || jaMarcado(n)) return false;
    opc = opc || {};
    if (!visivel(n) || excluido(n)) return false;
    var s = css(n);
    if (s.animationName && s.animationName !== "none") { guardar(n); return false; }
    if (s.position === "fixed" || s.position === "sticky") { guardar(n); return false; }
    var alvo = opc.quadro || n;
    var rol = rolador(alvo);
    if (rol.modo === "nao") { guardar(n); return false; }
    // O que já está na tela quando a página abre fica como está (nada "apagado" no topo)
    if (naTela(alvo)) { guardar(n); return false; }
    guardar(n);
    i = Math.min(i || 0, MAX_PASSO);
    if (CSS_OK && rol.modo === "ok" && sobraRolagem(alvo, rol) > 260 + i * 36 + 20) {
      n.classList.add("rl", "rl-sd", "rl-" + tipo);
      if (i) n.style.setProperty("--rl-i", String(i));
      return true;
    }
    if (!IO_OK) return false;
    // Alternativa com tempo: entra uma vez quando aparece
    n.classList.add("rl", "rl-" + tipo, "rl-espera");
    if (i) n.style.setProperty("--rl-i", String(i));
    alvo._rlFilhos = (alvo._rlFilhos || []).concat(n);
    observar().observe(alvo);
    return true;
  }

  function observar() {
    if (io) return io;
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        (e.target._rlFilhos || []).forEach(function (n) {
          n.classList.remove("rl-espera");
          n.classList.add("rl-vai");
          var limpar = function () {
            n.classList.remove("rl-vai", "rl-subir", "rl-foto", "rl-zoom", "rl-pop");
            n.removeEventListener("animationend", limpar);
          };
          n.addEventListener("animationend", limpar);
          // Segurança: se o evento não vier, limpa mesmo assim
          window.setTimeout(limpar, 2600);
        });
        e.target._rlFilhos = [];
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    return io;
  }

  /* ---------- Detectar ---------- */
  function filhosVisiveis(n) {
    return Array.prototype.slice.call(n.children).filter(function (c) {
      if (/^(SCRIPT|TEMPLATE|STYLE|LINK|BR)$/.test(c.tagName)) return false;
      var s = css(c);
      if (s.position === "absolute" || s.position === "fixed") return false;
      return visivel(c);
    });
  }
  function assinatura(c) { return c.tagName + "." + ((c.classList && c.classList[0]) || ""); }

  /* Grade de cartões: grid/flex com filhos parecidos e de bom tamanho */
  function ehGrupo(n) {
    var s = css(n);
    var d = s.display;
    var grid = /grid/.test(d), flex = /flex/.test(d);
    if (!grid && !flex) return false;
    if (/(auto|scroll|hidden)/.test(s.overflowX)) return false;   // trilho com rolagem lateral
    var fs = filhosVisiveis(n);
    if (fs.length < (grid ? 2 : 3) || fs.length > 60) return false;
    var cont = {};
    fs.forEach(function (c) { var a = assinatura(c); cont[a] = (cont[a] || 0) + 1; });
    var maior = 0; for (var k in cont) if (cont[k] > maior) maior = cont[k];
    if (maior / fs.length < 0.75) return false;
    var grandes = fs.filter(function (c) { var r = c.getBoundingClientRect(); return r.height >= 64 && r.width >= 100; });
    if (grandes.length / fs.length < 0.75) return false;
    if (n.querySelector("input, select, textarea")) return false;
    return fs;
  }

  /* Índice dentro da linha, para escalonar da esquerda para a direita */
  function indicesPorLinha(fs) {
    var linhas = [];
    return fs.map(function (c) {
      var t = Math.round(c.getBoundingClientRect().top + window.pageYOffset);
      var linha = null;
      for (var i = 0; i < linhas.length; i++) if (Math.abs(linhas[i].t - t) < 6) { linha = linhas[i]; break; }
      if (!linha) { linha = { t: t, n: 0 }; linhas.push(linha); }
      return linha.n++;
    });
  }

  function marcarGrupo(n, fs) {
    fs = fs || filhosVisiveis(n);
    var idx = indicesPorLinha(fs);
    var algum = false;
    fs.forEach(function (c, k) { if (marcar(c, "subir", idx[k])) algum = true; });
    guardar(n);
    // Fotos em moldura dentro dos cartões ganham o zoom suave também
    if (algum) fs.forEach(function (c) { $$("img", c).forEach(function (img) { fotoEmQuadro(img); }); });
  }

  /* Moldura que recorta a foto (overflow hidden/clip e mesmo tamanho) */
  function quadroDe(img) {
    var p = img.parentElement;
    for (var k = 0; k < 3 && p && p !== area; k++, p = p.parentElement) {
      var s = css(p);
      if (/(hidden|clip)/.test(s.overflowX) && /(hidden|clip)/.test(s.overflowY)) {
        var a = p.getBoundingClientRect(), b = img.getBoundingClientRect();
        if (Math.abs(a.width - b.width) < 12 && Math.abs(a.height - b.height) < 12) return p;
        return null;
      }
    }
    return null;
  }
  function fotoEmQuadro(img) {
    if (jaMarcado(img)) return false;
    var q = quadroDe(img);
    if (!q) return false;
    if (CSS_OK) q.classList.add("rl-quadro");
    return marcar(img, "zoom", 0, { quadro: q });
  }

  function marcarFoto(n) {
    if (jaMarcado(n)) return;
    if (dentroDeMarcado(n)) { if (n.tagName === "IMG") fotoEmQuadro(n); return; }
    var r = n.getBoundingClientRect();
    if (r.width < 150 || r.height < 110) return;
    if (n.tagName === "IMG" && fotoEmQuadro(n)) return;
    var alvo = n.tagName === "IMG" && n.parentElement && n.parentElement.tagName === "PICTURE" ? n.parentElement : n;
    var fig = alvo.closest("figure");
    if (fig && area.contains(fig) && !jaMarcado(fig) && !dentroDeMarcado(fig)) alvo = fig;
    marcar(alvo, "foto", 0);
  }

  /* Título da seção e o que vem logo depois (texto, botões) */
  function marcarTitulo(h) {
    if (jaMarcado(h) || dentroDeMarcado(h)) return;
    if (h.tagName === "H3" && h.closest("li, article, [class*='card'], [class*='cartao'], [class*='item']")) return;
    var i = 0;
    var antes = h.previousElementSibling;
    if (antes && !jaMarcado(antes) && antes.textContent.trim().length < 48 && antes.getBoundingClientRect().height < 48 && !antes.querySelector(SEL_FOTO)) {
      if (marcar(antes, "subir", i)) i++;
    }
    if (marcar(h, "subir", i)) i++;
    var prox = h.nextElementSibling;
    for (var k = 0; k < 3 && prox; k++, prox = prox.nextElementSibling) {
      if (jaMarcado(prox)) continue;
      var alto = prox.getBoundingClientRect().height;
      if (/^H[1-3]$/.test(prox.tagName) || alto > 260 || prox.querySelector(SEL_FOTO + ", h2")) break;
      var dsp = css(prox).display;
      if (/^inline/.test(dsp) && !/^(A|BUTTON)$/.test(prox.tagName)) continue;
      if (marcar(prox, "subir", i)) i++;
    }
  }

  function varrer() {
    // Itens de configuração primeiro (têm prioridade sobre a detecção)
    lista(C.secoes === true || C.secoes === undefined ? [] : C.secoes).forEach(function (s) { $$(s).forEach(function (n) { marcarSecao(n, true); }); });
    lista(C.parallax).forEach(function (s) { $$(s).forEach(marcarParallax); });
    lista(C.saida).forEach(function (s) { $$(s).forEach(function (n) { marcarSaida(n); }); });
    (sistema ? [] : [".fx-final__btn"]).concat(lista(C.destaque)).forEach(function (s) { $$(s).forEach(function (n) { if (!dentroDeMarcado(n)) marcar(n, "pop", 0); }); });
    lista(C.grupos).forEach(function (s) { $$(s).forEach(function (n) { if (!jaMarcado(n) && !dentroDeMarcado(n) && !excluido(n)) marcarGrupo(n); }); });
    lista(C.fotos).forEach(function (s) { $$(s).forEach(marcarFoto); });
    lista(C.itens).forEach(function (s) { $$(s).forEach(function (n) { if (!dentroDeMarcado(n)) marcar(n, "subir", 0); }); });
    // Elementos que a página já marcou para "aparecer ao rolar"
    $$("[data-reveal]", area).forEach(function (n) {
      if (dentroDeMarcado(n)) return;
      var irmaos = Array.prototype.slice.call(n.parentElement.children).filter(function (x) { return x.hasAttribute("data-reveal"); });
      marcar(n, "subir", irmaos.length > 1 ? indicesPorLinha(irmaos)[irmaos.indexOf(n)] : 0);
    });
    if (C.auto === false) return;

    // Grades de cartões
    $$("*", area).forEach(function (n) {
      if (jaMarcado(n) || !n.children.length) return;
      if (excluido(n) || dentroDeMarcado(n)) return;
      if (!visivel(n)) return;
      var fs = ehGrupo(n);
      if (fs) marcarGrupo(n, fs);
    });
    if (sistema) return;

    // Listas (passos, benefícios) entram como um bloco
    $$("ul, ol", area).forEach(function (n) {
      if (jaMarcado(n) || excluido(n) || dentroDeMarcado(n) || n.closest("li, button, a, label")) return;
      if (n.children.length < 3) return;
      marcar(n, "subir", 0);
    });
    // Títulos e textos
    $$("h2, h3", area).forEach(function (h) { if (!excluido(h)) marcarTitulo(h); });
    $$("p, blockquote", area).forEach(function (n) {
      if (jaMarcado(n) || excluido(n) || dentroDeMarcado(n)) return;
      if (n.closest("li, button, a, label")) return;
      if (n.tagName === "P" && n.textContent.trim().length < 110) return;
      marcar(n, "subir", 0);
    });
    // Fotos e ilustrações
    $$(SEL_FOTO, area).forEach(function (n) {
      if (excluido(n) || n.closest("button, a.btn, [class*='icone'], [class*='icon']")) return;
      if (n.tagName === "svg" && n.parentElement && n.parentElement.closest("svg")) return;
      marcarFoto(n);
    });
  }

  /* ---------- Efeitos especiais ---------- */
  function marcarSecao(n, forcada) {
    if (!CSS_OK || jaMarcado(n) || excluido(n) && !(n.classList.contains("fx-vitrine") || forcada)) return;
    if (!visivel(n)) return;
    var rol = rolador(n);
    if (rol.modo !== "ok") return;
    var s = css(n);
    if (s.animationName && s.animationName !== "none") return;
    if (!forcada) {
      var fundo = s.backgroundColor, base = css(doc.body).backgroundColor;
      var temFundo = (s.backgroundImage && s.backgroundImage !== "none") || (fundo && fundo !== base && !/rgba\(0, 0, 0, 0\)|transparent/.test(fundo));
      if (!temFundo) return;
    }
    if (sobraRolagem(n, rol) < 480) return;
    var r = n.getBoundingClientRect();
    if (r.top < window.innerHeight) return;          // já está na tela
    if (r.width < window.innerWidth * 0.7) return;    // só faixas largas
    // Algo fixo lá dentro seria recortado: deixa como está
    var fixo = $$("*", n).some(function (x) { var p = css(x).position; return p === "fixed"; });
    if (fixo) return;
    n.classList.add("rl-sd", "rl-secao");
  }
  function marcarParallax(img) {
    if (!CSS_OK || jaMarcado(img)) return;
    if (css(img).animationName !== "none") return;
    var q = quadroDe(img);
    if (!q || rolador(q).modo !== "ok") return;
    guardar(img);
    q.classList.add("rl-quadro");
    img.classList.add("rl-sd", "rl-parallax");
  }
  function marcarSaida(n) {
    if (!CSS_OK || jaMarcado(n)) return;
    if (css(n).animationName !== "none") return;
    var rol = rolador(n);
    if (rol.modo === "nao") return;
    if (rol.modo === "tempo") {
      // O topo recorta o conteúdo (overflow): o próprio topo marca o tempo da saída
      var p = n.parentElement;
      while (p && p !== doc.body && !/(hidden|auto|scroll)/.test(css(p).overflowX + css(p).overflowY)) p = p.parentElement;
      if (!p || p === doc.body || rolador(p).modo !== "ok") return;
      p.classList.add("rl-quadro");
      n.classList.add("rl-pelo-quadro");
    }
    guardar(n);
    n.classList.add("rl-sd", "rl-saida");
  }
  function criarBarra() {
    if (!CSS_OK || sistema || C.barra === false) return;
    if (doc.querySelector(".rl-barra")) return;
    var total = Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight);
    if (total < window.innerHeight * 2.2) return;     // página curta: barra não ajuda
    var cor = C.cor || (window.FX && window.FX.cores && window.FX.cores.destaque);
    if (cor) root.style.setProperty("--rl-cor", cor);
    var b = doc.createElement("div");
    b.className = "rl-barra";
    b.setAttribute("aria-hidden", "true");
    doc.body.appendChild(b);
  }

  function heroPadrao() {
    lista(C.hero).forEach(function (s) { heroes = heroes.concat($$(s)); });
    if (C.hero || sistema) return;            // painel não tem "topo de vitrine"
    $$(".hero, #hero, [data-hero], #inicio", area).forEach(function (h) { heroes.push(h); });
    var primeiro = area.querySelector("section, [class*='hero']");
    if (primeiro && primeiro.getBoundingClientRect().top < window.innerHeight * 0.6) heroes.push(primeiro);
  }

  function secoesAuto() {
    if (sistema || C.secoes === false) return;
    if (C.secoes !== true && C.secoes !== undefined) return;
    $$(":scope > section, :scope > div > section, .fx-vitrine, .fx-final", area).concat($$(".fx-final")).forEach(function (n) { marcarSecao(n, false); });
  }

  /* ---------- Conteúdo que muda depois (filtros, telas de painel) ---------- */
  var agendado = null;
  function reagendar() {
    if (agendado) return;
    agendado = window.setTimeout(function () { agendado = null; safe(varrer, "nova varredura"); }, 350);
  }

  function iniciar() {
    root.classList.add("fx-rolar", CSS_OK ? "rl-css" : "rl-tempo");
    heroPadrao();
    safe(varrer, "varredura");
    safe(secoesAuto, "seções");
    safe(criarBarra, "barra");
    if ("MutationObserver" in window) {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var t = ms[i].target;
          if (t.nodeType === 1 && (t.tagName === "FX-P" || t.tagName === "FX-C" || (t.closest && t.closest("fx-p")))) continue;
          if (ms[i].addedNodes.length || ms[i].type === "attributes") { reagendar(); return; }
        }
      }).observe(area, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "aria-hidden", "open"] });
    }
  }

  window.FXRolagem = { varrer: function () { safe(varrer, "varredura manual"); }, modo: CSS_OK ? "rolagem" : "tempo" };

  // Espera os outros scripts (defer) montarem o conteúdo e a vitrine
  function comecar() { window.setTimeout(function () { safe(iniciar, "início"); }, 60); }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", comecar);
  else comecar();
})();
