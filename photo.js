/* Handwriting from a photo: prints a sheet, finds it again in a photograph,
   and turns each written letter into outlines. Runs entirely in the browser. */
(function () {
  'use strict';
  const LOW = Array.from('abcçdefgğhıijklmnoöpqrsştuüvwxyz'), UP = Array.from('ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ');
  const CELLS = [...LOW, ...LOW, ...LOW, ...UP, ...Array.from('0123456789'), ...Array.from('.,!?\'"-:;()&')]; // 150 boxes
  // Sheet geometry in millimetres on A4
  const G = { w: 210, h: 297, cols: 10, rows: 15, x: 15, y: 32, cw: 18, ch: 16, base: 10.6, xh: 3.6, top: 3.2, mark: 7, m: 11 };
  const MARKS = [[G.m, G.m], [G.w - G.m, G.m], [G.w - G.m, G.h - G.m], [G.m, G.h - G.m]], KEY = [G.m + 9, G.m]; // the extra dot says which corner is top left
  const cell = i => [G.x + (i % G.cols) * G.cw, G.y + Math.floor(i / G.cols) * G.ch];

  function sheet(title, help, scale) {
    const cv = document.createElement('canvas'); cv.width = Math.round(G.w * scale); cv.height = Math.round(G.h * scale);
    const c = cv.getContext('2d'); c.scale(scale, scale); c.fillStyle = '#fff'; c.fillRect(0, 0, G.w, G.h); c.fillStyle = '#000';
    for (const [x, y] of MARKS) c.fillRect(x - G.mark / 2, y - G.mark / 2, G.mark, G.mark);
    c.fillRect(KEY[0] - 1.75, KEY[1] - 1.75, 3.5, 3.5);
    c.font = '600 5px UI,sans-serif'; c.fillText(title, 27, 13); c.font = '400 3.1px UI,sans-serif'; c.fillStyle = '#444';
    help.forEach((l, i) => c.fillText(l, 27, 18.4 + i * 4.3));
    CELLS.forEach((ch, i) => {
      const [x, y] = cell(i); c.strokeStyle = '#cfcfcf'; c.lineWidth = 0.15; c.setLineDash([]); c.strokeRect(x, y, G.cw, G.ch);
      c.fillStyle = '#8a8a8a'; c.font = '400 2.7px UI,sans-serif'; c.fillText(ch, x + 0.8, y + 2.6);
      c.strokeStyle = '#d6d6d6'; c.beginPath(); c.moveTo(x + 2, y + G.base); c.lineTo(x + G.cw - 2, y + G.base); c.stroke();
      c.setLineDash([0.6, 0.8]); c.beginPath(); c.moveTo(x + 2, y + G.base - G.xh); c.lineTo(x + G.cw - 2, y + G.base - G.xh); c.stroke();
    });
    return cv;
  }

  /* ---------- Finding the sheet ---------- */
  // Darkest useful channel, so blue and black pens both read well
  function grey(cv) {
    const w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = Math.min(d[j], d[j + 1]);
    return { g, w, h };
  }
  function solve(A, b) { // Gaussian elimination
    const n = b.length; for (let i = 0; i < n; i++) A[i].push(b[i]);
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      if (Math.abs(A[p][i]) < 1e-12) return null; [A[i], A[p]] = [A[p], A[i]];
      for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; }
    }
    return A.map((r, i) => r[n] / r[i]);
  }
  function mapping(corners) { // sheet millimetres -> photo pixels
    const A = [], b = [];
    MARKS.forEach(([x, y], i) => { const [u, v] = corners[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); });
    const h = solve(A, b); if (!h) return null;
    return (x, y) => { const k = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / k, (h[3] * x + h[4] * y + h[5]) / k]; };
  }
  const read = (im, x, y) => { x = Math.max(0, Math.min(im.w - 1.001, x)); y = Math.max(0, Math.min(im.h - 1.001, y)); const a = x | 0, b = y | 0, fx = x - a, fy = y - b, o = b * im.w + a, g = im.g; return (g[o] * (1 - fx) + g[o + 1] * fx) * (1 - fy) + (g[o + im.w] * (1 - fx) + g[o + im.w + 1] * fx) * fy; };
  function find(im) {
    const f = Math.max(1, Math.round(Math.max(im.w, im.h) / 1100)), w = Math.floor(im.w / f), h = Math.floor(im.h / f), s = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) t += im.g[(y * f + b) * im.w + x * f + a]; s[y * w + x] = t / (f * f); }
    const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let t = 0; for (let x = 0; x < w; x++) { t += s[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + t; } }
    const R = Math.round(Math.max(w, h) / 14), dark = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R), m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); dark[y * w + x] = s[y * w + x] < m * 0.68 ? 1 : 0; }
    const blobs = [], st = new Int32Array(w * h), min = Math.max(w, h) * 0.009;
    for (let i = 0; i < dark.length; i++) {
      if (dark[i] !== 1) continue; let n = 0, sx = 0, sy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, top = 0; st[top++] = i; dark[i] = 2;
      while (top) { const p = st[--top], x = p % w, y = (p / w) | 0; n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x && dark[p - 1] === 1) { dark[p - 1] = 2; st[top++] = p - 1; } if (x < w - 1 && dark[p + 1] === 1) { dark[p + 1] = 2; st[top++] = p + 1; } if (y && dark[p - w] === 1) { dark[p - w] = 2; st[top++] = p - w; } if (y < h - 1 && dark[p + w] === 1) { dark[p + w] = 2; st[top++] = p + w; } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1, q = bw / bh;
      if (n > min * min && q > 0.5 && q < 2 && n / (bw * bh) > 0.5) blobs.push({ x: (sx / n + 0.5) * f, y: (sy / n + 0.5) * f, n });
    }
    blobs.sort((a, b) => b.n - a.n); const B = blobs.slice(0, 22), T = B.length; let best = null;
    const D = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
    for (let a = 0; a < T; a++) for (let b = a + 1; b < T; b++) for (let c = b + 1; c < T; c++) for (let d = c + 1; d < T; d++) {
      if (B[a].n > B[d].n * 4) continue;
      const q = [B[a], B[b], B[c], B[d]], cx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, cy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
      q.sort((m, n) => Math.atan2(m.y - cy, m.x - cx) - Math.atan2(n.y - cy, n.x - cx)); // clockwise on screen
      const e = [D(q[0], q[1]), D(q[1], q[2]), D(q[2], q[3]), D(q[3], q[0])]; if (Math.min(...e) < Math.max(im.w, im.h) * 0.15) continue;
      for (let r = 0; r < 4; r++) {
        const o = [0, 1, 2, 3].map(i => q[(i + r) % 4]), E = [0, 1, 2, 3].map(i => e[(i + r) % 4]);
        const ratio = (E[1] + E[3]) / (E[0] + E[2]), skew = Math.abs(Math.log(E[0] / E[2])) + Math.abs(Math.log(E[1] / E[3])), off = Math.abs(Math.log(ratio / ((G.h - 2 * G.m) / (G.w - 2 * G.m))));
        if (skew > 0.9 || off > 0.4) continue;
        const M = mapping(o.map(p => [p.x, p.y])); if (!M) continue;
        const fits = o.every((p, i) => { // each corner must be as big as a corner square, not the small dot
          const [x, y] = MARKS[i], k = G.mark / 2, c = [M(x - k, y - k), M(x + k, y - k), M(x + k, y + k), M(x - k, y + k)], z = Math.abs(area(c)); return p.n * f * f > z * 0.6 && p.n * f * f < z * 1.6; });
        if (!fits) continue;
        const lit = (x, y) => { const p = M(x, y); return read(im, p[0], p[1]); }, white = lit(KEY[0] + 3.2, KEY[1]) + 1;
        if (lit(...KEY) > white * 0.62) continue; // this corner has no extra dot
        const score = (E[0] + E[1] + E[2] + E[3]) / (im.w + im.h) - skew - off; if (!best || score > best.score) best = { score, corners: o.map(p => [p.x, p.y]) };
      }
    }
    return best && best.corners;
  }

  /* ---------- One box -> outlines ---------- */
  const P = 14, IN = 0.7; // samples per mm, inset from the box edge
  function contours(v, w, h, iso) { // marching squares, joined into closed loops
    const next = new Map(), id = (x, y, s) => (y * w + x) * 2 + s, at = (x, y) => v[y * w + x], pts = new Map();
    const edge = (x1, y1, x2, y2) => { const a = at(x1, y1), t = (iso - a) / (at(x2, y2) - a), k = x1 === x2 ? id(x1, Math.min(y1, y2), 1) : id(Math.min(x1, x2), y1, 0); pts.set(k, [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); return k; };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const c = (at(x, y) > iso ? 8 : 0) | (at(x + 1, y) > iso ? 4 : 0) | (at(x + 1, y + 1) > iso ? 2 : 0) | (at(x, y + 1) > iso ? 1 : 0); if (!c || c === 15) continue;
      const T = () => edge(x, y, x + 1, y), Rr = () => edge(x + 1, y, x + 1, y + 1), Bb = () => edge(x, y + 1, x + 1, y + 1), L = () => edge(x, y, x, y + 1), go = (a, b) => next.set(a, b);
      switch (c) { // ink always on the same side, so holes run the other way round
        case 1: go(L(), Bb()); break; case 2: go(Bb(), Rr()); break; case 3: go(L(), Rr()); break; case 4: go(Rr(), T()); break;
        case 5: go(L(), T()); go(Rr(), Bb()); break; case 6: go(Bb(), T()); break; case 7: go(L(), T()); break; case 8: go(T(), L()); break;
        case 9: go(T(), Bb()); break; case 10: go(T(), Rr()); go(Bb(), L()); break; case 11: go(T(), Rr()); break; case 12: go(Rr(), L()); break;
        case 13: go(Rr(), Bb()); break; case 14: go(Bb(), L()); break;
      }
    }
    const loops = []; while (next.size) { const s = next.keys().next().value; let k = s; const l = []; while (next.has(k)) { l.push(pts.get(k)); const n = next.get(k); next.delete(k); k = n; } if (k === s && l.length > 5) loops.push(l); }
    return loops;
  }
  const area = l => { let a = 0; for (let i = 0, j = l.length - 1; i < l.length; j = i++) a += (l[j][0] - l[i][0]) * (l[j][1] + l[i][1]); return a / 2; };
  function thin(l, tol) { // Douglas-Peucker on a closed loop
    let far = 0, m = 0; l.forEach((p, i) => { const d = Math.hypot(p[0] - l[0][0], p[1] - l[0][1]); if (d > m) { m = d; far = i; } });
    const run = (a, b, q) => { let k = -1, md = tol; const [x1, y1] = q[a], [x2, y2] = q[b], L = Math.hypot(x2 - x1, y2 - y1) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((x2 - x1) * (y1 - q[i][1]) - (x1 - q[i][0]) * (y2 - y1)) / L; if (d > md) { md = d; k = i; } } return k < 0 ? [q[a]] : run(a, k, q).concat(run(k, b, q)); };
    const q = l.concat([l[0]]); return run(0, far, q).concat(run(far, q.length - 1, q));
  }
  function scan(im, M, i) {
    const [cx, cy] = cell(i), W = Math.round((G.cw - 2 * IN) * P), H = Math.round((G.ch - G.top - IN) * P), raw = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = M(cx + IN + (x + 0.5) / P, cy + G.top + (y + 0.5) / P); raw[y * W + x] = read(im, p[0], p[1]); }
    // Paper brightness differs across a photo: estimate it per tile, then blend
    const nx = 4, ny = 3, tile = []; for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) { const t = []; for (let y = Math.floor(b * H / ny); y < (b + 1) * H / ny && y < H; y += 2) for (let x = Math.floor(a * W / nx); x < (a + 1) * W / nx && x < W; x += 2) t.push(raw[y * W + x]); t.sort((m, n) => m - n); tile.push(t[Math.floor(t.length * 0.85)] || 1); }
    let v = new Float32Array(W * H), peak = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = Math.max(0, Math.min(nx - 1.001, x / W * nx - 0.5)), q = Math.max(0, Math.min(ny - 1.001, y / H * ny - 0.5)), a = u | 0, b = q | 0, fx = u - a, fy = q - b, o = b * nx + a, bg = (tile[o] * (1 - fx) + tile[o + 1] * fx) * (1 - fy) + (tile[o + nx] * (1 - fx) + tile[o + nx + 1] * fx) * fy; v[y * W + x] = 1 - raw[y * W + x] / Math.max(1, bg); }
    for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; o[k] = (v[k] * 4 + (v[k - 1] + v[k + 1] + v[k - W] + v[k + W]) * 2 + v[k - W - 1] + v[k - W + 1] + v[k + W - 1] + v[k + W + 1]) / 16; } v = o; }
    for (let k = 0; k < v.length; k += 3) if (v[k] > 0.2) peak.push(v[k]); peak.sort((a, b) => b - a); if (peak.length < 8) return null;
    const ink = peak[Math.floor(peak.length * 0.15)]; if (ink < 0.28) return null;
    let loops = contours(v, W, H, Math.max(0.21, ink * 0.48)), all = loops.map(l => ({ l, a: area(l) })); if (!all.length) return null;
    const big = Math.max(...all.map(o => Math.abs(o.a))), sign = Math.sign(all.find(o => Math.abs(o.a) === big).a);
    const main = all.find(o => Math.abs(o.a) === big); if (main.l.every(p => p[1] < 1.4 * P)) return null; // only the printed label
    const inside = (p, l) => { let c = false; for (let a = 0, b = l.length - 1; a < l.length; b = a++) if ((l[a][1] > p[1]) !== (l[b][1] > p[1]) && p[0] < (l[b][0] - l[a][0]) * (p[1] - l[a][1]) / (l[b][1] - l[a][1]) + l[a][0]) c = !c; return c; };
    const keep = all.filter(o => o === main || (Math.sign(o.a) === sign ? Math.abs(o.a) > 0.05 * P * P && !(o.l.some(p => p[0] < 2.5 || p[1] < 2.5 || p[0] > W - 3.5 || p[1] > H - 3.5) && Math.abs(o.a) < big * 0.35) : Math.abs(o.a) > 0.02 * P * P));
    const solid = keep.filter(o => Math.sign(o.a) === sign);
    loops = keep.filter(o => Math.sign(o.a) === sign || solid.some(s => inside(o.l[0], s.l))).map(o => thin(o.l, 0.3));
    // millimetres from the box's left edge and up from the writing line
    return loops.map(l => l.map(([x, y]) => [IN + (x + 0.5) / P, G.base - G.top - (y + 0.5) / P]));
  }

  // Put every sample on the same x-height and baseline, whatever size was written
  function collect(im, corners) {
    const M = mapping(corners); if (!M) return {}; const got = CELLS.map((ch, i) => ({ ch, loops: scan(im, M, i) })).filter(o => o.loops);
    const span = o => { const y = o.loops.flat().map(p => p[1]), x = o.loops.flat().map(p => p[0]); return { lo: Math.min(...y), hi: Math.max(...y), x0: Math.min(...x), x1: Math.max(...x) }; }, med = a => { a.sort((x, y) => x - y); return a[a.length >> 1]; };
    const ref = got.filter(o => 'aceımnorsuvwxz'.includes(o.ch)).map(span), base = ref.length > 4 ? med(ref.map(s => s.lo)) : 0, xh = Math.max(1.5, Math.min(8, ref.length > 4 ? med(ref.map(s => s.hi - s.lo)) : G.xh)), out = {};
    for (const o of got) { const s = span(o), pad = 0.13, f = v => Math.round(v * 1000) / 1000; (out[o.ch] = out[o.ch] || []).push({ adv: f((s.x1 - s.x0) / xh + pad * 2), loops: o.loops.map(l => l.flatMap(([x, y]) => [f((x - s.x0) / xh + pad), f((y - base) / xh)])) }); }
    return out;
  }
  // Checks saved data and rounds the outlines into curves for the ink engine
  function glyphs(hand) {
    const out = {}; if (!hand || typeof hand !== 'object') return null;
    for (const [ch, list] of Object.entries(hand)) {
      if (!CELLS.includes(ch) || !Array.isArray(list)) continue;
      const ok = list.slice(0, 6).filter(g => g && g.adv > 0 && g.adv < 12 && Array.isArray(g.loops)).map(g => {
        const cmds = []; for (const l of g.loops) { if (!Array.isArray(l) || l.length < 6 || !l.every(Number.isFinite)) continue; const n = l.length >> 1, X = i => l[(i % n) * 2], Y = i => l[(i % n) * 2 + 1]; cmds.push({ type: 'M', x: (X(0) + X(1)) / 2, y: (Y(0) + Y(1)) / 2 }); for (let i = 1; i <= n; i++) cmds.push({ type: 'Q', x1: X(i), y1: Y(i), x: (X(i) + X(i + 1)) / 2, y: (Y(i) + Y(i + 1)) / 2 }); cmds.push({ type: 'Z' }); }
        return { cmds, adv: g.adv, xh: 1, photo: true };
      }).filter(g => g.cmds.length);
      if (ok.length) out[ch] = ok;
    }
    return Object.keys(out).length ? out : null;
  }
  async function open(file) {
    let bm; try { bm = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { throw Error('That picture could not be opened. Use a JPG or PNG photo.'); }
    const k = Math.min(1, 3400 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas'); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k);
    const c = cv.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.drawImage(bm, 0, 0, cv.width, cv.height); bm.close && bm.close(); return cv;
  }
  window.HMPhoto = { CELLS, G, sheet, grey, find, collect, glyphs, open };
})();
