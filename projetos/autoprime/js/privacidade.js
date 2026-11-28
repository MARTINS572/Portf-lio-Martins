/* Página de privacidade: tira o aviso de demonstração quando a empresa tem contato configurado.
   Fica em arquivo próprio para a política de segurança (CSP) bloquear scripts escritos no HTML. */
// O aviso de demonstração some quando a empresa tiver WhatsApp ou e-mail configurado (js/config.js)
(function () {
  var e = (window.AUTOPRIME_CONFIG || {}).empresa || {};
  if (APOrcamento.whatsappValido(e.whatsapp) || (e.email && APOrcamento.emailValido(String(e.email).trim()))) {
    document.querySelectorAll("[data-so-demo]").forEach(function (n) { n.remove(); });
  }
})();
