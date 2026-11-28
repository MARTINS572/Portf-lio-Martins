/*
 * CONFIGURAÇÃO CENTRAL DO SITE
 * ---------------------------------------------------------------
 * Tudo o que muda com frequência fica aqui: WhatsApp, mensagens e projetos.
 *
 * Projetos (lista "projects"), na ordem em que aparecem na vitrine:
 *   - name / category: nome grande no palco e categoria acima dele.
 *   - group: "sites" ou "sistemas" (as abas ao lado das miniaturas).
 *   - stage: cor de fundo do palco quando o projeto está selecionado (#RRGGBB).
 *     Use tons claros: o texto do palco é escuro. Sem "stage", a cor é
 *     calculada a partir de mockup.colors.accent.
 *   - preview: captura real da demonstração (imagem 800x500 em assets/img/previas/).
 *   - estudio: foto de estúdio (notebook + celular com a demo, fundo transparente)
 *     em assets/img/estudio/. A versão pequena termina em "-p.webp".
 *   - celular: tela do celular (primeira dobra), usada se faltar a de rolagem.
 *   - rolagem: tela comprida do celular (assets/img/rolagem/) que desce no celular do topo.
 *   - fotos: fotos reais usadas dentro da demo, mostradas abaixo da descrição
 *     (a miniatura é o mesmo arquivo terminado em "-p.webp").
 *   - links: botões do projeto. Cada um com { label, url }. Use caminhos do próprio
 *     site (ex.: "projetos/autoprime/index.html") ou endereços https://.
 *   - status: "preparing" mostra "Em preparação" e nenhum botão.
 *     "published" mostra os botões, mas só depois de conferir que o endereço
 *     responde: se a pasta da demo sumir do site, o projeto volta sozinho para
 *     "Em preparação" (sem botão quebrado).
 *   - demo: true mostra a etiqueta "Demonstração" (empresa fictícia).
 *     Use false apenas para cliente real, com autorização dele.
 *   - note: aviso exibido abaixo da descrição (ex.: demonstração local).
 *   - mockup: usado só para a cor de reserva e para projetos sem "preview".
 */
window.SITE_CONFIG = {
  brand: "Martins | Criação de Sites",
  region: "Campinas e região — SP",

  whatsapp: {
    // Somente números, com código do país (55) e DDD (19).
    number: "5519993128050",
    display: "+55 19 99312-8050",
    messages: {
      quote: "Olá, Martins! Vim pelo seu portfólio e gostaria de solicitar um orçamento.",
      hello: "Olá, Martins! Gostaria de conversar sobre um projeto."
    }
  },

  // Grupos usados nas abas da vitrine. Cada projeto precisa ter "group" igual a uma destas chaves.
  groups: {
    sites: "Sites",
    sistemas: "Sistemas"
  },

  projects: [
    {
      id: "autoprime",
      fotos: [
        { src: "assets/images/autoprime/hero.webp", legenda: "Fachada com um sedã preto ao entardecer" },
        { src: "assets/images/autoprime/servico-preventiva.webp", legenda: "Mecânico na revisão do motor" },
        { src: "assets/images/autoprime/servico-diagnostico.webp", legenda: "Carro no box com o capô aberto" },
        { src: "assets/images/autoprime/sobre.webp", legenda: "Mecânico com chave catraca" },
        { src: "assets/images/autoprime/galeria-5.webp", legenda: "Painel de ferramentas" },
        { src: "assets/images/autoprime/servico-freios.webp", legenda: "Suspensão vista por baixo" },
        { src: "assets/images/autoprime/servico-oleo.webp", legenda: "Conferência do nível do óleo" },
        { src: "assets/images/autoprime/servico-mecanica.webp", legenda: "Montagem do cabeçote na bancada" }
      ],
      preview: "assets/img/previas/autoprime.webp",
      estudio: "assets/img/estudio/autoprime.webp",
      celular: "assets/img/celular/autoprime.webp",
      rolagem: "assets/img/rolagem/autoprime.webp",
      stage: "#F0B04F",
      name: "AutoPrime",
      group: "sites",
      category: "Centro automotivo",
      demo: true,
      status: "published",
      links: [{ label: "Abrir demonstração", url: "projetos/autoprime/index.html" }],
      problem: "Site premium para centro automotivo: cada serviço já escolhe o orçamento, um guia mostra o que verificar pelo sinal do carro e o pedido é revisado antes de abrir o WhatsApp.",
      features: ["Pedido de orçamento com revisão", "Guia de sinais do carro", "Galeria ampliável"],
      mockup: {
        variant: "hero", kicker: "Centro automotivo", headline: "AutoPrime", cta: "Orçamento",
        colors: { bg: "#15171B", fg: "#F3F1EC", sub: "#8D9098", accent: "#F2A93B", onAccent: "#15171B", block: "#22252B", line: "#2E323A" }
      }
    },
    {
      id: "black-copper",
      fotos: [
        { src: "assets/images/black-copper/hero.webp", legenda: "Cadeira de couro preto e luz âmbar" },
        { src: "assets/images/black-copper/cadeiras.webp", legenda: "Cadeiras clássicas de barbeiro" },
        { src: "assets/images/black-copper/salao.webp", legenda: "Bancada e cadeira do salão" },
        { src: "assets/images/black-copper/espelho-luz.webp", legenda: "Espelhos com luz quente" },
        { src: "assets/images/black-copper/prateleira.webp", legenda: "Prateleira de produtos" },
        { src: "assets/images/black-copper/navalhas.webp", legenda: "Navalhas, pincel e cuba de espuma" },
        { src: "assets/images/black-copper/pentes.webp", legenda: "Pentes de altura da máquina" },
        { src: "assets/images/black-copper/fachada.webp", legenda: "Poste listrado na entrada" }
      ],
      preview: "assets/img/previas/black-copper.webp",
      estudio: "assets/img/estudio/black-copper.webp",
      celular: "assets/img/celular/black-copper.webp",
      rolagem: "assets/img/rolagem/black-copper.webp",
      stage: "#DDA27C",
      name: "Black Copper",
      group: "sites",
      category: "Barbearia",
      demo: true,
      status: "published",
      links: [
        { label: "Abrir demonstração", url: "projetos/black-copper/index.html" },
        { label: "Painel da barbearia", url: "projetos/black-copper/painel.html" }
      ],
      problem: "Barbearia em preto, creme e cobre: tabela de preços em letreiro de feltro, barbeiros com a disponibilidade do dia, agendamento sem conflito de horário e painel da barbearia.",
      features: ["Letreiro de serviços", "Agendamento", "Painel"],
      mockup: {
        variant: "hero", kicker: "Barber studio", headline: "Black Copper", cta: "Agendar",
        colors: { bg: "#131110", fg: "#EFE4D2", sub: "#9C8A76", accent: "#B87333", onAccent: "#131110", block: "#221D19", line: "#342B24" }
      }
    },
    {
      id: "violet-studio",
      fotos: [
        { src: "assets/images/violet-studio/hero.webp", legenda: "Francesinha amendoada" },
        { src: "assets/images/violet-studio/francesinha-quadrada.webp", legenda: "Francesinha quadrada" },
        { src: "assets/images/violet-studio/confete-dourado.webp", legenda: "Confete dourado" },
        { src: "assets/images/violet-studio/perolas-strass.webp", legenda: "Pérolas e strass" },
        { src: "assets/images/violet-studio/nude-gel.webp", legenda: "Nude em gel" },
        { src: "assets/images/violet-studio/vermelho-classico.webp", legenda: "Vermelho clássico" },
        { src: "assets/images/violet-studio/inicial-na-ponta.webp", legenda: "Inicial na ponta" },
        { src: "assets/images/violet-studio/nail-art-pincel.webp", legenda: "Detalhe à mão livre" },
        { src: "assets/images/violet-studio/preparacao.webp", legenda: "Preparação da unha" }
      ],
      preview: "assets/img/previas/violet-studio.webp",
      estudio: "assets/img/estudio/violet-studio.webp",
      celular: "assets/img/celular/violet-studio.webp",
      rolagem: "assets/img/rolagem/violet-studio.webp",
      stage: "#C6B2FF",
      name: "Violet Studio",
      group: "sites",
      category: "Estúdio de unhas",
      demo: true,
      status: "published",
      links: [
        { label: "Abrir demonstração", url: "projetos/violet-studio/index.html" },
        { label: "Painel do estúdio", url: "projetos/violet-studio/painel.html" }
      ],
      problem: "Marca em preto, branco e roxo com catálogo de preços editáveis, galeria ilustrada e agendamento em 7 etapas que respeita jornada, pausas, folgas e bloqueios. Inclui consulta e cancelamento pelo código e um painel de demonstração para o estúdio.",
      features: ["Agendamento sem conflito", "Painel do estúdio", "Galeria"],
      mockup: {
        variant: "hero", kicker: "Nails & beauty", headline: "violet studio", cta: "Agendar",
        colors: { bg: "#100E16", fg: "#F4F0FF", sub: "#9B93B3", accent: "#8B5CF6", onAccent: "#FFFFFF", block: "#1D1929", line: "#2B2540" }
      }
    },
    {
      id: "solado",
      fotos: [
        { src: "assets/images/tenis/hero.webp", legenda: "Tênis de cano alto rosa no asfalto" },
        { src: "assets/images/tenis/rua-colorido.webp", legenda: "Tênis de corrida colorido" },
        { src: "assets/images/tenis/rua-azul.webp", legenda: "Tênis azul de couro" },
        { src: "assets/images/tenis/rua-branco.webp", legenda: "Tênis branco de cano baixo" },
        { src: "assets/images/tenis/rua-vermelho.webp", legenda: "Tênis vermelhos na parede" }
      ],
      preview: "assets/img/previas/solado.webp",
      estudio: "assets/img/estudio/solado.webp",
      celular: "assets/img/celular/solado.webp",
      rolagem: "assets/img/rolagem/solado.webp",
      stage: "#C9EC5C",
      name: "Solado",
      group: "sites",
      category: "Loja de tênis",
      demo: true,
      status: "published",
      links: [{ label: "Abrir demonstração", url: "projetos/tenis/index.html" }],
      problem: "Loja de sneakers com direção de arte de campanha: vitrine de lançamentos, filtros, ordenação, detalhes do produto e carrinho com subtotal.",
      features: ["Filtros e ordenação", "Escolha de tamanho", "Carrinho"],
      mockup: {
        variant: "catalog", headline: "SOLADO",
        colors: { bg: "#F2F2EE", fg: "#111111", sub: "#8F8F87", accent: "#B7F02E", onAccent: "#111111", block: "#E2E2DC", line: "#D6D6CF" }
      }
    },
    {
      id: "avesso",
      fotos: [
        { src: "assets/images/moda/hero.webp", legenda: "Calça jeans, camiseta branca e bota de camurça" },
        { src: "assets/images/moda/look-rosa.webp", legenda: "Camiseta rosa queimado" },
        { src: "assets/images/moda/look-linho.webp", legenda: "Camisas e calças de linho" },
        { src: "assets/images/moda/look-caramelo.webp", legenda: "Casaco caramelo e bolsa de couro" },
        { src: "assets/images/moda/look-couro.webp", legenda: "Jaquetas de couro e camurça" },
        { src: "assets/images/moda/look-inverno.webp", legenda: "Jaquetas acolchoadas" },
        { src: "assets/images/moda/look-verao.webp", legenda: "Vestido de linho rosé" }
      ],
      preview: "assets/img/previas/avesso.webp",
      estudio: "assets/img/estudio/avesso.webp",
      celular: "assets/img/celular/avesso.webp",
      rolagem: "assets/img/rolagem/avesso.webp",
      stage: "#E0D2BC",
      name: "Avesso",
      group: "sites",
      category: "Moda urbana",
      demo: true,
      status: "published",
      links: [{ label: "Abrir demonstração", url: "projetos/moda/index.html" }],
      problem: "Catálogo de marca independente: categorias, filtros por tamanho e preço, cores por peça e sacola com edição de quantidades.",
      features: ["Catálogo", "Cor e tamanho", "Carrinho"],
      mockup: {
        variant: "catalog", headline: "Avesso",
        colors: { bg: "#EEE8DF", fg: "#2B2723", sub: "#A99C8D", accent: "#2B2723", onAccent: "#EEE8DF", block: "#DDD3C5", line: "#D3C8B9" }
      }
    },
    {
      id: "ponto",
      fotos: [
        { src: "assets/images/doces/hero.webp", legenda: "Mesa de festa com copinhos, limões recheados e biscoitos" },
        { src: "assets/images/doces/panna-cotta.webp", legenda: "Panna cotta de frutas vermelhas" },
        { src: "assets/images/doces/pave-canela.webp", legenda: "Pavê de canela no copo" },
        { src: "assets/images/doces/semifreddo.webp", legenda: "Semifreddo de pistache e damasco" },
        { src: "assets/images/doces/trio-mousses.webp", legenda: "Trio de mousses" },
        { src: "assets/images/doces/potes.webp", legenda: "Potes de sobremesa sortidos" },
        { src: "assets/images/doces/rocambole.webp", legenda: "Rocambole de chocolate com chantilly" },
        { src: "assets/images/doces/baklava.webp", legenda: "Baklava de pistache" }
      ],
      preview: "assets/img/previas/ponto.webp",
      estudio: "assets/img/estudio/ponto.webp",
      celular: "assets/img/celular/ponto.webp",
      rolagem: "assets/img/rolagem/ponto.webp",
      stage: "#F4AE8C",
      name: "Ponto",
      group: "sites",
      category: "Doces e salgados",
      demo: true,
      status: "published",
      links: [{ label: "Abrir demonstração", url: "projetos/doces-salgados/index.html" }],
      problem: "Catálogo de doces, salgados e caixas para eventos, com montagem de encomenda, data desejada e resumo enviado pelo WhatsApp.",
      features: ["Encomenda", "Resumo do pedido"],
      mockup: {
        variant: "catalog", headline: "Ponto",
        colors: { bg: "#FFF5E8", fg: "#3B2418", sub: "#C59A80", accent: "#C4501E", onAccent: "#FFFFFF", block: "#F6DFC2", line: "#EFD3B2" }
      }
    },
    {
      id: "agendapro",
      preview: "assets/img/previas/agendapro.webp",
      estudio: "assets/img/estudio/agendapro.webp",
      celular: "assets/img/celular/agendapro.webp",
      rolagem: "assets/img/rolagem/agendapro.webp",
      stage: "#B8A8FF",
      name: "AgendaPro",
      group: "sistemas",
      category: "Sistema de agendamento",
      demo: true,
      status: "published",
      links: [{ label: "Abrir o sistema", url: "projetos/agendapro/index.html" }],
      problem: "Uma demonstração funcional de reservas: o cliente escolhe serviço, profissional, data e horário livre; o estabelecimento acompanha tudo em um painel.",
      features: ["Agenda por dia e por semana", "Bloqueio de horários em conflito", "Serviços e expediente configuráveis", "Status: confirmado, pendente e cancelado"],
      note: "Demonstração local: os dados ficam salvos só no navegador de quem testa.",
      mockup: {
        variant: "calendar", headline: "AgendaPro", label: "Semana", button: "+ Novo",
        colors: { bg: "#F6F5FB", fg: "#1A1730", sub: "#8B87A3", accent: "#6D4AFF", onAccent: "#FFFFFF", block: "#ECEAF6", line: "#E1DEEF" }
      }
    },
    {
      id: "nexora-crm",
      preview: "assets/img/previas/nexora-crm.webp",
      estudio: "assets/img/estudio/nexora-crm.webp",
      celular: "assets/img/celular/nexora-crm.webp",
      rolagem: "assets/img/rolagem/nexora-crm.webp",
      stage: "#8EDCBB",
      name: "Nexora CRM",
      tagline: "Gestão de clientes e oportunidades comerciais",
      group: "sistemas",
      category: "Gestão comercial",
      demo: true,
      status: "published",
      links: [{ label: "Abrir o sistema", url: "projetos/nexora-crm/index.html" }],
      problem: "CRM demonstrativo para centralizar clientes, organizar negociações, acompanhar tarefas comerciais e visualizar indicadores de vendas em uma única plataforma.",
      features: ["Pipeline com arrastar e soltar", "Indicadores calculados a partir dos registros", "Leads, clientes e histórico de contatos", "Tarefas e relatórios em CSV"],
      note: "Demonstração local com dados fictícios: não há login nem servidor, e tudo fica salvo só no navegador de quem testa.",
      mockup: {
        variant: "pipeline", headline: "Nexora CRM", lanes: ["Novo lead", "Proposta", "Concluída"],
        colors: { bg: "#0D1714", fg: "#E3F2EC", sub: "#7A938A", accent: "#34C38F", onAccent: "#0D1714", block: "#142420", line: "#1F332D" }
      }
    },
    {
      id: "nexora-stock",
      preview: "assets/img/previas/nexora-stock.webp",
      estudio: "assets/img/estudio/nexora-stock.webp",
      celular: "assets/img/celular/nexora-stock.webp",
      rolagem: "assets/img/rolagem/nexora-stock.webp",
      stage: "#8FD9E6",
      name: "Nexora Stock",
      tagline: "Controle de estoque",
      group: "sistemas",
      category: "Controle de estoque",
      demo: true,
      status: "published",
      links: [{ label: "Abrir o sistema", url: "projetos/nexora-stock/index.html" }],
      problem: "Centraliza produtos, fornecedores e movimentações para acompanhar os níveis de mercadoria, identificar a necessidade de reposição e organizar as compras.",
      features: ["Entradas, saídas e ajustes com histórico", "Saída maior que o saldo é bloqueada", "Pedidos de compra com recebimento parcial", "Relatórios por período em CSV"],
      note: "Demonstração local com dados fictícios: não há login nem servidor, e tudo fica salvo só no navegador de quem testa. O valor do estoque é uma estimativa pelo preço de custo.",
      mockup: {
        variant: "table", headline: "Nexora Stock", button: "+ Entrada", columns: ["Produto", "Saldo", "Situação"], flag: "Baixo",
        colors: { bg: "#14121A", fg: "#ECEAF2", sub: "#8A86A0", accent: "#2EC4D6", onAccent: "#14121A", block: "#1E1B27", line: "#2A2636" }
      }
    },
    {
      id: "nexora-booking",
      preview: "assets/img/previas/nexora-booking.webp",
      estudio: "assets/img/estudio/nexora-booking.webp",
      celular: "assets/img/celular/nexora-booking.webp",
      rolagem: "assets/img/rolagem/nexora-booking.webp",
      stage: "#A9C0FF",
      name: "Nexora Booking",
      tagline: "Agendamento online e gestão de horários",
      group: "sistemas",
      category: "Agendamento online",
      demo: true,
      status: "published",
      links: [
        { label: "Abrir o painel", url: "projetos/nexora-booking/index.html" },
        { label: "Página do cliente", url: "projetos/nexora-booking/reservar.html" }
      ],
      problem: "Para salões, barbearias, clínicas e estúdios: o cliente reserva sozinho, só nos horários realmente livres, e a equipe acompanha agenda, clientes, profissionais e faturamento em um painel.",
      features: ["Agenda por dia, semana, mês e lista", "Conflitos, pausas, folgas e bloqueios conferidos", "Código da reserva, cancelamento e reagendamento", "Dashboard, financeiro e relatórios em CSV"],
      note: "Demonstração local com dados fictícios: não há login nem servidor, nada é enviado por WhatsApp ou e-mail e nenhum pagamento é processado.",
      mockup: {
        variant: "calendar", headline: "Booking", label: "Agenda · dia", button: "+ Reserva",
        colors: { bg: "#0E1320", fg: "#E8ECF7", sub: "#7E879E", accent: "#5B8CFF", onAccent: "#0E1320", block: "#172035", line: "#212B44" }
      }
    },
    {
      id: "nexora-auto",
      preview: "assets/img/previas/nexora-auto.webp",
      estudio: "assets/img/estudio/nexora-auto.webp",
      celular: "assets/img/celular/nexora-auto.webp",
      rolagem: "assets/img/rolagem/nexora-auto.webp",
      stage: "#ECBD72",
      name: "Nexora Auto",
      tagline: "Ordens de serviço, orçamentos, peças e financeiro da oficina",
      group: "sistemas",
      category: "Gestão de oficina",
      demo: true,
      status: "published",
      links: [{ label: "Abrir o sistema", url: "projetos/nexora-auto/index.html" }],
      problem: "Do recebimento do veículo à entrega: orçamento aprovado pelo cliente, peças reservadas e baixadas do estoque na hora certa, agenda de técnicos e boxes e financeiro separado entre faturado e recebido.",
      features: ["Ordem de serviço com etapas e histórico", "Orçamento aprovado vira revisão ao mudar", "Reserva e baixa de peças no estoque", "Agenda sem conflito de técnico ou box"],
      note: "Demonstração local com a oficina fictícia AutoPrime: não há login nem servidor (os perfis são uma simulação) e nenhum pagamento é processado.",
      mockup: {
        variant: "table", headline: "Nexora Auto", button: "+ OS", columns: ["Ordem", "Placa", "Etapa"], flag: "Execução",
        colors: { bg: "#17140F", fg: "#F2ECE2", sub: "#9A8F7E", accent: "#F2A93B", onAccent: "#17140F", block: "#221E17", line: "#2F2A21" }
      }
    }
  ]
};
