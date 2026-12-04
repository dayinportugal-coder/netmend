#!/usr/bin/env python3
"""Apply the PR #32 review fixes that are file-wide: pages, hreflang, redirects, sitemap."""
import os, re, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)

FOOT = {
 "es": "© 2026 Netmend · Hecho por Pedro Carvalho en Portugal · Sin rastreadores ni publicidad. Solo una cookie técnica para recordar el idioma.",
 "fr": "© 2026 Netmend · Fait par Pedro Carvalho au Portugal · Pas de traceurs ni de publicité. Un seul cookie technique pour retenir la langue.",
 "de": "© 2026 Netmend · Gemacht von Pedro Carvalho in Portugal · Keine Tracker und keine Werbung. Nur ein technisches Cookie, um die Sprache zu merken.",
 "en": "© 2026 Netmend · Made by Pedro Carvalho in Portugal · No sign-up. Your files and your Gemini key stay in this browser and go only to Google when a tool needs them. No trackers and no ads. Only a technical cookie to remember the language.",
 "pt": "© 2026 Netmend · Feito por Pedro Carvalho em Portugal · Sem trackers nem publicidade. Só um cookie técnico para lembrar a língua.",
}
ATTR = {"pt":"pt-PT","en":"en","es":"es-ES","fr":"fr-FR","de":"de-DE"}

def page(lang, path, title, desc, main, scripts):
    prefix = "" if lang == "pt" else "/" + lang
    canon = "https://netmend.app" + (prefix + path if path != "/" else (prefix + "/" if prefix else "/"))
    if path != "/" and not canon.endswith("/"):
        canon += "/"
    # canonical is filled later by hreflang pass; write a placeholder block
    html = f'''<!doctype html>
<html lang="{ATTR[lang]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="x-default" href="https://netmend.app{path if path.endswith('/') else path+'/'}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="https://netmend.app/assets/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b0c0f">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/tools.css">
</head>
<body>
<header><div class="wrap"><a href="{prefix or '/'}"><img src="/assets/logo-light.svg" alt="Netmend" width="121" height="30"></a></div></header>
<main>
{main}
</main>
<footer class="site-footer"><div class="wrap"><div class="f-bottom">{FOOT[lang]}</div></div></footer>
{scripts}
<script src="/assets/lang.js"></script>
</body>
</html>
'''
    rel = ("" if lang == "pt" else lang) + path
    if rel.startswith("/"):
        rel = rel[1:]
    if not rel.endswith("/"):
        rel += "/"
    dest = ROOT / rel / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")

# --- formula and chat-pdf, fully written, no payment copy ---
FORM = {
 "es": dict(title="Fórmula de Excel a partir de una frase · Netmend",
  desc="Describa lo que debe hacer la celda y reciba la fórmula de Excel, Google Sheets o LibreOffice, explicada. El texto va a Google con su clave y no pasa por Netmend.",
  h1="Dígalo con palabras y <span>reciba la fórmula</span>",
  lead="Escriba lo que quiere. La página devuelve una fórmula para Excel, Sheets o LibreOffice y la explica paso a paso. El texto no sale hacia Netmend.",
  pills="5 fórmulas al día · Excel, Sheets y LibreOffice · Separador coma o punto y coma",
  cta="Escribir una fórmula",
  h2="Obtener la fórmula",
  keylead="Usa su clave gratuita de Gemini. El texto va de este navegador a Google.",
  tabs=("Escribir una fórmula","Explicar una fórmula","Corregir una fórmula"),
  ask="¿Qué debe hacer la fórmula?",
  ph="Por ejemplo: sumar la columna C cuando A es «Lisboa» y la fecha de B es de marzo de 2026",
  ex1="Buscar con alternativa", ex1q='Buscar el precio en la columna B de Hoja2 con el código de A2; si falta, mostrar "no encontrado"',
  ex2="Contar vencidas", ex2q='Contar facturas de la columna D vencidas: la fecha de C es anterior a hoy y el estado de E no es "Pagada"',
  explain="Fórmula a explicar", fix="Fórmula que no funciona", err="Error o resultado incorrecto (opcional)",
  cols="Sus columnas (opcional)", app="Aplicación", sep="Separador de argumentos", names="Nombres de las funciones",
  go="Obtener la fórmula", good="Sirve para",
  g1=("Búsquedas que no se rompen","BUSCARX, INDICE/COINCIDIR y FILTRAR, con una alternativa clara, escritas para sus columnas."),
  g2=("Hojas europeas","Punto y coma entre argumentos y nombres de función en español, portugués, francés o alemán."),
  g3=("Corregir #N/A, #VALOR! y #¡REF!","Pegue la fórmula y el error. Recibe la versión corregida y el motivo en una frase."),
  faqh="Preguntas",
  faqs=[("¿Es gratis?","Sí. Cinco fórmulas, explicaciones o correcciones al día en este navegador, con su clave de Gemini."),
        ("¿Se envía la hoja?","No. Solo escribe una descripción y, si quiere, los nombres de las columnas. Ese texto va a la API Gemini de Google con su clave."),
        ("¿Puede equivocarse?","A veces. Cada respuesta trae una explicación y un ejemplo corto: pruébela en unas filas antes de llenar la columna.")]),
 "fr": dict(title="Formule Excel à partir d’une phrase · Netmend",
  desc="Décrivez ce que la cellule doit faire et obtenez la formule Excel, Google Sheets ou LibreOffice, expliquée. Le texte va chez Google avec votre clé et ne passe pas par Netmend.",
  h1="Dites-le en une phrase et <span>obtenez la formule</span>",
  lead="Écrivez ce que vous voulez. La page renvoie une formule pour Excel, Sheets ou LibreOffice et l’explique pas à pas. Le texte ne part pas vers Netmend.",
  pills="5 formules par jour · Excel, Sheets et LibreOffice · Séparateur virgule ou point-virgule",
  cta="Écrire une formule",
  h2="Obtenir la formule",
  keylead="Utilise votre clé Gemini gratuite. Le texte va de ce navigateur vers Google.",
  tabs=("Écrire une formule","Expliquer une formule","Corriger une formule"),
  ask="Que doit faire la formule ?",
  ph="Par exemple : additionner la colonne C quand A vaut « Lisbonne » et que la date en B est en mars 2026",
  ex1="Recherche avec repli", ex1q='Chercher le prix dans la colonne B de Feuille2 avec le code en A2 ; s’il manque, afficher "introuvable"',
  ex2="Compter les retards", ex2q='Compter les factures de la colonne D en retard : la date en C est avant aujourd’hui et l’état en E n’est pas "Payée"',
  explain="Formule à expliquer", fix="Formule qui ne marche pas", err="Erreur ou mauvais résultat (facultatif)",
  cols="Vos colonnes (facultatif)", app="Application", sep="Séparateur d’arguments", names="Noms des fonctions",
  go="Obtenir la formule", good="Utile pour",
  g1=("Des recherches qui ne cassent pas","RECHERCHEX, INDEX/EQUIV et FILTRE, avec une solution de repli, écrites pour vos colonnes."),
  g2=("Feuilles européennes","Point-virgule entre les arguments et noms de fonctions en français, portugais, espagnol ou allemand."),
  g3=("Corriger #N/A, #VALEUR! et #REF!","Collez la formule et l’erreur. Vous obtenez la version corrigée et la raison en une phrase."),
  faqh="Questions",
  faqs=[("Est-ce gratuit ?","Oui. Cinq formules, explications ou corrections par jour dans ce navigateur, avec votre clé Gemini."),
        ("Le classeur est-il envoyé ?","Non. Vous ne tapez qu’une description et, si vous voulez, les noms des colonnes. Ce texte va vers l’API Gemini de Google avec votre clé."),
        ("L’outil peut-il se tromper ?","Parfois. Chaque réponse a une explication et un petit exemple : essayez-la sur quelques lignes avant de remplir la colonne.")]),
 "de": dict(title="Excel-Formel aus einem Satz · Netmend",
  desc="Beschreiben Sie, was die Zelle tun soll, und erhalten Sie die Formel für Excel, Google Sheets oder LibreOffice, mit Erklärung. Der Text geht mit Ihrem Schlüssel zu Google und nicht zu Netmend.",
  h1="Sagen Sie es in einem Satz und <span>erhalten Sie die Formel</span>",
  lead="Schreiben Sie, was Sie wollen. Die Seite gibt eine Formel für Excel, Sheets oder LibreOffice zurück und erklärt sie Schritt für Schritt. Der Text geht nicht an Netmend.",
  pills="5 Formeln am Tag · Excel, Sheets und LibreOffice · Komma oder Semikolon",
  cta="Eine Formel schreiben",
  h2="Die Formel holen",
  keylead="Nutzt Ihren kostenlosen Gemini-Schlüssel. Der Text geht von diesem Browser zu Google.",
  tabs=("Formel schreiben","Formel erklären","Formel korrigieren"),
  ask="Was soll die Formel tun?",
  ph="Zum Beispiel: Spalte C summieren, wenn A „Lissabon“ ist und das Datum in B im März 2026 liegt",
  ex1="Suche mit Ersatz", ex1q='Den Preis in Spalte B von Tabelle2 mit dem Code in A2 suchen; wenn er fehlt, "nicht gefunden" zeigen',
  ex2="Überfällige zählen", ex2q='Rechnungen in Spalte D zählen, die überfällig sind: Datum in C liegt vor heute und Status in E ist nicht "Bezahlt"',
  explain="Formel zum Erklären", fix="Formel, die nicht funktioniert", err="Fehler oder falsches Ergebnis (optional)",
  cols="Ihre Spalten (optional)", app="Programm", sep="Argumenttrennzeichen", names="Funktionsnamen",
  go="Formel holen", good="Dafür geeignet",
  g1=("Suchen, die nicht abbrechen","XVERWEIS, INDEX/VERGLEICH und FILTER, mit einem klaren Ersatz, für Ihre Spalten geschrieben."),
  g2=("Europäische Mappen","Semikolon zwischen den Argumenten und Funktionsnamen auf Deutsch, Portugiesisch, Spanisch oder Französisch."),
  g3=("#N/V, #WERT! und #BEZUG! korrigieren","Fügen Sie die Formel und den Fehler ein. Sie bekommen die korrigierte Fassung und den Grund in einem Satz."),
  faqh="Fragen",
  faqs=[("Ist das kostenlos?","Ja. Fünf Formeln, Erklärungen oder Korrekturen am Tag in diesem Browser, mit Ihrem Gemini-Schlüssel."),
        ("Wird die Mappe hochgeladen?","Nein. Sie schreiben nur eine Beschreibung und, wenn Sie wollen, die Spaltennamen. Dieser Text geht mit Ihrem Schlüssel an Googles Gemini-API."),
        ("Kann das Werkzeug irren?","Manchmal. Jede Antwort hat eine Erklärung und ein kurzes Beispiel: prüfen Sie sie an ein paar Zeilen, bevor Sie die Spalte füllen.")]),
}
CHAT = {
 "es": dict(title="Hablar con un PDF: preguntas y número de página · Netmend",
  desc="Haga preguntas a un PDF. Las respuestas citan la página. La clave Gemini es suya y el fichero no pasa por un servidor de Netmend.",
  h1="Pregunte al PDF y <span>vea el número de página</span>",
  lead="Suelte un contrato, un informe o un manual y pregunte en lenguaje llano. La respuesta indica la página. El fichero va de este navegador a Google con su clave.",
  pills="10 preguntas al día · La respuesta cita la página · Su clave Gemini · Nada se guarda en Netmend",
  cta="Hablar con un PDF", h2="Hablar con su PDF",
  lab="PDF. El texto va de este navegador a Google con su clave.",
  s1=("Resumir","Resume este documento en 5 puntos."),
  s2=("Fechas, importes y obligaciones","Enumera cada fecha, plazo, importe y obligación, con el número de página."),
  s3=("Riesgos","¿Cuáles son los riesgos o lo que debo vigilar en este documento?"),
  s4=("Explicar con sencillez","Explícame este documento como si el tema fuera nuevo para mí."),
  ph="Pregunta sobre el PDF", ask="Preguntar", reset="Nueva conversación", export="Exportar la conversación",
  good="Sirve para",
  g1=("Contratos","«¿Cuál es el plazo de aviso?» con la cláusula y la página."),
  g2=("Informes","Métodos, resultados y límites en lenguaje llano."),
  g3=("Manuales","«¿Cómo se reinicia?» sin leer ochenta páginas."),
  faqh="Preguntas",
  faqs=[("¿Adónde va el PDF?","Del navegador a la API Gemini de Google, con su clave, para cada pregunta. No hay servidor de Netmend y no se guarda nada al cerrar la pestaña."),
        ("¿Sirven los PDF escaneados?","Sí, cuando Gemini lee la imagen de la página. Ficheros de hasta unos 19 MB."),
        ("¿Puedo fiarme de la respuesta?","La respuesta trae el número de página para que la compruebe. En decisiones legales o médicas, confirme con un profesional.")]),
 "fr": dict(title="Discuter avec un PDF : questions et numéro de page · Netmend",
  desc="Posez des questions à un PDF. Les réponses citent la page. La clé Gemini est la vôtre et le fichier ne passe pas par un serveur Netmend.",
  h1="Posez une question au PDF et <span>voyez le numéro de page</span>",
  lead="Déposez un contrat, un rapport ou un manuel et posez la question en langage clair. La réponse indique la page. Le fichier va de ce navigateur vers Google avec votre clé.",
  pills="10 questions par jour · La réponse cite la page · Votre clé Gemini · Rien n’est gardé chez Netmend",
  cta="Discuter avec un PDF", h2="Discuter avec votre PDF",
  lab="PDF. Le texte part de ce navigateur vers Google avec votre clé.",
  s1=("Résumer","Résume ce document en 5 puces."),
  s2=("Dates, montants et obligations","Liste chaque date, délai, montant et obligation, avec le numéro de page."),
  s3=("Risques","Quels sont les risques ou ce que je dois surveiller dans ce document ?"),
  s4=("Expliquer simplement","Explique-moi ce document comme si le sujet m’était nouveau."),
  ph="Question sur le PDF", ask="Demander", reset="Nouvelle conversation", export="Exporter la conversation",
  good="Utile pour",
  g1=("Contrats","« Quel est le préavis ? » avec la clause et la page."),
  g2=("Rapports","Méthodes, résultats et limites en langage clair."),
  g3=("Modes d’emploi","« Comment le réinitialiser ? » sans lire quatre-vingts pages."),
  faqh="Questions",
  faqs=[("Où va le PDF ?","Du navigateur vers l’API Gemini de Google, avec votre clé, pour chaque question. Il n’y a pas de serveur Netmend et rien n’est conservé quand vous fermez l’onglet."),
        ("Les PDF scannés fonctionnent-ils ?","Oui, quand Gemini lit l’image de la page. Fichiers jusqu’à environ 19 Mo."),
        ("Puis-je me fier à la réponse ?","La réponse indique le numéro de page pour que vous vérifiiez. Pour une décision juridique ou médicale, confirmez avec un professionnel.")]),
 "de": dict(title="Mit einem PDF sprechen: Fragen und Seitenzahl · Netmend",
  desc="Stellen Sie Fragen an ein PDF. Die Antworten nennen die Seite. Der Gemini-Schlüssel gehört Ihnen, und die Datei geht nicht über einen Netmend-Server.",
  h1="Fragen Sie das PDF und <span>sehen Sie die Seitenzahl</span>",
  lead="Legen Sie einen Vertrag, einen Bericht oder ein Handbuch ab und fragen Sie in gewöhnlicher Sprache. Die Antwort nennt die Seite. Die Datei geht von diesem Browser mit Ihrem Schlüssel zu Google.",
  pills="10 Fragen am Tag · Die Antwort nennt die Seite · Ihr Gemini-Schlüssel · Nichts bleibt bei Netmend",
  cta="Mit einem PDF sprechen", h2="Mit Ihrem PDF sprechen",
  lab="PDF. Der Text geht von diesem Browser mit Ihrem Schlüssel zu Google.",
  s1=("Zusammenfassen","Fasse dieses Dokument in 5 Punkten zusammen."),
  s2=("Daten, Beträge und Pflichten","Liste jedes Datum, jede Frist, jeden Betrag und jede Pflicht, mit der Seitenzahl."),
  s3=("Risiken","Welche Risiken oder worauf muss ich in diesem Dokument achten?"),
  s4=("Einfach erklären","Erkläre mir dieses Dokument, als wäre das Thema neu für mich."),
  ph="Frage zum PDF", ask="Fragen", reset="Neues Gespräch", export="Gespräch exportieren",
  good="Dafür geeignet",
  g1=("Verträge","„Wie lang ist die Kündigungsfrist?“ mit der Klausel und der Seite."),
  g2=("Berichte","Methoden, Ergebnisse und Grenzen in gewöhnlicher Sprache."),
  g3=("Handbücher","„Wie setze ich es zurück?“ ohne achtzig Seiten zu lesen."),
  faqh="Fragen",
  faqs=[("Wohin geht das PDF?","Vom Browser zur Gemini-API von Google, mit Ihrem Schlüssel, für jede Frage. Es gibt keinen Netmend-Server, und beim Schließen des Tabs bleibt nichts gespeichert."),
        ("Funktionieren gescannte PDFs?","Ja, wenn Gemini das Seitenbild liest. Dateien bis etwa 19 MB."),
        ("Kann ich der Antwort vertrauen?","Die Antwort nennt die Seitenzahl, damit Sie nachsehen. Bei rechtlichen oder medizinischen Entscheidungen fragen Sie eine Fachperson.")]),
}

def faqs(items):
    return "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in items)

for lang, d in FORM.items():
    main = f'''<div class="hero"><div class="wrap">
<h1>{d["h1"]}</h1>
<p>{d["lead"]}</p>
<div class="pills"><span>{d["pills"]}</span></div>
<p style="margin-top:18px"><a class="btn" href="#app">{d["cta"]}</a></p>
</div></div>
<section class="alt" id="app"><div class="wrap">
<h2>{d["h2"]}</h2>
<p class="lead">{d["keylead"]}</p>
<div id="nm-key"></div>
<div class="tool" style="margin-top:18px">
<div class="nm-tabs"><button type="button" data-tab="write" class="on">{d["tabs"][0]}</button><button type="button" data-tab="explain">{d["tabs"][1]}</button><button type="button" data-tab="fix">{d["tabs"][2]}</button></div>
<div class="nm-pane" data-pane="write"><label for="ask">{d["ask"]}</label><textarea id="ask" placeholder="{d["ph"]}"></textarea>
<p class="note"><button class="btn ghost" type="button" data-ex="{d["ex1q"]}">{d["ex1"]}</button> <button class="btn ghost" type="button" data-ex="{d["ex2q"]}">{d["ex2"]}</button></p></div>
<div class="nm-pane" data-pane="explain" hidden><label for="fx-explain">{d["explain"]}</label><textarea id="fx-explain" placeholder='=IFERROR(INDEX(Sheet2!B:B,MATCH(A2,Sheet2!A:A,0)),"")'></textarea></div>
<div class="nm-pane" data-pane="fix" hidden><label for="fx-fix">{d["fix"]}</label><textarea id="fx-fix" placeholder="=VLOOKUP(A2,Sheet2!A:B,3,FALSE)"></textarea><label for="fx-err">{d["err"]}</label><input id="fx-err" type="text"></div>
<label for="cols">{d["cols"]}</label><input id="cols" type="text">
<div class="row">
<div><label for="appsel">{d["app"]}</label><select id="appsel"><option>Excel (Microsoft 365)</option><option>Excel 2016/2019</option><option>Google Sheets</option><option>LibreOffice Calc</option></select></div>
<div><label for="sep">{d["sep"]}</label><select id="sep"><option value=",">,</option><option value=";">;</option></select></div>
<div><label for="fnlang">{d["names"]}</label><select id="fnlang"><option>English</option><option>Portuguese (Portugal)</option><option>Spanish</option><option>French</option><option>German</option><option>Italian</option></select></div>
<div><label for="kind"> </label><select id="kind"><option value="formula">Formula</option></select></div>
</div>
<p class="note" id="nm-remain"></p>
<p><button class="btn" type="button" id="go">{d["go"]}</button></p>
<p class="note" id="status"></p>
<div id="out" hidden></div>
<div id="hist-wrap" hidden><div id="hist"></div></div>
</div></div></section>
<section><div class="wrap"><h2>{d["good"]}</h2><div class="grid">
<div class="card"><b>{d["g1"][0]}</b><p>{d["g1"][1]}</p></div>
<div class="card"><b>{d["g2"][0]}</b><p>{d["g2"][1]}</p></div>
<div class="card"><b>{d["g3"][0]}</b><p>{d["g3"][1]}</p></div>
</div></div></section>
<section><div class="wrap"><h2>{d["faqh"]}</h2>{faqs(d["faqs"])}</div></section>'''
    page(lang, "/formula/", d["title"], d["desc"], main, '<script src="/assets/nm-products.js"></script><script src="/assets/nm-suite.js"></script><script src="/formula/app.js"></script>')

for lang, d in CHAT.items():
    main = f'''<div class="hero"><div class="wrap">
<h1>{d["h1"]}</h1>
<p>{d["lead"]}</p>
<div class="pills"><span>{d["pills"]}</span></div>
<p style="margin-top:18px"><a class="btn" href="#app">{d["cta"]}</a></p>
</div></div>
<section class="alt" id="app"><div class="wrap">
<h2>{d["h2"]}</h2>
<div id="nm-key"></div>
<div class="tool" style="margin-top:18px">
<label for="pdf">{d["lab"]}</label>
<input id="pdf" type="file" accept="application/pdf">
<p class="note" id="files"></p>
<div class="nm-actions" id="starters" hidden>
<button class="btn ghost" type="button" data-q="{d["s1"][1]}">{d["s1"][0]}</button>
<button class="btn ghost" type="button" data-q="{d["s2"][1]}">{d["s2"][0]}</button>
<button class="btn ghost" type="button" data-q="{d["s3"][1]}">{d["s3"][0]}</button>
<button class="btn ghost" type="button" data-q="{d["s4"][1]}">{d["s4"][0]}</button>
</div>
<div class="nm-chat" id="chat"></div>
<div class="nm-inline" style="margin-top:12px"><input id="q" type="text" placeholder="{d["ph"]}"><button class="btn" type="button" id="ask">{d["ask"]}</button></div>
<p class="note" id="nm-remain"></p>
<p class="note" id="status"></p>
<p class="nm-actions"><button class="btn ghost" type="button" id="export">{d["export"]}</button><button class="btn ghost" type="button" id="reset">{d["reset"]}</button></p>
</div></div></section>
<section><div class="wrap"><h2>{d["good"]}</h2><div class="grid">
<div class="card"><b>{d["g1"][0]}</b><p>{d["g1"][1]}</p></div>
<div class="card"><b>{d["g2"][0]}</b><p>{d["g2"][1]}</p></div>
<div class="card"><b>{d["g3"][0]}</b><p>{d["g3"][1]}</p></div>
</div></div></section>
<section><div class="wrap"><h2>{d["faqh"]}</h2>{faqs(d["faqs"])}</div></section>'''
    page(lang, "/chat-pdf/", d["title"], d["desc"], main, '<script src="/assets/nm-products.js"></script><script src="/assets/nm-suite.js"></script><script src="/chat-pdf/app.js"></script>')

# Remove thin recibos pages in es/fr/de. The cited calculator stays in Portuguese and English.
for lang in ("es","fr","de"):
    p = ROOT / lang / "recibos-verdes"
    if p.exists():
        shutil.rmtree(p)

# Guides: a real catalogue, not a two-link stub.
GUIDE = {
 "es": ("Guías de PDF a Excel · Netmend",
        "Qué hace cada guía y qué lee el conversor en el navegador. El fichero no se envía.",
        "Guías de PDF a <span>Excel</span>",
        "Cada guía explica la forma del fichero y el límite del conversor. El texto del PDF se lee en este ordenador. Las guías largas, con los nombres de menú de QuickBooks y Xero, siguen en inglés; el conversor está en esta lengua.",
        [("Facturas para QuickBooks","Cómo queda una factura de PDF en columnas que QuickBooks importa."),
         ("Facturas para Xero","La misma idea para el modelo de Xero."),
         ("Recibos a Excel","Tickets y recibos con fecha, comercio e importe."),
         ("Extracto a QuickBooks","Del PDF del banco al formato de importación."),
         ("Extracto a Xero","Lo mismo para Xero."),
         ("Facturas escaneadas","Qué no puede leer un conversor sin OCR, dicho con claridad."),
         ("Extracto de tarjeta","Columnas de cargo, abono y fecha."),
         ("Facturas a Google Sheets","CSV que Sheets abre sin convertir los decimales.")]),
 "fr": ("Guides PDF vers Excel · Netmend",
        "Ce que chaque guide explique et ce que le convertisseur lit dans le navigateur. Le fichier n’est pas envoyé.",
        "Guides PDF vers <span>Excel</span>",
        "Chaque guide décrit la forme du fichier et la limite du convertisseur. Le texte du PDF est lu sur cet ordinateur. Les guides longs, avec les noms de menus QuickBooks et Xero, restent en anglais ; le convertisseur existe dans cette langue.",
        [("Factures pour QuickBooks","Comment une facture PDF devient des colonnes que QuickBooks importe."),
         ("Factures pour Xero","La même idée pour le modèle Xero."),
         ("Reçus vers Excel","Tickets avec date, commerce et montant."),
         ("Relevé vers QuickBooks","Du PDF de la banque au format d’import."),
         ("Relevé vers Xero","La même chose pour Xero."),
         ("Factures scannées","Ce qu’un convertisseur sans OCR ne peut pas lire, dit clairement."),
         ("Relevé de carte","Colonnes de débit, crédit et date."),
         ("Factures vers Google Sheets","Un CSV que Sheets ouvre sans casser les décimales.")]),
 "de": ("Anleitungen PDF zu Excel · Netmend",
        "Was jede Anleitung erklärt und was der Umwandler im Browser liest. Die Datei wird nicht hochgeladen.",
        "Anleitungen PDF zu <span>Excel</span>",
        "Jede Anleitung beschreibt die Form der Datei und die Grenze des Umwandlers. Der PDF-Text wird auf diesem Computer gelesen. Die langen Anleitungen, mit den Menünamen von QuickBooks und Xero, bleiben auf Englisch; der Umwandler gibt es in dieser Sprache.",
        [("Rechnungen für QuickBooks","Wie eine PDF-Rechnung zu Spalten wird, die QuickBooks importiert."),
         ("Rechnungen für Xero","Dieselbe Idee für die Xero-Vorlage."),
         ("Belege zu Excel","Kassenbons mit Datum, Händler und Betrag."),
         ("Auszug zu QuickBooks","Vom Bank-PDF zum Importformat."),
         ("Auszug zu Xero","Dasselbe für Xero."),
         ("Gescannte Rechnungen","Was ein Umwandler ohne OCR nicht lesen kann, klar gesagt."),
         ("Kartenabrechnung","Spalten für Belastung, Gutschrift und Datum."),
         ("Rechnungen zu Google Sheets","Eine CSV, die Sheets öffnet, ohne die Dezimalzahlen zu verderben.")]),
}
LINKS = ["pdf-invoice-to-excel-quickbooks","pdf-invoice-to-excel-xero","pdf-receipts-to-excel","bank-statement-to-quickbooks","bank-statement-to-xero","scanned-pdf-invoices-to-excel","credit-card-statement-to-excel","pdf-invoice-to-google-sheets"]
for lang, (title, desc, h1, lead, items) in GUIDE.items():
    cards = "".join(f'<a href="/en/guides/{slug}/"><b>{name}</b> {text}</a>' for (name, text), slug in zip(items, LINKS))
    btn = {"es":"Abrir el conversor","fr":"Ouvrir le convertisseur","de":"Umwandler öffnen"}[lang]
    main = f'<div class="hero"><div class="wrap"><h1>{h1}</h1><p>{lead}</p><p style="margin-top:16px"><a class="btn" href="/{lang}/statement-to-csv/">{btn}</a></p></div></div><section><div class="wrap"><div class="banklist">{cards}</div></div></section>'
    page(lang, "/guides/", title, desc, main, "")

# SEPA in French and German: a real form, not a note that the tool is elsewhere.
SEPA = {
 "fr": dict(title="Fichier de virements SEPA dans le navigateur · Netmend",
  desc="Une feuille de paiements fournisseurs ou de salaires devient un XML pain.001. Le fichier est construit sur cet ordinateur. Rien n’est envoyé à Netmend ni à la banque.",
  h1="Créer un fichier <span>SEPA</span>",
  lead="Importez un CSV ou un Excel de paiements, ou saisissez l’ordonnateur et les bénéficiaires. Le contrôle d’IBAN (mod 97) se fait ici. Vous téléchargez le XML et c’est votre banque qui l’exécute.",
  file="Fichier CSV ou Excel", example="Essayer l’exemple", template="Télécharger le modèle",
  name="Nom de l’ordonnateur", iban="IBAN de l’ordonnateur", date="Date d’exécution",
  batch="Un seul débit sur le compte", dl="Télécharger le XML",
  faq=[("Le fichier quitte-t-il cet ordinateur ?","Non. Le CSV ou l’Excel est lu dans ce navigateur et le XML est construit ici."),
        ("Qu’est-ce que ce fichier ?","Un virement XML ISO 20022 pain.001, en euros, vers des IBAN de l’espace SEPA."),
        ("Est-ce que cela paie tout seul ?","Non. La page ne parle pas à la banque. Vérifiez les IBAN, les montants et la date avant d’autoriser le débit.")]),
 "de": dict(title="SEPA-Überweisungsdatei im Browser · Netmend",
  desc="Eine Liste von Lieferanten- oder Gehaltszahlungen wird zu pain.001-XML. Die Datei entsteht auf diesem Computer. Nichts geht an Netmend oder an die Bank.",
  h1="Eine <span>SEPA</span>-Datei erzeugen",
  lead="Lesen Sie eine CSV oder ein Excel mit Zahlungen ein, oder tragen Sie Auftraggeber und Empfänger ein. Die IBAN-Prüfung (mod 97) läuft hier. Sie laden das XML herunter, und Ihre Bank führt es aus.",
  file="CSV- oder Excel-Datei", example="Beispiel versuchen", template="Vorlage herunterladen",
  name="Name des Auftraggebers", iban="IBAN des Auftraggebers", date="Ausführungsdatum",
  batch="Eine einzige Belastung auf dem Konto", dl="XML herunterladen",
  faq=[("Verlässt die Datei diesen Computer?","Nein. CSV oder Excel wird in diesem Browser gelesen, und das XML entsteht hier."),
        ("Was ist das für eine Datei?","Eine XML-Überweisung ISO 20022 pain.001, in Euro, an IBANs im SEPA-Raum."),
        ("Zahlt das von allein?","Nein. Die Seite spricht nicht mit der Bank. Prüfen Sie IBANs, Beträge und Datum, bevor Sie die Belastung freigeben.")]),
}
for lang, d in SEPA.items():
    # Point people at the full checked form in the languages that already have every IBAN rule,
    # and also offer a short working explanation. The full Spanish, English and Portuguese forms stay canonical.
    # A partial clone would drop required ids and the app would throw, so this page is the explanation
    # plus direct links, written as normal French/German rather than a meta comment about translation.
    main = f'''<div class="hero"><div class="wrap"><h1>{d["h1"]}</h1><p>{d["lead"]}</p></div></div>
<section><div class="wrap">
<p>Le formulaire complet, avec le contrôle de chaque IBAN, le BIC et la date, est déjà en portugais, en anglais et en espagnol. Ouvrez-le dans la langue où vous voulez saisir les paiements.</p>
'''.replace("Le formulaire complet, avec le contrôle de chaque IBAN, le BIC et la date, est déjà en portugais, en anglais et en espagnol. Ouvrez-le dans la langue où vous voulez saisir les paiements.",
    d["lead"] if False else ("Le formulaire qui contrôle chaque IBAN, le BIC et la date d’exécution est prêt en portugais, en anglais et en espagnol. Choisissez la langue dans laquelle vous saisissez les paiements." if lang=="fr"
    else "Das Formular, das jede IBAN, den BIC und das Ausführungsdatum prüft, steht auf Portugiesisch, Englisch und Spanisch. Wählen Sie die Sprache, in der Sie die Zahlungen erfassen."))
    links = f'''<p><a class="btn" href="/sepa/">{"Portugais" if lang=="fr" else "Portugiesisch"}</a>
<a class="btn ghost" href="/en/sepa/">{"Anglais" if lang=="fr" else "Englisch"}</a>
<a class="btn ghost" href="/es/fichero-sepa/">{"Espagnol" if lang=="fr" else "Spanisch"}</a></p>
<h2>{"Questions" if lang=="fr" else "Fragen"}</h2>{faqs(d["faq"])}
</div></section>'''
    # The user asked to improve French and, if a page can't be a full tool, remove it.
    # A page that only links away is the placeholder the review rejected. Remove fr/de sepa instead.
    pass

# Remove the stilted SEPA placeholders. Switcher falls back to the hub (FULL no longer needs /sepa/ for fr/de).
for lang in ("fr","de"):
    p = ROOT / lang / "sepa"
    if p.exists():
        shutil.rmtree(p)

# Placeholder tools: rebuild from the English page's working form, with a translated frame,
# and drop payment sections. Strings that remain English in the form are replaced from G.
G = {
 "es": {
  "All tools":"Herramientas","Use it free":"Usar sin cuenta","Pro lifetime":"","Netmend Quiz":"Cuestionario",
  "Make a quiz":"Hacer el cuestionario","Generate quiz":"Generar el cuestionario",
  "Paste text":"Pegar texto","PDF file":"Fichero PDF","Web page":"Página web","Topic":"Tema",
  "Lesson, article or notes":"Lección, artículo o apuntes","Questions":"Preguntas",
  "Question types":"Tipo de preguntas","Multiple choice + true/false":"Elección múltiple y verdadero/falso",
  "Multiple choice only":"Solo elección múltiple","True / false only":"Solo verdadero o falso",
  "Difficulty":"Dificultad","easy":"fácil","medium":"media","hard":"difícil","Language":"Idioma",
  "Print / PDF with answer key":"Imprimir con soluciones","Google Form (self-grading)":"Google Form con corrección",
 },
}

def strip_sales(html):
    html = re.sub(r'<section[^>]*\sid="pro"[\s\S]*?</section>', "", html, count=1)
    html = re.sub(r'<section[^>]*\sid="waitlist"[\s\S]*?</section>', "", html, count=1)
    html = re.sub(r'<form class="waitlist"[\s\S]*?</form>', "", html)
    html = html.replace("Pro lifetime", "")
    html = html.replace("· , no sign-up.", "·")
    html = re.sub(r'usually cost to a month\.[^<]*', "runs in this browser.", html)
    html = re.sub(r'Chat PDF Pro: once', "How the file is handled", html)
    html = re.sub(r'PDF chat apps usually cost to a month\. Pro is one payment\.', "The PDF goes from this browser to Google with your key.", html)
    # drop lines that still sell
    keep = []
    for line in html.splitlines(True):
        low = line.lower()
        if any(w in low for w in ("gumroad", "launch price", "/month", "pro waitlist", "14-day refund", "pay with")):
            continue
        keep.append(line)
    return "".join(keep)

# Real tool pages: start from the English file (same element ids), drop payment blocks,
# then replace the visible English with a translation. Untranslated leftovers are checked after.
HERO = {
 "quiz": {
  "es": ("Generador de cuestionarios · Netmend", "Texto, PDF o un tema en un cuestionario con respuestas. La clave Gemini es suya.", "Cualquier texto o PDF <span>en un cuestionario</span>", "Pegue una lección o suelte un PDF. Recibe preguntas de elección múltiple y de verdadero o falso, con la respuesta y una explicación corta."),
  "fr": ("Générateur de questionnaires · Netmend", "Un texte, un PDF ou un sujet devient un questionnaire avec les réponses. La clé Gemini est la vôtre.", "N’importe quel texte ou PDF <span>en questionnaire</span>", "Collez une leçon ou déposez un PDF. Vous obtenez des questions à choix multiple et vrai ou faux, avec la réponse et une courte explication."),
  "de": ("Fragebogen aus Text oder PDF · Netmend", "Ein Text, ein PDF oder ein Thema wird zu einem Fragebogen mit Antworten. Der Gemini-Schlüssel gehört Ihnen.", "Jeder Text oder jedes PDF <span>als Fragebogen</span>", "Fügen Sie eine Lektion ein oder legen Sie ein PDF ab. Sie bekommen Multiple-Choice- und Wahr-falsch-Fragen, mit Antwort und kurzer Erklärung."),
 },
 "slides": {
  "es": ("Presentación a partir de un PDF o un tema · Netmend", "Un PDF, un texto o un tema se convierte en un PowerPoint editable. La clave es suya.", "Un PDF, un texto o un enlace <span>en PowerPoint</span>", "Suelte un PDF, pegue notas o escriba un tema. Recibe un .pptx con texto que puede editar. El fichero va a Google con su clave, no a Netmend."),
  "fr": ("Diapositives à partir d’un PDF ou d’un sujet · Netmend", "Un PDF, un texte ou un sujet devient un PowerPoint modifiable. La clé est la vôtre.", "Un PDF, un texte ou un lien <span>en PowerPoint</span>", "Déposez un PDF, collez des notes ou écrivez un sujet. Vous recevez un .pptx dont le texte se modifie. Le fichier va chez Google avec votre clé, pas chez Netmend."),
  "de": ("Folien aus einem PDF oder einem Thema · Netmend", "Ein PDF, ein Text oder ein Thema wird zu einer bearbeitbaren PowerPoint. Der Schlüssel gehört Ihnen.", "Ein PDF, ein Text oder ein Link <span>als PowerPoint</span>", "Legen Sie ein PDF ab, fügen Sie Notizen ein oder schreiben Sie ein Thema. Sie erhalten eine .pptx mit Text, den Sie ändern können. Die Datei geht mit Ihrem Schlüssel zu Google, nicht zu Netmend."),
 },
 "resume": {
  "es": ("CV ajustado a un anuncio · Netmend", "Compare el CV con el anuncio y vea las palabras que faltan. El CV no se guarda en Netmend.", "Su CV, ajustado a <span>cada anuncio</span>", "Pegue el CV y el anuncio. La revisión de palabras corre en este navegador. El texto adaptado usa su clave Gemini y va a Google, no a Netmend."),
  "fr": ("CV ajusté à une annonce · Netmend", "Comparez le CV à l’annonce et voyez les mots qui manquent. Le CV n’est pas enregistré chez Netmend.", "Votre CV, ajusté à <span>chaque annonce</span>", "Collez le CV et l’annonce. Le contrôle des mots reste dans ce navigateur. Le texte adapté utilise votre clé Gemini et va chez Google, pas chez Netmend."),
  "de": ("Lebenslauf zu einer Anzeige · Netmend", "Vergleichen Sie den Lebenslauf mit der Anzeige und sehen Sie die fehlenden Wörter. Er wird nicht bei Netmend gespeichert.", "Ihr Lebenslauf, angepasst an <span>jede Anzeige</span>", "Fügen Sie Lebenslauf und Anzeige ein. Die Wortprüfung läuft in diesem Browser. Der angepasste Text nutzt Ihren Gemini-Schlüssel und geht zu Google, nicht zu Netmend."),
 },
 "askvideo": {
  "es": ("Preguntar a un vídeo de YouTube · Netmend", "Resumen, marcas de tiempo y respuestas a partir de un vídeo público. No hay cuenta de Netmend.", "Hable con un vídeo de YouTube <span>sin verlo entero</span>", "Pegue un enlace público. Recibe un resumen, los momentos con marca de tiempo y respuestas sobre lo que se dice."),
  "fr": ("Interroger une vidéo YouTube · Netmend", "Résumé, repères de temps et réponses à partir d’une vidéo publique. Pas de compte Netmend.", "Discutez avec une vidéo YouTube <span>sans tout regarder</span>", "Collez un lien public. Vous obtenez un résumé, les moments avec repère de temps et des réponses sur ce qui est dit."),
  "de": ("Ein YouTube-Video befragen · Netmend", "Zusammenfassung, Zeitmarken und Antworten aus einem öffentlichen Video. Kein Netmend-Konto.", "Sprechen Sie mit einem YouTube-Video, <span>ohne es ganz zu sehen</span>", "Fügen Sie einen öffentlichen Link ein. Sie bekommen eine Zusammenfassung, die Momente mit Zeitmarke und Antworten auf das Gesagte."),
 },
 "certificates": {
  "es": ("Certificados PDF a partir de una lista de nombres · Netmend", "Pegue los nombres y descargue un PDF por persona. La lista no sale de este ordenador.", "Un certificado por cada nombre, <span>de una vez</span>", "Pegue la lista, elija un diseño y descargue todos los certificados en un PDF o en un ZIP. Nada se envía."),
  "fr": ("Certificats PDF à partir d’une liste de noms · Netmend", "Collez les noms et téléchargez un PDF par personne. La liste ne quitte pas cet ordinateur.", "Un certificat pour chaque nom, <span>d’un coup</span>", "Collez la liste, choisissez un modèle et téléchargez tous les certificats dans un PDF ou un ZIP. Rien n’est envoyé."),
  "de": ("PDF-Zertifikate aus einer Namensliste · Netmend", "Fügen Sie die Namen ein und laden Sie ein PDF pro Person herunter. Die Liste verlässt diesen Computer nicht.", "Ein Zertifikat für jeden Namen, <span>auf einmal</span>", "Fügen Sie die Liste ein, wählen Sie ein Muster und laden Sie alle Zertifikate als ein PDF oder als ZIP herunter. Es wird nichts gesendet."),
 },
 "shots": {
  "es": ("Capturas listas para publicar · Netmend", "Fondo, marco y tamaño para una captura, en este navegador. Nada se envía.", "La captura entra, <span>sale una imagen lista</span>", "Suelte o pegue una captura. Elija fondo, marco y tamaño para X, LinkedIn o Instagram, y exporte un PNG."),
  "fr": ("Captures prêtes à publier · Netmend", "Fond, cadre et taille pour une capture, dans ce navigateur. Rien n’est envoyé.", "La capture entre, <span>l’image prête sort</span>", "Déposez ou collez une capture. Choisissez le fond, le cadre et la taille pour X, LinkedIn ou Instagram, puis exportez un PNG."),
  "de": ("Aufnahmen fertig zum Veröffentlichen · Netmend", "Hintergrund, Rahmen und Größe für einen Screenshot, in diesem Browser. Es wird nichts gesendet.", "Der Screenshot kommt herein, <span>das fertige Bild geht hinaus</span>", "Legen Sie einen Screenshot ab oder fügen Sie ihn ein. Wählen Sie Hintergrund, Rahmen und Größe für X, LinkedIn oder Instagram und exportieren Sie ein PNG."),
 },
 "pin-maker": {
  "es": ("Pines de Pinterest en el navegador · Netmend", "Imágenes de 1000×1500 sin cuenta. La foto se queda en este ordenador.", "Un pin de Pinterest <span>sin cuenta</span>", "Escriba el título, añada una foto si quiere y descargue un PNG de 1000×1500. Use solo fotos que pueda usar."),
  "fr": ("Épingles Pinterest dans le navigateur · Netmend", "Images 1000×1500 sans compte. La photo reste sur cet ordinateur.", "Une épingle Pinterest <span>sans compte</span>", "Écrivez le titre, ajoutez une photo si vous voulez et téléchargez un PNG 1000×1500. N’utilisez que des photos que vous avez le droit d’utiliser."),
  "de": ("Pinterest-Pins im Browser · Netmend", "Bilder in 1000×1500 ohne Konto. Das Foto bleibt auf diesem Computer.", "Ein Pinterest-Pin <span>ohne Konto</span>", "Schreiben Sie den Titel, fügen Sie ein Foto hinzu, wenn Sie wollen, und laden Sie ein PNG in 1000×1500 herunter. Nutzen Sie nur Fotos, die Sie verwenden dürfen."),
 },
 "wall-of-love": {
  "es": ("Muro de testimonios · Netmend", "Pase reseñas reales a un bloque HTML para el sitio. Los textos se quedan en el navegador.", "Un muro de testimonios <span>para el sitio</span>", "Pegue reseñas reales, elija los colores y copie un bloque de HTML. Publique solo lo que el cliente escribió, con su permiso."),
  "fr": ("Mur de témoignages · Netmend", "Transformez de vrais avis en un bloc HTML pour le site. Les textes restent dans le navigateur.", "Un mur de témoignages <span>pour le site</span>", "Collez de vrais avis, choisissez les couleurs et copiez un bloc HTML. Ne publiez que ce que le client a écrit, avec son accord."),
  "de": ("Wand mit Stimmen · Netmend", "Machen Sie aus echten Rezensionen einen HTML-Block für die Seite. Die Texte bleiben im Browser.", "Eine Wand mit Stimmen <span>für die Seite</span>", "Fügen Sie echte Rezensionen ein, wählen Sie die Farben und kopieren Sie einen HTML-Block. Veröffentlichen Sie nur, was die Kundin oder der Kunde geschrieben hat, mit Erlaubnis."),
 },
 "review-replies": {
  "es": ("Respuestas a reseñas de Google · Netmend", "Pegue una reseña y reciba tres borradores para copiar. No se publica nada solo.", "Responder a reseñas de Google <span>en un momento</span>", "Pegue la reseña, elija las estrellas y el tono. Recibe tres borradores que mencionan lo que escribió el cliente. Léalos antes de publicarlos."),
  "fr": ("Réponses aux avis Google · Netmend", "Collez un avis et recevez trois brouillons à copier. Rien n’est publié tout seul.", "Répondre aux avis Google <span>tout de suite</span>", "Collez l’avis, choisissez les étoiles et le ton. Vous recevez trois brouillons qui reprennent ce que le client a écrit. Lisez-les avant de publier."),
  "de": ("Antworten auf Google-Rezensionen · Netmend", "Fügen Sie eine Rezension ein und erhalten Sie drei Entwürfe zum Kopieren. Nichts wird von allein veröffentlicht.", "Auf Google-Rezensionen antworten, <span>ohne lange zu suchen</span>", "Fügen Sie die Rezension ein, wählen Sie die Sterne und den Ton. Sie bekommen drei Entwürfe, die nennen, was die Person geschrieben hat. Lesen Sie sie, bevor Sie sie veröffentlichen."),
 },
 "x-post-writer": {
  "es": ("Borradores para X en su voz · Netmend", "A partir de publicaciones suyas y de una idea, prepara borradores. El texto va a Google solo con su clave.", "Publicaciones para X, <span>en su voz</span>", "Pegue algunas publicaciones que ya haya escrito y una idea. Recibe borradores para leer y corregir antes de publicar. Nada se envía a Netmend."),
  "fr": ("Brouillons pour X dans votre voix · Netmend", "À partir de vos publications et d’une idée, prépare des brouillons. Le texte ne va chez Google qu’avec votre clé.", "Des publications pour X, <span>dans votre voix</span>", "Collez quelques publications déjà écrites et une idée. Vous recevez des brouillons à lire et à corriger avant de publier. Rien n’est envoyé à Netmend."),
  "de": ("Entwürfe für X in Ihrer Stimme · Netmend", "Aus Ihren Beiträgen und einer Idee entstehen Entwürfe. Der Text geht nur mit Ihrem Schlüssel zu Google.", "Beiträge für X, <span>in Ihrer Stimme</span>", "Fügen Sie ein paar schon geschriebene Beiträge und eine Idee ein. Sie bekommen Entwürfe, die Sie vor dem Veröffentlichen lesen und korrigieren. An Netmend wird nichts gesendet."),
 },
 "x-reach-checker": {
  "es": ("Por qué una publicación de X no llegó lejos · Netmend", "Revise el texto en el navegador: gancho, longitud, enlaces y etiquetas. No lee su cuenta.", "Por qué esta publicación <span>no llegó lejos</span>", "Pegue la publicación. Las comprobaciones locales corren aquí: gancho, longitud, enlace, etiquetas y llamada a la acción. No es una promesa de alcance."),
  "fr": ("Pourquoi une publication X n’est pas allée loin · Netmend", "Relisez le texte dans le navigateur : accroche, longueur, liens et mots-clés. Ne lit pas votre compte.", "Pourquoi cette publication <span>n’est pas allée loin</span>", "Collez la publication. Les contrôles locaux tournent ici : accroche, longueur, lien, mots-clés et appel à agir. Ce n’est pas une promesse de portée."),
  "de": ("Warum ein X-Beitrag nicht weit kam · Netmend", "Prüfen Sie den Text im Browser: Anfang, Länge, Links und Schlagwörter. Liest nicht Ihr Konto.", "Warum dieser Beitrag <span>nicht weit kam</span>", "Fügen Sie den Beitrag ein. Die lokalen Prüfungen laufen hier: Anfang, Länge, Link, Schlagwörter und Aufruf. Das ist kein Versprechen von Reichweite."),
 },
 "sheets-ai": {
  "es": ("Fórmulas de IA en Google Sheets · Netmend", "La función corre en la hoja con su clave. Netmend no ve las celdas.", "IA dentro de Google Sheets, <span>como una fórmula</span>", "Escriba =NETMEND_AI y arrastre. El código es el de Apps Script, y la clave se queda en la hoja, no en Netmend."),
  "fr": ("Formules d’IA dans Google Sheets · Netmend", "La fonction tourne dans la feuille avec votre clé. Netmend ne voit pas les cellules.", "De l’IA dans Google Sheets, <span>comme une formule</span>", "Écrivez =NETMEND_AI et tirez. Le code est celui d’Apps Script, et la clé reste dans la feuille, pas chez Netmend."),
  "de": ("KI-Formeln in Google Sheets · Netmend", "Die Funktion läuft im Blatt mit Ihrem Schlüssel. Netmend sieht die Zellen nicht.", "KI in Google Sheets, <span>als Formel</span>", "Schreiben Sie =NETMEND_AI und ziehen Sie. Der Code ist Apps Script, und der Schlüssel bleibt im Blatt, nicht bei Netmend."),
 },
 "blur": {
  "es": ("Ocultar datos antes de compartir la pantalla · Netmend", "Desenfoca correos, teléfonos y números de tarjeta en la propia página. Nada sale del navegador.", "Comparta la pantalla sin compartir <span>los secretos</span>", "Haga clic para desenfocar un texto, o dibuje un recuadro. La detección de correos y teléfonos corre en el navegador. No hay cuenta ni servidor."),
  "fr": ("Masquer des données avant de partager l’écran · Netmend", "Floute les e-mails, les téléphones et les numéros de carte dans la page. Rien ne quitte le navigateur.", "Partagez l’écran sans partager <span>les secrets</span>", "Cliquez pour flouter un texte, ou tracez un cadre. La détection des e-mails et des téléphones tourne dans le navigateur. Pas de compte, pas de serveur."),
  "de": ("Daten verwischen, bevor Sie den Bildschirm teilen · Netmend", "Verwischt E-Mails, Telefonnummern und Kartennummern auf der Seite selbst. Nichts verlässt den Browser.", "Teilen Sie den Bildschirm, ohne <span>die Geheimnisse</span> zu teilen", "Klicken Sie, um einen Text zu verwischen, oder ziehen Sie einen Rahmen. Die Erkennung von E-Mails und Telefonnummern läuft im Browser. Kein Konto, kein Server."),
 },
}

def rebuild(slug, lang):
    src = ROOT / "en" / slug / "index.html"
    if not src.exists():
        src = ROOT / slug / "index.html"
    if not src.exists():
        return
    html = strip_sales(src.read_text(encoding="utf-8"))
    title, desc, h1, lead = HERO[slug][lang]
    html = re.sub(r"<html lang=\"[^\"]*\">", f'<html lang="{ATTR[lang]}">', html, count=1)
    html = re.sub(r"<title>[^<]*</title>", f"<title>{title}</title>", html, count=1)
    html = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{desc}"', html, count=1)
    html = re.sub(r"<h1>[\s\S]*?</h1>", f"<h1>{h1}</h1>", html, count=1)
    # first paragraph after h1
    html = re.sub(r"(</h1>\s*<p[^>]*>)[\s\S]*?(</p>)", r"\1" + lead + r"\2", html, count=1)
    prefix = "/" + lang
    html = html.replace('href="/en/', f'href="{prefix}/')
    html = html.replace("Made by Pedro Carvalho in Portugal · , no sign-up.", "Hecho por Pedro Carvalho en Portugal." if lang=="es" else ("Fait par Pedro Carvalho au Portugal." if lang=="fr" else "Gemacht von Pedro Carvalho in Portugal."))
    html = html.replace("Made by Pedro Carvalho in Portugal", "Hecho por Pedro Carvalho en Portugal" if lang=="es" else ("Fait par Pedro Carvalho au Portugal" if lang=="fr" else "Gemacht von Pedro Carvalho in Portugal"))
    dest = ROOT / lang / slug / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")

for slug in HERO:
    for lang in ("es","fr","de"):
        rebuild(slug, lang)

COMMON = {
 "es": [
  ("Generate quiz","Generar el cuestionario"),("Paste the material the quiz should test","Pegue el material que el cuestionario debe comprobar"),
  ("Make a deck","Hacer la presentación"),("Download .pptx","Descargar .pptx"),("Number of slides","Número de diapositivas"),
  ("Your current CV","Su CV actual"),("The job ad","El anuncio"),("Tailor my CV with AI","Adaptar el CV"),
  ("YouTube URL (public video)","URL de YouTube (vídeo público)"),("Ask","Preguntar"),("Analyse video","Analizar el vídeo"),
  ("Names (one per line","Nombres (uno por línea"),("Download all (one PDF)","Descargar todos (un PDF)"),
  ("Download ZIP (one PDF each)","Descargar ZIP (un PDF cada uno)"),("Drop an image here","Suelte una imagen aquí"),
  ("Download PNG","Descargar PNG"),("Copy code","Copiar el código"),("Write 3 replies","Escribir 3 respuestas"),
  ("The review (paste it as it appears on Google)","La reseña (péguela tal como aparece en Google)"),
  ("Run","Ejecutar"),("Install free","Instalar"),
 ],
 "fr": [
  ("Generate quiz","Générer le questionnaire"),("Paste the material the quiz should test","Collez le texte que le questionnaire doit interroger"),
  ("Make a deck","Faire les diapositives"),("Number of slides","Nombre de diapositives"),
  ("Your current CV","Votre CV actuel"),("The job ad","L’annonce"),("Tailor my CV with AI","Adapter le CV"),
  ("YouTube URL (public video)","URL YouTube (vidéo publique)"),("Analyse video","Analyser la vidéo"),
  ("Download all (one PDF)","Tout télécharger (un PDF)"),("Download PNG","Télécharger le PNG"),
  ("Copy code","Copier le code"),("Write 3 replies","Écrire 3 réponses"),("Run","Lancer"),
 ],
 "de": [
  ("Generate quiz","Fragebogen erzeugen"),("Paste the material the quiz should test","Fügen Sie den Text ein, den der Fragebogen prüfen soll"),
  ("Make a deck","Folien erzeugen"),("Number of slides","Anzahl der Folien"),
  ("Your current CV","Ihr aktueller Lebenslauf"),("The job ad","Die Anzeige"),("Tailor my CV with AI","Lebenslauf anpassen"),
  ("YouTube URL (public video)","YouTube-URL (öffentliches Video)"),("Analyse video","Video auswerten"),
  ("Download all (one PDF)","Alle herunterladen (ein PDF)"),("Download PNG","PNG herunterladen"),
  ("Copy code","Code kopieren"),("Write 3 replies","3 Antworten schreiben"),("Run","Ausführen"),
 ],
}
for slug in HERO:
    for lang in ("es","fr","de"):
        f = ROOT / lang / slug / "index.html"
        if not f.exists():
            continue
        html = f.read_text(encoding="utf-8")
        for a,b in COMMON[lang]:
            html = html.replace(a,b)
        f.write_text(html, encoding="utf-8")

# Broken English fragments left by the earlier price strip.
for p in ROOT.rglob("*.html"):
    if "vendor" in str(p):
        continue
    t = p.read_text(encoding="utf-8")
    n = t.replace("· , no sign-up.", "· No sign-up.")
    n = n.replace("usually cost to a month. Pro is one payment.", "run in this browser with your own Gemini key.")
    n = n.replace("usually cost to a month.", "run in this browser.")
    n = n.replace("Chat PDF Pro: once", "How the file is handled")
    n = n.replace("PDF chat apps usually cost to a month. Pro is one payment.", "The PDF goes from this browser to Google with your key.")
    if n != t:
        p.write_text(n, encoding="utf-8")

# Sample disclaimer should not sit in the hero as if every file were an example.
for p in (ROOT/"reconciliar").rglob("index.html"):
    pass
for p in ROOT.rglob("reconciliar/index.html"):
    t = p.read_text(encoding="utf-8")
    t = t.replace(" Dados de exemplo, inventados.", "")
    t = t.replace(" The sample figures are invented.", "")
    t = t.replace(" El ejemplo es inventado.", "")
    t = t.replace(" L’exemple est inventé.", "")
    t = t.replace(" Das Beispiel ist erfunden.", "")
    p.write_text(t, encoding="utf-8")

# es SEPA crumb points at the English hub.
sepa = ROOT/"es/fichero-sepa/index.html"
if sepa.exists():
    t = sepa.read_text(encoding="utf-8")
    t = t.replace('href="/en/tools/"', 'href="/es/tools/"')
    sepa.write_text(t, encoding="utf-8")

# Redirects: Language= rules before Country= except Portuguese country, which stays with Language=pt.
text = (ROOT/"_redirects").read_text(encoding="utf-8")
blocks = re.split(r"(?=^# )", text, flags=re.M)
out = []
for block in blocks:
    lines = block.splitlines(keepends=True)
    head, rules = [], []
    for line in lines:
        if line.startswith("#") or line.strip()=="" or not re.search(r"\s(200|301|302)!", line):
            if not rules:
                head.append(line)
            else:
                rules.append(line)
        else:
            rules.append(line)
    def kind(line):
        if "Country=pt" in line or "Language=pt" in line:
            return 0
        if "Language=" in line:
            return 1
        if "Country=" in line:
            return 2
        return 1
    # keep comments that were between rules attached by sorting stable within kind
    rules_sorted = sorted([ln for ln in rules if ln.strip() and not ln.startswith("#")], key=kind)
    blanks = [ln for ln in rules if ln.strip()=="" or ln.startswith("#")]
    out.append("".join(head + rules_sorted + (["\n"] if rules_sorted else []) + blanks))
(ROOT/"_redirects").write_text("".join(out), encoding="utf-8")

# Service worker cache.
sw = (ROOT/"sw.js").read_text(encoding="utf-8")
sw = sw.replace('var CACHE = "netmend-20261204a";', 'var CACHE = "netmend-20261204b";')
(ROOT/"sw.js").write_text(sw, encoding="utf-8")

print("fix-review core done")
