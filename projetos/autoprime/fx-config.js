/* Efeitos do showroom na AutoPrime: abertura, títulos digitados, faixas,
   vitrine de serviços e final escuro. Biblioteca: ../../assets/fx/fx.js */
window.FX = {
  // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
  rolagem: { saida: ".hero__texto" },
  chave: "autoprime",
  marca: { texto: "AUTOPRIME", corte: 4, logo: ".topo .marca__simbolo", espaco: "0.02em" },
  cores: { fundo: "#111318", texto: "#F5F6F8", destaque: "#FF6B2C" },
  fonte: "'Archivo', 'Helvetica Neue', Arial, sans-serif",
  digitar: { hero: ".hero__titulo", rolagem: [".secao__titulo"] },
  faixas: { alvo: ".hero .palco", depois: ".palco__cena", cor: "#FF6B2C", esquerda: "33%", direita: "33%", largura: "12%" },

  vitrine: {
    alvo: "#compromissos",
    posicao: "antes",
    id: "vitrine-servicos",
    moldura: "quadro",
    proporcao: "16 / 10",
    largura: "640px",
    neutro: "#E9EAEC",
    tinta: "#111318",
    etiqueta: "Serviço",
    rotuloLista: "Escolha um serviço",
    cabeca: { sobre: "AutoPrime · Centro automotivo", titulo: "Escolha o serviço" },
    itens: function () {
      var cores = {
        "preventiva": "#FFB27D",
        "diagnostico": "#A8D3F0",
        "freios-suspensao": "#F5A193",
        "oleo-filtros": "#F2D27A",
        "arrefecimento": "#94DCCF",
        "mecanica-geral": "#C9CED6"
      };
      var paleta = ["#FFB27D", "#A8D3F0", "#F5A193", "#F2D27A", "#94DCCF", "#C9CED6"];
      return Array.prototype.map.call(document.querySelectorAll(".servicos .servico"), function (li, i) {
        var id = li.getAttribute("data-servico");
        var img = li.querySelector(".servico__imagem img");
        var pedir = li.querySelector("[data-pedir]");
        return {
          id: id,
          nome: (li.querySelector(".servico__nome") || {}).textContent || "",
          categoria: "Serviço " + String(i + 1).padStart(2, "0"),
          cor: cores[id] || paleta[i % paleta.length],
          texto: (li.querySelector(".servico__corpo > p") || {}).textContent || "",
          chips: Array.prototype.map.call(li.querySelectorAll(".servico__itens li"), function (x) { return x.textContent; }),
          etiqueta: (function () {
            var f = (window.AUTOPRIME_CONFIG || {}).fotos;
            return img && f && f.usar && f.arquivos && f.arquivos[img.getAttribute("data-slot")] ? (f.rotulo || "Imagem ilustrativa") : "Ilustração";
          })(),
          visual: function (mini) {
            if (!img) return null;
            var c = img.cloneNode(true);
            c.removeAttribute("loading");
            c.removeAttribute("data-slot");
            // Com foto configurada para este serviço, a vitrine já mostra a foto
            var fotos = (window.AUTOPRIME_CONFIG || {}).fotos;
            var item = fotos && fotos.usar && fotos.arquivos && fotos.arquivos[img.getAttribute("data-slot")];
            if (item) {
              var arq = typeof item === "string" ? item : item.arquivo;
              c.src = (fotos.pasta || "") + (mini ? arq.replace(/\.webp$/, "-p.webp") : arq);
              c.alt = mini ? "" : ((typeof item === "object" && item.alt) || c.alt);
            }
            return c;
          },
          acoes: [
            { texto: "Solicitar orçamento", onclick: function (e) { e.preventDefault(); if (pedir) pedir.click(); } },
            { texto: "Ver detalhes", href: "#servicos" }
          ]
        };
      });
    }
  },

  final: {
    antes: ".rodape",
    texto: "AUTOPRIME",
    fundo: "#0B0D11",
    tinta: "#F5F6F8",
    destaque: "#FF6B2C",
    gradiente: "linear-gradient(90deg, #FFFFFF 0%, #E9EAEC 34%, #FFC59E 46%, #FF8148 62%, #FF6B2C 78%, #C93A0C 100%)",
    estiloMarca: "font-stretch: 125%",
    chamada: {
      titulo: "Seu carro em <em>boas mãos</em>",
      texto: "Conte o que está acontecendo com o carro e receba o orçamento antes de qualquer serviço.",
      botao: { texto: "Solicitar orçamento", href: "#orcamento" }
    }
  }
};
