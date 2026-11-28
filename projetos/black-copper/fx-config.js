/* Efeitos do showroom na Black Copper: abertura, títulos digitados,
   galeria em vitrine (o fundo segue cada peça) e final escuro em cobre. */
window.FX = {
  // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
  rolagem: { saida: ".hero__texto" },
  chave: "black-copper",
  marca: { texto: "Black Copper", corte: 6, peso: 400, espaco: "0" },
  cores: { fundo: "#111111", texto: "#F2E8D8", destaque: "#D29A76" },
  fonte: "'Gloock', Georgia, 'Times New Roman', serif",
  digitar: { hero: ".hero__titulo", rolagem: [".secao__titulo", ".sobre__titulo"] },

  vitrine: {
    alvo: "#galeria .secao__cabeca",
    posicao: "depois",
    posicaoDentro: true,
    id: "vitrine-galeria",
    moldura: "quadro",
    proporcao: "1 / 1",
    largura: "500px",
    neutro: "#E3D5BF",
    tinta: "#111111",
    etiqueta: "Imagem ilustrativa",
    rotuloGrupos: "Temas da galeria",
    rotuloLista: "Escolha uma imagem",
    esconder: ["#galeria [data-filtro-galeria]", "#galeria [data-galeria]"],
    itens: function () {
      if (!window.BLACKCOPPER || !window.CopperArte) return [];
      var cores = { "Degradês": "#D9A27A", "Ferramentas": "#CFC5B6", "Ambiente": "#E3D5BF", "Barbas": "#C99A79", "Cortes": "#D8B897", "Produtos": "#E6C6A3" };
      var F = "../../assets/images/black-copper/";
      return BLACKCOPPER.GALERIA.map(function (g) {
        var x = {
          id: g.id,
          nome: g.titulo,
          categoria: g.categoria,
          grupo: g.categoria,
          cor: cores[g.categoria] || "#E3D5BF",
          texto: g.legenda,
          acoes: [{ texto: "Agendar horário", href: "#agendar" }]
        };
        if (g.foto) {
          // Foto ilustrativa: miniatura leve (-p) na lista, versão grande em cena
          var base = F + g.foto.replace(/\.webp$/, "");
          x.etiqueta = "Imagem ilustrativa";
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
          x.arte = CopperArte.desenho(g.arte);
        }
        return x;
      });
    }
  },

  final: {
    antes: ".rodape",
    texto: "Black Copper",
    fundo: "#0C0C0C",
    tinta: "#F2E8D8",
    destaque: "#D29A76",
    tamanho: "clamp(2.6rem, 11vw, 10.5rem)",
    estiloMarca: "font-weight: 400; letter-spacing: -0.02em",
    gradiente: "linear-gradient(90deg, #FFF8EE 0%, #F2E8D8 34%, #E7B992 48%, #D29A76 62%, #B8734F 80%, #7A4127 100%)",
    chamada: {
      titulo: "Reserve a sua <em>cadeira</em>",
      texto: "Escolha o serviço, o barbeiro e um horário livre. A agenda confere conflitos na hora.",
      botao: { texto: "Agendar horário", href: "#agendar" }
    }
  }
};
