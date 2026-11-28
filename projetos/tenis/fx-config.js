/* Efeitos do showroom na Solado: abertura, títulos digitados, lançamentos
   em vitrine (o fundo segue a cor de cada tênis) e final escuro em limão. */
window.FX = {
  // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
  rolagem: { saida: ".hero__conteudo", parallax: ".hero__palco img" },
  chave: "solado",
  marca: { texto: "SOLADO", corte: 3, peso: 800, espaco: "-0.02em" },
  cores: { fundo: "#0B0B0B", texto: "#F5F5F2", destaque: "#C6FF3D" },
  fonte: "'Unbounded', 'Chivo', system-ui, sans-serif",
  digitar: { hero: ".hero__titulo", rolagem: ["#lancamentos h2", "#loja h2", "#na-rua h2", "#sobre h2"] },

  vitrine: {
    alvo: "#lancamentos .secao__cabeca",
    posicao: "depois",
    posicaoDentro: true,
    id: "vitrine-lancamentos",
    moldura: "solta",
    proporcao: "240 / 120",
    largura: "720px",
    neutro: "#E4E4E0",
    tinta: "#0B0B0B",
    etiqueta: "Novo",
    rotuloGrupos: "Categorias",
    rotuloLista: "Escolha um tênis",
    esconder: ["#lancamentos-lista"],
    itens: function () {
      if (typeof PRODUTOS === "undefined" || typeof desenhoTenis !== "function") return [];
      function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
      function mistura(h, t) { return "#" + rgb(h).map(function (v) { return Math.round(v + (255 - v) * t).toString(16).padStart(2, "0"); }).join(""); }
      function luz(h) { var c = rgb(h); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
      var CORES = { "runner-vao-01": "#E4FBA6", "asfalto-3": "#CDEB6A", "quadra-alta-breu": "#D8D8D2", "runner-vao-01-noite": "#C3C7BC", "garoa": "#C9D4FF", "quadra-alta": "#DCE4FF", "pista-leve": "#DCE6F5", "concreto-low-carvao": "#D9DACB", "rampa-pro": "#E2D6C2", "concreto-low": "#EDE6D8", "rampa-pro-areia": "#E9DCC6", "meio-fio": "#E7E7E2" };
      function corPalco(p) {
        if (CORES[p.id]) return CORES[p.id];
        var base = p.cores[2];
        if (luz(base) < 0.25 || luz(base) > 0.92) base = p.cores[0];
        if (luz(base) < 0.25) return "#CFCFCA";
        if (luz(base) > 0.92) return "#E6E8EE";
        return mistura(base, 0.42);
      }
      return PRODUTOS.slice().sort(function (a, b) { return b.novidade - a.novidade; }).slice(0, 6).map(function (p) {
        return {
          id: p.id,
          nome: p.nome,
          categoria: p.categoria + " · " + moeda(p.preco),
          cor: corPalco(p),
          texto: p.descricao,
          chips: p.materiais,
          visual: function () { return desenhoTenis(p, "fx-tenis"); },
          acoes: [
            { texto: "Ver detalhes", onclick: function () { abrirProduto(p.id); } },
            { texto: "Ver a loja", href: "#loja" }
          ]
        };
      });
    }
  },

  final: [
    {
      antes: ".rodape",
      semMarca: true,
      fundo: "#0B0B0B",
      tinta: "#F5F5F2",
      destaque: "#C6FF3D",
      chamada: {
        titulo: "Escolha o seu <em>par</em>",
        texto: "Filtre por categoria, tamanho e preço. Tudo fictício, mas o carrinho funciona de verdade.",
        botao: { texto: "Ver a loja", href: "#loja" }
      }
    },
    {
      aplicar: ".logo--rodape",
      gradiente: "linear-gradient(90deg, #FFFFFF 0%, #F5F5F2 30%, #E9FFB8 44%, #C6FF3D 60%, #94D600 80%, #4E8F00 100%)"
    }
  ]
};
