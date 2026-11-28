/* Efeitos do showroom na Violet Studio: abertura, títulos digitados,
   galeria em vitrine (o fundo segue cada trabalho) e final escuro em lilás. */
window.FX = {
  // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
  rolagem: { saida: ".hero__texto" },
  chave: "violet-studio",
  marca: { texto: "violet studio", corte: 7, logo: ".topo .marca__sinal", peso: 700, espaco: "-0.01em" },
  cores: { fundo: "#111014", texto: "#F7F6F9", destaque: "#B79CF0" },
  fonte: "'Bricolage Grotesque', 'Figtree', system-ui, sans-serif",
  digitar: { hero: ".hero__titulo", rolagem: [".secao__titulo"] },

  vitrine: {
    alvo: "#galeria .secao__cabeca",
    posicao: "depois",
    posicaoDentro: true,
    id: "vitrine-galeria",
    moldura: "quadro",
    proporcao: "1 / 1",
    largura: "500px",
    neutro: "#ECE6F7",
    tinta: "#111014",
    etiqueta: "Foto ilustrativa",
    rotuloGrupos: "Estilos da galeria",
    rotuloLista: "Escolha um trabalho",
    esconder: ["#galeria [data-filtro-galeria]", "#galeria [data-galeria]"],
    itens: function () {
      if (!window.VIOLET || !window.VioletArte) return [];
      var F = "../../assets/images/violet-studio/";
      var cores = { "Francesinhas": "#F1D9E6", "Cor e gel": "#E8D3DA", "Decorações": "#EBD3F2", "No estúdio": "#E4DDF2" };
      return VIOLET.GALERIA.map(function (g) {
        var x = {
          id: g.id,
          nome: g.titulo,
          categoria: g.categoria,
          grupo: g.categoria,
          cor: g.cor || cores[g.categoria] || "#DAD0F6",
          texto: g.legenda,
          acoes: [{ texto: "Agendar horário", href: "#agendar" }]
        };
        if (g.foto) {
          // Foto ilustrativa: miniatura leve (-p) na lista, versão grande em cena
          var base = F + g.foto.replace(/\.webp$/, "");
          x.etiqueta = "Foto ilustrativa";
          x.alt = g.titulo + ": " + g.legenda;
          x.visual = function (mini) {
            var img = document.createElement("img");
            img.src = base + (mini ? "-p" : "") + ".webp";
            img.alt = mini ? "" : x.alt;
            img.decoding = "async";
            return img;
          };
        } else {
          x.etiqueta = "Ilustração";
          x.arte = VioletArte.galeria(g.arte);
        }
        return x;
      });
    }
  },

  final: {
    antes: ".rodape",
    texto: "violet studio",
    fundo: "#0D0C10",
    tinta: "#F7F6F9",
    destaque: "#B79CF0",
    tamanho: "clamp(2.6rem, 11.5vw, 11rem)",
    estiloMarca: "letter-spacing: -0.03em",
    gradiente: "linear-gradient(90deg, #FFFFFF 0%, #F1ECFA 30%, #D9C9F5 46%, #B79CF0 62%, #7950C8 80%, #51318C 100%)",
    chamada: {
      titulo: "Suas unhas, <em>sua expressão</em>",
      texto: "Escolha o serviço e veja só os horários que cabem na agenda da profissional.",
      botao: { texto: "Agendar horário", href: "#agendar" }
    }
  }
};
