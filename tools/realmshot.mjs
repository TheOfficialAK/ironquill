// The realm map's standing country without a browser (15 Dec: the cloud machines can't fetch one): the World's chunks
// baked in Node onto a small pure-JS canvas (fillRect, paths, images, gradients, the composite modes the map's art uses;
// pixel-centre coverage, no antialiasing), then laid as the map lays them (ground, then scenery) into an iPhone 16 Pro's
// view (402 x 874 CSS px at zoom 1), written at 3x. The ground and the baked scenery only: the sites, towns' labels,
// travellers, clouds and fog are drawn live by RealmMap.draw and are not in these pictures.
// Usage: node tools/realmshot.mjs <outdir> [tag] [off]    (off: the masses off, the single trees and peaks as before)
import fs from 'fs';
import zlib from 'zlib';

/* ---------------------------------------------------------------- a small canvas */
const NAMED = {white: [255, 255, 255, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0], red: [255, 0, 0, 1]};
const CC = new Map();
function parseCol(s){
  if (typeof s !== 'string') return [0, 0, 0, 1]; let c = CC.get(s); if (c) return c; const t = s.trim().toLowerCase();
  if (t[0] === '#'){ const h = t.slice(1); if (h.length === 3 || h.length === 4){ c = [...h].map(q => parseInt(q + q, 16)); c[3] = h.length === 4 ? c[3]/255 : 1; }
    else { c = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16)/255 : 1]; } }
  else if (t.startsWith('rgb')){ const v = t.slice(t.indexOf('(') + 1, t.indexOf(')')).split(/[ ,/]+/).filter(Boolean).map(parseFloat); c = [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; }
  else if (t.startsWith('hsl')){ const v = t.slice(t.indexOf('(') + 1, t.indexOf(')')).split(/[ ,/%]+/).filter(Boolean).map(parseFloat), H = v[0]/360, S = v[1]/100, L = v[2]/100;
    const q = L < .5 ? L*(1 + S) : L + S - L*S, p = 2*L - q, f = u => { u = (u + 1) % 1; return u < 1/6 ? p + (q - p)*6*u : u < .5 ? q : u < 2/3 ? p + (q - p)*(2/3 - u)*6 : p; };
    c = [f(H + 1/3)*255, f(H)*255, f(H - 1/3)*255, v.length > 3 ? v[3] : 1]; }
  else c = NAMED[t] || [0, 0, 0, 1];
  CC.set(s, c); return c;
}
class Grad { constructor(kind, a){ this.kind = kind; this.a = a; this.stops = []; } addColorStop(o, col){ this.stops.push([o, parseCol(col)]); this.stops.sort((p, q) => p[0] - q[0]); }
  at(x, y){ let t; const a = this.a; if (this.kind === 'l'){ const dx = a[2] - a[0], dy = a[3] - a[1], l2 = dx*dx + dy*dy || 1; t = ((x - a[0])*dx + (y - a[1])*dy)/l2; }
    else { const d = Math.hypot(x - a[3], y - a[4]); t = (d - a[2])/((a[5] - a[2]) || 1); }
    const S = this.stops; if (!S.length) return [0, 0, 0, 0]; if (t <= S[0][0]) return S[0][1]; if (t >= S[S.length - 1][0]) return S[S.length - 1][1];
    for (let i = 1; i < S.length; i++) if (t <= S[i][0]){ const [o0, c0] = S[i - 1], [o1, c1] = S[i], k = (t - o0)/((o1 - o0) || 1); return c0.map((v, j) => v + (c1[j] - v)*k); } return S[0][1]; } }
const MUL = (m, n) => [m[0]*n[0] + m[2]*n[1], m[1]*n[0] + m[3]*n[1], m[0]*n[2] + m[2]*n[3], m[1]*n[2] + m[3]*n[3], m[0]*n[4] + m[2]*n[5] + m[4], m[1]*n[4] + m[3]*n[5] + m[5]];
class Ctx {
  constructor(c){ this.canvas = c; this.st = []; this.m = [1, 0, 0, 1, 0, 0]; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.lineWidth = 1; this.path = []; this.sub = null; this.imageSmoothingEnabled = false; this.filter = 'none'; this.font = ''; this.textAlign = 'left'; this.textBaseline = 'top'; this.lineCap = 'butt'; this.lineJoin = 'miter'; }
  save(){ this.st.push([this.m.slice(), this.fillStyle, this.strokeStyle, this.globalAlpha, this.globalCompositeOperation, this.lineWidth, this.filter]); }
  restore(){ const s = this.st.pop(); if (s) [this.m, this.fillStyle, this.strokeStyle, this.globalAlpha, this.globalCompositeOperation, this.lineWidth, this.filter] = s; }
  setTransform(a, b, c, d, e, f){ if (typeof a === 'object' && a) ({a, b, c, d, e, f} = a); this.m = [a, b, c, d, e, f]; } resetTransform(){ this.m = [1, 0, 0, 1, 0, 0]; } getTransform(){ const [a, b, c, d, e, f] = this.m; return {a, b, c, d, e, f}; }
  transform(a, b, c, d, e, f){ this.m = MUL(this.m, [a, b, c, d, e, f]); } translate(x, y){ this.transform(1, 0, 0, 1, x, y); } scale(x, y){ this.transform(x, 0, 0, y, 0, 0); } rotate(r){ const c = Math.cos(r), s = Math.sin(r); this.transform(c, s, -s, c, 0, 0); }
  tp(x, y){ const m = this.m; return [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]]; }
  createLinearGradient(x0, y0, x1, y1){ return new Grad('l', [x0, y0, x1, y1]); } createRadialGradient(x0, y0, r0, x1, y1, r1){ return new Grad('r', [x0, y0, r0, x1, y1, r1]); } createPattern(){ return '#808080'; }
  measureText(t){ return {width: (t || '').length*4}; } fillText(){} strokeText(){} clip(){} setLineDash(){}
  createImageData(w, h){ if (typeof w === 'object') ({width: w, height: h} = w); return {width: w, height: h, data: new Uint8ClampedArray(w*h*4)}; }
  getImageData(x, y, w, h){ const im = this.createImageData(w, h), c = this.canvas; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= c.width || Y >= c.height) continue; const s = (Y*c.width + X)*4, d = (j*w + i)*4; for (let k = 0; k < 4; k++) im.data[d + k] = c.data[s + k]; } return im; }
  putImageData(im, x, y){ const c = this.canvas; x = Math.round(x); y = Math.round(y); for (let j = 0; j < im.height; j++){ const Y = y + j; if (Y < 0 || Y >= c.height) continue; for (let i = 0; i < im.width; i++){ const X = x + i; if (X < 0 || X >= c.width) continue; const s = (j*im.width + i)*4, d = (Y*c.width + X)*4; c.data[d] = im.data[s]; c.data[d + 1] = im.data[s + 1]; c.data[d + 2] = im.data[s + 2]; c.data[d + 3] = im.data[s + 3]; } } }
  // one pixel through the composite mode; a in 0..1
  px(i, r, g, b, a, op){ const D = this.canvas.data; const da = D[i + 3]/255;
    if (op === 'source-over' || !op){ if (a <= 0) return; const oa = a + da*(1 - a); D[i] = (r*a + D[i]*da*(1 - a))/oa; D[i + 1] = (g*a + D[i + 1]*da*(1 - a))/oa; D[i + 2] = (b*a + D[i + 2]*da*(1 - a))/oa; D[i + 3] = oa*255; return; }
    if (op === 'source-atop'){ if (!da) return; D[i] = r*a + D[i]*(1 - a); D[i + 1] = g*a + D[i + 1]*(1 - a); D[i + 2] = b*a + D[i + 2]*(1 - a); return; }
    if (op === 'source-in'){ D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a*da*255; return; }
    if (op === 'source-out'){ D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a*(1 - da)*255; return; }
    if (op === 'destination-in'){ D[i + 3] = da*a*255; return; }
    if (op === 'destination-out'){ D[i + 3] = da*(1 - a)*255; return; }
    if (op === 'destination-over'){ const oa = da + a*(1 - da); if (oa <= 0) return; D[i] = (D[i]*da + r*a*(1 - da))/oa; D[i + 1] = (D[i + 1]*da + g*a*(1 - da))/oa; D[i + 2] = (D[i + 2]*da + b*a*(1 - da))/oa; D[i + 3] = oa*255; return; }
    if (op === 'copy'){ D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = a*255; return; }
    if (op === 'lighter'){ D[i] = Math.min(255, D[i] + r*a); D[i + 1] = Math.min(255, D[i + 1] + g*a); D[i + 2] = Math.min(255, D[i + 2] + b*a); D[i + 3] = Math.min(255, (da + a)*255); return; }
    if (op === 'multiply'){ const k = a; D[i] = D[i]*(1 - k) + D[i]*r/255*k; D[i + 1] = D[i + 1]*(1 - k) + D[i + 1]*g/255*k; D[i + 2] = D[i + 2]*(1 - k) + D[i + 2]*b/255*k; return; }
    if (op === 'screen' || op === 'overlay' || op === 'soft-light'){ const f = (s, d) => 255 - (255 - s)*(255 - d)/255; D[i] = D[i]*(1 - a) + f(r, D[i])*a; D[i + 1] = D[i + 1]*(1 - a) + f(g, D[i + 1])*a; D[i + 2] = D[i + 2]*(1 - a) + f(b, D[i + 2])*a; return; }
    this.px(i, r, g, b, a, 'source-over'); }
  // ops that clear what lies outside the source
  outside(mask){ const op = this.globalCompositeOperation; if (!['source-in', 'source-out', 'destination-in', 'copy', 'destination-atop'].includes(op)) return; const D = this.canvas.data; for (let p = 0; p < mask.length; p++) if (!mask[p]) D[p*4 + 3] = op === 'source-out' ? D[p*4 + 3] : 0; }
  shade(mask, x0, y0, x1, y1, style, alpha){ const c = this.canvas, W = c.width, op = this.globalCompositeOperation, g = typeof style === 'object' && style instanceof Grad ? style : null, col = g ? null : parseCol(style);
    const inv = g ? this.inv() : null;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const p = y*W + x; if (!mask[p]) continue; let cc = col; if (g){ const u = inv[0]*(x + .5) + inv[2]*(y + .5) + inv[4], v = inv[1]*(x + .5) + inv[3]*(y + .5) + inv[5]; cc = g.at(u, v); }
      this.px(p*4, cc[0], cc[1], cc[2], cc[3]*alpha, op); } }
  inv(){ const [a, b, c, d, e, f] = this.m, det = a*d - b*c || 1; return [d/det, -b/det, -c/det, a/det, (c*f - d*e)/det, (b*e - a*f)/det]; }
  polyMask(polys, evenodd){ const c = this.canvas, W = c.width, H = c.height, mask = new Uint8Array(W*H); let y0 = H, y1 = -1, x0 = W, x1 = -1;
    const edges = []; for (const P of polys){ if (P.length < 3) continue; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length]; if (a[1] !== b[1]) edges.push([a[0], a[1], b[0], b[1]]); } }
    if (!edges.length) return null; let ymn = 1e9, ymx = -1e9; for (const e of edges){ ymn = Math.min(ymn, e[1], e[3]); ymx = Math.max(ymx, e[1], e[3]); }
    for (let y = Math.max(0, Math.floor(ymn)); y <= Math.min(H - 1, Math.ceil(ymx)); y++){ const sy = y + .5, xs = [];
      for (const [ax, ay, bx, by] of edges){ if ((ay <= sy) !== (by <= sy)){ const t = (sy - ay)/(by - ay); xs.push([ax + (bx - ax)*t, by > ay ? 1 : -1]); } }
      if (!xs.length) continue; xs.sort((p, q) => p[0] - q[0]); let wnd = 0;
      for (let k = 0; k < xs.length - 1; k++){ wnd += evenodd ? 1 : xs[k][1]; const inside = evenodd ? wnd % 2 === 1 : wnd !== 0; if (!inside) continue;
        const a = Math.max(0, Math.ceil(xs[k][0] - .5)), b = Math.min(W - 1, Math.ceil(xs[k + 1][0] - .5) - 1); for (let x = a; x <= b; x++) mask[y*W + x] = 1; if (a <= b){ x0 = Math.min(x0, a); x1 = Math.max(x1, b); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } }
    return y1 < 0 ? {mask, x0: 0, y0: 0, x1: -1, y1: -1} : {mask, x0, y0, x1, y1}; }
  fillRect(x, y, w, h){ const m = this.m; if (m[1] === 0 && m[2] === 0){ const W = this.canvas.width, H = this.canvas.height; let ax = m[0]*x + m[4], bx = m[0]*(x + w) + m[4], ay = m[3]*y + m[5], by = m[3]*(y + h) + m[5]; if (ax > bx) [ax, bx] = [bx, ax]; if (ay > by) [ay, by] = [by, ay];
      const X0 = Math.max(0, Math.ceil(ax - .5)), X1 = Math.min(W - 1, Math.ceil(bx - .5) - 1), Y0 = Math.max(0, Math.ceil(ay - .5)), Y1 = Math.min(H - 1, Math.ceil(by - .5) - 1); const op = this.globalCompositeOperation;
      if (['source-in', 'source-out', 'destination-in', 'copy'].includes(op)){ const mask = new Uint8Array(W*H); for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) mask[yy*W + xx] = 1; this.shade(mask, X0, Y0, X1, Y1, this.fillStyle, this.globalAlpha); this.outside(mask); return; }
      if (X0 > X1 || Y0 > Y1) return; const g = this.fillStyle instanceof Grad; if (g){ const mask = new Uint8Array(W*H); for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) mask[yy*W + xx] = 1; this.shade(mask, X0, Y0, X1, Y1, this.fillStyle, this.globalAlpha); return; }
      const col = parseCol(this.fillStyle), a = col[3]*this.globalAlpha; for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++) this.px((yy*W + xx)*4, col[0], col[1], col[2], a, op); return; }
    const P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([u, v]) => this.tp(u, v)); this.fillPolys([P], false, this.fillStyle); }
  clearRect(x, y, w, h){ const k = this.globalCompositeOperation, f = this.fillStyle, a = this.globalAlpha; this.globalCompositeOperation = 'copy'; this.fillStyle = 'rgba(0,0,0,0)'; this.globalAlpha = 1;
    const m = this.m, W = this.canvas.width, H = this.canvas.height; const ax = Math.max(0, Math.round(m[0]*x + m[4])), bx = Math.min(W, Math.round(m[0]*(x + w) + m[4])), ay = Math.max(0, Math.round(m[3]*y + m[5])), by = Math.min(H, Math.round(m[3]*(y + h) + m[5]));
    const D = this.canvas.data; for (let yy = ay; yy < by; yy++) for (let xx = ax; xx < bx; xx++) D.fill(0, (yy*W + xx)*4, (yy*W + xx)*4 + 4); this.globalCompositeOperation = k; this.fillStyle = f; this.globalAlpha = a; }
  fillPolys(polys, evenodd, style){ const M = this.polyMask(polys, evenodd); if (!M) return; this.shade(M.mask, M.x0, M.y0, M.x1, M.y1, style, this.globalAlpha); this.outside(M.mask); }
  beginPath(){ this.path = []; this.sub = null; } closePath(){ if (this.sub && this.sub.length) this.sub.closed = true; this.sub = null; }
  moveTo(x, y){ this.sub = [this.tp(x, y)]; this.path.push(this.sub); } lineTo(x, y){ if (!this.sub){ this.moveTo(x, y); return; } this.sub.push(this.tp(x, y)); }
  rect(x, y, w, h){ this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  ellipse(cx, cy, rx, ry, rot, a0, a1, ccw){ const n = 28; let span = a1 - a0; if (ccw) span = -((a0 - a1) % (Math.PI*2) || Math.PI*2); const full = Math.abs(span) >= Math.PI*2 - 1e-6;
    const pts = []; for (let i = 0; i <= n; i++){ const a = a0 + span*i/n, ex = Math.cos(a)*rx, ey = Math.sin(a)*ry, X = cx + ex*Math.cos(rot) - ey*Math.sin(rot), Y = cy + ex*Math.sin(rot) + ey*Math.cos(rot); pts.push([X, Y]); }
    if (this.sub && !full) for (const [X, Y] of pts) this.lineTo(X, Y); else { this.moveTo(pts[0][0], pts[0][1]); for (const [X, Y] of pts.slice(1)) this.lineTo(X, Y); } }
  arc(cx, cy, r, a0, a1, ccw){ this.ellipse(cx, cy, r, r, 0, a0, a1, ccw); }
  quadraticCurveTo(qx, qy, x, y){ const s = this.sub ? this.sub[this.sub.length - 1] : this.tp(qx, qy), inv = this.inv(), p0 = [inv[0]*s[0] + inv[2]*s[1] + inv[4], inv[1]*s[0] + inv[3]*s[1] + inv[5]]; for (let i = 1; i <= 8; i++){ const t = i/8, u = 1 - t; this.lineTo(u*u*p0[0] + 2*u*t*qx + t*t*x, u*u*p0[1] + 2*u*t*qy + t*t*y); } }
  bezierCurveTo(ax, ay, bx, by, x, y){ const s = this.sub ? this.sub[this.sub.length - 1] : this.tp(ax, ay), inv = this.inv(), p0 = [inv[0]*s[0] + inv[2]*s[1] + inv[4], inv[1]*s[0] + inv[3]*s[1] + inv[5]]; for (let i = 1; i <= 10; i++){ const t = i/10, u = 1 - t; this.lineTo(u*u*u*p0[0] + 3*u*u*t*ax + 3*u*t*t*bx + t*t*t*x, u*u*u*p0[1] + 3*u*u*t*ay + 3*u*t*t*by + t*t*t*y); } }
  fill(rule){ this.fillPolys(this.path, rule === 'evenodd', this.fillStyle); }
  stroke(){ const w = Math.max(1, this.lineWidth*Math.hypot(this.m[0], this.m[1]))/2, polys = [];
    for (const S of this.path){ const pts = S.closed ? S.concat([S[0]]) : S; for (let i = 0; i < pts.length - 1; i++){ const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay)/L*w, ny = (bx - ax)/L*w;
      polys.push([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]]); } }
    for (const P of polys) this.fillPolys([P], false, this.strokeStyle); }
  strokeRect(x, y, w, h){ this.beginPath(); this.rect(x, y, w, h); this.stroke(); } fillCircle(){}
  drawImage(img, ...a){ if (!img || !img.data || !img.width || !img.height) return; let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw, dh;
    if (a.length === 2){ [dx, dy] = a; dw = sw; dh = sh; } else if (a.length === 4){ [dx, dy, dw, dh] = a; } else [sx, sy, sw, sh, dx, dy, dw, dh] = a;
    const m = MUL(this.m, [dw/sw, 0, 0, dh/sh, dx - sx*dw/sw, dy - sy*dh/sh]), c = this.canvas, W = c.width, H = c.height, S = img.data, IW = img.width, op = this.globalCompositeOperation, ga = this.globalAlpha;
    const corners = [[sx, sy], [sx + sw, sy], [sx, sy + sh], [sx + sw, sy + sh]].map(([u, v]) => [m[0]*u + m[2]*v + m[4], m[1]*u + m[3]*v + m[5]]);
    const X0 = Math.max(0, Math.floor(Math.min(...corners.map(q => q[0])))), X1 = Math.min(W - 1, Math.ceil(Math.max(...corners.map(q => q[0])))), Y0 = Math.max(0, Math.floor(Math.min(...corners.map(q => q[1])))), Y1 = Math.min(H - 1, Math.ceil(Math.max(...corners.map(q => q[1]))));
    const det = m[0]*m[3] - m[1]*m[2] || 1, iv = [m[3]/det, -m[1]/det, -m[2]/det, m[0]/det, (m[2]*m[5] - m[3]*m[4])/det, (m[1]*m[4] - m[0]*m[5])/det];
    const clears = ['source-in', 'source-out', 'destination-in', 'copy'].includes(op), mask = clears ? new Uint8Array(W*H) : null;
    const simple = m[1] === 0 && m[2] === 0 && m[0] === 1 && m[3] === 1;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++){ let u, v; if (simple){ u = x - m[4]; v = y - m[5]; u = Math.floor(u + 1e-6); v = Math.floor(v + 1e-6); } else { u = Math.floor(iv[0]*(x + .5) + iv[2]*(y + .5) + iv[4]); v = Math.floor(iv[1]*(x + .5) + iv[3]*(y + .5) + iv[5]); }
      if (u < sx || v < sy || u >= sx + sw || v >= sy + sh || u < 0 || v < 0 || u >= IW || v >= img.height) continue; const s = (v*IW + u)*4; if (mask) mask[y*W + x] = 1; const al = S[s + 3]/255*ga; if (!al && !clears) continue;
      this.px((y*W + x)*4, S[s], S[s + 1], S[s + 2], al, op); }
    if (mask) this.outside(mask); }
}
class Canvas { constructor(){ this._w = 1; this._h = 1; this.data = new Uint8ClampedArray(4); } get width(){ return this._w; } set width(v){ this._w = Math.max(0, v | 0); this.data = new Uint8ClampedArray(this._w*this._h*4); if (this.ctx) this.ctx.m = [1, 0, 0, 1, 0, 0]; }
  get height(){ return this._h; } set height(v){ this._h = Math.max(0, v | 0); this.data = new Uint8ClampedArray(this._w*this._h*4); if (this.ctx) this.ctx.m = [1, 0, 0, 1, 0, 0]; } getContext(){ return this.ctx || (this.ctx = new Ctx(this)); } }
export function installCanvas(){ globalThis.document = {createElement: () => new Canvas(), querySelector: () => null, addEventListener(){}, body: {}}; globalThis.window = globalThis.window || {addEventListener(){}, devicePixelRatio: 1};
  globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}}; if (!globalThis.Image) globalThis.Image = class { set src(v){ this._s = v; } get src(){ return this._s; } }; return Canvas; }

/* ---------------------------------------------------------------- a PNG */
export function png(W, H, rgba){ const crc = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } return b => { let c = 0xffffffff; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const raw = Buffer.alloc((W*4 + 1)*H); for (let y = 0; y < H; y++){ raw[y*(W*4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y*W*4, W*4).copy(raw, y*(W*4 + 1) + 1); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, {level: 6})), chunk('IEND', Buffer.alloc(0))]); }

/* ---------------------------------------------------------------- the views */
if (import.meta.url === `file://${process.argv[1]}`){
  const [OUT = '/tmp/realm', TAG = 'after', OFF = ''] = process.argv.slice(2), VW = 402, VH = 874, SC = 3, MONTH = +(process.env.MONTH || 6);
  installCanvas(); fs.mkdirSync(OUT, {recursive: true});
  const M = await import('../src/view/realmmap.js'), MS = await import('../src/view/realm/mass.js'), RG = (await import('../src/sim/realm.js'));
  if (OFF === 'off') MS.MASS.on = false;
  const W = new M.World(1, MONTH); const CHS = 192, PADX = 56, PADT = 104, PADB = 14;
  const VIEWS = (process.env.VIEWS ? JSON.parse(process.env.VIEWS) : null) || [['heartland-wood', 1180, 2180], ['deepweald', 0, 0], ['frostspine', 0, 0], ['cinder', 0, 0], ['gloamfen', 0, 0], ['fells', 0, 0]];
  const { REGIONS } = await import('../src/sim/world.js');
  for (const [name, cx0, cy0] of VIEWS){ let cx = cx0, cy = cy0; if (!cx && REGIONS && REGIONS[name]) [cx, cy] = REGIONS[name].at;
    const ox = Math.round((cx - cy) - VW/2), oy = Math.round((cx + cy)/2 - VH/2), view = new Canvas(); view.width = VW; view.height = VH; const g = view.getContext('2d'); g.fillStyle = '#3d5a2a'; g.fillRect(0, 0, VW, VH);
    const corners = [[ox, oy], [ox + VW, oy], [ox, oy + VH + PADT], [ox + VW, oy + VH + PADT]].map(([a, b]) => [a/2 + b, b - a/2]), xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
    const vis = []; for (let j = Math.floor(Math.min(...ys)/CHS) - 1; j <= Math.floor(Math.max(...ys)/CHS) + 1; j++) for (let i = Math.max(0, Math.floor(Math.min(...xs)/CHS) - 1); i <= Math.floor(Math.max(...xs)/CHS) + 1; i++){ const X0 = i*CHS, Y0 = j*CHS, gx = X0 - Y0 - CHS - ox, gy = (X0 + Y0)/2 - oy; if (gx + CHS*2 + PADX < 0 || gx - PADX > VW || gy + CHS + PADB < 0 || gy - PADT > VH) continue; vis.push([i, j]); }
    vis.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1])); const t0 = performance.now(), chs = vis.map(([i, j]) => W.bake(i, j)), ms = (performance.now() - t0)/vis.length;
    for (const ch of chs) g.drawImage(ch.g, ch.gx - ox, ch.gy - oy); for (const ch of chs) g.drawImage(ch.s, ch.sx - ox, ch.sy - oy);
    const big = new Uint8ClampedArray(VW*SC*VH*SC*4); for (let y = 0; y < VH*SC; y++) for (let x = 0; x < VW*SC; x++){ const s = ((y/SC | 0)*VW + (x/SC | 0))*4, d = (y*VW*SC + x)*4; big[d] = view.data[s]; big[d + 1] = view.data[s + 1]; big[d + 2] = view.data[s + 2]; big[d + 3] = 255; }
    const file = `${OUT}/realm-${name}-${TAG}.png`; fs.writeFileSync(file, png(VW*SC, VH*SC, big));
    const items = chs.reduce((s, c) => s + (c.tall ? c.tall.length : 0), 0), bands = chs.reduce((s, c) => s + (c.mass ? c.mass.bands : 0), 0);
    console.log(file, `chunks ${vis.length}, bake ${ms.toFixed(0)} ms a chunk (this canvas), tall pieces ${items}, mass bands ${bands}`); }
}
