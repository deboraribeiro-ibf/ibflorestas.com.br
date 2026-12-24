/* =========================================================
   Floresta Modelo — comportamento da página
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.FM_CONFIG || {};
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------------------------------------------------
     1. Rastreamento: GTM / GA4 / Meta Pixel (só com ID preenchido)
     --------------------------------------------------------- */
  window.dataLayer = window.dataLayer || [];

  // Nada do Google ou da Meta carrega antes da escolha no aviso de cookies (js/consentimento.js).
  // c = { medicao: true/false, anuncios: true/false }
  var medindo = {};
  function medir(c) {
    if (!c || (!c.medicao && !c.anuncios && !medindo.google)) return;
    var sinais = {
      analytics_storage: c.medicao ? "granted" : "denied",
      ad_storage: c.anuncios ? "granted" : "denied",
      ad_user_data: c.anuncios ? "granted" : "denied",
      ad_personalization: c.anuncios ? "granted" : "denied"
    };
    if (!medindo.gtag) { medindo.gtag = function () { window.dataLayer.push(arguments); }; }
    medindo.gtag("consent", medindo.google ? "update" : "default", sinais);

    if (CFG.gtmId) {
      // Com GTM, GA4 / Google Ads / Pixel são configurados dentro do contêiner.
      // A tag da Meta precisa exigir "ad_storage" nas configurações de consentimento do GTM.
      if (!medindo.google) {
        medindo.google = true;
        window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
        loadScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(CFG.gtmId));
      }
    } else {
      // Sem GTM: gtag.js direto, com GA4 e/ou Google Ads
      var ga = c.medicao && CFG.ga4Id, ads = c.anuncios && CFG.googleAdsId;
      if ((ga || ads) && !medindo.google) {
        medindo.google = true;
        window.gtag = medindo.gtag;
        window.gtag("js", new Date());
        loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga || ads));
      }
      if (ga && !medindo.ga) { medindo.ga = true; window.gtag("config", CFG.ga4Id); }
      if (ads && !medindo.ads) {
        medindo.ads = true;
        window.gtag("config", CFG.googleAdsId);
        (CFG.googleAdsExtraIds || []).forEach(function (id) { if (id) window.gtag("config", id); });
      }
    }

    if (c.anuncios && CFG.metaPixelId && !medindo.pixel) {
      medindo.pixel = true;
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", CFG.metaPixelId);
      window.fbq("track", "PageView");
    }
  }
  medir(window.Consentimento && window.Consentimento.ler());
  document.addEventListener("consentimento", function (e) { medir(e.detail); });

  function loadScript(src) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  /* Envia um evento para o dataLayer (GTM/GA4) e, quando fizer sentido, para o Pixel */
  function track(event, data) {
    data = data || {};
    // No GA4, o lead usa o nome recomendado pelo Google (generate_lead), que já é evento principal na propriedade
    var gaEvent = event === "lead" ? "generate_lead" : event;
    try { window.dataLayer.push(Object.assign({ event: gaEvent }, data)); } catch (e) {}
    if (!CFG.gtmId && window.gtag) {
      try { window.gtag("event", gaEvent, Object.assign({ transport_type: "beacon" }, data)); } catch (e) {}
      // Conversões do Google Ads (só com ID e rótulo preenchidos)
      var label = event === "lead" ? CFG.adsLeadLabel : (event === "whatsapp_click" ? CFG.adsWhatsappLabel : "");
      if (CFG.googleAdsId && label) {
        try { window.gtag("event", "conversion", { send_to: CFG.googleAdsId + "/" + label, transport_type: "beacon" }); } catch (e) {}
      }
    }
    if (window.fbq) {
      try {
        if (event === "lead") window.fbq("track", "Lead");
        else if (event === "phone_click" || event === "whatsapp_click") window.fbq("track", "Contact");
        else window.fbq("trackCustom", event, data);
      } catch (e) {}
    }
  }

  /* Formulário do RD: o envio conta como "lead" (GA4, Google Ads e Pixel) */
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !f.closest || !f.closest("#rd-form-wrap")) return;
    var obrig = f.querySelectorAll("[required], .required input, input.required");
    var faltando = Array.prototype.some.call(obrig, function (i) { return !String(i.value || "").trim(); });
    var email = f.querySelector("input[type=email], input[name=email]");
    var emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
    if (!faltando && emailOk && !f.__fmLead) { f.__fmLead = true; track("lead", { formulario: "rd_floresta_modelo" }); }
  }, true);

  /* ---------------------------------------------------------
     1b. Movimento: rolagem suave, cabeçalho, palavras, escalonamento
     --------------------------------------------------------- */
  var header = document.querySelector(".site-header");
  var lenis = null;
  if (!reduce && window.Lenis) {
    try {
      lenis = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        autoRaf: true,
        anchors: { offset: -((header && header.offsetHeight) || 64) - 8 }
      });
    } catch (e) { lenis = null; }
  }

  // Texto da Dobra 2: cada palavra entra em sequência
  document.querySelectorAll("[data-words]").forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true" style="--wi:' + i + '">' + w.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</span>";
    }).join(" ");
  });

  // Cards, pessoas e etapas entram um depois do outro
  document.querySelectorAll(".cards, .people, .steps").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (child, i) { child.style.setProperty("--i", i); });
  });

  // Parallax leve e sombra do cabeçalho, calculados uma vez por quadro
  var parallax = reduce ? [] : Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var pending = false;
  function onScrollFrame() {
    pending = false;
    var vh = window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    parallax.forEach(function (el) {
      var box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) return;
      var delta = (box.top + box.height / 2) - vh / 2;
      el.style.transform = "translate3d(0," + (-delta * parseFloat(el.getAttribute("data-parallax"))).toFixed(1) + "px,0)";
    });
  }
  function requestFrame() { if (!pending) { pending = true; requestAnimationFrame(onScrollFrame); } }
  if (lenis) lenis.on("scroll", requestFrame);
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame);
  requestFrame();

  /* ---------------------------------------------------------
     1c. Rolagem narrativa: progresso, atalhos, cena fixa, linha do tempo
     --------------------------------------------------------- */
  var bar = document.querySelector(".progress span");
  var headerH = function () { return (header && header.offsetHeight) || 64; };
  var wide = window.matchMedia("(min-width: 1024px)");

  // Atalhos do cabeçalho: marca a seção visível
  var navLinks = document.querySelectorAll("[data-nav]");
  if (navLinks.length && hasIO) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle("is-current", a.getAttribute("data-nav") === e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute("data-nav")); if (t) navObs.observe(t); });
  }

  // Cena fixa em "O que você vai ver"
  var cardsList = document.querySelector("#o-que-voce-vai-ver .cards");
  var scene = null;
  function buildScene() {
    if (scene || !cardsList || reduce || !hasIO || !wide.matches) return;
    var cards = Array.prototype.slice.call(cardsList.querySelectorAll(":scope > .card"));
    var stage = document.createElement("div");
    stage.className = "scene__stage"; stage.setAttribute("aria-hidden", "true");
    var dots = document.createElement("div"); dots.className = "scene__dots";
    var slides = cards.map(function (card, i) {
      var fig = card.querySelector(".card__fig");
      var slide = fig.cloneNode(true);
      slide.className = "scene__slide" + (i === 0 ? " is-active" : "");
      var img = slide.querySelector("img"); if (img) { img.loading = "eager"; img.alt = ""; }
      stage.appendChild(slide);
      var d = document.createElement("i"); if (i === 0) d.className = "is-active"; dots.appendChild(d);
      return slide;
    });
    stage.appendChild(dots);
    cardsList.insertBefore(stage, cardsList.firstChild);
    cardsList.classList.add("scene");
    cards[0].classList.add("is-active");
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var idx = cards.indexOf(e.target);
        cards.forEach(function (c, i) { c.classList.toggle("is-active", i === idx); });
        slides.forEach(function (sl, i) { sl.classList.toggle("is-active", i === idx); });
        Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle("is-active", i === idx); });
      });
    }, { rootMargin: "-48% 0px -48% 0px" });
    cards.forEach(function (c) { obs.observe(c); });
    scene = { stage: stage, obs: obs, cards: cards };
  }
  function destroyScene() {
    if (!scene) return;
    scene.obs.disconnect(); scene.stage.remove();
    scene.cards.forEach(function (c) { c.classList.remove("is-active"); });
    cardsList.classList.remove("scene"); scene = null;
  }

  // Linha do tempo horizontal em "Depois da visita"
  var hsec = document.getElementById("depois-da-visita");
  var htrack = hsec && hsec.querySelector(".steps");
  var hpin = hsec && hsec.querySelector(":scope > .wrap");
  var hdist = 0, hon = false;
  function setupH() {
    var ok = hsec && htrack && !reduce && wide.matches && window.innerHeight >= 640;
    if (!ok) {
      if (hon) { hsec.classList.remove("hscroll"); hsec.style.height = ""; htrack.style.transform = ""; hon = false; }
      return;
    }
    hsec.classList.add("hscroll"); hon = true;
    htrack.style.transform = "";
    var inner = hpin.clientWidth - parseFloat(getComputedStyle(hpin).paddingLeft) - parseFloat(getComputedStyle(hpin).paddingRight);
    hdist = Math.max(0, htrack.scrollWidth - inner);
    hsec.style.height = (hpin.offsetHeight + hdist) + "px";
  }
  function updateH() {
    if (!hon) return;
    var p = (-hsec.getBoundingClientRect().top + headerH()) / Math.max(1, hdist);
    p = Math.min(1, Math.max(0, p));
    htrack.style.transform = "translate3d(" + (-p * hdist).toFixed(1) + "px,0,0)";
  }

  // Um único cálculo por quadro para progresso e linha do tempo
  var narrPending = false;
  function narrFrame() {
    narrPending = false;
    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ")";
    }
    updateH();
  }
  function narrRequest() { if (!narrPending) { narrPending = true; requestAnimationFrame(narrFrame); } }
  if (lenis) lenis.on("scroll", narrRequest);
  window.addEventListener("scroll", narrRequest, { passive: true });
  function layout() {
    if (wide.matches && !reduce) buildScene(); else destroyScene();
    setupH(); narrRequest();
    if (lenis && lenis.resize) lenis.resize();
  }
  window.addEventListener("resize", function () { clearTimeout(layout._t); layout._t = setTimeout(layout, 150); });
  window.addEventListener("load", layout);
  layout();

  // Vídeos de fundo (hero, Dobra 2, faixa de Quem conduz): só carregam e tocam quando estão na tela
  var saveData = navigator.connection && navigator.connection.saveData;
  var bgVideos = document.querySelectorAll("video[data-bg]");
  if (window.matchMedia("(max-width: 699px)").matches) {
    Array.prototype.forEach.call(bgVideos, function (v) { var pm = v.getAttribute("data-poster-m"); if (pm) v.setAttribute("poster", pm); });
  }
  if (bgVideos.length && hasIO) {
    // iOS: "muted" e "playsinline" precisam estar nas propriedades, não só nos atributos
    var bgVisible = [];
    function playBg(v) {
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.autoplay = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
      if (!v.getAttribute("src")) {
        var mob = v.getAttribute("data-bg-m") && window.matchMedia("(max-width: 699px)").matches;
        v.src = v.getAttribute(mob ? "data-bg-m" : "data-bg"); v.load();
      }
      var p = v.play(); if (p && p.catch) p.catch(function () { armRetry(); });
    }
    // Se o celular recusar o play automático (ex.: modo de pouca energia), tenta de novo no primeiro toque ou rolagem
    var retryArmed = false;
    var GESTOS = ["touchend", "click", "keydown"];
    function retry() {
      var pend = bgVisible.filter(function (v) { return v.paused; });
      pend.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      if (!pend.length) {
        GESTOS.forEach(function (ev) { window.removeEventListener(ev, retry, true); });
        retryArmed = false;
      }
    }
    function armRetry() {
      if (retryArmed) return; retryArmed = true;
      GESTOS.forEach(function (ev) { window.addEventListener(ev, retry, { capture: true, passive: true }); });
    }
    var bgObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target, i = bgVisible.indexOf(v);
        if (e.isIntersecting) {
          if (i < 0) bgVisible.push(v);
          playBg(v);
        } else {
          if (i >= 0) bgVisible.splice(i, 1);
          if (!v.paused) v.pause();
        }
      });
    }, { rootMargin: "200px 0px" });
    bgVideos.forEach(function (v) {
      bgObs.observe(v);
      // se travar (rede lenta), retoma quando houver dados de novo
      v.addEventListener("stalled", function () { if (bgVisible.indexOf(v) >= 0) { try { v.load(); v.play().catch(function () {}); } catch (_) {} } });
    });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) bgVisible.forEach(function (v) { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } });
    });
  }

  /* ---------------------------------------------------------
     2. Animação de entrada ao rolar
     --------------------------------------------------------- */
  var reveals = document.querySelectorAll(".reveal");
  if (!hasIO || reduce) {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); ro.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* ---------------------------------------------------------
     3. Vídeo do hero (carrega só no clique)
     --------------------------------------------------------- */
  var video = $("hero-video");
  // Aceita links do YouTube em qualquer formato (youtu.be, watch?v=, embed/, shorts/)
  function ytId(u) {
    var m = String(u).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    return m ? m[1] : null;
  }
  function ytEmbed(id, auto) {
    var q = "autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=" + id + (auto ? "&mute=1" : "");
    var el = document.createElement("iframe");
    el.src = "https://www.youtube-nocookie.com/embed/" + id + "?" + q;
    el.title = "Vídeo de apresentação da Floresta Modelo";
    el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    el.allowFullscreen = true;
    el.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    return el;
  }
  if (video) {
    var vsrc = (CFG.videoEmbedUrl || "").trim(), vid = ytId(vsrc), started = false;
    function startVideo(auto) {
      if (started) return; started = true;
      var el;
      if (vid) {
        // a capa fica por baixo até o YouTube carregar, sem piscar preto
        el = ytEmbed(vid, auto);
        el.className = "video__frame";
        el.addEventListener("load", function () { video.classList.add("is-playing"); });
        video.appendChild(el);
        var btn = video.querySelector(".video__play"); if (btn) btn.remove();
      } else if (/\.(mp4|webm)(\?|$)/i.test(vsrc)) {
        el = document.createElement("video");
        el.src = vsrc; el.controls = true; el.autoplay = true; el.playsInline = true;
        el.poster = "assets/img/video-poster.jpg";
        el.setAttribute("aria-label", "Vídeo de apresentação da Floresta Modelo");
        video.innerHTML = ""; video.appendChild(el);
      } else {
        started = false;
        if (!video.querySelector(".video__msg")) {
          var m = document.createElement("p");
          m.className = "video__msg"; m.setAttribute("role", "status");
          m.textContent = "Vídeo ainda não configurado (js/config.js → videoEmbedUrl).";
          video.appendChild(m);
        }
        return;
      }
      track(auto ? "video_autoplay" : "video_play");
    }
    var playBtn = video.querySelector(".video__play");
    if (playBtn) playBtn.addEventListener("click", function () { startVideo(false); });
    // YouTube: começa sozinho, sem som, assim que a página abre
    // (quem pediu "menos movimento" ou "economia de dados" continua com o clique)
    if (vid && !reduce && !(navigator.connection && navigator.connection.saveData)) {
      if (document.readyState === "complete") startVideo(true);
      else window.addEventListener("load", function () { startVideo(true); });
    }
  }

  /* ---------------------------------------------------------
     3b. Links de WhatsApp montados a partir do config.js
     --------------------------------------------------------- */
  if (CFG.whatsappNumber) {
    // mensagem leva a origem da campanha (fonte / campanha), para as SDRs atribuírem o lead
    var qs = new URLSearchParams(location.search);
    var origemWa = [qs.get("utm_source"), qs.get("utm_campaign")].filter(Boolean).join(" / ");
    var waMsg = (CFG.whatsappMessage || "") + (origemWa ? "\n(Origem: " + origemWa + ")" : "");
    var waHref = "https://wa.me/" + String(CFG.whatsappNumber).replace(/\D/g, "") +
      (waMsg ? "?text=" + encodeURIComponent(waMsg) : "");
    document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = waHref; });
  }

  /* ---------------------------------------------------------
     3c. Vídeos curtos nos cards de pessoas (carregam só no clique)
     --------------------------------------------------------- */
  document.querySelectorAll("[data-clip]").forEach(function (box) {
    var btn = box.querySelector(".clip__play");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var v = document.createElement("video");
      v.src = box.getAttribute("data-clip");
      v.controls = true; v.autoplay = true; v.playsInline = true;
      var img = box.querySelector("img");
      if (img) v.poster = img.currentSrc || img.src;
      v.setAttribute("aria-label", box.getAttribute("data-clip-title") || "Vídeo");
      box.innerHTML = ""; box.appendChild(v);
      track("video_play", { video: box.getAttribute("data-clip") });
    });
  });

  /* ---------------------------------------------------------
     3d. Redes sociais do cabeçalho: só aparecem com link preenchido
     --------------------------------------------------------- */
  [["instagram", CFG.instagramUrl], ["linkedin", CFG.linkedinUrl]].forEach(function (pair) {
    var a = document.querySelector('[data-social="' + pair[0] + '"]');
    if (!a) return;
    if (pair[1]) { a.href = pair[1]; } else { a.remove(); }
  });

  /* ---------------------------------------------------------
     4. Cliques em CTAs e no telefone
     --------------------------------------------------------- */
  document.addEventListener("click", function (e) {
    var cta = e.target.closest && e.target.closest("[data-cta]");
    if (cta) {
      var section = cta.closest("section");
      track("cta_click", { cta: cta.getAttribute("data-cta"), secao: section ? section.id || "" : "fixo" });
      if (cta.hasAttribute("data-wa")) track("whatsapp_click", { cta: cta.getAttribute("data-cta") });
      var focusId = cta.getAttribute("data-focus");
      if (focusId) setTimeout(function () { var f = $(focusId); if (f) f.focus({ preventScroll: true }); }, reduce ? 0 : 650);
      return;
    }
    var tel = e.target.closest && e.target.closest("[data-track='phone_click']");
    if (tel) track("phone_click");
  });

  /* ---------------------------------------------------------
     5. CTA fixo no mobile: a partir da Dobra 3, some no formulário
     --------------------------------------------------------- */
  var sticky = $("sticky-cta"), d3 = $("como-funciona"), formSec = $("formulario");
  if (sticky && d3 && formSec) {
    var link = sticky.querySelector("a"), ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      var after3 = d3.getBoundingClientRect().top < vh * 0.85;
      var formOn = formSec.getBoundingClientRect().top < vh * 0.9;
      var on = after3 && !formOn;
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", on ? "false" : "true");
      link.tabIndex = on ? 0 : -1;
      ticking = false;
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------------------------------------------------
     6. UTMs e ID do anúncio (guardados na sessão)
     --------------------------------------------------------- */
  var params = new URLSearchParams(location.search), store = {};
  try { store = JSON.parse(sessionStorage.getItem("fm_track") || "{}"); } catch (e) { store = {}; }
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"].forEach(function (k) {
    if (params.get(k)) store[k] = params.get(k);
  });
  var ad = params.get("ad_id") || params.get("adid") || params.get("utm_id");
  if (ad) store.ad_id = ad;
  try { sessionStorage.setItem("fm_track", JSON.stringify(store)); } catch (e) {}
  store.page_url = location.href;
  store.referrer = document.referrer || "";
  document.querySelectorAll("[data-track-field]").forEach(function (inp) {
    var k = inp.getAttribute("data-track-field");
    if (store[k]) inp.value = store[k];
  });

  /* ---------------------------------------------------------
     7. Formulário: máscara, validação e envio
     --------------------------------------------------------- */
  var form = $("visit-form");
  if (!form) return;

  var nome = $("f-nome"), wpp = $("f-whatsapp"), email = $("f-email"), cidade = $("f-cidade"),
      data = $("f-data"), visit = $("f-visitantes"), fsConhece = $("fs-conhece");
  var maxV = parseInt(CFG.maxVisitors, 10) || 10;
  visit.max = maxV;

  var t = new Date(); t.setDate(t.getDate() + 1);
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var minDate = t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate());
  data.min = minDate;

  wpp.addEventListener("input", function () {
    var d = wpp.value.replace(/\D/g, "").slice(0, 11), out = d;
    if (d.length > 0) out = "(" + d.slice(0, 2);
    if (d.length >= 3) {
      out += ") " + (d.length === 11
        ? d.slice(2, 7) + (d.length > 7 ? "-" + d.slice(7) : "")
        : d.slice(2, 6) + (d.length > 6 ? "-" + d.slice(6) : ""));
    }
    wpp.value = out;
    if (wpp.getAttribute("aria-invalid") === "true") validate(wpp);
  });

  var rules = {
    "f-nome": function (v) {
      if (!v.trim()) return "Informe seu nome completo.";
      if (v.trim().split(/\s+/).length < 2) return "Informe nome e sobrenome.";
      return "";
    },
    "f-whatsapp": function (v) {
      var d = v.replace(/\D/g, "");
      if (!d) return "Informe seu WhatsApp com DDD.";
      if (d.length < 10 || /^0/.test(d)) return "Número incompleto. Use o formato (11) 98765-4321.";
      return "";
    },
    "f-email": function (v) {
      if (!v.trim()) return "Informe seu e-mail.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return "Verifique o e-mail, ex.: nome@email.com.";
      return "";
    },
    "f-cidade": function (v) {
      if (!v.trim()) return "Informe sua cidade e UF.";
      if (!/^.{2,}\/\s*[A-Za-z]{2}$/.test(v.trim())) return "Use o formato Cidade/UF, ex.: Goiânia/GO.";
      return "";
    },
    "f-data": function (v) {
      if (!v) return "Escolha uma data de preferência.";
      if (v < minDate) return "Escolha uma data a partir de amanhã.";
      return "";
    },
    "f-visitantes": function (v) {
      var n = parseInt(v, 10);
      if (!v || isNaN(n)) return "Informe o número de visitantes.";
      if (n < 1 || n > maxV) return "Informe entre 1 e " + maxV + " visitantes.";
      return "";
    }
  };

  function setError(field, errId, msg) {
    $(errId).textContent = msg;
    field.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function validate(input) {
    var msg = rules[input.id](input.value);
    setError(input, "e-" + input.id.replace("f-", ""), msg);
    return !msg;
  }
  function validateRadio() {
    var ok = !!form.querySelector("input[name=conhece_modelo]:checked");
    setError(fsConhece, "e-conhece", ok ? "" : "Selecione Sim ou Não.");
    return ok;
  }

  [nome, wpp, email, cidade, data, visit].forEach(function (inp) {
    inp.addEventListener("blur", function () { if (inp.value) validate(inp); });
    inp.addEventListener("change", function () { if (inp.getAttribute("aria-invalid") === "true") validate(inp); });
  });
  form.querySelectorAll("input[name=conhece_modelo]").forEach(function (r) { r.addEventListener("change", validateRadio); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    $("e-form").textContent = "";
    var firstBad = null;
    [nome, wpp, email, cidade, data, visit].forEach(function (f) { if (!validate(f) && !firstBad) firstBad = f; });
    if (!validateRadio() && !firstBad) firstBad = form.querySelector("input[name=conhece_modelo]");
    if (firstBad) { firstBad.focus(); return; }

    var btn = $("submit-btn"), original = btn.textContent;
    var endpoint = (CFG.formEndpoint || "").trim();
    var fd = new FormData(form);

    // Sem endpoint configurado: o pedido segue pelo WhatsApp, com os dados já preenchidos na mensagem
    if (!endpoint) {
      var d = String(fd.get("data_preferida") || "").split("-");
      var dataBR = d.length === 3 ? d[2] + "/" + d[1] + "/" + d[0] : fd.get("data_preferida");
      var origem = [fd.get("utm_source"), fd.get("utm_campaign")].filter(Boolean).join(" / ");
      var linhas = [
        "Olá! Gostaria de agendar uma visita à Floresta Modelo.",
        "",
        "Nome: " + fd.get("nome"),
        "WhatsApp: " + fd.get("whatsapp"),
        "E-mail: " + fd.get("email"),
        "Cidade/UF: " + fd.get("cidade_uf"),
        "Data preferida: " + dataBR,
        "Número de visitantes: " + fd.get("visitantes"),
        "Já conhece o modelo: " + (fd.get("conhece_modelo") === "sim" ? "Sim" : "Não")
      ];
      if (origem) linhas.push("Origem: " + origem);
      var waUrl = "https://wa.me/" + String(CFG.whatsappNumber || "554391007361").replace(/\D/g, "") +
        "?text=" + encodeURIComponent(linhas.join("\n"));
      track("lead", { visitantes: fd.get("visitantes"), conhece_modelo: fd.get("conhece_modelo"), canal: "whatsapp" });
      track("whatsapp_click", { cta: "formulario" });
      var w = null;
      try { w = window.open(waUrl, "_blank"); if (w) w.opener = null; } catch (_) {}
      var again = $("form-wa-again"); if (again) again.href = waUrl;
      form.hidden = true;
      var okWa = $("form-success"); okWa.hidden = false; okWa.focus();
      // se o navegador bloqueou a nova aba (comum no celular), abre na mesma
      if (!w) setTimeout(function () { window.location.href = waUrl; }, 400);
      return;
    }

    btn.disabled = true; btn.textContent = "Enviando…";
    fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); })
      .then(function () {
        track("lead", { visitantes: fd.get("visitantes"), conhece_modelo: fd.get("conhece_modelo") });
        form.hidden = true;
        var ok = $("form-success"); ok.hidden = false; ok.focus();
      }).catch(function () {
        btn.disabled = false; btn.textContent = original;
        $("e-form").textContent = "Não foi possível enviar agora. Verifique sua conexão e tente novamente.";
      });
  });
})();
