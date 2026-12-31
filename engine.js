/* Handwritten Mail: layout + ink engine. All geometry is in millimetres, so
   the preview and a 300 dpi export show the same letter. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  /* ---------- Repeatable randomness ---------- */
  function hash(a, b, c) {
    let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647 ^ 0x5bd1e995)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b); return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  }
  const T = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) T[i] = hash(i, 17, 91);
  // Smooth 2D noise in 0..1
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const r0 = (yi & 255) << 8, r1 = ((yi + 1) & 255) << 8, c0 = xi & 255, c1 = (xi + 1) & 255;
    const a = T[r0 | c0], b = T[r0 | c1], c = T[r1 | c0], d = T[r1 | c1];
    return a + (b - a) * fx + (c - a + (a - b - c + d) * fx) * fy;
  }
  const sn = (x, y) => noise(x, y) * 2 - 1;

  /* ---------- Text parsing ---------- */
  // ~~crossed out~~, __underlined__, ">> " right-aligned line, "---" new page
  function parse(text) {
    let strike = false, under = false;
    return text.normalize('NFC').replace(/\r/g, '').replace(/\t/g, '    ').split('\n').map(raw => {
      if (/^\s*---\s*$/.test(raw)) return { pageBreak: true };
      const right = /^>>\s?/.test(raw); if (right) raw = raw.replace(/^>>\s?/, '');
      const words = []; let w = null, lead = 0; const cs = Array.from(raw);
      for (let i = 0; i < cs.length; i++) {
        if (cs[i] === '~' && cs[i + 1] === '~') { strike = !strike; i++; continue; }
        if (cs[i] === '_' && cs[i + 1] === '_') { under = !under; i++; continue; }
        if (/\s/.test(cs[i])) { if (!w && !words.length) lead++; w = null; continue; }
        if (!w) { w = []; words.push(w); }
        w.push({ ch: cs[i], strike, under });
      }
      return { right, words, lead };
    });
  }

  /* ---------- Mistakes a writer makes and then puts right ---------- */
  // Every slip is corrected on the page, so the letter still says what was typed.
  const NEAR = { a: 'oe', b: 'dh', c: 'eo', d: 'ab', e: 'ai', f: 't', g: 'yq', h: 'nb', i: 'eı', j: 'i', k: 'h', l: 't', m: 'n', n: 'mu', o: 'au', p: 'b', q: 'g', r: 'ns', s: 'cz', t: 'lf', u: 'nv', v: 'u', w: 'v', x: 'z', y: 'g', z: 's', 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u' };
  const LETTER = /\p{L}/u, LOWER = /\p{Ll}/u;
  function slips(S, paras) {
    const kinds = [S.slipOver && 'over', S.slipCross && 'cross', S.slipAdd && 'add'].filter(Boolean), seed = S.seed | 0;
    if (!S.slips || !kinds.length) return paras;
    paras.forEach((p, pi) => {
      if (!p.words || p.words.length < 2) return;
      const out = []; let calm = 0;
      p.words.forEach((w, wi) => {
        const id = pi * 1009 + wi, R = q => hash(seed, id, q), n = w.length;
        const plain = w.every(c => !c.strike && !c.under), body = w.filter(c => LETTER.test(c.ch)), whole = plain && body.length === n;
        out.push(w);
        if (calm-- > 0 || !plain || body.length < 2 || R(41) > S.slips * 0.17) return;
        const can = kinds.filter(k => k === 'over' ? n > 2 && w.some((c, i) => i && NEAR[c.ch]) : k === 'cross' ? body.length > 3 && LETTER.test(w[0].ch) : whole && n < 8 && wi > 0 && wi < p.words.length - 1 && LOWER.test(w[0].ch));
        if (!can.length) return;
        const kind = can[Math.floor(R(42) * can.length)]; calm = 2;
        if (kind === 'over') {
          const at = w.map((c, i) => i).filter(i => i && NEAR[w[i].ch]), i = at[Math.floor(R(43) * at.length)], alt = NEAR[w[i].ch];
          out[out.length - 1] = w.map((c, j) => j === i ? Object.assign({}, c, { wrong: alt[Math.floor(R(44) * alt.length)] }) : c);
        } else if (kind === 'cross') {
          let bad = []; for (const c of w) { if (!LETTER.test(c.ch)) break; bad.push(c.ch); }
          const L = bad.length, i = 1 + Math.floor(R(45) * Math.max(1, L - 2)), how = R(46);
          if (L < 4) return;
          if (how < 0.4) bad = bad.slice(0, 2 + Math.floor(R(47) * (Math.min(L, 6) - 2)));
          else if (how < 0.7 && bad[i] !== bad[i + 1]) [bad[i], bad[i + 1]] = [bad[i + 1], bad[i]];
          else bad.splice(i, 1);
          out.splice(out.length - 1, 0, bad.map(ch => ({ ch, strike: true, under: false })));
        } else { w = w.slice(); w.squeezed = true; out[out.length - 1] = w; }
      });
      p.words = out;
    });
    return paras;
  }

  /* ---------- Glyph lookup ---------- */
  function face(font) {
    if (font._hm) return font._hm;
    const g = font.charToGlyph('x'), bb = g.getBoundingBox();
    const xh = bb.y2 > 0 ? bb.y2 : font.unitsPerEm * 0.45;
    const sp = font.charToGlyph(' ');
    return (font._hm = { xh, space: Math.max((sp && sp.advanceWidth) || 0, xh * 0.62), cache: new Map(), kern: new Map() });
  }
  const has = (font, ch) => font.charToGlyphIndex(ch) > 0;
  // Fonts without full Turkish: build the letter from the hand's own base letter.
  const TURKISH = { 'ı': 'i', 'ğ': 'g', 'ş': 's', 'Ğ': 'G', 'İ': 'I', 'Ş': 'S' };
  function compose(font, ch) {
    const base = TURKISH[ch]; if (!base || !has(font, base)) return null;
    const f = face(font), h = f.xh, g = font.charToGlyph(base), subs = [];
    for (const c of g.path.commands) { if (c.type === 'M') subs.push([]); subs[subs.length - 1].push(c); }
    const low = s => Math.min(...s.filter(c => c.type !== 'Z').map(c => c.y));
    let cmds = ch === 'ı' ? subs.filter(s => low(s) < h * 0.8).flat() : g.path.commands.slice();
    const bb = g.getBoundingBox(), x = (bb.x1 + bb.x2) / 2 + (base === 'g' ? h * 0.05 : 0), t = h * 0.13;
    const M = (x, y) => ({ type: 'M', x, y }), Q = (x1, y1, x, y) => ({ type: 'Q', x1, y1, x, y }), Z = { type: 'Z' };
    if (ch === 'ğ' || ch === 'Ğ') { const y = Math.max(bb.y2, h) + h * 0.42, w = h * 0.3; cmds.push(M(x - w, y), Q(x, y - h * 0.5, x + w, y + h * 0.05), Q(x, y - h * 0.5 + t * 2.2, x - w, y), Z); }
    if (ch === 'İ') { const y = bb.y2 + h * 0.3, r = h * 0.1; cmds.push(M(x - r, y), Q(x - r, y + r * 1.3, x, y + r), Q(x + r * 1.3, y + r, x + r, y), Q(x + r, y - r, x, y - r), Q(x - r, y - r, x - r, y), Z); }
    if (ch === 'ş' || ch === 'Ş') { const y = Math.max(bb.y1, -h * 0.1) + t * 0.6; cmds.push(M(x - t * 0.4, y), Q(x - t * 0.6, y - h * 0.16, x - t * 0.2, y - h * 0.17), Q(x + h * 0.3, y - h * 0.24, x + h * 0.08, y - h * 0.45), Q(x - h * 0.04, y - h * 0.55, x - h * 0.2, y - h * 0.5), Q(x + h * 0.14, y - h * 0.42, x + h * 0.09, y - h * 0.31), Q(x + h * 0.03, y - h * 0.25, x - t, y - h * 0.25), Q(x - t * 1.1, y - h * 0.12, x - t * 0.7, y), Z); }
    return { font, g, cmds, adv: g.advanceWidth / h, xh: h };
  }
  function lookup(ch, ctx) {
    const own = ctx.own && ctx.own[ch];
    if (own) return { own, adv: own.adv };
    const shots = ctx.photo && ctx.photo[ch]; // letters read from a photographed sheet
    if (shots) { const k = ctx.turn[ch] = (ctx.turn[ch] || 0) + 1; return shots[k % shots.length]; }
    if (TURKISH[ch] && !has(ctx.font, ch)) {
      const cache = face(ctx.font).cache; if (!cache.has(ch)) cache.set(ch, compose(ctx.font, ch));
      if (cache.get(ch)) return cache.get(ch);
    }
    for (const font of [ctx.font, ctx.fallback]) {
      if (!font || !has(font, ch)) continue;
      const f = face(font); let e = f.cache.get(ch);
      if (!e) { const g = font.charToGlyph(ch); e = { font, g, cmds: g.path.commands, adv: g.advanceWidth / f.xh, xh: f.xh }; f.cache.set(ch, e); }
      if (font !== ctx.font) ctx.borrowed.add(ch);
      return e;
    }
    ctx.missing.add(ch); return null;
  }

  /* ---------- Layout: text -> pages of placed glyphs ---------- */
  function layout(S, ctx) {
    ctx.missing = new Set(); ctx.borrowed = new Set(); ctx.turn = {};
    const pages = [], W = S.pageW, H = S.pageH, mL = S.paper === 'school' ? Math.max(S.margin, 25) : S.margin, mR = S.margin;
    const width = W - mL - mR, xh = S.size, gap = S.lineGap;
    const perPage = Math.max(1, Math.floor((H - S.margin * 1.7) / gap));
    const joined = ctx.joined ? 0.15 : 1, seed = S.seed | 0;
    let page = null, n = 0, gi = 0, lineNo = 0;
    const newPage = () => { page = { items: [], marks: [], lines: [], w: W, h: H, seed: seed + pages.length * 101 }; pages.push(page); n = 0; };
    newPage();
    const kern = (a, b) => {
      if (!a || !b || !a.font || a.font !== b.font) return 0;
      const m = face(a.font).kern, key = a.g.index * 65536 + b.g.index; let v = m.get(key);
      if (v === undefined) { try { v = a.font.getKerningValue(a.g, b.g) / a.xh || 0; } catch (e) { v = 0; } m.set(key, v); }
      return v;
    };
    const build = word => {
      let x = 0, prev = null; const out = [];
      for (const c of word) {
        const g = lookup(c.ch, ctx); if (!g) continue;
        x += kern(prev, g) * xh; const a = g.adv * xh * S.width;
        out.push({ c, g, x, adv: a, wrong: c.wrong && lookup(c.wrong, ctx) }); x += a + S.tracking * xh * joined; prev = g;
      }
      return { gs: out, w: x };
    };
    const spaceW = face(ctx.font).space / face(ctx.font).xh * xh * S.wordGap;
    const emit = (row, right, isLast) => {
      if (n >= perPage) newPage();
      const y = S.margin * 0.85 + gap * (n + 1) - gap * 0.12, L = lineNo++;
      const tired = 1 + S.tired * (n / perPage) * 1.8;
      const total = row.reduce((s, w, i) => s + w.w + (i ? spaceW : 0), 0);
      let x = right ? W - mR - total : mL;
      x += (hash(seed, L, 1) - 0.4) * S.drift * 6 * tired * (right ? -0.5 : 1);
      const ln = { y, L, slope: (hash(seed, L, 2) - 0.55) * 0.012 * S.wander * tired, x0: x, tired, x1: x };
      page.lines.push(ln);
      const later = [];
      row.forEach((w, wi) => {
        if (wi) x += spaceW * (1 + (hash(seed, gi, 3) - 0.5) * S.spacing * 0.9 * tired);
        w.gs.forEach(o => {
          const id = gi++, v = S.variation * tired, r = q => hash(seed, id, q) * 2 - 1;
          const it = {
            g: o.g, x: x + o.x + r(4) * S.spacing * xh * 0.09 * joined, y, adv: o.adv, ln, id,
            rot: r(5) * v * 0.055 * joined, dy: r(6) * v * xh * 0.09 * joined,
            sx: 1 + r(7) * v * 0.08 * joined, sy: 1 + r(8) * v * 0.09 * (joined < 1 ? 0.4 : 1),
            slant: Math.tan((S.slant + r(9) * v * 2.2 * joined) * Math.PI / 180), v,
            ink: S.dip ? 1 - S.dip * 0.6 * ((id % 46) / 46) ** 1.6 : 1
          };
          if (o.wrong) { // the wrong letter first, then the right one pressed on top
            page.items.push(Object.assign({}, it, { g: o.wrong, x: it.x + (it.adv - o.wrong.adv * xh * S.width) / 2, adv: o.wrong.adv * xh * S.width, dy: it.dy + xh * 0.05, ink: it.ink * 0.9 }));
            it.bold = 1; it.ink *= 1.2;
          }
          page.items.push(it);
          for (const kind of ['strike', 'under']) {
            if (!o.c[kind]) continue;
            const last = page.marks[page.marks.length - 1], prev = page.marks.find(m => m.kind === kind && m.ln === ln && m.end === id - 1);
            if (prev) { prev.x1 = it.x + it.adv; prev.end = id; }
            else page.marks.push({ kind, ln, x0: it.x, x1: it.x + it.adv, end: id, id, y });
          }
        });
        x += w.w;
        if (w.squeeze) later.push([w.squeeze, x + spaceW / 2]);
        // A dragged pen between words: rare faint flick
        if (S.drag && wi < row.length - 1 && hash(seed, gi, 11) < S.drag * 0.22)
          page.marks.push({ kind: 'drag', ln, x0: x - xh * 0.1, x1: x + spaceW * 0.95, y, id: gi });
        if (S.blots && hash(seed, gi, 12) < S.blots * 0.035)
          page.marks.push({ kind: 'blot', ln, x0: x, y: y + (hash(seed, gi, 13) - 0.6) * xh * 2, r: xh * mix(0.08, 0.3, hash(seed, gi, 14) ** 2), id: gi });
      });
      for (const [w, at] of later) { // a forgotten word, squeezed in above the line
        const sc = 0.76, ww = w.w * sc, up = Math.min(xh * 1.72, gap * 0.56), x0 = clamp(at - ww * 0.45, mL * 0.5, W - mR * 0.4 - ww);
        page.marks.push({ kind: 'caret', ln, x0: at - xh * 0.45, x1: at + xh * 0.45, y, id: gi });
        for (const o of w.gs) {
          const id = gi++, q = k => hash(seed, id, k) * 2 - 1, v = S.variation;
          page.items.push({ g: o.g, x: x0 + o.x * sc, y: y - up, adv: o.adv * sc, ln, id, sc, rot: q(5) * v * 0.05 * joined, dy: q(6) * v * xh * 0.05 * joined, sx: 1, sy: 1, slant: Math.tan(S.slant * Math.PI / 180), v, ink: 1 });
        }
      }
      ln.x1 = x; n++;
    };
    for (const p of slips(S, parse(S.text))) {
      if (p.pageBreak) { newPage(); continue; }
      if (!p.words.length) { if (n < perPage) n++; continue; }
      let row = [], used = 0;
      if (!p.right && (S.indent || p.lead)) { const w = S.indent ? xh * 5 : p.lead * spaceW; row.push({ gs: [], w }); used = w; }
      for (const word of p.words) {
        let b = build(word);
        if (word.squeezed && row.length && row[row.length - 1].gs.length && !row[row.length - 1].squeeze && b.w < width / 3) { row[row.length - 1].squeeze = b; continue; }
        const rest = [];
        if (b.w > width) { // break words wider than the page
          let part = [], acc = 0;
          for (let i = 0; i < b.gs.length; i++) {
            if (acc + b.gs[i].adv + xh * 0.4 > width && part.length) { rest.push(build(part)); part = []; acc = 0; }
            part.push(b.gs[i].c); acc += b.gs[i].adv + S.tracking * xh * joined;
          }
          if (part.length) rest.push(build(part));
        } else rest.push(b);
        for (const q of rest) {
          if (!q.gs.length) continue;
          if (row.length && used + spaceW + q.w > width) { emit(row, p.right); row = []; used = 0; }
          used += (row.length ? spaceW : 0) + q.w; row.push(q);
        }
      }
      if (row.some(r => r.gs.length)) emit(row, p.right);
    }
    if (S.signature && S.signature.length) {
      const h = 20, need = Math.ceil(h / gap);
      if (n + need > perPage) newPage();
      const sw = Math.min(width, S.signature.w * h);
      page.sign = { strokes: S.signature, x: S.signRight ? W - mR - sw : mL, y: S.margin * 0.85 + gap * n + 2, h };
    }
    return pages;
  }

  function envelope(S, ctx) {
    const base = Object.assign({}, S, { pageW: 220, pageH: 110, paper: 'plain', signature: null, indent: false, blots: 0, tired: 0, crease: 0, slips: 0 });
    const block = (text, size, gap, x, y, w) => {
      const p = layout(Object.assign({}, base, { text, size, lineGap: gap, pageH: 9999, margin: 0, pageW: w }), ctx)[0];
      p.lines.forEach(l => { l.y += y; l.x0 += x; }); p.items.forEach(i => { i.x += x; i.y += y; });
      p.marks.forEach(i => { i.x0 += x; i.x1 += x; i.y += y; }); return p;
    };
    const m1 = new Set(), a = block(S.from || '', S.size * 0.8, S.size * 2.7, 12, 7, 85);
    ctx.missing.forEach(c => m1.add(c));
    const b = block(S.to || '', S.size * 1.2, S.size * 3.7, 96, 40, 112);
    m1.forEach(c => ctx.missing.add(c));
    return { items: a.items.concat(b.items), marks: a.marks.concat(b.marks), lines: a.lines.concat(b.lines), w: 220, h: 110, seed: S.seed + 7777, envelope: true };
  }

  /* ---------- Drawing: one shape stream for canvas and SVG ---------- */
  // The warp depends on the position on the page, so joined letters stay
  // joined while no two copies of a letter come out the same.
  function warper(S, page) {
    const sd = (page.seed % 997) * 3.17;
    return (X, Y, ln, v) => {
      const t = ln ? ln.tired : 1, L = ln ? ln.L * 7.3 : 0, a = S.size * 0.085 * v;
      if (ln) Y += (X - ln.x0) * ln.slope + sn(X / 21 + sd, L) * S.wander * S.size * 0.22 * t;
      const f = 1 / (S.size * 1.15);
      return [X + sn(X * f + sd, Y * f + 11) * a * 1.25, Y + sn(X * f + 57, Y * f + sd) * a];
    };
  }
  function draw(S, page, sink) {
    const warp = warper(S, page), press = X => 1 + sn(X / 5.5, page.seed % 91) * S.pressure * 0.75;
    for (const it of page.items) {
      const { g, ln } = it, cs = Math.cos(it.rot), sn_ = Math.sin(it.rot), half = it.adv / 2;
      const k = (g.own ? S.size : S.size / g.xh) * (it.sc || 1), kx = k * it.sx * S.width, ky = k * it.sy;
      const pt = (u, v) => {
        let px = u * kx + v * ky * it.slant - half, py = -v * ky;
        return warp(it.x + half + px * cs - py * sn_, it.y + it.dy + px * sn_ + py * cs, ln, it.v);
      };
      const pr = press(it.x + ln.L * 31), dens = clamp(it.ink * mix(1, pr, 0.35), 0.15, 1.25);
      if (g.own) {
        for (const st of g.own.strokes) sink.line(st.map(p => { const q = pt(p[0], p[1]); return [q[0], q[1], S.penWidth * pr * mix(1, 0.4 + p[2] * 1.2, S.pressure)]; }), dens);
        continue;
      }
      const out = [];
      for (const c of g.cmds) {
        if (c.type === 'Z') { out.push(['Z']); continue; }
        const o = [c.type];
        if (c.type === 'C') o.push(...pt(c.x1, c.y1), ...pt(c.x2, c.y2));
        if (c.type === 'Q') o.push(...pt(c.x1, c.y1));
        o.push(...pt(c.x, c.y)); out.push(o);
      }
      sink.path(out, dens, Math.max(0, (S.penWidth - 0.3) * 0.5 + 0.06 + (pr - 1) * S.penWidth * 0.32) + (it.bold ? S.penWidth * 0.24 : 0), it);
    }
    for (const m of page.marks) {
      const pts = [], N = 14, w = S.penWidth;
      if (m.kind === 'blot') {
        const [x, y] = warp(m.x0, m.y, m.ln, 1); sink.line([[x, y, m.r * 2], [x + m.r * 0.3, y + m.r * 0.2, m.r * 1.7]], 1.2); continue;
      }
      if (m.kind === 'caret') {
        const h = S.size, mid = (m.x0 + m.x1) / 2, V = [[m.x0, m.y + h * 0.55], [mid, m.y - h * 0.25], [m.x1, m.y + h * 0.5]];
        const line = []; for (let i = 0; i < 2; i++) for (let j = 0; j <= 5; j++) { const t = j / 5, q = warp(mix(V[i][0], V[i + 1][0], t), mix(V[i][1], V[i + 1][1], t), m.ln, 1); line.push([q[0], q[1], w * 0.95]); }
        sink.line(line, 1); continue;
      }
      const passes = m.kind === 'strike' ? 2 : 1;
      for (let p = 0; p < passes; p++) {
        const line = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N, X = mix(m.x0 - S.size * 0.15, m.x1 + S.size * 0.15, t);
          let Y = m.y + (m.kind === 'under' ? S.size * 0.5 : m.kind === 'strike' ? -S.size * (0.42 + (p ? 0.2 : -0.05) * (t - 0.3)) : -S.size * 0.25 * Math.sin(t * Math.PI));
          const q = warp(X, Y + sn(X / 6, m.id + p * 9) * S.size * 0.16, m.ln, 1);
          line.push([q[0], q[1], w * (m.kind === 'drag' ? 0.35 + 0.4 * Math.abs(t - 0.5) : mix(1.1, 0.7, t))]);
        }
        sink.line(line, m.kind === 'drag' ? 0.4 : 1);
      }
    }
    if (page.sign) {
      const s = page.sign;
      for (const st of s.strokes) sink.line(st.map(p => [s.x + p[0] * s.h, s.y + p[1] * s.h, S.penWidth * 1.15 * mix(1, 0.4 + p[2] * 1.2, S.pressure)]), 1);
    }
  }

  function canvasSink(c, S) {
    const nib = S.nib * 0.28, a = S.nibAngle * Math.PI / 180, steps = nib > 0.02 ? [-1, -0.5, 0, 0.5, 1] : [0];
    c.lineJoin = c.lineCap = 'round';
    const tone = d => { const v = Math.round(clamp(d / 1.25, 0, 1) * 255); return `rgb(${v},${v},${v})`; };
    const offset = fn => { for (const s of steps) { const dx = Math.cos(a) * nib * s * 0.5, dy = -Math.sin(a) * nib * s * 0.5; c.translate(dx, dy); fn(); c.translate(-dx, -dy); } };
    return {
      path(cmds, d, lw) {
        c.fillStyle = c.strokeStyle = tone(d); c.beginPath();
        for (const o of cmds) o[0] === 'M' ? c.moveTo(o[1], o[2]) : o[0] === 'L' ? c.lineTo(o[1], o[2]) : o[0] === 'Q' ? c.quadraticCurveTo(o[1], o[2], o[3], o[4]) : o[0] === 'C' ? c.bezierCurveTo(o[1], o[2], o[3], o[4], o[5], o[6]) : c.closePath();
        offset(() => c.fill()); if (lw > 0.01) { c.lineWidth = lw; c.stroke(); }
      },
      line(p, d) {
        c.fillStyle = c.strokeStyle = tone(d);
        offset(() => {
          if (p.length === 1) { c.beginPath(); c.arc(p[0][0], p[0][1], p[0][2] * 0.65, 0, TAU); c.fill(); return; }
          for (let i = 1; i < p.length; i++) { c.beginPath(); c.lineWidth = (p[i - 1][2] + p[i][2]) / 2; c.moveTo(p[i - 1][0], p[i - 1][1]); c.lineTo(p[i][0], p[i][1]); c.stroke(); }
        });
      }
    };
  }

  function boxBlur(src, w, h, r) {
    if (r < 1) return src;
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length), k = 1 / (2 * r + 1);
    for (let y = 0; y < h; y++) {
      let s = 0, o = y * w; for (let x = 0; x <= r && x < w; x++) s += src[o + x];
      for (let x = 0; x < w; x++) { tmp[o + x] = s * k; if (x + r + 1 < w) s += src[o + x + r + 1]; if (x - r >= 0) s -= src[o + x - r]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0; for (let y = 0; y <= r && y < h; y++) s += tmp[y * w + x];
      for (let y = 0; y < h; y++) { out[y * w + x] = s * k; if (y + r + 1 < h) s += tmp[(y + r + 1) * w + x]; if (y - r >= 0) s -= tmp[(y - r) * w + x]; }
    }
    return out;
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Flat shapes in, real-looking ink out: feathering, pooling, shading, grain.
  function inkLayer(S, page, scale) {
    const w = Math.round(page.w * scale), h = Math.round(page.h * scale), cv = canvas(w, h), c = cv.getContext('2d', { willReadFrequently: true });
    c.setTransform(scale, 0, 0, scale, 0, 0); draw(S, page, canvasSink(c, S));
    const im = c.getImageData(0, 0, w, h), d = im.data, N = w * h, A = new Float32Array(N);
    for (let i = 0; i < N; i++) A[i] = d[i * 4 + 3] / 255;
    const r = Math.max(1, Math.round(mix(0.05, 0.17, S.wet) * scale)), B = boxBlur(boxBlur(A, w, h, r), w, h, r);
    const [ir, ig, ib] = hex(S.ink), fe = S.wet * 0.42, inv = 1 / scale, sd = page.seed % 131;
    for (let i = 0; i < N; i++) {
      const b = B[i]; if (b < 0.004) { d[i * 4 + 3] = 0; continue; }
      const X = (i % w) * inv, Y = ((i / w) | 0) * inv, a = A[i];
      const fib = noise(X * 7 + sd, Y * 7), fine = noise(X * 15, Y * 15 + sd);
      let cov = a;
      if (S.wet > 0.02) cov = Math.max(a * (1 - S.wet * 0.25), mix(a, smooth(0.34 - fe * 0.5, 0.62, b + (fib - 0.5) * fe), S.wet));
      let dens = a > 0.03 ? d[i * 4] / 255 * 1.25 : 0.85;
      const shade = noise(X / 2.6 + 40, Y / 1.5 + sd) - 0.5;
      dens *= 1 + shade * S.shading * 0.95;
      const pool = cov * (1 - b) * S.wet * 0.55;
      let al = cov * clamp(0.93 * mix(1, dens, 0.35 + S.shading * 0.65) + pool, 0, 1);
      if (S.grain > 0) { const gn = fine * 0.6 + fib * 0.4; al *= 1 - S.grain * smooth(0.78 - S.grain * 0.42, 0.9 - S.grain * 0.3, gn) * 0.95; al *= 1 - S.grain * 0.18; }
      const dk = clamp(1 - pool * 0.5 - (dens - 1) * 0.35, 0.55, 1.15), j = i * 4;
      d[j] = ir * dk; d[j + 1] = ig * dk; d[j + 2] = ib * dk; d[j + 3] = al * 255;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(im, 0, 0); return cv;
  }

  let paperCache = { key: '', cv: null };
  function paperLayer(S, page, scale) {
    const key = JSON.stringify([S.paper, S.paperColor, S.age, S.crease, S.margin, S.lineGap, page.w, page.h, page.seed, scale]);
    if (paperCache.key === key) return paperCache.cv;
    const w = Math.round(page.w * scale), h = Math.round(page.h * scale), cv = canvas(w, h), c = cv.getContext('2d');
    const im = c.createImageData(w, h), d = im.data, [pr, pg, pb] = hex(S.paperColor), inv = 1 / scale, sd = page.seed % 211, age = S.age;
    for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
      const X = x * inv, Y = y * inv;
      let v = (noise(X * 5 + sd, Y * 5) - 0.5) * 5 + (noise(X * 0.9, Y * 3.7 + sd) - 0.5) * 3 + (T[(x * 7 + y * 131) & 65535] - 0.5) * 3, st = 0;
      if (age > 0) {
        const e = Math.min(X, Y, page.w - X, page.h - Y), q = noise(X / 23 + Y / 41 + sd, Y / 19 - X / 37) * 7, cl = noise((X * 0.8 + Y * 0.6) / 19 + q * 0.16, (Y * 0.8 - X * 0.6) / 19 + sd) * 0.55 + noise((X * 0.5 - Y * 0.87) / 8 + q * 0.2, (X * 0.87 + Y * 0.5) / 8) * 0.28 + noise((X * 0.9 + Y * 0.44) / 2.7, (Y * 0.9 - X * 0.44) / 2.7 + sd) * 0.17;
        st = age * (smooth(26 * cl + 6, 0, e) * 0.62 + smooth(0.5, 0.95, cl) * 0.42 + 0.12);
      }
      d[j] = pr * (1 - st * 0.2) + v; d[j + 1] = pg * (1 - st * 0.34) + v; d[j + 2] = pb * (1 - st * 0.58) + v; d[j + 3] = 255;
    }
    c.putImageData(im, 0, 0); c.setTransform(scale, 0, 0, scale, 0, 0);
    const lum = (pr * 2 + pg * 5 + pb) / 8, light = lum > 110, rule = light ? 'rgba(62,98,150,.34)' : 'rgba(255,255,255,.22)';
    const g = S.lineGap; c.strokeStyle = c.fillStyle = rule; c.lineWidth = 0.18;
    const ln = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    if (!page.envelope) {
      if (S.paper === 'ruled' || S.paper === 'school') for (let y = S.margin * 0.85 + g; y < page.h - S.margin * 0.5; y += g) ln(0, y, page.w, y);
      if (S.paper === 'school') { c.strokeStyle = 'rgba(200,60,60,.5)'; ln(21, 0, 21, page.h); }
      const m = S.margin * 0.85 % (g / 2);
      if (S.paper === 'grid') { for (let y = m; y < page.h; y += g / 2) ln(0, y, page.w, y); for (let x = (page.w % (g / 2)) / 2; x < page.w; x += g / 2) ln(x, 0, x, page.h); }
      if (S.paper === 'dots') for (let y = m; y < page.h; y += g / 2) for (let x = (page.w % (g / 2)) / 2; x < page.w; x += g / 2) { c.beginPath(); c.arc(x, y, 0.24, 0, TAU); c.fill(); }
      if (S.crease > 0) for (const t of [1 / 3, 2 / 3]) {
        const y = page.h * t, gr = c.createLinearGradient(0, y - 5, 0, y + 5), k = S.crease;
        gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.47, `rgba(40,30,20,${0.13 * k})`); gr.addColorStop(0.5, `rgba(255,255,255,${0.6 * k})`); gr.addColorStop(0.54, `rgba(40,30,20,${0.09 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.fillRect(0, y - 5, page.w, 10);
      }
    } else {
      c.strokeStyle = light ? 'rgba(40,30,20,.10)' : 'rgba(255,255,255,.12)'; c.lineWidth = 0.3; c.strokeRect(0.6, 0.6, page.w - 1.2, page.h - 1.2);
    }
    c.setTransform(1, 0, 0, 1, 0, 0); paperCache = { key, cv }; return cv;
  }
  function render(S, page, scale) {
    const paper = paperLayer(S, page, scale), ink = inkLayer(S, page, scale), out = canvas(paper.width, paper.height), c = out.getContext('2d');
    c.drawImage(paper, 0, 0); c.drawImage(ink, 0, 0); return { out, paper, ink };
  }
  function svg(S, page) {
    const f = v => v.toFixed(3), body = [], op = d => clamp(d, 0.2, 1).toFixed(2);
    draw(S, page, {
      path(cmds, d, lw) { body.push(`<path d="${cmds.map(o => o[0] + o.slice(1).map(f).join(' ')).join('')}" stroke-width="${f(lw)}" opacity="${op(d)}"/>`); },
      line(p, d) {
        if (p.length === 1) { body.push(`<circle cx="${f(p[0][0])}" cy="${f(p[0][1])}" r="${f(p[0][2] * 0.65)}" stroke="none"/>`); return; }
        body.push(`<g fill="none" opacity="${op(d)}">` + p.slice(1).map((q, i) => `<path d="M${f(p[i][0])} ${f(p[i][1])}L${f(q[0])} ${f(q[1])}" stroke-width="${f((p[i][2] + q[2]) / 2)}"/>`).join('') + '</g>');
      }
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${page.w}mm" height="${page.h}mm" viewBox="0 0 ${page.w} ${page.h}"><g fill="${S.ink}" stroke="${S.ink}" stroke-linecap="round" stroke-linejoin="round">${body.join('\n')}</g></svg>`;
  }
  // Small PDF writer: one JPEG per page, at true paper size
  function pdf(images) {
    const enc = new TextEncoder(), parts = [], off = []; let len = 0;
    const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, s) => { off[n] = len; put(`${n} 0 obj\n${s}\nendobj\n`); };
    put('%PDF-1.4\n');
    obj(1, '<</Type/Catalog/Pages 2 0 R>>');
    obj(2, `<</Type/Pages/Count ${images.length}/Kids[${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
    images.forEach((im, i) => {
      const n = 3 + i * 3, W = (im.mmW * 72 / 25.4).toFixed(2), H = (im.mmH * 72 / 25.4).toFixed(2), s = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
      off[n + 1] = len; put(`${n + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${im.w}/Height ${im.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${im.data.length}>>\nstream\n`); put(im.data); put('\nendstream\nendobj\n');
      obj(n + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`);
    });
    const x = len, total = 3 + images.length * 3;
    put(`xref\n0 ${total}\n0000000000 65535 f \n` + Array.from({ length: total - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${total}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  window.HM = { hash, layout, envelope, render, inkLayer, svg, pdf, has, draw, canvasSink };
})();
