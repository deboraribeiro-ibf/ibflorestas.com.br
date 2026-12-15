/* =========================================================
   CONFIGURAÇÃO — preencha aqui. Campos vazios ficam desligados.
   ========================================================= */
window.FM_CONFIG = {
  /* Rastreamento (deixe vazio para não carregar) */
  gtmId: "",            // ex.: "GTM-XXXXXXX"
  ga4Id: "",            // ex.: "G-XXXXXXXXXX" (use só se não usar o GTM)
  metaPixelId: "",      // ex.: "123456789012345"

  /* Vídeo do hero: URL de incorporação (YouTube/Vimeo) ou arquivo .mp4 */
  videoEmbedUrl: "assets/video/visita-floresta.mp4", // ou "https://www.youtube-nocookie.com/embed/ID"

  /* Formulário: URL que recebe o POST (CRM, webhook ou serviço de formulário).
     Vazio = modo de teste: simula o sucesso sem enviar dados. */
  formEndpoint: "",

  /* WhatsApp dos botões de agendamento (só números, com 55 + DDD) e mensagem inicial */
  whatsappNumber: "554391007361",
  whatsappMessage: "Olá! Gostaria de agendar uma visita à Floresta Modelo.",

  /* Redes sociais do cabeçalho (vazio = o ícone não aparece) */
  instagramUrl: "",     // ex.: "https://www.instagram.com/ibf..."
  linkedinUrl: "",      // ex.: "https://www.linkedin.com/company/..."

  /* Limite de visitantes por pedido */
  maxVisitors: 10
};

/* Marca que o JavaScript está ativo (habilita as animações de entrada) */
document.documentElement.classList.add("js");
