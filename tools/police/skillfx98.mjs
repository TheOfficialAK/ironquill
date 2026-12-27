// Checks for iq-m5-098: every skill and every foe move flashier, true to itself, its side told apart (the user, 3 Nov:
// "has skills been reworked recently? so every skill is flashier and more realistically or mythically accurate. ensure no
// visual bugs and its clear when its a positive skill meant for friendlies like buffs or heals"; and "the work should also
// cover monsters and boss skills"). The casts are drawn in Node on a small software canvas (PROBE below: paths, arcs,
// ellipses, gradients, 'lighter' and paint), so the checks see what a player would.
//   data   every skill (the callings', the rare, the paths', Raise the Fallen) has its own look (view/spellbook.js), layers the
//          renderer knows, its own icon (no two pictures the same or nearly so: the paths' no longer borrow their calling's)
//          and its own effect (no two the same layers and element); every friendly skill draws the friend's language (gold
//          rising signs) and no harm signs; every hostile one the harm signs and no friend's; a foe casting a friendly skill
//          draws theirs (never the Company's gold); brightness: no cast lights more than a sliver of a dark view near white,
//          the whole-view flash stays under its cap, nothing is drawn far from the caster and the target (over the interface);
//          a fallen caster's cast draws nothing, nor a strike's leftovers once the fight is over, nor the lasting forms and
//          zones; every foe move (view/foefx.js FOE_FX) draws when it lands; the foes' warnings are only red and orange; a
//          foe's heal or ward never in the Company's gold or green; a hero's attack telegraph never gold
import path from 'path';
import { execFileSync } from 'child_process';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/view/spells.js';

/* ------------------------------------------------------------------ a small software canvas (what the casts call) */
const W0 = 360, H0 = 300;
function parseCol(s){ if (typeof s !== 'string') return null; let m = s.match(/^rgba?\(([^)]+)\)$/); if (m){ const v = m[1].split(',').map(Number); return [v[0]/255, v[1]/255, v[2]/255, v[3] == null ? 1 : v[3]]; }
  if (s[0] === '#'){ const n = parseInt(s.slice(1, 7), 16); return [(n >> 16)/255, ((n >> 8) & 255)/255, (n & 255)/255, 1]; } return null; }
function grad(type, a){ const stops = []; return {type, a, stops, addColorStop: (o, c) => stops.push([o, parseCol(c)]), at(x, y){ let t;
  if (type === 'r'){ const [, , , x1, y1, r1] = a; t = Math.hypot(x - x1, y - y1)/(r1 || 1); } else { const [x0, y0, x1, y1] = a, dx = x1 - x0, dy = y1 - y0, l = dx*dx + dy*dy || 1; t = ((x - x0)*dx + (y - y0)*dy)/l; }
  t = Math.max(0, Math.min(1, t)); let p = stops[0]; for (const s of stops){ if (s[0] <= t) p = s; } const n = stops.find(s => s[0] >= t) || stops[stops.length - 1];
  if (!p || !n || !p[1] || !n[1]) return [0, 0, 0, 0]; const k = n[0] === p[0] ? 0 : (t - p[0])/(n[0] - p[0]); return p[1].map((v, i) => v + (n[1][i] - v)*k); }}; }
export function probe(){
  const buf = new Float32Array(W0*H0*3).fill(.03), st = [], log = {ops: 0, far: 0, full: [], cols: new Set(), box: [1e9, 1e9, -1e9, -1e9]};
  let m = [1, 0, 0, 1, 0, 0], path = [], cur = null;
  const T = (x, y) => [m[0]*x + m[2]*y + m[4], m[1]*x + m[3]*y + m[5]];
  const g = {canvas: {width: W0, height: H0}, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', lineDashOffset: 0, imageSmoothingEnabled: false,
    save(){ st.push([m.slice(), this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.strokeStyle, this.lineWidth]); },
    restore(){ const s = st.pop(); if (s) [m, this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.strokeStyle, this.lineWidth] = s; },
    setTransform(a, b, c, d, e, f){ m = [a, b, c, d, e, f]; }, translate(x, y){ m[4] += m[0]*x + m[2]*y; m[5] += m[1]*x + m[3]*y; }, scale(x, y){ m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; },
    rotate(r){ const c = Math.cos(r), s = Math.sin(r), [a, b, cc, d] = m; m[0] = a*c + cc*s; m[1] = b*c + d*s; m[2] = -a*s + cc*c; m[3] = -b*s + d*c; },
    setLineDash(){}, beginPath(){ path = []; cur = null; }, moveTo(x, y){ cur = [T(x, y)]; path.push(cur); }, lineTo(x, y){ if (!cur) this.moveTo(x, y); else cur.push(T(x, y)); }, closePath(){ if (cur && cur.length) cur.push(cur[0]); },
    quadraticCurveTo(cx, cy, x, y){ if (!cur) this.moveTo(cx, cy); const p0 = cur[cur.length - 1], [qx, qy] = T(cx, cy), [ex, ey] = T(x, y); for (let i = 1; i <= 8; i++){ const t = i/8; cur.push([(1 - t)*(1 - t)*p0[0] + 2*(1 - t)*t*qx + t*t*ex, (1 - t)*(1 - t)*p0[1] + 2*(1 - t)*t*qy + t*t*ey]); } },
    arc(x, y, r, a0, a1){ this.ellipse(x, y, r, r, 0, a0, a1); },
    ellipse(x, y, rx, ry, rot, a0, a1){ let d = a1 - a0; if (d < 0) d += Math.PI*2; const n = Math.max(8, Math.ceil(Math.abs(d)*Math.max(rx, ry)/3)); if (!cur){ cur = []; path.push(cur); } for (let i = 0; i <= n; i++){ const a = a0 + d*i/n; cur.push(T(x + Math.cos(a)*rx, y + Math.sin(a)*ry)); } },
    createRadialGradient: (...a) => grad('r', a.map((v, i) => i < 2 || (i > 2 && i < 5) ? v : v)), createLinearGradient: (...a) => grad('l', a),
    drawImage(){}, fillText(){}, measureText: () => ({width: 0}), getImageData: () => ({data: []}), putImageData(){},
    fillRect(x, y, w, h){ const full = m[0] === 1 && m[4] === 0 && x <= 0 && y <= 0 && w >= W0 && h >= H0; if (full) log.full.push(this.globalAlpha*((parseCol(this.fillStyle) || [0, 0, 0, 0])[3]));
      this.beginPath(); this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); this.__full = full; this.fill(); this.__full = false; },
    fill(){ paint(this, this.fillStyle, spansFill()); },
    stroke(){ const lw = Math.max(1, this.lineWidth*Math.hypot(m[0], m[1])), r = lw/2, mask = new Map();
      for (const sp of path) for (let i = 1; i < sp.length; i++){ const [ax, ay] = sp[i - 1], [bx, by] = sp[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)*1.5));
        for (let k = 0; k <= n; k++){ const x = ax + (bx - ax)*k/n, y = ay + (by - ay)*k/n; for (let yy = Math.floor(y - r); yy <= Math.floor(y + r); yy++) for (let xx = Math.floor(x - r); xx <= Math.floor(x + r); xx++) if ((xx + .5 - x)**2 + (yy + .5 - y)**2 <= r*r + .3) mask.set(yy*100000 + xx, [xx, yy]); } }
      paint(this, this.strokeStyle, [...mask.values()], lw); }};
  /* the pixels a path fills (even-odd, by scanlines) */
  const spansFill = () => { const pts = []; let y0 = 1e9, y1 = -1e9; for (const sp of path) for (const [, y] of sp){ y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const out2 = [];
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H0 - 1, Math.ceil(y1)); y++){ const yc = y + .5, xs = []; for (const sp of path) for (let i = 0, j = sp.length - 1; i < sp.length; j = i++){ const [xi, yi] = sp[i], [xj, yj] = sp[j]; if ((yi > yc) !== (yj > yc)) xs.push(xi + (yc - yi)/(yj - yi)*(xj - xi)); }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - .5)); x <= Math.min(W0 - 1, Math.floor(xs[i + 1] - .5)); x++) out2.push([x, y]); } void pts; return out2; };
  function paint(ctx, style, pix, pad){ log.ops++; if (!pix.length) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pix){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (!ctx.__full) log.box = [Math.min(log.box[0], x0), Math.min(log.box[1], y0), Math.max(log.box[2], x1), Math.max(log.box[3], y1)]; void pad;
    if (typeof style === 'string') log.cols.add(style.replace(/rgba?\(([^,]+,[^,]+,[^,)]+).*$/, '$1').replace(/\s/g, ''));
    const sol = typeof style === 'string' ? parseCol(style) : null, lighter = ctx.globalCompositeOperation === 'lighter', ga = ctx.globalAlpha;
    for (const [x, y] of pix){ if (x < 0 || y < 0 || x >= W0 || y >= H0) continue; const c = sol || (style && style.at ? style.at(x + .5, y + .5) : null); if (!c) continue; const a = c[3]*ga; if (a <= 0) continue; const i = (y*W0 + x)*3;
      for (let k = 0; k < 3; k++) buf[i + k] = lighter ? buf[i + k] + c[k]*a : buf[i + k]*(1 - a) + c[k]*a; } }
  const measure = () => { let white = 0, peak = 0; for (let i = 0; i < W0*H0; i++){ const L = .2126*Math.min(1, buf[i*3]) + .7152*Math.min(1, buf[i*3 + 1]) + .0722*Math.min(1, buf[i*3 + 2]); if (L > .92) white++; peak = Math.max(peak, L); } return {white: white/(W0*H0), peak}; };
  return {g, buf, log, measure, reset(){ buf.fill(.03); log.ops = 0; log.full = []; log.cols = new Set(); log.box = [1e9, 1e9, -1e9, -1e9]; }};
}

/* a little fight to cast in: the caster, a friend, a fallen friend, two foes; S lays cells out like the world view */
function stage(cls, team){
  const mk = (id, x, y, t) => ({id, x, y, px: x, py: y, team: t, alive: true, downed: false, hp: 100, maxHp: 100, facing: 1, skills: [], buffs: [], cls: 'knight', anim: {}});
  const me = Object.assign(mk(1, 5, 5, team), {cls}), al = mk(2, 4.2, 5.8, team), down = mk(3, 4, 4.4, team), f1 = mk(10, 7.4, 4.4, team ? 0 : 1), f2 = mk(11, 7.8, 5.5, team ? 0 : 1);
  const run = {heroes: team ? [f1, f2] : [me, al, down], foes: team ? [me, al, down] : [f1, f2], inFight: true, t: 10, zones: [], hzones: [], falls: [], ns: 1};
  const S = (x, y) => [180 + (x - y - 0)*16 - 0, 120 + (x + y - 10)*8];
  return {run, me, al, down, f1, f2, S};
}

/* a hero's afterimage or a Phantom's images are one see-through figure, never its layers' light added up to a white one (449) */
function shapes(){ const at = 'src/gfx/draw.js figTint'; let o; try { o = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools/police/shape449run.mjs')], {cwd: ROOT, encoding: 'utf8', timeout: 60000}).trim().split('\n').pop()); } catch (e){ return [F('error', 'skill fx', 'The figures in one colour did not run: ' + String(e.message || e).slice(0, 200), at)]; }
  if (o.n < 18 || o.most < 9) return [F('error', 'skill fx', `Only ${o.n} figures of at most ${o.most} layers were drawn.`, at)];
  return o.bad.slice(0, 4).map(b => F('error', 'skill fx', `A ${b[0]}'s afterimage: ${b[2]} brighter than one laying of its light, ${b[3]} pixels missing, of ${b[4]}.`, at, 'Its layers are one picture before it is laid.')); }
export async function data(){
  const out = [], SB = await imp('src/view/spellbook.js'), SP = await imp('src/view/spells.js'), SI = await imp('src/view/skillicons.js'), SK = await imp('src/sim/skills.js'), SU = await imp('src/sim/subclasses.js'), FF = await imp('src/view/foefx.js'), SF = await imp('src/view/skillfx.js');
  const ids = []; for (const c in SK.SKILLS) for (const id in SK.SKILLS[c]) ids.push([id, c]); for (const c in SK.RARE) for (const id in SK.RARE[c]) ids.push([id, c]);
  for (const [sid, X] of Object.entries(SU.SUBS)){ const c = Object.entries(SU.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in X[4]) ids.push([id, c]); }
  { const PF = await imp('src/sim/pathforms.js'); for (const [sid, F] of Object.entries(PF.FORMS)){ const c = Object.entries(SU.SUBS_OF).find(([, v]) => v.includes(sid))[0]; for (const id in F[2]) ids.push([id, c]); ids.push([F[3].id, c]); } }      // the higher forms' skills (iq-m5-319)
  if (!ids.some(([id]) => id === 'c_rise')) out.push(F('error', 'skill fx', 'Raise the Fallen (c_rise) is not among the skills checked.', at));
  // ---- every skill its own look, layers the renderer knows
  const sigs = new Map();
  for (const [id] of ids){ const L = SB.SPELLS[id]; if (!L){ out.push(F('error', 'skill fx', `The skill ${id} has no look (view/spellbook.js SPELLS).`, 'src/view/spellbook.js')); continue; }
    if (!SB.ELEM[L[0]]) out.push(F('error', 'skill fx', `The skill ${id} names an element (${L[0]}) with no ramp.`, 'src/view/spellbook.js'));
    for (const [n] of L[1]) if (!SP.LAYER_NAMES.includes(n)) out.push(F('error', 'skill fx', `The skill ${id} asks for a layer (${n}) the renderer does not draw.`, at));
    const sig = L[0] + JSON.stringify(L[1]); if (sigs.has(sig)) out.push(F('error', 'skill fx', `${id} and ${sigs.get(sig)} have the same effect (same element and layers): every skill its own.`, 'src/view/spellbook.js')); else sigs.set(sig, id); }
  // ---- every skill its own icon (no two pictures alike; the paths no longer borrow)
  const masks = ids.filter(([id]) => SB.SPELLS[id]).map(([id]) => { const P = SI.iconPixels(id), mk = new Uint8Array(24*24); let h = 0; for (let i = 0; i < 576; i++){ mk[i] = P[i*4 + 3] > 0 ? 1 : 0; h = (h*31 + P[i*4] + P[i*4 + 1]*7 + P[i*4 + 2]*13 + P[i*4 + 3]) >>> 0; } return {id, mk, h}; });
  let near = 0; for (let i = 0; i < masks.length; i++){ if (!masks[i].mk.some(v => v)) out.push(F('error', 'skill icons', `The icon of ${masks[i].id} is empty.`, 'src/view/skillicons.js'));
    for (let j = i + 1; j < masks.length; j++){ const A = masks[i], B = masks[j]; if (A.h === B.h){ out.push(F('error', 'skill icons', `${A.id} and ${B.id} have the same icon.`, 'src/view/skillicons.js')); continue; }
      let inter = 0, uni = 0; for (let k = 0; k < 576; k++){ inter += A.mk[k] & B.mk[k]; uni += A.mk[k] | B.mk[k]; } if (uni && inter/uni > .96){ near++; out.push(F('warn', 'skill icons', `${A.id} and ${B.id} share nearly the same shape (${Math.round(inter/uni*100)}% of it).`, 'src/view/skillicons.js')); } } }
  // ---- each cast drawn, at its moments: its side's language, its brightness, where it is drawn
  const P = probe(); SP.FXSTAT.on = true; let worst = {white: 0, id: ''}, flashMax = 0;
  for (const [id, cls] of ids){ const L = SB.SPELLS[id]; if (!L) continue; const kind = SP.kindOf(id); if (kind === 'passive') continue;
    for (const team of [0, 1]){ const {run, me, al, down, f1, S} = stage(cls, team), side = SP.sideOf(id, me), friendly = /^(heal|hot|beacon|revive|raise|martyr|intercept)$/.test(kind), tg = /revive|raise/.test(kind) ? down : friendly ? al : f1;
      const fx = [], nums = []; SP.spellIngest({type: 'skill', id: me.id, name: 'X', sid: id, x: me.x, y: me.y, tx: tg.x, ty: tg.y}, fx, nums, run); const f = fx[0];
      SP.FXSTAT.friend = SP.FXSTAT.harm = SP.FXSTAT.theirs = 0; P.reset();
      for (const ph of [.05, .2, .35, .5, .7, .9]){ f.t = f.life*ph; if (team === 0){ P.reset(); } SF.drawSkillFx(P.g, f, S, run, 3.3 + ph); if (team === 0){ const M = P.measure(); if (M.white > worst.white) worst = {white: M.white, id, ph}; } }
      flashMax = Math.max(flashMax, ...P.log.full, 0);
      const [bx0, by0, bx1, by1] = P.log.box, [hx, hy] = S(me.x, me.y), [tx, ty] = S(tg.x, tg.y), far = Math.max(Math.min(hx, tx) - 150 - bx0, bx1 - Math.max(hx, tx) - 150, Math.min(hy, ty) - 200 - by0, by1 - Math.max(hy, ty) - 90);
      if (far > 0) out.push(F('error', 'skill fx', `${id} draws ${Math.round(far)} px beyond the room it is given round its caster and target (it would reach over the interface).`, at));
      if (team === 0){
        if (side === 'friend' && (SP.FXSTAT.friend === 0 || SP.FXSTAT.harm > 0)) out.push(F('error', 'skill fx', `${id} does good to the Company but does not draw the friend's language (or draws harm signs).`, at));
        if (side === 'harm' && (SP.FXSTAT.friend > 0 || SP.FXSTAT.harm === 0)) out.push(F('error', 'skill fx', `${id} harms a foe but draws ${SP.FXSTAT.friend ? 'the friend\'s language' : 'no harm sign'}.`, at));
        const gold = [...P.log.cols].some(c => c === SB.SIDE_COL.friend.ramp[1].replace(/\s/g, '') || c === SB.SIDE_COL.friend.heal.replace(/\s/g, ''));
        if (side === 'harm' && gold) out.push(F('error', 'skill fx', `${id} harms a foe but uses the friend's gold or green.`, at)); }
      else if (side === 'theirs'){ const gold = [...P.log.cols].some(c => [SB.SIDE_COL.friend.ramp[1], SB.SIDE_COL.friend.heal, SB.SIDE_COL.friend.badge].map(s => s.replace(/\s/g, '')).includes(c));
        if (gold || SP.FXSTAT.friend > 0) out.push(F('error', 'skill fx', `${id}, cast by a foe on its own side, uses the Company's gold or green (it must read as theirs).`, at)); }
      // nothing outlives its caster, nor a strike the fight
      f.t = f.life*.5; me.downed = true; P.reset(); SF.drawSkillFx(P.g, f, S, run, 3); if (P.log.ops) out.push(F('error', 'skill fx', `${id}: its cast still draws after its caster fell.`, at)); me.downed = false;
      if (side === 'harm'){ run.inFight = false; f.t = f.life*.8; P.reset(); SF.drawSkillFx(P.g, f, S, run, 3); if (P.log.ops) out.push(F('error', 'skill fx', `${id}: what is left of its strike still draws after the fight.`, at)); run.inFight = true; } } }
  if (worst.white > .02) out.push(F('error', 'skill fx', `${worst.id} lights ${(worst.white*100).toFixed(1)}% of a dark view near white (cap 2%): a white-out.`, at));
  if (flashMax > SP.FXCAP.flash + 1e-6) out.push(F('error', 'skill fx', `A whole-view flash reaches ${flashMax.toFixed(3)}, over its cap of ${SP.FXCAP.flash}.`, at));
  // ---- what lasts: gone with the fight
  { const {run, me, S} = stage('cleric', 0); me.form = {id: 'c_avatar', until: 99, pulse: 'dawn'}; me.spirits = {until: 99}; run.hzones = [{x: 5, y: 5, r: 2, until: 99, sid: 'c_ground', hp: 1}]; run.inFight = false;
    P.reset(); SF.drawLasting(P.g, run, S, 3); const off = P.log.ops; run.inFight = true; P.reset(); SF.drawLasting(P.g, run, S, 3); if (!(P.log.ops > off)) out.push(F('error', 'skill fx', 'A form, the summoned or a hallowed ground draw nothing even in a fight.', 'src/view/skillfx.js drawLasting'));
    else if (off > 2) out.push(F('warn', 'skill fx', `Lasting marks still draw ${off} things once the fight is over.`, 'src/view/skillfx.js drawLasting')); }
  // ---- a hero's attack telegraph never gold; a friend's is
  if (SF.HARM_TELE.rim === SF.FRIEND_TELE.rim || /255,2[0-4]\d,1[0-4]\d/.test(SF.HARM_TELE.rim)) out.push(F('error', 'skill fx', 'A hero\'s attack telegraph is drawn in the friend\'s gold.', 'src/view/skillfx.js HARM_TELE'));
  // ---- the foes' moves: each draws when it lands; warnings red and orange; theirs never the Company's gold or green
  const friendCols = [SB.SIDE_COL.friend.ramp[1], SB.SIDE_COL.friend.heal, SB.SIDE_COL.friend.ward, SB.SIDE_COL.friend.badge, SF.FRIEND_TELE.rim, SF.FRIEND_TELE.fill].map(s => s.replace(/\s/g, ''));
  for (const [mv, D] of Object.entries(FF.FOE_FX)){ if (!D.what) out.push(F('warn', 'foe fx', `The foe move ${mv} has no line saying what it shows.`, 'src/view/foefx.js FOE_FX'));
    if (mv === 'cast') continue; const {run, me, al, f1, S} = stage('knight', 0); f1.kit = 'warden'; f1.kind = 'boss';
    const f = {k: 'foefx', move: mv, id: /heal|ltmend/.test(mv) ? f1.id : /bolt/.test(mv) ? al.id : /cage|rot/.test(mv) ? al.id : f1.id, from: f1.id, x: /^(blast|burst|hands|sweep|charge|brand|stomp|slam|rockfall|ltlash|ltburst|summon|blink|ltcall)$/.test(mv) ? al.x : null, y: al.y, el: 'fire', r: 1.4, dx: 1, dy: 0, len: 3, t: 0, life: D.life || .8, seed: 7};
    if (f.x == null) delete f.x; P.reset(); for (const ph of [.1, .4, .7]){ f.t = f.life*ph; FF.drawFoeFx(P.g, f, S, run, 3 + ph); }
    if (!P.log.ops) out.push(F('error', 'foe fx', `The foe move ${mv} draws nothing when it lands.`, 'src/view/foefx.js'));
    if (D.side === 'theirs' && [...P.log.cols].some(c => friendCols.includes(c))) out.push(F('error', 'foe fx', `The foe move ${mv} (a foe's own good) uses the Company's gold or green.`, 'src/view/foefx.js')); void me; }
  for (const shape of ['circle', 'line']){ const {run, S} = stage('knight', 0); P.reset(); FF.drawDanger(P.g, {id: 1, kind: 'slam', shape, x: 5, y: 5, r: 1.5, dx: 1, dy: 0, len: 3, w: 1.2, t: .5, dur: 1.2}, S, 3, run);
    const bad = [...P.log.cols].filter(c => { const [r, g2, b] = c.split(',').map(Number); return !(r >= g2 && r >= b) && !/^(232,224,204|40,14,10)$/.test(c); });
    if (bad.length) out.push(F('error', 'foe fx', `A foe's ${shape} warning uses colours outside red and orange: ${bad.slice(0, 3).join(' / ')}.`, 'src/view/foefx.js drawDanger')); }
  // ---- words and numbers never on one another (the UI engine): a friendly cast reaching friends standing together, its
  // name over the caster, its word over the friends, the heals' numbers; laid out as view/world.js draws them (44 px over the
  // point, less dy, rising 26 px a second; drawLabels' scale k), at the dungeon's zoom .64 and at 1.4
  { const FT = await imp('src/gfx/font.js'); let bad = 0;
    for (const [id, cls] of ids){ const kind = SP.kindOf(id); if (kind === 'passive' || !SB.SPELLS[id]) continue;
      for (const team of [0, 1]){ const {run, me, al, down, f1, S} = stage(cls, team), pool = team ? run.foes : run.heroes; down.downed = false; down.hp = 60; al.x = al.px = 4.5; al.y = al.py = 5.5; down.x = down.px = 4.6; down.y = down.py = 4.6;
        const extra = Object.assign({}, al, {id: 4, x: 5.4, y: 5.7, px: 5.4, py: 5.7}); pool.push(extra);
        if (SP.sideOf(id, me) === 'harm') continue; const friendly = /^(heal|hot|beacon|revive|raise|martyr|intercept)$/.test(kind), tg = /revive|raise/.test(kind) ? down : friendly ? al : f1;
        const fx = [], nums = []; SP.spellIngest({type: 'skill', id: me.id, name: (SK.skillOf(id) || {}).name || id, sid: id, x: me.x, y: me.y, tx: tg.x, ty: tg.y}, fx, nums, run);
        if (/^(heal|choir|beacon|revive|raise|martyr|last)$/.test(kind)) for (const a of pool) if (a === tg || kind === 'heal' || kind === 'choir') FF.foeIngest({type: 'heal', x: a.x, y: a.y, n: 123, id: a.id}, fx, nums, run);
        for (const z of [.64, 1.4]){ const k = z/.8;
          for (const t of [0, .2, .45, .7, .88]){ const R = [];
            for (const n of nums){ if (t >= (n.life || .9)) continue; const e = n.follow ? (n.foe ? run.foes : run.heroes).find(h => h.id === n.id) : null, [x, y] = S(e ? e.x : n.x, e ? e.y : n.y), up = (n.roll ? Math.min(t, .4) : t)*26 + (n.dy || 0);
              const lx = (x + (n.dx || 0))*k, ly = (y - 44 - up)*k, w = FT.textWidth(String(n.n)); R.push([lx - w/2 - 1, ly - 1, lx + w/2 + 1, ly + 8, n.n]); }
            for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++){ const A = R[i], B = R[j]; if (A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]){ bad++; if (bad <= 6) out.push(F('error', 'skill fx', `${id} (${team ? 'a foe\'s' : 'a hero\'s'}, zoom ${z}): "${A[4]}" and "${B[4]}" overlap ${t}s after the cast.`, at)); } } } } } }
    if (bad > 6) out.push(F('error', 'skill fx', `${bad - 6} more overlaps of words, names and numbers.`, at)); }
  out.push(...shapes());
  if (!out.some(o => o.sev === 'error')) out.push(F('info', 'skill fx', `${ids.length} skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights ${(worst.white*100).toFixed(2)}% of a dark view near white (${worst.id}); ${Object.keys(FF.FOE_FX).length} foe moves each drawn, warnings red and orange, theirs never gold.`, at));
  SP.FXSTAT.on = false; return out;
}
