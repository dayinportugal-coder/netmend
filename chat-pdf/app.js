/* Netmend Chat PDF: PDFs as inline parts in the first turn, multi-turn chat with Gemini. */
(function () {
  var $ = NM.$, parts = [], names = [], history = [];
  function uiLang() {
    var l = (document.documentElement.lang || "pt").toLowerCase();
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("de") === 0) return "de";
    if (l.indexOf("en") === 0) return "en";
    return "pt";
  }
  function L(o) { return o[uiLang()] || o.en; }
  NM.init({ tool: "chat-pdf", freeLimit: 10, unit: "questions", freeText: L({
    en: "10 questions a day, one PDF per chat, answers with page numbers.",
    pt: "10 perguntas por dia, um PDF por conversa, respostas com o número da página.",
    es: "10 preguntas al día, un PDF por conversación, respuestas con el número de página.",
    fr: "10 questions par jour, un PDF par conversation, réponses avec le numéro de page.",
    de: "10 Fragen am Tag, ein PDF pro Gespräch, Antworten mit der Seitenzahl."
  }), proText: L({
    en: "The same chat, without the daily limit, still in this browser.",
    pt: "A mesma conversa, sem o limite diário, ainda neste browser.",
    es: "La misma conversación, sin el límite diario, todavía en este navegador.",
    fr: "La même conversation, sans la limite quotidienne, toujours dans ce navigateur.",
    de: "Dasselbe Gespräch, ohne Tageslimit, weiterhin in diesem Browser."
  }) });
  $("pdf").onchange = function () {
    var fs = Array.prototype.slice.call(this.files || []);
    var max = NM.isPro() ? 5 : 1;
    if (fs.length > max) { NM.status("files", L({en:"Using the first file. One PDF per chat on this page.",pt:"A usar o primeiro ficheiro. Um PDF por conversa nesta página.",es:"Se usa el primer fichero. Un PDF por conversación en esta página.",fr:"Le premier fichier est utilisé. Un PDF par conversation sur cette page.",de:"Die erste Datei wird verwendet. Ein PDF pro Gespräch auf dieser Seite."}), "bad"); fs = fs.slice(0, max); }
    var total = fs.reduce(function (a, f) { return a + f.size; }, 0);
    if (total > 19 * 1024 * 1024) { parts = []; return NM.status("files", L({en:"The files add up to more than 19 MB. Use smaller files.",pt:"Os ficheiros passam de 19 MB. Use ficheiros mais pequenos.",es:"Los ficheros superan 19 MB. Use ficheros más pequeños.",fr:"Les fichiers dépassent 19 Mo. Utilisez des fichiers plus petits.",de:"Die Dateien sind zusammen größer als 19 MB. Nutzen Sie kleinere Dateien."}), "bad"); }
    Promise.all(fs.map(NM.fileToPart)).then(function (ps) {
      parts = ps.map(function (p) { p.inlineData.mimeType = "application/pdf"; return p; }); names = fs.map(function (f) { return f.name; });
      history = []; $("chat").innerHTML = ""; $("starters").hidden = !parts.length;
      if (parts.length) NM.status("files", L({en:"Loaded: ",pt:"Carregado: ",es:"Cargado: ",fr:"Chargé : ",de:"Geladen: "}) + names.map(NM.esc).join(", "), "ok");
    });
  };
  function add(text, me) {
    var d = document.createElement("div"); d.className = "nm-msg " + (me ? "me" : "ai"); d.textContent = text; $("chat").appendChild(d); return d;
  }
  function ask(q) {
    q = (q || $("q").value || "").trim();
    if (!q) return;
    if (!parts.length) return NM.status("status", L({en:"Choose a PDF first.",pt:"Escolha primeiro um PDF.",es:"Elija primero un PDF.",fr:"Choisissez d’abord un PDF.",de:"Wählen Sie zuerst ein PDF."}), "bad");
    if (!NM.getKey()) return NM.status("status", NM.friendlyError("NOKEY"), "bad");
    if (!NM.canUse()) return NM.status("status", NM.limitMsg(), "bad");
    add(q, true); $("q").value = ""; $("ask").disabled = true; NM.status("status", L({en:"Reading the document…",pt:"A ler o documento…",es:"Leyendo el documento…",fr:"Lecture du document…",de:"Dokument wird gelesen…"}));
    var first = { role: "user", parts: parts.concat([{ text: "Documents: " + names.join(", ") + ". Answer my questions using only these documents." }]) };
    var ack = { role: "model", parts: [{ text: "Understood. I will answer from the documents and cite page numbers." }] };
    var contents = [first, ack].concat(history, [{ role: "user", parts: [{ text: q }] }]);
    NM.gemini({ contents: contents, temperature: 0.2, system: "You answer questions about the user's PDF documents. Cite page numbers like (p. 4)" + (names.length > 1 ? " and the file name" : "") + ". If the answer is not in the documents, say so plainly. Reply in the language of the question. Plain text, short paragraphs or simple bullets with '-'." })
      .then(function (a) {
        history.push({ role: "user", parts: [{ text: q }] }, { role: "model", parts: [{ text: a }] });
        add(a.trim(), false); NM.consume(); NM.status("status", "", "");
      }).catch(function (e) { NM.status("status", NM.esc(NM.friendlyError(e)), "bad"); })
      .then(function () { $("ask").disabled = false; });
  }
  $("ask").onclick = function () { ask(); };
  $("q").addEventListener("keydown", function (e) { if (e.key === "Enter") ask(); });
  document.querySelectorAll("[data-q]").forEach(function (b) { b.onclick = function () { ask(b.getAttribute("data-q")); }; });
  $("reset").onclick = function () { history = []; $("chat").innerHTML = ""; };
  $("export").onclick = function () {
    if (!history.length) return NM.status("status", L({en:"There is no chat to export yet.",pt:"Ainda não há conversa para exportar.",es:"Aún no hay conversación para exportar.",fr:"Il n’y a pas encore de conversation à exporter.",de:"Es gibt noch kein Gespräch zum Exportieren."}), "bad");
    var o = "# Chat about " + names.join(", ") + "\n\n";
    history.forEach(function (h) { o += (h.role === "user" ? "**Q:** " : "**A:** ") + h.parts[0].text + "\n\n"; });
    NM.download(new Blob([o], { type: "text/markdown" }), "chat-" + NM.slug(names[0]) + ".md");
  };
})();
