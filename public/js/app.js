/* HalalCheck GBEN – UI */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const { analyse, foldStr } = window.HC;
  const PRODUCTS = window.HC_PRODUCTS;
  const FLAG = { NL: '🇳🇱', DE: '🇩🇪', BE: '🇧🇪', EN: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' };
  const PSTAT = { halal: ['halal', 'Halal ✓'], vegan: ['vegan', 'Vegan'], veg: ['veg', 'Vegetarian'], doubtful: ['doubtful', 'Doubtful'], haram: ['haram', 'Haram'] };
  const SLABEL = { X: 'Haram', D: 'Doubtful', C: 'Check', H: 'OK' };
  const VICON = { haram: '⛔', doubtful: '⚠️', ok: '✅', unknown: '❔', empty: '🔎' };
  const state = { country: 'ALL', dbStatus: 'ALL', dbCountry: 'ALL' };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ───────── tabs ───────── */
  function show(v) {
    $$('.view').forEach((s) => (s.hidden = s.id !== 'view-' + v));
    $$('nav.tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.v === v));
    if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
    window.scrollTo({ top: 0 });
    if (v === 'search') setTimeout(() => $('#q').focus(), 50);
  }
  $$('nav.tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.v)));
  $('#goScan').addEventListener('click', () => { show('scan'); $('#file').click(); });

  function chipGroup(groupSel, attr, key, onChange) {
    $$(groupSel + ' .chip').forEach((c) => c.addEventListener('click', () => {
      $$(groupSel + ' .chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
      state[key] = c.dataset[attr];
      onChange();
    }));
  }

  /* ───────── product search ───────── */
  const prodIndex = PRODUCTS.map((p) => ({ p, hay: foldStr([p.n, p.b, p.cat, p.k, p.where, p.cert, p.c.join(' ')].join(' ')) }));
  function searchProducts(q, country) {
    const toks = foldStr(q).split(/[^a-z0-9']+/).filter((t) => t.length > 1);
    if (!toks.length) return [];
    const res = [];
    for (const { p, hay } of prodIndex) {
      if (country !== 'ALL' && !p.c.includes(country)) continue;
      let score = 0;
      for (const t of toks) if (hay.includes(t)) score += t.length;
      const brand = foldStr(p.b);
      if (toks.some((t) => brand.startsWith(t))) score += 10;
      if (score >= Math.min(4, toks.join('').length) && toks.filter((t) => hay.includes(t)).length >= Math.ceil(toks.length * 0.6)) res.push({ p, score });
    }
    return res.sort((a, b) => b.score - a.score).slice(0, 12).map((r) => r.p);
  }

  function prodHTML(p) {
    const [cls, label] = PSTAT[p.s];
    return `<div class="prod">
      <div style="min-width:0">
        <div class="pb">${esc(p.b)}</div>
        <div class="pn">${esc(p.n)}</div>
        <div class="pm">${esc(p.cat)}${p.where ? ' · ' + esc(p.where) : ''}${p.cert ? ' · Cert: ' + esc(p.cert) : ''}</div>
        ${p.note ? `<div class="pnote">${esc(p.note)}</div>` : ''}
      </div>
      <div class="right"><span class="st st-${cls}">${label}</span><span class="flags">${p.c.map((c) => FLAG[c] + ' ' + c).join(' ')}</span></div>
    </div>`;
  }

  /* ───────── analysis rendering ───────── */
  function badge(label, val) {
    if (val === true) return `<span class="badge">✓ ${label}</span>`;
    if (val === false) return `<span class="badge">✗ Not ${label.toLowerCase()}</span>`;
    return `<span class="badge">? ${label} – depends</span>`;
  }
  function analysisHTML(r, opts = {}) {
    const v = r.verdict;
    let h = `<div class="verdict v-${v.level}"><div class="big">${VICON[v.level]}</div><div>
      <h2>${esc(v.title)}</h2><p>${esc(v.detail)}</p>
      ${r.recognised ? `<div class="badges">${badge('Vegetarian', r.vegetarian)}${badge('Vegan', r.vegan)}${r.language ? `<span class="badge">🌐 ${r.language} detected</span>` : ''}${r.claims.map((c) => `<span class="badge">🏷 ${esc(c.en)}</span>`).join('')}</div>` : ''}
    </div></div>`;
    if (!r.recognised) return h;

    if (opts.full) {
      h += `<div class="sec-title">In English</div><div class="card"><div class="translated">${r.segments.map((s) => s.en
        ? `<mark class="m-${s.s}" title="${esc(s.en)}">${esc(s.text)}<small>${esc(s.en)}</small></mark>`
        : `<span class="plain">${esc(s.text)}</span>`).join('')}</div>
        <p class="muted" style="margin:10px 0 0">Grey words aren’t in our dictionary (usually harmless names like “mascarpone”). Ingredients in plain English: <b style="color:var(--ink)">${esc(r.english.join(', '))}</b></p></div>`;
    }
    const flagged = r.items.filter((i) => i.s !== 'H' || i.note);
    const ok = r.items.filter((i) => !(i.s !== 'H' || i.note));
    if (flagged.length) {
      h += `<div class="sec-title">What we found</div><div class="card"><ul class="items">${flagged.map((i) => `
        <li><span class="st st-${i.s}">${SLABEL[i.s]}</span>
          <div><span class="nm">${esc(i.code ? i.code + ' · ' + i.en : i.en)}</span> <span class="fd">${i.found.map(esc).join(', ')}</span></div>
          ${i.note ? `<div class="nt">${esc(i.note)}</div>` : ''}</li>`).join('')}</ul></div>`;
    }
    if (ok.length) h += `<p class="muted" style="margin:6px 4px">Also OK: ${ok.map((i) => esc(i.code ? i.code + ' ' + i.en : i.en)).join(' · ')}</p>`;
    return h;
  }

  /* ───────── Open Food Facts (online) ───────── */
  const OFF_FIELDS = 'code,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,labels_tags,countries_tags,image_front_small_url';
  const GBEN_TAGS = ['en:netherlands', 'en:germany', 'en:belgium', 'en:united-kingdom'];
  function offLabels(p) {
    const t = p.labels_tags || [];
    const out = [];
    if (t.some((x) => x.includes('halal'))) out.push('Halal label');
    if (t.some((x) => x.includes('vegan'))) out.push('Vegan label');
    else if (t.some((x) => x.includes('vegetarian'))) out.push('Vegetarian label');
    return out;
  }
  function offCard(p) {
    const ing = p.ingredients_text_en || p.ingredients_text || '';
    const r = analyse(ing);
    const labels = offLabels(p);
    const name = p.product_name_en || p.product_name || 'Unnamed product';
    const lvl = labels.includes('Halal label') && r.verdict.level !== 'haram' ? 'ok' : r.verdict.level;
    const stCls = { haram: 'X', doubtful: 'D', ok: 'H', unknown: 'C', empty: 'C' }[lvl];
    const id = 'off' + p.code;
    const ctry = (p.countries_tags || []).filter((c) => GBEN_TAGS.includes(c)).map((c) => ({ 'en:netherlands': 'NL', 'en:germany': 'DE', 'en:belgium': 'BE', 'en:united-kingdom': 'EN' }[c]));
    return `<div class="prod" style="cursor:pointer" data-toggle="${id}">
      ${p.image_front_small_url ? `<img src="${esc(p.image_front_small_url)}" alt="" width="48" height="48" style="object-fit:contain;border-radius:8px;background:#f4f1ea" loading="lazy">` : ''}
      <div style="min-width:0;flex:1">
        <div class="pb">${esc(p.brands || '')}</div>
        <div class="pn">${esc(name)}</div>
        <div class="pm">${labels.map(esc).join(' · ') || (ing ? esc(r.verdict.title) : 'No ingredient list online')}</div>
        <div id="${id}" hidden style="margin-top:8px">${ing ? analysisHTML(r, { full: true }) : '<p class="muted">No ingredients online – use 📷 Scan on the pack.</p>'}</div>
      </div>
      <div class="right"><span class="st st-${stCls}">${ing || labels.length ? (lvl === 'ok' ? 'OK' : SLABEL[stCls]) : '?'}</span><span class="flags">${ctry.map((c) => FLAG[c]).join(' ')}</span></div>
    </div>`;
  }
  async function offSearch(q, box) {
    box.innerHTML = '<p class="muted"><span class="spinner"></span>Searching Open Food Facts…</p>';
    try {
      let items;
      if (/^\d{8,14}$/.test(q)) {
        const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${q}.json?fields=${OFF_FIELDS}`);
        const j = await r.json();
        items = j.product ? [Object.assign({ code: q }, j.product)] : [];
      } else {
        const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&fields=${OFF_FIELDS}`;
        const r = await fetch(url);
        const j = await r.json();
        items = (j.products || []).filter((p) => p.product_name || p.product_name_en);
        const inG = (p) => (p.countries_tags || []).some((c) => GBEN_TAGS.includes(c)) ? 1 : 0;
        items.sort((a, b) => inG(b) - inG(a) || (b.ingredients_text ? 1 : 0) - (a.ingredients_text ? 1 : 0));
        items = items.slice(0, 10);
      }
      if (!items.length) { box.innerHTML = '<p class="muted">Nothing found online. Try the 📷 Scan tab on the pack.</p>'; return; }
      box.innerHTML = `<div class="card">${items.map(offCard).join('')}</div><p class="muted">Tap a product to see the full ingredient check. Online data is community-entered – confirm on the pack.</p>`;
      $$('[data-toggle]', box).forEach((el) => el.addEventListener('click', (e) => {
        if (e.target.closest('mark')) return;
        const d = $('#' + el.dataset.toggle);
        d.hidden = !d.hidden;
      }));
    } catch (err) {
      box.innerHTML = '<p class="muted">Couldn’t reach Open Food Facts (offline?). The local database and scanner still work.</p>';
    }
  }

  /* ───────── main search ───────── */
  function runSearch(q) {
    q = q.trim();
    const out = $('#results');
    if (!q) { out.innerHTML = welcomeHTML(); bindWelcome(); return; }
    if (/^\d{8,14}$/.test(q)) {
      out.innerHTML = `<div class="sec-title">Barcode ${esc(q)}</div><div id="offBox"></div>`;
      offSearch(q, $('#offBox'));
      return;
    }
    const r = analyse(q);
    const prods = searchProducts(q, state.country);
    const long = q.length > 40 || /[,;:]/.test(q);
    let h = '';
    // product hits first when the query looks like a name; analysis first when it looks like ingredients
    const prodBlock = prods.length ? `<div class="sec-title">In our database (${prods.length})</div><div class="card">${prods.map(prodHTML).join('')}</div>` : '';
    const anaBlock = r.recognised ? `<div class="sec-title">${long ? 'Ingredient check' : 'Ingredient / E-number check'}</div>${analysisHTML(r, { full: long })}` : '';
    h = (long || !prods.length) ? anaBlock + prodBlock : prodBlock + anaBlock;
    if (!prods.length && !r.recognised) h += `<div class="card empty">Not in our offline database.<br>Search the online database or scan the label.</div>`;
    h += `<div class="row" style="margin-top:14px"><button class="btn sec" id="offBtn">🌐 Search “${esc(q.length > 30 ? q.slice(0, 30) + '…' : q)}” online</button><button class="btn sec" id="scanBtn2">📷 Scan label</button></div><div id="offBox" style="margin-top:10px"></div>`;
    out.innerHTML = h;
    $('#offBtn').addEventListener('click', () => offSearch(q, $('#offBox')));
    $('#scanBtn2').addEventListener('click', () => { show('scan'); $('#file').click(); });
  }

  function welcomeHTML() {
    const recent = (store.get('hc_recent') || '').split('\n').filter(Boolean);
    return `<div class="card">
      <b>How to use</b>
      <ul style="margin:8px 0 0;padding-left:18px">
        <li>Type a <b>product or brand</b> (e.g. Wahid, Haribo, Lotus).</li>
        <li>Type an <b>ingredient or E-number</b> in Dutch, German, French or English.</li>
        <li><b>Paste</b> a whole ingredient list – we translate it and flag anything haram.</li>
        <li>Tap <b>📷</b> to photograph a label, or type a <b>barcode</b> number.</li>
      </ul></div>
      ${recent.length ? `<div class="sec-title">Recent</div><div class="chips" style="flex-wrap:wrap">${recent.map((r) => `<button class="chip" data-recent="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}`;
  }
  function bindWelcome() { $$('[data-recent]').forEach((b) => b.addEventListener('click', () => { $('#q').value = b.dataset.recent; runSearch(b.dataset.recent); })); }
  function remember(q) {
    if (!q || q.length > 40) return;
    const list = (store.get('hc_recent') || '').split('\n').filter((x) => x && x !== q);
    list.unshift(q);
    store.set('hc_recent', list.slice(0, 8).join('\n'));
  }

  let t;
  $('#q').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => runSearch(e.target.value), 220); });
  $('#searchForm').addEventListener('submit', (e) => { e.preventDefault(); $('#q').blur(); runSearch($('#q').value); remember($('#q').value.trim()); });
  $$('.hint b').forEach((b) => b.addEventListener('click', () => { $('#q').value = b.dataset.q; runSearch(b.dataset.q); }));
  chipGroup('#countryChips', 'c', 'country', () => runSearch($('#q').value));

  /* ───────── scanner (OCR in the browser with Tesseract.js) ───────── */
  let workerP = null;
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function setProgress(p, msg) { $('#ocrStatus').hidden = false; $('#bar').style.width = Math.round(p * 100) + '%'; $('#ocrMsg').textContent = msg; }
  async function getWorker() {
    if (!workerP) {
      workerP = (async () => {
        setProgress(0.03, 'Loading text reader (first time only, ~10 MB)…');
        await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
        return Tesseract.createWorker(['eng', 'nld', 'deu', 'fra'], 1, {
          logger: (m) => {
            if (m.status === 'recognizing text') setProgress(0.3 + m.progress * 0.7, 'Reading text… ' + Math.round(m.progress * 100) + '%');
            else if (m.progress !== undefined) setProgress(0.05 + m.progress * 0.25, m.status.replace(/^./, (c) => c.toUpperCase()) + '…');
          }
        });
      })();
      workerP.catch(() => { workerP = null; });
    }
    return workerP;
  }
  function prepareImage(img) {
    const max = 2000;
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)) * (Math.max(img.naturalWidth, img.naturalHeight) < 1000 ? 2 : 1);
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    const a = d.data;
    let lo = 255, hi = 0;
    const g = new Uint8ClampedArray(a.length / 4);
    for (let i = 0, j = 0; i < a.length; i += 4, j++) { const v = (a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114) | 0; g[j] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
    const span = Math.max(1, hi - lo);
    for (let i = 0, j = 0; i < a.length; i += 4, j++) { const v = ((g[j] - lo) * 255) / span; a[i] = a[i + 1] = a[i + 2] = v; }
    ctx.putImageData(d, 0, 0);
    return c;
  }
  async function tryBarcode(img) {
    if (!('BarcodeDetector' in window)) return null;
    try { const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); const r = await det.detect(img); return r[0]?.rawValue || null; } catch (e) { return null; }
  }
  $('#file').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = $('#preview');
    img.src = url; img.hidden = false;
    await img.decode().catch(() => {});
    $('#scanResults').innerHTML = '';
    $('#bcArea').innerHTML = '';
    const code = await tryBarcode(img);
    if (code) {
      $('#bcArea').innerHTML = `<div class="card row" style="justify-content:space-between"><span>Barcode <b>${esc(code)}</b> found</span><button class="btn sec" id="bcBtn">Look up online</button></div><div id="bcBox"></div>`;
      $('#bcBtn').addEventListener('click', () => offSearch(code, $('#bcBox')));
    }
    try {
      const w = await getWorker();
      setProgress(0.3, 'Reading text…');
      const { data } = await w.recognize(prepareImage(img));
      const text = (data.text || '').trim();
      $('#scanText').value = text;
      setProgress(1, text ? 'Done – check the text below, then see the result.' : 'No text found – try a closer, sharper photo.');
      if (text) renderScan();
    } catch (err) {
      setProgress(0, 'Couldn’t load the text reader (needs internet the first time). You can type the ingredients instead.');
    }
    e.target.value = '';
  });
  function renderScan() {
    $('#scanResults').innerHTML = analysisHTML(analyse($('#scanText').value), { full: true });
  }
  $('#analyseBtn').addEventListener('click', renderScan);
  $('#clearScan').addEventListener('click', () => { $('#scanText').value = ''; $('#scanResults').innerHTML = ''; $('#bcArea').innerHTML = ''; $('#preview').hidden = true; $('#ocrStatus').hidden = true; });

  /* ───────── database view ───────── */
  function renderDB() {
    const list = PRODUCTS.filter((p) =>
      (state.dbCountry === 'ALL' || p.c.includes(state.dbCountry)) &&
      (state.dbStatus === 'ALL' || (state.dbStatus === 'vegveg' ? (p.s === 'veg' || p.s === 'vegan') : p.s === state.dbStatus)));
    $('#dbList').innerHTML = list.length ? list.map(prodHTML).join('') : '<div class="empty">No entries for this filter yet.</div>';
  }
  chipGroup('#statusChips', 's', 'dbStatus', renderDB);
  chipGroup('#dbCountryChips', 'c', 'dbCountry', renderDB);

  /* ───────── guide: cheat sheet ───────── */
  function renderCheat() {
    const ids = ['pork', 'porkgel', 'porkfat', 'bacon', 'ham', 'blood', 'alcohol', 'wine', 'beer', 'spirits', 'gelatine', 'animfat', 'rennet', 'carmine', 'monodi', 'cysteine'];
    const clean = (arr) => (arr || []).filter((x) => !x.startsWith('/')).map((x) => x.replace(/^~/, '')).slice(0, 3).join(', ');
    const rows = ids.map((id) => window.HC.BY_ID[id]).filter(Boolean).map((e) =>
      `<tr><td><span class="st st-${e.s}">${SLABEL[e.s]}</span><br><b>${esc(e.en)}</b></td><td>${esc(clean(e.t.nl))}</td><td>${esc(clean(e.t.de))}</td><td>${esc(clean(e.t.fr))}</td></tr>`).join('');
    $('#cheat').innerHTML = `<tr><th>English</th><th>🇳🇱 Dutch</th><th>🇩🇪 German</th><th>🇧🇪 French</th></tr>${rows}
      <tr><td><span class="st st-D">Doubtful</span><br><b>E-numbers</b></td><td colspan="3">E120 · E422 · E441 · E471 · E472a–f · E481–482 · E542 · E631 · E920 · E1510 (alcohol – haram)</td></tr>`;
  }

  /* ───────── boot ───────── */
  renderDB();
  renderCheat();
  runSearch('');
  const start = (location.hash || '#search').slice(1);
  show(['search', 'scan', 'db', 'guide'].includes(start) ? start : 'search');
  window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (['search', 'scan', 'db', 'guide'].includes(v)) show(v); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
