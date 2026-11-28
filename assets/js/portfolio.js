/* =================================================================
   Martins | Criação de Sites — comportamento do portfólio
   Sem dependências. Cada parte roda isolada: se uma falhar, as demais
   continuam funcionando.
   ================================================================= */
(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};
  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mov = function () { return root.classList.contains("motion"); };
  var finePointer = !!(window.matchMedia && window.matchMedia("(pointer: fine)").matches);
  var scrollTimeline = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var TYPE_STEP = 30; // ms entre letras (igual ao CSS)

  /* ---------- Utilitários ---------- */
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== "") node.textContent = String(text);
    return node;
  }
  function safe(fn, label) {
    try { fn(); } catch (err) {
      if (window.console && console.error) console.error("[site] Falha em " + label + ":", err);
    }
  }
  function str(value, fallback) { return value === undefined || value === null || value === "" ? (fallback || "") : String(value); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  var HEX = /^#[0-9a-fA-F]{6}$/;

  // Aceita apenas http(s) ou caminhos do próprio site. Bloqueia javascript:, data: etc.
  function safeUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      var url = new URL(value.trim(), window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch (e) { return null; }
  }

  /* ---------- Cores do palco ---------- */
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
  function toHex(c) { return "#" + c.map(function (v) { return Math.round(v).toString(16).padStart(2, "0"); }).join(""); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return toHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function luminance(hex) {
    var c = rgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  // Sem "stage" na configuração: clareia a cor de destaque até o texto escuro ficar legível.
  function stageColor(raw) {
    if (HEX.test(raw.stage || "")) return raw.stage;
    var accent = raw.mockup && raw.mockup.colors && raw.mockup.colors.accent;
    var c = mix(HEX.test(accent || "") ? accent : "#6D28D9", "#FFFFFF", 0.45);
    for (var k = 0; k < 8 && luminance(c) < 0.4; k++) c = mix(c, "#FFFFFF", 0.2);
    return c;
  }

  /* ---------- WhatsApp ---------- */
  var wa = CONFIG.whatsapp || {};
  var waNumber = String(wa.number || "").replace(/\D/g, "");
  var waMessages = wa.messages || {};

  function waLink(message) {
    if (!waNumber) return null;
    var url = "https://wa.me/" + waNumber;
    return message ? url + "?text=" + encodeURIComponent(message) : url;
  }

  function initWhatsApp() {
    $$("[data-wa]").forEach(function (link) {
      var key = link.getAttribute("data-wa");
      var href = waLink(waMessages[key] || waMessages.hello || "");
      if (!href) return;
      link.setAttribute("href", href);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
      if (link.hasAttribute("data-wa-label")) {
        link.setAttribute("aria-label", "Conversar no WhatsApp: " + (wa.display || waNumber) + " (abre em nova aba)");
      }
    });
    $$("[data-wa-display]").forEach(function (node) { node.textContent = wa.display || waNumber; });
  }

  /* ---------- Efeitos de texto ---------- */
  function splitNode(node, count) {
    if (node.nodeType === 3) {
      var frag = doc.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(" ")); return; }
        var word = el("span", "fx-word");
        for (var j = 0; j < part.length; j++) {
          var ch = el("span", "fx-char", part[j]);
          ch.style.setProperty("--i", String(count.i++));
          word.appendChild(ch);
        }
        frag.appendChild(word);
      });
      return frag;
    }
    if (node.nodeType === 1) {
      var clone = node.cloneNode(false);
      Array.prototype.slice.call(node.childNodes).forEach(function (k) { clone.appendChild(splitNode(k, count)); });
      return clone;
    }
    return doc.createTextNode("");
  }

  // Digita o título letra por letra, com desfoque (como no vídeo). O texto
  // fica visível normalmente até o momento em que a animação começa.
  function typeIn(target, baseDelay) {
    if (!target || target.hasAttribute("data-typed")) return;
    target.setAttribute("data-typed", "1");
    if (reduceMotion) return;
    var label = target.textContent.replace(/\s+/g, " ").trim();
    var visual = el("span", "fx");
    visual.setAttribute("aria-hidden", "true");
    var count = { i: 0 };
    Array.prototype.slice.call(target.childNodes).forEach(function (k) { visual.appendChild(splitNode(k, count)); });
    target.textContent = "";
    target.appendChild(el("span", "sr-only", label));
    target.appendChild(visual);
    target.style.setProperty("--base", (baseDelay || 0) + "ms");
    target.classList.add("is-typing");
    // Terminada a digitação, as letras deixam de ser animadas: cada letra animada
    // vira uma camada separada na placa de vídeo, e dezenas delas travam o celular.
    var fim = (baseDelay || 0) + Math.max(0, count.i - 1) * 30 + 500 + 120;
    window.setTimeout(function () { target.classList.remove("is-typing"); }, fim);
  }

  // Embaralha letras até chegar ao texto final (troca de modelo no vídeo).
  function scramble(target, text, duration) {
    text = String(text);
    if (target._raf) window.cancelAnimationFrame(target._raf);
    if (reduceMotion) { target.textContent = text; return; }
    var len = text.length;
    var dur = duration || Math.min(950, 300 + len * 45);
    var start = null;
    target.classList.add("is-glitch");
    function tick(now) {
      if (start === null) start = now;
      var p = Math.min(1, (now - start) / dur);
      var shown = Math.floor(p * len);
      var out = "";
      for (var i = 0; i < len; i++) {
        var c = text.charAt(i);
        out += i < shown || c === " " ? c : GLYPHS.charAt((Math.random() * GLYPHS.length) | 0);
      }
      target.textContent = out;
      if (p < 1) {
        target._raf = window.requestAnimationFrame(tick);
      } else {
        target.textContent = text;
        target._raf = null;
        target.classList.remove("is-glitch");
      }
    }
    target._raf = window.requestAnimationFrame(tick);
  }

  function onVisible(node, fn, options) {
    if (!node) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { io.disconnect(); fn(); }
      });
    }, options || { threshold: 0.35 });
    io.observe(node);
  }

  /* ---------- Abertura + entrada do hero ---------- */
  function startHero() {
    if (root.classList.contains("hero-go")) return;
    var title = $("[data-hero-title]");
    if (root.classList.contains("motion")) typeIn(title, 650);
    root.classList.add("hero-go");
    try { window.dispatchEvent(new CustomEvent("martins:hero")); } catch (e) { /* navegador antigo */ }
  }

  function initIntro() {
    var intro = $("[data-intro]");
    if (!intro || !root.classList.contains("intro-on")) { root.classList.remove("intro-on"); startHero(); return; }
    var chars = $$(".ic", intro);
    var timers = [];
    var done = false;
    function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }
    function finish() {
      if (done) return;
      done = true;
      timers.forEach(window.clearTimeout);
      try { window.sessionStorage.setItem("martins-intro", "1"); } catch (e) { /* sem persistência */ }
      intro.classList.add("is-out");
      startHero();
      window.setTimeout(function () { root.classList.remove("intro-on"); }, 900);
    }
    chars.forEach(function (c, i) {
      later(function () {
        if (i > 0) chars[i - 1].classList.remove("is-last");
        c.classList.add("on", "is-last");
      }, 380 + i * 75);
    });
    later(finish, 380 + chars.length * 75 + 560);
    intro.addEventListener("click", finish);
    doc.addEventListener("keydown", function onKey() { finish(); doc.removeEventListener("keydown", onKey); });
  }

  /* ---------- Projetos ---------- */
  function normalizeLinks(raw) {
    var list = Array.isArray(raw.links) ? raw.links : (raw.url ? [{ label: "Ver demonstração", url: raw.url }] : []);
    var links = list.slice(0, 3).map(function (l) {
      var url = l && safeUrl(l.url);
      return url ? { label: str(l.label, "Abrir demonstração"), url: url } : null;
    });
    // O primeiro link é a demonstração principal: se ele for inválido, nada é publicado.
    if (!links[0]) return [];
    return links.filter(Boolean);
  }

  function normalizeProject(raw, index) {
    if (!raw || typeof raw !== "object" || !raw.name) return null;
    var links = normalizeLinks(raw);
    return {
      id: str(raw.id, "projeto-" + index),
      name: String(raw.name),
      tagline: str(raw.tagline),
      preview: safeUrl(raw.preview),
      estudio: safeUrl(raw.estudio),
      estudioM: raw.estudio ? safeUrl(String(raw.estudio).replace(/\.webp$/, "-m.webp")) : null,
      celular: safeUrl(raw.celular),
      rolagem: safeUrl(raw.rolagem),
      group: str(raw.group),
      category: str(raw.category),
      demo: raw.demo !== false,
      wantsPublish: raw.status === "published" && links.length > 0,
      links: links,
      problem: str(raw.problem),
      features: Array.isArray(raw.features) ? raw.features.slice(0, 6).map(String) : [],
      note: str(raw.note),
      fotos: (Array.isArray(raw.fotos) ? raw.fotos : []).map(function (f) {
        var src = f && safeUrl(f.src);
        return src ? { src: src, mini: src.replace(/\.webp$/, "-p.webp"), legenda: str(f.legenda) } : null;
      }).filter(Boolean),
      stage: stageColor(raw)
    };
  }

  function getProjects() {
    return (Array.isArray(CONFIG.projects) ? CONFIG.projects : []).map(normalizeProject).filter(Boolean);
  }

  /* Confere se a demonstração existe antes de mostrar o botão. Endereços do
     próprio site são testados; externos são exibidos como configurados. */
  var availability = {};
  function checkUrl(url) {
    if (availability[url]) return availability[url];
    var promise;
    var target = new URL(url, window.location.href);
    if (window.location.protocol === "file:" || target.origin !== window.location.origin || !window.fetch) {
      promise = Promise.resolve(true);
    } else {
      promise = window.fetch(target.href, { method: "HEAD", cache: "no-store" })
        .then(function (r) {
          if (r.status === 405 || r.status === 501) {
            return window.fetch(target.href, { cache: "no-store" }).then(function (g) { return g.ok; });
          }
          return r.ok;
        })
        .catch(function () { return false; });
    }
    availability[url] = promise;
    return promise;
  }

  function checkProject(p) {
    return Promise.all(p.links.map(function (l) { return checkUrl(l.url); })).then(function (results) {
      return results[0] ? p.links.filter(function (l, i) { return results[i]; }) : [];
    });
  }

  function isExternal(url) {
    try { return new URL(url, window.location.href).origin !== window.location.origin; } catch (e) { return true; }
  }

  var ARROW_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  function statusNode(kind, text) {
    var node = el("span", "status status-" + kind);
    node.appendChild(el("span", "status-dot"));
    node.appendChild(doc.createTextNode(text));
    return node;
  }

  function demoLink(l, p, className) {
    var a = el("a", className, l.label);
    a.href = l.url;
    if (isExternal(l.url)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", l.label + ": " + p.name + " (abre em nova aba)");
    } else {
      a.setAttribute("aria-label", l.label + ": " + p.name);
    }
    a.insertAdjacentHTML("beforeend", ARROW_SVG);
    return a;
  }

  /* ---------- Celular do topo: projetos como histórias ----------
     Uma tela por vez (carrega só a atual e a próxima), descendo devagar
     como alguém rolando o site. Pausa fora da tela, com a aba escondida
     ou com o mouse em cima. */
  function initHistorias(projects) {
    var box = $("[data-historias]");
    var phone = $("[data-phone]");
    if (!box || !phone) return;
    var itens = projects.filter(function (p) { return p.rolagem || p.celular; });
    if (!itens.length) return;
    var barras = $("[data-hist-barras]");
    var nome = $("[data-hist-nome]");
    var cat = $("[data-hist-cat]");
    var num = $("[data-hist-num]");
    var DUR = 4600;
    phone.style.setProperty("--hist-dur", DUR + "ms");
    box.textContent = "";
    if (barras) barras.textContent = "";
    var figs = itens.map(function (p) {
      var f = el("figure", "historia");
      var img = el("img");
      img.alt = "";
      img.decoding = "async";
      img.width = p.rolagem ? 400 : 480;
      img.height = p.rolagem ? 2000 : 656;
      f.appendChild(img);
      box.appendChild(f);
      var bar = el("span");
      bar.appendChild(el("i"));
      if (barras) barras.appendChild(bar);
      return { f: f, img: img, p: p, bar: bar, pedida: false };
    });
    function carregar(k) {
      var x = figs[(k + figs.length) % figs.length];
      if (x.pedida) return;
      x.pedida = true;
      // Sem a tela comprida, usa a tela curta do celular
      x.img.addEventListener("error", function reserva() {
        if (!x.p.rolagem || !x.p.celular || x.img.src.indexOf(x.p.celular) >= 0) return;
        x.img.removeEventListener("error", reserva);
        x.img.src = x.p.celular;
      });
      x.img.src = x.p.rolagem || x.p.celular;
    }
    function medir(x) {
      var desce = Math.max(0, x.img.getBoundingClientRect().height - box.clientHeight);
      x.f.style.setProperty("--hist-desce", (-desce).toFixed(0) + "px");
    }
    var atual = -1;
    var timer = null;
    var inicio = 0;
    var restante = DUR;
    var pausas = { fora: false, aba: false, mouse: false, espera: true };
    function pausado() { return pausas.fora || pausas.aba || pausas.mouse || pausas.espera; }
    function contar(ms) {
      window.clearTimeout(timer);
      restante = ms;
      if (!mov() || pausado()) return;
      inicio = Date.now();
      timer = window.setTimeout(function () { mostrar(atual + 1); }, ms);
    }
    function mostrar(k) {
      k = (k + figs.length) % figs.length;
      if (atual >= 0 && atual !== k) figs[atual].f.classList.remove("is-on", "is-rolando");
      atual = k;
      var x = figs[k];
      figs.forEach(function (y, i) { y.bar.classList.toggle("is-feita", i < k); y.bar.classList.remove("is-on"); });
      carregar(k);
      carregar(k + 1);
      var go = function () {
        if (atual !== k) return;
        // O nome troca junto com a imagem (e não antes dela chegar)
        nome.textContent = x.p.name;
        cat.textContent = x.p.category;
        num.textContent = pad(k + 1) + " / " + pad(figs.length);
        medir(x);
        x.f.classList.add("is-on");
        if (!mov()) return;
        void x.bar.offsetWidth;
        x.bar.classList.add("is-on");
        x.f.classList.remove("is-rolando");
        void x.f.offsetWidth;
        x.f.classList.add("is-rolando");
        contar(DUR);
      };
      if (x.img.complete && x.img.naturalWidth) go();
      else {
        x.img.addEventListener("load", go, { once: true });
        x.img.addEventListener("error", function () {
          var temReserva = x.p.rolagem && x.p.celular && x.img.src.indexOf(x.p.celular) < 0;
          if (atual === k && !temReserva) contar(400);
        }, { once: true });
      }
    }
    function atualizarPausa() {
      var p = pausado();
      phone.classList.toggle("is-pausado", p);
      if (p) {
        if (timer) { window.clearTimeout(timer); timer = null; restante = Math.max(300, restante - (Date.now() - inicio)); }
      } else if (!timer && atual >= 0 && mov()) {
        contar(restante);
      }
    }
    mostrar(0);
    function comecar() { pausas.espera = false; atualizarPausa(); }
    if (root.classList.contains("hero-go") || !mov()) comecar();
    else window.addEventListener("martins:hero", comecar, { once: true });
    doc.addEventListener("visibilitychange", function () { pausas.aba = doc.hidden; atualizarPausa(); });
    phone.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { pausas.mouse = true; atualizarPausa(); } });
    phone.addEventListener("pointerleave", function () { pausas.mouse = false; atualizarPausa(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { pausas.fora = !e.isIntersecting; atualizarPausa(); });
      }, { threshold: 0.05 }).observe(phone);
    }
    window.addEventListener("resize", function () { if (atual >= 0) medir(figs[atual]); });
  }

  /* ---------- Selos do topo: seguem o mouse em camadas ---------- */
  function initSelos() {
    var visual = $("[data-hero-visual]");
    var selos = visual ? $(".selos", visual) : null;
    if (!selos) return;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visual.classList.toggle("is-fora", !e.isIntersecting); });
      }).observe(visual);
    }
    if (!mov() || !finePointer) return;
    var hero = visual.closest(".hero") || visual;
    var raf = null;
    var mx = 0;
    var my = 0;
    hero.addEventListener("pointermove", function (e) {
      var r = visual.getBoundingClientRect();
      mx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      my = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1);
      if (raf) return;
      raf = window.requestAnimationFrame(function () {
        raf = null;
        selos.style.setProperty("--mx", mx.toFixed(3));
        selos.style.setProperty("--my", my.toFixed(3));
      });
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      selos.style.setProperty("--mx", "0");
      selos.style.setProperty("--my", "0");
    });
  }

  function initStage(projects) {
    var stage = $("[data-stage]");
    var cabecalho = $("[data-header]");
    if (!stage || !projects.length) return;

    var groupsBox = $("[data-groups]", stage);
    var thumbsBox = $("[data-thumbs]", stage);
    var titleFx = $("[data-stage-title]", stage);
    var titleName = $("[data-stage-name]", stage);
    var cat = $("[data-stage-cat]", stage);
    var tag = $("[data-stage-tag]", stage);
    var idx = $("[data-stage-index]", stage);
    var total = $("[data-stage-total]", stage);
    var car = $("[data-car]", stage);
    var img = $("[data-stage-img]", stage);
    var info = $("[data-stage-info]", stage);
    var desc = $("[data-stage-desc]", stage);
    var feats = $("[data-stage-features]", stage);
    var note = $("[data-stage-note]", stage);
    var actions = $("[data-stage-actions]", stage);
    var live = $("[data-stage-live]", stage);
    var groupNames = CONFIG.groups || {};
    var ESTUDIO_SIZES = "(max-width: 600px) 320px, (max-width: 960px) 94vw, 900px";
    var groupKeys = Object.keys(groupNames).filter(function (k) {
      return projects.some(function (p) { return p.group === k; });
    });
    var current = -1;
    var currentGroup = null;
    var swapTimer = null;
    var firstRender = true;

    // Pré-carrega só os vizinhos do projeto atual (e só quando o palco
    // está perto da tela), para a página abrir leve.
    var pertoDaTela = false;
    var precarregados = {};
    function precarregar(k) {
      var p = projects[(k + projects.length) % projects.length];
      if (!p || precarregados[p.id] || !pertoDaTela) return;
      precarregados[p.id] = true;
      var pre = new Image();
      if (p.estudio && p.estudioM) { pre.sizes = ESTUDIO_SIZES; pre.srcset = p.estudioM + " 960w, " + p.estudio + " 1600w"; }
      pre.src = p.estudioM || p.estudio || p.preview;
    }

    total.textContent = pad(projects.length);

    function inGroup(key) { return projects.filter(function (p) { return !key || p.group === key; }); }

    function renderGroups() {
      groupsBox.textContent = "";
      if (groupKeys.length < 2) { groupsBox.hidden = true; return; }
      groupKeys.forEach(function (key) {
        var b = el("button", "group-btn");
        b.type = "button";
        b.setAttribute("data-group", key);
        b.setAttribute("aria-pressed", "false");
        b.appendChild(doc.createTextNode(groupNames[key]));
        b.appendChild(el("span", "group-count", pad(inGroup(key).length)));
        b.addEventListener("click", function () {
          if (key === currentGroup) return;
          var first = inGroup(key)[0];
          select(projects.indexOf(first), "next");
        });
        groupsBox.appendChild(b);
      });
    }

    function renderThumbs(key) {
      currentGroup = key;
      thumbsBox.textContent = "";
      $$(".group-btn", groupsBox).forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-group") === key ? "true" : "false");
      });
      inGroup(groupKeys.length > 1 ? key : null).forEach(function (p) {
        var li = el("li");
        var b = el("button", "thumb");
        b.type = "button";
        b.setAttribute("data-index", String(projects.indexOf(p)));
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", p.name + " — " + p.category);
        if (p.estudio || p.preview) {
          var t = el("img");
          t.alt = "";
          t.width = 160;
          t.height = 100;
          t.loading = "lazy";
          t.decoding = "async";
          t.src = p.estudio ? p.estudio.replace(/\.webp$/, "-p.webp") : p.preview;
          if (p.estudio) b.classList.add("thumb--estudio");
          t.addEventListener("error", function () { t.replaceWith(el("span", "thumb-fallback", p.name.slice(0, 2).toUpperCase())); });
          b.appendChild(t);
        } else {
          b.appendChild(el("span", "thumb-fallback", p.name.slice(0, 2).toUpperCase()));
        }
        li.appendChild(b);
        thumbsBox.appendChild(li);
      });
    }

    function fillActions(p) {
      actions.textContent = "";
      if (!p.wantsPublish) {
        actions.appendChild(statusNode("preparing", "Em preparação"));
        actions.appendChild(el("span", "status-note", "Link em breve"));
        return;
      }
      if (CONFIG.previewOnly) {
        // Prévia sem as pastas das demos (ex.: artefato): não testa nem cria links quebrados.
        actions.appendChild(statusNode("published", "Demonstração pronta"));
        actions.appendChild(el("span", "status-note", "Abre no site publicado"));
        return;
      }
      actions.appendChild(statusNode("checking", "Verificando demonstração…"));
      var conferir = CONFIG.confiarLinks ? Promise.resolve(p.links) : checkProject(p);
      conferir.then(function (liveLinks) {
        if (projects[current] !== p) return;
        actions.textContent = "";
        if (!liveLinks.length) {
          actions.appendChild(statusNode("preparing", "Em preparação"));
          actions.appendChild(el("span", "status-note", "Link em breve"));
          return;
        }
        liveLinks.forEach(function (l, i) {
          actions.appendChild(demoLink(l, p, i === 0 ? "btn btn-ink" : "btn btn-ghost"));
        });
      });
    }

    var fotosBox = $("[data-stage-fotos]", stage);
    var fotosLista = fotosBox ? $("ul", fotosBox) : null;
    var janela = $("[data-foto-janela]");
    function abrirFoto(f, nome) {
      if (!janela) return;
      var img = $("img", janela);
      img.src = f.src;
      img.alt = f.legenda || nome;
      $("figcaption", janela).textContent = (f.legenda ? f.legenda + " · " : "") + nome + " · imagem ilustrativa";
      if (typeof janela.showModal === "function") janela.showModal(); else janela.setAttribute("open", "");
    }
    function fillFotos(p) {
      if (!fotosBox) return;
      fotosLista.textContent = "";
      fotosBox.hidden = !p.fotos.length;
      p.fotos.forEach(function (f) {
        var li = el("li");
        var b = el("button", "stage-foto");
        b.type = "button";
        b.setAttribute("aria-label", "Ampliar imagem: " + (f.legenda || p.name));
        var im = el("img");
        im.src = f.mini;
        im.alt = "";
        im.loading = "lazy";
        im.decoding = "async";
        im.addEventListener("error", function () { if (im.src !== f.src) im.src = f.src; });
        b.appendChild(im);
        b.addEventListener("click", function () { abrirFoto(f, p.name); });
        li.appendChild(b);
        fotosLista.appendChild(li);
      });
    }

    function fillInfo(p) {
      fillFotos(p);
      desc.textContent = p.problem || p.tagline;
      feats.textContent = "";
      p.features.forEach(function (f) { feats.appendChild(el("li", null, f)); });
      feats.hidden = !p.features.length;
      note.textContent = p.note;
      note.hidden = !p.note;
      fillActions(p);
    }

    var estudio = $("[data-stage-estudio]", stage);
    var carArea = $(".stage-car", stage);
    function swapImage(p) {
      var temEstudio = !!(p.estudio && estudio);
      car.classList.toggle("tem-estudio", temEstudio);
      carArea.classList.toggle("tem-estudio", temEstudio);
      if (temEstudio) {
        if (p.estudioM) { estudio.sizes = ESTUDIO_SIZES; estudio.srcset = p.estudioM + " 960w, " + p.estudio + " 1600w"; }
        else estudio.removeAttribute("srcset");
        estudio.src = p.estudioM || p.estudio;
        estudio.alt = "Demonstração " + p.name + " aberta no notebook e no celular";
      }
      if (!p.preview) { img.removeAttribute("src"); img.alt = ""; return; }
      img.src = p.preview;
      img.alt = "Captura da demonstração " + p.name;
    }

    function select(i, dir) {
      i = (i + projects.length) % projects.length;
      if (i === current) return;
      var p = projects[i];
      current = i;

      if (groupKeys.length > 1 && p.group !== currentGroup) renderThumbs(p.group);
      $$(".thumb", thumbsBox).forEach(function (b) {
        var on = Number(b.getAttribute("data-index")) === i;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && !firstRender && b.scrollIntoView && thumbsBox.scrollWidth > thumbsBox.clientWidth) {
          b.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest", inline: "center" });
        }
      });

      precarregar(i + 1);
      precarregar(i - 1);
      stage.style.setProperty("--stage", p.stage);
      // a cor vai só para o cabeçalho (no <html> ela recalcularia a página toda)
      if (cabecalho) cabecalho.style.setProperty("--stage", p.stage);
      titleName.textContent = p.name;
      cat.textContent = p.category;
      tag.hidden = !p.demo;
      idx.textContent = pad(i + 1);
      if (live && !firstRender) live.textContent = p.name + ", " + p.category + ". Projeto " + (i + 1) + " de " + projects.length + ".";

      if (firstRender || reduceMotion || !root.classList.contains("motion")) {
        titleFx.textContent = p.name;
        swapImage(p);
        fillInfo(p);
        firstRender = false;
        return;
      }

      scramble(titleFx, p.name);
      stage.setAttribute("data-dir", dir || "next");
      window.clearTimeout(swapTimer);
      car.classList.remove("is-pre");
      car.classList.add("is-out");
      info.classList.add("is-swapping");
      swapTimer = window.setTimeout(function () {
        swapImage(p);
        fillInfo(p);
        car.classList.remove("is-out");
        car.classList.add("is-pre");
        void car.offsetWidth; // aplica a posição inicial antes de animar a entrada
        car.classList.remove("is-pre");
        info.classList.remove("is-swapping");
      }, 280);
    }

    thumbsBox.addEventListener("click", function (e) {
      var b = e.target.closest(".thumb");
      if (!b) return;
      var i = Number(b.getAttribute("data-index"));
      select(i, i < current ? "prev" : "next");
    });

    // Setas do teclado dentro da lista de miniaturas.
    thumbsBox.addEventListener("keydown", function (e) {
      var keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!(e.key in keys)) return;
      var list = $$(".thumb", thumbsBox);
      var pos = list.indexOf(doc.activeElement);
      if (pos < 0) return;
      e.preventDefault();
      var next = list[clamp(pos + keys[e.key], 0, list.length - 1)];
      next.focus();
      var i = Number(next.getAttribute("data-index"));
      select(i, keys[e.key] > 0 ? "next" : "prev");
    });

    $("[data-prev]", stage).addEventListener("click", function () { select(current - 1, "prev"); });
    $("[data-next]", stage).addEventListener("click", function () { select(current + 1, "next"); });

    // Arrastar para o lado no celular troca o projeto.
    var touchX = null;
    carArea.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    carArea.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 50) select(current + (dx < 0 ? 1 : -1), dx < 0 ? "next" : "prev");
    }, { passive: true });

    renderGroups();
    renderThumbs(groupKeys[0] || null);
    select(0);

    if ("IntersectionObserver" in window) {
      var perto = new IntersectionObserver(function (es) {
        if (!es.some(function (e) { return e.isIntersecting; })) return;
        perto.disconnect();
        pertoDaTela = true;
        precarregar(current + 1);
        precarregar(current - 1);
      }, { rootMargin: "600px 0px" });
      perto.observe(stage);
    } else { pertoDaTela = true; }

    // A cor "acende" quando o palco entra na tela.
    if (reduceMotion || !("IntersectionObserver" in window)) stage.classList.add("is-lit");
    else onVisible(stage, function () { stage.classList.add("is-lit"); }, { threshold: 0.25 });
  }

  function initJanelaFoto() {
    var janela = $("[data-foto-janela]");
    if (!janela) return;
    function fechar() { if (typeof janela.close === "function") janela.close(); else janela.removeAttribute("open"); }
    $$("[data-fechar-foto]", janela).forEach(function (b) { b.addEventListener("click", fechar); });
    janela.addEventListener("click", function (e) { if (e.target === janela) fechar(); });
  }

  function initProjects() {
    safe(initJanelaFoto, "janela de foto");
    var projects = getProjects();
    safe(function () { initHistorias(projects); }, "histórias do celular");
    safe(function () { initStage(projects); }, "vitrine");
  }

  /* ---------- Títulos que digitam ao aparecer ---------- */
  function initTitles() {
    if (!root.classList.contains("motion")) return;
    $$("[data-type-in]").forEach(function (t) {
      onVisible(t, function () { typeIn(t, 0); }, { threshold: 0.6 });
    });
    $$("[data-scramble-in]").forEach(function (t) {
      var text = t.textContent;
      onVisible(t, function () { scramble(t, text, 900); }, { threshold: 0.6 });
    });
    var mark = $("[data-wordmark]");
    onVisible(mark, function () { mark.classList.add("is-lit"); }, { threshold: 0.5 });
  }

  /* ---------- Menu do celular ---------- */
  function initMenu() {
    var toggle = $("[data-menu-toggle]");
    var menu = $("[data-menu]");
    if (!toggle || !menu) return;

    function focusables() { return [toggle].concat($$("a[href], button:not([disabled])", menu)); }

    function open() {
      menu.hidden = false;
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      root.classList.add("menu-open");
      doc.body.style.overflow = "hidden";
      var first = $("a", menu);
      if (first) first.focus();
    }
    function close(returnFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      root.classList.remove("menu-open");
      doc.body.style.overflow = "";
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", function () { if (menu.hidden) open(); else close(true); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
    doc.addEventListener("keydown", function (e) {
      if (menu.hidden) return;
      if (e.key === "Escape") { e.preventDefault(); close(true); return; }
      if (e.key === "Tab") {
        var items = focusables();
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var desktop = window.matchMedia("(min-width: 961px)");
    var onDesktop = function (e) { if (e.matches) close(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  /* ---------- Rolagem: tom do cabeçalho, progresso, navegação e pista ----------
     A posição das seções é medida só quando o tamanho da página muda (carregou
     uma imagem, abriu uma dúvida, girou o celular). A cada quadro de rolagem sobra
     só uma conta com scrollY: nada de medir a página nem "procurar o elemento sob
     o ponto", que era o que travava a rolagem no celular. */
  function initScroll() {
    var header = $("[data-header]");
    var bar = $("[data-progress]");
    var track = $("[data-track]");
    var laps = track ? $$(".lap", track) : [];
    var navLinks = $$("[data-nav]");
    var sections = navLinks.map(function (a) { return doc.getElementById(a.getAttribute("data-nav")); });
    var barraCSS = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
    var tons = $$("[data-tone]");
    var rodape = $(".footer");
    if (rodape) tons.push(rodape);

    var ticking = false;
    var estado = { rolado: null, tom: null, ativo: undefined, fill: -1, barra: -1 };
    var m = { linha: 0, max: 0, tons: [], secs: [], pista: null };

    if (bar && barraCSS) root.classList.add("barra-css");

    function medir() {
      var y = window.scrollY || window.pageYOffset;
      var faixa = function (n) { var r = n.getBoundingClientRect(); return { el: n, top: r.top + y, bottom: r.bottom + y }; };
      m.linha = header ? Math.round(header.getBoundingClientRect().bottom) + 2 : 0;
      m.max = doc.documentElement.scrollHeight - window.innerHeight;
      m.tons = tons.map(faixa);
      m.secs = sections.map(function (sec) { return sec ? faixa(sec) : null; });
      m.pista = track ? faixa(track) : null;
    }

    function aplicarTom(y) {
      if (!header) return;
      var linha = y + m.linha;
      var sec = null;
      // a última que contém a linha é a mais interna (o palco fica dentro da vitrine)
      for (var i = 0; i < m.tons.length; i++) { var t = m.tons[i]; if (t.top <= linha && t.bottom > linha) sec = t.el; }
      var tom = "light";
      if (sec && sec === rodape) tom = "dark";
      else if (sec) {
        tom = sec.getAttribute("data-tone");
        if (tom === "stage" && !sec.classList.contains("is-lit")) tom = "light";
      }
      if (tom !== estado.tom) { estado.tom = tom; root.setAttribute("data-header-tone", tom); }
    }

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var vh = window.innerHeight;
      var rolado = y > 8;
      if (rolado !== estado.rolado) { estado.rolado = rolado; root.classList.toggle("is-scrolled", rolado); }
      if (bar && !barraCSS) {
        var p = m.max > 0 ? Math.round(clamp(y / m.max, 0, 1) * 1000) / 1000 : 0;
        if (p !== estado.barra) { estado.barra = p; bar.style.setProperty("--p", String(p)); }
      }
      aplicarTom(y);

      var meio = y + vh * 0.4;
      var ativo = null;
      for (var k = 0; k < m.secs.length; k++) { var s = m.secs[k]; if (s && s.top <= meio && s.bottom > meio) { ativo = navLinks[k]; break; } }
      if (ativo !== estado.ativo) {
        estado.ativo = ativo;
        navLinks.forEach(function (a) { if (a === ativo) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      }

      if (m.pista) {
        var topo = m.pista.top - y, base = m.pista.bottom - y;
        if (topo < vh * 1.2 && base > -vh * 0.2) {
          var a = vh * 0.85 - topo;
          var b = base - vh * 0.55;
          var fill = a <= 0 ? 0 : b <= 0 ? 1 : a / (a + b);
          fill = Math.round(fill * 1000) / 1000;
          if (fill !== estado.fill) {
            estado.fill = fill;
            track.style.setProperty("--fill", String(fill));
            laps.forEach(function (lap, i) { lap.classList.toggle("is-on", fill >= (laps.length > 1 ? i / laps.length : 0) + 0.02); });
          }
        }
      }
    }

    function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
    var remedir = false;
    function pedirMedida() {
      if (remedir) return;
      remedir = true;
      window.requestAnimationFrame(function () { remedir = false; medir(); update(); });
    }
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", pedirMedida);
    window.addEventListener("load", pedirMedida);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(pedirMedida);
    // a página mudou de altura (imagem carregou, dúvida abriu): mede de novo
    if ("ResizeObserver" in window) new ResizeObserver(pedirMedida).observe(doc.body);
    // O palco acende sozinho: o tom do cabeçalho acompanha
    var palco = $("[data-stage]");
    if (palco && "MutationObserver" in window) {
      new MutationObserver(function () { aplicarTom(window.scrollY || window.pageYOffset); }).observe(palco, { attributes: true, attributeFilter: ["class"] });
    }
    medir();
    update();
  }

  /* ---------- Formulário → WhatsApp ---------- */
  function initForm() {
    var form = $("[data-form]");
    if (!form) return;
    var status = $("[data-form-status]", form);
    var attempted = false;

    var rules = {
      nome: function (v) {
        if (!v) return "Informe seu nome para continuar.";
        if (v.length < 2) return "Digite pelo menos 2 letras.";
        return "";
      },
      servico: function (v) { return v ? "" : "Escolha o tipo de projeto."; }
    };

    function setError(name, message) {
      var field = $('[data-field="' + name + '"]', form);
      var input = form.elements[name];
      var error = $("#f-" + name + "-erro", form);
      if (!field || !input) return;
      field.classList.toggle("is-invalid", !!message);
      if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
      if (error) { error.textContent = message; error.hidden = !message; }
    }

    function validate() {
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var input = form.elements[name];
        var message = rules[name]((input.value || "").trim());
        setError(name, message);
        if (message && !firstInvalid) firstInvalid = input;
      });
      return firstInvalid;
    }

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      var handler = function () { if (attempted) setError(name, rules[name]((input.value || "").trim())); };
      input.addEventListener("input", handler);
      input.addEventListener("change", handler);
    });

    function showStatus(isError, text, href) {
      if (!status) return;
      status.textContent = "";
      status.classList.toggle("is-error", isError);
      status.appendChild(doc.createTextNode(text));
      if (href) {
        status.appendChild(doc.createTextNode(" "));
        var a = el("a", null, "Abrir o WhatsApp");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        status.appendChild(a);
      }
      status.hidden = false;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      attempted = true;
      var invalid = validate();
      if (invalid) {
        if (status) status.hidden = true;
        invalid.focus();
        return;
      }
      var get = function (n) { return limparTexto(form.elements[n].value); };
      var parts = ["Olá, Martins! Vim pelo seu portfólio e gostaria de um orçamento.", "", "Nome: " + get("nome")];
      if (get("negocio")) parts.push("Negócio: " + get("negocio"));
      parts.push("Preciso de: " + get("servico"));
      if (get("mensagem")) parts.push("", get("mensagem"));
      var href = waLink(parts.join("\n"));
      if (!href) {
        showStatus(true, "Não foi possível montar o link do WhatsApp. Verifique o número em assets/js/config.js.");
        return;
      }
      window.open(href, "_blank", "noopener,noreferrer");
      showStatus(false, "Mensagem pronta para você revisar e enviar no WhatsApp. Se a conversa não abriu em uma nova aba, use o link:", href);
    });
  }

  // Tira caracteres invisíveis de controle e excesso de linhas em branco.
  function limparTexto(v) {
    return String(v || "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  /* ---------- Tema claro / escuro ---------- */
  function initTema() {
    var btn = $("[data-tema-toggle]");
    if (!btn) return;
    var meta = $('meta[name="theme-color"]');
    function atual() { return root.getAttribute("data-tema") === "escuro" ? "escuro" : "claro"; }
    function rotular() {
      var escuro = atual() === "escuro";
      btn.setAttribute("aria-label", escuro ? "Ativar tema claro" : "Ativar tema escuro");
      btn.setAttribute("title", escuro ? "Tema claro" : "Tema escuro");
    }
    function aplicar(t) {
      root.setAttribute("data-tema", t);
      if (meta) meta.setAttribute("content", t === "escuro" ? "#0C0C0E" : "#F1F1EE");
      rotular();
    }
    rotular();
    btn.addEventListener("click", function () {
      var novo = atual() === "escuro" ? "claro" : "escuro";
      try { window.localStorage.setItem("martins-tema", novo); } catch (e) { /* sem persistência */ }
      root.removeAttribute("data-tema-auto");
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + r.height / 2;
      root.style.setProperty("--tx", x.toFixed(0) + "px");
      root.style.setProperty("--ty", y.toFixed(0) + "px");
      root.style.setProperty("--tr", Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))) + "px");
      if (doc.startViewTransition && mov()) doc.startViewTransition(function () { aplicar(novo); });
      else aplicar(novo);
    });
    // Sem escolha salva, acompanha o aparelho se ele trocar de tema.
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var seguir = function (e) { if (root.hasAttribute("data-tema-auto")) aplicar(e.matches ? "escuro" : "claro"); };
      if (mq.addEventListener) mq.addEventListener("change", seguir); else if (mq.addListener) mq.addListener(seguir);
    }
  }

  /* ---------- Palavra que troca dentro da frase ---------- */
  function initTroca() {
    $$("[data-troca]").forEach(function (box) {
      var palavras = box.getAttribute("data-troca").split("|").map(function (w) { return w.trim(); }).filter(Boolean);
      if (palavras.length < 2) return;
      box.textContent = "";
      var trilho = el("span", "troca-trilho");
      palavras.forEach(function (w) { trilho.appendChild(el("span", "troca-palavra", w)); });
      box.appendChild(trilho);
      var i = 0;
      var timer = null;
      function largura() {
        var w = trilho.children[i].getBoundingClientRect().width;
        box.style.width = "calc(" + w.toFixed(1) + "px + 0.52em)";
      }
      function passo() {
        i = (i + 1) % palavras.length;
        trilho.style.transform = "translateY(" + (-1.12 * i).toFixed(2) + "em)";
        largura();
      }
      largura();
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(largura);
      window.addEventListener("resize", largura);
      if (!mov() || !("IntersectionObserver" in window)) return;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          window.clearInterval(timer);
          timer = e.isIntersecting ? window.setInterval(passo, 2300) : null;
        });
      }, { threshold: 0.4 }).observe(box);
    });
  }

  /* ---------- Polaroides (navegadores sem animação por rolagem) ---------- */
  function initPolaroides() {
    var ul = $("[data-polaroides]");
    if (!ul) return;
    $$(".polaroide", ul).forEach(function (li, i) { li.style.setProperty("--i", String(i)); });
    // No modo leve (celular) elas chegam uma vez, com tempo, em vez de seguir a rolagem
    if (!mov() || (scrollTimeline && !root.classList.contains("leve")) || !("IntersectionObserver" in window)) return;
    if (ul.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    ul.classList.add("pola-espera");
    onVisible(ul, function () {
      ul.classList.add("pola-vai");
      ul.classList.remove("pola-espera");
    }, { threshold: 0.15 });
  }

  /* ---------- Botões: preenchimento a partir do ponteiro, ímã e onda ---------- */
  function initBotoes() {
    if (!mov()) return;
    function botao(t) { return t && t.closest ? t.closest(".btn") : null; }
    function origem(b, e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--bx", (e.clientX - r.left).toFixed(0) + "px");
      b.style.setProperty("--by", (e.clientY - r.top).toFixed(0) + "px");
      return r;
    }
    doc.addEventListener("pointerover", function (e) {
      var b = botao(e.target);
      if (b && !b.contains(e.relatedTarget)) origem(b, e);
    }, { passive: true });
    doc.addEventListener("pointerout", function (e) {
      var b = botao(e.target);
      if (!b || b.contains(e.relatedTarget)) return;
      origem(b, e);
      b.style.removeProperty("--mgx");
      b.style.removeProperty("--mgy");
    }, { passive: true });
    if (finePointer) {
      doc.addEventListener("pointermove", function (e) {
        var b = botao(e.target);
        if (!b || e.pointerType !== "mouse") return;
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty("--mgx", (clamp(dx, -1, 1) * 5).toFixed(1) + "px");
        b.style.setProperty("--mgy", (clamp(dy, -1, 1) * 4).toFixed(1) + "px");
      }, { passive: true });
    }
    doc.addEventListener("pointerdown", function (e) {
      var b = botao(e.target);
      if (!b) return;
      var r = b.getBoundingClientRect();
      var onda = el("span", "btn-onda");
      onda.setAttribute("aria-hidden", "true");
      onda.style.left = (e.clientX - r.left).toFixed(0) + "px";
      onda.style.top = (e.clientY - r.top).toFixed(0) + "px";
      b.appendChild(onda);
      var tirar = function () { if (onda.parentNode) onda.parentNode.removeChild(onda); };
      onda.addEventListener("animationend", tirar);
      window.setTimeout(tirar, 900);
    }, { passive: true });
  }

  function initYear() {
    $$("[data-year]").forEach(function (n) { n.textContent = String(new Date().getFullYear()); });
  }

  /* ---------- Cena "por dentro do site" ----------
     1. Liga as animações da cena só quando ela está perto da tela (.cena-perto):
        longe dela, o navegador não precisa recalcular nada da cena a cada quadro.
     2. Nos navegadores sem rolagem no CSS (.cena-js), informa o quanto da cena já
        passou (--cena-p, 0 a 1) e as animações pausadas andam até esse ponto.
        A posição da cena é medida só quando o tamanho da página muda. */
  function initCena() {
    var cena = $("[data-cena]");
    if (!cena || !root.classList.contains("cena-anima")) return;
    var modoJs = root.classList.contains("cena-js");
    var topo = 0, curso = 1, ativo = false, pedido = false, ultimo = -1;
    function medir() {
      var y = window.scrollY || window.pageYOffset;
      topo = cena.getBoundingClientRect().top + y;
      curso = Math.max(1, cena.offsetHeight - window.innerHeight);
    }
    function passo() {
      pedido = false;
      var y = window.scrollY || window.pageYOffset;
      var p = Math.round(clamp((y - topo) / curso, 0, 1) * 1000) / 1000;
      if (p !== ultimo) { ultimo = p; cena.style.setProperty("--cena-p", String(p)); }
    }
    function pedir() { if (modoJs && ativo && !pedido) { pedido = true; window.requestAnimationFrame(passo); } }
    function perto(sim) {
      ativo = sim;
      if (modoJs && sim) { medir(); passo(); }
      cena.classList.toggle("cena-perto", sim);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { perto(es[es.length - 1].isIntersecting); }, { rootMargin: "100% 0px" }).observe(cena);
    } else {
      perto(true);
    }
    if (modoJs) {
      window.addEventListener("scroll", pedir, { passive: true });
      window.addEventListener("resize", function () { medir(); pedir(); });
      if ("ResizeObserver" in window) new ResizeObserver(function () { medir(); pedir(); }).observe(doc.body);
      medir();
    }
  }

  function start() {
    safe(initTema, "tema");
    safe(initWhatsApp, "WhatsApp");
    safe(initProjects, "projetos");
    safe(initIntro, "abertura");
    safe(initTitles, "títulos");
    safe(initMenu, "menu");
    safe(initScroll, "rolagem");
    safe(initCena, "cena por dentro do site");
    safe(initForm, "formulário");
    safe(initSelos, "selos");
    safe(initTroca, "palavra que troca");
    safe(initPolaroides, "polaroides");
    safe(initBotoes, "botões");
    safe(initYear, "rodapé");
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start);
  else start();
})();
