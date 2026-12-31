(function () {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { t } = HMText;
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
  const num = (v, d) => HMText.lang === 'tr' ? v.toFixed(d).replace('.', ',') : v.toFixed(d), pc = v => HMText.lang === 'tr' ? '%' + Math.round(v * 100) : Math.round(v * 100) + '%', mm = v => num(+v, 1) + ' mm', dg = v => v + '°';
  const SL = {
    hand: [['size', 'Letter size', 1.4, 4.5, .1, mm], ['lineGap', 'Line spacing', 6, 16, .5, mm], ['slant', 'Slant', -15, 25, 1, dg], ['variation', 'Letter variation', 0, 1.6, .05, pc]],
    slips: [['slips', 'How often', 0, 1, .05, v => v ? pc(v) : t('Never')]],
    hand2: [['wander', 'Baseline wander', 0, 1.5, .05, pc], ['spacing', 'Uneven spacing', 0, 1.5, .05, pc], ['drift', 'Margin drift', 0, 1, .05, pc], ['tired', 'Messier down the page', 0, 1, .05, pc], ['width', 'Letter width', .8, 1.25, .01, pc], ['tracking', 'Letter spacing', -.1, .4, .01, pc], ['wordGap', 'Word spacing', .6, 2, .05, pc]],
    pen: [['penWidth', 'Pen width', .2, 1, .02, v => num(+v, 2) + ' mm'], ['pressure', 'Pressure', 0, 1, .05, pc], ['wet', 'Wet ink', 0, 1, .05, pc], ['shading', 'Ink shading', 0, 1, .05, pc]],
    pen2: [['nib', 'Broad nib', 0, 1, .05, pc], ['nibAngle', 'Nib angle', 0, 90, 5, dg], ['grain', 'Dry grain', 0, 1, .05, pc], ['dip', 'Ink running dry', 0, 1, .05, pc], ['drag', 'Dragging between words', 0, 1, .05, pc], ['blots', 'Ink drops', 0, 1, .05, pc]],
    paper: [['margin', 'Margins', 8, 40, 1, mm], ['age', 'Ageing', 0, 1, .05, pc], ['crease', 'Fold marks', 0, 1, .05, pc]]
  };
  const COLORS = { ink: [['#1d3a6e', 'Blue-black'], ['#22408f', 'Blue'], ['#1c1c1e', 'Black'], ['#54351f', 'Sepia'], ['#1f5a45', 'Green'], ['#8c1f2e', 'Burgundy']], paperColor: [['#fbfaf6', 'White'], ['#f7efdc', 'Cream'], ['#f0e2c4', 'Parchment'], ['#e6eef2', 'Pale blue'], ['#f5e4e1', 'Blush'], ['#e8ecdf', 'Sage']] };
  const S = Object.assign({ text: SAMPLE.en, font: 'Caveat', size: 2.6, lineGap: 9, slant: 3, width: 1, tracking: 0, wordGap: 1.15, seed: 42, pageW: 210, pageH: 297, margin: 24, paper: 'plain', paperColor: '#fbfaf6', age: 0, crease: 0, indent: false, signature: null, signRight: false, own: {}, useOwn: false, hand: null, usePhoto: false, slips: .25, slipOver: true, slipCross: true, slipAdd: true, env: false, to: 'Elif Demir\nBağdat Caddesi No. 12\nKadıköy, İstanbul', from: 'Deniz Kaya' }, MOODS.everyday, PENS.fountain);
  const DEFAULTS = JSON.parse(JSON.stringify(S)), SCALE = 6; // preview pixels per mm
  const loaded = {}, custom = {}; let pages = [], cur = 0, last = null, timer = 0, token = 0, playing = 0;

  /* ---------- Fonts ---------- */
  function getFont(id) {
    if (!loaded[id]) loaded[id] = fetch(`fonts/${id}.ttf`).then(r => { if (!r.ok) throw Error(t('The handwriting file could not be loaded.')); return r.arrayBuffer(); }).then(b => opentype.parse(b)).catch(e => { delete loaded[id]; throw e; });
    return loaded[id];
  }
  async function context() {
    const [font, fallback] = await Promise.all([getFont(S.font), getFont('Caveat')]), meta = FONTS.find(f => f.id === S.font);
    return { font, fallback, joined: meta && meta.joined && !S.useOwn && !S.usePhoto, own: S.useOwn ? S.own : null, photo: S.usePhoto ? photo() : null };
  }
  let shot = {}; const photo = () => { if (shot.from !== S.hand) shot = { from: S.hand, g: HMPhoto.glyphs(S.hand) }; return shot.g; };
  function fontList() {
    const box = $('#fonts'); box.innerHTML = '';
    const items = FONTS.slice(); if (Object.keys(S.own).length) items.unshift({ id: '*own', name: t('Your letters ({n})', { n: Object.keys(S.own).length }) });
    if (photo()) items.unshift({ id: '*photo', name: t('From your photo ({n})', { n: Object.keys(photo()).length }) });
    for (const f of items) {
      const b = document.createElement('button'), d = document.createElement('b'), n = document.createElement('small'), mine = f.id[0] === '*', on = f.id === '*own' ? S.useOwn : f.id === '*photo' ? S.usePhoto : !S.useOwn && !S.usePhoto && S.font === f.id;
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', on); b.dataset.font = f.id; b.tabIndex = on ? 0 : -1;
      d.textContent = t(mine ? 'My hand' : 'Dear friend'); d.setAttribute('aria-hidden', 'true'); if (!mine) d.style.fontFamily = `"hm-${f.id}"`; n.textContent = f.name;
      b.append(d, n); b.onclick = () => { S.useOwn = f.id === '*own'; S.usePhoto = f.id === '*photo'; if (!mine) S.font = f.id; fontList(); $(`[data-font="${CSS.escape(f.id)}"]`).focus(); update(); };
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
  const playing_ = on => { const b = $('#play'); b.dataset.on = on ? 1 : ''; b.textContent = t(on ? 'Stop' : 'Watch it written'); };
  function update() { clearTimeout(timer); timer = setTimeout(run, 50); keep(); }
  async function run() {
    const my = ++token; playing++; playing_(0);
    try {
      const ctx = await context(); if (my !== token) return;
      pages = HM.layout(S, ctx); let missing = new Set(ctx.missing), borrowed = new Set(ctx.borrowed);
      if (S.env) { pages.push(HM.envelope(S, ctx)); ctx.missing.forEach(c => missing.add(c)); ctx.borrowed.forEach(c => borrowed.add(c)); }
      cur = Math.min(cur, pages.length - 1); paint();
      const show = s => [...s].slice(0, 10).join(' ');
      if (missing.size) say(t('Left out, because no handwriting here has them: {list}', { list: show(missing) }));
      else if (borrowed.size && S.font !== 'Caveat') say(t('This hand has no {list}. Those letters use Caveat instead.', { list: show(borrowed) }));
      else if (!say.hold) say('');
    } catch (e) { say(e.message || t('The letter could not be drawn.')); }
  }
  function paint() {
    const p = pages[cur], cv = $('#page'); if (!p) return;
    last = HM.render(S, p, SCALE); cv.width = last.out.width; cv.height = last.out.height; cv.getContext('2d').drawImage(last.out, 0, 0);
    const letters = pages.filter(q => !q.envelope).length;
    $('#pageNo').textContent = p.envelope ? t('Envelope') : t('Page {a} of {b}', { a: cur + 1, b: letters });
    cv.setAttribute('aria-label', p.envelope ? t('Handwritten envelope') : t('Handwritten page {a} of {b}', { a: cur + 1, b: letters }));
    $('#prev').disabled = !cur; $('#next').disabled = cur >= pages.length - 1;
  }
  const go = d => { cur = Math.max(0, Math.min(pages.length - 1, cur + d)); playing++; playing_(0); paint(); $('#stage').scrollTop = 0; };
  $('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
  $('#again').onclick = () => { S.seed = (S.seed * 16807 + 11) % 99991; update(); };
  $('#play').onclick = () => {
    if ($('#play').dataset.on) { playing++; playing_(0); paint(); return; }
    const id = ++playing, p = pages[cur], c = $('#page').getContext('2d'), its = p.items, k = SCALE, up = S.size * 3.4 * k, dn = S.size * 2.2 * k; if (!its.length) return;
    c.drawImage(last.paper, 0, 0); playing_(1); let i = 0, t0 = performance.now(); const speed = Math.max(26, its.length / 14), L = last;
    (function step(t) {
      if (id !== playing) return;
      const to = Math.min(its.length, Math.floor((t - t0) / 1000 * speed));
      for (; i < to; i++) { const a = its[i], x = Math.max(0, (a.x - S.size * .5) * k), y = Math.max(0, a.y * k - up), w = Math.min(L.ink.width - x, (a.adv + S.size) * k), h = Math.min(L.ink.height - y, up + dn);
        if (w > 0 && h > 0) c.drawImage(L.out, x, y, w, h, x, y, w, h); }
      if (i < its.length) requestAnimationFrame(step); else { playing_(0); c.drawImage(L.out, 0, 0); }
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
    $('#sizeSel').value = `${S.pageW}x${S.pageH}`; $('#signClear').hidden = !S.signature; $('#signBtn').textContent = t(S.signature ? 'Redraw signature' : 'Draw your signature');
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
  function replace(v, msg) { // goes through the text box so that undo works
    const old = S.text; tabs[0].click(); text.focus(); text.select(); if (!document.execCommand(v ? 'insertText' : 'delete', false, v)) text.value = v;
    S.text = text.value; cur = 0; update(); $('.panel').scrollTop = 0; if (old.trim() && old !== SAMPLE.en && old !== SAMPLE.tr) hold(t(msg), 6000);
  }
  const hold = (m, ms) => { say.hold = true; say(m, ms); setTimeout(() => { say.hold = false; }, 1200); };
  const REPLACED = 'Text replaced. Press Ctrl+Z or ⌘Z in the letter box to get yours back.';
  $$('[data-sample]').forEach(b => b.onclick = () => replace(SAMPLE[b.dataset.sample], 'Sample added. Press Ctrl+Z or ⌘Z in the letter box to get yours back.'));
  $('#clear').onclick = () => replace('', REPLACED);
  $$('[data-mark]').forEach(b => b.onclick = () => {
    const m = b.dataset.mark, a = text.selectionStart, z = text.selectionEnd, v = text.value; let from = a, to = z, ins;
    if (m === '---') ins = (a && v[a - 1] !== '\n' ? '\n' : '') + '---\n' + v.slice(a, z);
    else if (m === '>>') { from = to = v.lastIndexOf('\n', a - 1) + 1; ins = '>> '; if (v.startsWith('>>', from)) { to = from + (v[from + 2] === ' ' ? 3 : 2); ins = ''; } }
    else { if (a === z) { say(t('Select some words first.'), 3000); text.focus(); return; } ins = m + v.slice(a, z) + m; }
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
    [...w.children].forEach(b => { b.classList.toggle('done', !!S.own[b.textContent]); b.setAttribute('aria-current', b.textContent === ch); b.setAttribute('aria-label', S.own[b.textContent] ? t('{c}, drawn', { c: b.textContent }) : b.textContent); });
  }
  function pick(c) { ch = c; const o = S.own[c]; op.set(o ? o.strokes.map(q => q.map(p => [(p[0] - .16) * XH + o.ox, BASE - p[1] * XH, p[2]])) : []); chars(); const b = $('#chars [aria-current=true]'); b && b.scrollIntoView({ block: 'nearest' }); }
  od.querySelector('canvas').addEventListener('drawn', () => { storeChar(); chars(); });
  $('#ownBtn').onclick = () => { od.showModal(); document.fonts.ready.then(() => pick(CH.find(c => !S.own[c]) || 'a')); };
  od.querySelector('[data-clear]').onclick = () => { op.set([]); storeChar(); chars(); };
  od.querySelector('[data-next]').onclick = () => pick(CH[(CH.indexOf(ch) + 1) % CH.length]);
  od.querySelector('[data-ok]').onclick = () => od.close();
  od.onclose = () => { S.useOwn = !!Object.keys(S.own).length; if (S.useOwn) S.usePhoto = false; fontList(); update(); };

  /* ---------- Files ---------- */
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
  const blob = (cv, t, q) => new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(Error(t('This browser could not create the image.'))), t, q));
  const menu = $('#exportMenu'), eb = $('#export'), toggle = on => { menu.hidden = !on; eb.setAttribute('aria-expanded', on); };
  eb.onclick = () => toggle(menu.hidden); document.addEventListener('click', e => { if (!e.target.closest('.menu')) toggle(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { toggle(false); eb.focus(); } });
  $$('[data-x]').forEach(b => b.onclick = async () => {
    toggle(false); eb.disabled = true; say(t('Preparing your file…')); await new Promise(r => setTimeout(r, 40));
    clearTimeout(timer); await run(); const p = pages[cur], n = p.envelope ? 'envelope' : `letter-page-${cur + 1}`, dpi = 300 / 25.4;
    try {
      if (b.dataset.x === 'pdf') {
        const out = [];
        for (let i = 0; i < pages.length; i++) { say(t('Writing page {a} of {b}…', { a: i + 1, b: pages.length })); await new Promise(r => setTimeout(r, 20)); const { out: cv } = HM.render(S, pages[i], 220 / 25.4), bl = await blob(cv, 'image/jpeg', .92); out.push({ data: new Uint8Array(await bl.arrayBuffer()), w: cv.width, h: cv.height, mmW: pages[i].w, mmH: pages[i].h }); }
        download(HM.pdf(out), 'handwritten-letter.pdf');
      } else if (b.dataset.x === 'png') download(await blob(HM.render(S, p, dpi).out, 'image/png'), n + '.png');
      else if (b.dataset.x === 'ink') download(await blob(HM.inkLayer(S, p, dpi), 'image/png'), n + '-ink.png');
      else download(new Blob([HM.svg(S, p)], { type: 'image/svg+xml' }), n + '.svg');
      say(t('Your file is ready.'), 3500);
    } catch (e) { say(e.message); } eb.disabled = false;
  });
  const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  function addFont(id, name, buf) {
    const f = opentype.parse(buf); if (!HM.has(f, 'x')) throw Error(t('That font has no Latin letters.'));
    loaded[id] = Promise.resolve(f); custom[id] = { name, data: b64(buf) }; if (!FONTS.some(q => q.id === id)) FONTS.unshift({ id, name, joined: false });
    try { const ff = new FontFace('hm-' + id, buf.slice(0)); ff.load().then(x => document.fonts.add(x)).catch(() => { }); } catch (e) { }
  }
  $('#fontBtn').onclick = () => $('#fontFile').click();
  $('#fontFile').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const id = 'user-' + Date.now(); addFont(id, f.name.replace(/\.\w+$/, ''), await f.arrayBuffer()); S.font = id; S.useOwn = S.usePhoto = false; fontList(); update(); } catch (x) { say(t('That file could not be read as a font. Use TTF, OTF or WOFF.'), 6000); } };
  const pack = () => ({ app: 'handwritten-mail', version: 2, settings: S, font: custom[S.font] || null });
  function unpack(j) {
    if (!j || j.app !== 'handwritten-mail' || !j.settings) throw 0; const s = j.settings;
    const next = {}; for (const k in DEFAULTS) next[k] = s[k] !== undefined && (DEFAULTS[k] === null || typeof s[k] === typeof DEFAULTS[k]) ? s[k] : DEFAULTS[k];
    if (!(j.version >= 2)) next.slips = 0; // letters saved before mistakes existed stay as they were
    for (const list of Object.values(SL)) for (const [k, , lo, hi] of list) next[k] = Math.min(hi, Math.max(lo, next[k]));
    for (const k of ['ink', 'paperColor']) if (!/^#[0-9a-f]{6}$/i.test(next[k])) next[k] = DEFAULTS[k];
    if (!$(`#sizeSel option[value="${CSS.escape(next.pageW + 'x' + next.pageH)}"]`)) { next.pageW = 210; next.pageH = 297; }
    if (!HMPhoto.glyphs(next.hand)) { next.hand = null; next.usePhoto = false; }
    if (j.font && j.font.data) addFont(next.font, j.font.name, Uint8Array.from(atob(j.font.data), c => c.charCodeAt(0)).buffer); else if (!FONTS.some(q => q.id === next.font)) next.font = 'Caveat';
    Object.assign(S, next); fixSign(); cur = 0;
  }
  $('#save').onclick = () => { download(new Blob([JSON.stringify(pack())], { type: 'application/json' }), 'my-letter.json'); say(t('Saved. Use Open to carry on later.'), 3500); };
  $('#open').onclick = () => $('#openFile').click();
  $('#openFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { unpack(JSON.parse(await f.text())); fontList(); sync(); update(); } catch (x) { say(t('That is not a saved Handwritten Mail letter.'), 5000); }
  };

  /* ---------- Keeping work in this browser ---------- */
  const pref = { get(k) { try { return localStorage.getItem('handwritten-mail-' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('handwritten-mail-' + k, v); } catch (e) { } } };
  let keepOn = pref.get('keep') !== 'off', ready = false, keepT = 0, savedAt = null, dirty = false, dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const q = indexedDB.open('handwritten-mail', 1); q.onupgradeneeded = () => q.result.createObjectStore('work'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }).catch(e => { dbp = null; throw e; }));
  const box_ = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const x = d.transaction('work', mode), q = fn(x.objectStore('work')); x.oncomplete = () => ok(q.result); x.onerror = x.onabort = () => no(x.error); }); };
  function keepNote(m) { $('#keep').checked = keepOn; $('#keepNote').textContent = m || (!keepOn ? t('Not saved in this browser') : savedAt ? t('Saved at {time}', { time: savedAt.toLocaleTimeString(HMText.lang, { hour: '2-digit', minute: '2-digit' }) }) : ''); }
  function keep() { if (!ready || !keepOn) return; dirty = true; clearTimeout(keepT); keepT = setTimeout(flush, 600); }
  async function flush() {
    clearTimeout(keepT); if (!ready || !keepOn || !dirty) return; dirty = false;
    try { const data = JSON.stringify(pack()); await box_('readwrite', o => o.put(data, 'letter')); if (!keepOn) return; savedAt = new Date(); keepNote(); } catch (e) { keepNote(t('This browser would not keep your work. Use Save to keep it as a file.')); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); window.addEventListener('pagehide', flush);
  $('#keep').onchange = async e => {
    keepOn = e.target.checked; pref.set('keep', keepOn ? 'on' : 'off'); clearTimeout(keepT);
    if (keepOn) { keep(); keepNote(); return; }
    savedAt = null; dirty = false; keepNote(); try { await box_('readwrite', o => o.delete('letter')); say(t('Your saved work was removed from this browser.'), 4000); } catch (x) { }
  };

  /* ---------- Handwriting from a photo ---------- */
  const pd = $('#photoDlg'), stepTo = n => pd.querySelectorAll('[data-step]').forEach(e => { e.hidden = e.dataset.step !== n; }), pn = m => { $('#photoNote').textContent = m || ''; }, soon = () => new Promise(r => setTimeout(r, 40));
  let pic = null, corners = null, found = null, dropped = new Set(), grab = -1;
  const pcv = $('#photoCv');
  function drawPic() {
    const k = Math.min(1, 1100 / Math.max(pic.width, pic.height)); pcv.width = pic.width * k; pcv.height = pic.height * k; const c = pcv.getContext('2d'); c.drawImage(pic, 0, 0, pcv.width, pcv.height);
    const q = corners.map(p => [p[0] * k, p[1] * k]), r = pcv.width / (pcv.clientWidth || pcv.width); c.strokeStyle = '#b3261e'; c.lineWidth = 2 * r; c.beginPath(); q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
    q.forEach((p, i) => { c.beginPath(); c.arc(p[0], p[1], 12 * r, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.stroke(); c.beginPath(); c.arc(p[0], p[1], 2 * r, 0, 7); c.fillStyle = '#b3261e'; c.fill(); if (!i) { c.beginPath(); c.arc(p[0], p[1], 17 * r, 0, 7); c.stroke(); } });
  }
  const at = e => { const b = pcv.getBoundingClientRect(); return [(e.clientX - b.left) * pic.width / b.width, (e.clientY - b.top) * pic.height / b.height]; };
  pcv.onpointerdown = e => { const p = at(e), d = corners.map(q => Math.hypot(q[0] - p[0], q[1] - p[1])); grab = d.indexOf(Math.min(...d)); try { pcv.setPointerCapture(e.pointerId); } catch (x) { } corners[grab] = p; drawPic(); };
  pcv.onpointermove = e => { if (grab < 0) return; const p = at(e); corners[grab] = [Math.max(0, Math.min(pic.width, p[0])), Math.max(0, Math.min(pic.height, p[1]))]; drawPic(); };
  pcv.onpointerup = pcv.onpointercancel = () => { grab = -1; };
  function thumbs() {
    const w = $('#photoChars'), g = HMPhoto.glyphs(found) || {}; w.innerHTML = ''; let n = 0;
    for (const ch of new Set(HMPhoto.CELLS)) (g[ch] || []).forEach((q, i) => {
      const b = document.createElement('button'), cv = document.createElement('canvas'), id = ch + i, name = t('{c}, sample {n}', { c: ch, n: i + 1 }); n++; cv.width = cv.height = 88; const c = cv.getContext('2d'), k = Math.min(24, 76 / q.adv);
      c.setTransform(k, 0, 0, -k, 44 - q.adv * k / 2, 56); c.beginPath(); for (const m of q.cmds) m.type === 'M' ? c.moveTo(m.x, m.y) : m.type === 'Q' ? c.quadraticCurveTo(m.x1, m.y1, m.x, m.y) : c.closePath(); c.fillStyle = '#1d3a6e'; c.fill();
      const s = document.createElement('small'); s.textContent = ch; b.append(cv, s); b.setAttribute('aria-label', name); b.setAttribute('aria-pressed', 'true');
      b.onclick = () => { const off = dropped.has(id); off ? dropped.delete(id) : dropped.add(id); b.setAttribute('aria-pressed', off); $('#photoUse').disabled = dropped.size >= n; }; w.append(b);
    });
    return n;
  }
  async function readSheet() {
    pn(t('Reading your photo…')); await soon(); found = HMPhoto.collect(HMPhoto.grey(pic), corners); dropped = new Set(); const n = thumbs();
    if (!n) { stepTo('corners'); drawPic(); pn(t('No letters were found. Check the corners, or use a darker pen.')); return; }
    $('#photoUse').disabled = false; stepTo('letters'); pn(t('Found {n} letters and marks. Tap any that look wrong to leave them out.', { n }));
  }
  $('#photoBtn').onclick = () => { stepTo('start'); pn(''); $('#photoForget').hidden = !S.hand; pd.showModal(); };
  $('#photoSheet').onclick = async () => { await document.fonts.load('600 20px UI'); await document.fonts.load('400 20px UI', 'ğşı'); const cv = HMPhoto.sheet(t('Handwriting sheet'), [t('One letter in each box, dark pen, sitting on the line. Keep the four black squares clear.'), t('Then photograph the whole page and add it in Handwritten Mail.')], 220 / 25.4), b = await blob(cv, 'image/jpeg', .93); download(HM.pdf([{ data: new Uint8Array(await b.arrayBuffer()), w: cv.width, h: cv.height, mmW: 210, mmH: 297 }]), 'handwriting-sheet.pdf'); };
  pd.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => $('#photoFile').click());
  $('#photoFile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; pn(t('Reading your photo…')); await soon();
    try {
      pic = await HMPhoto.open(f); corners = HMPhoto.find(HMPhoto.grey(pic)); if (corners) return await readSheet();
      const w = pic.width, h = pic.height; corners = [[w * .1, h * .08], [w * .9, h * .08], [w * .9, h * .92], [w * .1, h * .92]]; stepTo('corners'); drawPic(); pn(t('The four black squares were not found. Place the dots by hand, or try another photo.'));
    } catch (x) { stepTo('start'); pn(t(x.message)); }
  };
  $('#photoRead').onclick = readSheet; $('#photoMove').onclick = () => { stepTo('corners'); drawPic(); pn(''); };
  $('#photoUse').onclick = () => { const hand = {}; for (const [ch, l] of Object.entries(found)) { const k = l.filter((_, i) => !dropped.has(ch + i)); if (k.length) hand[ch] = k; } S.hand = hand; S.usePhoto = true; S.useOwn = false; pd.close(); fontList(); update(); };
  $('#photoForget').onclick = () => { S.hand = null; S.usePhoto = false; pd.close(); fontList(); update(); };
  pd.querySelectorAll('[data-close]').forEach(b => b.onclick = () => pd.close()); pd.onclose = () => { pic = null; found = null; };

  /* ---------- Language and start ---------- */
  function setLang(l) {
    HMText.set(l); const o = HMText.lang === 'tr' ? 'en' : 'tr', b = $('#lang'); b.textContent = o.toUpperCase(); b.lang = o; b.setAttribute('aria-label', o === 'tr' ? 'Türkçe' : 'English'); b.title = o === 'tr' ? 'Türkçe' : 'English';
    fontList(); sync(); playing_(0); keepNote(); HMAI.show();
  }
  $('#lang').onclick = () => { const l = HMText.lang === 'tr' ? 'en' : 'tr'; pref.set('lang', l); if (S.text === SAMPLE.en || S.text === SAMPLE.tr) S.text = SAMPLE[l]; setLang(l); update(); };
  window.HMApp = { text: () => S.text, replace: v => replace(v, REPLACED) };
  (async () => {
    HMText.collect(document.body); const l = pref.get('lang') || (/^tr/i.test(navigator.language) ? 'tr' : 'en'); S.text = SAMPLE[l] || SAMPLE.en; let back = false;
    if (keepOn) try { const d = await Promise.race([box_('readonly', o => o.get('letter')), new Promise((_, no) => setTimeout(() => no(0), 3000))]); if (d) { unpack(JSON.parse(d)); back = S.text !== SAMPLE.en && S.text !== SAMPLE.tr; } } catch (e) { }
    $('#aiLang').value = l === 'tr' ? 'tr' : 'en'; setLang(l); await run(); ready = true; if (back) hold(t('Welcome back. Your letter is as you left it.'), 3500);
  })();
})();
