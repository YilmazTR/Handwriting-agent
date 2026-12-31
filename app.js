(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const FONTS = [ // joined: letters touch, so they move together
    ['Caveat', 'Caveat'], ['Kalam', 'Kalam'], ['BadScript', 'Bad Script'], ['MarckScript', 'Marck Script', 1], ['NothingYouCouldDo', 'Nothing You Could Do'],
    ['HomemadeApple', 'Homemade Apple', 1], ['ReenieBeanie', 'Reenie Beanie'], ['ShadowsIntoLight', 'Shadows Into Light'], ['IndieFlower', 'Indie Flower'],
    ['PatrickHand', 'Patrick Hand'], ['ArchitectsDaughter', 'Architects Daughter'], ['DancingScript', 'Dancing Script', 1], ['Italianno', 'Italianno', 1]
  ].map(([id, name, joined]) => ({ id, name, joined: !!joined }));
  const SAMPLE = {
    en: `>> 14 March\n\nDear Elif,\n\nYour letter arrived on Tuesday, a little damp from the rain but perfectly readable. I read it twice on the balcony before the tea went cold.\n\nThe garden is finally awake. The roses came back, even the one we were ~~certain~~ sure was finished, and the neighbour's cat has claimed the bench as his own. I have stopped arguing with him.\n\nDo come in May if you can. The evenings are long then, and there is __always__ a bed for you here. Bring the book you mentioned and we will read it out loud, badly, as we used to.\n\nWith love,\nDeniz`,
    tr: `>> 14 Mart\n\nSevgili Elif,\n\nMektubun salı günü geldi. Yağmurdan biraz ıslanmıştı ama yazıların tertemiz okunuyordu. Çayım soğumadan önce balkonda iki kez okudum.\n\nBahçe sonunda uyandı. Güller geri döndü, ~~öldü~~ kurudu sandığımız bile. Komşunun kedisi de bankı kendine ayırdı; artık onunla tartışmıyorum.\n\nMayısta gelebilirsen çok sevinirim. Akşamlar uzun oluyor ve burada sana __her zaman__ yer var. Bahsettiğin kitabı da getir, eskisi gibi yüksek sesle okuruz.\n\nSevgiyle,\nDeniz`
  };
  const PENS = {
    fountain: { penWidth: .38, pressure: .6, nib: .55, nibAngle: 35, wet: .5, shading: .6, grain: 0, dip: .15, blots: 0, drag: .1, ink: '#1d3a6e' },
    ballpoint: { penWidth: .32, pressure: .35, nib: 0, nibAngle: 0, wet: .05, shading: .3, grain: .28, dip: 0, blots: 0, drag: .15, ink: '#22408f' },
    felt: { penWidth: .68, pressure: .3, nib: .1, nibAngle: 0, wet: .7, shading: .12, grain: 0, dip: 0, blots: 0, drag: 0, ink: '#1c1c1e' },
    pencil: { penWidth: .42, pressure: .6, nib: .1, nibAngle: 20, wet: 0, shading: .5, grain: .72, dip: 0, blots: 0, drag: .1, ink: '#4a4a4d' },
    old: { penWidth: .36, pressure: .75, nib: .65, nibAngle: 40, wet: .6, shading: .85, grain: .1, dip: .7, blots: .3, drag: .1, ink: '#54351f', paperColor: '#f0e2c4', age: .75, crease: .7, paper: 'plain' }
  };
  const MOODS = {
    neat: { variation: .3, wander: .2, spacing: .2, drift: .1, tired: 0 },
    everyday: { variation: .75, wander: .55, spacing: .5, drift: .35, tired: .2 },
    hurried: { variation: 1.35, wander: 1.15, spacing: 1, drift: .8, tired: .6 }
  };
  const pc = v => Math.round(v * 100) + '%', mm = v => (+v).toFixed(1) + ' mm', dg = v => v + '°';
  const SL = {
    hand: [['size', 'Letter size', 1.4, 4.5, .1, mm], ['lineGap', 'Line spacing', 6, 16, .5, mm], ['slant', 'Slant', -15, 25, 1, dg], ['variation', 'Letter variation', 0, 1.6, .05, pc]],
    hand2: [['wander', 'Baseline wander', 0, 1.5, .05, pc], ['spacing', 'Uneven spacing', 0, 1.5, .05, pc], ['drift', 'Margin drift', 0, 1, .05, pc], ['tired', 'Messier down the page', 0, 1, .05, pc], ['width', 'Letter width', .8, 1.25, .01, pc], ['tracking', 'Letter spacing', -.1, .4, .01, pc], ['wordGap', 'Word spacing', .6, 2, .05, pc]],
    pen: [['penWidth', 'Pen width', .2, 1, .02, v => (+v).toFixed(2) + ' mm'], ['pressure', 'Pressure', 0, 1, .05, pc], ['wet', 'Wet ink', 0, 1, .05, pc], ['shading', 'Ink shading', 0, 1, .05, pc]],
    pen2: [['nib', 'Broad nib', 0, 1, .05, pc], ['nibAngle', 'Nib angle', 0, 90, 5, dg], ['grain', 'Dry grain', 0, 1, .05, pc], ['dip', 'Ink running dry', 0, 1, .05, pc], ['drag', 'Dragging between words', 0, 1, .05, pc], ['blots', 'Ink drops', 0, 1, .05, pc]],
    paper: [['margin', 'Margins', 8, 40, 1, mm], ['age', 'Ageing', 0, 1, .05, pc], ['crease', 'Fold marks', 0, 1, .05, pc]]
  };
  const COLORS = { ink: [['#1d3a6e', 'Blue-black'], ['#22408f', 'Blue'], ['#1c1c1e', 'Black'], ['#54351f', 'Sepia'], ['#1f5a45', 'Green'], ['#8c1f2e', 'Burgundy']], paperColor: [['#fbfaf6', 'White'], ['#f7efdc', 'Cream'], ['#f0e2c4', 'Parchment'], ['#e6eef2', 'Pale blue'], ['#f5e4e1', 'Blush'], ['#e8ecdf', 'Sage']] };
  const S = Object.assign({ text: SAMPLE.en, font: 'Caveat', size: 2.6, lineGap: 9, slant: 3, width: 1, tracking: 0, wordGap: 1.15, seed: 42, pageW: 210, pageH: 297, margin: 24, paper: 'plain', paperColor: '#fbfaf6', age: 0, crease: 0, indent: false, signature: null, signRight: false, own: {}, useOwn: false, env: false, to: 'Elif Demir\nBağdat Caddesi No. 12\nKadıköy, İstanbul', from: 'Deniz Kaya' }, MOODS.everyday, PENS.fountain);
  const DEFAULTS = JSON.parse(JSON.stringify(S)), SCALE = 6; // preview pixels per mm
  const loaded = {}, custom = {}; let pages = [], cur = 0, last = null, timer = 0, token = 0, playing = 0;

  /* ---------- Fonts ---------- */
  function getFont(id) {
    if (!loaded[id]) loaded[id] = fetch(`fonts/${id}.ttf`).then(r => { if (!r.ok) throw Error('The handwriting file could not be loaded.'); return r.arrayBuffer(); }).then(b => opentype.parse(b)).catch(e => { delete loaded[id]; throw e; });
    return loaded[id];
  }
  async function context() {
    const [font, fallback] = await Promise.all([getFont(S.font), getFont('Caveat')]), meta = FONTS.find(f => f.id === S.font);
    return { font, fallback, joined: meta && meta.joined && !S.useOwn, own: S.useOwn ? S.own : null };
  }
  function fontList() {
    const box = $('#fonts'); box.innerHTML = '';
    const items = FONTS.slice(); if (Object.keys(S.own).length) items.unshift({ id: '*own', name: `Your letters (${Object.keys(S.own).length})` });
    for (const f of items) {
      const b = document.createElement('button'), t = document.createElement('b'), n = document.createElement('small'), on = f.id === '*own' ? S.useOwn : !S.useOwn && S.font === f.id;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on); b.dataset.font = f.id; b.tabIndex = on ? 0 : -1;
      t.textContent = f.id === '*own' ? 'My hand' : 'Dear friend'; t.setAttribute('aria-hidden', 'true'); if (f.id !== '*own') t.style.fontFamily = `"hm-${f.id}"`; n.textContent = f.name;
      b.append(t, n); b.onclick = () => { if (f.id === '*own') S.useOwn = true; else { S.font = f.id; S.useOwn = false; } fontList(); $(`[data-font="${CSS.escape(f.id)}"]`).focus(); update(); };
      box.append(b);
    }
  }
  $('#fonts').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault();
    const a = $$('#fonts button'), i = a.indexOf(document.activeElement); a[(i + d + a.length) % a.length].click();
  });
  const css = document.createElement('style'); css.textContent = FONTS.map(f => `@font-face{font-family:"hm-${f.id}";src:url(fonts/${f.id}.ttf);font-display:swap}`).join(''); document.head.append(css);

  /* ---------- Render ---------- */
  function say(msg, ms) { const s = $('#status'); s.innerHTML = ''; clearTimeout(say.t); if (!msg) return; const e = document.createElement('span'); e.textContent = msg; s.append(e); if (ms) say.t = setTimeout(() => { s.innerHTML = ''; }, ms); }
  function update() { clearTimeout(timer); timer = setTimeout(run, 50); }
  async function run() {
    const my = ++token; playing++; $('#play').textContent = 'Watch it written';
    try {
      const ctx = await context(); if (my !== token) return;
      pages = HM.layout(S, ctx); let missing = new Set(ctx.missing), borrowed = new Set(ctx.borrowed);
      if (S.env) { pages.push(HM.envelope(S, ctx)); ctx.missing.forEach(c => missing.add(c)); ctx.borrowed.forEach(c => borrowed.add(c)); }
      cur = Math.min(cur, pages.length - 1); paint();
      const show = s => [...s].slice(0, 10).join(' ');
      if (missing.size) say(`Left out, because no handwriting here has them: ${show(missing)}`);
      else if (borrowed.size && S.font !== 'Caveat') say(`This hand has no ${show(borrowed)}. Those letters use Caveat instead.`);
      else say('');
    } catch (e) { say(e.message || 'The letter could not be drawn.'); }
  }
  function paint() {
    const p = pages[cur], cv = $('#page'); if (!p) return;
    last = HM.render(S, p, SCALE); cv.width = last.out.width; cv.height = last.out.height; cv.getContext('2d').drawImage(last.out, 0, 0);
    const letters = pages.filter(q => !q.envelope).length;
    $('#pageNo').textContent = p.envelope ? 'Envelope' : `Page ${cur + 1} of ${letters}`;
    cv.setAttribute('aria-label', p.envelope ? 'Handwritten envelope' : `Handwritten page ${cur + 1} of ${letters}`);
    $('#prev').disabled = !cur; $('#next').disabled = cur >= pages.length - 1;
  }
  const go = d => { cur = Math.max(0, Math.min(pages.length - 1, cur + d)); playing++; $('#play').textContent = 'Watch it written'; paint(); $('#stage').scrollTop = 0; };
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
  $('#again').onclick = () => { S.seed = (S.seed * 16807 + 11) % 99991; update(); };
  $('#play').onclick = () => {
    if ($('#play').textContent === 'Stop') { playing++; $('#play').textContent = 'Watch it written'; paint(); return; }
    const id = ++playing, p = pages[cur], c = $('#page').getContext('2d'), its = p.items, k = SCALE, up = S.size * 3.4 * k, dn = S.size * 2.2 * k; if (!its.length) return;
    c.drawImage(last.paper, 0, 0); $('#play').textContent = 'Stop'; let i = 0, t0 = performance.now(); const speed = Math.max(26, its.length / 14), L = last;
    (function step(t) {
      if (id !== playing) return;
      const to = Math.min(its.length, Math.floor((t - t0) / 1000 * speed));
      for (; i < to; i++) { const a = its[i], x = Math.max(0, (a.x - S.size * .5) * k), y = Math.max(0, a.y * k - up), w = Math.min(L.ink.width - x, (a.adv + S.size) * k), h = Math.min(L.ink.height - y, up + dn);
        if (w > 0 && h > 0) c.drawImage(L.out, x, y, w, h, x, y, w, h); }
      if (i < its.length) requestAnimationFrame(step); else { $('#play').textContent = 'Watch it written'; c.drawImage(L.out, 0, 0); }
    })(t0);
  };

  /* ---------- Controls ---------- */
  for (const [g, list] of Object.entries(SL)) for (const [k, name, min, max, step, fmt] of list) {
    const d = document.createElement('div'); d.className = 'sl';
    d.innerHTML = `<label for="s-${k}">${name}</label><output for="s-${k}"></output><input type="range" id="s-${k}" min="${min}" max="${max}" step="${step}">`;
    const i = d.querySelector('input'); i.oninput = () => { S[k] = +i.value; sync(); update(); }; $(`[data-group=${g}]`).append(d);
    i._sync = () => { i.value = S[k]; d.querySelector('output').textContent = fmt(S[k]); i.setAttribute('aria-valuetext', fmt(S[k])); };
  }
  for (const [k, list] of Object.entries(COLORS)) {
    const box = $(`[data-color=${k}]`);
    for (const [c, n] of list) { const b = document.createElement('button'); b.style.setProperty('--c', c); b.title = n; b.setAttribute('aria-label', n); b.dataset.c = c; b.onclick = () => { S[k] = c; sync(); update(); }; box.append(b); }
    const l = document.createElement('label'); l.innerHTML = '<input type="color">Custom'; const i = l.firstChild; i.oninput = () => { S[k] = i.value; sync(); update(); }; i._sync = () => { i.value = S[k]; }; box.append(l);
  }
  const same = o => Object.entries(o).every(([k, v]) => S[k] === v);
  function sync() {
    $$('input').forEach(i => i._sync && i._sync());
    $$('[data-k]').forEach(e => { if (e.type === 'checkbox') e.checked = !!S[e.dataset.k]; else if (e.value !== S[e.dataset.k]) e.value = S[e.dataset.k]; });
    $$('[data-pen]').forEach(b => { const { ink, ...r } = PENS[b.dataset.pen]; b.setAttribute('aria-pressed', same(r)); });
    $$('[data-mood]').forEach(b => b.setAttribute('aria-pressed', same(MOODS[b.dataset.mood])));
    $$('.swatches').forEach(s => s.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S[s.dataset.color])));
    if ($('#text').value !== S.text) $('#text').value = S.text;
    $('#sizeSel').value = `${S.pageW}x${S.pageH}`; $('#signClear').hidden = !S.signature; $('#signBtn').textContent = S.signature ? 'Redraw signature' : 'Draw your signature';
  }
  $$('[data-k]').forEach(e => e.addEventListener('input', () => {
    S[e.dataset.k] = e.type === 'checkbox' ? e.checked : e.value;
    if (e.dataset.k === 'env') cur = S.env ? 1e6 : 0;
    if ((e.id === 'to' || e.id === 'from') && !S.env) { S.env = true; cur = 1e6; sync(); }
    update();
  }));
  $$('[data-pen]').forEach(b => b.onclick = () => { const p = PENS.old; if (b.dataset.pen !== 'old' && S.age === p.age && S.paperColor === p.paperColor) Object.assign(S, { age: 0, crease: 0, paperColor: '#fbfaf6' }); Object.assign(S, PENS[b.dataset.pen]); sync(); update(); });
  $$('[data-mood]').forEach(b => b.onclick = () => { Object.assign(S, MOODS[b.dataset.mood]); sync(); update(); });
  $('#sizeSel').onchange = e => { [S.pageW, S.pageH] = e.target.value.split('x').map(Number); S.margin = S.pageW < 160 ? 14 : 24; sync(); update(); };
  const text = $('#text'); text.oninput = () => { S.text = text.value; update(); };
  $$('[data-sample]').forEach(b => b.onclick = () => { const old = S.text; text.focus(); text.select(); if (!document.execCommand('insertText', false, SAMPLE[b.dataset.sample])) text.value = SAMPLE[b.dataset.sample]; S.text = text.value; cur = 0; update(); if (old !== SAMPLE.en && old !== SAMPLE.tr) say('Sample added. Press Ctrl+Z or ⌘Z in the letter box to get yours back.', 6000); });
  $$('[data-mark]').forEach(b => b.onclick = () => {
    const m = b.dataset.mark, a = text.selectionStart, z = text.selectionEnd, v = text.value; let from = a, to = z, ins;
    if (m === '---') ins = (a && v[a - 1] !== '\n' ? '\n' : '') + '---\n' + v.slice(a, z);
    else if (m === '>>') { from = to = v.lastIndexOf('\n', a - 1) + 1; ins = '>> '; if (v.startsWith('>>', from)) { to = from + (v[from + 2] === ' ' ? 3 : 2); ins = ''; } }
    else { if (a === z) { say('Select some words first.', 3000); text.focus(); return; } ins = m + v.slice(a, z) + m; }
    text.focus(); text.setSelectionRange(from, to);
    if (!document.execCommand(ins ? 'insertText' : 'delete', false, ins)) text.setRangeText(ins, from, to, 'end');
    S.text = text.value; update();
  });
  const tabs = $$('[role=tab]');
  tabs.forEach((t, i) => {
    t.onclick = () => { tabs.forEach(o => { const on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; $('#' + o.getAttribute('aria-controls')).hidden = !on; }); $('.panel').scrollTop = 0; };
    t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.click(); n.focus(); } };
  });

  /* ---------- Drawing pads ---------- */
  function pad(cv, guides) {
    const c = cv.getContext('2d'); let strokes = [], act = null;
    const redraw = () => {
      c.clearRect(0, 0, cv.width, cv.height); guides && guides(c); c.strokeStyle = c.fillStyle = '#1d3a6e'; c.lineCap = c.lineJoin = 'round';
      for (const s of strokes) { if (s.length === 1) { c.beginPath(); c.arc(s[0][0], s[0][1], 6, 0, 7); c.fill(); } for (let i = 1; i < s.length; i++) { c.lineWidth = 4 + s[i][2] * 9; c.beginPath(); c.moveTo(s[i - 1][0], s[i - 1][1]); c.lineTo(s[i][0], s[i][1]); c.stroke(); } }
    };
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height, e.pointerType === 'pen' && e.pressure ? e.pressure : .5]; };
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { } act = [pt(e)]; strokes.push(act); redraw(); };
    cv.onpointermove = e => {
      if (!act) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const q of evs.length ? evs : [e]) { const p = pt(q), l = act[act.length - 1], d = Math.hypot(p[0] - l[0], p[1] - l[1]); if (d < 4) continue;
        if (e.pointerType !== 'pen') p[2] = l[2] * .7 + Math.max(.2, .75 - d / 90) * .3; act.push([l[0] * .35 + p[0] * .65, l[1] * .35 + p[1] * .65, p[2]]); }
      redraw();
    };
    cv.onpointerup = cv.onpointercancel = () => { act = null; cv.dispatchEvent(new Event('drawn')); };
    return { get: () => strokes, set: s => { strokes = s; redraw(); } };
  }
  const box = s => { const x = s.flat().map(p => p[0]), y = s.flat().map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const sd = $('#signDlg'), sp = pad(sd.querySelector('canvas'), c => { c.strokeStyle = '#d5ddd9'; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 290); c.lineTo(1140, 290); c.stroke(); });
  $('#signBtn').onclick = () => { sp.set([]); sd.showModal(); };
  sd.querySelector('[data-clear]').onclick = () => sp.set([]); sd.querySelector('[data-close]').onclick = () => sd.close();
  sd.querySelector('[data-ok]').onclick = () => { const s = sp.get(); if (s.length) { const b = box(s); S.signature = s.map(q => q.map(p => [(p[0] - b[0]) / 400, (p[1] - b[1]) / 400, p[2]].map(v => +v.toFixed(4)))); fixSign(); cur = S.env ? Math.max(0, pages.length - 2) : 1e6; } sd.close(); sync(); update(); };
  function fixSign() { if (S.signature) S.signature.w = Math.max(...S.signature.flat().map(p => p[0])); }
  $('#signClear').onclick = () => { S.signature = null; sync(); update(); };

  const CH = Array.from("abcçdefgğhıijklmnoöpqrsştuüvwxyzABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789.,!?'\"-:;()"), BASE = 420, XH = 170; let ch = 'a';
  const od = $('#ownDlg'), op = pad(od.querySelector('canvas'), c => {
    c.fillStyle = '#e9eeeb'; c.font = '400 330px UI,sans-serif'; c.textAlign = 'center'; c.fillText(ch, 320, BASE);
    c.strokeStyle = '#9fb3aa'; c.lineWidth = 2; for (const y of [BASE, BASE - XH]) { c.setLineDash(y === BASE ? [] : [10, 10]); c.beginPath(); c.moveTo(0, y); c.lineTo(640, y); c.stroke(); } c.setLineDash([]);
  });
  function storeChar() {
    const s = op.get(); if (!s.length) { delete S.own[ch]; return; } const b = box(s), pad = .16;
    S.own[ch] = { adv: +((b[2] - b[0]) / XH + pad * 2).toFixed(3), ox: b[0], strokes: s.map(q => q.map(p => [(p[0] - b[0]) / XH + pad, (BASE - p[1]) / XH, p[2]].map(v => +v.toFixed(4)))) };
  }
  function chars() {
    const w = $('#chars'); if (!w.children.length) CH.forEach(c => { const b = document.createElement('button'); b.textContent = c; b.onclick = () => pick(c); w.append(b); });
    [...w.children].forEach(b => { b.classList.toggle('done', !!S.own[b.textContent]); b.setAttribute('aria-current', b.textContent === ch); b.setAttribute('aria-label', b.textContent + (S.own[b.textContent] ? ', drawn' : '')); });
  }
  function pick(c) { ch = c; const o = S.own[c]; op.set(o ? o.strokes.map(q => q.map(p => [(p[0] - .16) * XH + o.ox, BASE - p[1] * XH, p[2]])) : []); chars(); const b = $('#chars [aria-current=true]'); b && b.scrollIntoView({ block: 'nearest' }); }
  od.querySelector('canvas').addEventListener('drawn', () => { storeChar(); chars(); });
  $('#ownBtn').onclick = () => { od.showModal(); document.fonts.ready.then(() => pick(CH.find(c => !S.own[c]) || 'a')); };
  od.querySelector('[data-clear]').onclick = () => { op.set([]); storeChar(); chars(); };
  od.querySelector('[data-next]').onclick = () => pick(CH[(CH.indexOf(ch) + 1) % CH.length]);
  od.querySelector('[data-ok]').onclick = () => od.close();
  od.onclose = () => { S.useOwn = !!Object.keys(S.own).length; fontList(); update(); };

  /* ---------- Files ---------- */
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
  const blob = (cv, t, q) => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(Error('This browser could not create the image.')), t, q));
  const menu = $('#exportMenu'), eb = $('#export'), toggle = on => { menu.hidden = !on; eb.setAttribute('aria-expanded', on); };
  eb.onclick = () => toggle(menu.hidden); document.addEventListener('click', e => { if (!e.target.closest('.menu')) toggle(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); eb.focus(); } });
  $$('[data-x]').forEach(b => b.onclick = async () => {
    toggle(false); eb.disabled = true; say('Preparing your file…'); await new Promise(r => setTimeout(r, 40));
    clearTimeout(timer); await run(); const p = pages[cur], n = p.envelope ? 'envelope' : `letter-page-${cur + 1}`, dpi = 300 / 25.4;
    try {
      if (b.dataset.x === 'pdf') {
        const out = [];
        for (let i = 0; i < pages.length; i++) { say(`Writing page ${i + 1} of ${pages.length}…`); await new Promise(r => setTimeout(r, 20)); const { out: cv } = HM.render(S, pages[i], 220 / 25.4), bl = await blob(cv, 'image/jpeg', .92); out.push({ data: new Uint8Array(await bl.arrayBuffer()), w: cv.width, h: cv.height, mmW: pages[i].w, mmH: pages[i].h }); }
        download(HM.pdf(out), 'handwritten-letter.pdf');
      } else if (b.dataset.x === 'png') download(await blob(HM.render(S, p, dpi).out, 'image/png'), n + '.png');
      else if (b.dataset.x === 'ink') download(await blob(HM.inkLayer(S, p, dpi), 'image/png'), n + '-ink.png');
      else download(new Blob([HM.svg(S, p)], { type: 'image/svg+xml' }), n + '.svg');
      say('Your file is ready.', 3500);
    } catch (e) { say(e.message); } eb.disabled = false;
  });
  const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  function addFont(id, name, buf) {
    const f = opentype.parse(buf); if (!HM.has(f, 'x')) throw Error('That font has no Latin letters.');
    loaded[id] = Promise.resolve(f); custom[id] = { name, data: b64(buf) }; if (!FONTS.some(q => q.id === id)) FONTS.unshift({ id, name, joined: false });
    try { const ff = new FontFace('hm-' + id, buf.slice(0)); ff.load().then(x => document.fonts.add(x)).catch(() => { }); } catch (e) { }
  }
  $('#fontBtn').onclick = () => $('#fontFile').click();
  $('#fontFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const id = 'user-' + Date.now(); addFont(id, f.name.replace(/\.\w+$/, ''), await f.arrayBuffer()); S.font = id; S.useOwn = false; fontList(); update(); } catch (x) { say('That file could not be read as a font. Use TTF, OTF or WOFF.', 6000); } };
  $('#save').onclick = () => { download(new Blob([JSON.stringify({ app: 'handwritten-mail', version: 1, settings: S, font: custom[S.font] || null })], { type: 'application/json' }), 'my-letter.json'); say('Saved. Use Open to carry on later.', 3500); };
  $('#open').onclick = () => $('#openFile').click();
  $('#openFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (j.app !== 'handwritten-mail' || !j.settings) throw 0; const s = j.settings;
      const next = {}; for (const k in DEFAULTS) next[k] = s[k] !== undefined && (DEFAULTS[k] === null || typeof s[k] === typeof DEFAULTS[k]) ? s[k] : DEFAULTS[k];
      for (const list of Object.values(SL)) for (const [k, , lo, hi] of list) next[k] = Math.min(hi, Math.max(lo, next[k]));
      for (const k of ['ink', 'paperColor']) if (!/^#[0-9a-f]{6}$/i.test(next[k])) next[k] = DEFAULTS[k];
      if (!$(`#sizeSel option[value="${CSS.escape(next.pageW + 'x' + next.pageH)}"]`)) { next.pageW = 210; next.pageH = 297; }
      if (j.font && j.font.data) addFont(next.font, j.font.name, Uint8Array.from(atob(j.font.data), c => c.charCodeAt(0)).buffer); else if (!FONTS.some(q => q.id === next.font)) next.font = 'Caveat';
      Object.assign(S, next); fixSign(); cur = 0; fontList(); sync(); update();
    } catch (x) { say('That is not a saved Handwritten Mail letter.', 5000); }
  };
  fontList(); sync(); run();
})();
