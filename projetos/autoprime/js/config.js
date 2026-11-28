/* ==========================================================================
   AUTOPRIME — config.js
   CONFIGURAÇÃO DA EMPRESA. Contatos, endereço, horário, redes sociais e
   fotos ficam SÓ AQUI: o site lê estes dados e monta a área de contato,
   o rodapé, o botão de WhatsApp e o mapa.

   A AutoPrime é uma marca fictícia, então os contatos estão vazios de
   propósito. Campo vazio = o site mostra "a configurar" e não cria
   link nenhum (nada de número ou endereço inventado).

   Textos dos serviços, perguntas e títulos: no index.html.
   Título e descrição para o Google e para o WhatsApp: no <head> do index.html.
   ========================================================================== */

window.AUTOPRIME_CONFIG = {
  empresa: {
    nome: "AutoPrime Centro Automotivo",
    nomeCurto: "AutoPrime",

    // WhatsApp comercial: 55 + DDD + número, só dígitos. Ex.: "5511912345678"
    // Vazio: o formulário mostra a mensagem pronta, mas avisa que não há
    // número e NÃO abre o WhatsApp.
    whatsapp: "",

    // Telefone como deve aparecer no site. Ex.: "(11) 3456-7890"
    telefone: "",

    // E-mail de atendimento. Ex.: "contato@suaoficina.com.br"
    email: "",

    endereco: {
      logradouro: "",   // Ex.: "Rua das Oficinas"
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      uf: "",           // Ex.: "SP"
      cep: "",
    },
    // Só mude para true depois de conferir o endereço com o dono da empresa.
    // É isso que libera o mapa, o botão "Como chegar" e os dados para o Google.
    enderecoConfirmado: false,

    // Uma linha por grupo de dias. Ex.:
    // horarios: [
    //   { dias: "Segunda a sexta", horas: "8h às 18h" },
    //   { dias: "Sábado", horas: "8h às 12h" },
    // ],
    horarios: [],

    // Endereços completos (começando com https://). Vazio = não aparece.
    redes: {
      instagram: "",
      facebook: "",
      youtube: "",
    },
  },

  // Endereço público definitivo do site (opcional). Usado nos dados
  // estruturados para o Google, que só são gerados com endereço confirmado.
  urlPublica: "",

  // Mensagens do WhatsApp. {nome} vira o nome curto da empresa.
  mensagens: {
    orcamento: "Olá, {nome}! Vim pelo site e gostaria de um orçamento.",
    duvida: "Olá, {nome}! Vim pelo site e gostaria de tirar uma dúvida.",
  },

  // Imagens: ficam na pasta abaixo, com estes nomes ("usar": true liga).
  // São imagens ilustrativas: numa oficina real, troque pelas fotos do
  // próprio espaço (mesmo nome de arquivo). Se um arquivo não existir, a
  // ilustração continua no lugar e o Console avisa qual faltou.
  fotos: {
    usar: true,
    rotulo: "Imagem ilustrativa",
    pasta: "../../assets/images/autoprime/",
    arquivos: {
      "hero": { arquivo: "hero.webp", alt: "Fachada do centro automotivo ao entardecer, com um sedã preto estacionado na frente" },
      "servico-preventiva": { arquivo: "servico-preventiva.webp", alt: "Mecânico de uniforme preto trabalhando no motor de um carro, com o painel de serviços ao fundo" },
      "servico-diagnostico": { arquivo: "servico-diagnostico.webp", alt: "Sedã com o capô aberto e capa protetora no para-lama, no box de atendimento" },
      "servico-freios": { arquivo: "servico-freios.webp", alt: "Mão de mecânico conferindo peças da suspensão por baixo do carro, no elevador" },
      "servico-oleo": { arquivo: "servico-oleo.webp", alt: "Mecânico conferindo a vareta de nível do óleo com o capô aberto" },
      "servico-arrefecimento": { arquivo: "servico-arrefecimento.webp", alt: "Mãos de mecânico trabalhando ao lado do reservatório de água do motor" },
      "servico-mecanica": { arquivo: "servico-mecanica.webp", alt: "Mecânico de macacão azul montando o cabeçote de um motor na bancada" },
      "sobre": { arquivo: "sobre.webp", alt: "Mecânico de luvas apertando uma peça do motor com chave catraca" },
      "galeria-1": { arquivo: "galeria-1.webp", alt: "Fachada do centro automotivo com o sedã preto na frente" },
      "galeria-2": { arquivo: "galeria-2.webp", alt: "Motor visto de perto, com a tampa e os dutos de ar" },
      "galeria-3": { arquivo: "galeria-3.webp", alt: "Mecânico debruçado sobre o motor durante uma revisão" },
      "galeria-4": { arquivo: "galeria-4.webp", alt: "Box de manutenção com o carro de capô aberto e outro no elevador ao fundo" },
      "galeria-5": { arquivo: "galeria-5.webp", alt: "Painel de ferramentas com chaves organizadas por tamanho e gaveteiro" },
      "galeria-6": { arquivo: "galeria-6.webp", alt: "Vista de baixo do carro no elevador, com a suspensão e o câmbio" },
      "galeria-7": { arquivo: "galeria-7.webp", alt: "Mecânico com chave de soquete e ferramentas apoiadas no para-choque" },
    },
  },
};
