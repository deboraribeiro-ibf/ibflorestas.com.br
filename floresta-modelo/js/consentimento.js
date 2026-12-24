/* Aviso de cookies (LGPD). Sem dependências.
   Uso: window.CONSENTIMENTO = { politica:"https://…", cor:"#0C3733", titulo:"Barlow Condensed" } antes deste arquivo.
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
  var css = ".ck{position:fixed;z-index:2147483000;left:16px;bottom:16px;width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:20px;background:#fff;color:#23272A;border-radius:8px;border-top:4px solid var(--ck);box-shadow:0 12px 40px rgba(0,0,0,.28);font:400 15px/1.5 Montserrat,system-ui,sans-serif;text-align:left}" +
    ".ck *{box-sizing:border-box}.ck h2{margin:0 0 6px;font:700 20px/1.25 var(--ckt),Montserrat,sans-serif;color:var(--ck);text-transform:none;letter-spacing:0}.ck p{margin:0 0 14px;color:inherit;font-size:15px}.ck a{color:var(--ck);text-decoration:underline}" +
    ".ck__b{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ck button{min-height:46px;padding:10px 12px;border:2px solid var(--ck);border-radius:6px;background:var(--ck);color:#fff;font:600 15px/1.2 Montserrat,system-ui,sans-serif;cursor:pointer;text-transform:none;letter-spacing:0;margin:0}" +
    ".ck button.ck__l{grid-column:1/-1;min-height:44px;background:none;border-color:transparent;color:var(--ck);text-decoration:underline}.ck button:hover{filter:brightness(1.15)}.ck :focus-visible{outline:3px solid #23272A;outline-offset:2px}" +
    ".ck__o{margin:0 0 14px;padding:0;border:0}.ck__o label{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(35,39,42,.14);cursor:pointer;margin:0;font-weight:400}.ck__o input{flex:none;width:22px;height:22px;margin:1px 0 0;accent-color:var(--ck)}.ck__o b{display:block;font-weight:600}.ck__o small{font-size:13.5px;line-height:1.45;color:#50565A;display:block}[hidden].ck__o{display:none}";

  function abrir(detalhe) {
    if (caixa) return;
    voltar = detalhe ? document.activeElement : null;
    if (!document.getElementById("ck-css")) {
      var st = document.createElement("style"); st.id = "ck-css"; st.textContent = css; document.head.appendChild(st);
    }
    var c = ler() || { medicao: false, anuncios: false };
    caixa = document.createElement("section");
    caixa.className = "ck"; caixa.setAttribute("role", "dialog"); caixa.setAttribute("aria-labelledby", "ck-t"); caixa.tabIndex = -1; caixa.setAttribute("data-lenis-prevent", "");
    caixa.style.setProperty("--ck", cor); caixa.style.setProperty("--ckt", '"' + (CFG.titulo || "Montserrat") + '"');
    // texto fixo, sem dados do visitante
    caixa.innerHTML = '<h2 id="ck-t">Sua escolha sobre cookies</h2>' +
      '<p>Com a sua permissão, usamos cookies para entender como a página é usada e para medir nossos anúncios. Você pode recusar e continuar navegando. <a target="_blank" rel="noopener">Política de Privacidade</a></p>' +
      '<div class="ck__o" id="ck-o" hidden>' +
      '<label><input type="checkbox" checked disabled><span><b>Necessários</b><small>Fazem a página e o formulário de contato (RD Station) funcionar e registram a origem do contato. Sempre ativos.</small></span></label>' +
      '<label><input type="checkbox" id="ck-m"><span><b>Medição</b><small>Mostram quais partes são mais vistas (Google Analytics).</small></span></label>' +
      '<label><input type="checkbox" id="ck-a"><span><b>Anúncios</b><small>Medem campanhas e mostram anúncios relacionados (Google Ads e Meta).</small></span></label></div>' +
      '<div class="ck__b"><button type="button" data-r>Recusar</button><button type="button" data-s>Aceitar</button>' +
      '<button type="button" class="ck__l" data-e aria-expanded="false" aria-controls="ck-o">Escolher quais</button></div>';
    var q = function (s) { return caixa.querySelector(s); };
    q("a").href = CFG.politica || "#";
    q("#ck-m").checked = c.medicao; q("#ck-a").checked = c.anuncios;
    q("[data-r]").onclick = function () { salvar(false, false); };
    q("[data-s]").onclick = function () { salvar(true, true); };
    q("[data-e]").onclick = function () {
      if (!q("#ck-o").hidden) return salvar(q("#ck-m").checked, q("#ck-a").checked);
      q("#ck-o").hidden = false; this.setAttribute("aria-expanded", "true"); this.textContent = "Salvar minha escolha"; q("#ck-m").focus();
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
