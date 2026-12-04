/* Reconciliation UI. Files stay in this browser. */
(function () {
  "use strict";
  var htmlLang = (document.documentElement.lang || "pt").toLowerCase();
  var lang = htmlLang.indexOf("pt") === 0 ? "pt" : htmlLang.indexOf("es") === 0 ? "es" : htmlLang.indexOf("fr") === 0 ? "fr" : htmlLang.indexOf("de") === 0 ? "de" : "en";
  var STR = {
    pt: {
      invoices: "Faturas (CSV, XLS ou XLSX do e-fatura ou folha semelhante)",
      lines: "Extrato (CSV, XLS ou XLSX com data, descrição e montante)",
      window: "Dias entre a fatura e o movimento",
      windowHelp: "Um movimento conta se cair entre 3 dias antes da fatura e este número de dias depois.",
      sample: "Experimentar com o exemplo",
      run: "Reconciliar",
      export: "Descarregar Excel",
      reading: "A ler os ficheiros…",
      needBoth: "Escolha o ficheiro das faturas e o ficheiro do extrato.",
      swapped: "Esse ficheiro parece ser o outro tipo. Confirme qual é as faturas e qual é o extrato.",
      empty: "Não encontrámos linhas com montante. Veja se a primeira linha tem os nomes das colunas.",
      fail: "Não foi possível ler esse ficheiro.",
      matched: "Correspondências",
      openInv: "Faturas sem movimento",
      openLine: "Movimentos sem fatura",
      strong: "Forte",
      medium: "Provável",
      likely: "Por valor e data",
      oneM: "correspondência", manyM: "correspondências",
      oneI: "fatura por pagar", manyI: "faturas por pagar",
      oneL: "movimento por justificar", manyL: "movimentos por justificar",
      oneA: "ambíguo", manyA: "ambíguos",
      summary: "{m} correspondências · {i} faturas por pagar · {l} movimentos por justificar",
      colDate: "Data",
      colName: "Emitente",
      colDoc: "Documento",
      colNif: "NIF",
      colAmount: "Montante",
      colDesc: "Descrição",
      colKind: "Como bateu",
      colDays: "Dias",
      whyNif: "NIF",
      whyRef: "referência",
      whyName: "nome",
      whyDate: "data",
      ambiguous: "Ambíguo",
      pick: "Usar este par",
      duplicates: "Faturas repetidas",
      dupNote: "A mesma fatura aparece mais do que uma vez. Escolha o par certo em baixo.",
      unreadable: "Não foi possível ler movimentos neste ficheiro. Use CSV, XLS ou XLSX com data e montante.",
      sheetM: "Correspondências",
      sheetI: "Faturas sem movimento",
      sheetL: "Movimentos sem fatura",
      sheetS: "Resumo",
      fileName: "reconciliacao-netmend.xlsx",
      none: "Nenhuma linha.",
      sampleNote: "O exemplo é fictício: os nomes dizem EXEMPLO e os NIF não são de empresas reais.",
      privacy: "Nada é enviado. Pode desligar a internet depois de a página carregar."
    },
    en: {
      invoices: "Invoices (CSV, XLS or XLSX from e-fatura or a similar sheet)",
      lines: "Statement (CSV, XLS or XLSX with date, description and amount)",
      window: "Days between the invoice and the bank line",
      windowHelp: "A line counts if it falls between 3 days before the invoice and this many days after.",
      sample: "Try the example",
      run: "Reconcile",
      export: "Download Excel",
      reading: "Reading the files…",
      needBoth: "Choose the invoice file and the statement file.",
      swapped: "That file looks like the other kind. Check which one is the invoices and which is the statement.",
      empty: "No rows with an amount. Check that the first row has the column names.",
      fail: "That file could not be read.",
      matched: "Matches",
      openInv: "Invoices with no bank line",
      openLine: "Bank lines with no invoice",
      strong: "Strong",
      medium: "Likely",
      likely: "Amount and date",
      oneM: "match", manyM: "matches",
      oneI: "invoice still open", manyI: "invoices still open",
      oneL: "bank line still open", manyL: "bank lines still open",
      oneA: "ambiguous", manyA: "ambiguous",
      summary: "{m} matches · {i} invoices still open · {l} bank lines still open",
      colDate: "Date",
      colName: "Issuer",
      colDoc: "Document",
      colNif: "NIF",
      colAmount: "Amount",
      colDesc: "Description",
      colKind: "Why it matched",
      colDays: "Days",
      whyNif: "NIF",
      whyRef: "reference",
      whyName: "name",
      whyDate: "date",
      ambiguous: "Ambiguous",
      pick: "Use this pair",
      duplicates: "Duplicate invoices",
      dupNote: "The same invoice appears more than once. Pick the right pair below.",
      unreadable: "No movements could be read in this file. Use a CSV, XLS or XLSX with a date and an amount.",
      sheetM: "Matches",
      sheetI: "Invoices open",
      sheetL: "Bank lines open",
      sheetS: "Summary",
      fileName: "reconciliation-netmend.xlsx",
      none: "No rows.",
      sampleNote: "The example is fictional: the names say EXAMPLE and the tax numbers are not real companies.",
      privacy: "Nothing is uploaded. You can disconnect after the page has loaded."
    },
    es: {
      invoices: "Facturas (CSV, XLS o XLSX del e-fatura o una hoja parecida)",
      lines: "Extracto (CSV, XLS o XLSX con fecha, descripción e importe)",
      window: "Días entre la factura y el movimiento",
      windowHelp: "Un movimiento cuenta si cae entre 3 días antes de la factura y este número de días después.",
      sample: "Probar con el ejemplo",
      run: "Conciliar",
      export: "Descargar Excel",
      reading: "Leyendo los ficheros…",
      needBoth: "Elija el fichero de facturas y el fichero del extracto.",
      swapped: "Ese fichero parece del otro tipo. Compruebe cuál son las facturas y cuál es el extracto.",
      empty: "No hay filas con importe. Mire si la primera fila tiene los nombres de las columnas.",
      fail: "No se pudo leer ese fichero.",
      matched: "Coincidencias",
      openInv: "Facturas sin movimiento",
      openLine: "Movimientos sin factura",
      strong: "Fuerte",
      medium: "Probable",
      likely: "Por importe y fecha",
      oneM: "coincidencia", manyM: "coincidencias",
      oneI: "factura pendiente", manyI: "facturas pendientes",
      oneL: "movimiento pendiente", manyL: "movimientos pendientes",
      oneA: "ambiguo", manyA: "ambiguos",
      summary: "{m} coincidencias · {i} facturas pendientes · {l} movimientos pendientes",
      colDate: "Fecha",
      colName: "Emisor",
      colDoc: "Documento",
      colNif: "NIF",
      colAmount: "Importe",
      colDesc: "Descripción",
      colKind: "Por qué coincide",
      colDays: "Días",
      whyNif: "NIF",
      whyRef: "referencia",
      whyName: "nombre",
      whyDate: "fecha",
      ambiguous: "Ambiguo",
      pick: "Usar este par",
      duplicates: "Facturas repetidas",
      dupNote: "La misma factura aparece más de una vez. Elija el par correcto abajo.",
      unreadable: "No se pudieron leer movimientos en este fichero. Use CSV, XLS o XLSX con fecha e importe.",
      sheetM: "Coincidencias",
      sheetI: "Facturas pendientes",
      sheetL: "Movimientos pendientes",
      sheetS: "Resumen",
      fileName: "conciliacion-netmend.xlsx",
      none: "Ninguna fila.",
      sampleNote: "El ejemplo es ficticio: los nombres dicen EJEMPLO y los NIF no son de empresas reales.",
      privacy: "No se envía nada. Puede desconectar internet después de cargar la página."
    },
    fr: {
      invoices: "Factures (CSV, XLS ou XLSX e-fatura ou une feuille du même genre)",
      lines: "Relevé (CSV, XLS ou XLSX avec date, libellé et montant)",
      window: "Jours entre la facture et le mouvement",
      windowHelp: "Un mouvement compte s'il tombe entre 3 jours avant la facture et ce nombre de jours après.",
      sample: "Essayer l'exemple",
      run: "Rapprocher",
      export: "Télécharger Excel",
      reading: "Lecture des fichiers…",
      needBoth: "Choisissez le fichier des factures et le fichier du relevé.",
      swapped: "Ce fichier ressemble à l'autre type. Vérifiez lequel contient les factures et lequel le relevé.",
      empty: "Aucune ligne avec un montant. Vérifiez que la première ligne porte les noms des colonnes.",
      fail: "Impossible de lire ce fichier.",
      matched: "Correspondances",
      openInv: "Factures sans mouvement",
      openLine: "Mouvements sans facture",
      strong: "Fort",
      medium: "Probable",
      likely: "Par montant et date",
      oneM: "correspondance", manyM: "correspondances",
      oneI: "facture ouverte", manyI: "factures ouvertes",
      oneL: "mouvement ouvert", manyL: "mouvements ouverts",
      oneA: "ambigu", manyA: "ambigus",
      summary: "{m} correspondances · {i} factures ouvertes · {l} mouvements ouverts",
      colDate: "Date",
      colName: "Émetteur",
      colDoc: "Document",
      colNif: "NIF",
      colAmount: "Montant",
      colDesc: "Libellé",
      colKind: "Pourquoi ça correspond",
      colDays: "Jours",
      whyNif: "NIF",
      whyRef: "référence",
      whyName: "nom",
      whyDate: "date",
      ambiguous: "Ambigu",
      pick: "Utiliser cette paire",
      duplicates: "Factures en double",
      dupNote: "La même facture apparaît plus d’une fois. Choisissez la bonne paire ci-dessous.",
      unreadable: "Aucun mouvement n’a pu être lu dans ce fichier. Utilisez un CSV, XLS ou XLSX avec une date et un montant.",
      sheetM: "Correspondances",
      sheetI: "Factures ouvertes",
      sheetL: "Mouvements ouverts",
      sheetS: "Résumé",
      fileName: "rapprochement-netmend.xlsx",
      none: "Aucune ligne.",
      sampleNote: "L'exemple est fictif : les noms disent EXEMPLE et les NIF ne sont pas ceux d'entreprises réelles.",
      privacy: "Rien n'est envoyé. Vous pouvez couper internet une fois la page chargée."
    },
    de: {
      invoices: "Rechnungen (CSV, XLS oder XLSX, e-fatura oder ein ähnliches Blatt)",
      lines: "Kontoauszug (CSV, XLS oder XLSX mit Datum, Verwendungszweck und Betrag)",
      window: "Tage zwischen Rechnung und Buchung",
      windowHelp: "Eine Buchung zählt, wenn sie zwischen 3 Tagen vor der Rechnung und dieser Anzahl Tage danach liegt.",
      sample: "Beispiel ausprobieren",
      run: "Abgleichen",
      export: "Excel herunterladen",
      reading: "Dateien werden gelesen…",
      needBoth: "Wählen Sie die Rechnungsdatei und die Kontoauszugsdatei.",
      swapped: "Diese Datei sieht nach dem anderen Typ aus. Prüfen Sie, welche die Rechnungen sind und welche der Auszug.",
      empty: "Keine Zeilen mit Betrag. Prüfen Sie, ob die erste Zeile die Spaltennamen enthält.",
      fail: "Diese Datei konnte nicht gelesen werden.",
      matched: "Treffer",
      openInv: "Rechnungen ohne Buchung",
      openLine: "Buchungen ohne Rechnung",
      strong: "Stark",
      medium: "Wahrscheinlich",
      likely: "Nach Betrag und Datum",
      oneM: "Treffer", manyM: "Treffer",
      oneI: "offene Rechnung", manyI: "offene Rechnungen",
      oneL: "offene Buchung", manyL: "offene Buchungen",
      oneA: "mehrdeutig", manyA: "mehrdeutig",
      summary: "{m} Treffer · {i} offene Rechnungen · {l} offene Buchungen",
      colDate: "Datum",
      colName: "Aussteller",
      colDoc: "Beleg",
      colNif: "NIF",
      colAmount: "Betrag",
      colDesc: "Verwendungszweck",
      colKind: "Warum es passt",
      colDays: "Tage",
      whyNif: "NIF",
      whyRef: "Referenz",
      whyName: "Name",
      whyDate: "Datum",
      ambiguous: "Mehrdeutig",
      pick: "Dieses Paar verwenden",
      duplicates: "Doppelte Rechnungen",
      dupNote: "Dieselbe Rechnung kommt mehr als einmal vor. Wählen Sie unten das richtige Paar.",
      unreadable: "In dieser Datei waren keine Buchungen lesbar. Nutzen Sie CSV, XLS oder XLSX mit Datum und Betrag.",
      sheetM: "Treffer",
      sheetI: "Offene Rechnungen",
      sheetL: "Offene Buchungen",
      sheetS: "Übersicht",
      fileName: "abgleich-netmend.xlsx",
      none: "Keine Zeilen.",
      sampleNote: "Das Beispiel ist erfunden: die Namen sagen BEISPIEL und die NIF gehören keinen echten Firmen.",
      privacy: "Es wird nichts hochgeladen. Nach dem Laden der Seite können Sie offline weiterarbeiten."
    }
  };
  var t = STR[lang] || STR.en;
  var locale = { pt: "pt-PT", en: "en-IE", es: "es-ES", fr: "fr-FR", de: "de-DE" }[lang] || "en-IE";
  var root = document.getElementById("reconcile");
  if (!root || !window.NMReconcile) return;

  var state = { result: null, invRows: null, lineRows: null };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function formatEUR(cents, withSign) {
    var neg = withSign && cents < 0;
    var abs = Math.abs(cents) / 100;
    var bits = abs.toFixed(2).split(".");
    var thou = lang === "fr" ? "\u202f" : (lang === "en" ? "," : ".");
    var dec = lang === "en" ? "." : ",";
    var grouped = bits[0].replace(/\B(?=(\d{3})+(?!\d))/g, thou);
    var num = grouped + dec + bits[1];
    if (lang === "en") return (neg ? "-" : "") + "€" + num;
    return (neg ? "-" : "") + num + "\u00a0€";
  }
  function showDate(iso) {
    if (!iso || iso.length < 10) return iso || "";
    return iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);
  }
  function why(m) {
    var bits = [];
    if (m.nifHit) bits.push(t.whyNif);
    if (m.refHit) bits.push(t.whyRef);
    if (m.nameHit) bits.push(t.whyName);
    if (!bits.length) bits.push(t.whyDate);
    var label = m.kind === "ambiguous" ? t.ambiguous : m.kind === "strong" ? t.strong : m.kind === "medium" ? t.medium : t.likely;
    return label + " · " + bits.join(", ");
  }
  function fill(msg) {
    var p = document.getElementById("rec-status");
    p.textContent = msg || "";
  }
  function table(caption, headers, rows) {
    var wrap = el("div", "scroll");
    var tableEl = document.createElement("table");
    var cap = document.createElement("caption");
    cap.textContent = caption;
    tableEl.appendChild(cap);
    var thead = document.createElement("thead");
    var hr = document.createElement("tr");
    headers.forEach(function (h) {
      var th = document.createElement("th");
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tableEl.appendChild(thead);
    var tb = document.createElement("tbody");
    if (!rows.length) {
      var empty = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = headers.length;
      td.textContent = t.none;
      empty.appendChild(td);
      tb.appendChild(empty);
    }
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      r.forEach(function (c) {
        var td = document.createElement("td");
        td.textContent = c == null ? "" : String(c);
        tr.appendChild(td);
      });
      tb.appendChild(tr);
    });
    tableEl.appendChild(tb);
    wrap.appendChild(tableEl);
    return wrap;
  }

  var tool = el("div", "tool");
  var labI = el("label");
  labI.htmlFor = "rec-inv";
  labI.textContent = t.invoices;
  var fileI = document.createElement("input");
  fileI.id = "rec-inv";
  fileI.type = "file";
  fileI.accept = ".csv,.xls,.xlsx,text/csv,text/plain,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  var labL = el("label");
  labL.htmlFor = "rec-line";
  labL.textContent = t.lines;
  var fileL = document.createElement("input");
  fileL.id = "rec-line";
  fileL.type = "file";
  fileL.accept = ".csv,.xls,.xlsx,text/csv,text/plain,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  var row = el("div", "row");
  var winWrap = el("div");
  var labW = el("label");
  labW.htmlFor = "rec-window";
  labW.textContent = t.window;
  var win = document.createElement("input");
  win.id = "rec-window";
  win.type = "number";
  win.min = "0";
  win.max = "120";
  win.value = "21";
  winWrap.appendChild(labW);
  winWrap.appendChild(win);
  row.appendChild(winWrap);
  var actions = el("div", "actions");
  var sampleBtn = el("button", "btn ghost", t.sample);
  sampleBtn.type = "button";
  sampleBtn.id = "rec-sample";
  var runBtn = el("button", "btn", t.run);
  runBtn.type = "button";
  runBtn.id = "rec-run";
  var exportBtn = el("button", "btn sec", t.export);
  exportBtn.type = "button";
  exportBtn.id = "rec-export";
  exportBtn.disabled = true;
  actions.appendChild(sampleBtn);
  actions.appendChild(runBtn);
  actions.appendChild(exportBtn);
  var status = el("p", "note");
  status.id = "rec-status";
  var note = el("p", "note", t.windowHelp + " " + t.sampleNote);
  var privacy = el("p", "note", t.privacy);
  var out = el("div");
  out.id = "rec-out";
  tool.appendChild(labI);
  tool.appendChild(fileI);
  tool.appendChild(labL);
  tool.appendChild(fileL);
  tool.appendChild(row);
  tool.appendChild(note);
  tool.appendChild(actions);
  tool.appendChild(status);
  tool.appendChild(privacy);
  tool.appendChild(out);
  root.appendChild(tool);

  function readFile(file) {
    var name = (file.name || "").toLowerCase();
    var spreadsheet = /\.xlsx?$/.test(name) || /spreadsheet|ms-excel|sheet/.test(file.type || "");
    if (spreadsheet) {
      return file.arrayBuffer().then(function (buf) {
        if (typeof XLSX === "undefined") throw new Error("xlsx");
        var wb = XLSX.read(buf, { type: "array" });
        var sheet = wb.Sheets[wb.SheetNames[0]];
        if (!sheet) throw new Error("empty");
        var rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" });
        return rows.map(function (r) {
          return (r || []).map(function (c) { return c == null ? "" : String(c); });
        }).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
      });
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("read")); };
      reader.onload = function () { resolve(NMReconcile.parseCsv(String(reader.result || ""))); };
      reader.readAsText(file);
    });
  }

  function cards(caption, items) {
    var box = el("div", "rec-cards");
    box.appendChild(el("h3", "", caption));
    if (!items.length) box.appendChild(el("p", "note", t.none));
    items.forEach(function (item) { box.appendChild(item); });
    return box;
  }
  function card(lines, button) {
    var c = el("article", "rec-card");
    lines.forEach(function (line) { c.appendChild(el("p", "", line)); });
    if (button) c.appendChild(button);
    return c;
  }

  function paint(result) {
    state.result = result;
    exportBtn.disabled = !result || !result.matched;
    out.innerHTML = "";
    if (!result) return;
    function nphrase(n, one, many) { return n + " " + (n === 1 ? one : many); }
    var summary = nphrase(result.matched.length, t.oneM, t.manyM) + " · " +
      nphrase(result.openInvoices.length, t.oneI, t.manyI) + " · " +
      nphrase(result.openLines.length, t.oneL, t.manyL);
    if (result.ambiguous && result.ambiguous.length) summary += " · " + nphrase(result.ambiguous.length, t.oneA, t.manyA);
    out.appendChild(el("p", "lead", summary));
    if (result.duplicates && result.duplicates.length) {
      out.appendChild(el("p", "note", t.dupNote));
      out.appendChild(table(t.duplicates, [t.colDate, t.colDoc, t.colName, t.colNif, t.colAmount], result.duplicates.reduce(function (acc, group) {
        return acc.concat(group.map(function (inv) {
          return [showDate(inv.date), inv.doc || "", inv.name || "", inv.nif || "", formatEUR(inv.abs, false)];
        }));
      }, [])));
    }
    if (result.ambiguous && result.ambiguous.length) {
      var ambCards = [];
      result.ambiguous.forEach(function (m) {
        var btn = el("button", "btn", t.pick);
        btn.type = "button";
        btn.addEventListener("click", function () { confirmPair(m); });
        ambCards.push(card([
          why(m),
          (m.invoice.doc || "") + " · " + formatEUR(m.invoice.abs, false),
          showDate(m.line.date) + " · " + (m.line.description || "")
        ], btn));
      });
      out.appendChild(cards(t.ambiguous, ambCards));
      out.appendChild(table(t.ambiguous, [t.colKind, t.colDays, t.colDate, t.colDoc, t.colAmount, t.colDesc], result.ambiguous.map(function (m) {
        return [why(m), m.days == null ? "" : String(m.days), showDate(m.line.date), m.invoice.doc || "", formatEUR(m.invoice.abs, false), m.line.description];
      })));
    }
    out.appendChild(table(t.matched, [t.colKind, t.colDays, t.colDate, t.colDoc, t.colNif, t.colAmount, t.colDesc], result.matched.map(function (m) {
      return [why(m), m.days == null ? "" : String(m.days), showDate(m.line.date), m.invoice.doc || "", m.invoice.nif || "", formatEUR(m.invoice.abs, false), m.line.description];
    })));
    out.appendChild(cards(t.matched, result.matched.map(function (m) {
      return card([why(m), (m.invoice.doc || "") + " · " + formatEUR(m.invoice.abs, false), showDate(m.line.date) + " · " + (m.line.description || "")]);
    })));
    out.appendChild(table(t.openInv, [t.colDate, t.colDoc, t.colName, t.colNif, t.colAmount], result.openInvoices.map(function (inv) {
      return [showDate(inv.date), inv.doc || "", inv.name || "", inv.nif || "", formatEUR(inv.abs, false)];
    })));
    out.appendChild(cards(t.openInv, result.openInvoices.map(function (inv) {
      return card([showDate(inv.date) + " · " + (inv.doc || ""), inv.name || "", formatEUR(inv.abs, false)]);
    })));
    out.appendChild(table(t.openLine, [t.colDate, t.colDesc, t.colAmount], result.openLines.map(function (line) {
      return [showDate(line.date), line.description || "", formatEUR(line.cents, true)];
    })));
    out.appendChild(cards(t.openLine, result.openLines.map(function (line) {
      return card([showDate(line.date), line.description || "", formatEUR(line.cents, true)]);
    })));
  }

  function confirmPair(pair) {
    var result = state.result;
    if (!result) return;
    result.matched.push({
      invoice: pair.invoice,
      line: pair.line,
      kind: (pair.nifHit || pair.refHit) ? "strong" : (pair.nameHit ? "medium" : "likely"),
      days: pair.days,
      nifHit: pair.nifHit,
      refHit: pair.refHit,
      nameHit: pair.nameHit,
      score: pair.score
    });
    result.ambiguous = result.ambiguous.filter(function (m) {
      return m.invoice.id !== pair.invoice.id && m.line.id !== pair.line.id;
    });
    paint(result);
  }

  function go(invRows, lineRows) {
    var invKind = NMReconcile.detectKind(invRows);
    var lineKind = NMReconcile.detectKind(lineRows);
    if (invKind === "lines" && lineKind === "invoices") {
      fill(t.swapped);
      paint(null);
      return;
    }
    var result = NMReconcile.reconcile(invRows, lineRows, { windowDays: Number(win.value) });
    if (!result.invoices.length || !result.lines.length) {
      fill(t.unreadable);
      paint(null);
      return;
    }
    fill("");
    paint(result);
  }

  fileI.addEventListener("change", function () {
    var f = fileI.files && fileI.files[0];
    if (!f) return;
    readFile(f).then(function (rows) { state.invRows = rows; fill(""); }).catch(function () { state.invRows = null; fill(t.fail); });
  });
  fileL.addEventListener("change", function () {
    var f = fileL.files && fileL.files[0];
    if (!f) return;
    readFile(f).then(function (rows) { state.lineRows = rows; fill(""); }).catch(function () { state.lineRows = null; fill(t.unreadable); });
  });
  runBtn.addEventListener("click", function () {
    if (!state.invRows || !state.lineRows) { fill(t.needBoth); return; }
    try { go(state.invRows, state.lineRows); }
    catch (err) { fill(t.unreadable); }
  });
  sampleBtn.addEventListener("click", function () {
    fill(t.reading);
    Promise.all([
      fetch("/reconciliar/sample/faturas-exemplo.csv").then(function (r) { return r.text(); }),
      fetch("/reconciliar/sample/extrato-exemplo.csv").then(function (r) { return r.text(); })
    ]).then(function (pair) {
      state.invRows = NMReconcile.parseCsv(pair[0]);
      state.lineRows = NMReconcile.parseCsv(pair[1]);
      go(state.invRows, state.lineRows);
    }).catch(function () { fill(t.fail); });
  });
  exportBtn.addEventListener("click", function () {
    var result = state.result;
    if (!result || typeof XLSX === "undefined") { fill(t.fail); return; }
    var wb = XLSX.utils.book_new();
    function add(name, aoa) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), name.slice(0, 31));
    }
    add(t.sheetS, [
      [t.matched, result.matched.length],
      [t.openInv, result.openInvoices.length],
      [t.openLine, result.openLines.length]
    ]);
    add(t.sheetM, [[t.colKind, t.colDays, t.colDate, t.colDoc, t.colNif, t.colAmount, t.colDesc]].concat(result.matched.map(function (m) {
      return [why(m), m.days == null ? "" : m.days, showDate(m.line.date), m.invoice.doc || "", m.invoice.nif || "", m.invoice.abs / 100, m.line.description];
    })));
    add(t.sheetI, [[t.colDate, t.colDoc, t.colName, t.colNif, t.colAmount]].concat(result.openInvoices.map(function (inv) {
      return [showDate(inv.date), inv.doc || "", inv.name || "", inv.nif || "", inv.abs / 100];
    })));
    add(t.sheetL, [[t.colDate, t.colDesc, t.colAmount]].concat(result.openLines.map(function (line) {
      return [line.date || "", line.description || "", line.cents / 100];
    })));
    XLSX.writeFile(wb, t.fileName);
  });
})();
