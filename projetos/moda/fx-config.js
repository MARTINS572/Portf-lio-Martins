/* Efeitos do showroom na Avesso: abertura, títulos digitados, lookbook
   em vitrine com fotos (o fundo segue o tom de cada foto) e final escuro. */
(function () {
  var F = "../../assets/images/moda/";
  window.FX = {
    // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
    rolagem: { saida: ".hero__texto" },
    chave: "avesso",
    marca: { texto: "Avesso", corte: 6, peso: 400, espaco: "-0.02em" },
    cores: { fundo: "#FFFFFF", texto: "#141414", destaque: "#2B4ACB" },
    fonte: "'Instrument Serif', Georgia, serif",
    digitar: { hero: ".hero__titulo", rolagem: [".titulo-secao"] },

    vitrine: {
      alvo: "#vista-catalogo .hero",
      posicao: "depois",
      id: "lookbook",
      moldura: "quadro",
      proporcao: "4 / 5",
      largura: "440px",
      neutro: "#F0EFEC",
      tinta: "#141414",
      etiqueta: "Foto ilustrativa",
      rotuloLista: "Escolha um look",
      cabeca: { sobre: "Lookbook · Coleção 01", titulo: "Inspirações para combinar" },
      itens: function () {
        function item(id, nome, cat, cor, texto) {
          return {
            id: id, nome: nome, categoria: cat, cor: cor, texto: texto,
            foto: F + id + ".webp",
            alt: nome,
            visual: function (mini) {
              var img = document.createElement("img");
              img.src = F + id + (mini ? "-p" : "") + ".webp";
              img.alt = mini ? "" : nome;
              img.decoding = "async";
              return img;
            },
            acoes: [{ texto: "Ver o catálogo", href: "#catalogo" }]
          };
        }
        var lista = [
          item("look-basico", "Básico que combina", "Camisetas e calças", "#ECEAE5", "Calça jeans cinza, camiseta branca de malha leve e bota de camurça: o trio que resolve a semana."),
          item("look-rosa", "Rosa queimado", "Camisetas", "#F2CFCB", "Camiseta de malha encorpada em modelagem ampla, no tom que esquenta o básico."),
          item("look-linho", "Linho natural", "Camisas e calças", "#E8DCC2", "Camisas e calças de linho em grafite, mostarda, cinza e verde, para os dias quentes."),
          item("look-caramelo", "Tons de caramelo", "Casacos", "#E3C9A8", "Casaco de lã, tricô canelado e bolsa de couro preta para as noites frias."),
          item("look-couro", "Couro e camurça", "Jaquetas", "#DDBFA0", "Jaquetas de couro e camurça, do caramelo ao café, prontas para a arara."),
          item("look-inverno", "Inverno colorido", "Jaquetas", "#F0C3B6", "Jaquetas acolchoadas em vermelho e areia, com lenço de linho."),
          item("look-verao", "Vestidos de verão", "Vestidos", "#F3D4C7", "Vestido de linho rosé com alcinhas e franzido na cintura.")
        ];
        // A foto usa a versão leve na miniatura e a grande no palco
        lista.forEach(function (x) { delete x.foto; });
        return lista;
      }
    },

    final: [
      {
        antes: ".rodape",
        semMarca: true,
        fundo: "#141414",
        tinta: "#FFFFFF",
        destaque: "#8FA3F0",
        chamada: {
          titulo: "Monte o seu <em>look</em>",
          texto: "Filtre por categoria, tamanho e preço e veja cada peça por dentro e por fora.",
          botao: { texto: "Ver o catálogo", href: "#catalogo" }
        }
      },
      {
        aplicar: ".logo--rodape",
        gradiente: "linear-gradient(90deg, #FFFFFF 0%, #F0EFEC 34%, #E6DCCB 48%, #B9C5F5 66%, #6F86E6 82%, #2B4ACB 100%)"
      }
    ]
  };
})();
