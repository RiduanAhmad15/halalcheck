/* HalalCheck GBEN – ingredient analyser.
 * Works in the browser (window.HC) and in Node (module.exports) for testing.
 */
(function (root) {
  const DATA = root.HC_DATA || (typeof require !== 'undefined' ? require('./data-ingredients.js') : null);
  const LANGS = ['en', 'nl', 'de', 'fr'];
  const RANK = { X: 3, D: 2, C: 1, H: 0 };
  const PLANT_RE = /(plantaardig|plantaardige|plantaard|pflanzlich|pflanzen|vegetal|vegetale|vegetable|plant|palm|soja|soy|zonnebloem|sonnenblum|tournesol|raps|koolzaad|colza|rapeseed|sunflower|vegan|vegetarisch|vegetarien|kokos|coco|shea|castor|ricin)/;

  /* Lower-case + strip accents, keeping a map back to the original string. */
  function fold(str) {
    let s = '';
    const map = [];
    for (let i = 0; i < str.length; i++) {
      const low = str[i].toLowerCase();
      let rep;
      if (low === 'œ') rep = 'oe';
      else if (low === 'æ') rep = 'ae';
      else if (low === 'ß') rep = 'ss';
      else if (low === '’' || low === '‘' || low === '`') rep = "'";
      else rep = low.normalize('NFD').replace(/[̀-ͯ]/g, '');
      for (const c of rep) { s += c; map.push(i); }
    }
    map.push(str.length);
    return { s, map };
  }
  const foldStr = (x) => fold(x).s;
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* Compile every term once. */
  const PATTERNS = [];
  const BY_ID = {};
  for (const e of DATA.ingredients) {
    BY_ID[e.id] = e;
    const terms = Object.assign({}, e.t);
    terms.en = (terms.en || []).concat([e.en.toLowerCase()]);
    for (const lang of LANGS) {
      for (const raw of terms[lang] || []) {
        let src, len;
        if (raw.startsWith('/')) { src = raw.slice(1); len = 30; }
        else {
          const sub = raw.startsWith('~');
          const word = foldStr(sub ? raw.slice(1) : raw);
          if (!word || /[()]/.test(word)) continue;
          const body = esc(word).replace(/\\-|\s+/g, '[\\s\\-]*');
          src = sub ? body : '(?<![\\p{L}\\p{N}])' + body + '(?![\\p{L}\\p{N}])';
          len = word.length + (sub ? 0 : 0.5);
        }
        try { PATTERNS.push({ re: new RegExp(src, 'gu'), len, entry: e, lang }); } catch (err) { /* skip bad term */ }
      }
    }
  }
  PATTERNS.sort((a, b) => b.len - a.len);

  const ENUM = {};
  for (const [code, name, s, note, plantOk, veg] of DATA.enumbers) {
    ENUM[code] = { id: code, code, en: name, s, note, plantOk: !!plantOk, veg: veg === undefined ? null : veg, kind: 'enumber' };
  }
  const E_RE = /(?<![\p{L}\p{N}])e\s?-?\s?(\d{3,4})(?:\s?\(?([a-f])\)?(?![\p{L}'’]))?(?![\p{N}])/gu;

  function plantContext(text, start, end) {
    let left = text.slice(Math.max(0, start - 45), start);
    const cut = Math.max(left.lastIndexOf(','), left.lastIndexOf(';'), left.lastIndexOf('.'), left.lastIndexOf(':'));
    if (cut >= 0) left = left.slice(cut + 1);
    let right = text.slice(end, end + 45);
    const m = right.search(/[,;.]/);
    if (m >= 0) right = right.slice(0, m);
    // an opening bracket before the match lets us read "(... van plantaardige oorsprong)" fully
    return PLANT_RE.test(left + ' ' + right);
  }

  function analyse(rawText) {
    const text = String(rawText || '')
      .replace(/(\p{L})-\s*\n\s*(\p{L})/gu, '$1$2') // join OCR hyphenated line breaks
      .replace(/\s+/g, ' ')
      .trim();
    const { s: folded, map } = fold(text);
    let work = folded;
    const hits = [];
    const mask = (a, b) => { work = work.slice(0, a) + ' '.repeat(b - a) + work.slice(b); };

    // 1) dictionary terms, longest first
    for (const p of PATTERNS) {
      p.re.lastIndex = 0;
      let m;
      const found = [];
      while ((m = p.re.exec(work)) !== null) {
        if (m[0].length === 0) { p.re.lastIndex++; continue; }
        found.push([m.index, m.index + m[0].length]);
      }
      for (const [a, b] of found) {
        hits.push({ start: a, end: b, entry: p.entry, lang: p.lang });
        mask(a, b);
      }
    }
    // 2) E-numbers
    E_RE.lastIndex = 0;
    let m;
    while ((m = E_RE.exec(work)) !== null) {
      const num = m[1];
      const letter = (m[2] || '').toUpperCase();
      const entry = ENUM['E' + num + letter] || ENUM['E' + num];
      const start = m.index;
      const end = m.index + m[0].length;
      hits.push({ start, end, entry: entry || { id: 'E' + num + letter, code: 'E' + num + letter, en: 'Additive E' + num + letter, s: 'H', note: 'Not in our concern list – generally plant, mineral or synthetic.', veg: null, kind: 'enumber', unknown: true }, lang: 'code' });
    }
    hits.sort((a, b) => a.start - b.start);

    // 3) resolve each hit's effective status
    const items = new Map();
    const langs = { en: 0, nl: 0, de: 0, fr: 0 };
    const segments = [];
    let cursor = 0;
    for (const h of hits) {
      const e = h.entry;
      let s = e.s;
      let note = e.note || '';
      let veg = e.veg;
      if (e.plantOk && s === 'D' && plantContext(folded, h.start, h.end)) {
        s = 'C'; veg = 2; note = 'Plant/vegetable source stated on the label – acceptable.';
      }
      if (langs[h.lang] !== undefined && e.kind !== 'claim') langs[h.lang]++;
      const oStart = map[h.start];
      const oEnd = map[h.end];
      const original = text.slice(oStart, oEnd);
      const key = e.id + '|' + s;
      if (!items.has(key)) items.set(key, { id: e.id, code: e.code, en: e.en, s, note, kind: e.kind, veg, unknown: !!e.unknown, found: [] });
      const it = items.get(key);
      if (!it.found.some((f) => f.toLowerCase() === original.toLowerCase())) it.found.push(original);
      if (oStart > cursor) segments.push({ text: text.slice(cursor, oStart) });
      if (oStart >= cursor) segments.push({ text: original, en: e.en, full: e.code ? e.code + ' ' + e.en : e.en, s, id: e.id });
      cursor = Math.max(cursor, oEnd);
    }
    if (cursor < text.length) segments.push({ text: text.slice(cursor) });

    const list = [...items.values()].sort((a, b) => RANK[b.s] - RANK[a.s]);
    const real = list.filter((i) => i.kind !== 'claim');
    const claims = list.filter((i) => i.kind === 'claim');

    // 4) verdict
    const worst = real.reduce((w, i) => Math.max(w, RANK[i.s]), -1);
    const haram = real.filter((i) => i.s === 'X');
    const doubt = real.filter((i) => i.s === 'D');
    const onlyMeat = doubt.length > 0 && doubt.every((i) => i.kind === 'meat');
    const halalClaim = claims.some((c) => c.id === 'c_halal');
    let verdict;
    if (!text) verdict = { level: 'empty', title: 'Nothing to check', detail: 'Type or scan an ingredient list.' };
    else if (real.length === 0) verdict = { level: 'unknown', title: 'Not recognised', detail: 'No known ingredients found. Try the product name, a clearer photo, or the online lookup.' };
    else if (worst === 3) verdict = { level: 'haram', title: 'Haram – avoid', detail: 'Contains ' + haram.map((i) => i.en.toLowerCase()).join(', ') + '.' };
    else if (worst === 2 && onlyMeat) verdict = { level: halalClaim ? 'ok' : 'doubtful', title: halalClaim ? 'Halal if the logo is genuine' : 'Needs halal certification', detail: 'Contains ' + doubt.map((i) => i.en.toLowerCase()).join(', ') + ' – only halal if slaughtered Islamically. Look for a recognised halal logo.' };
    else if (worst === 2) verdict = { level: 'doubtful', title: 'Doubtful (mushbooh)', detail: 'Source unclear: ' + doubt.map((i) => (i.code ? i.code + ' ' + i.en : i.en.toLowerCase())).join(', ') + '. Avoid unless halal-certified.' };
    else if (worst === 1) verdict = { level: 'ok', title: 'No haram ingredients found', detail: 'A few items are worth a glance (see below), but nothing haram was detected.' };
    else verdict = { level: 'ok', title: 'No haram ingredients found', detail: 'All recognised ingredients are plant, dairy, egg, fish or mineral based.' };

    // 5) vegetarian / vegan
    const vegs = real.filter((i) => i.kind !== 'mineral').map((i) => i.veg);
    const anyZero = vegs.some((v) => v === 0);
    const anyNull = vegs.some((v) => v === null || v === undefined);
    const vegetarian = !real.length ? null : anyZero ? false : anyNull ? null : true;
    const vegan = !real.length ? null : (anyZero || vegs.some((v) => v === 1)) ? false : anyNull ? null : true;

    const topLang = Object.entries(langs).sort((a, b) => b[1] - a[1])[0];
    const LANG_NAMES = { en: 'English', nl: 'Dutch', de: 'German', fr: 'French' };
    const language = topLang && topLang[1] > 0 ? LANG_NAMES[topLang[0]] : null;

    // English rendering of the list, in order of appearance (deduplicated)
    const seen = new Set();
    const english = [];
    for (const seg of segments) if (seg.full && !seen.has(seg.full) && BY_ID[seg.id]?.kind !== 'claim') { seen.add(seg.full); english.push(seg.full); }

    return { text, verdict, items: real, claims, vegetarian, vegan, language, segments, english, recognised: real.length };
  }

  const api = { analyse, fold, foldStr, ENUM, BY_ID };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HC = api;
})(typeof window !== 'undefined' ? window : globalThis);
