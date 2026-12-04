/* Netmend Formula: description -> spreadsheet formula, explain, fix. Runs in the browser with the user's Gemini key. */
(function () {
  var $ = NM.$, tab = "write", HIST = "netmend-formula-history";
  var SMART = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-2.5-flash", "gemini-3.5-flash-lite", "gemini-flash-lite-latest"];
  function uiLang() {
    var l = (document.documentElement.lang || "pt").toLowerCase();
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("de") === 0) return "de";
    if (l.indexOf("en") === 0) return "en";
    return "pt";
  }
  function L(o) { return o[uiLang()] || o.en; }
  NM.init({ tool: "formula", freeLimit: 5, unit: "formulas", freeText: L({
    en: "5 formulas, explanations or fixes a day. The text goes to Google with your key, not to Netmend.",
    pt: "5 fórmulas, explicações ou correções por dia. O texto vai para a Google com a sua chave, não para a Netmend.",
    es: "5 fórmulas, explicaciones o correcciones al día. El texto va a Google con su clave, no a Netmend.",
    fr: "5 formules, explications ou corrections par jour. Le texte va chez Google avec votre clé, pas chez Netmend.",
    de: "5 Formeln, Erklärungen oder Korrekturen am Tag. Der Text geht mit Ihrem Schlüssel zu Google, nicht zu Netmend."
  }), proText: L({
    en: "Same tool, without the daily limit, still in this browser.",
    pt: "A mesma ferramenta, sem o limite diário, ainda neste browser.",
    es: "La misma herramienta, sin el límite diario, todavía en este navegador.",
    fr: "Le même outil, sans la limite quotidienne, toujours dans ce navigateur.",
    de: "Dasselbe Werkzeug, ohne Tageslimit, weiterhin in diesem Browser."
  }), onLicense: paintHist });
  document.querySelectorAll(".nm-tabs button").forEach(function (b) {
    b.onclick = function () {
      tab = b.getAttribute("data-tab");
      document.querySelectorAll(".nm-tabs button").forEach(function (x) { x.classList.toggle("on", x === b); });
      document.querySelectorAll(".nm-pane").forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== tab; });
      $("go").textContent = tab === "write" ? L({en:"Get the formula",pt:"Obter a fórmula",es:"Obtener la fórmula",fr:"Obtenir la formule",de:"Formel holen"}) : tab === "explain" ? L({en:"Explain it",pt:"Explicar",es:"Explicar",fr:"Expliquer",de:"Erklären"}) : L({en:"Fix it",pt:"Corrigir",es:"Corregir",fr:"Corriger",de:"Korrigieren"});
    };
  });
  document.querySelectorAll("[data-ex]").forEach(function (b) { b.onclick = function () { $("ask").value = b.getAttribute("data-ex"); }; });
  function hist() { try { return JSON.parse(localStorage.getItem(HIST) || "[]"); } catch (e) { return []; } }
  function paintHist() {
    var h = hist();
    $("hist-wrap").hidden = !(NM.isPro() && h.length);
    $("hist").innerHTML = h.slice(0, 50).map(function (it, i) {
      return '<div class="card" style="margin-top:8px"><p class="note">' + NM.esc(it.q) + '</p><pre><code>' + NM.esc(it.f) + '</code></pre><button class="btn ghost" type="button" data-h="' + i + '">' + ((document.documentElement.lang || "pt").toLowerCase().indexOf("en") === 0 ? "Copy" : "Copiar") + '</button></div>';
    }).join("");
    document.querySelectorAll("[data-h]").forEach(function (b) { b.onclick = function () { NM.copy(hist()[+b.getAttribute("data-h")].f, b); }; });
  }
  paintHist();
  $("go").onclick = function () {
    if (!NM.getKey()) return NM.status("status", NM.friendlyError("NOKEY"), "bad");
    if (!NM.canUse()) return NM.status("status", NM.limitMsg(), "bad");
    var kind = $("kind").value, fnlang = $("fnlang").value;
    var flang = (document.documentElement.lang || "pt").toLowerCase();
    var enUi = flang.indexOf("en") === 0;
    if (!NM.isPro() && kind !== "formula") return NM.status("status", enUi ? "VBA, Apps Script, regex and SQL are part of Pro. Choose \"Formula\" or unlock Pro below." : "VBA, Apps Script, expressões regulares e SQL fazem parte do Pro. Escolha «Fórmula» ou ative o Pro em baixo.", "bad");
    if (!NM.isPro() && fnlang !== "English") return NM.status("status", enUi ? "Localized function names are part of Pro. Free answers use English names; your separator choice still applies." : "Os nomes de funções noutras línguas fazem parte do Pro. As respostas grátis usam os nomes em inglês; o separador que escolheu mantém-se.", "bad");
    var app = $("appsel").value, sep = $("sep").value, cols = ($("cols").value || "").trim();
    var input, task;
    if (tab === "write") { input = ($("ask").value || "").trim(); task = "Write the " + (kind === "formula" ? "formula" : kind) + " that does this: " + input; }
    else if (tab === "explain") { input = ($("fx-explain").value || "").trim(); task = "Explain this formula clearly, step by step, for a non-expert: " + input; }
    else { input = ($("fx-fix").value || "").trim(); task = "This formula does not work" + (($("fx-err").value || "").trim() ? " (problem: " + $("fx-err").value.trim() + ")" : "") + ". Find the cause and return a corrected version: " + input; }
    if (!input) return NM.status("status", L({en:"Type something first.",pt:"Escreva primeiro alguma coisa.",es:"Escriba primero algo.",fr:"Écrivez d’abord quelque chose.",de:"Schreiben Sie zuerst etwas."}), "bad");
    var kindName = { formula: "spreadsheet formula", vba: "Excel VBA macro", appsscript: "Google Apps Script function", regex: "regular expression", sql: "SQL query" }[kind];
    var sys = "You are a senior spreadsheet expert. Target app: " + app + ". " +
      (kind === "formula" ? "Write formulas that work in that app and version (no XLOOKUP/LET/FILTER for Excel 2016/2019). Use \"" + sep + "\" as the argument separator" + (sep === ";" ? " and a comma as decimal separator in numbers" : "") + ". Use " + fnlang + " function names exactly as the localized app shows them. Start formulas with =." : "Output a " + kindName + ".") +
      " The user may write in any language: answer the explanation in the same language as the user's text. Never invent sheet or column names when the user gave them; when they did not, assume sensible ones and say which." +
      " Return JSON only: {\"formula\":\"the final formula or code\",\"explanation\":[\"short step\",...],\"example\":\"one-line worked example with sample values\",\"alternatives\":[{\"formula\":\"...\",\"when\":\"when to use it\"}],\"cause\":\"for fixes only: the cause in one sentence, else empty\"}";
    var prompt = task + (cols ? "\nColumns / layout: " + cols : "");
    $("go").disabled = true; NM.status("status", L({en:"Thinking…",pt:"A pensar…",es:"Pensando…",fr:"Réflexion…",de:"Denkt nach…"}));
    NM.gemini({ prompt: prompt, system: sys, json: true, temperature: 0.1, models: SMART }).then(function (d) {
      NM.consume();
      var f = String(d.formula || "").trim();
      var h = '<div class="card" style="margin-top:12px">' + (d.cause ? '<p><b>Cause:</b> ' + NM.esc(d.cause) + '</p>' : '') +
        '<label>' + (tab === "explain" ? "Formula" : "Your " + NM.esc(kindName)) + '</label><pre><code id="fx-out">' + NM.esc(f) + '</code></pre>' +
        '<p class="nm-actions"><button class="btn" type="button" id="cp">Copy</button></p>' +
        '<h3>How it works</h3><ol>' + (d.explanation || []).map(function (s) { return "<li>" + NM.esc(s) + "</li>"; }).join("") + "</ol>" +
        (d.example ? '<p class="note"><b>Example:</b> ' + NM.esc(d.example) + "</p>" : "") +
        ((d.alternatives || []).length ? "<h3>Alternatives</h3>" + d.alternatives.map(function (a) { return "<pre><code>" + NM.esc(a.formula) + '</code></pre><p class="note">' + NM.esc(a.when) + "</p>"; }).join("") : "") +
        '<p class="note">Test on a few rows first. Made with Netmend Formula.</p></div>';
      $("out").innerHTML = h; $("out").hidden = false;
      $("cp").onclick = function () { NM.copy(f, this); };
      if (NM.isPro() && f) { var hs = hist(); hs.unshift({ q: input.slice(0, 160), f: f }); localStorage.setItem(HIST, JSON.stringify(hs.slice(0, 50))); paintHist(); }
      NM.status("status", L({en:"Done.",pt:"Feito.",es:"Hecho.",fr:"Terminé.",de:"Fertig."}), "ok");
    }).catch(function (e) { NM.status("status", NM.esc(NM.friendlyError(e)), "bad"); }).then(function () { $("go").disabled = false; });
  };
})();
