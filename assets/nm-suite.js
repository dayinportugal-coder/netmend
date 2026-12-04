/* Netmend suite runtime. Static, no server, no trackers.
   Your Gemini key, usage counter and licence live only in this browser (localStorage).
   Network calls: Google Gemini API (with YOUR key) and Gumroad licence verification. */
(function () {
  var KEY_LS = "netmend-gemini-key";
  var MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest", "gemini-2.5-flash"];
  var REVERIFY_MS = 7 * 24 * 3600 * 1000;
  var NM = window.NM = {};
  var cfg = {};

  function $(id) { return document.getElementById(id); }
  NM.$ = $;
  NM.esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } }
  function lsSet(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function nmLang() {
    var l = (document.documentElement.lang || "pt").toLowerCase();
    if (l.indexOf("en") === 0) return "en";
    if (l.indexOf("es") === 0) return "es";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("de") === 0) return "de";
    return "pt";
  }
  var EXTRA = {
    es: {
      "Your Gemini API key (free)": "Su clave de la API de Gemini (gratis)",
      "Gemini API key": "Clave de la API de Gemini",
      "Save key": "Guardar clave",
      "Show": "Mostrar",
      "Hide": "Ocultar",
      "Remove key": "Borrar clave",
      "Paste a key first.": "Pegue primero una clave.",
      "Paste your Gemini API key": "Pegue su clave de la API de Gemini",
      "Key saved in this browser (paste a new one to replace it)": "Clave guardada en este navegador (pegue otra para sustituirla)",
      "Gemini key saved on this device only.": "Clave de Gemini guardada solo en este dispositivo.",
      "It goes only to Google, never to Netmend.": "Va solo a Google, nunca a Netmend.",
      "No key saved yet. A free key from Google AI Studio is enough.": "Aún no hay clave. Basta una clave gratuita de Google AI Studio.",
      "Free": "Gratis",
      "Activate": "Activar",
      "Copied": "Copiado",
      "Open <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> and sign in with any Google account.": "Abra <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> e inicie sesión con una cuenta de Google.",
      "Click <b>Create API key</b>. The free tier is enough.": "Pulse <b>Create API key</b>. El plan gratuito basta.",
      "Paste it here and click Save. It is stored only in this browser and shared by all Netmend tools on this device.": "Péguela aquí y pulse Guardar. Se queda solo en este navegador y la comparten las herramientas de Netmend en este dispositivo."
    },
    fr: {
      "Your Gemini API key (free)": "Votre clé API Gemini (gratuite)",
      "Gemini API key": "Clé API Gemini",
      "Save key": "Enregistrer la clé",
      "Show": "Afficher",
      "Hide": "Masquer",
      "Remove key": "Effacer la clé",
      "Paste a key first.": "Collez d’abord une clé.",
      "Paste your Gemini API key": "Collez votre clé API Gemini",
      "Key saved in this browser (paste a new one to replace it)": "Clé enregistrée dans ce navigateur (collez-en une autre pour la remplacer)",
      "Gemini key saved on this device only.": "Clé Gemini enregistrée seulement sur cet appareil.",
      "It goes only to Google, never to Netmend.": "Elle ne va que chez Google, jamais chez Netmend.",
      "No key saved yet. A free key from Google AI Studio is enough.": "Pas encore de clé. Une clé gratuite de Google AI Studio suffit.",
      "Free": "Gratuit",
      "Activate": "Activer",
      "Copied": "Copié",
      "Open <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> and sign in with any Google account.": "Ouvrez <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> et connectez-vous avec un compte Google.",
      "Click <b>Create API key</b>. The free tier is enough.": "Cliquez sur <b>Create API key</b>. L’offre gratuite suffit.",
      "Paste it here and click Save. It is stored only in this browser and shared by all Netmend tools on this device.": "Collez-la ici et cliquez sur Enregistrer. Elle reste dans ce navigateur et sert à tous les outils Netmend sur cet appareil."
    },
    de: {
      "Your Gemini API key (free)": "Ihr Gemini-API-Schlüssel (kostenlos)",
      "Gemini API key": "Gemini-API-Schlüssel",
      "Save key": "Schlüssel speichern",
      "Show": "Anzeigen",
      "Hide": "Verbergen",
      "Remove key": "Schlüssel löschen",
      "Paste a key first.": "Fügen Sie zuerst einen Schlüssel ein.",
      "Paste your Gemini API key": "Fügen Sie Ihren Gemini-API-Schlüssel ein",
      "Key saved in this browser (paste a new one to replace it)": "Schlüssel in diesem Browser gespeichert (einen neuen einfügen, um ihn zu ersetzen)",
      "Gemini key saved on this device only.": "Gemini-Schlüssel nur auf diesem Gerät gespeichert.",
      "It goes only to Google, never to Netmend.": "Er geht nur zu Google, nie zu Netmend.",
      "No key saved yet. A free key from Google AI Studio is enough.": "Noch kein Schlüssel. Ein kostenloser Schlüssel von Google AI Studio genügt.",
      "Free": "Kostenlos",
      "Activate": "Aktivieren",
      "Copied": "Kopiert",
      "Open <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> and sign in with any Google account.": "Öffnen Sie <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> und melden Sie sich mit einem Google-Konto an.",
      "Click <b>Create API key</b>. The free tier is enough.": "Klicken Sie auf <b>Create API key</b>. Das kostenlose Kontingent genügt.",
      "Paste it here and click Save. It is stored only in this browser and shared by all Netmend tools on this device.": "Fügen Sie ihn hier ein und klicken Sie auf Speichern. Er bleibt in diesem Browser und gilt für alle Netmend-Werkzeuge auf diesem Gerät."
    }
  };
  function t(en, pt, es, fr, de) {
    var l = nmLang();
    if (l === "en") return en;
    if (l === "es") return (EXTRA.es && EXTRA.es[en]) || es || en;
    if (l === "fr") return fr || (EXTRA.fr && EXTRA.fr[en]) || en;
    if (l === "de") return de || (EXTRA.de && EXTRA.de[en]) || en;
    return pt;
  }

  /* ---------- key ---------- */
  NM.getKey = function () {
    return (localStorage.getItem(KEY_LS) || localStorage.getItem("netmend-xpw-gemini-key") || "").trim();
  };
  function paintKey() {
    var st = $("nm-key-status"), inp = $("nm-key-input");
    if (!st) return;
    if (NM.getKey()) {
      inp.value = ""; inp.placeholder = t("Key saved in this browser (paste a new one to replace it)", "Chave guardada neste browser (cole outra para a substituir)", "Clave guardada en este navegador (pega otra para sustituirla)");
      st.innerHTML = '<span class="ok">' + t("Gemini key saved on this device only.", "Chave Gemini guardada só neste aparelho.", "Clave de Gemini guardada solo en este dispositivo.") + "</span> " + t("It goes only to Google, never to Netmend.", "Vai só para a Google, nunca para a Netmend.", "Va solo a Google, nunca a Netmend.");
    } else {
      inp.placeholder = t("Paste your Gemini API key", "Cole a chave da API Gemini", "Pegue su clave de la API de Gemini");
      st.textContent = t("No key saved yet. A free key from Google AI Studio is enough.", "Ainda não há chave. Uma chave grátis do Google AI Studio chega.", "Aún no hay clave. Basta una clave gratuita de Google AI Studio.");
    }
  }
  function renderKeyBox(el) {
    el.className = "xpw-key nm-key";
    el.innerHTML =
      '<h3 style="margin:0 0 6px">' + t("Your Gemini API key (free)", "A sua chave da API Gemini (grátis)", "Su clave de la API de Gemini (gratis)") + "</h3>" +
      "<ol><li>" + t("Open <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> and sign in with any Google account.", "Abra <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> e entre com uma conta Google.", "Abra <a href=\"https://aistudio.google.com/app/apikey\" target=\"_blank\" rel=\"noopener noreferrer\">aistudio.google.com</a> e inicie sesión con una cuenta de Google.") + "</li>" +
      "<li>" + t("Click <b>Create API key</b>. The free tier is enough.", "Clique em <b>Create API key</b>. O plano grátis chega.", "Pulse <b>Create API key</b>. El plan gratuito basta.") + "</li>" +
      "<li>" + t("Paste it here and click Save. It is stored only in this browser and shared by all Netmend tools on this device.", "Cole-a aqui e clique em Guardar. Fica só neste browser e serve a todas as ferramentas Netmend neste aparelho.", "Péguela aquí y pulse Guardar. Se queda solo en este navegador y la comparten las herramientas de Netmend en este dispositivo.") + "</li></ol>" +
      '<label for="nm-key-input">' + t("Gemini API key", "Chave da API Gemini", "Clave de la API de Gemini") + "</label>" +
      '<input id="nm-key-input" type="password" autocomplete="off" spellcheck="false">' +
      '<p style="margin-top:12px"><button class="btn" type="button" id="nm-key-save">' + t("Save key", "Guardar chave", "Guardar clave") + "</button> " +
      '<button class="btn ghost" type="button" id="nm-key-show">' + t("Show", "Mostrar", "Mostrar") + "</button> " +
      '<button class="btn ghost" type="button" id="nm-key-clear">' + t("Remove key", "Apagar chave", "Borrar clave") + "</button></p>" +
      '<p class="note" id="nm-key-status"></p>';
    $("nm-key-save").onclick = function () {
      var v = ($("nm-key-input").value || "").trim();
      if (!v) { $("nm-key-status").innerHTML = '<span class="bad">' + t("Paste a key first.", "Cole primeiro uma chave.", "Pega primero una clave.") + "</span>"; return; }
      localStorage.setItem(KEY_LS, v); paintKey();
    };
    $("nm-key-show").onclick = function () {
      var i = $("nm-key-input"); i.type = i.type === "password" ? "text" : "password";
      this.textContent = i.type === "password" ? t("Show", "Mostrar", "Mostrar") : t("Hide", "Esconder", "Ocultar");
    };
    $("nm-key-clear").onclick = function () {
      localStorage.removeItem(KEY_LS); localStorage.removeItem("netmend-xpw-gemini-key"); paintKey();
    };
    paintKey();
  }

  /* ---------- usage (free tier) ---------- */
  function useKey(tool) { return "netmend-usage-" + tool; }
  NM.used = function (tool) {
    var u = lsGet(useKey(tool), {});
    return u.date === today() ? Number(u.count) || 0 : 0;
  };
  NM.remaining = function () {
    if (NM.isPro()) return Infinity;
    return Math.max(0, cfg.freeLimit - NM.used(cfg.tool));
  };
  NM.canUse = function () { return NM.remaining() > 0; };
  NM.consume = function () {
    if (NM.isPro()) return;
    lsSet(useKey(cfg.tool), { date: today(), count: NM.used(cfg.tool) + 1 });
    NM.paintRemain();
  };
  NM.paintRemain = function () {
    var el = $("nm-remain"); if (!el) return;
    if (NM.isPro()) { el.innerHTML = '<span class="ok">' + t("Pro active: no daily limit.", "Pro ativo: sem limite diário.", "Pro activo: sin límite diario.", "Pro actif : pas de limite quotidienne.", "Pro aktiv: kein Tageslimit.") + "</span>"; return; }
    var n = NM.remaining();
    el.textContent = t(
      n + " of " + cfg.freeLimit + " left today in this browser.",
      n + " de " + cfg.freeLimit + " ainda hoje neste browser.",
      n + " de " + cfg.freeLimit + " restantes hoy en este navegador.",
      n + " sur " + cfg.freeLimit + " restants aujourd’hui dans ce navigateur.",
      n + " von " + cfg.freeLimit + " heute in diesem Browser übrig."
    );
  };
  NM.limitMsg = function () {
    return t(
      "You have used the " + cfg.freeLimit + " free " + (cfg.unit || "uses") + " for today. Come back tomorrow, or unlock Pro below.",
      "Já usou as " + cfg.freeLimit + " utilizações grátis de hoje. Volte amanhã ou ative o Pro em baixo.",
      "Ya usó los " + cfg.freeLimit + " usos gratis de hoy. Vuelva mañana o active Pro abajo."
    );
  };

  /* ---------- licence (Gumroad) ---------- */
  function licKey(tool) { return "netmend-license-" + tool; }
  NM.product = function () { return (window.NM_PRODUCTS || {})[cfg.tool] || {}; };
  NM.isPro = function () { var l = lsGet(licKey(cfg.tool), null); return !!(l && l.pro); };
  NM.verifyLicense = function (key, increment) {
    var p = NM.product();
    if (!p.productId) return Promise.resolve({ valid: false, message: t("Pro licences for this tool are not on sale yet. Email us and we will tell you when they open.", "As licenças Pro desta ferramenta ainda não estão à venda. Escreva-nos e dizemos quando abrirem.", "Las licencias Pro de esta herramienta aún no están a la venta. Escríbanos y diremos cuándo se abren.") });
    var body = new URLSearchParams({ product_id: p.productId, license_key: String(key).trim(), increment_uses_count: increment ? "true" : "false" });
    return fetch("https://api.gumroad.com/v2/licenses/verify", { method: "POST", body: body }).then(function (r) {
      return r.json().catch(function () { return {}; });
    }).then(function (d) {
      var pu = d.purchase || {};
      var valid = !!d.success && !pu.refunded && !pu.chargebacked && !pu.disputed;
      return { valid: valid, message: d.message || (valid ? "ok" : t("Invalid licence key", "Chave de licença inválida", "Clave de licencia no válida")), uses: d.uses };
    });
  };
  function paintLicense() {
    var st = $("nm-lic-status"); if (!st) return;
    var l = lsGet(licKey(cfg.tool), null);
    if (l && l.pro) st.innerHTML = '<span class="ok">' + t("Pro is active in this browser.", "O Pro está ativo neste browser.", "Pro está activo en este navegador.") + '</span> <button class="btn ghost" type="button" id="nm-lic-remove">' + t("Remove licence", "Remover licença", "Quitar licencia") + "</button>";
    else st.textContent = (l && l.message) ? l.message : "";
    var rm = $("nm-lic-remove");
    if (rm) rm.onclick = function () { localStorage.removeItem(licKey(cfg.tool)); paintLicense(); NM.paintRemain(); if (cfg.onLicense) cfg.onLicense(false); };
  }
  function renderLicenseBox(el) {
    var p = NM.product();
    var buy = p.url
      ? '<a class="btn" id="nm-buy" href="' + NM.esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + t("Get ", "Obter ", "Conseguir ") + NM.esc(p.name) + "</a>"
      : '<a class="btn" id="nm-buy" href="mailto:dayinportugal@gmail.com?subject=' + encodeURIComponent((p.name || "Netmend Pro") + " - tell me when it opens") + '">' + t("Pro opens soon · get notified", "Pro em breve · avise-me", "Pro pronto · avísame") + "</a>";
    el.innerHTML =
      '<div class="grid nm-plans">' +
      '<div class="card"><b>' + t("Free", "Grátis", "Gratis") + "</b><p>" + NM.esc(cfg.freeText || "") + "</p></div>" +
      '<div class="card"><b>' + t("Pro, lifetime", "Pro, vitalício", "Pro, de por vida") + "</b><p>" + NM.esc(cfg.proText || "") + "</p></div></div>" +
      '<p style="margin-top:18px">' + buy + "</p>" +
      '<p class="note">' + t("Payment and the licence key email are handled by Gumroad, not this site.", "O pagamento e o email da chave são tratados pelo Gumroad, não por este site.", "El pago y el correo de la clave los gestiona Gumroad, no este sitio.") + "</p>" +
      '<label for="nm-lic-input">' + t("Already bought? Paste your licence key", "Já comprou? Cole a chave da licença", "¿Ya lo compró? Pegue la clave de la licencia") + "</label>" +
      '<div class="nm-inline"><input id="nm-lic-input" type="text" autocomplete="off" spellcheck="false" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX">' +
      '<button class="btn sec" type="button" id="nm-lic-go">' + t("Activate", "Ativar", "Activar") + "</button></div>" +
      '<p class="note" id="nm-lic-status"></p>';
    $("nm-lic-go").onclick = function () {
      var k = ($("nm-lic-input").value || "").trim();
      var st = $("nm-lic-status");
      if (!k) { st.innerHTML = '<span class="bad">' + t("Paste the licence key from your Gumroad receipt.", "Cole a chave da licença do recibo Gumroad.", "Pegue la clave de la licencia del recibo de Gumroad.") + "</span>"; return; }
      st.textContent = t("Checking with Gumroad…", "A confirmar com o Gumroad…", "Comprobando con Gumroad…");
      NM.verifyLicense(k, true).then(function (r) {
        if (r.valid) lsSet(licKey(cfg.tool), { key: k, pro: true, verifiedAt: Date.now() });
        else lsSet(licKey(cfg.tool), { pro: false, message: r.message });
        paintLicense(); NM.paintRemain(); if (cfg.onLicense) cfg.onLicense(r.valid);
        if (!r.valid) st.innerHTML = '<span class="bad">' + NM.esc(r.message) + "</span>";
      }).catch(function () { st.innerHTML = '<span class="bad">' + t("Could not reach Gumroad. Check your connection and try again.", "Não foi possível contactar o Gumroad. Verifique a ligação e tente outra vez.", "No se pudo contactar con Gumroad. Compruebe la conexión e inténtelo de nuevo.") + "</span>"; });
    };
    paintLicense();
  }
  function reverify() {
    var l = lsGet(licKey(cfg.tool), null);
    if (!l || !l.pro || !l.key || Date.now() - (l.verifiedAt || 0) < REVERIFY_MS) return;
    NM.verifyLicense(l.key, false).then(function (r) {
      if (r.valid) { l.verifiedAt = Date.now(); lsSet(licKey(cfg.tool), l); }
      else { lsSet(licKey(cfg.tool), { pro: false, message: t("Licence no longer valid: ", "A licença já não é válida: ", "La licencia ya no es válida: ") + r.message }); paintLicense(); NM.paintRemain(); }
    }).catch(function () {});
  }

  /* ---------- Gemini ---------- */
  NM.extractJson = function (text) {
    var t = String(text || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
    try { return JSON.parse(t); } catch (e) {}
    var a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) {} }
    var c = t.indexOf("["), d = t.lastIndexOf("]");
    if (c >= 0 && d > c) { try { return JSON.parse(t.slice(c, d + 1)); } catch (e) {} }
    throw new Error("The model's answer was not in the expected format. Please try again.");
  };
  function callModel(model, key, req) {
    var body = { contents: req.contents, generationConfig: { temperature: req.temperature == null ? 0.7 : req.temperature } };
    if (req.system) body.systemInstruction = { parts: [{ text: req.system }] };
    if (req.json && !req.tools) body.generationConfig.responseMimeType = "application/json";
    if (req.tools) body.tools = req.tools;
    return fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body)
    }).then(function (res) {
      return res.text().then(function (raw) {
        var data = null; try { data = JSON.parse(raw); } catch (e) {}
        if (!res.ok) { var err = new Error((data && data.error && data.error.message) || ("HTTP " + res.status)); err.status = res.status; throw err; }
        var c = data && data.candidates && data.candidates[0];
        var text = c && c.content && c.content.parts ? c.content.parts.map(function (p) { return p.thought ? "" : (p.text || ""); }).join("") : "";
        if (!text) { var e2 = new Error("The model returned an empty answer" + (c && c.finishReason ? " (" + c.finishReason + ")" : "") + "."); e2.status = 500; throw e2; }
        return text;
      });
    });
  }
  /* req: {contents | prompt, parts, system, json, tools, temperature, onModel, models (optional order override)} */
  NM.gemini = function (req) {
    var key = NM.getKey();
    if (!key) return Promise.reject(new Error("NOKEY"));
    if (!req.contents) req.contents = [{ role: "user", parts: req.parts || [{ text: req.prompt }] }];
    var i = 0, lastErr, list = req.models || MODELS;
    function next() {
      if (i >= list.length) return Promise.reject(lastErr || new Error("No Gemini model accepted the request."));
      var m = list[i++];
      if (req.onModel) req.onModel(m);
      return callModel(m, key, req).then(function (t) { return req.json ? NM.extractJson(t) : t; }).catch(function (err) {
        lastErr = err;
        var s = err.status, msg = String(err.message || "");
        var retry = s === 404 || s === 429 || s === 500 || s === 503 || /not found|no longer available|not supported|overloaded|expected format/i.test(msg);
        if (s === 400 && /model/i.test(msg)) retry = true;
        if (retry && i < list.length) return next();
        throw err;
      });
    }
    return next();
  };
  NM.friendlyError = function (err) {
    var m = String((err && err.message) || err);
    var l = nmLang();
    function pick(en, pt, es, fr, de) {
      if (l === "pt") return pt;
      if (l === "es") return es;
      if (l === "fr") return fr;
      if (l === "de") return de;
      return en;
    }
    if (m === "NOKEY") return pick(
      "Save your free Gemini API key first (box above). It stays in this browser.",
      "Guarde primeiro a chave gratuita da API Gemini (caixa acima). Fica neste browser.",
      "Guarde primero la clave gratuita de la API de Gemini (recuadro de arriba). Se queda en este navegador.",
      "Enregistrez d’abord la clé gratuite de l’API Gemini (cadre ci-dessus). Elle reste dans ce navigateur.",
      "Speichern Sie zuerst den kostenlosen Gemini-API-Schlüssel (Kasten oben). Er bleibt in diesem Browser."
    );
    if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(m)) return pick(
      "Google rejected the API key. Copy the whole key again from aistudio.google.com.",
      "A Google recusou a chave. Copie a chave inteira outra vez em aistudio.google.com.",
      "Google rechazó la clave. Copie la clave entera otra vez en aistudio.google.com.",
      "Google a refusé la clé. Copiez toute la clé à nouveau sur aistudio.google.com.",
      "Google hat den Schlüssel abgelehnt. Kopieren Sie den ganzen Schlüssel erneut von aistudio.google.com."
    );
    if (/quota|RESOURCE_EXHAUSTED|429/i.test(m)) return pick(
      "Google's free quota for your key is used up for now. Wait a minute and try again.",
      "A quota gratuita da Google para esta chave esgotou-se por agora. Espere um minuto e tente outra vez.",
      "La cuota gratuita de Google para esta clave se agotó por ahora. Espere un minuto e inténtelo de nuevo.",
      "Le quota gratuit de Google pour cette clé est épuisé pour l’instant. Attendez une minute et réessayez.",
      "Das kostenlose Google-Kontingent für diesen Schlüssel ist vorerst aufgebraucht. Warten Sie eine Minute und versuchen Sie es erneut."
    );
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return pick(
      "The browser could not reach Google's Gemini API. Check your connection. Nothing was sent to Netmend.",
      "O browser não chegou à API Gemini da Google. Verifique a ligação. Nada foi enviado à Netmend.",
      "El navegador no llegó a la API Gemini de Google. Compruebe la conexión. No se envió nada a Netmend.",
      "Le navigateur n’a pas atteint l’API Gemini de Google. Vérifiez la connexion. Rien n’a été envoyé à Netmend.",
      "Der Browser hat die Gemini-API von Google nicht erreicht. Prüfen Sie die Verbindung. An Netmend wurde nichts gesendet."
    );
    return m;
  };
  NM.fileToPart = function (file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve({ inlineData: { mimeType: file.type || "application/pdf", data: String(r.result).split(",")[1] } }); };
      r.onerror = function () { reject(new Error("Could not read the file.")); };
      r.readAsDataURL(file);
    });
  };
  NM.readText = function (file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader(); r.onload = function () { resolve(String(r.result)); }; r.onerror = reject; r.readAsText(file);
    });
  };
  NM.download = function (blob, name) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  NM.status = function (el, html, kind) {
    if (typeof el === "string") el = $(el);
    el.innerHTML = kind ? '<span class="' + kind + '">' + html + "</span>" : html;
  };
  NM.slug = function (s) { return String(s || "netmend").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "netmend"; };
  NM.copy = function (text, btn) {
    function done() { if (!btn) return; var o = btn.textContent; btn.textContent = t("Copied", "Copiado", "Copiado"); setTimeout(function () { btn.textContent = o; }, 1200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(function () { window.prompt("Copy:", text); });
    else window.prompt("Copy:", text);
  };


  /* ---------- example output, shown before the key is asked for ---------- */
  var EXAMPLES = {
    "formula": { ask: "Sum column C when column A is \"Lisbon\" and the date in B is in March 2026.",
      out: "<pre>=SUMIFS(C:C, A:A, \"Lisbon\", B:B, \"&gt;=\"&amp;DATE(2026,3,1), B:B, \"&lt;\"&amp;DATE(2026,4,1))</pre><p>Adds the values in C only for rows where A is Lisbon and B is on or after 1 March and before 1 April 2026. In European Excel the commas become semicolons.</p>" },
    "chat-pdf": { ask: "Question about a 12-page rental contract: \"How much notice do I have to give to leave?\"",
      out: "<p>You must give <b>at least 60 days' written notice</b> before the date you want to leave (page 4, clause 7.2). If you leave in the first 12 months, one month's rent is kept from the deposit (page 5, clause 8.1).</p>" },
    "askvideo": { ask: "A 14-minute YouTube tutorial on pivot tables.",
      out: "<p><b>Summary:</b> how to build a pivot table from a sales list, group dates by month and add a percentage column.</p><ul><li><b>01:10</b> Turn the range into a table first</li><li><b>04:35</b> Group dates by month and year</li><li><b>09:20</b> Show values as % of the grand total</li></ul>" },
    "quiz": { ask: "A one-page text about the water cycle, 3 questions.",
      out: "<ol><li>What process turns liquid water into vapour? <i>a) Condensation b) <b>Evaporation</b> c) Precipitation</i></li><li>Clouds form mainly through… <i>a) <b>Condensation</b> b) Infiltration c) Runoff</i></li><li>True or false: groundwater is part of the water cycle. <i><b>True</b></i></li></ol><p>Exports: Google Form (self-grading), CSV, Kahoot sheet, Moodle GIFT, printable test.</p>" },
    "slides": { ask: "Topic: \"Onboarding plan for a new bookkeeper\", 5 slides.",
      out: "<ol><li>Welcome and first-week goals</li><li>Tools and access: accounting software, bank feeds, shared drive</li><li>Monthly close checklist</li><li>Who to ask: contacts and response times</li><li>30-60-90 day milestones</li></ol><p>Each slide comes with 3 to 5 bullet points and speaker notes, in an editable .pptx file.</p>" },
    "sheets-ai": { ask: "=NETMEND_AI(\"Category of this expense\", A2) on a column of card transactions.",
      out: "<table><tr><th>A (your data)</th><th>Result</th></tr><tr><td>UBER *TRIP LISBOA</td><td>Transport</td></tr><tr><td>CONTINENTE MATOSINHOS</td><td>Groceries</td></tr><tr><td>ADOBE *CREATIVE CLD</td><td>Software</td></tr></table>" },
    "resume": { ask: "A CV for an accounts assistant and a job ad that asks for \"reconciliations, SAP, VAT returns\".",
      out: "<p><b>Keyword match: 6 of 10.</b> Missing: <i>SAP</i>, <i>VAT returns</i>, <i>month-end close</i>, <i>accruals</i>.</p><p>Rewritten bullet: \"Reconciled 14 bank and supplier accounts every month and prepared quarterly VAT returns, cutting month-end close from 6 to 4 days.\"</p>" }
  };
  function renderExample(beforeEl) {
    var e = EXAMPLES[cfg.tool];
    if (!e || !beforeEl || $("nm-example")) return;
    var d = document.createElement("div");
    d.id = "nm-example"; d.className = "example nm-example";
    d.innerHTML = '<p class="lbl" style="margin:0 0 6px;font-weight:600">Example of what you get (no key needed to look)</p>' +
      '<p class="note" style="margin:0 0 10px">Input: ' + NM.esc(e.ask) + '</p>' + e.out +
      '<p class="note" style="margin:10px 0 0">To run it on your own content, add a free Gemini key below. It stays in this browser.</p>';
    d.style.padding = "18px 20px"; d.style.marginBottom = "16px";
    beforeEl.parentNode.insertBefore(d, beforeEl);
  }

  /* opts: {tool, freeLimit, unit, freeText, proText, onLicense} */
  NM.init = function (opts) {
    cfg = opts;
    var k = $("nm-key"); if (k) { renderExample(k); renderKeyBox(k); }
    var l = $("nm-license"); if (l) renderLicenseBox(l);
    NM.paintRemain(); reverify();
  };
})();
