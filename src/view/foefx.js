/* The foes' moves, drawn (iq-m5-098; the user, 3 Nov: "the work should also cover monsters and boss skills"). The same
   bar as the heroes' casts (view/spells.js): flashier, true to what each move is, no visual bugs, and the same clear
   language from the other side:
   - DANGER (a foe's attack on the Company: a caster's bolt, a slam, a sweep, a charge, a stomp, the hands of the dead, a
     brand, a lieutenant's lash or burst, a volatile corpse): the ground it will strike is marked in warm red and orange
     that FILLS before it strikes, its rim serrated like teeth and quickening as the moment comes, with what is coming
     drawn in it (cracks spreading for a slam, bony fingers for the hands, chevrons along a charge's line); never the
     heroes' blue and gold. When it strikes, the move itself in the foe's element.
   - THEIRS (a foe's heal, ward or strength on its own side: a healer mending a kin, a vampire drinking, a lieutenant
     mending, a shield raised, a blood aura): crimson and sickly violet, rising like the heroes' blessings but with a barbed
     badge, never gold or green.
   FOE_FX is a table keyed by the move (the zone's kind, the event's type, a lieutenant's move): what its warning shows
   (tele), what it does when it lands (strike), its side (danger or theirs) and how long it plays. A new family's move
   slots in by adding an entry here (and, if its look is new, a drawing to STRIKE or TELE). Reads the run, never changes it;
   its particles from each event's own seed. */
import { ELEM, SIDE_COL } from './spellbook.js';
import { glow, part } from './spells.js';
const TAU = Math.PI*2, r0 = Math.round;
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const clamp = k => Math.max(0, Math.min(1, k)), ease = k => 1 - (1 - k)*(1 - k), bell = k => Math.sin(clamp(k)*Math.PI);
function rand(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }
const add = g => { g.globalCompositeOperation = 'lighter'; }, paint = g => { g.globalCompositeOperation = 'source-over'; };
const px = (g, x, y, w, h, c, a) => { g.fillStyle = rgba(c, a); g.fillRect(r0(x), r0(y), w, h); };
function ell(g, x, y, rx, ry, c, a, w, fill){ g.beginPath(); g.ellipse(x, y, Math.max(.5, rx), Math.max(.5, ry), 0, 0, TAU); if (fill){ g.fillStyle = rgba(c, a); g.fill(); } else { g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.stroke(); } }
function line(g, x0, y0, x1, y1, c, a, w){ g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
/* a foe's element as a ramp (physical: earth and bone) */
const FOE_EL = {physical: 'earth', fire: 'fire', frost: 'frost', poison: 'poison', shadow: 'shadow', storm: 'storm', blood: 'blood', void: 'void'};
export const rampOf = el => (ELEM[FOE_EL[el] || el] || ELEM.earth).ramp;
const elOf = f => f ? (f.bspec && f.bspec.el) || (f.m && f.m.el) || f.el || ({gravecaller: 'shadow', sentinel: 'fire', warden: 'frost'})[f.kit] || 'physical' : 'physical';
export const DANGER = SIDE_COL.danger, THEIRS = SIDE_COL.theirs;

/* every foe move: tele (its warning's dressing), strike (what lands), side, life (s) */
export const FOE_FX = {
  blast:    {tele: 'glyph', strike: 'bolt', side: 'danger', life: .7, what: 'a caster\'s bolt: a sigil of its element under the hero, then the bolt bursting'},
  burst:    {tele: 'bubble', strike: 'explode', side: 'danger', life: .7, what: 'a volatile corpse: its ground swells, then it bursts'},
  hands:    {tele: 'fingers', strike: 'hands', side: 'danger', life: .8, what: 'the hands of the dead: bony fingers rise as it fills, then grasp'},
  sweep:    {tele: 'arrows', strike: 'sweep', side: 'danger', life: .55, what: 'a great sweep along a line: a cleaving arc'},
  charge:   {tele: 'arrows', strike: 'charge', side: 'danger', life: .65, what: 'a charge: chevrons along the line, then dust and a trail'},
  brand:    {tele: 'brand', strike: 'brand', side: 'danger', life: .8, what: 'a brand that follows a hero: a burning sigil, then its fire'},
  stomp:    {tele: 'cracks', strike: 'quake', side: 'danger', life: .8, what: 'a stomp: cracks spreading, then the ground breaks with ash'},
  slam:     {tele: 'cracks', strike: 'crater', side: 'danger', life: .85, what: 'a slam: cracks spreading, then a crater and debris'},
  rockfall: {tele: 'rocks', strike: 'rocks', side: 'danger', life: .7, what: 'a collapsing hall: stones falling on the marked ground'},
  ltlash:   {tele: 'lash', strike: 'lash', side: 'danger', life: .55, what: 'a lieutenant\'s lash: a whip of its element along the line'},
  ltburst:  {tele: 'bubble', strike: 'explode', side: 'danger', life: .7, what: 'a lieutenant\'s burst: the ground bursts under the heroes'},
  bolt:     {strike: 'deathbolt', side: 'danger', life: .55, what: 'a death bolt from the boss to a hero'},
  cage:     {strike: 'bones', side: 'danger', life: .6, what: 'a bone prison bursting up round a hero'},
  rot:      {strike: 'rot', side: 'danger', life: .7, what: 'grave rot seeping into a hero: a green-black miasma sinking in'},
  shell:    {strike: 'shell', side: 'theirs', life: .9, what: 'the boss shuts itself in bone: plates closing in crimson light'},
  shield:   {strike: 'ward', side: 'theirs', life: .8, what: 'a foe\'s ward raised: a crimson hex shell rising'},
  stagger:  {strike: 'shatter', side: 'danger', life: .7, what: 'a ward broken: its shards flying, the boss reels'},
  mode:     {strike: 'bulwark', side: 'theirs', life: .8, what: 'the boss turns to its bulwark: spikes of its element ring it'},
  summon:   {strike: 'summon', side: 'theirs', life: 1, what: 'a summoner\'s call: a crimson circle, servants clawing up out of it'},
  blink:    {strike: 'blink', side: 'danger', life: .55, what: 'a blinking foe: a tear of shadow where it leaves and where it lands'},
  heal:     {strike: 'mend', side: 'theirs', life: 1.1, what: 'a foe mends a kin (a healer, a vampire\'s drink): crimson motes rising, a barbed plus'},
  ltmend:   {strike: 'mend', side: 'theirs', life: 1.1, what: 'a lieutenant mends its wounds'},
  ltcall:   {strike: 'summon', side: 'theirs', life: 1, what: 'a lieutenant calls a servant'},
  cast:     {wind: 'gather', side: 'danger', what: 'a foe winds up a move: motes of its element and red sparks drawn in'}
};
/* ------------------------------------------------------------------ the warnings on the ground */
function serrated(g, x, y, rx, ry, c, a, now, k){ const n = 28, sp = now*(4 + 10*k); g.beginPath();
  for (let i = 0; i <= n; i++){ const an = i/n*TAU + sp*.05, r = i % 2 ? 1 : 1.07; i ? g.lineTo(x + Math.cos(an)*rx*r, y + Math.sin(an)*ry*r) : g.moveTo(x + Math.cos(an)*rx*r, y + Math.sin(an)*ry*r); }
  g.strokeStyle = rgba(c, a); g.lineWidth = 1.5; g.stroke(); }
export function drawDanger(g, z, S, now, run){
  if (z.ash === true){ const fl = .55 + Math.sin(now*9 + z.id)*.1, [x, y] = S(z.x, z.y); ell(g, x, y, z.r*22.6, z.r*11.3, '120,30,10', .45*fl, 1, true); ell(g, x, y, z.r*22.6, z.r*11.3, '255,120,40', .5*fl, 1);
    g.save(); for (let i = 0; i < 4; i++){ const ph = (now*.8 + i/4 + z.id*.3) % 1; part(g, 'ember', x + Math.sin(i*2.3 + z.id)*z.r*14, y + Math.cos(i*1.7)*z.r*5 - ph*16, 1, ELEM.fire.ramp, 1 - ph, 0); } g.restore(); return; }
  const k = 1 - Math.max(0, z.t)/z.dur, pul = .7 + .3*Math.sin(now*(10 + 18*k)), F = FOE_FX[z.kind] || {}, src = z.kit ? run.foes.find(f => f.kit === z.kit && f.alive) : null, R = rampOf(z.el || elOf(src));
  g.save(); paint(g);
  if (z.kind === 'rockfall' && z.t > 0){ const [rx, ry] = S(z.x, z.y), fall = 1 - k;      // a collapsing hall: stones and grit falling onto the marked ground (iq-m5-077)
    for (let i = 0; i < 6; i++){ const ox = Math.sin(z.id*3.1 + i*2.3)*z.r*14, oy = Math.cos(z.id*1.7 + i*1.9)*z.r*5, h = fall*90 + i*9; g.fillStyle = i % 2 ? '#8c8478' : '#625c54'; g.fillRect(r0(rx + ox), r0(ry + oy - h), 3 + (i % 3), 3); g.fillStyle = '#403c38'; g.fillRect(r0(rx + ox) + 1, r0(ry + oy - h) + 2, 2 + (i % 3), 1); }
    g.fillStyle = 'rgba(168,162,174,.18)'; g.fillRect(r0(rx - z.r*12), r0(ry - 110*fall - 10), r0(z.r*24), r0(110*fall)); }
  if (z.shape === 'circle'){ const [x, y] = S(z.x, z.y), rx = z.r*22.6, ry = z.r*11.3;
    ell(g, x, y, rx, ry, DANGER.fill, .22, 1, true); ell(g, x, y, rx*k, ry*k, DANGER.core, .22 + .3*k, 1, true);      // it fills before it strikes
    serrated(g, x, y, rx, ry, DANGER.rim, pul, now, k);
    teleDress(g, F.tele, x, y, rx, ry, k, R, now, z);
    if (z.lt){ g.setLineDash([3, 3]); ell(g, x, y, rx*.8, ry*.8, R[1], .6, 1); g.setLineDash([]); } }
  else { const P = (a, b) => S(z.x + z.dx*a - z.dy*b, z.y + z.dy*a + z.dx*b), pts = [[-.3, -z.w/2], [z.len, -z.w/2], [z.len, z.w/2], [-.3, z.w/2]].map(([a, b]) => P(a, b));
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = rgba(DANGER.fill, .22); g.fill(); g.strokeStyle = rgba(DANGER.rim, pul); g.lineWidth = 2; g.stroke();
    const fill = [[-.3, -z.w/2], [-.3 + (z.len + .3)*k, -z.w/2], [-.3 + (z.len + .3)*k, z.w/2], [-.3, z.w/2]].map(([a, b]) => P(a, b));
    g.beginPath(); fill.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = rgba(DANGER.core, .22 + .3*k); g.fill();
    // chevrons along the line, the way it comes (a charge, a sweep, a lash)
    for (let i = 0; i < 4; i++){ const ph = ((now*1.6 + i/4) % 1), a = -.3 + (z.len + .3)*ph, [cx, cy] = P(a, 0), [fx, fy] = P(a + .25, 0), [lx, ly] = P(a, -z.w*.3), [rx2, ry2] = P(a, z.w*.3);
      g.strokeStyle = rgba(DANGER.hot, .8*bell(ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(lx, ly); g.lineTo(fx, fy); g.lineTo(rx2, ry2); g.stroke(); void cx; void cy; }
    if (z.lt){ const [a0, b0] = P(0, 0), [a1, b1] = P(z.len, 0); g.setLineDash([3, 3]); line(g, a0, b0, a1, b1, R[1], .6, 1); g.setLineDash([]); } }
  g.restore(); }
/* what is coming, drawn in its warning as it fills */
function teleDress(g, kind, x, y, rx, ry, k, R, now, z){
  if (kind === 'cracks'){ const q = rand(z.id*7 + 1); for (let i = 0; i < 7; i++){ let an = q()*TAU, sx = x, sy = y; paint(g); g.strokeStyle = rgba('40,14,10', .55); g.lineWidth = 1; g.beginPath(); g.moveTo(sx, sy); for (let j = 0; j < 3; j++){ if (j/3 > k) break; an += (q() - .5)*.8; sx += Math.cos(an)*rx*.3; sy += Math.sin(an)*ry*.3; g.lineTo(sx, sy); } g.stroke(); add(g); g.strokeStyle = rgba(DANGER.hot, .4*k); g.stroke(); } }
  else if (kind === 'fingers'){ for (let i = 0; i < 6; i++){ const an = i/6*TAU + z.id, bx = x + Math.cos(an)*rx*.55, by = y + Math.sin(an)*ry*.55, h = 2 + 7*k; paint(g); px(g, bx, by - h, 1, h, '232,224,204', .9); px(g, bx - 1, by - h + 1, 1, 2, '232,224,204', .7*k); px(g, bx + 1, by - h + 1, 1, 2, '232,224,204', .7*k); } }
  else if (kind === 'glyph' || kind === 'brand'){ add(g); g.strokeStyle = rgba(R[1], .6); g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 5; i++){ const an = i*2/5*TAU + now*.6; i ? g.lineTo(x + Math.cos(an)*rx*.6, y + Math.sin(an)*ry*.6) : g.moveTo(x + Math.cos(an)*rx*.6, y + Math.sin(an)*ry*.6); } g.stroke();
    if (kind === 'brand') for (let i = 0; i < 6; i++){ const ph = (now + i/6) % 1; part(g, 'ember', x + Math.cos(i*1.1)*rx*.6, y + Math.sin(i*1.1)*ry*.6 - ph*14, 1, ELEM.fire.ramp, 1 - ph, 0); } }
  else if (kind === 'bubble'){ for (let i = 0; i < 6; i++){ const ph = (now*1.3 + i/6) % 1; part(g, 'bubble', x + Math.cos(i*2.3 + z.id)*rx*.6, y + Math.sin(i*2.3)*ry*.6 - ph*6*k, 1, R, (1 - ph)*k, 0); } }
}
/* ------------------------------------------------------------------ events into the world (view/world.js ingest) */
export function foeIngest(e, fx, nums, run){
  const F = FOE_FX[e.type === 'zone_hit' ? e.kind : e.type === 'mode' ? (e.mode === 'bulwark' ? 'mode' : '') : e.type];
  const seed = 1 + Math.floor(Math.random()*999), foe = id => run.foes.find(f => f.id === id), push = o => { fx.push(Object.assign({k: 'foefx', t: 0, seed}, o)); return true; };
  if (e.type === 'heal'){ const f = foe(e.id), n = Math.round(e.n*(run.ns || 1)), q = healRoom(nums, e, !!f);      // a heal's number; numbers landing together (a party heal on friends standing close) summed into one, as life steal's are
    if (q){ q.sum = (q.sum || parseInt(String(q.n).slice(1), 10) || 0) + n; q.n = '+' + q.sum; } else nums.push({x: e.x, y: e.y, t: 0, n: '+' + n, sum: n, heal: true, foeHeal: !!f, col: f ? THEIRS.word : undefined, dx: 0, dy: clearOfNames(nums, run, e)});
    if (!f){ fx.push({k: 'heal', id: e.id, t: 0, life: 1.1}); return true; }
    return push({move: 'heal', id: e.id, life: FOE_FX.heal.life}); }      // a foe mended (a healer's, a vampire's drink, a blood aura): theirs, crimson
  if (!F) return false;
  if (e.type === 'zone_hit'){ const src = run.foes.find(f => f.alive && f.kit) || null, z = run.zones.find(q => q.id === e.id); return push({move: e.kind, x: e.x, y: e.y, el: (z && z.el) || elOf(src), r: z ? z.r : 1.4, dx: z ? z.dx : 1, dy: z ? z.dy : 0, len: z ? z.len : 3, life: F.life}); }
  if (e.type === 'bolt'){ const f = foe(e.from); return push({move: 'bolt', from: e.from, id: e.id, el: elOf(f), life: F.life}); }
  if (e.type === 'cage' || e.type === 'rot') return push({move: e.type, id: e.id, life: F.life});
  if (e.type === 'shell' || e.type === 'shield' || e.type === 'stagger' || e.type === 'mode'){ const f = foe(e.id); if (!f) return false; return push({move: e.type, id: e.id, el: elOf(f), life: F.life}); }
  if (e.type === 'summon' || e.type === 'blink') return push({move: e.type, x: e.x, y: e.y, life: F.life});
  return false; }
/* a number kept clear of a cast's name still rising over a caster beside it: lowered until there is a line between them
   (both rise at the same pace, so a gap kept at the start is kept); world px as view/world.js lays them (16 x 8 a cell) */
export function clearOfNames(nums, run, e){ let dy = 0; const sx = (e.x - e.y)*16, sy = (e.x + e.y)*8;
  for (const m of nums){ if (!m.skill || m.t > .9) continue; const c = (m.foe ? run.foes : run.heroes).find(h => h.id === m.id); if (!c) continue;
    const cx = (c.x - c.y)*16, cy = (c.x + c.y)*8, half = String(m.n).length*3.5 + 14; if (Math.abs(cx - sx) > half) continue;
    const gap = (sy - 44) - (cy - 44 - (m.dy || 0) - m.t*26); if (gap < 12) dy = Math.min(dy, gap - 12); }
  return dy; }
/* a heal number already rising close by (a pace and a half, just landed) for the same side, to sum into: numbers never sit on
   one another (the UI engine's rule) */
export function healRoom(nums, e, foe){ return nums.find(m => m.heal && !!m.foeHeal === foe && m.t < .35 && Math.abs(m.x - e.x) + Math.abs(m.y - e.y) < 1.5) || null; }
/* ------------------------------------------------------------------ one move, every frame */
export function drawFoeFx(g, f, S, run, now, pos){
  const k = clamp(f.t/f.life), P = pos || (e => [e.x, e.y]), R = rampOf(f.el), q = rand(f.seed || 1), live = 1 - clamp((k - .6)/.4);
  const unit = id => run.heroes.find(h => h.id === id) || run.foes.find(h => h.id === id);
  const at = f.x != null ? S(f.x, f.y) : (() => { const u = unit(f.id); return u ? S(...P(u)) : null; })(); if (!at) return; const [x, y] = at;
  g.save(); g.lineCap = 'round';
  switch ((FOE_FX[f.move] || {}).strike || f.move){
    case 'bolt': case 'explode': { const rr = (f.r || 1.2)*22.6*(.4 + .6*ease(k)); add(g); ell(g, x, y, rr, rr*.5, DANGER.rim, live, 2); ell(g, x, y, rr*.75, rr*.37, R[1], .6*live, 1); glow(g, x, y - 8, 24*live, R[2], .45*live);
      for (let i = 0; i < 14; i++){ const an = q()*TAU, v = 10 + q()*rr*.9; part(g, ELEM[FOE_EL[f.el] || 'earth'] ? ELEM[FOE_EL[f.el] || 'earth'].part : 'ember', x + Math.cos(an)*v*ease(k), y - 6 + Math.sin(an)*v*ease(k)*.5 - 10*k, 1, R, live, an, i); }
      paint(g); for (let i = 0; i < 4; i++) part(g, 'smoke', x + (i - 1.5)*7, y - 6 - k*18, 2 + k*3, R.concat([ELEM[FOE_EL[f.el] || 'earth'].smoke]), .5*live, 0); break; }
    case 'hands': { for (let i = 0; i < 6; i++){ const an = i/6*TAU + (f.seed || 0), bx = x + Math.cos(an)*14, by = y + Math.sin(an)*7, h = 14*bell(k*1.2); paint(g);
        px(g, bx - 1, by - h, 3, h, '226,218,196', live); for (const dx of [-2, 0, 2]) px(g, bx + dx, by - h - 3, 1, 3, '240,234,216', live); px(g, bx - 1, by - h, 3, 1, '150,140,120', live); }
      add(g); glow(g, x, y - 6, 20*live, R[2], .3*live); break; }
    case 'sweep': case 'lash': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)), q2 = ease(clamp(k*2.5)); add(g);
      for (const [w, c, a] of [[8, R[3], .3], [4, R[2], .6], [1.5, R[0], 1]]){ g.strokeStyle = rgba(c, a*live); g.lineWidth = w; g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo((x + x1)/2 + (f.move === 'ltlash' ? Math.sin(now*20)*6 : 0), (y + y1)/2 - 26, x + (x1 - x)*q2, y - 12 + (y1 - y)*q2); g.stroke(); }
      for (let i = 0; i < 8; i++) part(g, 'spark', x + (x1 - x)*q2 + (q() - .5)*10, y - 12 + (y1 - y)*q2 + (q() - .5)*6, 1, R, live, q()*TAU); break; }
    case 'charge': { const [x1, y1] = S((f.x || 0) + (f.dx || 1)*(f.len || 3), (f.y || 0) + (f.dy || 0)*(f.len || 3)); paint(g);
      for (let i = 0; i < 10; i++){ const t = i/9; part(g, 'smoke', x + (x1 - x)*t, y - 2 - k*8 - (i % 2)*3, 2 + k*3, ELEM.earth.ramp.concat(['150,130,110']), .6*live*(1 - t*.3), 0); }
      add(g); for (let i = 0; i < 3; i++) line(g, x, y - 8 - i*4, x + (x1 - x)*ease(k), y - 8 - i*4 + (y1 - y)*ease(k), R[1], .5*live, 1); break; }
    case 'brand': { add(g); for (let i = 0; i < 8; i++){ const bx = x - 10 + i*3, h = 10 + 8*Math.sin(now*12 + i*1.7); g.fillStyle = rgba(ELEM.fire.ramp[2], .7*live); g.beginPath(); g.moveTo(bx - 2, y); g.lineTo(bx, y - h*bell(k)); g.lineTo(bx + 2, y); g.fill(); } glow(g, x, y - 8, 20, ELEM.fire.ramp[1], .45*live); break; }
    case 'quake': case 'crater': { add(g); const rr = (f.r || 2.4)*22.6*ease(k); ell(g, x, y, rr, rr*.5, DANGER.rim, live, 2); ell(g, x, y, rr*.7, rr*.35, DANGER.hot, .7*live, 1);
      paint(g); for (let i = 0; i < 14; i++){ const an = -Math.PI/2 + (q() - .5)*2.8, v = 16 + q()*30; part(g, 'chunk', x + Math.cos(an)*v*k, y - 6 + Math.sin(an)*v*k + 60*k*k, q() > .6 ? 2 : 1, ELEM.earth.ramp, live, 0); }
      for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', x + Math.cos(an)*(10 + rr*.5), y + Math.sin(an)*(5 + rr*.22) - 6 - k*10, 2 + k*3, ELEM.earth.ramp.concat(['130,116,100']), .5*live, 0); }
      if (f.move === 'crater'){ paint(g); ell(g, x, y, 14, 6, '24,16,12', .5*live, 1, true); add(g); ell(g, x, y, 14, 6, DANGER.hot, .6*live, 1); } break; }
    case 'rocks': { paint(g); for (let i = 0; i < 10; i++){ const an = q()*TAU, v = q()*20; part(g, 'chunk', x + Math.cos(an)*v, y + Math.sin(an)*v*.5 - 4 + 20*k*k, 2, ELEM.earth.ramp, live, 0); } part(g, 'smoke', x, y - 10 - k*16, 4 + k*6, ELEM.earth.ramp.concat(['160,150,140']), .6*live, 0); break; }
    case 'deathbolt': { const a = run.foes.find(u => u.id === f.from), b = run.heroes.find(u => u.id === f.id); if (!a || !b) break; const [x0, y0] = S(...P(a)), [x2, y2] = S(...P(b)), q2 = ease(clamp(k*3));
      add(g); for (const [w, c, al] of [[6, R[3], .3], [3, R[2], .6], [1.2, R[0], 1]]){ g.strokeStyle = rgba(c, al*live); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0 - 22); for (let i = 1; i <= 8; i++){ const t = i/8*q2; g.lineTo(x0 + (x2 - x0)*t + Math.sin(t*14 + now*20)*3, y0 - 22 + (y2 - 14 - y0 + 22)*t); } g.stroke(); }
      if (q2 >= 1){ glow(g, x2, y2 - 14, 18*live, R[1], .5*live); for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; g.strokeStyle = rgba(DANGER.hot, live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x2 - 3, y2 - 40 + ph*10); g.lineTo(x2, y2 - 36 + ph*10); g.lineTo(x2 + 3, y2 - 40 + ph*10); g.stroke(); } } break; }
    case 'bones': { paint(g); for (let i = -12; i <= 12; i += 4){ const h = (30 - Math.abs(i)*.7)*ease(clamp(k*3)); px(g, x + i, y - h, 2, h, '239,230,204', live); }
      for (let i = 0; i < 8; i++){ const an = q()*TAU, v = 6 + q()*16; part(g, 'chunk', x + Math.cos(an)*v*k, y - 4 + Math.sin(an)*v*k*.5 + 20*k*k, 1, ['250,246,232', '226,218,196', '180,170,150', '120,110,96', '70,64,56'], live, 0); } break; }
    case 'rot': { paint(g); for (let i = 0; i < 10; i++){ const t = (k*1.2 + i/10) % 1, an = i*2.4; part(g, 'smoke', x + Math.cos(an)*(14 - t*12), y - 40 + t*30, 2, ELEM.poison.ramp.concat(['40,60,30']), .6*live*(1 - t*.3), 0); }      // a miasma sinking INTO them (harm sinks)
      add(g); for (let i = 0; i < 2; i++){ const ph = (now*1.4 + i/2) % 1; g.strokeStyle = rgba(ELEM.poison.ramp[1], live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, y - 44 + ph*10); g.lineTo(x, y - 40 + ph*10); g.lineTo(x + 3, y - 44 + ph*10); g.stroke(); } break; }
    case 'shell': case 'ward': case 'bulwark': { const u = unit(f.id), sc = u ? (u.bspec ? u.big : u.kind === 'boss' ? 2 : 1) : 1, rx = 13*sc, ry = 18*sc, cy = y - 14*sc, q2 = ease(clamp(k*2.5)), T = THEIRS.ramp;
      add(g); ell(g, x, cy, rx*q2, ry*q2, T[1], .9*live, 1.5); ell(g, x, cy, rx*q2*.8, ry*q2*.8, THEIRS.sick, .4*live, 1);
      if (f.move === 'mode') for (let i = 0; i < 12; i++){ const an = i/12*TAU; paint(g); g.fillStyle = rgba(R[2], live); g.beginPath(); g.moveTo(x + Math.cos(an)*rx, y + Math.sin(an)*rx*.45); g.lineTo(x + Math.cos(an)*(rx + 7*q2), y + Math.sin(an)*(rx + 7*q2)*.45 - 4); g.lineTo(x + Math.cos(an + .15)*rx, y + Math.sin(an + .15)*rx*.45); g.fill(); }
      if (f.move === 'shell'){ paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU, d = rx*(1.6 - .6*q2); px(g, x + Math.cos(an)*d - 2, cy + Math.sin(an)*d*1.3 - 3, 4, 6, '232,224,204', live); } }
      foeSign(g, x, cy - ry - 8, live, now); break; }
    case 'shatter': { const u = unit(f.id), sc = u ? (u.bspec ? u.big : u.kind === 'boss' ? 2 : 1) : 1; for (let i = 0; i < 14; i++){ const an = q()*TAU, v = (10 + q()*24)*sc; part(g, 'shard', x + Math.cos(an)*v*ease(k), y - 14*sc + Math.sin(an)*v*ease(k)*.7 + 24*k*k, 1, THEIRS.ramp, live, an, i); } add(g); glow(g, x, y - 14*sc, 16*sc*live, THEIRS.ramp[1], .4*live); break; }
    case 'summon': { const rr = 18*ease(clamp(k*2)), T = THEIRS.ramp; paint(g); ell(g, x, y, rr, rr*.45, '24,8,16', .7*live, 1, true); add(g); ell(g, x, y, rr, rr*.45, T[1], live, 1.5);
      for (let i = 0; i < 6; i++){ const an = i/6*TAU + now; part(g, 'rune', x + Math.cos(an)*rr*.8, y + Math.sin(an)*rr*.36, 1, T, live, 0, i); }
      for (let i = 0; i < 8; i++){ const ph = (k*1.5 + i/8) % 1; part(g, 'wisp', x + Math.cos(i*2.1)*rr*.5, y - ph*24, 1, T.concat(['40,10,24']), live*(1 - ph), 0); } foeSign(g, x, y - 34, live*bell(k), now); break; }
    case 'blink': { paint(g); for (let i = 0; i < 8; i++){ const an = i/8*TAU; part(g, 'smoke', x + Math.cos(an)*(3 + k*12), y - 10 + Math.sin(an)*(3 + k*8) - k*6, 2 + k*2, ELEM.shadow.ramp.concat(['24,16,40']), .65*live, 0); } add(g); glow(g, x, y - 12, 12, ELEM.shadow.ramp[1], .3*live); break; }
    case 'mend': { const T = THEIRS.ramp, u = unit(f.id); if (!u) break; add(g); ell(g, x, y, 9 + 4*ease(k), (9 + 4*ease(k))*.45, T[1], .8*live, 1);
      for (let i = 0; i < 3; i++){ const ph = (k*1.3 + i/3) % 1; g.strokeStyle = rgba(i === 1 ? THEIRS.sick : T[1], live*(1 - ph)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3, y - 2 - ph*26 + 2); g.lineTo(x, y - 2 - ph*26); g.lineTo(x + 3, y - 2 - ph*26 + 2); g.stroke(); }
      for (let i = 0; i < 7; i++){ const ph = (k*1.1 + q()) % 1; part(g, 'mote', x + (q() - .5)*14, y - 4 - ph*30, 1, T, live*(1 - ph), 0); } foeSign(g, x, y - 44, live*bell(k*1.3), now, true); break; }
  }
  g.restore(); }
/* theirs: a barbed badge (a crimson plus for a mend, else a crimson diamond), never the Company's gold */
function foeSign(g, x, y, a, now, plus){ if (a <= .02) return; const X = r0(x), Y = r0(y), c = THEIRS.badge; paint(g); g.fillStyle = rgba('30,10,18', .55*a); g.beginPath(); g.arc(X + .5, Y + .5, 5, 0, TAU); g.fill(); add(g);
  if (plus){ px(g, X - 1, Y - 3, 3, 7, c, a); px(g, X - 3, Y - 1, 7, 3, c, a); } else { g.fillStyle = rgba(c, a); g.beginPath(); g.moveTo(X + .5, Y - 4); g.lineTo(X + 4.5, Y + .5); g.lineTo(X + .5, Y + 4.5); g.lineTo(X - 3.5, Y + .5); g.fill(); }
  for (const [dx, dy] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) px(g, X + dx, Y + dy, 1, 1, THEIRS.ramp[2], a); glow(g, X, Y, 9, c, .3*a); }
/* a foe winding up a move (a cast bar is up): motes of its element and red sparks drawn in to it (danger coming) */
export function drawFoeWind(g, run, S, now, pos){ const P = pos || (e => [e.x, e.y]);
  for (const f of run.foes){ if (!f.alive || !f.cast || !(f.cast.dur > 0)) continue; const p = 1 - f.cast.t/f.cast.dur, [x, y] = S(...P(f)), R = rampOf(elOf(f)), sc = f.bspec ? f.big : f.kind === 'boss' ? 2 : 1;
    g.save(); for (let i = 0; i < 10; i++){ const an = i/10*TAU + now*3, rr = (26*(1 - p) + 5)*sc; part(g, i % 3 ? 'mote' : 'spark', x + Math.cos(an)*rr, y - 16*sc + Math.sin(an)*rr*.5, 1, i % 3 ? R : ['255,220,180', DANGER.hot, DANGER.rim, '160,40,20'], .4 + .6*p, an + Math.PI, i); } glow(g, x, y - 16*sc, (8 + 10*p)*sc, R[1], .3*p); g.restore(); } }
/* what a foe's move leaves on a hero while it lasts: grave rot (a green-black miasma sinking in, chevrons down) */
export function foeOnHero(g, run, h, x, y, now){
  if (h.rot){ g.save(); for (let i = 0; i < 4; i++){ const ph = (now*.8 + i/4) % 1; part(g, 'smoke', x - 6 + i*4, y - 30 + ph*20, 1, ELEM.poison.ramp.concat(['44,64,34']), .5*(1 - ph), 0); px(g, x - 5 + i*4, y - 12 + ph*10, 1, 2, ELEM.poison.ramp[1], 1 - ph); } g.restore(); }
}
/* a foe's ward on its body (a boss's or a shielded monster's): a crimson hex shell, never the heroes' blue */
export function foeShield(g, x, y, rx, ry, now){ const T = THEIRS.ramp; g.save(); add(g); g.fillStyle = rgba(T[2], .1); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); ell(g, x, y, rx, ry, T[1], .7, 1);
  for (let i = 0; i < 6; i++){ const an = i/6*TAU + now*.5, hx = x + Math.cos(an)*rx*.7, hy = y + Math.sin(an)*ry*.7; g.strokeStyle = rgba(THEIRS.sick, .55); g.lineWidth = 1; g.beginPath(); for (let s = 0; s <= 6; s++){ const b = s/6*TAU; s ? g.lineTo(hx + Math.cos(b)*2, hy + Math.sin(b)*2) : g.moveTo(hx + 2, hy); } g.stroke(); }
  g.restore(); }
