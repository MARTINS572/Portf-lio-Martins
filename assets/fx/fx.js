/* =================================================================
   Efeitos do showroom — o mesmo estilo do portfólio, com a marca de
   cada projeto. Tudo é configurado no bloco window.FX da página:

   window.FX = {
     chave: "autoprime",                         // nome da abertura (1x por visita)
     marca: { texto: "AUTOPRIME", corte: 4, logo: ".marca svg" },
     cores: { fundo: "#15171B", texto: "#F3F1EC", destaque: "#F2A93B" },
     fonte: "'Archivo', sans-serif",             // fonte da abertura e dos títulos grandes
     digitar: { hero: ".hero__titulo", rolagem: [".secao__titulo"] },
     embaralhar: [".algum-titulo"],
     faixas: { alvo: ".hero__visual", cor: "#F2A93B" },
     vitrine: { alvo: "#servicos", posicao: "antes", itens: function () { return [...] } },
     final: { antes: ".rodape", texto: "AUTOPRIME", gradiente: "linear-gradient(...)" },
     sistema: { area: "#principal" }             // painéis: títulos e cartões animados
   };

   Sem dependências. Cada parte roda isolada: se uma falhar, o resto segue.
   ================================================================= */
(function () {
  "use strict";

  var C = window.FX || {};
  var doc = document;
  var root = doc.documentElement;
  var mov = root.classList.contains("fx-mov");
  // Tela de toque (celular/tablet): mesmos movimentos, sem desfoque, que pesa na placa de vídeo
  var leve = !!(window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches);
  var GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var PASSO = 30;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function lista(v) { return v ? [].concat(v) : []; }
  function nos(sels) { var out = []; lista(sels).forEach(function (s) { out = out.concat($$(s)); }); return out; }
  function el(tag, cls, txt) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined && txt !== null && txt !== "") n.textContent = String(txt);
    return n;
  }
  function safe(fn, nome) {
    try { fn(); } catch (e) { if (window.console) console.error("[efeitos] " + nome + ":", e); }
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function quandoVisivel(n, fn, limiar) {
    if (!n) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: limiar || 0.4 });
    io.observe(n);
  }

  /* ---------- Texto: digitar e embaralhar ----------
     As letras viram elementos <fx-c> dentro do próprio título, sem mudar a
     estrutura original (assim o CSS da página continua valendo). */
  function partir(raiz, cont) {
    Array.prototype.slice.call(raiz.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        if (!/\S/.test(n.nodeValue)) return;
        var f = doc.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { f.appendChild(doc.createTextNode(p)); return; }
          var w = doc.createElement("fx-p");
          for (var i = 0; i < p.length; i++) {
            var c = doc.createElement("fx-c");
            c.textContent = p[i];
            c.style.setProperty("--i", String(cont.i++));
            w.appendChild(c);
          }
          f.appendChild(w);
        });
        raiz.replaceChild(f, n);
      } else if (n.nodeType === 1 && !n.matches("svg, img, br, input, button, script, style, fx-p")) {
        partir(n, cont);
      }
    });
  }

  function digitar(alvo, atraso) {
    if (!alvo || alvo.hasAttribute("data-fx-digitado")) return;
    alvo.setAttribute("data-fx-digitado", "");
    if (!mov) return;
    var rotulo = alvo.textContent.replace(/\s+/g, " ").trim();
    if (!rotulo) return;
    if (!alvo.hasAttribute("aria-label")) alvo.setAttribute("aria-label", rotulo);
    var cont = { i: 0 };
    partir(alvo, cont);
    alvo.style.setProperty("--fx-base", (atraso || 0) + "ms");
    alvo.classList.add("fx-digitando");
    // Depois de digitar, as letras param de ser animadas (cada letra animada vira
    // uma camada na placa de vídeo; dezenas delas deixam a rolagem pesada no celular)
    var fim = (atraso || 0) + Math.max(0, cont.i - 1) * 30 + 500 + 120;
    window.setTimeout(function () { alvo.classList.remove("fx-digitando"); }, fim);
  }

  function embaralhar(alvo, texto, dur) {
    texto = String(texto);
    if (alvo._fx) window.cancelAnimationFrame(alvo._fx);
    if (!mov) { alvo.textContent = texto; return; }
    var n = texto.length;
    var d = dur || Math.min(950, 300 + n * 45);
    var t0 = null;
    alvo.classList.add("fx-glitch");
    function passo(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / d);
      var k = Math.floor(p * n);
      var s = "";
      for (var i = 0; i < n; i++) {
        var c = texto.charAt(i);
        s += i < k || /\s/.test(c) ? c : GLYPHS.charAt((Math.random() * GLYPHS.length) | 0);
      }
      alvo.textContent = s;
      if (p < 1) alvo._fx = window.requestAnimationFrame(passo);
      else { alvo.textContent = texto; alvo._fx = null; alvo.classList.remove("fx-glitch"); }
    }
    alvo._fx = window.requestAnimationFrame(passo);
  }

  /* ---------- Abertura: logo + nome digitado ---------- */
  var heroIniciado = false;
  function iniciarHero() {
    if (heroIniciado) return;
    heroIniciado = true;
    var d = C.digitar || {};
    nos(d.hero).forEach(function (n, i) { digitar(n, 160 + i * 220); });
    root.classList.remove("fx-espera");
    safe(faixas, "faixas");
  }

  function abertura() {
    if (!root.classList.contains("fx-intro-on")) { iniciarHero(); return; }
    var m = C.marca || {};
    var cores = C.cores || {};
    var texto = String(m.texto || doc.title.split(/[|\-—·]/)[0].trim());
    var corte = m.corte != null ? m.corte : Math.ceil(texto.length / 2);
    var ov = el("div", "fx-intro");
    ov.setAttribute("aria-hidden", "true");
    if (cores.fundo) ov.style.setProperty("--fx-a-fundo", cores.fundo);
    if (cores.texto) ov.style.setProperty("--fx-a-texto", cores.texto);
    if (cores.destaque) ov.style.setProperty("--fx-a-destaque", cores.destaque);
    if (C.fonte) ov.style.setProperty("--fx-a-fonte", C.fonte);
    if (m.peso) ov.style.setProperty("--fx-a-peso", String(m.peso));
    if (m.italico) ov.style.setProperty("--fx-a-estilo", "italic");
    if (m.caixa) ov.style.setProperty("--fx-a-caixa", m.caixa);
    if (m.espaco) ov.style.setProperty("--fx-a-espaco", m.espaco);
    var dentro = el("div", "fx-intro__dentro");
    if (m.logo) {
      var src = $(m.logo);
      if (src) {
        var cl = src.cloneNode(true);
        cl.removeAttribute("id");
        $$("[id]", cl).forEach(function (x) { x.removeAttribute("id"); });
        var caixa = el("span", "fx-intro__logo" + (m.logoCaixa ? " fx-intro__logo--caixa" : ""));
        caixa.appendChild(cl);
        dentro.appendChild(caixa);
      }
    }
    var nome = el("span", "fx-intro__nome");
    var letras = [];
    Array.prototype.forEach.call(texto, function (ch, i) {
      var s = el("span", "fx-ic" + (i >= corte ? " fx-ic--b" : ""));
      s.textContent = ch === " " ? " " : ch;
      nome.appendChild(s);
      letras.push(s);
    });
    dentro.appendChild(nome);
    ov.appendChild(dentro);
    doc.body.appendChild(ov);

    var timers = [];
    var fim = false;
    function depois(fn, ms) { timers.push(window.setTimeout(fn, ms)); }
    function terminar() {
      if (fim) return;
      fim = true;
      timers.forEach(window.clearTimeout);
      try { window.sessionStorage.setItem("fx-intro:" + (C.chave || location.pathname), "1"); } catch (e) { /* sem persistência */ }
      ov.classList.add("is-saindo");
      root.classList.remove("fx-intro-on");
      iniciarHero();
      window.setTimeout(function () { ov.remove(); }, 650);
    }
    var ritmo = Math.max(55, Math.min(95, 700 / Math.max(1, letras.length)));
    letras.forEach(function (s, i) {
      depois(function () {
        if (i > 0) letras[i - 1].classList.remove("is-ultima");
        s.classList.add("on", "is-ultima");
      }, 460 + i * ritmo);
    });
    depois(terminar, 460 + letras.length * ritmo + 650);
    ov.addEventListener("click", terminar);
    doc.addEventListener("keydown", function k() { terminar(); doc.removeEventListener("keydown", k); });
  }

  /* ---------- Faixas de corrida atrás de um elemento ---------- */
  function faixas() {
    var f = C.faixas;
    if (!f) return;
    nos(f.alvo).forEach(function (alvo) {
      if (alvo.querySelector(".fx-faixa")) return;
      alvo.classList.add("fx-com-faixas");
      if (f.cor) alvo.style.setProperty("--fx-faixa", f.cor);
      if (f.esquerda) alvo.style.setProperty("--fx-fa", f.esquerda);
      if (f.direita) alvo.style.setProperty("--fx-fb", f.direita);
      if (f.largura) alvo.style.setProperty("--fx-fl", f.largura);
      if (f.estender) alvo.style.setProperty("--fx-fe", f.estender);
      var ref = f.depois ? alvo.querySelector(f.depois) : null;
      var antesDe = ref ? ref.nextSibling : alvo.firstChild;
      if (ref) alvo.classList.add("fx-faixas-dentro");
      alvo.insertBefore(el("span", "fx-faixa fx-faixa--a"), antesDe);
      alvo.insertBefore(el("span", "fx-faixa fx-faixa--b"), antesDe);
      window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { alvo.classList.add("fx-faixas-on"); }); });
    });
  }

  /* ---------- Títulos ao rolar ---------- */
  function titulos() {
    var d = C.digitar || {};
    nos(d.rolagem).forEach(function (n) { quandoVisivel(n, function () { digitar(n, 0); }, 0.6); });
    nos(C.embaralhar).forEach(function (n) {
      var t = n.textContent;
      quandoVisivel(n, function () { embaralhar(n, t, 900); }, 0.6);
    });
  }

  /* ---------- Vitrine: um item por vez, o fundo segue a cor do item ---------- */
  var SETA_E = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
  var SETA_D = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

  function visualDe(item, miniatura) {
    if (item.foto) {
      var img = el("img", "fx-foto");
      img.src = item.foto;
      img.alt = miniatura ? "" : (item.alt || item.nome);
      img.decoding = "async";
      if (miniatura) img.loading = "lazy";
      return img;
    }
    if (typeof item.visual === "function") {
      var n = item.visual(miniatura);
      if (n) return n;
    }
    if (item.arte) {
      var a = el("span", "fx-arte");
      a.innerHTML = item.arte.svg;
      if (item.arte.fundo) a.style.background = item.arte.fundo;
      return a;
    }
    return el("span", "fx-sem-visual", item.nome.slice(0, 2).toUpperCase());
  }

  function montarVitrine(cfg) {
    var alvo = $(cfg.alvo);
    if (!alvo) return;
    var itens = (typeof cfg.itens === "function" ? cfg.itens() : cfg.itens) || [];
    itens = itens.filter(function (x) { return x && x.nome; });
    if (!itens.length) return;

    var embutida = cfg.posicao === "dentro" || cfg.posicaoDentro;
    var sec = el(embutida ? "div" : "section", "fx-vitrine" + (cfg.moldura === "quadro" ? " fx-vitrine--quadro" : " fx-vitrine--solta") + (embutida ? " fx-vitrine--embutida" : ""));
    sec.setAttribute("data-fx-vitrine", "");
    if (cfg.id) sec.id = cfg.id;
    if (C.fonte) sec.style.setProperty("--fx-fonte", C.fonte);
    if (cfg.fonteNome) sec.style.setProperty("--fx-fonte", cfg.fonteNome);
    if (cfg.neutro) sec.style.setProperty("--fx-neutro", cfg.neutro);
    if (cfg.tinta) sec.style.setProperty("--fx-tinta", cfg.tinta);
    if (cfg.proporcao) sec.style.setProperty("--fx-prop", cfg.proporcao);
    if (cfg.largura) sec.style.setProperty("--fx-carro-l", cfg.largura);
    if (cfg.fonteTitulo) sec.style.setProperty("--fx-fonte-titulo", cfg.fonteTitulo);

    var wrap = el("div", "fx-vitrine__in");
    var cab = null;
    if (cfg.cabeca) {
      cab = el("div", "fx-vitrine__cabeca");
      if (cfg.cabeca.sobre) cab.appendChild(el("p", "fx-vitrine__sobre", cfg.cabeca.sobre));
      if (cfg.cabeca.titulo) {
        var h = el("h2", "fx-vitrine__h", cfg.cabeca.titulo);
        if (cfg.cabeca.id) h.id = cfg.cabeca.id;
        cab.appendChild(h);
        sec.setAttribute("aria-labelledby", h.id || "");
        if (!h.id) { h.id = "fx-vitrine-" + Math.random().toString(36).slice(2, 7); sec.setAttribute("aria-labelledby", h.id); }
      }
      if (cfg.cabeca.texto) cab.appendChild(el("p", "fx-vitrine__texto", cfg.cabeca.texto));
      wrap.appendChild(cab);
    }

    var topo = el("div", "fx-vitrine__topo");
    var meta = el("p", "fx-vitrine__meta");
    var cat = el("span", null, "");
    var etiqueta = el("span", "fx-etiqueta", cfg.etiqueta || "");
    etiqueta.hidden = !cfg.etiqueta;
    meta.appendChild(cat);
    meta.appendChild(etiqueta);
    var titulo = el("h3", "fx-vitrine__titulo");
    var tituloSr = el("span", "fx-sr");
    var tituloFx = el("span", "fx-vitrine__nome");
    tituloFx.setAttribute("aria-hidden", "true");
    titulo.appendChild(tituloSr);
    titulo.appendChild(tituloFx);
    var conta = el("p", "fx-vitrine__conta");
    conta.setAttribute("aria-hidden", "true");
    topo.appendChild(meta);
    topo.appendChild(titulo);
    topo.appendChild(conta);

    var corpo = el("div", "fx-vitrine__corpo");
    var lado = el("div", "fx-vitrine__lado");
    var gruposBox = el("div", "fx-grupos");
    gruposBox.setAttribute("role", "group");
    gruposBox.setAttribute("aria-label", cfg.rotuloGrupos || "Categorias");
    var thumbs = el("ul", "fx-miniaturas");
    thumbs.setAttribute("aria-label", cfg.rotuloLista || "Escolha um item");
    lado.appendChild(gruposBox);
    lado.appendChild(thumbs);

    var palco = el("div", "fx-vitrine__palco");
    var carro = el("div", "fx-carro");
    var chao = el("span", "fx-chao");
    chao.setAttribute("aria-hidden", "true");
    var setas = el("div", "fx-setas");
    var bAnt = el("button", "fx-seta");
    bAnt.type = "button";
    bAnt.setAttribute("aria-label", "Anterior");
    bAnt.innerHTML = SETA_E;
    var bProx = el("button", "fx-seta");
    bProx.type = "button";
    bProx.setAttribute("aria-label", "Próximo");
    bProx.innerHTML = SETA_D;
    setas.appendChild(bAnt);
    setas.appendChild(bProx);
    palco.appendChild(carro);
    palco.appendChild(chao);
    palco.appendChild(setas);
    corpo.appendChild(lado);
    corpo.appendChild(palco);

    var info = el("div", "fx-vitrine__info");
    var desc = el("p", "fx-vitrine__desc");
    var chips = el("ul", "fx-chips");
    var nota = el("p", "fx-vitrine__nota");
    var acoes = el("div", "fx-vitrine__acoes");
    info.appendChild(desc);
    info.appendChild(chips);
    info.appendChild(nota);
    info.appendChild(acoes);
    var vivo = el("p", "fx-sr");
    vivo.setAttribute("aria-live", "polite");

    wrap.appendChild(topo);
    wrap.appendChild(corpo);
    wrap.appendChild(info);
    wrap.appendChild(vivo);
    sec.appendChild(wrap);

    // Onde entra na página
    var pos = cfg.posicao || "antes";
    if (pos === "antes") alvo.parentNode.insertBefore(sec, alvo);
    else if (pos === "depois") alvo.parentNode.insertBefore(sec, alvo.nextSibling);
    else if (pos === "inicio") alvo.insertBefore(sec, alvo.firstChild);
    else alvo.appendChild(sec);
    nos(cfg.esconder).forEach(function (n) { n.hidden = true; n.setAttribute("data-fx-escondido", ""); });

    // Grupos
    var grupos = [];
    itens.forEach(function (x) { if (x.grupo && grupos.indexOf(x.grupo) < 0) grupos.push(x.grupo); });
    var grupoAtual = null;
    var atual = -1;
    var primeiro = true;
    var timer = null;

    function noGrupo(g) { return itens.filter(function (x) { return !g || x.grupo === g; }); }

    if (grupos.length > 1) {
      grupos.forEach(function (g) {
        var b = el("button", "fx-grupo");
        b.type = "button";
        b.setAttribute("data-g", g);
        b.setAttribute("aria-pressed", "false");
        b.appendChild(doc.createTextNode(g));
        b.appendChild(el("span", "fx-grupo__n", pad(noGrupo(g).length)));
        b.addEventListener("click", function () {
          if (g === grupoAtual) return;
          escolher(itens.indexOf(noGrupo(g)[0]), "prox");
        });
        gruposBox.appendChild(b);
      });
    } else {
      gruposBox.hidden = true;
    }

    function desenharMiniaturas(g) {
      grupoAtual = g;
      thumbs.textContent = "";
      $$(".fx-grupo", gruposBox).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-g") === g ? "true" : "false"); });
      noGrupo(grupos.length > 1 ? g : null).forEach(function (x) {
        var li = el("li");
        var b = el("button", "fx-mini");
        b.type = "button";
        b.setAttribute("data-i", String(itens.indexOf(x)));
        b.setAttribute("aria-pressed", "false");
        b.setAttribute("aria-label", x.nome + (x.categoria ? " — " + x.categoria : ""));
        b.style.setProperty("--fx-mini-cor", x.cor || "transparent");
        var v = el("span", "fx-mini__v");
        v.appendChild(visualDe(x, true));
        b.appendChild(v);
        li.appendChild(b);
        thumbs.appendChild(li);
      });
    }

    function preencher(x) {
      desc.textContent = x.texto || "";
      desc.hidden = !x.texto;
      chips.textContent = "";
      lista(x.chips).forEach(function (c) { chips.appendChild(el("li", null, c)); });
      chips.hidden = !lista(x.chips).length;
      nota.textContent = x.nota || "";
      nota.hidden = !x.nota;
      acoes.textContent = "";
      lista(x.acoes).forEach(function (a, i) {
        var n;
        if (a.href) {
          n = el("a", "fx-btn" + (i === 0 ? " fx-btn--cheio" : ""), a.texto);
          n.href = a.href;
          if (a.externo) { n.target = "_blank"; n.rel = "noopener noreferrer"; }
        } else {
          n = el("button", "fx-btn" + (i === 0 ? " fx-btn--cheio" : ""), a.texto);
          n.type = "button";
        }
        if (a.atributos) Object.keys(a.atributos).forEach(function (k) { n.setAttribute(k, a.atributos[k]); });
        if (a.rotulo) n.setAttribute("aria-label", a.rotulo);
        if (typeof a.onclick === "function") n.addEventListener("click", function (e) { a.onclick(e, x); });
        acoes.appendChild(n);
      });
      acoes.hidden = !acoes.children.length;
      carro.textContent = "";
      carro.appendChild(visualDe(x, false));
    }

    function escolher(i, dir) {
      i = (i + itens.length) % itens.length;
      if (i === atual) return;
      var x = itens[i];
      atual = i;
      if (grupos.length > 1 && x.grupo !== grupoAtual) desenharMiniaturas(x.grupo);
      $$(".fx-mini", thumbs).forEach(function (b) {
        var on = Number(b.getAttribute("data-i")) === i;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (on && !primeiro && thumbs.scrollWidth > thumbs.clientWidth + 2) {
          var l = b.offsetLeft - (thumbs.clientWidth - b.offsetWidth) / 2;
          thumbs.scrollTo({ left: l, behavior: mov ? "smooth" : "auto" });
        }
      });
      sec.style.setProperty("--fx-cor", x.cor || cfg.neutro || "#EDEDEA");
      if (x.tinta || cfg.tinta) sec.style.setProperty("--fx-tinta", x.tinta || cfg.tinta);
      tituloSr.textContent = x.nome;
      cat.textContent = x.categoria || "";
      // Etiqueta por item (ex.: "Foto ilustrativa" numa foto, "Ilustração" num desenho)
      var et = x.etiqueta !== undefined ? x.etiqueta : (cfg.etiqueta || "");
      etiqueta.textContent = et;
      etiqueta.hidden = !et;
      conta.textContent = pad(i + 1) + " / " + pad(itens.length);
      if (!primeiro) vivo.textContent = x.nome + (x.categoria ? ", " + x.categoria : "") + ". " + (i + 1) + " de " + itens.length + ".";

      if (primeiro || !mov) {
        tituloFx.textContent = x.nome;
        preencher(x);
        primeiro = false;
        return;
      }
      embaralhar(tituloFx, x.nome);
      sec.setAttribute("data-dir", dir || "prox");
      window.clearTimeout(timer);
      carro.classList.remove("is-pre");
      carro.classList.add("is-sai");
      info.classList.add("is-troca");
      timer = window.setTimeout(function () {
        preencher(x);
        carro.classList.remove("is-sai");
        carro.classList.add("is-pre");
        void carro.offsetWidth;
        carro.classList.remove("is-pre");
        info.classList.remove("is-troca");
      }, 280);
    }

    thumbs.addEventListener("click", function (e) {
      var b = e.target.closest(".fx-mini");
      if (!b) return;
      var i = Number(b.getAttribute("data-i"));
      escolher(i, i < atual ? "ant" : "prox");
    });
    thumbs.addEventListener("keydown", function (e) {
      var mapa = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (!(e.key in mapa)) return;
      var bs = $$(".fx-mini", thumbs);
      var p = bs.indexOf(doc.activeElement);
      if (p < 0) return;
      e.preventDefault();
      var nx = bs[Math.max(0, Math.min(bs.length - 1, p + mapa[e.key]))];
      nx.focus();
      escolher(Number(nx.getAttribute("data-i")), mapa[e.key] > 0 ? "prox" : "ant");
    });
    bAnt.addEventListener("click", function () { escolher(atual - 1, "ant"); });
    bProx.addEventListener("click", function () { escolher(atual + 1, "prox"); });
    var tx = null;
    palco.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    palco.addEventListener("touchend", function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx;
      tx = null;
      if (Math.abs(dx) > 50) escolher(atual + (dx < 0 ? 1 : -1), dx < 0 ? "prox" : "ant");
    }, { passive: true });

    desenharMiniaturas(grupos[0] || null);
    escolher(0);
    if (cab && cfg.cabeca.titulo) quandoVisivel($(".fx-vitrine__h", cab), function () { digitar($(".fx-vitrine__h", cab), 0); }, 0.6);
    if (!mov || !("IntersectionObserver" in window)) sec.classList.add("is-acesa");
    else quandoVisivel(sec, function () { sec.classList.add("is-acesa"); }, 0.2);

    // Permite que a página troque os itens depois (ex.: quando as fotos chegam).
    sec.fxAtualizar = function (novos) {
      itens = novos;
      atual = -1;
      primeiro = true;
      desenharMiniaturas(grupos[0] || null);
      escolher(0);
    };
    return sec;
  }

  function vitrines() {
    lista(C.vitrine).forEach(function (cfg) { safe(function () { montarVitrine(cfg); }, "vitrine"); });
  }

  /* ---------- Final escuro com o nome gigante em degradê ---------- */
  function final() {
    lista(C.final).forEach(function (f) {
      safe(function () {
        if (f.aplicar) {
          // Usa um nome grande que a página já tem
          nos(f.aplicar).forEach(function (n) {
            n.classList.add("fx-chama");
            if (f.gradiente) n.style.setProperty("--fx-gradiente", f.gradiente);
            quandoVisivel(n, function () { n.classList.add("is-acesa"); }, 0.4);
          });
          return;
        }
        var ref = $(f.antes);
        if (!ref) return;
        var sec = el("section", "fx-final");
        if (f.fundo) sec.style.setProperty("--fx-final-fundo", f.fundo);
        if (f.tinta) sec.style.setProperty("--fx-final-texto", f.tinta);
        if (f.destaque) sec.style.setProperty("--fx-final-destaque", f.destaque);
        if (f.gradiente) sec.style.setProperty("--fx-gradiente", f.gradiente);
        if (C.fonte) sec.style.setProperty("--fx-fonte", C.fonte);
        if (f.fonte) sec.style.setProperty("--fx-fonte", f.fonte);
        // Borda ondulada no topo (os "gomos" sobem ao entrar), como no vídeo do coco
        if (f.onda !== false) {
          var onda = el("div", "fx-onda");
          onda.setAttribute("aria-hidden", "true");
          sec.classList.add("fx-final--onda");
          sec.appendChild(onda);
        }
        var dentro = el("div", "fx-final__in");
        if (f.chamada) {
          sec.setAttribute("aria-labelledby", "fx-final-titulo");
          var h = el("h2", "fx-final__titulo");
          h.id = "fx-final-titulo";
          h.innerHTML = f.chamada.titulo; // texto fixo definido na própria página
          dentro.appendChild(h);
          if (f.chamada.texto) dentro.appendChild(el("p", "fx-final__texto", f.chamada.texto));
          if (f.chamada.botao) {
            var a = el("a", "fx-final__btn", f.chamada.botao.texto);
            a.href = f.chamada.botao.href || "#";
            if (typeof f.chamada.botao.onclick === "function") a.addEventListener("click", f.chamada.botao.onclick);
            dentro.appendChild(a);
          }
          quandoVisivel(h, function () { digitar(h, 0); }, 0.6);
        } else {
          sec.setAttribute("aria-hidden", "true");
        }
        var w = null;
        if (!f.semMarca) {
          w = el("div", "fx-final__marca fx-chama", f.texto);
          w.setAttribute("aria-hidden", "true");
          if (f.tamanho) w.style.fontSize = f.tamanho;
          if (f.estiloMarca) w.setAttribute("style", (w.getAttribute("style") || "") + ";" + f.estiloMarca);
          dentro.appendChild(w);
        }
        sec.appendChild(dentro);
        ref.parentNode.insertBefore(sec, ref);
        if (w) quandoVisivel(w, function () { w.classList.add("is-acesa"); }, 0.4);
        if (f.classe) sec.classList.add(f.classe);
      }, "final");
    });
  }

  /* ---------- Painéis: título de cada tela embaralha e os cartões entram ---------- */
  function sistema() {
    var s = C.sistema;
    if (!s || !mov) return;
    var area = $(s.area || "#principal");
    if (!area || !("MutationObserver" in window)) return;
    var ultimo = "";
    var agendado = false;
    var seletorTitulo = s.titulo || "h1";
    function animar() {
      agendado = false;
      var h = null;
      var hs = $$(seletorTitulo, s.tituloFora ? doc : area).filter(function (x) { return x.offsetParent !== null; });
      h = hs[0];
      if (!h || h._fx) return;
      var texto = h.textContent.trim();
      if (!texto || texto === ultimo) return;
      ultimo = texto;
      // Título: letras embaralham até formar o nome da tela
      var sr = h.getAttribute("aria-label");
      if (!sr) h.setAttribute("aria-label", texto);
      embaralhar(h, texto, Math.min(700, 260 + texto.length * 32));
      window.setTimeout(function () { if (!sr) h.removeAttribute("aria-label"); }, 900);
      // Blocos da tela entram em sequência
      var tela = s.tituloFora ? area : (function () { var n = h; while (n && n.parentElement !== area) n = n.parentElement; return n || area; })();
      var blocos = $$(":scope > *", tela).filter(function (b) { return b.offsetParent !== null && !b.contains(h); }).slice(0, 14);
      if (!blocos.length && tela !== area) blocos = [tela];
      blocos.forEach(function (b, i) {
        if (!b.animate) return;
        b.animate(leve ? [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" }
        ] : [
          { opacity: 0, transform: "translateY(14px)", filter: "blur(6px)" },
          { opacity: 1, transform: "none", filter: "blur(0)" }
        ], { duration: 520, delay: 60 + i * 45, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      });
    }
    var mo = new MutationObserver(function () {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(animar);
    });
    mo.observe(s.tituloFora ? doc.body : area, { childList: true, subtree: true, characterData: !!s.tituloFora });
    window.setTimeout(animar, 80);
  }

  function iniciar() {
    safe(abertura, "abertura");
    safe(titulos, "títulos");
    safe(final, "final");
    // A vitrine espera a página montar o próprio conteúdo
    window.setTimeout(function () { safe(vitrines, "vitrines"); }, 0);
    safe(sistema, "sistema");
  }

  window.FXEfeitos = { digitar: digitar, embaralhar: embaralhar, montarVitrine: montarVitrine };

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
