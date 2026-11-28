/* Página de privacidade: preenche nome e contato a partir dos dados da empresa.
   Fica em arquivo próprio para a política de segurança (CSP) bloquear scripts escritos no HTML. */
// Preenche o nome e o contato a partir dos dados da barbearia (os mesmos do site e do painel)
document.addEventListener("DOMContentLoaded", function () {
  var loja = AE.loja.criar({ chave: BLACKCOPPER.CHAVE, semente: BLACKCOPPER.semente });
  var n = loja.carregar().negocio;
  document.querySelectorAll("[data-negocio]").forEach(function (x) { if (n[x.dataset.negocio]) x.textContent = n[x.dataset.negocio]; });
  var canais = [];
  if (n.whatsapp) canais.push("WhatsApp " + AE.util.formatarTelefone(n.whatsapp.slice(2)));
  if (n.telefone) canais.push("telefone " + AE.util.formatarTelefone(n.telefone));
  if (n.email) canais.push("e-mail " + n.email);
  if (canais.length) document.querySelector("[data-contato]").textContent = canais.join(", ");
});
