/* node reconciliar/match.test.js */
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var R = require("./match.js");

assert.strictEqual(R.parseAmount("€ 1.234,56"), 123456);
assert.strictEqual(R.parseAmount("86,40"), 8640);
assert.strictEqual(R.parseAmount("-86,40"), -8640);
assert.strictEqual(R.parseAmount("1,234.56"), 123456);
assert.strictEqual(R.parseAmount("(40.00)"), -4000);
assert.strictEqual(R.parseAmount("10,00"), 1000);

assert.strictEqual(R.parseDate("2026-01-10"), "2026-01-10");
assert.strictEqual(R.parseDate("14/03/2025"), "2025-03-14");
assert.strictEqual(R.parseDate("3/1/2026"), "2026-01-03");

var inv = fs.readFileSync(path.join(__dirname, "sample/faturas-exemplo.csv"), "utf8");
var bank = fs.readFileSync(path.join(__dirname, "sample/extrato-exemplo.csv"), "utf8");
var result = R.reconcileCsv(inv, bank, { windowDays: 21 });

assert.strictEqual(result.invoices.length, 7, "seven fictional invoices");
assert.strictEqual(result.lines.length, 8, "eight fictional bank lines");

function byDoc(doc) {
  return result.matched.filter(function (m) { return m.invoice.doc === doc; })[0];
}

var a = byDoc("FT A/100");
assert.ok(a, "FT A/100 matched");
assert.strictEqual(a.kind, "strong");
assert.strictEqual(a.refHit, true);
assert.strictEqual(a.line.date, "2026-01-12");

var b = byDoc("FT B/12");
assert.ok(b && b.nifHit && b.kind === "strong");

var cafe = byDoc("FS 44");
assert.ok(cafe && cafe.kind === "strong");

var nc = result.matched.filter(function (m) { return m.invoice.credit; })[0];
assert.ok(nc, "credit note matched to an incoming line");
assert.strictEqual(nc.line.dir, "in");
assert.strictEqual(nc.invoice.abs, 1000);

var loja = byDoc("FT E/1");
assert.ok(loja && !loja.nameHit, "a generic word such as loja is not a supplier name");
assert.strictEqual(loja.kind, "likely");

var openDocs = result.openInvoices.map(function (x) { return x.doc; }).sort();
assert.deepStrictEqual(openDocs, ["FT C/3", "FT D/9"]);

assert.ok(result.openLines.some(function (l) { return l.description.indexOf("SEM FATURA") >= 0; }));
assert.ok(result.openLines.some(function (l) { return l.description.indexOf("COMISSAO") >= 0; }));
assert.ok(result.openLines.some(function (l) { return l.date === "2026-02-10"; }), "later duplicate payment stays open");

assert.strictEqual(result.matched.length + result.openInvoices.length, result.invoices.length);
assert.strictEqual(result.matched.length + result.openLines.length, result.lines.length);

var tie = R.reconcile([
  ["Data", "Total", "Nº Documento", "Emitente", "Tipo de Documento"],
  ["2026-03-01", "50,00", "FT Z/1", "999999901 - ALPHA", "Fatura"],
  ["2026-03-01", "50,00", "FT Z/2", "999999902 - BETA", "Fatura"]
], [
  ["Data", "Descrição", "Montante"],
  ["2026-03-02", "PAGAMENTO GENERICO", "-50,00"],
  ["2026-03-02", "OUTRO GENERICO", "-50,00"]
], { windowDays: 21 });
assert.strictEqual(tie.matched.length, 0, "equal likely matches are left for a person to decide");
assert.ok(tie.ambiguous.length >= 2, "ties are listed as ambiguous");
assert.strictEqual(tie.openInvoices.length, 0);
assert.strictEqual(tie.openLines.length, 0);

var beta = R.reconcile([
  ["Data", "Total", "Nº Documento", "Emitente", "Tipo de Documento"],
  ["2026-03-04", "99,90", "FR A/7", "508000002 - BETA LDA", "Fatura"],
  ["2026-03-04", "99,90", "FR A/7", "508000002 - BETA LDA", "Fatura"]
], [
  ["Data", "Descrição", "Débito", "Crédito"],
  ["06/03/2026", "COMPRAS C.DEB BETA LDA", "99,90", ""],
  ["07/03/2026", "COMPRAS C.DEB BETA LDA", "99,90", ""]
], { windowDays: 21 });
assert.strictEqual(beta.duplicates.length, 1, "duplicate invoice rows");
assert.strictEqual(beta.duplicates[0].length, 2);
assert.strictEqual(beta.matched.length, 0, "duplicate rows are not auto-matched");
assert.ok(beta.ambiguous.length >= 2, "the person can pick which line");
assert.ok(beta.ambiguous.some(function (m) { return m.nameHit; }), "supplier name in the description counts");

assert.strictEqual(R.detectKind(R.parseCsv(inv)), "invoices");
assert.strictEqual(R.detectKind(R.parseCsv(bank)), "lines");

console.log("reconciliar/match.test.js ok", result.matched.length, "matched");
