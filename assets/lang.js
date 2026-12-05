/* Language switcher, category navigation, breadcrumbs and the deep-page banner.
   Server redirects (Netlify Language / Country, cookie nf_lang) run on / and
   /tools/ only for the automatic hop. This script never calls geolocation or
   an IP lookup, and it does not set nf_country. A saved choice (cookie nf_lang
   + localStorage) overrides auto-detection on the home page and /tools/ only.
   Other pages show a dismissible banner instead of navigating away.
   Languages match dayinportugal.com hreflang: pt, en, es, fr, de. */
(function () {
  /* Same rule as tools.css, for pages that load this script without that sheet.
     Netlify appends a fixed "Powered by Netlify" iframe; it stays in the flow. */
  var badgeStyle = document.createElement("style");
  badgeStyle.textContent = "#nl-badge-frame,#nl-hud-frame{position:static !important;display:block !important;margin:8px 16px 20px auto !important;right:auto !important;bottom:auto !important;z-index:auto !important;max-width:calc(100vw - 32px) !important}body:has(.nm-update) #nl-badge-frame,body:has(.nm-update) #nl-hud-frame,body:has(.nm-ios-hint:not([hidden])) #nl-badge-frame,body:has(.nm-ios-hint:not([hidden])) #nl-hud-frame,body:has(dialog[open]) #nl-badge-frame,body:has(dialog[open]) #nl-hud-frame{display:none !important}";
  document.head.appendChild(badgeStyle);
  var COOKIE = "nf_lang";
  var LS = "nf_lang";
  var DISMISS = "nf_lang_banner_off";
  var LANGS = ["pt", "en", "es", "fr", "de"];
  var ENTRY = {
    "/": 1, "/tools/": 1,
    "/en/": 1, "/en/tools/": 1,
    "/es/": 1, "/es/tools/": 1,
    "/fr/": 1, "/fr/tools/": 1,
    "/de/": 1, "/de/tools/": 1
  };
  /* es/fr/de pages that are real translations. Anything else falls back to that language's hub.
     Spanish SEPA stays at /es/fichero-sepa/. English keeps its own URLs. */
  var LOCALIZED = {
    "/": 1, "/tools/": 1, "/reconciliar/": 1, "/statement/": 1, "/statement-to-csv/": 1,
    "/excel-functions/": 1, "/formula/": 1, "/efatura/": 1, "/chat-pdf/": 1, "/guides/": 1
  };

  var COPY = {
    pt: {
      menu: "Menu", close: "Fechar", langLabel: "Idioma", tools: "Ferramentas",
      cats: [
        { id: "pdf", label: "PDF", links: [
          { href: "/chat-pdf/", name: "Conversar com um PDF", desc: "Perguntas com o número da página" },
          { href: "/guides/", name: "Guias de PDF para Excel", desc: "Faturas, recibos e extratos" }
        ]},
        { id: "excel", label: "Excel / CSV", links: [
          { href: "/excel-functions/", name: "Tradutor de fórmulas", desc: "Nomes e separadores em 6 línguas" },
          { href: "/formula/", name: "Fórmula a partir de texto", desc: "Descreva o que a célula deve fazer" }
        ]},
        { id: "banks", label: "Bancos e SEPA", links: [
          { href: "/statement/", name: "Extrato para Excel", desc: "PDF com texto para .xlsx" },
          { href: "/statement-to-csv/", name: "Extrato para CSV", desc: "Notas para 30 bancos" },
          { href: "/sepa/", name: "Ficheiro SEPA", desc: "Folha de pagamentos para XML" }
        ]},
        { id: "invoices", label: "Faturas e e-fatura", links: [
          { href: "/efatura/", name: "e-fatura para Excel", desc: "IVA por fornecedor e trimestre" },
          { href: "/reconciliar/", name: "Reconciliar com o extrato", desc: "Montante, data, NIF, referência" }
        ]},
        { id: "tax", label: "Recibos verdes e IRS", links: [
          { href: "/recibos-verdes/", name: "Recibos verdes", desc: "Trabalhadores independentes em Portugal" },
          { href: "/recibos-verdes/declaracao-trimestral/", name: "Declaração trimestral", desc: "Segurança Social, com fonte" },
          { href: "/recibos-verdes/irs-anexo-b/", name: "Anexo B", desc: "Coeficientes do regime simplificado" }
        ]}
      ],
      crumbsHome: "Início",
      names: { pt: "português", en: "inglês", es: "espanhol", fr: "francês", de: "alemão" },
      banner: "Esta página também está em {lang}.",
      bannerLink: "Ver em {lang}",
      native: "Português"
    },
    en: {
      menu: "Menu", close: "Close", langLabel: "Language", tools: "Tools",
      cats: [
        { id: "pdf", label: "PDF", links: [
          { href: "/chat-pdf/", name: "Chat with a PDF", desc: "Answers with the page number" },
          { href: "/guides/", name: "PDF to Excel guides", desc: "Invoices, receipts and statements" }
        ]},
        { id: "excel", label: "Excel / CSV", links: [
          { href: "/excel-functions/", name: "Formula translator", desc: "Names and separators in 6 languages" },
          { href: "/formula/", name: "Formula from plain words", desc: "Describe what the cell should do" }
        ]},
        { id: "banks", label: "Banks and SEPA", links: [
          { href: "/statement/", name: "Statement to Excel", desc: "Text PDFs to .xlsx" },
          { href: "/statement-to-csv/", name: "Statement to CSV", desc: "Notes for 30 banks" },
          { href: "/sepa/", name: "SEPA file", desc: "A payment sheet to XML" }
        ]},
        { id: "invoices", label: "Invoices and e-fatura", links: [
          { href: "/efatura/", name: "e-fatura to Excel", desc: "VAT by supplier and quarter" },
          { href: "/reconciliar/", name: "Reconcile with the statement", desc: "Amount, date, NIF, reference" }
        ]},
        { id: "tax", label: "Green receipts and IRS", links: [
          { href: "/recibos-verdes/", name: "Green receipts", desc: "Freelancers in Portugal" },
          { href: "/recibos-verdes/declaracao-trimestral/", name: "Quarterly declaration", desc: "Social Security, with the source" },
          { href: "/recibos-verdes/irs-anexo-b/", name: "Annex B", desc: "Simplified-regime coefficients" }
        ]}
      ],
      crumbsHome: "Home",
      names: { pt: "Portuguese", en: "English", es: "Spanish", fr: "French", de: "German" },
      banner: "This page is also available in {lang}.",
      bannerLink: "View in {lang}",
      native: "English"
    },
    es: {
      menu: "Menú", close: "Cerrar", langLabel: "Idioma", tools: "Herramientas",
      cats: [
        { id: "pdf", label: "PDF", links: [
          { href: "/chat-pdf/", name: "Hablar con un PDF", desc: "Respuestas con el número de página" },
          { href: "/guides/", name: "Guías de PDF a Excel", desc: "Facturas, recibos y extractos" }
        ]},
        { id: "excel", label: "Excel / CSV", links: [
          { href: "/excel-functions/", name: "Traductor de fórmulas", desc: "Nombres y separadores en 6 idiomas" },
          { href: "/formula/", name: "Fórmula a partir de texto", desc: "Describa lo que debe hacer la celda" }
        ]},
        { id: "banks", label: "Bancos y SEPA", links: [
          { href: "/statement/", name: "Extracto a Excel", desc: "PDF con texto a .xlsx" },
          { href: "/statement-to-csv/", name: "Extracto a CSV", desc: "Notas para 30 bancos" },
          { href: "/sepa/", name: "Fichero SEPA", desc: "Una hoja de pagos a XML" }
        ]},
        { id: "invoices", label: "Facturas y e-fatura", links: [
          { href: "/efatura/", name: "e-fatura a Excel", desc: "IVA por proveedor y trimestre" },
          { href: "/reconciliar/", name: "Conciliar con el extracto", desc: "Importe, fecha, NIF, referencia" }
        ]},
        { id: "tax", label: "Recibos verdes e IRS", links: [
          { href: "/recibos-verdes/", name: "Recibos verdes", desc: "Autónomos en Portugal" },
          { href: "/recibos-verdes/declaracao-trimestral/", name: "Declaración trimestral", desc: "Seguridad Social, con la fuente" },
          { href: "/recibos-verdes/irs-anexo-b/", name: "Anexo B", desc: "Coeficientes del régimen simplificado" }
        ]}
      ],
      crumbsHome: "Inicio",
      names: { pt: "portugués", en: "inglés", es: "español", fr: "francés", de: "alemán" },
      banner: "Esta página también está en {lang}.",
      bannerLink: "Ver en {lang}",
      native: "Español"
    },
    fr: {
      menu: "Menu", close: "Fermer", langLabel: "Langue", tools: "Outils",
      cats: [
        { id: "pdf", label: "PDF", links: [
          { href: "/chat-pdf/", name: "Discuter avec un PDF", desc: "Réponses avec le numéro de page" },
          { href: "/guides/", name: "Guides PDF vers Excel", desc: "Factures, reçus et relevés" }
        ]},
        { id: "excel", label: "Excel / CSV", links: [
          { href: "/excel-functions/", name: "Traducteur de formules", desc: "Noms et séparateurs en 6 langues" },
          { href: "/formula/", name: "Formule à partir du texte", desc: "Décrivez ce que la cellule doit faire" }
        ]},
        { id: "banks", label: "Banques et SEPA", links: [
          { href: "/statement/", name: "Relevé vers Excel", desc: "PDF avec texte vers .xlsx" },
          { href: "/statement-to-csv/", name: "Relevé vers CSV", desc: "Notes pour 30 banques" },
          { href: "/sepa/", name: "Fichier SEPA", desc: "Une feuille de paiements vers XML" }
        ]},
        { id: "invoices", label: "Factures et e-fatura", links: [
          { href: "/efatura/", name: "e-fatura vers Excel", desc: "TVA par fournisseur et par trimestre" },
          { href: "/reconciliar/", name: "Rapprocher avec le relevé", desc: "Montant, date, NIF, référence" }
        ]},
        { id: "tax", label: "Recibos verdes et IRS", links: [
          { href: "/recibos-verdes/", name: "Recibos verdes", desc: "Indépendants au Portugal" },
          { href: "/recibos-verdes/declaracao-trimestral/", name: "Déclaration trimestrielle", desc: "Sécurité sociale, avec la source" },
          { href: "/recibos-verdes/irs-anexo-b/", name: "Annexe B", desc: "Coefficients du régime simplifié" }
        ]}
      ],
      crumbsHome: "Accueil",
      names: { pt: "portugais", en: "anglais", es: "espagnol", fr: "français", de: "allemand" },
      banner: "Cette page est aussi disponible en {lang}.",
      bannerLink: "Voir en {lang}",
      native: "Français"
    },
    de: {
      menu: "Menü", close: "Schließen", langLabel: "Sprache", tools: "Werkzeuge",
      cats: [
        { id: "pdf", label: "PDF", links: [
          { href: "/chat-pdf/", name: "Mit einem PDF sprechen", desc: "Antworten mit der Seitenzahl" },
          { href: "/guides/", name: "Anleitungen PDF zu Excel", desc: "Rechnungen, Belege und Auszüge" }
        ]},
        { id: "excel", label: "Excel / CSV", links: [
          { href: "/excel-functions/", name: "Formelübersetzer", desc: "Namen und Trennzeichen in 6 Sprachen" },
          { href: "/formula/", name: "Formel aus einem Satz", desc: "Beschreiben Sie, was die Zelle tun soll" }
        ]},
        { id: "banks", label: "Banken und SEPA", links: [
          { href: "/statement/", name: "Auszug zu Excel", desc: "Text-PDF zu .xlsx" },
          { href: "/statement-to-csv/", name: "Auszug zu CSV", desc: "Hinweise zu 30 Banken" },
          { href: "/sepa/", name: "SEPA-Datei", desc: "Eine Zahlliste zu XML" }
        ]},
        { id: "invoices", label: "Rechnungen und e-fatura", links: [
          { href: "/efatura/", name: "e-fatura zu Excel", desc: "MwSt. nach Lieferant und Quartal" },
          { href: "/reconciliar/", name: "Mit dem Auszug abgleichen", desc: "Betrag, Datum, NIF, Referenz" }
        ]},
        { id: "tax", label: "Recibos verdes und IRS", links: [
          { href: "/recibos-verdes/", name: "Recibos verdes", desc: "Selbstständige in Portugal" },
          { href: "/recibos-verdes/declaracao-trimestral/", name: "Vierteljährliche Meldung", desc: "Sozialversicherung, mit Quelle" },
          { href: "/recibos-verdes/irs-anexo-b/", name: "Anhang B", desc: "Koeffizienten der vereinfachten Regelung" }
        ]}
      ],
      crumbsHome: "Start",
      names: { pt: "Portugiesisch", en: "Englisch", es: "Spanisch", fr: "Französisch", de: "Deutsch" },
      banner: "Diese Seite gibt es auch auf {lang}.",
      bannerLink: "Auf {lang} ansehen",
      native: "Deutsch"
    }
  };

  function pathOf() {
    var p = location.pathname || "/";
    if (/\.html?$/i.test(p)) p = p.replace(/index\.html$/i, "");
    if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
    if (p === "") p = "/";
    return p;
  }

  function currentLang(p) {
    var i, code;
    for (i = 0; i < LANGS.length; i++) {
      code = LANGS[i];
      if (code === "pt") continue;
      if (p === "/" + code || p.indexOf("/" + code + "/") === 0) return code;
    }
    return "pt";
  }

  function toPt(p) {
    var lang = currentLang(p);
    var rest = p;
    if (lang !== "pt") rest = p.replace(new RegExp("^/" + lang), "") || "/";
    if (rest === "") rest = "/";
    if (rest.indexOf("/freelancer-portugal-quarterly") === 0) return "/recibos-verdes/declaracao-trimestral/";
    if (rest.indexOf("/fichero-sepa") === 0) return "/sepa/";
    if (rest.indexOf("/pt/efatura") === 0) return "/efatura/";
    if (rest.indexOf("/pt/ficheiro-sepa") === 0) return "/sepa/";
    if (rest.indexOf("/pt/recibos-verdes") === 0) return rest.replace(/^\/pt/, "") || "/";
    return rest;
  }

  function prefix(lang) {
    return lang === "pt" ? "" : "/" + lang;
  }

  /* Tools that exist only in Portuguese or English. Menus in es/fr/de link there
     with a language mark, instead of the language home. */
  var ALT = {
    "/sepa/": { es: "/es/fichero-sepa/", fr: "/en/sepa/", de: "/en/sepa/", mark: { fr: "EN", de: "EN" } },
    "/recibos-verdes/": { es: "/en/recibos-verdes/", fr: "/en/recibos-verdes/", de: "/en/recibos-verdes/", mark: { es: "EN", fr: "EN", de: "EN" } },
    "/recibos-verdes/declaracao-trimestral/": { es: "/en/freelancer-portugal-quarterly/", fr: "/en/freelancer-portugal-quarterly/", de: "/en/freelancer-portugal-quarterly/", mark: { es: "EN", fr: "EN", de: "EN" } },
    "/recibos-verdes/irs-anexo-b/": { es: "/en/recibos-verdes/irs-anexo-b/", fr: "/en/recibos-verdes/irs-anexo-b/", de: "/en/recibos-verdes/irs-anexo-b/", mark: { es: "EN", fr: "EN", de: "EN" } }
  };

  function localizedTarget(base) {
    if (LOCALIZED[base]) return base;
    var parts = base.split("/").filter(Boolean);
    while (parts.length > 1) {
      parts.pop();
      var cand = "/" + parts.join("/") + "/";
      if (LOCALIZED[cand]) return cand;
    }
    return "/tools/";
  }

  function urlFor(lang, p) {
    var base = toPt(p || pathOf());
    if (lang === "pt") return base;
    if (lang === "en") {
      if (base.indexOf("/recibos-verdes/declaracao-trimestral") === 0) return "/en/freelancer-portugal-quarterly/";
      return base === "/" ? "/en/" : "/en" + base;
    }
    if (lang === "es" && base === "/sepa/") return "/es/fichero-sepa/";
    var target = LOCALIZED[base] ? base : localizedTarget(base);
    if (!LOCALIZED[target]) target = "/tools/";
    return "/" + lang + (target === "/" ? "/" : target);
  }

  function menuHref(lang, href) {
    if ((lang === "es" || lang === "fr" || lang === "de") && ALT[href] && ALT[href][lang]) return ALT[href][lang];
    return urlFor(lang, href);
  }

  function menuMark(lang, href) {
    var row = ALT[href];
    if (!row || !row.mark || (lang !== "es" && lang !== "fr" && lang !== "de")) return "";
    return row.mark[lang] ? " (" + row.mark[lang] + ")" : "";
  }

  function readCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  function writePref(lang) {
    if (LANGS.indexOf(lang) < 0) lang = "pt";
    var sec = location.protocol === "https:" ? ";Secure" : "";
    document.cookie = COOKIE + "=" + lang + ";Path=/;Max-Age=31536000;SameSite=Lax" + sec;
    try { localStorage.setItem(LS, lang); } catch (e) {}
  }

  function withQuery(dest) {
    if (!dest) return dest;
    return dest + (location.search || "") + (location.hash || "");
  }

  function go(dest) {
    var url = withQuery(dest);
    if (!url || url === location.pathname + location.search + location.hash) return;
    location.replace(url);
  }

  function pick(list, ptPath) {
    var langs = list && list.length ? list : [];
    var i, tag, primary;
    for (i = 0; i < langs.length; i++) {
      tag = String(langs[i] || "").toLowerCase();
      if (!tag || tag === "*") continue;
      primary = tag.split("-")[0];
      if (primary === "pt") return "pt";
      if (LANGS.indexOf(primary) >= 0) return primary;
      return "en";
    }
    return "pt";
  }

  function showBanner(fromLang, targetLang, href) {
    try { if (sessionStorage.getItem(DISMISS) === "1") return; } catch (e) {}
    if (document.getElementById("nm-lang-banner")) return;
    var copy = COPY[targetLang] || COPY.en;
    var name = copy.names[targetLang] || targetLang;
    var bar = document.createElement("div");
    bar.id = "nm-lang-banner";
    bar.setAttribute("role", "region");
    bar.innerHTML = "<p></p><a></a><button type=\"button\"></button>";
    bar.querySelector("p").textContent = copy.banner.replace("{lang}", name);
    var a = bar.querySelector("a");
    a.textContent = copy.bannerLink.replace("{lang}", name);
    a.href = withQuery(href);
    a.addEventListener("click", function () { writePref(targetLang); });
    var btn = bar.querySelector("button");
    btn.textContent = "×";
    btn.setAttribute("aria-label", copy.close);
    btn.addEventListener("click", function () {
      try { sessionStorage.setItem(DISMISS, "1"); } catch (e) {}
      bar.remove();
    });
    document.body.insertBefore(bar, document.body.firstChild ? document.body.children[1] || null : null);
    var header = document.querySelector("body > header");
    if (header && header.nextSibling) header.parentNode.insertBefore(bar, header.nextSibling);
    else document.body.appendChild(bar);
  }

  function hasToolsCss() {
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    var i;
    for (i = 0; i < links.length; i++) {
      if ((links[i].getAttribute("href") || "").indexOf("tools.css") >= 0) return true;
    }
    return false;
  }

  function renderHeader(lang, p) {
    if (!hasToolsCss()) return;
    var header = document.querySelector("body > header");
    if (!header) {
      header = document.createElement("header");
      document.body.insertBefore(header, document.body.firstChild);
    }
    var copy = COPY[lang] || COPY.pt;
    header.classList.add("site-header");
    var home = urlFor(lang, "/");
    var tools = urlFor(lang, "/tools/");
    var bar = document.createElement("div");
    bar.className = "wrap head-bar";
    var logo = document.createElement("a");
    logo.href = home;
    logo.innerHTML = '<img src="/assets/logo-light.svg" alt="Netmend" width="121" height="30">';
    var actions = document.createElement("div");
    actions.className = "head-actions";
    var details = document.createElement("details");
    details.className = "lang-menu";
    var summary = document.createElement("summary");
    summary.textContent = lang.toUpperCase();
    summary.setAttribute("aria-label", copy.langLabel);
    var list = document.createElement("div");
    list.className = "lang-list";
    list.setAttribute("role", "navigation");
    list.setAttribute("aria-label", copy.langLabel);
    LANGS.forEach(function (code) {
      var a = document.createElement("a");
      a.href = urlFor(code, p);
      a.setAttribute("data-lang", code);
      a.setAttribute("hreflang", code === "pt" ? "pt-PT" : code);
      a.setAttribute("lang", code === "pt" ? "pt-PT" : code);
      a.textContent = COPY[code].native;
      if (code === lang) a.setAttribute("aria-current", "true");
      list.appendChild(a);
    });
    details.appendChild(summary);
    details.appendChild(list);
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "site-nav");
    toggle.textContent = copy.menu;
    actions.appendChild(details);
    actions.appendChild(toggle);
    bar.appendChild(logo);
    bar.appendChild(actions);

    var nav = document.createElement("nav");
    nav.id = "site-nav";
    nav.className = "site-nav";
    var row = document.createElement("div");
    row.className = "wrap nav-row";
    copy.cats.forEach(function (cat) {
      var wrap = document.createElement("div");
      wrap.className = "cat";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = cat.label;
      btn.setAttribute("aria-expanded", "false");
      var panel = document.createElement("div");
      panel.className = "cat-panel";
      cat.links.forEach(function (link) {
        var a = document.createElement("a");
        a.href = menuHref(lang, link.href);
        var b = document.createElement("b");
        b.textContent = link.name + menuMark(lang, link.href);
        var s = document.createElement("span");
        s.textContent = link.desc;
        a.appendChild(b);
        a.appendChild(s);
        if (toPt(p) === link.href) a.setAttribute("aria-current", "page");
        panel.appendChild(a);
      });
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var open = wrap.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        document.querySelectorAll(".cat.open").forEach(function (other) {
          if (other !== wrap) {
            other.classList.remove("open");
            var b2 = other.querySelector("button");
            if (b2) b2.setAttribute("aria-expanded", "false");
          }
        });
      });
      wrap.appendChild(btn);
      wrap.appendChild(panel);
      row.appendChild(wrap);
    });
    var toolsLink = document.createElement("a");
    toolsLink.className = "cta";
    toolsLink.href = tools;
    toolsLink.textContent = copy.tools;
    if (toPt(p) === "/tools/") toolsLink.setAttribute("aria-current", "page");
    row.appendChild(toolsLink);
    nav.appendChild(row);

    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? copy.close : copy.menu;
    });
    document.addEventListener("click", function (ev) {
      if (!header.contains(ev.target)) {
        document.querySelectorAll(".cat.open").forEach(function (other) {
          other.classList.remove("open");
        });
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      header.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = copy.menu;
      document.querySelectorAll(".cat.open").forEach(function (other) { other.classList.remove("open"); });
      if (details.open) details.open = false;
    });

    header.innerHTML = "";
    header.appendChild(bar);
    header.appendChild(nav);
  }

  function categoryName(base, copy) {
    var i, j;
    for (i = 0; i < copy.cats.length; i++) {
      for (j = 0; j < copy.cats[i].links.length; j++) {
        if (copy.cats[i].links[j].href === base) return { cat: copy.cats[i], link: copy.cats[i].links[j] };
      }
    }
    return null;
  }

  function ensureCrumbs(lang, p) {
    var base = toPt(p);
    if (base === "/") return;
    var copy = COPY[lang] || COPY.pt;
    var hit = categoryName(base, copy);
    var nav = document.createElement("p");
    nav.className = "crumbs";
    function addLink(href, text) {
      var a = document.createElement("a");
      a.href = href;
      a.textContent = text;
      nav.appendChild(a);
    }
    addLink(urlFor(lang, "/"), "Netmend");
    nav.appendChild(document.createTextNode(" · "));
    addLink(urlFor(lang, "/tools/"), copy.tools);
    if (hit) {
      nav.appendChild(document.createTextNode(" · "));
      nav.appendChild(document.createTextNode(hit.link.name));
    } else {
      var title = (document.title || "").split("·")[0].trim();
      if (title) {
        nav.appendChild(document.createTextNode(" · "));
        nav.appendChild(document.createTextNode(title));
      }
    }
    var old = document.querySelectorAll(".crumbs");
    var i;
    for (i = 0; i < old.length; i++) old[i].remove();
    var host = document.querySelector(".hero .wrap") || document.querySelector("main") || document.querySelector("section .wrap") || document.querySelector(".w");
    if (!host) return;
    host.insertBefore(nav, host.firstChild);
  }

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-lang]") : null;
    if (!a) return;
    writePref(a.getAttribute("data-lang"));
  });

  var p = pathOf();
  var cur = currentLang(p);
  if (hasToolsCss()) {
    renderHeader(cur, p);
    ensureCrumbs(cur, p);
  }

  var stored = readCookie(COOKIE);
  if (LANGS.indexOf(stored) < 0) {
    try { stored = localStorage.getItem(LS) || ""; } catch (e) { stored = ""; }
  }
  var ua = navigator.userAgent || "";
  var bot = /bot|crawler|spider|crawling|googlebot|bingbot|yandex|baiduspider|duckduckbot|slurp|facebookexternalhit|embedly|semrush|ahrefs/i.test(ua);

  if (LANGS.indexOf(stored) >= 0) {
    if (stored !== cur && ENTRY[p]) go(urlFor(stored, p));
    else if (stored !== cur && !bot) showBanner(cur, stored, urlFor(stored, p));
    return;
  }
  if (bot || ENTRY[p]) return;

  var want = pick(navigator.languages || [navigator.language || ""], toPt(p));
  if (want !== cur) showBanner(cur, want, urlFor(want, p));
})();
