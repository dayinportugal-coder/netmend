/* Netmend Statement → Excel. Heuristic parse is 100% local (pdf.js). Optional AI mode uses the user's Gemini key only. */
(function () {
  var $ = NM.$;
  function tr(en, pt, es, fr, de) {
    var l = (document.documentElement.lang || "pt").toLowerCase();
    if (l.indexOf("pt") === 0) return pt;
    if (l.indexOf("es") === 0) return es || en;
    if (l.indexOf("fr") === 0) return fr || en;
    if (l.indexOf("de") === 0) return de || en;
    return en;
  }
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";

  var P = NMStatement;
  var state = { files: [], results: [], busy: false };

  NM.init({
    tool: "statement",
    freeLimit: 1,
    unit: "statements",
    freeText: tr(
      "One statement a day, first page only, CSV or Excel export. Parsing stays in your browser.",
      "Um extrato por dia, só a primeira página, exportação CSV ou Excel. A leitura fica no browser.",
      "Un extracto al día, solo la primera página, CSV o Excel. La lectura se queda en el navegador.",
      "Un relevé par jour, première page seulement, CSV ou Excel. La lecture reste dans le navigateur.",
      "Ein Auszug am Tag, nur die erste Seite, CSV oder Excel. Das Lesen bleibt im Browser."
    ),
    proText: tr(
      "More pages, several files, and optional AI mode for messy layouts.",
      "Mais páginas, vários ficheiros e modo de IA opcional para esquemas difíceis."
    ),
    onLicense: paintLimits
  });

  function paintLimits() {
    var ai = $("ai-mode");
    if (ai) {
      ai.disabled = !NM.isPro();
      if (!NM.isPro()) ai.checked = false;
    }
    var hint = $("ai-hint");
    if (hint) hint.hidden = NM.isPro();
    var file = $("file");
    if (file) file.multiple = NM.isPro();
    NM.paintRemain();
  }
  paintLimits();

  /* Buy links stay on the Gumroad product in assets/nm-products.js (url + product id). */
  (function paintBuyLinks() {
    var p = NM.product();
    document.querySelectorAll("[data-pro-buy]").forEach(function (a) {
      if (p.url) a.href = p.url;
      if (p.productId) a.setAttribute("data-product-id", p.productId);
      if (a.hasAttribute("data-pro-label")) a.textContent = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0 ? "Statement Pro" : "Statement Pro";
    });
  })();

  function setStatus(msg, kind) { NM.status("status", msg ? NM.esc(msg) : "", kind || ""); }

  function rowsToText(rows) {
    return rows.map(function (r) { return r.cells.join(" | "); }).join("\n");
  }

  function aiTransactions(text, fmt) {
    var system = "You extract bank-statement transactions from text taken from a PDF. Reply with JSON only: {\"transactions\":[{\"date\":\"\",\"description\":\"\",\"debit\":null,\"credit\":null,\"amount\":0,\"balance\":null}],\"currency\":\"\"}. Use period decimals. debit and credit are positive numbers or null. amount is signed (negative for money out). Ignore headers, footers, IBANs, page numbers and opening/closing labels unless they sit on a real transaction row. Do not invent rows. Keep the statement's date format. Reply in the same language as the descriptions.";
    return NM.gemini({ json: true, temperature: 0, system: system, prompt: "Number format hint: " + fmt + ".\n\nStatement text:\n" + text.slice(0, 24000) })
      .then(function (data) {
        var list = (data && data.transactions) || data || [];
        if (!Array.isArray(list)) list = [];
        return list.map(function (t) {
          return {
            date: t.date || "",
            description: (t.description || "").replace(/\s+/g, " ").trim(),
            debit: t.debit == null || t.debit === "" ? null : Number(t.debit),
            credit: t.credit == null || t.credit === "" ? null : Number(t.credit),
            amount: t.amount == null || t.amount === "" ? null : Number(t.amount),
            balance: t.balance == null || t.balance === "" ? null : Number(t.balance),
            page: t.page || null
          };
        }).filter(function (t) { return t.date || t.description; });
      });
  }

  async function parseFile(file, opts) {
    var buf = await file.arrayBuffer();
    var extracted = await P.extractRows(pdfjsLib, buf, { maxPages: opts.maxPages });
    var fmt = $("fmt").value;
    var tx = P.toTransactions(extracted.rows, fmt);
    var usedAi = false;
    if (opts.ai) {
      var text = rowsToText(extracted.rows);
      var aiTx = await aiTransactions(text, fmt);
      if (aiTx.length) { tx = aiTx; usedAi = true; }
    }
    tx.forEach(function (t) { t.file = file.name; });
    return {
      file: file.name,
      tx: tx,
      rows: extracted.rows,
      numPages: extracted.numPages,
      readPages: extracted.readPages,
      usedAi: usedAi,
      truncated: extracted.readPages < extracted.numPages
    };
  }

  function allTx() {
    var out = [];
    state.results.forEach(function (r) { out = out.concat(r.tx); });
    return out;
  }

  function render() {
    var tx = allTx();
    var box = $("out");
    var table = $("preview");
    var stats = $("stats");
    if (!state.results.length) { box.hidden = true; return; }
    box.hidden = false;
    var notes = state.results.map(function (r) {
      var s = r.file + ": " + tr(
        r.tx.length + " transactions from " + r.readPages + " of " + r.numPages + " pages",
        r.tx.length + " movimentos em " + r.readPages + " de " + r.numPages + " páginas",
        r.tx.length + " movimientos en " + r.readPages + " de " + r.numPages + " páginas",
        r.tx.length + " opérations sur " + r.readPages + " de " + r.numPages + " pages",
        r.tx.length + " Buchungen auf " + r.readPages + " von " + r.numPages + " Seiten"
      );
      if (r.truncated) s += " (free plan reads the first page only)";
      if (r.usedAi) s += " · AI mode";
      return s;
    });
    stats.textContent = notes.join(" · ") + tr(
      ". In the default mode the file never left this browser.",
      ". No modo normal o ficheiro não saiu deste browser.",
      ". En el modo normal el fichero no salió de este navegador.",
      ". Dans le mode normal le fichier n’a pas quitté ce navigateur.",
      ". Im normalen Modus hat die Datei diesen Browser nicht verlassen."
    );
    var data = P.tableFrom(tx, { withFile: state.results.length > 1, withPage: true, dec: $("sep").value === ";" ? "," : "." });
    table.innerHTML = "";
    data.slice(0, 301).forEach(function (row, i) {
      var tr = document.createElement("tr");
      row.forEach(function (v) {
        var c = document.createElement(i ? "td" : "th");
        c.textContent = v;
        if (i && /^-?\d/.test(String(v)) && /[.,]\d{2}$/.test(String(v))) c.style.textAlign = "right";
        tr.appendChild(c);
      });
      table.appendChild(tr);
    });
    if (tx.length > 300) {
      var extra = document.createElement("p");
      extra.className = "note";
      extra.textContent = tr("Preview shows the first 300 rows. The download includes every row.", "A pré-visualização mostra as primeiras 300 linhas. A transferência inclui todas.");
      stats.appendChild(document.createTextNode(" Preview limited to 300 rows."));
    }
    $("dl-xlsx").disabled = !tx.length;
    $("dl-csv").disabled = !tx.length;
  }

  function exportTable(kind) {
    var tx = allTx();
    if (!tx.length) return;
    var sep = $("sep").value;
    var dec = sep === ";" ? "," : ".";
    var multi = state.results.length > 1;
    var table = P.tableFrom(tx, { withFile: multi, withPage: true, dec: dec });
    var base = "statement-netmend";
    if (!multi && state.results[0]) base = "statement-" + NM.slug(state.results[0].file.replace(/\.pdf$/i, ""));
    if (kind === "csv") {
      NM.download(new Blob([P.toCsv(table, sep)], { type: "text/csv;charset=utf-8" }), base + ".csv");
      return;
    }
    if (typeof XLSX === "undefined") { setStatus(tr("Excel library did not load. Try CSV, or reload the page.", "A biblioteca de Excel não carregou. Tente CSV ou recarregue a página."), "bad"); return; }
    var wb = XLSX.utils.book_new();
    if (multi) {
      state.results.forEach(function (r) {
        var sheet = P.tableFrom(r.tx, { withPage: true, dec: "." });
        var ws = XLSX.utils.aoa_to_sheet(sheet);
        var name = (r.file || "statement").replace(/\.pdf$/i, "").slice(0, 28) || "statement";
        XLSX.utils.book_append_sheet(wb, ws, name);
      });
    }
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(table), "Combined");
    XLSX.writeFile(wb, base + ".xlsx");
  }

  async function handleFiles(list) {
    var files = Array.prototype.slice.call(list || []).filter(function (f) { return f && /\.pdf$/i.test(f.name) || (f && f.type === "application/pdf"); });
    if (!files.length) { setStatus(tr("Choose a PDF bank statement.", "Escolha um extrato bancário em PDF."), "bad"); return; }
    if (!NM.isPro() && files.length > 1) {
      files = files.slice(0, 1);
      setStatus(tr("Free plan converts one statement at a time, first page only. Extra files were ignored. Unlock Pro for batch files.", "O plano grátis converte um extrato de cada vez, só a primeira página. Os outros ficheiros foram ignorados. O Pro trata vários ficheiros."), "bad");
    } else {
      setStatus("");
    }
    if (!NM.canUse()) { setStatus(NM.limitMsg(), "bad"); return; }
    var ai = $("ai-mode").checked;
    if (ai && !NM.isPro()) { setStatus(tr("AI mode is part of Pro.", "O modo IA faz parte do Pro."), "bad"); return; }
    if (ai && !NM.getKey()) { setStatus(NM.friendlyError("NOKEY"), "bad"); return; }
    state.busy = true;
    $("run").disabled = true;
    state.results = [];
    try {
      for (var i = 0; i < files.length; i++) {
        setStatus(tr("Reading " + files[i].name + " in your browser…", "A ler " + files[i].name + " neste browser…"));
        var rec = await parseFile(files[i], { maxPages: NM.isPro() ? 0 : 1, ai: ai });
        if (!rec.rows.length) {
          setStatus(tr("No text found in " + files[i].name + ". This PDF is probably a scan. Pro AI mode can try messy layouts if the pages have some text; photographed statements may still fail.", "Não há texto em " + files[i].name + ". Este PDF é provavelmente uma digitalização. O modo IA do Pro tenta esquemas difíceis se as páginas tiverem algum texto; extratos fotografados podem falhar."), "bad");
        }
        state.results.push(rec);
      }
      var total = allTx().length;
      if (!total && state.results.some(function (r) { return r.rows.length; })) {
        setStatus(tr("Text was found, but no transactions were detected. Try another number format, or unlock Pro and tick AI mode for messy layouts.", "Há texto, mas não foram detetados movimentos. Tente outro formato de números, ou use o Pro e o modo IA para esquemas difíceis."), "bad");
      } else if (total) {
        NM.consume();
        var trunc = state.results.some(function (r) { return r.truncated; });
        setStatus(total + " transaction" + (total === 1 ? "" : "s") + " ready." + (trunc ? " Free plan stopped after page 1. Pro reads the full statement." : ""), trunc ? "bad" : "ok");
      }
      render();
    } catch (err) {
      var pdfErr = ((err && err.message) || err);
      setStatus(tr(
        "Could not read this PDF (" + pdfErr + "). If it is password-protected, open it and print to PDF first.",
        "Não foi possível ler este PDF (" + pdfErr + "). Se tiver palavra-passe, abra-o e imprima para PDF primeiro.",
        "No se pudo leer este PDF (" + pdfErr + "). Si tiene contraseña, ábralo e imprímalo a PDF primero.",
        "Impossible de lire ce PDF (" + pdfErr + "). S’il a un mot de passe, ouvrez-le et imprimez-le en PDF d’abord.",
        "Diese PDF konnte nicht gelesen werden (" + pdfErr + "). Wenn sie passwortgeschützt ist, öffnen Sie sie und drucken Sie sie zuerst als PDF."
      ), "bad");
    } finally {
      state.busy = false;
      $("run").disabled = false;
      paintLimits();
    }
  }

  $("file").addEventListener("change", function (e) { handleFiles(e.target.files); });
  $("run").addEventListener("click", function () { handleFiles($("file").files); });
  $("dl-csv").addEventListener("click", function () { exportTable("csv"); });
  $("dl-xlsx").addEventListener("click", function () { exportTable("xlsx"); });
  ["fmt", "sep"].forEach(function (id) {
    $(id).addEventListener("change", function () {
      if (!state.results.length) return;
      var fmt = $("fmt").value;
      state.results.forEach(function (r) {
        if (!r.usedAi) {
          r.tx = P.toTransactions(r.rows, fmt);
          r.tx.forEach(function (t) { t.file = r.file; });
        }
      });
      render();
    });
  });
  $("ai-mode").addEventListener("change", function () {
    if (this.checked && !NM.isPro()) { this.checked = false; setStatus(tr("AI mode is part of Pro.", "O modo IA faz parte do Pro."), "bad"); }
  });

  document.querySelectorAll("[data-demo]").forEach(function (btn) {
    btn.addEventListener("click", async function () {
      var src = btn.getAttribute("data-demo");
      setStatus(tr("Loading the sample statement…", "A carregar o extrato de exemplo…"));
      try {
        var res = await fetch(src);
        var blob = await res.blob();
        var file = new File([blob], src.split("/").pop(), { type: "application/pdf" });
        handleFiles([file]);
      } catch (e) { setStatus(tr("Could not load the sample PDF.", "Não foi possível carregar o PDF de exemplo."), "bad"); }
    });
  });

  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("on"); });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("on"); });
  });
  drop.addEventListener("drop", function (e) { handleFiles(e.dataTransfer.files); });
})();
