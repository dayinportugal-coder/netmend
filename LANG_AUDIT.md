# Language audit

Date: 4 December 2026. Scope: the `netlify` branch after this change. Portuguese on the site is European (pt-PT): *ficheiro*, *ecrã* is not required in the copy we rewrote, *descarregar*, implicit *si* rather than Brazilian *você*.

## Language list and source

The public homepage at https://dayinportugal.com (fetched 4 December 2026) exposes these `hreflang` values:

| hreflang | dayinportugal.com URL |
| --- | --- |
| en | `https://dayinportugal.com/` (their x-default) |
| es | `https://dayinportugal.com/es/` |
| fr | `https://dayinportugal.com/fr/` |
| de | `https://dayinportugal.com/de/` |
| pt | `https://dayinportugal.com/pt/` |
| x-default | `https://dayinportugal.com/` |

Netmend keeps its own canonical: unprefixed URLs stay pt-PT and x-default stays the Portuguese URL. The switcher now offers the same five languages: Português, English, Español, Français, Deutsch. French and German are new prefixes (`/fr/`, `/de/`). Spanish, which used to be the home page and the SEPA file only, now has the hub and the tools listed below.

The cookie is still only `nf_lang` (plus the same value in `localStorage`). No new tracker was added. `assets/analytics.js` is still inert while its token is empty.

## What was counted

Scan of `*.html` and `*.js`, skipping `assets/vendor` and `.git`:

| Check | Count |
| --- | --- |
| Brazilian markers `você`, `arquivo`, `usuário`, `celular`, `baixar`, `equipe`, `aplicativo`, `tela` | 0 |
| Surname `Morim` | 0 |
| JSON-LD `Offer` with a price other than 0 | 0 after this change (19 and 29 USD offers removed from tool schema) |
| Visible `Pro lifetime` strings | 29, of which 9 sit on the cloned French, Spanish and German shells of Chat PDF and Formula |
| HTML files | 365 |
| JS files outside vendor | 42 |

## Fixes in this change

- Statement CSV export headers and the status lines follow the page language (pt, en, es, fr, de), including European Portuguese *Descrição* and *Montante*.
- The English statement page no longer shows the broken “–29/month” line. Schema prices on tools were removed. The hub no longer says “Pro em breve”, “Pro lifetime” or “Pro /month”.
- e-fatura counter labels and the main read errors exist in Spanish, French and German. The long nested “issue detail” sentences still fall back to English on those three languages.
- Statement → Excel uses the English dynamic strings for any language that is not pt-PT. The form labels on the new es/fr/de pages are written in that language.
- SEPA already had Portuguese, English and Spanish. French and German pages explain the file and link to those three working forms. They do not duplicate the long form, so a French visitor who needs every IBAN check uses the English, Portuguese or Spanish tool.

## Pages that are fully written in es, fr and de

Home, tools hub, reconciliation, statement PDF → CSV, statement → Excel, formula translator, e-fatura → Excel, chat with a PDF (shell and main labels; some lower FAQ lines remain from the English source), formula-from-text (same), guides index (short page; the long guides stay in pt and en).

## Pages that point at the cited original

Recibos verdes, the quarterly declaration and anexo B. The rates stay on the Portuguese page and the English quarterly page, each with its official source and year. The new languages do not restate a rate without that sentence. There is no new IRS helper.

## Not translated line by line

Bank-by-bank guides, Excel function guides, X growth articles, and the long bodies of the older AI tools (slides, quiz, resume, and the rest of that list). Those es/fr/de URLs explain the tool in that language and link to the working Portuguese and English pages. The switcher does not 404: an untranslated deep path opens the translated parent tool or the hub.

## Footer

Identity on the new pages is “Pedro Carvalho”. No address, phone or NIF was added.

## Review follow-up (same PR)

French, German and Spanish formula and chat-pdf pages are written in that language, without Pro, Gumroad or a price. Placeholder pages that only linked to English (quiz, slides, blur, and the rest of that list, plus French and German SEPA and the recibos copies) were removed from the site, the sitemap and hreflang. The switcher sends those paths to the hub in that language. Spanish SEPA stays at `/es/fichero-sepa/`. The cited recibos calculator stays in Portuguese and English.

hreflang lists only versions that exist, with `x-default` on the Portuguese URL. Redirect rules keep `Country=pt,br` with Portuguese, then every `Language=` rule, then the other countries. The “available in” banner uses the visitor’s language. Breadcrumbs are rebuilt in the current language and no longer sit next to the old PT|EN|ES links. Pages without a header (`/blur/`, `/quiz/`, `/sheets-ai/`, `/samples/` and the English copies) get the shared header. Reconciliation flags duplicate invoices, lists ambiguous pairs for a person to choose, treats a supplier name in the description as a signal, reads XLS and XLSX, and shows a clear error when a file has no movements. Amounts use a fixed grouping (`4.656,14 €` in Portuguese, Spanish and German; `4 656,14 €` in French). The cache name is `netmend-20261204b`.
