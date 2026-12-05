/* One-shot writer for es/fr/de pages, hreflang, sitemap rows and entry redirects.
   Run from the repo root: node scripts/build-lang-pages.js */
var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");

function write(rel, body) {
  var file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
}

var FOOT = {
  pt: "© 2026 Netmend · Feito por Pedro Carvalho em Portugal · Sem trackers nem publicidade. Só um cookie técnico para lembrar a língua.",
  en: "© 2026 Netmend · Made by Pedro Carvalho in Portugal · No trackers and no ads. Only a technical cookie to remember the language.",
  es: "© 2026 Netmend · Hecho por Pedro Carvalho en Portugal · Sin rastreadores ni publicidad. Solo una cookie técnica para recordar el idioma.",
  fr: "© 2026 Netmend · Fait par Pedro Carvalho au Portugal · Pas de traceurs ni de publicité. Un seul cookie technique pour retenir la langue.",
  de: "© 2026 Netmend · Gemacht von Pedro Carvalho in Portugal · Keine Tracker und keine Werbung. Nur ein technisches Cookie, um die Sprache zu merken."
};
var LANGATTR = { pt: "pt-PT", en: "en", es: "es-ES", fr: "fr-FR", de: "de-DE" };
var HREFLANG = { pt: "pt-PT", en: "en", es: "es", fr: "fr", de: "de" };

function abs(lang, p) {
  if (lang === "en" && p === "/recibos-verdes/declaracao-trimestral/") return "https://netmend.app/en/freelancer-portugal-quarterly/";
  if (lang === "es" && p === "/sepa/") return "https://netmend.app/es/fichero-sepa/";
  if (lang === "pt") return "https://netmend.app" + (p === "/" ? "/" : p);
  return "https://netmend.app/" + lang + (p === "/" ? "/" : p);
}
function alternates(p) {
  return ["pt", "en", "es", "fr", "de"].map(function (code) {
    return '<link rel="alternate" hreflang="' + HREFLANG[code] + '" href="' + abs(code, p) + '">';
  }).join("\n") + '\n<link rel="alternate" hreflang="x-default" href="' + abs("pt", p) + '">';
}
function page(o) {
  return '<!doctype html>\n<html lang="' + LANGATTR[o.lang] + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + o.title + '</title>\n<meta name="description" content="' + o.desc + '">\n<link rel="canonical" href="' + abs(o.lang, o.path) + '">\n' + alternates(o.path) + '\n<meta property="og:title" content="' + o.title + '">\n<meta property="og:description" content="' + o.desc + '">\n<meta property="og:url" content="' + abs(o.lang, o.path) + '">\n<meta property="og:image" content="https://netmend.app/assets/og-image.png">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="theme-color" content="#0b0c0f">\n<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/assets/tools.css">\n' + (o.extraHead || "") + '\n</head>\n<body>\n<header><div class="wrap"><a href="' + (o.lang === "pt" ? "/" : "/" + o.lang + "/") + '"><img src="/assets/logo-light.svg" alt="Netmend" width="121" height="30"></a></div></header>\n<main>\n' + o.main + '\n</main>\n<footer class="site-footer"><div class="wrap"><div class="f-bottom">' + FOOT[o.lang] + '</div></div></footer>\n' + (o.scripts || "") + '\n<script src="/assets/lang.js"></script>\n</body>\n</html>\n';
}

var HERO = {
  es: {
    title: "Netmend · Herramientas gratis y privadas para PDF, Excel, extractos, e-fatura, SEPA y recibos verdes",
    desc: "Netmend son herramientas gratis y privadas para PDF, Excel, extractos bancarios, e-fatura, SEPA y recibos verdes, y los ficheros nunca salen de este dispositivo.",
    h1: "Herramientas gratis y privadas para PDF, Excel, extractos, e-fatura, SEPA y recibos verdes: <em>los ficheros nunca salen de este dispositivo</em>.",
    sub: "Netmend se ejecuta en el navegador. Sin envío y sin cuenta."
  },
  fr: {
    title: "Netmend · Outils gratuits et privés pour PDF, Excel, relevés, e-fatura, SEPA et recibos verdes",
    desc: "Netmend est un ensemble d’outils gratuits et privés pour les PDF, Excel, les relevés bancaires, l’e-fatura, le SEPA et les recibos verdes, et les fichiers ne quittent jamais cet appareil.",
    h1: "Des outils gratuits et privés pour les PDF, Excel, les relevés, l’e-fatura, le SEPA et les recibos verdes : <em>les fichiers ne quittent jamais cet appareil</em>.",
    sub: "Netmend tourne dans le navigateur. Pas d’envoi, pas de compte."
  },
  de: {
    title: "Netmend · Kostenlose, private Werkzeuge für PDF, Excel, Kontoauszüge, e-fatura, SEPA und Recibos verdes",
    desc: "Netmend ist eine Sammlung kostenloser, privater Werkzeuge für PDF, Excel, Kontoauszüge, e-fatura, SEPA und portugiesische Recibos verdes, und die Dateien verlassen dieses Gerät nie.",
    h1: "Kostenlose, private Werkzeuge für PDF, Excel, Kontoauszüge, e-fatura, SEPA und Recibos verdes: <em>die Dateien verlassen dieses Gerät nie</em>.",
    sub: "Netmend läuft im Browser. Kein Hochladen und kein Konto."
  }
};

var CATS = {
  es: [
    ["PDF", "/chat-pdf/", "Hablar con un PDF", "Preguntas con el número de página."],
    ["Excel / CSV", "/excel-functions/", "Traductor de fórmulas", "Nombres y separadores en seis idiomas."],
    ["Bancos y SEPA", "/statement-to-csv/", "Extracto PDF a CSV", "El texto del PDF se queda en el ordenador."],
    ["Facturas", "/efatura/", "e-fatura a Excel", "IVA por proveedor, en el navegador."],
    ["Conciliación", "/reconciliar/", "Facturas y extracto", "Importe, fecha, NIF y referencia."],
    ["Recibos verdes", "/recibos-verdes/", "Autónomos en Portugal", "Estimación, no es asesoramiento fiscal."]
  ],
  fr: [
    ["PDF", "/chat-pdf/", "Discuter avec un PDF", "Des réponses avec le numéro de page."],
    ["Excel / CSV", "/excel-functions/", "Traducteur de formules", "Noms et séparateurs dans six langues."],
    ["Banques et SEPA", "/statement-to-csv/", "Relevé PDF vers CSV", "Le texte du PDF reste sur l’ordinateur."],
    ["Factures", "/efatura/", "e-fatura vers Excel", "TVA par fournisseur, dans le navigateur."],
    ["Rapprochement", "/reconciliar/", "Factures et relevé", "Montant, date, NIF et référence."],
    ["Recibos verdes", "/recibos-verdes/", "Indépendants au Portugal", "Une estimation, pas un conseil fiscal."]
  ],
  de: [
    ["PDF", "/chat-pdf/", "Mit einem PDF sprechen", "Antworten mit der Seitenzahl."],
    ["Excel / CSV", "/excel-functions/", "Formelübersetzer", "Namen und Trennzeichen in sechs Sprachen."],
    ["Banken und SEPA", "/statement-to-csv/", "Auszug PDF zu CSV", "Der PDF-Text bleibt auf dem Computer."],
    ["Rechnungen", "/efatura/", "e-fatura zu Excel", "MwSt. nach Lieferant, im Browser."],
    ["Abgleich", "/reconciliar/", "Rechnungen und Auszug", "Betrag, Datum, NIF und Referenz."],
    ["Recibos verdes", "/recibos-verdes/", "Selbstständige in Portugal", "Eine Schätzung, keine Steuerberatung."]
  ]
};

["es", "fr", "de"].forEach(function (lang) {
  var h = HERO[lang];
  var cards = CATS[lang].map(function (c) {
    var href = lang === "pt" ? c[1] : "/" + lang + c[1];
    return '<a href="' + href + '"><b>' + c[2] + '</b><span>' + c[0] + " · " + c[3] + "</span></a>";
  }).join("\n");
  write(lang + "/index.html", page({
    lang: lang, path: "/", title: h.title, desc: h.desc,
    extraHead: "<style>.h-hero{padding:56px 0 36px;border-bottom:1px solid var(--border)}.h-hero h1{font-size:clamp(28px,4.4vw,46px);line-height:1.12;letter-spacing:-.03em;margin:0 0 14px}.h-hero h1 em{font-style:normal;color:var(--coral-2)}.h-hero .sub{font-size:18px;color:var(--muted);max-width:640px}.list{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 28px;border-top:1px solid var(--border)}.list a{display:block;padding:16px 0;border-bottom:1px solid var(--border);text-decoration:none;color:var(--text)}.list a b{display:block}.list a span{color:var(--muted);font-size:14px}</style>",
    main: '<section class="h-hero"><div class="wrap"><h1>' + h.h1 + '</h1><p class="sub">' + h.sub + '</p></div></section><section><div class="wrap"><div class="list">' + cards + '</div><p class="note" style="margin-top:22px"><a href="/' + lang + '/tools/">' + (lang === "es" ? "Todas las herramientas" : lang === "fr" ? "Tous les outils" : "Alle Werkzeuge") + "</a></p></div></section>"
  }));
});

function hub(lang, groups) {
  var title = { es: "Herramientas por categoría · Netmend", fr: "Outils par catégorie · Netmend", de: "Werkzeuge nach Kategorie · Netmend" }[lang];
  var desc = HERO[lang].desc;
  var h1 = { es: "Herramientas por categoría. <span>Los ficheros nunca salen de este dispositivo.</span>", fr: "Des outils par catégorie. <span>Les fichiers ne quittent jamais cet appareil.</span>", de: "Werkzeuge nach Kategorie. <span>Die Dateien verlassen dieses Gerät nie.</span>" }[lang];
  var body = groups.map(function (g) {
    return '<div class="hub-group"><h2>' + g[0] + '</h2><div class="nm-hub">' + g[1].map(function (card) {
      return '<a class="card" href="/' + lang + card[0] + '"><span class="tag">' + g[0] + '</span><b>' + card[1] + '</b><p>' + card[2] + '</p></a>';
    }).join("") + "</div></div>";
  }).join("\n");
  write(lang + "/tools/index.html", page({
    lang: lang, path: "/tools/", title: title, desc: desc,
    extraHead: "<style>.hub-group{margin:0 0 28px}.hub-group h2{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}</style>",
    main: '<div class="hero"><div class="wrap"><p class="crumbs"><a href="/' + lang + '/">Netmend</a></p><h1>' + h1 + '</h1><p>' + desc + '</p></div></div><section><div class="wrap">' + body + '</div></section>'
  }));
}

hub("es", [
  ["PDF", [["/chat-pdf/", "Hablar con un PDF", "Preguntas en lenguaje llano, con el número de página. El texto va a Google con su clave."], ["/guides/", "Guías de PDF a Excel", "Facturas, recibos y extractos: qué lee el conversor y qué no."]]],
  ["Excel / CSV", [["/excel-functions/", "Traductor de fórmulas", "Nombres de funciones y los separadores , y ; en seis idiomas."], ["/formula/", "Fórmula a partir de un texto", "Describa lo que debe hacer la celda. Usa su clave Gemini."], ["/statement-to-csv/", "Extracto PDF a CSV", "Lee el texto del PDF en este ordenador."]]],
  ["Bancos y SEPA", [["/statement/", "Extracto a Excel", "Un PDF con texto seleccionable a .xlsx. El fichero se queda aquí."], ["/sepa/", "Hoja a XML SEPA", "Pagos a proveedores o nóminas en un pain.001. No se envía nada."], ["/reconciliar/", "Conciliar facturas y extracto", "Cruza el CSV del e-fatura con el extracto."]]],
  ["Facturas y e-fatura", [["/efatura/", "e-fatura a Excel", "Junta las exportaciones del Portal das Finanças. Notas de crédito y NIF."], ["/reconciliar/", "Conciliar con el banco", "Muestra lo casado, lo que falta y exporta a Excel."]]],
  ["Recibos verdes e IRS", [["/recibos-verdes/", "Recibos verdes", "Para quien emite recibos en Portugal. Una estimación, no es asesoramiento."], ["/recibos-verdes/declaracao-trimestral/", "Declaración trimestral", "Seguridad Social e IVA. Cada tipo está citado en la página en portugués y en inglés."], ["/recibos-verdes/irs-anexo-b/", "Anexo B", "Coeficientes del régimen simplificado. No es la cuota final."]]]
]);
hub("fr", [
  ["PDF", [["/chat-pdf/", "Discuter avec un PDF", "Questions en langage clair, avec le numéro de page. Le texte part vers Google avec votre clé."], ["/guides/", "Guides PDF vers Excel", "Factures, reçus et relevés : ce que le convertisseur lit."]]],
  ["Excel / CSV", [["/excel-functions/", "Traducteur de formules", "Noms de fonctions et séparateurs , et ; dans six langues."], ["/formula/", "Formule à partir d’une phrase", "Décrivez ce que la cellule doit faire. Utilise votre clé Gemini."], ["/statement-to-csv/", "Relevé PDF vers CSV", "Lit le texte du PDF sur cet ordinateur."]]],
  ["Banques et SEPA", [["/statement/", "Relevé vers Excel", "Un PDF dont on peut sélectionner le texte, vers .xlsx."], ["/sepa/", "Feuille vers XML SEPA", "Paiements fournisseurs ou salaires en pain.001. Rien n’est envoyé."], ["/reconciliar/", "Rapprocher factures et relevé", "Croise le CSV e-fatura avec les lignes du relevé."]]],
  ["Factures et e-fatura", [["/efatura/", "e-fatura vers Excel", "Regroupe les exports du Portal das Finanças. Avoirs et NIF."], ["/reconciliar/", "Rapprocher avec la banque", "Montre ce qui correspond, ce qui manque, et exporte vers Excel."]]],
  ["Recibos verdes et IRS", [["/recibos-verdes/", "Recibos verdes", "Pour qui émet des reçus au Portugal. Une estimation, pas un conseil fiscal."], ["/recibos-verdes/declaracao-trimestral/", "Déclaration trimestrielle", "Sécurité sociale et TVA. Chaque taux est cité sur la page portugaise et anglaise."], ["/recibos-verdes/irs-anexo-b/", "Annexe B", "Coefficients du régime simplifié. Ce n’est pas l’impôt final."]]]
]);
hub("de", [
  ["PDF", [["/chat-pdf/", "Mit einem PDF sprechen", "Fragen in gewöhnlicher Sprache, mit der Seitenzahl. Der Text geht mit Ihrem Schlüssel zu Google."], ["/guides/", "Anleitungen PDF zu Excel", "Rechnungen, Belege und Auszüge: was der Umwandler liest."]]],
  ["Excel / CSV", [["/excel-functions/", "Formelübersetzer", "Funktionsnamen und die Trennzeichen , und ; in sechs Sprachen."], ["/formula/", "Formel aus einem Satz", "Beschreiben Sie, was die Zelle tun soll. Nutzt Ihren Gemini-Schlüssel."], ["/statement-to-csv/", "Auszug PDF zu CSV", "Liest den PDF-Text auf diesem Computer."]]],
  ["Banken und SEPA", [["/statement/", "Auszug zu Excel", "Ein PDF mit markierbarem Text nach .xlsx. Die Datei bleibt hier."], ["/sepa/", "Liste zu SEPA-XML", "Lieferanten- oder Gehaltszahlungen als pain.001. Nichts wird hochgeladen."], ["/reconciliar/", "Rechnungen und Auszug abgleichen", "Vergleicht die e-fatura-CSV mit den Buchungszeilen."]]],
  ["Rechnungen und e-fatura", [["/efatura/", "e-fatura zu Excel", "Führt die Exporte des Portal das Finanças zusammen. Gutschriften und NIF."], ["/reconciliar/", "Mit der Bank abgleichen", "Zeigt Treffer und offene Posten und exportiert nach Excel."]]],
  ["Recibos verdes und IRS", [["/recibos-verdes/", "Recibos verdes", "Für Selbstständige in Portugal. Eine Schätzung, keine Steuerberatung."], ["/recibos-verdes/declaracao-trimestral/", "Vierteljährliche Meldung", "Sozialversicherung und MwSt. Jeder Satz ist auf der portugiesischen und der englischen Seite belegt."], ["/recibos-verdes/irs-anexo-b/", "Anhang B", "Koeffizienten der vereinfachten Regelung. Nicht die endgültige Steuer."]]]
]);

function tool(lang, p, title, desc, h1, lead, inner, scripts, extraHead) {
  write((lang === "pt" ? p.slice(1) : lang + p) + (p.endsWith("/") ? "" : "/") + "index.html".replace(/^/, p === "/" ? "" : ""), "");
}

function outPath(lang, p) {
  var rel = (lang === "pt" ? "" : lang) + p;
  if (rel.charAt(0) === "/") rel = rel.slice(1);
  if (!rel.endsWith("/")) rel += "/";
  return rel + "index.html";
}

function put(lang, p, title, desc, h1, lead, inner, scripts, extraHead) {
  write(outPath(lang, p), page({
    lang: lang, path: p, title: title, desc: desc, scripts: scripts || "", extraHead: extraHead || "",
    main: '<div class="hero"><div class="wrap"><h1>' + h1 + '</h1><p>' + lead + '</p></div></div><section><div class="wrap">' + inner + '</div></section>'
  }));
}

var CSV_UI = {
  es: ["Extracto bancario en PDF a CSV · Netmend", "Convierta un extracto PDF en CSV en el navegador. El fichero no se envía.", "Extracto en PDF a <span>CSV</span>", "El texto se lee en este ordenador. Nada se envía.", "Extracto en PDF", "Probar el extracto de demostración", "Resultado", "Solo movimientos", "Todas las filas de texto", "Formato de los números", "Detectar", "Europeo 1.234,56", "Reino Unido/EE. UU. 1,234.56", "CSV para", "Excel en Europa (;)", "Excel Reino Unido/EE. UU. o Sheets (,)", "Descargar CSV", "Compare los totales con el extracto antes de usar el fichero."],
  fr: ["Relevé bancaire PDF vers CSV · Netmend", "Convertissez un relevé PDF en CSV dans le navigateur. Le fichier n’est pas envoyé.", "Relevé PDF vers <span>CSV</span>", "Le texte est lu sur cet ordinateur. Rien n’est envoyé.", "Relevé PDF", "Essayer le relevé de démonstration", "Résultat", "Opérations seulement", "Toutes les lignes de texte", "Format des nombres", "Détecter", "Européen 1.234,56", "Royaume-Uni/États-Unis 1,234.56", "CSV pour", "Excel en Europe (;)", "Excel Royaume-Uni/États-Unis ou Sheets (,)", "Télécharger le CSV", "Vérifiez les totaux avec le relevé avant d’utiliser le fichier."],
  de: ["Kontoauszug PDF zu CSV · Netmend", "Wandeln Sie einen PDF-Auszug im Browser in CSV um. Die Datei wird nicht hochgeladen.", "Auszug als PDF zu <span>CSV</span>", "Der Text wird auf diesem Computer gelesen. Es wird nichts gesendet.", "PDF-Auszug", "Den Beispielauszug versuchen", "Ergebnis", "Nur Buchungen", "Alle Textzeilen", "Zahlenformat", "Erkennen", "Europäisch 1.234,56", "UK/USA 1,234.56", "CSV für", "Excel in Europa (;)", "Excel UK/USA oder Sheets (,)", "CSV herunterladen", "Prüfen Sie die Summen am Auszug, bevor Sie die Datei verwenden."]
};

["es", "fr", "de"].forEach(function (lang) {
  var u = CSV_UI[lang];
  put(lang, "/statement-to-csv/", u[0], u[1], u[2], u[3],
    '<div class="tool"><label for="file">' + u[4] + '</label><input id="file" type="file" accept="application/pdf"><p class="note"><button id="demo" type="button" class="btn ghost" data-src="/samples/demo-statement.pdf">' + u[5] + '</button></p><div class="row"><div><label for="mode">' + u[6] + '</label><select id="mode"><option value="tx">' + u[7] + '</option><option value="all">' + u[8] + '</option></select></div><div><label for="fmt">' + u[9] + '</label><select id="fmt"><option value="auto">' + u[10] + '</option><option value="eu">' + u[11] + '</option><option value="us">' + u[12] + '</option></select></div><div><label for="sep">' + u[13] + '</label><select id="sep"><option value=";">' + u[14] + '</option><option value=",">' + u[15] + '</option></select></div></div><div id="out" hidden><p id="stats" class="note"></p><p><button id="dl" class="btn" disabled>' + u[16] + '</button></p><div class="scroll"><table id="preview"></table></div><p class="note">' + u[17] + '</p></div></div>',
    '<script src="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"></script><script src="/statement-to-csv/app.js"></script>');
});

var XL = {
  es: ["Traductor de fórmulas de Excel · Netmend", "Traduzca una fórmula de Excel entre seis idiomas, separadores incluidos. En el navegador.", "Traductor de <span>fórmulas de Excel</span>", "Pegue una fórmula. Cambiamos el nombre de la función y los separadores.", "Fórmula", "De", "A", "Intercambiar", "Resultado", "Copiar resultado", "Buscar: PROCV, SVERWEIS…", "Los nombres de las hojas no se traducen."],
  fr: ["Traducteur de formules Excel · Netmend", "Traduisez une formule Excel entre six langues, séparateurs compris. Dans le navigateur.", "Traducteur de <span>formules Excel</span>", "Collez une formule. Nous changeons le nom de la fonction et les séparateurs.", "Formule", "De", "Vers", "Échanger", "Résultat", "Copier le résultat", "Chercher : PROCV, SVERWEIS…", "Les noms de feuilles ne sont pas traduits."],
  de: ["Excel-Formelübersetzer · Netmend", "Übersetzen Sie eine Excel-Formel zwischen sechs Sprachen, einschließlich Trennzeichen. Im Browser.", "Übersetzer für <span>Excel-Formeln</span>", "Fügen Sie eine Formel ein. Wir tauschen den Funktionsnamen und die Trennzeichen.", "Formel", "Von", "Nach", "Tauschen", "Ergebnis", "Ergebnis kopieren", "Suchen: PROCV, SVERWEIS…", "Blattnamen werden nicht übersetzt."]
};
["es", "fr", "de"].forEach(function (lang) {
  var u = XL[lang];
  put(lang, "/excel-functions/", u[0], u[1], u[2], u[3],
    '<div class="tool"><label for="f">' + u[4] + '</label><textarea id="f" style="min-height:70px;font-family:monospace">=IFERROR(VLOOKUP(A2,Prices!A:C,3,FALSE),"x")</textarea><div class="row"><div><label for="from">' + u[5] + '</label><select id="from"></select></div><div><label for="to">' + u[6] + '</label><select id="to"></select></div></div><p><button class="btn ghost" id="swap" type="button">⇄ ' + u[7] + '</button></p><label for="res">' + u[8] + '</label><textarea id="res" readonly style="min-height:70px;font-family:monospace"></textarea><p class="note" id="unk"></p><p><button class="btn" id="cp" type="button">' + u[9] + '</button></p><p class="note">' + u[11] + '</p></div><h2 style="margin-top:28px">' + u[10].split(":")[0] + '</h2><input id="q" type="text" placeholder="' + u[10] + '" style="max-width:420px"><div class="scroll" style="margin-top:12px"><table><thead><tr><th>English</th><th>Português</th><th>Español</th><th>Français</th><th>Deutsch</th><th>Italiano</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>',
    '<script src="/excel-functions/data.js"></script><script src="/excel-functions/app.js"></script>');
});

var ST = {
  es: ["Extracto PDF a Excel · Netmend", "Convierta un extracto PDF en Excel en el navegador. El fichero no sale de este dispositivo.", "Extracto PDF a <span>Excel</span>", "pdf.js lee el texto aquí. No hay envío a Netmend.", "Extracto PDF", "Convertir", "Formato de los números", "Detectar", "Europeo 1.234,56", "Reino Unido/EE. UU.", "CSV para", "Excel en Europa", "Sheets o Excel UK/EE. UU.", "Descargar Excel", "Descargar CSV", "Compare el saldo inicial y el final con el extracto."],
  fr: ["Relevé PDF vers Excel · Netmend", "Convertissez un relevé PDF en Excel dans le navigateur. Le fichier ne quitte pas cet appareil.", "Relevé PDF vers <span>Excel</span>", "pdf.js lit le texte ici. Rien n’est envoyé à Netmend.", "Relevé PDF", "Convertir", "Format des nombres", "Détecter", "Européen 1.234,56", "Royaume-Uni/États-Unis", "CSV pour", "Excel en Europe", "Sheets ou Excel UK/États-Unis", "Télécharger Excel", "Télécharger le CSV", "Comparez le solde d’ouverture et de clôture avec le relevé."],
  de: ["Kontoauszug PDF zu Excel · Netmend", "Wandeln Sie einen PDF-Auszug im Browser in Excel um. Die Datei verlässt dieses Gerät nicht.", "Auszug PDF zu <span>Excel</span>", "pdf.js liest den Text hier. Nichts geht an Netmend.", "PDF-Auszug", "Umwandeln", "Zahlenformat", "Erkennen", "Europäisch 1.234,56", "UK/USA", "CSV für", "Excel in Europa", "Sheets oder Excel UK/USA", "Excel herunterladen", "CSV herunterladen", "Vergleichen Sie Anfangs- und Endsaldo mit dem Auszug."]
};
["es", "fr", "de"].forEach(function (lang) {
  var u = ST[lang];
  put(lang, "/statement/", u[0], u[1], u[2], u[3],
    '<div class="tool" id="drop"><label for="file">' + u[4] + '</label><input id="file" type="file" accept="application/pdf"><p><button class="btn" type="button" id="run">' + u[5] + '</button></p><div class="row"><div><label for="fmt">' + u[6] + '</label><select id="fmt"><option value="auto">' + u[7] + '</option><option value="eu">' + u[8] + '</option><option value="us">' + u[9] + '</option></select></div><div><label for="sep">' + u[10] + '</label><select id="sep"><option value=";">' + u[11] + '</option><option value=",">' + u[12] + '</option></select></div><div><label for="ai-mode">' + (lang === "de" ? "KI-Modus" : lang === "fr" ? "Mode IA" : "Modo de IA") + '</label><div class="nm-inline"><input id="ai-mode" type="checkbox"><label for="ai-mode" style="margin:0;font-weight:400">Gemini</label></div><p class="note" id="ai-hint"></p></div></div><p id="nm-remain" class="note"></p><p id="status" class="note"></p><div id="out" hidden><p id="stats" class="note"></p><p><button class="btn" type="button" id="dl-xlsx" disabled>' + u[13] + '</button> <button class="btn ghost" type="button" id="dl-csv" disabled>' + u[14] + '</button></p><div class="scroll"><table id="preview"></table></div><p class="note">' + u[15] + '</p></div></div><div id="nm-key"></div><div id="nm-license" hidden></div>',
    '<script src="https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"></script><script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script><script src="/assets/nm-products.js"></script><script src="/assets/nm-suite.js"></script><script src="/statement/parser.js"></script><script src="/statement/app.js"></script>');
});

var EF = {
  es: ["e-fatura a Excel · Netmend", "Junte los CSV del e-fatura en una hoja. El fichero se queda en este ordenador.", "e-fatura a <span>Excel</span>", "Para quien exporta facturas del Portal das Finanças. No es asesoramiento fiscal.", "CSV o ZIP del e-fatura", "Sirve el CSV con punto y coma y decimales del tipo 1.234,56.", "Probar el ejemplo", "El ejemplo es ficticio.", "Descargar el ZIP de ejemplo", "Descargar Excel", "Cómo exportar", "Entre en faturas.portaldasfinancas.gov.pt como adquirente, abra Consultar faturas y use Obter dados para Excel. No vuelva a guardar el CSV desde Excel antes de soltarlo aquí."],
  fr: ["e-fatura vers Excel · Netmend", "Regroupez les CSV e-fatura dans une feuille. Le fichier reste sur cet ordinateur.", "e-fatura vers <span>Excel</span>", "Pour qui exporte des factures du Portal das Finanças. Ce n’est pas un conseil fiscal.", "CSV ou ZIP e-fatura", "Le CSV avec point-virgule et des décimales 1.234,56 convient.", "Essayer l’exemple", "L’exemple est fictif.", "Télécharger le ZIP d’exemple", "Télécharger Excel", "Comment exporter", "Allez sur faturas.portaldasfinancas.gov.pt en tant qu’acquéreur, ouvrez Consultar faturas et utilisez Obter dados para Excel. Ne réenregistrez pas le CSV depuis Excel avant de le déposer ici."],
  de: ["e-fatura zu Excel · Netmend", "Führen Sie e-fatura-CSV in einem Blatt zusammen. Die Datei bleibt auf diesem Computer.", "e-fatura zu <span>Excel</span>", "Für den Export aus dem Portal das Finanças. Keine Steuerberatung.", "CSV oder ZIP aus e-fatura", "CSV mit Semikolon und Dezimalzahlen wie 1.234,56 ist richtig.", "Beispiel versuchen", "Das Beispiel ist erfunden.", "Beispiel-ZIP herunterladen", "Excel herunterladen", "So exportieren Sie", "Öffnen Sie faturas.portaldasfinancas.gov.pt als Erwerber, dann Consultar faturas und Obter dados para Excel. Speichern Sie die CSV nicht zuerst aus Excel, bevor Sie sie hier ablegen."]
};
["es", "fr", "de"].forEach(function (lang) {
  var u = EF[lang];
  put(lang, "/efatura/", u[0], u[1], u[2], u[3],
    '<div class="tool" id="drop"><label for="file">' + u[4] + '</label><p class="note">' + u[5] + '</p><input id="file" type="file" accept=".csv,.zip,text/csv" multiple><p><button id="example" type="button" class="btn" data-sample="/efatura/sample/efatura-exemplo.zip">' + u[6] + '</button></p><p class="note">' + u[7] + ' <a href="/efatura/sample/efatura-exemplo.zip" download>' + u[8] + '</a></p><ul class="files" id="file-list"></ul><p id="error" class="bad" role="alert" hidden></p><p id="limit-note" class="warn" hidden></p><p id="warn-note" class="warn" hidden></p><p><button id="download" type="button" class="btn" disabled>' + u[9] + '</button></p></div><h2>' + u[10] + '</h2><p class="lead">' + u[11] + '</p><div id="results" hidden><div class="counters"><div class="counter"><b id="c-docs">0</b><span id="c-docs-l"></span></div><div class="counter"><b id="c-total">0</b><span id="c-total-l"></span></div><div class="counter"><b id="c-iva">0</b><span id="c-iva-l"></span></div><div class="counter"><b id="c-pending">0</b><span id="c-pending-l"></span></div><div class="counter"><b id="c-invalid">0</b><span id="c-invalid-l"></span></div></div><p id="empty-note" class="note" hidden></p><div id="sector-wrap"><div class="scroll"><table><tbody id="sector-body"></tbody></table></div></div><div id="pending-wrap" hidden><div class="scroll"><table><tbody id="pending-body"></tbody></table></div></div><div class="scroll"><table><tbody id="preview-body"></tbody></table></div><p id="preview-note" class="note" hidden></p></div>',
    '<script src="/assets/vendor/jszip.min.js"></script><script src="/assets/vendor/xlsx.mini.min.js"></script><script src="/efatura/app.js"></script>',
    "<style>.counters{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:16px 0}.counter{border:1px solid var(--border);border-radius:10px;padding:12px;background:#131419}.counter b{display:block;color:#fff;font-size:22px}</style>");
});

var REC = {
  pt: ["Reconciliar faturas e extrato no browser · Netmend", "Cruze um CSV do e-fatura com as linhas de um extrato, por montante, data, NIF e referência. Os ficheiros nunca saem deste dispositivo.", "Faturas e extrato, <span>lado a lado</span>", "A correspondência forte usa o NIF ou a referência do documento. A correspondência por valor e data fica assinalada à parte. Dados de exemplo, inventados.", "<details><summary>O que conta como correspondência?</summary><p>O montante tem de ser igual ao cêntimo, no mesmo sentido (uma nota de crédito casa com uma entrada). A data do movimento pode ir de 3 dias antes da fatura até ao prazo que escolher. Se a descrição trouxer o NIF ou o número do documento, a linha fica marcada como forte.</p></details><details><summary>Isto mexe na conta ou no e-fatura?</summary><p>Não. A página só lê os ficheiros que escolher e faz um Excel. Não envia pagamentos nem altera o portal.</p></details>"],
  en: ["Reconcile invoices and a bank statement in the browser · Netmend", "Match an e-fatura CSV to statement lines by amount, date, NIF and reference. The files never leave this device.", "Invoices and the statement, <span>side by side</span>", "A strong match uses the NIF or the document reference. An amount-and-date match is labelled separately. The sample figures are invented.", "<details><summary>What counts as a match?</summary><p>The amount must be equal to the cent, in the same direction (a credit note matches money in). The bank date may fall from 3 days before the invoice up to the window you set. If the description contains the NIF or the document number, the row is marked strong.</p></details><details><summary>Does this touch the bank or e-fatura?</summary><p>No. The page only reads the files you choose and builds an Excel file. It does not send payments or change the portal.</p></details>"],
  es: ["Conciliar facturas y extracto en el navegador · Netmend", "Cruce un CSV del e-fatura con las líneas de un extracto, por importe, fecha, NIF y referencia. Los ficheros nunca salen de este dispositivo.", "Facturas y extracto, <span>lado a lado</span>", "La coincidencia fuerte usa el NIF o la referencia del documento. La de importe y fecha queda marcada aparte. El ejemplo es inventado.", "<details><summary>¿Qué cuenta como coincidencia?</summary><p>El importe tiene que ser igual al céntimo, en el mismo sentido (un abono casa con una entrada). La fecha del movimiento puede ir de 3 días antes de la factura hasta el plazo que elija. Si la descripción trae el NIF o el número, la fila queda como fuerte.</p></details><details><summary>¿Esto toca el banco o el e-fatura?</summary><p>No. La página solo lee los ficheros que elija y hace un Excel. No envía pagos ni cambia el portal.</p></details>"],
  fr: ["Rapprocher factures et relevé dans le navigateur · Netmend", "Croisez un CSV e-fatura avec les lignes d’un relevé, par montant, date, NIF et référence. Les fichiers ne quittent jamais cet appareil.", "Factures et relevé, <span>côte à côte</span>", "Une correspondance forte utilise le NIF ou la référence du document. Le rapprochement par montant et date est signalé à part. L’exemple est inventé.", "<details><summary>Qu’est-ce qui compte comme correspondance ?</summary><p>Le montant doit être égal au centime, dans le même sens (un avoir correspond à une entrée). La date du mouvement peut aller de 3 jours avant la facture jusqu’au délai que vous choisissez. Si le libellé contient le NIF ou le numéro, la ligne est marquée forte.</p></details><details><summary>Cela touche-t-il la banque ou l’e-fatura ?</summary><p>Non. La page lit seulement les fichiers choisis et construit un Excel. Elle n’envoie aucun paiement et ne modifie pas le portail.</p></details>"],
  de: ["Rechnungen und Kontoauszug im Browser abgleichen · Netmend", "Gleichen Sie eine e-fatura-CSV mit Buchungszeilen nach Betrag, Datum, NIF und Referenz ab. Die Dateien verlassen dieses Gerät nie.", "Rechnungen und Auszug, <span>nebeneinander</span>", "Ein starker Treffer nutzt die NIF oder die Belegnummer. Ein Treffer nur nach Betrag und Datum ist extra gekennzeichnet. Das Beispiel ist erfunden.", "<details><summary>Was gilt als Treffer?</summary><p>Der Betrag muss auf den Cent gleich sein, in derselben Richtung (eine Gutschrift passt zu einem Eingang). Das Buchungsdatum darf von 3 Tagen vor der Rechnung bis zu dem Fenster reichen, das Sie wählen. Stehen NIF oder Belegnummer im Verwendungszweck, ist die Zeile stark.</p></details><details><summary>Greift das in die Bank oder in e-fatura ein?</summary><p>Nein. Die Seite liest nur die gewählten Dateien und baut eine Excel-Datei. Sie sendet keine Zahlungen und ändert das Portal nicht.</p></details>"]
};
["pt", "en", "es", "fr", "de"].forEach(function (lang) {
  var u = REC[lang];
  put(lang, "/reconciliar/", u[0], u[1], u[2], u[3],
    '<div id="reconcile"></div><h2 style="margin-top:28px">FAQ</h2>' + u[4],
    '<script src="/assets/vendor/xlsx.mini.min.js"></script><script src="/reconciliar/match.js"></script><script src="/reconciliar/app.js"></script>');
});

var SEPA = {
  fr: ["Fichier SEPA XML dans le navigateur · Netmend", "Une feuille de paiements fournisseurs ou de salaires devient un XML pain.001. Le fichier reste sur cet ordinateur.", "Créer un fichier <span>SEPA XML</span>", "Le fichier anglais et le fichier portugais ont le même outil. Cette page explique le geste en français et ouvre l’outil.", "Ouvrir l’outil en français n’est pas encore une copie de chaque libellé du formulaire long : le formulaire complet, avec les contrôles IBAN, est en portugais, en anglais et en espagnol.", "Ouvrir en portugais", "Ouvrir en anglais", "Ouvrir en espagnol"],
  de: ["SEPA-XML-Datei im Browser · Netmend", "Eine Liste von Lieferanten- oder Gehaltszahlungen wird zu pain.001-XML. Die Datei bleibt auf diesem Computer.", "Eine <span>SEPA-XML</span>-Datei erzeugen", "Das englische und das portugiesische Formular sind dasselbe Werkzeug. Diese Seite erklärt den Ablauf auf Deutsch.", "Das lange Formular mit den IBAN-Prüfungen steht auf Portugiesisch, Englisch und Spanisch.", "Auf Portugiesisch öffnen", "Auf Englisch öffnen", "Auf Spanisch öffnen"]
};
/* Real SEPA forms: clone the English page and translate the visible shell so every control id stays. */
function cloneTool(srcRel, lang, p, pairs) {
  var html = fs.readFileSync(path.join(root, srcRel), "utf8");
  var attr = LANGATTR[lang];
  html = html.replace(/<html lang="[^"]*">/, '<html lang="' + attr + '">');
  html = html.replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="' + abs(lang, p) + '">');
  html = html.replace(/<link rel="alternate" hreflang="pt-PT"[\s\S]*?<link rel="alternate" hreflang="x-default" href="[^"]*">/, alternates(p));
  html = html.replace(/<meta property="og:url" content="[^"]*">/, '<meta property="og:url" content="' + abs(lang, p) + '">');
  pairs.forEach(function (pair) { html = html.split(pair[0]).join(pair[1]); });
  write(outPath(lang, p), html);
}

[["es", "Extracto PDF a Excel", "El fichero se queda en este dispositivo."], ["fr", "Relevé PDF vers Excel", "Le fichier reste sur cet appareil."], ["de", "Auszug PDF zu Excel", "Die Datei bleibt auf diesem Gerät."]].forEach(function () {});

var CHAT = {
  es: [
    ["Chat with any PDF: ask questions, get answers with page numbers · Netmend", "Hablar con un PDF: preguntas y el número de página · Netmend"],
    ["Upload a PDF and ask questions about it: contracts, papers, manuals, reports. Answers cite page numbers. Free in your browser with your own Gemini key; the file never touches a Netmend server.", "Haga preguntas a un PDF. Las respuestas citan la página. La clave Gemini es suya y el fichero no pasa por un servidor de Netmend."],
    ["Ask your PDF anything, <span>get the page number</span>", "Pregunte al PDF y <span>vea el número de página</span>"],
    ["Drop in a contract, a paper, a manual or a long report and ask questions in plain language. Netmend Chat PDF answers from the document and tells you which page it found it on.", "Suelte un contrato, un informe o un manual y pregunte en lenguaje llano. La respuesta indica la página."],
    ["PDF file(s) · free: 1 file · Pro: up to 5 files at once to compare", "PDF. El texto va de este navegador a Google con su clave."],
    ["Ask a question about the PDF", "Pregunta sobre el PDF"],
    [">Ask</button>", ">Preguntar</button>"],
    [">Summarise</button>", ">Resumir</button>"],
    ["Where does my PDF go?", "¿Adónde va el PDF?"],
    ["From your browser straight to Google's Gemini API with your key, to answer each question. There is no Netmend server and nothing is stored after you close the tab.", "Del navegador a la API Gemini de Google, con su clave, para cada pregunta. No hay servidor de Netmend."]
  ],
  fr: [
    ["Chat with any PDF: ask questions, get answers with page numbers · Netmend", "Discuter avec un PDF : questions et numéro de page · Netmend"],
    ["Upload a PDF and ask questions about it: contracts, papers, manuals, reports. Answers cite page numbers. Free in your browser with your own Gemini key; the file never touches a Netmend server.", "Posez des questions à un PDF. Les réponses citent la page. La clé Gemini est la vôtre et le fichier ne passe pas par un serveur Netmend."],
    ["Ask your PDF anything, <span>get the page number</span>", "Posez une question au PDF et <span>voyez le numéro de page</span>"],
    ["Drop in a contract, a paper, a manual or a long report and ask questions in plain language. Netmend Chat PDF answers from the document and tells you which page it found it on.", "Déposez un contrat, un rapport ou un manuel et posez la question en langage clair. La réponse indique la page."],
    ["PDF file(s) · free: 1 file · Pro: up to 5 files at once to compare", "PDF. Le texte part de ce navigateur vers Google avec votre clé."],
    ["Ask a question about the PDF", "Question sur le PDF"],
    [">Ask</button>", ">Demander</button>"],
    [">Summarise</button>", ">Résumer</button>"],
    ["Where does my PDF go?", "Où va le PDF ?"],
    ["From your browser straight to Google's Gemini API with your key, to answer each question. There is no Netmend server and nothing is stored after you close the tab.", "Du navigateur vers l’API Gemini de Google, avec votre clé. Il n’y a pas de serveur Netmend."]
  ],
  de: [
    ["Chat with any PDF: ask questions, get answers with page numbers · Netmend", "Mit einem PDF sprechen: Fragen und Seitenzahl · Netmend"],
    ["Upload a PDF and ask questions about it: contracts, papers, manuals, reports. Answers cite page numbers. Free in your browser with your own Gemini key; the file never touches a Netmend server.", "Stellen Sie Fragen an ein PDF. Die Antworten nennen die Seite. Der Gemini-Schlüssel gehört Ihnen, und die Datei geht nicht über einen Netmend-Server."],
    ["Ask your PDF anything, <span>get the page number</span>", "Fragen Sie das PDF und <span>sehen Sie die Seitenzahl</span>"],
    ["Drop in a contract, a paper, a manual or a long report and ask questions in plain language. Netmend Chat PDF answers from the document and tells you which page it found it on.", "Legen Sie einen Vertrag, einen Bericht oder ein Handbuch ab und fragen Sie in gewöhnlicher Sprache. Die Antwort nennt die Seite."],
    ["PDF file(s) · free: 1 file · Pro: up to 5 files at once to compare", "PDF. Der Text geht von diesem Browser mit Ihrem Schlüssel zu Google."],
    ["Ask a question about the PDF", "Frage zum PDF"],
    [">Ask</button>", ">Fragen</button>"],
    [">Summarise</button>", ">Zusammenfassen</button>"],
    ["Where does my PDF go?", "Wohin geht das PDF?"],
    ["From your browser straight to Google's Gemini API with your key, to answer each question. There is no Netmend server and nothing is stored after you close the tab.", "Vom Browser zur Gemini-API von Google, mit Ihrem Schlüssel. Es gibt keinen Netmend-Server."]
  ]
};
["es", "fr", "de"].forEach(function (lang) { cloneTool("en/chat-pdf/index.html", lang, "/chat-pdf/", CHAT[lang]); });

var FORM = {
  es: [
    ["AI Excel formula generator: describe it, get the formula (Excel, Google Sheets, LibreOffice) · Netmend", "Fórmula de Excel a partir de una frase · Netmend"],
    ["Describe what you need in any language and get a working Excel, Google Sheets or LibreOffice formula with a step-by-step explanation. Explain or fix any formula. European ; separators. Free in your browser with your own Gemini key; Pro is lifetime.", "Describa lo que necesita y reciba la fórmula de Excel, Sheets o LibreOffice, explicada. La clave Gemini es suya. El texto no pasa por Netmend."],
    ["Describe it in plain words, <span>get the formula</span>", "Dígalo con palabras y <span>reciba la fórmula</span>"],
    ["Write what you want in English, Portuguese, Spanish or any language. Netmend Formula returns a formula that works in Excel, Google Sheets or LibreOffice, explains it step by step, and fixes formulas that throw #N/A, #VALUE! or #REF!.", "Escriba lo que quiere. La página devuelve una fórmula para Excel, Sheets o LibreOffice y la explica."],
    ["What should the formula do?", "¿Qué debe hacer la fórmula?"],
    [">Get the formula</button>", ">Obtener la fórmula</button>"],
    ["Write a formula", "Escribir una fórmula"],
    ["Explain a formula", "Explicar una fórmula"],
    ["Fix a formula", "Corregir una fórmula"]
  ],
  fr: [
    ["AI Excel formula generator: describe it, get the formula (Excel, Google Sheets, LibreOffice) · Netmend", "Formule Excel à partir d’une phrase · Netmend"],
    ["Describe what you need in any language and get a working Excel, Google Sheets or LibreOffice formula with a step-by-step explanation. Explain or fix any formula. European ; separators. Free in your browser with your own Gemini key; Pro is lifetime.", "Décrivez ce qu’il vous faut et obtenez la formule Excel, Sheets ou LibreOffice, expliquée. La clé Gemini est la vôtre. Le texte ne passe pas par Netmend."],
    ["Describe it in plain words, <span>get the formula</span>", "Dites-le en une phrase et <span>obtenez la formule</span>"],
    ["Write what you want in English, Portuguese, Spanish or any language. Netmend Formula returns a formula that works in Excel, Google Sheets or LibreOffice, explains it step by step, and fixes formulas that throw #N/A, #VALUE! or #REF!.", "Écrivez ce que vous voulez. La page renvoie une formule pour Excel, Sheets ou LibreOffice et l’explique."],
    ["What should the formula do?", "Que doit faire la formule ?"],
    [">Get the formula</button>", ">Obtenir la formule</button>"],
    ["Write a formula", "Écrire une formule"],
    ["Explain a formula", "Expliquer une formule"],
    ["Fix a formula", "Corriger une formule"]
  ],
  de: [
    ["AI Excel formula generator: describe it, get the formula (Excel, Google Sheets, LibreOffice) · Netmend", "Excel-Formel aus einem Satz · Netmend"],
    ["Describe what you need in any language and get a working Excel, Google Sheets or LibreOffice formula with a step-by-step explanation. Explain or fix any formula. European ; separators. Free in your browser with your own Gemini key; Pro is lifetime.", "Beschreiben Sie, was Sie brauchen, und erhalten Sie die Formel für Excel, Sheets oder LibreOffice, mit Erklärung. Der Gemini-Schlüssel gehört Ihnen."],
    ["Describe it in plain words, <span>get the formula</span>", "Sagen Sie es in einem Satz und <span>erhalten Sie die Formel</span>"],
    ["Write what you want in English, Portuguese, Spanish or any language. Netmend Formula returns a formula that works in Excel, Google Sheets or LibreOffice, explains it step by step, and fixes formulas that throw #N/A, #VALUE! or #REF!.", "Schreiben Sie, was Sie wollen. Die Seite gibt eine Formel für Excel, Sheets oder LibreOffice zurück und erklärt sie."],
    ["What should the formula do?", "Was soll die Formel tun?"],
    [">Get the formula</button>", ">Formel holen</button>"],
    ["Write a formula", "Formel schreiben"],
    ["Explain a formula", "Formel erklären"],
    ["Fix a formula", "Formel korrigieren"]
  ]
};
["es", "fr", "de"].forEach(function (lang) { cloneTool("en/formula/index.html", lang, "/formula/", FORM[lang]); });

var GUIDE = {
  es: ["Guías de PDF a Excel · Netmend", "Cómo pasar facturas, recibos y extractos de un PDF a una hoja, en el navegador.", "Guías de PDF a <span>Excel</span>", "Cada guía en inglés o portugués dice qué lee el conversor. El fichero no se envía.", "Las guías largas siguen en portugués y en inglés. El conversor de esta web está también en esta lengua.", "Abrir el conversor", "Guías en inglés"],
  fr: ["Guides PDF vers Excel · Netmend", "Comment passer des factures, des reçus et des relevés d’un PDF à une feuille, dans le navigateur.", "Guides PDF vers <span>Excel</span>", "Chaque guide en anglais ou en portugais dit ce que le convertisseur lit. Le fichier n’est pas envoyé.", "Les guides longs restent en portugais et en anglais. Le convertisseur du site existe aussi dans cette langue.", "Ouvrir le convertisseur", "Guides en anglais"],
  de: ["Anleitungen PDF zu Excel · Netmend", "Wie Rechnungen, Belege und Auszüge von einem PDF in ein Blatt kommen, im Browser.", "Anleitungen PDF zu <span>Excel</span>", "Jede Anleitung auf Englisch oder Portugiesisch sagt, was der Umwandler liest. Die Datei wird nicht hochgeladen.", "Die langen Anleitungen bleiben auf Portugiesisch und Englisch. Der Umwandler dieser Website gibt es auch in dieser Sprache.", "Umwandler öffnen", "Anleitungen auf Englisch"]
};
["es", "fr", "de"].forEach(function (lang) {
  var u = GUIDE[lang];
  put(lang, "/guides/", u[0], u[1], u[2], u[3],
    '<p class="lead">' + u[4] + '</p><p><a class="btn" href="/' + lang + '/statement-to-csv/">' + u[5] + '</a> <a class="btn ghost" href="/en/guides/">' + u[6] + '</a></p><div class="banklist"><a href="/en/guides/pdf-invoice-to-excel-quickbooks/"><b>QuickBooks</b></a><a href="/en/guides/pdf-invoice-to-excel-xero/"><b>Xero</b></a><a href="/en/guides/pdf-receipts-to-excel/"><b>Receipts</b></a><a href="/en/guides/bank-statement-to-quickbooks/"><b>Statement → QuickBooks</b></a><a href="/en/guides/pdf-invoice-to-google-sheets/"><b>Google Sheets</b></a></div>');
});

var RV = {
  es: ["Recibos verdes · Netmend", "Herramientas para autónomos en Portugal: declaración trimestral y anexo B. El cálculo citado está en portugués y en inglés.", "Recibos verdes para <span>autónomos en Portugal</span>", "Esta página no repite tipos sin la fuente. Los tipos y el año están en la herramienta en portugués y en la versión inglesa.", "Abrir la declaración en portugués", "Abrir la declaración en inglés", "Anexo B en portugués"],
  fr: ["Recibos verdes · Netmend", "Outils pour les indépendants au Portugal : déclaration trimestrielle et annexe B. Les taux cités sont sur les pages portugaise et anglaise.", "Recibos verdes pour les <span>indépendants au Portugal</span>", "Cette page ne répète aucun taux sans sa source. Les taux et l’année sont sur l’outil en portugais et sur la version anglaise.", "Ouvrir la déclaration en portugais", "Ouvrir la déclaration en anglais", "Annexe B en portugais"],
  de: ["Recibos verdes · Netmend", "Werkzeuge für Selbstständige in Portugal: vierteljährliche Meldung und Anhang B. Die belegten Sätze stehen auf der portugiesischen und der englischen Seite.", "Recibos verdes für <span>Selbstständige in Portugal</span>", "Diese Seite wiederholt keinen Satz ohne Quelle. Sätze und Jahr stehen im portugiesischen Werkzeug und in der englischen Fassung.", "Meldung auf Portugiesisch öffnen", "Meldung auf Englisch öffnen", "Anhang B auf Portugiesisch"]
};
["es", "fr", "de"].forEach(function (lang) {
  var u = RV[lang];
  put(lang, "/recibos-verdes/", u[0], u[1], u[2], u[3],
    '<p><a class="btn" href="/recibos-verdes/declaracao-trimestral/">' + u[4] + '</a> <a class="btn ghost" href="/en/freelancer-portugal-quarterly/">' + u[5] + '</a></p><p style="margin-top:12px"><a href="/recibos-verdes/irs-anexo-b/">' + u[6] + '</a></p>');
  put(lang, "/recibos-verdes/declaracao-trimestral/", u[0], u[1], u[2], u[3] + " Segurança Social, IVA e retenção: a página de trabalho cita o FAQ do Instituto da Segurança Social (14 de janeiro de 2026) e o Portal das Finanças.",
    '<p><a class="btn" href="/recibos-verdes/declaracao-trimestral/">' + u[4] + '</a> <a class="btn ghost" href="/en/freelancer-portugal-quarterly/">' + u[5] + '</a></p><p class="note">Não há uma calculadora nova nesta língua: copiar taxas sem a frase da fonte seria fácil de errar. A estimativa, com o ano e a ligação oficial, está nas duas páginas acima.</p>'.replace("Não há uma calculadora nova nesta língua: copiar taxas sem a frase da fonte seria fácil de errar. A estimativa, com o ano e a ligação oficial, está nas duas páginas acima.",
      lang === "es" ? "No hay una calculadora nueva en este idioma: copiar tipos sin la frase de la fuente sería fácil de equivocar. La estimación, con el año y el enlace oficial, está en las dos páginas de arriba."
      : lang === "fr" ? "Il n’y a pas un nouveau calculateur dans cette langue : recopier des taux sans la phrase de la source serait facile à rater. L’estimation, avec l’année et le lien officiel, est sur les deux pages ci-dessus."
      : "Es gibt hier keinen neuen Rechner: Sätze ohne den Satz der Quelle abzuschreiben ginge leicht schief. Die Schätzung, mit Jahr und amtlichem Link, steht auf den beiden Seiten oben."));
  put(lang, "/recibos-verdes/irs-anexo-b/", u[0].replace("Recibos verdes", "Anexo B"), u[1], (lang === "es" ? "Anexo B del IRS" : lang === "fr" ? "Annexe B de l’IRS" : "Anhang B der IRS"), u[3],
    '<p><a class="btn" href="/recibos-verdes/irs-anexo-b/">' + (lang === "es" ? "Abrir el anexo B en portugués" : lang === "fr" ? "Ouvrir l’annexe B en portugais" : "Anhang B auf Portugiesisch öffnen") + '</a> <a class="btn ghost" href="/en/recibos-verdes/irs-anexo-b/">' + (lang === "es" ? "Versión en inglés" : lang === "fr" ? "Version anglaise" : "Englische Fassung") + '</a></p><p class="note">' + (lang === "es" ? "Los coeficientes son los del artículo 31.º del CIRS, con el texto enlazado en la página portuguesa (consolidación de julio de 2025)." : lang === "fr" ? "Les coefficients sont ceux de l’article 31.º du CIRS, avec le texte lié sur la page portugaise (consolidation de juillet 2025)." : "Die Koeffizienten sind die von Artikel 31.º CIRS, mit dem verlinkten Text auf der portugiesischen Seite (Fassung Juli 2025).") + '</p>');
});

/* SEPA: keep the working Spanish page; French and German get a full explanation plus the working forms. */
["fr", "de"].forEach(function (lang) {
  var u = SEPA[lang];
  put(lang, "/sepa/", u[0], u[1], u[2], u[3],
    '<p>' + u[4] + '</p><p><a class="btn" href="/sepa/">' + u[5] + '</a> <a class="btn ghost" href="/en/sepa/">' + u[6] + '</a> <a class="btn ghost" href="/es/fichero-sepa/">' + u[7] + '</a></p><p class="note">pain.001, IBAN mod 97, et le fichier est construit dans le navigateur. Rien n’est envoyé à Netmend ni à la banque.</p>'.replace("pain.001, IBAN mod 97, et le fichier est construit dans le navigateur. Rien n’est envoyé à Netmend ni à la banque.",
      lang === "de" ? "pain.001, IBAN mod 97, und die Datei entsteht im Browser. Nichts geht an Netmend oder an die Bank." : "pain.001, IBAN mod 97, et le fichier est construit dans le navigateur. Rien n’est envoyé à Netmend ni à la banque."));
});

var OTHERS = {
  slides: { es: ["Presentaciones a partir de un PDF o un tema", "Pasa un PDF, un texto o un tema a un PowerPoint editable. Usa su clave Gemini. El fichero no pasa por Netmend."], fr: ["Des diapositives à partir d’un PDF ou d’un sujet", "Transforme un PDF, un texte ou un sujet en PowerPoint modifiable. Utilise votre clé Gemini. Le fichier ne passe pas par Netmend."], de: ["Folien aus einem PDF oder einem Thema", "Macht aus einem PDF, einem Text oder einem Thema eine bearbeitbare PowerPoint. Nutzt Ihren Gemini-Schlüssel. Die Datei geht nicht über Netmend."] },
  quiz: { es: ["Questionarios a partir de un texto o un PDF", "Prepara un cuestionario para imprimir, Google Forms, Kahoot o Moodle. La clave es suya."], fr: ["Questionnaires à partir d’un texte ou d’un PDF", "Prépare un questionnaire pour l’impression, Google Forms, Kahoot ou Moodle. La clé est la vôtre."], de: ["Fragebögen aus einem Text oder einem PDF", "Erstellt einen Fragebogen zum Drucken, für Google Forms, Kahoot oder Moodle. Der Schlüssel gehört Ihnen."] },
  resume: { es: ["CV ajustado a un anuncio", "Compara el CV con el anuncio y propone un texto. El CV no se guarda en Netmend."], fr: ["CV ajusté à une annonce", "Compare le CV à l’annonce et propose un texte. Le CV n’est pas enregistré chez Netmend."], de: ["Lebenslauf zu einer Anzeige", "Vergleicht den Lebenslauf mit der Anzeige und schlägt einen Text vor. Er wird nicht bei Netmend gespeichert."] },
  askvideo: { es: ["Preguntar a un vídeo de YouTube", "Resumen, marcas de tiempo y respuestas a partir del vídeo. No hay cuenta de Netmend."], fr: ["Interroger une vidéo YouTube", "Résumé, repères de temps et réponses à partir de la vidéo. Pas de compte Netmend."], de: ["Ein YouTube-Video befragen", "Zusammenfassung, Zeitmarken und Antworten aus dem Video. Kein Netmend-Konto."] },
  certificates: { es: ["Certificados PDF a partir de una lista de nombres", "Genera certificados en el navegador a partir de los nombres que pegue."], fr: ["Certificats PDF à partir d’une liste de noms", "Produit des certificats dans le navigateur à partir des noms que vous collez."], de: ["PDF-Zertifikate aus einer Namensliste", "Erzeugt Zertifikate im Browser aus den Namen, die Sie einfügen."] },
  "x-post-writer": { es: ["Borradores para X en su voz", "A partir de una idea, prepara publicaciones. El texto va a Google solo si usa la clave."], fr: ["Brouillons pour X dans votre voix", "À partir d’une idée, prépare des publications. Le texte ne va chez Google que si vous utilisez la clé."], de: ["Entwürfe für X in Ihrer Stimme", "Aus einer Idee entstehen Beiträge. Der Text geht nur zu Google, wenn Sie den Schlüssel nutzen."] },
  "review-replies": { es: ["Respuestas a reseñas de Google", "Pega una reseña y recibe tres borradores para copiar. No se publica nada solo."], fr: ["Réponses aux avis Google", "Collez un avis et recevez trois brouillons à copier. Rien n’est publié tout seul."], de: ["Antworten auf Google-Rezensionen", "Fügen Sie eine Rezension ein und erhalten Sie drei Entwürfe zum Kopieren. Nichts wird von allein veröffentlicht."] },
  shots: { es: ["Capturas listas para publicar", "Fondos y marcos para una captura, en el navegador."], fr: ["Captures prêtes à publier", "Fonds et cadres pour une capture, dans le navigateur."], de: ["Aufnahmen fertig zum Veröffentlichen", "Hintergründe und Rahmen für einen Screenshot, im Browser."] },
  "pin-maker": { es: ["Pines de Pinterest", "Imágenes de 1000×1500 en el navegador, sin cuenta."], fr: ["Épingles Pinterest", "Images 1000×1500 dans le navigateur, sans compte."], de: ["Pinterest-Pins", "Bilder in 1000×1500 im Browser, ohne Konto."] },
  "wall-of-love": { es: ["Muro de testimonios", "Pasa reseñas a un muro para incrustar. Los textos se quedan en el navegador."], fr: ["Mur de témoignages", "Transforme des avis en un mur à intégrer. Les textes restent dans le navigateur."], de: ["Wand mit Stimmen", "Macht aus Rezensionen eine Wand zum Einbetten. Die Texte bleiben im Browser."] },
  "x-reach-checker": { es: ["Por qué una publicación no llegó lejos", "Revisa el texto en el navegador y propone otra versión. No lee su cuenta de X."], fr: ["Pourquoi une publication n’est pas allée loin", "Relit le texte dans le navigateur et propose une autre version. Ne lit pas votre compte X."], de: ["Warum ein Beitrag nicht weit kam", "Liest den Text im Browser und schlägt eine andere Fassung vor. Liest nicht Ihr X-Konto."] },
  "sheets-ai": { es: ["Fórmulas de IA en Google Sheets", "La función corre en la hoja con su clave. Netmend no ve las celdas."], fr: ["Formules d’IA dans Google Sheets", "La fonction tourne dans la feuille avec votre clé. Netmend ne voit pas les cellules."], de: ["KI-Formeln in Google Sheets", "Die Funktion läuft im Blatt mit Ihrem Schlüssel. Netmend sieht die Zellen nicht."] },
  blur: { es: ["Difuminar un documento antes de compartirlo", "Tapa datos en una imagen, en el navegador, antes de enviarla a otra persona."], fr: ["Flouter un document avant de le partager", "Masque des données sur une image, dans le navigateur, avant de l’envoyer à quelqu’un."], de: ["Ein Dokument verwischen, bevor Sie es teilen", "Verdeckt Daten auf einem Bild, im Browser, bevor Sie es weitergeben."] }
};
var openEn = { es: "Abrir la herramienta en inglés", fr: "Ouvrir l’outil en anglais", de: "Werkzeug auf Englisch öffnen" };
var openPt = { es: "Abrir en portugués", fr: "Ouvrir en portugais", de: "Auf Portugiesisch öffnen" };
Object.keys(OTHERS).forEach(function (slug) {
  ["es", "fr", "de"].forEach(function (lang) {
    var pair = OTHERS[slug][lang];
    put(lang, "/" + slug + "/", pair[0] + " · Netmend", pair[1], pair[0], pair[1],
      '<p><a class="btn" href="/en/' + slug + '/">' + openEn[lang] + '</a> <a class="btn ghost" href="/' + slug + '/">' + openPt[lang] + '</a></p><p class="note">' + (lang === "es" ? "La misma herramienta, con los mismos botones, está en esas dos páginas. Aquí está lo que hace, en esta lengua, y los ficheros siguen sin salir del dispositivo cuando la herramienta es local." : lang === "fr" ? "Le même outil, avec les mêmes boutons, est sur ces deux pages. Ici, ce qu’il fait est dit dans cette langue. Quand l’outil est local, les fichiers ne quittent pas l’appareil." : "Dasselbe Werkzeug, mit denselben Schaltflächen, steht auf diesen beiden Seiten. Hier steht auf Deutsch, was es tut. Wenn das Werkzeug lokal ist, verlassen die Dateien das Gerät nicht.") + '</p>');
  });
});

function ensureAlt(rel, code, href) {
  var file = path.join(root, rel);
  if (!fs.existsSync(file)) return;
  var html = fs.readFileSync(file, "utf8");
  if (html.indexOf('hreflang="' + code + '"') >= 0) return;
  if (html.indexOf('hreflang="x-default"') < 0) return;
  html = html.replace('<link rel="alternate" hreflang="x-default"', '<link rel="alternate" hreflang="' + code + '" href="' + href + '">\n<link rel="alternate" hreflang="x-default"');
  fs.writeFileSync(file, html);
}
["/", "/tools/", "/statement/", "/statement-to-csv/", "/excel-functions/", "/efatura/", "/formula/", "/chat-pdf/", "/guides/", "/sepa/", "/recibos-verdes/", "/recibos-verdes/irs-anexo-b/"].forEach(function (p) {
  ["es", "fr", "de"].forEach(function (code) {
    ensureAlt((p === "/" ? "index.html" : p.slice(1) + "index.html"), code, abs(code, p));
    var enRel = p === "/" ? "en/index.html" : "en" + p + "index.html";
    if (p === "/recibos-verdes/declaracao-trimestral/") enRel = "en/freelancer-portugal-quarterly/index.html";
    ensureAlt(enRel, code, abs(code, p));
  });
});
ensureAlt("es/index.html", "fr", abs("fr", "/"));
ensureAlt("es/index.html", "de", abs("de", "/"));
ensureAlt("es/fichero-sepa/index.html", "fr", abs("fr", "/sepa/"));
ensureAlt("es/fichero-sepa/index.html", "de", abs("de", "/sepa/"));

var sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
sw = sw.replace(/var CACHE = "[^"]+";/, 'var CACHE = "netmend-20261204a";');
if (sw.indexOf("/reconciliar/") < 0) {
  sw = sw.replace('"/manifest.webmanifest",', '"/reconciliar/",\n  "/reconciliar/index.html",\n  "/reconciliar/match.js",\n  "/reconciliar/app.js",\n  "/reconciliar/sample/faturas-exemplo.csv",\n  "/reconciliar/sample/extrato-exemplo.csv",\n  "/en/reconciliar/",\n  "/en/reconciliar/index.html",\n  "/manifest.webmanifest",');
}
fs.writeFileSync(path.join(root, "sw.js"), sw);

var red = fs.readFileSync(path.join(root, "_redirects"), "utf8");
red = red.replace(/Language=fr,de,/g, "Language=");
red = red.replace("/tools/  /en/tools/  302!  Language=es\n/tools/  /en/tools/  302!  Country=es\n",
  "/tools/  /es/tools/  302!  Language=es\n/tools/  /es/tools/  302!  Country=es\n/tools/  /fr/tools/  302!  Language=fr\n/tools/  /fr/tools/  302!  Country=fr\n/tools/  /de/tools/  302!  Language=de\n/tools/  /de/tools/  302!  Country=de,at\n");
red = red.replace("/  /en/  302!  Language=en\n",
  "/  /fr/  302!  Language=fr\n/  /fr/  302!  Country=fr\n/  /de/  302!  Language=de\n/  /de/  302!  Country=de,at\n/  /en/  302!  Language=en\n");
["statement", "statement-to-csv", "excel-functions", "efatura", "formula", "guides", "chat-pdf"].forEach(function (slug) {
  var a = "/" + slug + "/  /en/" + slug + "/  302!  Language=es\n";
  var b = "/" + slug + "/  /es/" + slug + "/  302!  Language=es\n";
  if (red.indexOf(a) >= 0) red = red.replace(a, b);
});
if (red.indexOf("/recibos-verdes/  /es/recibos-verdes/") < 0) {
  red = red.replace("/recibos-verdes/  /en/recibos-verdes/  302!  Language=es\n", "/recibos-verdes/  /es/recibos-verdes/  302!  Language=es\n");
}
fs.writeFileSync(path.join(root, "_redirects"), red);

function walk(dir, acc) {
  fs.readdirSync(dir).forEach(function (name) {
    if (name === "node_modules" || name === ".git") return;
    var p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, acc);
    else if (name.endsWith(".html")) acc.push(p);
  });
}
var htmlFiles = [];
walk(root, htmlFiles);
var priceRe = /,?\s*\{"@type":\s*"Offer",\s*"price":\s*"(?!0")[^"]*"[^}]*\}/g;
htmlFiles.forEach(function (file) {
  var html = fs.readFileSync(file, "utf8");
  var next = html.replace(priceRe, "");
  next = next.replace(/\[(\s*),/, "[");
  if (next !== html) fs.writeFileSync(file, next);
});

var st = path.join(root, "en/statement/index.html");
var sth = fs.readFileSync(st, "utf8");
sth = sth.replace("<h2> one-time vs –29/month elsewhere</h2>", "<h2>The converter stays in the browser</h2>");
sth = sth.replace("Typical subscription converters charge –29 a month. Statement Pro is one payment of . The default converter still runs in your browser.", "The default converter runs in this browser. Optional steps that use the network are described beside the form. This page does not show a price.");
fs.writeFileSync(st, sth);

var paths = ["/", "/tools/", "/reconciliar/", "/statement/", "/statement-to-csv/", "/excel-functions/", "/efatura/", "/formula/", "/chat-pdf/", "/guides/", "/sepa/", "/recibos-verdes/", "/recibos-verdes/declaracao-trimestral/", "/recibos-verdes/irs-anexo-b/"];
Object.keys(OTHERS).forEach(function (slug) { paths.push("/" + slug + "/"); });
var sm = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
paths.forEach(function (p) {
  ["pt", "en", "es", "fr", "de"].forEach(function (code) {
    var loc = abs(code, p);
    if (sm.indexOf("<loc>" + loc + "</loc>") >= 0) return;
    var links = ["pt", "en", "es", "fr", "de"].map(function (c) {
      return '<xhtml:link rel="alternate" hreflang="' + HREFLANG[c] + '" href="' + abs(c, p) + '"/>';
    }).join("") + '<xhtml:link rel="alternate" hreflang="x-default" href="' + abs("pt", p) + '"/>';
    sm = sm.replace("</urlset>", "<url><loc>" + loc + "</loc>" + links + "</url>\n</urlset>");
  });
});
fs.writeFileSync(path.join(root, "sitemap.xml"), sm);
console.log("pages written");
