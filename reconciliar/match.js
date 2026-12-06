/* Invoice (e-fatura CSV) ↔ bank-statement line reconciliation.
   Pure functions. No network, no DOM. Browser global: NMReconcile. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.NMReconcile = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function pad2(n) {
    n = String(n);
    return n.length < 2 ? "0" + n : n;
  }

  function norm(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function parseAmount(raw) {
    if (raw == null) return null;
    var original = String(raw).replace(/\u00a0/g, " ").replace(/\u202f/g, " ").trim();
    if (!original || original === "-" || original === "—") return null;
    var neg = /^\(.*\)$/.test(original) || /^-/.test(original) || /\bcr[eé]dito\b/i.test(original) === false && /\bDR\b/.test(original);
    if (/^\(.*\)$/.test(original) || /^-|^\u2212/.test(original)) neg = true;
    var s = original.replace(/[€$£]/g, "").replace(/\b(EUR|USD|GBP)\b/ig, "").replace(/[()]/g, "").replace(/\s/g, "");
    s = s.replace(/^\u2212/, "").replace(/^-/, "");
    if (!s || !/[0-9]/.test(s)) return null;
    var hasComma = s.indexOf(",") >= 0;
    var hasDot = s.indexOf(".") >= 0;
    if (hasComma && hasDot) {
      if (s.lastIndexOf(",") > s.lastIndexOf(".")) s = s.replace(/\./g, "").replace(",", ".");
      else s = s.replace(/,/g, "");
    } else if (hasComma) {
      if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, "");
      else s = s.replace(/\./g, "").replace(",", ".");
    } else if (hasDot) {
      if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    }
    var n = Number(s);
    if (!isFinite(n)) return null;
    var cents = Math.round(n * 100);
    if (neg) cents = -Math.abs(cents);
    return cents;
  }

  function parseDate(raw) {
    if (raw == null) return null;
    var s = String(raw).trim();
    var iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return iso[1] + "-" + iso[2] + "-" + iso[3];
    var dmy = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);
    if (!dmy) return null;
    var year = dmy[3].length === 2 ? "20" + dmy[3] : dmy[3];
    var day = Number(dmy[1]);
    var month = Number(dmy[2]);
    if (month > 12 && day <= 12) {
      var swap = day;
      day = month;
      month = swap;
    }
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return year + "-" + pad2(month) + "-" + pad2(day);
  }

  function daysBetween(fromIso, toIso) {
    if (!fromIso || !toIso) return null;
    var a = Date.UTC(+fromIso.slice(0, 4), +fromIso.slice(5, 7) - 1, +fromIso.slice(8, 10));
    var b = Date.UTC(+toIso.slice(0, 4), +toIso.slice(5, 7) - 1, +toIso.slice(8, 10));
    return Math.round((b - a) / 86400000);
  }

  function sniffDelim(text) {
    var lines = String(text || "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    var best = ";", bestScore = -1, i, line, score;
    for (i = 0; i < Math.min(lines.length, 8); i++) {
      line = lines[i];
      score = (line.match(/;/g) || []).length * 3 + (line.match(/\t/g) || []).length * 3 + (line.match(/,/g) || []).length;
      if ((line.match(/;/g) || []).length >= (line.match(/,/g) || []).length && (line.match(/;/g) || []).length > 0) {
        return ";";
      }
      if ((line.match(/\t/g) || []).length > (line.match(/;/g) || []).length && (line.match(/\t/g) || []).length > (line.match(/,/g) || []).length) {
        return "\t";
      }
      if (score > bestScore) {
        bestScore = score;
        best = (line.match(/,/g) || []).length > (line.match(/;/g) || []).length ? "," : ";";
      }
    }
    return best;
  }

  function parseCsv(text) {
    var src = String(text || "").replace(/^\uFEFF/, "");
    var delim = sniffDelim(src);
    var rows = [];
    var row = [];
    var cell = "";
    var inQuotes = false;
    var i, ch, next;
    for (i = 0; i < src.length; i++) {
      ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          next = src[i + 1];
          if (next === '"') { cell += '"'; i++; }
          else inQuotes = false;
        } else cell += ch;
      } else if (ch === '"') inQuotes = true;
      else if (ch === delim) { row.push(cell); cell = ""; }
      else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else if (ch !== "\r") cell += ch;
    }
    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.map(function (r) { return r.map(function (c) { return String(c || "").trim(); }); })
      .filter(function (r) { return r.some(function (c) { return c; }); });
  }

  function headerIndex(headers) {
    var map = {};
    headers.forEach(function (h, i) {
      var k = norm(h).replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
      map[k] = i;
    });
    function find(cands) {
      var keys = Object.keys(map);
      var c, k, j;
      for (c = 0; c < cands.length; c++) {
        if (map[cands[c]] != null) return map[cands[c]];
      }
      for (c = 0; c < cands.length; c++) {
        for (j = 0; j < keys.length; j++) {
          k = keys[j];
          if (k.indexOf(cands[c]) >= 0) return map[k];
        }
      }
      return -1;
    }
    return {
      date: find(["data de emissao", "data emissao", "data", "date", "fecha", "datum", "booking date", "value date"]),
      total: find(["total", "montante", "importe", "amount", "valor", "betrag", "montant"]),
      debit: find(["debito", "debit", "saida", "salida", "soll", "money out"]),
      credit: find(["credito", "credit", "entrada", "abono", "haben", "money in"]),
      desc: find(["descricao", "description", "descritivo", "movimento", "concepto", "verwendungszweck", "libelle", "libellé", "details", "narrative"]),
      name: find(["emitente", "fornecedor", "issuer", "nombre", "name", "beneficiario"]),
      doc: find(["n documento", "no documento", "numero documento", "nº documento", "documento", "document", "numero", "factura", "fatura", "invoice"]),
      atcud: find(["atcud"]),
      type: find(["tipo de documento", "tipo", "type", "tipo documento"]),
      nif: find(["nif emitente", "nif", "vat", "contribuinte"])
    };
  }

  function looksLikeHeader(cells) {
    var joined = norm(cells.join(" "));
    var hits = 0;
    ["data", "date", "fecha", "datum", "total", "montante", "amount", "importe", "descricao", "description", "emitente", "nif", "documento", "debito", "debit"].forEach(function (w) {
      if (joined.indexOf(w) >= 0) hits++;
    });
    return hits >= 2;
  }

  function splitTable(rows) {
    var i, headerAt = -1;
    for (i = 0; i < Math.min(rows.length, 15); i++) {
      if (looksLikeHeader(rows[i])) { headerAt = i; break; }
    }
    if (headerAt < 0) headerAt = 0;
    return { headers: rows[headerAt], data: rows.slice(headerAt + 1), index: headerIndex(rows[headerAt]) };
  }

  function cell(row, i) {
    if (i < 0 || i >= row.length) return "";
    return row[i] || "";
  }

  function nifsIn(s) {
    var found = String(s || "").match(/\d{9}/g) || [];
    var out = [];
    found.forEach(function (n) {
      if (n !== "000000000" && out.indexOf(n) < 0) out.push(n);
    });
    return out;
  }

  function refsFrom(doc, atcud) {
    var refs = [];
    [doc, atcud].forEach(function (raw) {
      var s = String(raw || "").trim();
      if (s.length >= 4) refs.push(s);
      var parts = s.split(/[^0-9A-Za-z]+/).filter(function (p) { return p.length >= 3; });
      parts.forEach(function (p) {
        if (refs.indexOf(p) < 0 && p.length >= 3 && !/^\d{1,2}$/.test(p)) refs.push(p);
      });
    });
    return refs.filter(function (r) { return norm(r).length >= 4 || /[a-z]/i.test(r) && norm(r).length >= 3; });
  }

  function isCreditNote(type, doc) {
    var t = norm(type + " " + doc);
    return t.indexOf("nota de credito") >= 0 || t.indexOf("credit note") >= 0 || t.indexOf("abono") >= 0 || /(^| )nc( |\/|-)/.test(t);
  }

  function invoicesFromRows(rows) {
    var table = splitTable(rows);
    var idx = table.index;
    return table.data.map(function (row, n) {
      var totalRaw = cell(row, idx.total);
      var cents = parseAmount(totalRaw);
      if (cents == null && idx.debit >= 0) {
        var d = parseAmount(cell(row, idx.debit));
        var c = parseAmount(cell(row, idx.credit));
        if (d != null || c != null) cents = (c || 0) - Math.abs(d || 0);
      }
      if (cents == null) return null;
      var name = cell(row, idx.name);
      var doc = cell(row, idx.doc);
      var atcud = cell(row, idx.atcud);
      var type = cell(row, idx.type);
      var nifCell = cell(row, idx.nif);
      var nifList = nifsIn(nifCell + " " + name);
      var credit = isCreditNote(type, doc);
      var dir;
      if (credit) dir = cents < 0 ? "out" : "in";
      else dir = cents < 0 ? "in" : "out";
      return {
        id: "inv-" + (n + 1),
        row: n + 1,
        date: parseDate(cell(row, idx.date)),
        name: name,
        doc: doc,
        atcud: atcud,
        type: type,
        nif: nifList[0] || "",
        refs: refsFrom(doc, atcud),
        cents: cents,
        abs: Math.abs(cents),
        dir: dir,
        credit: credit,
        raw: row.join(" | ")
      };
    }).filter(Boolean);
  }

  function linesFromRows(rows) {
    var table = splitTable(rows);
    var idx = table.index;
    return table.data.map(function (row, n) {
      var cents = null;
      if (idx.debit >= 0 || idx.credit >= 0) {
        var d = idx.debit >= 0 ? parseAmount(cell(row, idx.debit)) : null;
        var c = idx.credit >= 0 ? parseAmount(cell(row, idx.credit)) : null;
        if (d != null || c != null) cents = Math.abs(c || 0) - Math.abs(d || 0);
      }
      if (cents == null && idx.total >= 0) cents = parseAmount(cell(row, idx.total));
      if (cents == null || cents === 0) return null;
      var desc = cell(row, idx.desc) || row.filter(function (_, i) { return i !== idx.date && i !== idx.total && i !== idx.debit && i !== idx.credit; }).join(" ");
      return {
        id: "line-" + (n + 1),
        row: n + 1,
        date: parseDate(cell(row, idx.date)),
        description: desc.trim(),
        cents: cents,
        abs: Math.abs(cents),
        dir: cents < 0 ? "out" : "in",
        nifs: nifsIn(desc),
        raw: row.join(" | ")
      };
    }).filter(Boolean);
  }

  var NAME_STOP = {
    lda: 1, ltda: 1, sa: 1, ldaa: 1, ltd: 1, limitada: 1, unipessoal: 1, exemplo: 1, example: 1,
    gmbh: 1, sl: 1, slu: 1, inc: 1, llc: 1, the: 1, de: 1, da: 1, do: 1, das: 1, dos: 1, and: 1,
    loja: 1, compra: 1, compras: 1, cartao: 1, pagamento: 1, pagamentos: 1, servicos: 1, servico: 1,
    comercio: 1, consultoria: 1, restaurante: 1, portugal: 1, debito: 1, credito: 1, multibanco: 1, mbway: 1
  };

  function nameTokens(name) {
    var cleaned = String(name || "").replace(/^\d{9}\s*[-–]\s*/, "");
    return norm(cleaned).split(/[^a-z0-9]+/).filter(function (w) {
      return w.length >= 4 && !NAME_STOP[w];
    });
  }

  function nameHit(inv, hay) {
    var tokens = nameTokens(inv.name);
    var i, hit = 0, longHit = false;
    for (i = 0; i < tokens.length; i++) {
      if (hay.indexOf(tokens[i]) >= 0) {
        hit++;
        if (tokens[i].length >= 4) longHit = true;
      }
    }
    return longHit && hit >= 1;
  }

  function docKey(inv) {
    var doc = norm(inv.doc || inv.atcud || "");
    if (!doc) return "";
    return (inv.nif || "") + "|" + doc;
  }

  function scorePair(inv, line, windowDays) {
    if (!inv || !line) return null;
    if (inv.abs !== line.abs) return null;
    if (inv.dir !== line.dir) return null;
    var hay = norm(line.description);
    var nifHit = !!(inv.nif && (hay.indexOf(inv.nif) >= 0 || line.nifs.indexOf(inv.nif) >= 0));
    var refHit = false;
    var nameMatched = nameHit(inv, hay);
    var r, token;
    for (r = 0; r < inv.refs.length; r++) {
      token = norm(inv.refs[r]);
      if (token.length >= 4 && hay.indexOf(token) >= 0) { refHit = true; break; }
    }
    var day = daysBetween(inv.date, line.date);
    var inWindow = day != null && day >= -3 && day <= windowDays;
    var signal = nifHit || refHit || nameMatched;
    if (!signal && !inWindow) return null;
    if (!signal && day == null) return null;
    var score = 100;
    if (nifHit) score += 40;
    if (refHit) score += 35;
    if (nameMatched) score += 30;
    if (inWindow) score += 20 - Math.min(15, Math.abs(day));
    else if (signal) {
      if (day != null && (day < -15 || day > 60)) return null;
      score += 4;
    }
    return {
      score: score,
      nifHit: nifHit,
      refHit: refHit,
      nameHit: nameMatched,
      days: day,
      kind: (nifHit || refHit) ? "strong" : (nameMatched ? "medium" : "likely")
    };
  }

  function reconcile(invoiceRows, lineRows, opts) {
    opts = opts || {};
    var windowDays = opts.windowDays == null ? 21 : Number(opts.windowDays);
    if (!isFinite(windowDays) || windowDays < 0) windowDays = 21;
    var invoices = invoicesFromRows(invoiceRows);
    var lines = linesFromRows(lineRows);
    var pairs = [];
    var i, j, s;
    for (i = 0; i < invoices.length; i++) {
      for (j = 0; j < lines.length; j++) {
        s = scorePair(invoices[i], lines[j], windowDays);
        if (s) pairs.push({ i: i, j: j, s: s });
      }
    }
    pairs.sort(function (a, b) {
      if (b.s.score !== a.s.score) return b.s.score - a.s.score;
      var da = a.s.days == null ? 999 : Math.abs(a.s.days);
      var db = b.s.days == null ? 999 : Math.abs(b.s.days);
      return da - db;
    });
    var dupGroups = {};
    invoices.forEach(function (inv) {
      var key = docKey(inv);
      if (!key) return;
      (dupGroups[key] = dupGroups[key] || []).push(inv);
    });
    var duplicateIds = {};
    var duplicates = [];
    Object.keys(dupGroups).forEach(function (key) {
      if (dupGroups[key].length < 2) return;
      dupGroups[key].forEach(function (inv) {
        duplicateIds[inv.id] = true;
        inv.duplicate = true;
      });
      duplicates.push(dupGroups[key].slice());
    });
    var ambiguousIds = {};
    pairs.forEach(function (p) {
      var same = pairs.filter(function (q) {
        return q !== p && q.s.score === p.s.score && (q.i === p.i || q.j === p.j) &&
          Math.abs(q.s.days || 0) === Math.abs(p.s.days || 0);
      });
      if (same.length || duplicateIds[invoices[p.i].id]) ambiguousIds[p.i + ":" + p.j] = true;
    });
    var usedI = {};
    var usedL = {};
    var matched = [];
    var ambiguous = [];
    pairs.forEach(function (p) {
      if (ambiguousIds[p.i + ":" + p.j]) {
        ambiguous.push({
          invoice: invoices[p.i],
          line: lines[p.j],
          kind: "ambiguous",
          days: p.s.days,
          nifHit: p.s.nifHit,
          refHit: p.s.refHit,
          nameHit: p.s.nameHit,
          score: p.s.score
        });
        usedI[p.i] = true;
        usedL[p.j] = true;
        return;
      }
      if (usedI[p.i] || usedL[p.j]) return;
      usedI[p.i] = true;
      usedL[p.j] = true;
      matched.push({
        invoice: invoices[p.i],
        line: lines[p.j],
        kind: p.s.kind,
        days: p.s.days,
        nifHit: p.s.nifHit,
        refHit: p.s.refHit,
        nameHit: p.s.nameHit,
        score: p.s.score
      });
    });
    var openInvoices = invoices.filter(function (_, n) { return !usedI[n]; });
    var openLines = lines.filter(function (_, n) { return !usedL[n]; });
    return {
      windowDays: windowDays,
      invoices: invoices,
      lines: lines,
      matched: matched,
      ambiguous: ambiguous,
      duplicates: duplicates,
      openInvoices: openInvoices,
      openLines: openLines
    };
  }

  function detectKind(rows) {
    var table = splitTable(rows);
    var h = norm(table.headers.join(" "));
    var invoiceHits = 0;
    var bankHits = 0;
    ["emitente", "tipo de documento", "atcud", "nif", "documento", "setor", "sector"].forEach(function (w) {
      if (h.indexOf(w) >= 0) invoiceHits++;
    });
    ["descricao", "description", "debito", "debit", "saldo", "concepto", "verwendungszweck"].forEach(function (w) {
      if (h.indexOf(w) >= 0) bankHits++;
    });
    if (invoiceHits > 0 && invoiceHits >= bankHits) return "invoices";
    if (bankHits > 0) return "lines";
    return "unknown";
  }

  function reconcileCsv(invoiceText, lineText, opts) {
    return reconcile(parseCsv(invoiceText), parseCsv(lineText), opts);
  }

  return {
    parseAmount: parseAmount,
    parseDate: parseDate,
    daysBetween: daysBetween,
    parseCsv: parseCsv,
    invoicesFromRows: invoicesFromRows,
    linesFromRows: linesFromRows,
    detectKind: detectKind,
    reconcile: reconcile,
    reconcileCsv: reconcileCsv
  };
});
