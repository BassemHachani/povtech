// Server-side translation of a built page, so that crawlers, link previews and readers without
// JavaScript get the page in its own language (and Arabic right-to-left) from the first byte.
// It does in the HTML what setLanguage() in src/assets/site.js does in the browser:
//   [data-fr][data-en][data-ar]                 → text content
//   [data-fr-html][data-en-html][data-ar-html]  → inner HTML
//   data-<l>-label / -ph / -alt                 → aria-label / placeholder / alt
// A missing language falls back to English, as in site.js.

// one opening tag, with quoted attribute values that may contain ">"
const OPEN = /<([a-zA-Z][\w:-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea']);

const getAttr = (attrs, name) => {
  const m = attrs.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`));
  return m ? (m[1] ?? m[2]) : null;
};
const setAttr = (attrs, name, value) => {
  const re = new RegExp(`(\\s${name}\\s*=\\s*)(?:"[^"]*"|'[^']*')`);
  return re.test(attrs) ? attrs.replace(re, (m, pre) => `${pre}"${value}"`) : `${attrs} ${name}="${value}"`;
};
const unescapeAttr = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escapeText = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// index just after the closing tag that matches an element opened at `from`
function closeOf(html, tag, from) {
  const re = new RegExp(`<(/?)${tag}(?=[\\s>/])(?:"[^"]*"|'[^']*'|[^'">])*>`, 'gi');
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    if (m[1]) { if (--depth === 0) return { innerEnd: m.index, end: re.lastIndex }; }
    else if (!m[0].endsWith('/>')) depth++;
  }
  return null;
}

export function prerender(html, lang) {
  const pick = (attrs, suffix) => {
    const has = ['fr', 'en', 'ar'].every(l => getAttr(attrs, `data-${l}${suffix}`) != null);
    if (!has) return null;
    return getAttr(attrs, `data-${lang}${suffix}`) ?? getAttr(attrs, `data-en${suffix}`);
  };
  let out = '', pos = 0, m;
  OPEN.lastIndex = 0;
  while ((m = OPEN.exec(html))) {
    const [whole, rawTag, attrs0, selfClose] = m;
    const tag = rawTag.toLowerCase();
    let attrs = attrs0;
    // skip the inside of <script>/<style>: their text is not markup
    if (RAW.has(tag) && !selfClose) {
      const c = closeOf(html, tag, OPEN.lastIndex);
      if (c) { out += html.slice(pos, c.end); pos = OPEN.lastIndex = c.end; continue; }
    }
    if (!attrs.includes('data-')) continue;
    for (const [suffix, target] of [['-label', 'aria-label'], ['-ph', 'placeholder'], ['-alt', 'alt']]) {
      const v = pick(attrs, suffix);
      if (v != null) attrs = setAttr(attrs, target, v);
    }
    const text = tag !== 'meta' && !VOID.has(tag) && !selfClose ? pick(attrs, '') : null;
    const inner = text == null && !VOID.has(tag) && !selfClose ? pick(attrs, '-html') : null;
    if (text == null && inner == null) {
      if (attrs !== attrs0) { out += html.slice(pos, m.index) + `<${rawTag}${attrs}${selfClose ? ' /' : ''}>`; pos = OPEN.lastIndex; }
      continue;
    }
    const c = closeOf(html, tag, OPEN.lastIndex);
    if (!c) continue;
    const body = text != null ? escapeText(unescapeAttr(text)) : unescapeAttr(inner);
    out += html.slice(pos, m.index) + `<${rawTag}${attrs}>` + body + html.slice(c.innerEnd, c.end);
    pos = OPEN.lastIndex = c.end; // the new content is final: do not look inside it
  }
  out += html.slice(pos);
  // language buttons: the page's language is the pressed one
  out = out.replace(/<button([^>]*?)\sdata-set-lang="(fr|en|ar|tr)"([^>]*)>/g, (all, a, l, b) => {
    let s = `${a} data-set-lang="${l}"${b}`;
    s = s.replace(/\saria-pressed="(true|false)"/, ` aria-pressed="${l === lang}"`);
    s = s.replace(/\sclass="([^"]*)"/, (x, c) => {
      const cls = c.split(/\s+/).filter(k => k && k !== 'active');
      if (l === lang) cls.push('active');
      return cls.length ? ` class="${cls.join(' ')}"` : '';
    });
    if (l === lang && !/\sclass="/.test(s)) s = ` class="active"${s}`;
    return `<button${s}>`;
  });
  return out;
}

// A language page keeps only its own article body: the blocks <div class="l10n" data-l="xx"> of the other
// languages are removed, so each address holds one language (no hidden duplicate text for search engines).
// On such a page, the language buttons open the other address instead of swapping the text (site.js).
export function keepLanguageBlocks(html, lang) {
  const re = /<([a-z][\w-]*)\s[^>]*\bclass="[^"]*\bl10n\b[^"]*"[^>]*\bdata-l="(fr|en|ar|tr)"[^>]*>/g;
  const present = new Set([...html.matchAll(re)].map(m => m[2]));
  if (!present.has(lang)) return html; // nothing in this language: keep the page as it is
  let out = '', pos = 0, m;
  re.lastIndex = 0;
  while ((m = re.exec(html))) {
    if (m[2] === lang) continue;
    const c = closeOf(html, m[1], re.lastIndex);
    if (!c) continue;
    out += html.slice(pos, m.index);
    pos = re.lastIndex = c.end;
  }
  return out + html.slice(pos);
}
