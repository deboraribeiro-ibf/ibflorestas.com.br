/* =========================================================
   CONFIGURAÇÃO — preencha aqui. Campos vazios ficam desligados.
   ========================================================= */
window.FM_CONFIG = {
  /* Rastreamento (deixe vazio para não carregar) */
  gtmId: "",            // ex.: "GTM-XXXXXXX"
  ga4Id: "G-V73C38H88X", // GA4 da IBF (mesma propriedade do site principal)
  metaPixelId: "365527870856019", // IBF PIXEL (PRINCIPAL), conta IBF 2
  googleAdsId: "AW-10796183325", // Google Ads da conta IBF.com (587-077-6747), onde rodam as campanhas
  googleAdsExtraIds: ["AW-755203099"], // outra tag do Google Ads presente no site principal (só público)
  adsLeadLabel: "",     // rótulo da conversão de envio do formulário, ex.: "AbCdEfGhIj"
  adsWhatsappLabel: "", // rótulo da conversão de clique no WhatsApp

  /* Vídeo do hero: URL de incorporação (YouTube/Vimeo) ou arquivo .mp4 */
  videoEmbedUrl: "https://youtu.be/ggpAV-8u3R0", // link do YouTube (qualquer formato) ou arquivo .mp4

  /* Formulário: URL que recebe o POST (CRM, webhook ou serviço de formulário).
     Vazio = modo de teste: simula o sucesso sem enviar dados. */
  formEndpoint: "",

  /* WhatsApp dos botões de agendamento (só números, com 55 + DDD) e mensagem inicial */
  whatsappNumber: "554391007361",
  whatsappMessage: "Olá! Gostaria de agendar uma visita à Floresta Modelo.",

  /* Redes sociais do cabeçalho (vazio = o ícone não aparece) */
  instagramUrl: "https://www.instagram.com/ibflorestas/",     // ex.: "https://www.instagram.com/ibf..."
  linkedinUrl: "https://br.linkedin.com/company/ibflorestas",      // ex.: "https://www.linkedin.com/company/..."

  /* Limite de visitantes por pedido */
  maxVisitors: 10
};

/* Aviso de cookies (js/consentimento.js): Google e Meta só carregam depois da escolha */
window.CONSENTIMENTO = {
  politica: "https://ibflorestas.com.br/politica-de-privacidade",
  cor: "#0C3733",
  titulo: "Barlow Condensed"
};

/* Marca que o JavaScript está ativo (habilita as animações de entrada) */
document.documentElement.classList.add("js");
