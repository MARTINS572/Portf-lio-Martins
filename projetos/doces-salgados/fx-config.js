/* Efeitos do showroom na Ponto: abertura, títulos digitados, sobremesas
   em vitrine com fotos (o fundo segue cada doce) e final escuro em caramelo. */
window.FX = {
  // Rolagem cinematográfica (assets/fx/rolagem.js): o resto é detectado sozinho
  rolagem: { saida: ".hero__texto", parallax: ".mesa img" },
  chave: "ponto",
  marca: { texto: "Ponto", corte: 3, peso: 600, italico: true, espaco: "-0.02em" },
  cores: { fundo: "#3B2418", texto: "#F6E7D3", destaque: "#E3A35C" },
  fonte: "'Fraunces', Georgia, serif",
  digitar: { hero: ".hero__titulo", rolagem: [".titulo-secao"] },

  vitrine: {
    alvo: "#destaques .cabeca-secao",
    posicao: "depois",
    posicaoDentro: true,
    id: "vitrine-sobremesas",
    moldura: "quadro",
    proporcao: "4 / 3",
    largura: "620px",
    neutro: "#EFE3D2",
    tinta: "#3B2418",
    etiqueta: "Foto ilustrativa",
    rotuloLista: "Escolha uma sobremesa",
    esconder: [".destaques__grade"],
    itens: function () {
      if (typeof PRODUTOS === "undefined") return [];
      var cores = { "panna-cotta": "#F4C6CE", "pave-canela": "#EBCFA8", "semifreddo": "#DCE3A6", "trio-mousses": "#F2B9A2", "potes": "#E8D7BC", "rocambole": "#E4C2AE", "baklava": "#F0D28A" };
      return PRODUTOS.filter(function (p) { return p.foto; }).map(function (p) {
        return {
          id: p.id,
          nome: p.nome,
          categoria: "Sobremesas · " + Comum.moeda(p.preco) + (p.unidade === "unidade" ? " un." : " o " + p.unidade),
          cor: cores[p.id] || "#EFE3D2",
          texto: p.texto,
          chips: [p.tamanho, p.passo > 1 ? "Múltiplos de " + p.passo : "Mínimo " + p.minimo],
          visual: function (mini) {
            var img = document.createElement("img");
            img.src = "../../assets/images/doces/" + p.foto + (mini ? "-p" : "") + ".webp";
            img.alt = mini ? "" : p.nome;
            img.decoding = "async";
            return img;
          },
          acoes: [
            { texto: "Adicionar à encomenda", atributos: { "data-adicionar": p.id } },
            { texto: "Ver detalhes", atributos: { "data-detalhes": p.id } }
          ]
        };
      });
    }
  },

  final: [
    {
      antes: ".rodape",
      semMarca: true,
      fundo: "#2A190F",
      tinta: "#F6E7D3",
      destaque: "#E3A35C",
      chamada: {
        titulo: "Sua festa no <em>ponto</em> certo",
        texto: "Monte a encomenda, escolha a data e envie o resumo pelo WhatsApp.",
        botao: { texto: "Montar encomenda", href: "#cardapio" }
      }
    },
    {
      aplicar: ".logo--rodape .logo__nome",
      gradiente: "linear-gradient(90deg, #FFF6EA 0%, #F6E7D3 34%, #F2C98F 50%, #E3A35C 66%, #C98A4B 82%, #8A4B2A 100%)"
    }
  ]
};
