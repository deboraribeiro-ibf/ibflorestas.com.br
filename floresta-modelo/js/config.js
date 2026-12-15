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

  /* Limite de visitantes por pedido */
  maxVisitors: 10
};

/* Marca que o JavaScript está ativo (habilita as animações de entrada) */
document.documentElement.classList.add("js");
