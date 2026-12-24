/* Aviso de cookies (LGPD). Sem dependências.
   Uso: window.CONSENTIMENTO = { politica:"https://…", cor:"#0C3733" } antes deste arquivo.
   Consulta: Consentimento.ler() -> {medicao:bool, anuncios:bool} ou null (ainda não escolheu)
   Aviso:    document.addEventListener("consentimento", e => e.detail)
   Reabrir:  qualquer elemento com data-cookies, ou Consentimento.abrir() */
(function () {
  "use strict";
  var CFG = window.CONSENTIMENTO || {}, CHAVE = "ibf_consentimento", VERSAO = 1, DIAS = 180;
  var cor = CFG.cor || "#0C3733", caixa = null, voltar = null;

  function ler() {
    try {
      var c = JSON.parse(localStorage.getItem(CHAVE));
      if (!c || c.v !== VERSAO || Date.now() - c.em > DIAS * 864e5) return null;
      return { medicao: c.medicao === true, anuncios: c.anuncios === true };
    } catch (e) { return null; }
  }
  function salvar(medicao, anuncios) {
    var antes = ler(), esc = { medicao: medicao, anuncios: anuncios };
    try { localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, em: Date.now(), medicao: medicao, anuncios: anuncios })); } catch (e) {}
    limpar(medicao, anuncios);
    fechar();
    document.dispatchEvent(new CustomEvent("consentimento", { detail: esc }));
    // retirou uma permissão já usada: recarrega para os códigos pararem
    if (antes && ((antes.medicao && !medicao) || (antes.anuncios && !anuncios))) location.reload();
  }
  // apaga os cookies que o Google e a Meta deixaram neste site
  function limpar(medicao, anuncios) {
    var h = location.hostname.split("."), dominios = [""];
    for (var i = 0; i < h.length - 1; i++) dominios.push("; domain=." + h.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if ((!medicao && /^(_ga|_gid|_gat)/.test(n)) || (!anuncios && /^(_fbp|_fbc|_gcl)/.test(n)))
        dominios.forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
    });
  }
  function fechar() {
    if (caixa) { caixa.remove(); caixa = null; }
    if (voltar && voltar.focus) voltar.focus();
    voltar = null;
  }
  var css = ".ck{position:fixed;z-index:2147483000;left:20px;bottom:20px;width:min(350px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;padding:16px 18px 14px;background:#fff;color:#3A4044;border:1px solid rgba(35,39,42,.08);border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.12);font:400 13.5px/1.5 Montserrat,system-ui,sans-serif;text-align:left}" +
    ".ck *{box-sizing:border-box}.ck:focus{outline:none}.ck p{margin:0 0 12px;color:inherit;font-size:13.5px;line-height:1.5}.ck a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
    ".ck__b{display:flex;align-items:center;gap:8px}.ck button{min-height:36px;margin:0;padding:6px 16px;border:1px solid rgba(35,39,42,.28);border-radius:999px;background:none;color:var(--ck);font:500 13px/1.2 Montserrat,system-ui,sans-serif;cursor:pointer;text-transform:none;letter-spacing:0;box-shadow:none;transition:background .15s,color .15s}" +
    ".ck button:hover{background:var(--ck);border-color:var(--ck);color:#fff}.ck button.ck__l{margin-left:auto;padding:6px 4px;border-color:transparent;font-weight:400;color:#50565A}.ck button.ck__l:hover{background:none;border-color:transparent;color:var(--ck);text-decoration:underline;text-underline-offset:3px}.ck :focus-visible{outline:2px solid var(--ck);outline-offset:2px}" +
    ".ck__o{margin:0 0 12px}.ck__o label{display:flex;gap:10px;align-items:flex-start;padding:7px 0;cursor:pointer;margin:0;font-weight:400}.ck__o input{flex:none;width:17px;height:17px;margin:2px 0 0;accent-color:var(--ck)}.ck__o b{font-weight:600;color:#23272A}.ck__o small{display:block;font-size:12.5px;line-height:1.4;color:#5B6165}.ck__o[hidden]{display:none}" +
    "@media (max-width:600px){.ck{left:12px;right:12px;width:auto;bottom:calc(12px + env(safe-area-inset-bottom))}.ck button{min-height:44px;padding:8px 18px}.ck__o label{padding:10px 0}}";

  function abrir(detalhe) {
    if (caixa) return;
    voltar = detalhe ? document.activeElement : null;
    if (!document.getElementById("ck-css")) {
      var st = document.createElement("style"); st.id = "ck-css"; st.textContent = css; document.head.appendChild(st);
    }
    var c = ler() || { medicao: false, anuncios: false };
    caixa = document.createElement("section");
    caixa.className = "ck"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-label", "Preferências de cookies"); caixa.setAttribute("aria-describedby", "ck-t"); caixa.tabIndex = -1; caixa.setAttribute("data-lenis-prevent", "");
    caixa.style.setProperty("--ck", cor);
    // texto fixo, sem dados do visitante
    caixa.innerHTML = '<p id="ck-t">Usamos cookies do Google e da Meta para medir visitas e anúncios, se você permitir. <a target="_blank" rel="noopener">Saiba mais</a></p>' +
      '<div class="ck__o" id="ck-o" hidden>' +
      '<label><input type="checkbox" checked disabled><span><b>Necessários</b><small>Página e formulário de contato (RD Station), com a origem do contato.</small></span></label>' +
      '<label><input type="checkbox" id="ck-m"><span><b>Medição</b><small>Google Analytics</small></span></label>' +
      '<label><input type="checkbox" id="ck-a"><span><b>Anúncios</b><small>Google Ads e Meta</small></span></label></div>' +
      '<div class="ck__b"><button type="button" data-r>Recusar</button><button type="button" data-s>Aceitar</button>' +
      '<button type="button" class="ck__l" data-e aria-expanded="false" aria-controls="ck-o">Escolher</button></div>';
    var q = function (s) { return caixa.querySelector(s); };
    q("a").href = CFG.politica || "#";
    q("#ck-m").checked = c.medicao; q("#ck-a").checked = c.anuncios;
    q("[data-r]").onclick = function () { salvar(false, false); };
    q("[data-s]").onclick = function () { salvar(true, true); };
    q("[data-e]").onclick = function () {
      if (!q("#ck-o").hidden) return salvar(q("#ck-m").checked, q("#ck-a").checked);
      q("#ck-o").hidden = false; this.setAttribute("aria-expanded", "true"); this.textContent = "Salvar"; q("#ck-m").focus();
    };
    caixa.addEventListener("keydown", function (e) { if (e.key === "Escape" && ler()) fechar(); });
    document.body.insertBefore(caixa, document.body.firstChild);   // primeiro na ordem do teclado
    if (detalhe) { q("[data-e]").click(); }
  }
  window.Consentimento = { ler: ler, abrir: function () { abrir(true); } };
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-cookies]")) { e.preventDefault(); abrir(true); }
  });
  function iniciar() { if (!ler()) abrir(false); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
