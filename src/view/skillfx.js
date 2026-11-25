/* Skill animations (round 2, 28 Oct; redone for the user's feedback, 30 Oct, point 12; iq-m5-098 the whole set reworked:
   the user, 3 Nov, "so every skill is flashier and more realistically or mythically accurate. ensure no visual bugs and its
   clear when its a positive skill meant for friendlies like buffs or heals"). Every cast is now drawn by view/spells.js
   from its look in view/spellbook.js (the element, the layers, the side); this file keeps what surrounds it:
   - the ground a hero's skill will cover, marked for its first moments: a friend's in gold with chevrons rising round the
     rim, a hero's attack in steel and white with its ticks turned in (never gold, never the foes' red);
   - the callings' own moves (the leap, the landing, the backstab, stealth, the fiend, the song, the holy light), life
     steal seen in the style of its source, and what lasts (zones, forms, spirit beasts, ice tombs, falling stars, images,
     shadow, the rampart, Orra's mercy and the passives' quiet marks), each gone with the one it is on and with the fight.
   Cosmetic only: particles come from the cast's own seed, never the run's random stream. */
import { formTells, aegisDomes } from './formfx.js';      // the higher forms' tells (iq-m5-319)
import { NUMS } from './floatnums.js';
import { RARE, skillOf } from '../sim/skills.js';
import { takeFlash, takeGlow } from './fxbudget.js';      // one budget of added light a frame (iq-m5-116)
import { SUBS } from '../sim/subclasses.js';
import { SPELLS, ELEM, SIDE_COL } from './spellbook.js';
import { drawSpell, spellLife, spellIngest, spellLights, setLive, ART as SPELL_ART, sideOf, part, beast, friendAt } from './spells.js';
import { drawFoeFx, drawFoeWind, fxKey } from './foefx.js';
export { spellIngest, spellLights, setLive };
import { META } from '../gfx/atlas-meta.js';
import { spr } from '../gfx/draw.js';
/* the hero's own layers, for afterimages; handed in by view/gearart.js so this file loads without the atlas (the policing
   engine reads SKILL_ANIM in Node) */
const ART = {gearLayers: null, sprTint: null};
export function useArt(a){ Object.assign(ART, a); Object.assign(SPELL_ART, a); }
const TAU = Math.PI*2;
/* every skill's animation, for older readers: [its first layer, its element's colour, its element's light, that layer's
   options, the element] (view/spellbook.js SPELLS is the whole of it) */
export const SKILL_ANIM = {};
for (const [id, [el, layers]] of Object.entries(SPELLS)){ const R = (ELEM[el] || ELEM.steel).ramp; SKILL_ANIM[id] = [layers[0][0], R[2], R[0], layers[0][1] || {}, el]; }
const TIER = {}; for (const cls in RARE) for (const id in RARE[cls]) TIER[id] = RARE[cls][id][1];
export const animLife = sid => spellLife(sid);
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const ease = k => 1 - (1 - k)*(1 - k);
const clamp = k => Math.max(0, Math.min(1, k));
const bell = k => Math.sin(clamp(k)*Math.PI);
/* the cast's own little random stream */
function rand(seed){ let s = (seed*2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s/4294967296; }; }

/* the ground a hero's skill covers (iq-m5-063, the user's point 8; iq-m5-098 the sides told apart): for its first
   moments, a FRIEND's (a party heal, a ward, a revive, a hallowed ground) in warm gold over a soft green-gold fill, four
   chevrons climbing at the rim; a hero's ATTACK (a whirl, a blast, a splash) in steel and white over a faint grey-blue,
   short ticks round the rim turned inwards; a foe's warning is red and orange (view/foefx.js), so the three never meet. The
   area is the skill's own (sim/run.js castOne). View only. */
export const FRIEND_TELE = {fill: '200,220,140', rim: '255,214,110', core: '255,240,190', dur: .4, px: 22.6};
export const HARM_TELE = {fill: '150,170,200', rim: '226,234,246', core: '200,214,236', dur: .4, px: 22.6};
const TELE_AT = {whirl: ['h', 1.8], blast: ['t', 1.6], splash: ['t', 1.4], heal: ['h', 5], wardall: ['h', 6], hot: ['t', .8], beacon: ['t', .8], revive: ['t', .9], raise: ['t', .9], miracle: ['h', 2.4], zone: ['z', 2], tauntall: ['h', 6], timestop: ['h', 3]};
export const teleOf = sid => { const Q = skillOf(sid); if (!Q) return null; const A = TELE_AT[Q.kind]; if (!A) return null; const r = Q.kind === 'zone' ? (Q.r || 2) : (Q.r || A[1]); return {at: Q.kind === 'zone' ? (Q.holy ? 'h' : 't') : A[0], r: Math.min(r, 6), side: sideOf(sid)}; };
const whoIs = (run, id) => run.heroes.find(h => h.id === id) || run.foes.find(h => h.id === id) || null;
function friendlyMark(g, f, S, k, now, run, pos){
  const A = teleOf(f.sid); if (!A || run.inFight === false) return; const cs = whoIs(run, f.id); if (!cs || cs.alive === false || cs.downed) return;
  const friend = A.side !== 'harm', D = friend ? FRIEND_TELE : HARM_TELE, t = k*f.life; if (t > D.dur*1.6) return;
  const P = pos || (e => [e.x, e.y]), [wx, wy] = A.at === 'h' ? P(cs) : [f.tx, f.ty], [cx, cy] = S(wx, wy), rx = A.r*D.px, ry = rx/2, fill = clamp(t/D.dur), out = 1 - clamp((t - D.dur)/(D.dur*.6)), pul = .8 + .2*Math.sin(now*16);
  const rim = f.side === 'theirs' ? SIDE_COL.theirs.ramp[1] : D.rim;
  g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fillStyle = rgba(D.fill, (A.r > 3 ? .07 : .12)*out); g.fill();      // (a party-wide reach kept faint: it marks, it does not cover)
  g.beginPath(); g.ellipse(cx, cy, rx*fill, ry*fill, 0, 0, TAU); g.fillStyle = rgba(D.core, .12*out); g.fill();
  g.setLineDash(friend ? [4, 3] : [2, 2]); g.lineDashOffset = -now*12; g.strokeStyle = rgba(rim, .85*out*pul); g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < (friend ? 4 : 8); i++){ const an = i/(friend ? 4 : 8)*TAU + .4, bx = cx + Math.cos(an)*rx, by = cy + Math.sin(an)*ry;
    g.strokeStyle = rgba(rim, .9*out); g.lineWidth = 1.2; g.beginPath();
    if (friend){ const ph = (now*1.5 + i/4) % 1, yy = by - 2 - ph*8; g.moveTo(bx - 3, yy + 2); g.lineTo(bx, yy); g.lineTo(bx + 3, yy + 2); }      // chevrons rising: good comes
    else { g.moveTo(bx, by); g.lineTo(bx - Math.cos(an)*5, by - Math.sin(an)*2.5); }      // ticks turned in: a blow lands here
    g.stroke(); }
}
export function drawSkillFx(g, f, S, run, now, pos){
  g.save(); friendlyMark(g, f, S, clamp(f.t/f.life), now, run, pos); g.restore();
  drawSpell(g, f, S, run, now, pos);
}

/* ------------------------------------------------------------------ the parts every cast is built from */
function glowAt(g, x, y, r, c, a){ a = takeGlow(r, a); if (!(a > 0) || !(r > 0)) return; const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
/* sparks flung from a point: q how far through, a their alpha */
function sparks(g, x, y, n, c1, c2, q, a, R, v){ if (a <= 0) return; for (let i = 0; i < n; i++){ const ang = R()*TAU, sp = (.5 + R()*.5)*(v || 16), px = x + Math.cos(ang)*sp*q, py = y + Math.sin(ang)*sp*q*.75 + q*q*8;
  g.strokeStyle = rgba(i % 3 ? c2 : c1, a*(1 - q*.6)); g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px - Math.cos(ang)*2.5, py - Math.sin(ang)*2); g.stroke(); } }
/* a shock ring on the ground */
function shock(g, x, y, r, c, a){ if (a <= 0) return; g.strokeStyle = rgba(c, a*.35); g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r, r*.48, 0, 0, TAU); g.stroke(); g.strokeStyle = rgba(c, a*.9); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, r, r*.48, 0, 0, TAU); g.stroke(); }
function rays(g, x, y, n, r, c1, c2, a){ for (let i = 0; i < n; i++){ const ang = i/n*TAU; g.strokeStyle = rgba(i % 2 ? c1 : c2, a); g.lineWidth = i % 2 ? 1 : 2; g.beginPath(); g.moveTo(x + Math.cos(ang)*r*.45, y + Math.sin(ang)*r*.3); g.lineTo(x + Math.cos(ang)*r, y + Math.sin(ang)*r*.62); g.stroke(); } }
function motesUp(g, x, y, n, c, k, a, R, spread){ for (let i = 0; i < n; i++){ const sx = (R() - .5)*spread*2, ph = (k*1.4 + R()) % 1; g.fillStyle = rgba(c, a*(1 - ph)); g.fillRect(Math.round(x + sx), Math.round(y - 4 - ph*44 - R()*6), 1, 2); } }
/* a soft flash over the whole view (kept faint) */
function flash(g, c, a){ a = takeFlash(Math.min(.07, a)); if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(c, a); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
function dust(g, x, y, q, a, c, R){ g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 6; i++){ const ang = i/6*TAU, r = 4 + q*14; g.fillStyle = rgba(c, a*.35*(1 - q)); g.beginPath(); g.arc(x + Math.cos(ang)*r, y - 3 - q*6 + Math.sin(ang)*r*.35, 2 + q*3, 0, TAU); g.fill(); } g.restore(); }
function debris(g, x, y, q, R){ g.save(); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 10; i++){ const ang = -Math.PI/2 + (R() - .5)*2.8, v = 20 + R()*24, px = x + Math.cos(ang)*v*q, py = y - 6 + Math.sin(ang)*v*q + 60*q*q;
  g.fillStyle = rgba(i % 2 ? '110,80,60' : '70,54,44', 1 - q); g.fillRect(Math.round(px), Math.round(py), 2, 2); } g.restore(); }
/* an arrow from its tail (x0, y0) to its head (x1, y1) */
function arrow(g, x0, y0, x1, y1, c, fl, a){ const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx/l, uy = dy/l;
  g.strokeStyle = rgba(c, a); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.fillStyle = rgba('255,255,255', a); g.beginPath(); g.moveTo(x1 + ux*3, y1 + uy*3); g.lineTo(x1 - uy*1.6, y1 + ux*1.6); g.lineTo(x1 + uy*1.6, y1 - ux*1.6); g.fill();
  g.strokeStyle = rgba(fl, a); g.lineWidth = 1; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(x0 + ux*2.5, y0 + uy*2.5); g.lineTo(x0 - uy*s*2, y0 + ux*s*2); g.stroke(); } }
/* a hero's silhouette in a colour (afterimages, mirror images) */
function ghost(g, h, x, y, c, a){ if (a <= 0 || !ART.gearLayers || typeof document === 'undefined') return; const {gearLayers, sprTint} = ART; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); const col = `rgb(${c})`; for (const n of gearLayers(h)) sprTint(g, n, x, y, h.facing < 0, 1, col); g.restore(); }

/* what stays a while; drawn every frame from the run's state */
/* the new callings' own moves (iq-m5-066), each an event the sim sends (sim/run.js): the berserker's leap (dust and a
   ghost of her where she left the ground, a streak along the arc) and its landing (a shockwave, the ground cracked, stones
   thrown up), and the paladin's Holy Light (a beam of gold from his hand to the one he heals). f = {type, id, x0, y0,
   x1, y1, to, t, life, seed}. View only, its own random stream. */
export const CLASS_FX = {leap: .55, land: .8, holylight: .7, backstab: .45, stealth: .7, fiend: .45, song: 1.2, leech: .85};
export function drawClassFx(g, f, S, run, now){
  const k = clamp(f.t/f.life), R = rand(f.seed || 1), live = 1 - Math.max(0, (k - .6)/.4);
  g.save(); g.lineCap = 'round';
  if (f.type === 'leech'){ leechDraw(g, f, S, run, now); g.restore(); return; }
  if (f.type === 'leap'){ const [x0, y0] = S(f.x0, f.y0), [x1, y1] = S(f.x1, f.y1);
    dust(g, x0, y0, ease(k), .9*(1 - k), '150,120,90', R);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++){ const q = i/15, qq = Math.min(q, k*1.8), x = x0 + (x1 - x0)*qq, y = y0 + (y1 - y0)*qq - Math.sin(qq*Math.PI)*22 - 14; if (q > k*1.8) break;
      g.fillStyle = rgba(i % 3 ? '232,92,60' : '255,190,110', (1 - k)*(.25 + .6*q)); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 2); } }
  else if (f.type === 'land'){ const [x, y] = S(f.x1, f.y1), r = (f.r || 1.7)*32;
    g.globalCompositeOperation = 'source-over';
    for (let a = 0; a < 7; a++){ const ang = a/7*TAU + (f.seed || 0), len = r*.55*(.7 + ((a*5) % 3)*.15)*clamp(k*4); g.strokeStyle = rgba('24,16,10', .65*live); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang)*len, y + Math.sin(ang)*len*.5); g.stroke(); }
    debris(g, x, y, ease(k), R); dust(g, x, y, ease(k), live, '150,120,90', R);
    g.globalCompositeOperation = 'lighter'; shock(g, x, y, 6 + ease(k)*r, '255,150,70', 1 - k); shock(g, x, y, 4 + ease(k)*r*.6, '232,70,50', (1 - k)*.8);
    glowAt(g, x, y - 8, 20*(1 - k) + 4, '255,140,60', .6*(1 - k)); sparks(g, x, y - 6, 12, '255,170,90', '255,240,200', ease(k), 1 - k, R, 26);
    if (k < .15) flash(g, '255,140,70', .05*(1 - k/.15)); }
  else if (f.type === 'backstab'){ const [x, y] = S(f.x1, f.y1); g.globalCompositeOperation = 'lighter';      // a cut from behind: a red slash across the foe and a glint
    stroke(g, [[x - 9, y - 26], [x - 2, y - 16], [x + 8, y - 8]], '220,40,40', '255,230,230', (1 - k)*1.1); sparks(g, x, y - 16, 8, '255,90,90', '255,255,255', ease(k), 1 - k, R, 14); }
  else if (f.type === 'stealth'){ const [x, y] = S(f.x1, f.y1); dust(g, x, y, ease(k), (1 - k)*.9, '90,90,110', R); g.globalCompositeOperation = 'lighter'; motesUp(g, x, y, 10, '170,160,220', k, 1 - k, R, 9); }
  else if (f.type === 'fiend'){ const a = run.heroes.find(h => h.id === f.id); if (a){ const [x0, y0] = S(a.x, a.y), [x1, y1] = S(f.x1, f.y1), q = bell(k), px = x0 + 12 + (x1 - x0 - 12)*q, py = y0 - 8 + (y1 - y0 + 8)*q - Math.sin(q*Math.PI)*10;
    g.globalCompositeOperation = 'lighter'; glowAt(g, px, py - 6, 9, '140,240,100', .6*(1 - k*.5)); g.globalCompositeOperation = 'source-over'; imp(g, px, py, x1 > x0 ? 1 : -1, now);
    if (k > .4 && k < .7){ g.globalCompositeOperation = 'lighter'; sparks(g, x1, y1 - 12, 6, '160,255,120', '255,255,255', (k - .4)/.3, 1, R, 10); } } }
  else if (f.type === 'song'){ const a = run.heroes.find(h => h.id === f.id); if (a){ const [x, y] = S(a.x, a.y), C = {dmg: '255,140,90', armour: '170,200,255', aspd: '255,224,128'}[f.k2] || '240,122,176';
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++){ const q = clamp(k*1.3 - i*.2); if (q <= 0 || q >= 1) continue; g.strokeStyle = rgba(C, (1 - q)*.6); g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.ellipse(x, y, 10 + ease(q)*90, (10 + ease(q)*90)*.5, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
      for (let i = 0; i < 7; i++){ const ph = (k*1.1 + i/7) % 1, px = x + Math.cos(i*2.4)*(8 + ph*26), py = y - 20 - ph*30; g.fillStyle = rgba(i % 2 ? C : '255,240,200', (1 - ph)); g.fillRect(Math.round(px), Math.round(py), 2, 2); g.fillRect(Math.round(px) + 1, Math.round(py) - 4, 1, 4); } } }
  else if (f.type === 'holylight'){ const a = run.heroes.find(h => h.id === f.id), b = run.heroes.find(h => h.id === f.to); if (a && b){ const [x0, y0] = S(a.x, a.y), [x1, y1] = S(b.x, b.y);
    g.globalCompositeOperation = 'lighter'; stroke(g, arcPts(x0 + 4, y0 - 20, (x0 + x1)/2, Math.min(y0, y1) - 34, x1, y1 - 16, clamp(k*3.2)), '255,226,140', '255,252,230', live*.8*bell(k*1.2));      /* one smooth curve of light, reaching from his hand to the friend (iq-m5-334v; the user: a heal drawn as a line bent at an angle) */
    glowAt(g, x1, y1 - 14, 14, '255,236,170', .5*live); motesUp(g, x1, y1, 8, '255,240,190', k, live, R, 7); glowAt(g, x0 + 4, y0 - 20, 7, '255,236,170', .45*live); friendAt(g, x1, y1, clamp((k - .2)/.6), live*clamp(k*4), 'plus', a.team != null && a.team !== 0, now, '170,240,150'); } }      // the friend's sign on the one he heals (iq-m5-098)
  g.restore();
}
/* life steal, seen (iq-m5-066b; the user, 1 Nov: "heroes could have similar type of skills but different visually").
   Every time the sim draws life back from a blow it sends {type: 'leech', from, to, x, y, n, style} (sim/run.js
   LEECH_SOURCES); each style is drawn its own way and its heal number shows in its colour:
   - blood (the berserker, her rage, Blood Thirst, Blood Frenzy, Red Thirst, Blood Feast): a red mist torn from the foe and
     drawn into her, and her outline flushing red in two beats like a heart;
   - drain (the warlock: his bolts, Drain Life, Siphon Soul): green-black tendrils that reach from his hand, take hold of
     the foe and pull its life back into the hand;
   - rogue (a blow from behind or a critical one; the Assassin's Execute): dark crimson sparks off the blade, a few drops
     flicking back to her;
   - smite (the paladin): golden motes that fly from the foe he struck to the ally they heal;
   - gear (life steal on gear, anyone): a faint small red wisp;
   - lantern (the cleric's Lantern of the Lost): pale lantern-light motes that drift up off the foe and down to the hero.
   A berserker under Blood Thirst, Blood Frenzy or Red Thirst wears a red haze while it lasts (drawLasting). View only:
   particles from the event's own seed, never the run's random stream. */
export const LEECH_LOOK = {
  blood:   {num: '#ff6a5a', life: .85, what: 'a red mist drawn into the berserker; her outline flushes red like a heartbeat'},
  drain:   {num: '#9cf07a', life: .8, what: 'green-black tendrils pulled from the foe into the warlock\'s hand'},
  rogue:   {num: '#e8506e', life: .5, what: 'dark crimson sparks off the blade'},
  smite:   {num: '#ffe08a', life: .85, what: 'golden motes from the smitten foe to the ally they heal'},
  gear:    {num: '#f0a8a0', life: .55, what: 'a faint small red wisp'},
  lantern: {num: '#fff4d0', life: .95, what: 'pale lantern-light motes'}};
export const LEECH_BUFFS = ['b_thirst', 'b_bloodfr', 's_drink'];      // the berserker's bloodlust (a red haze while it runs)
/* an event into the world's effects and floating numbers (view/world.js ingest): a few in flight at once per hero and
   style, and numbers landing together summed into one */
export function leechIngest(e, fx, nums, run){
  const L = LEECH_LOOK[e.style] || LEECH_LOOK.gear, n = e.n*(run.ns || 1);
  if (fx.filter(f => f.type === 'leech' && f.to === e.to && f.style === e.style).length < (e.style === 'blood' ? 1 : 2))      // (her heartbeat once at a time: stacked, the light washes out)
    fx.push({k: 'classfx', type: 'leech', style: e.style, from: e.from, to: e.to, x1: e.x, y1: e.y, n: e.n, t: 0, life: L.life, seed: 1 + Math.floor(Math.random()*999)});
  const q = nums.find(m => m.leech === e.style && m.id === e.to && m.t - (m.lastT || 0) < NUMS.merge && m.t < NUMS.span);      // (gathered while it rises, as every number, view/floatnums.js, iq-m5-287)
  if (q){ q.sum += n; q.n = '+' + Math.max(1, Math.round(q.sum)); q.lastT = q.t; q.life = Math.max(q.life, q.t + 1); return; }
  if (nums.length > 14) return;
  nums.push({id: e.to, x: 0, y: 0, t: 0, lastT: 0, sum: n, n: '+' + Math.max(1, Math.round(n)), heal: true, col: L.num, leech: e.style, tier: 'small', dx: (Math.random() - .5)*12 + 8, dy: 6, follow: true, life: 1});
}
const beat = k => Math.max(bell((k - .45)/.22), .65*bell((k - .7)/.2));      // lub-dub
function leechDraw(g, f, S, run, now){
  const k = clamp(f.t/f.life), R = rand(f.seed || 1), to = run.heroes.find(h => h.id === f.to); if (!to) return;
  const fo = run.foes.find(q => q.id === f.from) || run.heroes.find(q => q.id === f.from), [ax, ay0] = fo ? S(fo.x, fo.y) : S(f.x1, f.y1), [bx, by0] = S(to.x, to.y), ay = ay0 - 14, by = by0 - 16;
  const fc = to.facing || 1, big = Math.min(1.6, .7 + Math.sqrt(Math.max(1, f.n || 1))/14);
  if (f.style === 'blood'){
    g.globalCompositeOperation = 'source-over';      // the mist: dark red blobs torn off the foe, a few at a time, drawn along a curve into her
    for (let i = 0; i < Math.round(12*big); i++){ const d0 = R()*.35, q = clamp((k - d0)/.55); const sw = (R() - .5)*26, up = 10 + R()*10, r0 = R(); if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*up, r = 1.5 + (1 - q)*3*r0;
      g.fillStyle = rgba(i % 3 ? '150,16,24' : '96,8,14', .55*(1 - q*.6)); g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < Math.round(10*big); i++){ const d0 = R()*.35, q = clamp((k - d0)/.55); const sw = (R() - .5)*22, up = 8 + R()*12; if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*up;
      glowAt(g, px, py, 4, '230,40,40', .16*(1 - q*.5)); g.fillStyle = rgba('255,110,100', .7*(1 - q)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    if (k < .3) glowAt(g, ax, ay, 10, '200,30,30', .4*(1 - k/.3));      // torn from the wound
    const b = beat(k); if (b > 0){ ghost(g, to, bx, by0, '255,40,36', .32*b); glowAt(g, bx, by, 12 + 6*b, '220,30,30', .16*b); g.strokeStyle = rgba('255,70,60', .5*b); g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by, 8 + 10*b, (8 + 10*b)*.7, 0, 0, TAU); g.stroke(); } }
  else if (f.style === 'drain'){
    const hx = bx + 7*fc, hy = by + 2, reach = clamp(k/.35), back = clamp((k - .35)/.55);      // from his hand: out to the foe, then the life pulled home
    for (let w = 0; w < 3; w++){ const ph = R()*TAU, amp = 4 + R()*4, pts = [], n = 12;
      const len = back > 0 ? 1 - back : reach;      // out from his hand as it reaches, then shortening from the foe's end as it is reeled in
      for (let i = 0; i <= n; i++){ const u = i/n*len, px = hx + (ax - hx)*u, py = hy + (ay - hy)*u - Math.sin(u*Math.PI)*8, wv = Math.sin(u*9 - now*12 + ph)*amp*Math.sin(u*Math.PI);
        pts.push([px + wv*.6, py + wv]); }
      if (pts.length < 2) continue;
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba('14,20,12', .7*(1 - back*.6)); g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba('110,230,80', .75*(1 - back*.5)); g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    g.globalCompositeOperation = 'lighter';
    if (reach >= 1 && back < .5) glowAt(g, ax, ay, 9, '90,200,60', .45*(1 - back*2));
    for (let i = 0; i < 6; i++){ const q = clamp(back*1.2 - i*.08); if (q <= 0 || q >= 1) continue; const px = ax + (hx - ax)*q, py = ay + (hy - ay)*q - Math.sin(q*Math.PI)*8;
      g.fillStyle = rgba(i % 2 ? '170,255,130' : '60,140,40', .9*(1 - q*.4)); g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); }
    glowAt(g, hx, hy, 6 + 8*back, '120,240,90', .2 + .5*bell(back)); }
  else if (f.style === 'rogue'){
    const sx = bx + 9*fc, sy = by + 3; g.globalCompositeOperation = 'lighter';      // the blade's edge: a crimson glint and sparks thrown off it
    if (k < .4){ g.strokeStyle = rgba('255,120,140', .9*(1 - k/.4)); g.lineWidth = 1; g.beginPath(); g.moveTo(sx - 4*fc, sy + 4); g.lineTo(sx + 5*fc, sy - 6); g.stroke(); }
    for (let i = 0; i < 12; i++){ const ang = -Math.PI/2 + (R() - .5)*2.6 + (fc > 0 ? .5 : -.5), v = 10 + R()*16, q = ease(k), px = sx + Math.cos(ang)*v*q, py = sy + Math.sin(ang)*v*q + 14*k*k;
      g.fillStyle = rgba(i % 3 ? '170,18,48' : '255,90,110', 1 - k); g.fillRect(Math.round(px), Math.round(py), i % 4 ? 1 : 2, 1); }
    for (let i = 0; i < 3; i++){ const q = clamp((k - .15 - i*.08)/.5); if (q <= 0 || q >= 1) continue; const px = sx + (bx - sx)*q, py = sy + (by - sy)*q - Math.sin(q*Math.PI)*6;
      g.fillStyle = rgba('200,30,60', .9*(1 - q)); g.fillRect(Math.round(px), Math.round(py), 1, 2); }
    glowAt(g, sx, sy, 7, '190,20,50', .5*(1 - k)); }
  else if (f.style === 'smite'){
    g.globalCompositeOperation = 'lighter';      // a gold flare where he struck, then motes in a bright stream to whoever they heal
    if (k < .3){ glowAt(g, ax, ay, 12, '255,214,110', .55*(1 - k/.3)); rays(g, ax, ay, 6, 12, '255,226,140', '255,250,220', .5*(1 - k/.3)); }
    for (let i = 0; i < Math.round(9*big); i++){ const d0 = i*.04 + R()*.06, q = clamp((k - d0)/.5), lift = 16 + R()*10; if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(q*TAU + i)*2, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*lift;
      glowAt(g, px, py, 4, '255,214,110', .45*(1 - q*.3)); g.fillStyle = rgba(i % 2 ? '255,248,210' : '255,214,110', 1 - q*.2); g.fillRect(Math.round(px), Math.round(py), i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    const land = bell((k - .45)/.55); if (land > 0){ glowAt(g, bx, by, 10 + 6*land, '255,236,170', .45*land); motesUp(g, bx, by0, 5, '255,240,190', k, land, R, 7); } }
  else if (f.style === 'lantern'){
    g.globalCompositeOperation = 'lighter';      // soft, slow motes of pale lamplight that rise off the foe and settle on the hero
    for (let i = 0; i < 6; i++){ const d0 = i*.06, q = clamp((k - d0)/.7); if (q <= 0 || q >= 1) continue; const qq = ease(q),
      px = ax + (bx - ax)*qq + Math.sin(now*3 + i*1.7)*3, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*(22 + i*2) + Math.sin(now*4 + i)*1.5;
      glowAt(g, px, py, 6, '255,236,180', .3*(1 - q*.4)); g.fillStyle = rgba('255,250,232', .9*(1 - q*.3)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    const land = bell((k - .5)/.5); if (land > 0){ g.strokeStyle = rgba('255,240,200', .45*land); g.lineWidth = 1; g.beginPath(); g.ellipse(bx, by0, 9, 4, 0, 0, TAU); g.stroke(); glowAt(g, bx, by - 4, 12, '255,236,180', .3*land); } }
  else {      // gear: a thin, faint wisp of red
    g.globalCompositeOperation = 'lighter'; const sw = (R() - .5)*16;
    for (let i = 0; i < 4; i++){ const q = clamp((k - i*.07)/.75); if (q <= 0 || q >= 1) continue; const qq = ease(q), px = ax + (bx - ax)*qq + Math.sin(qq*Math.PI)*sw, py = ay + (by - ay)*qq - Math.sin(qq*Math.PI)*10;
      g.fillStyle = rgba('255,110,110', .5*(1 - q)*(1 - i*.2)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
    const land = bell((k - .6)/.4); if (land > 0) glowAt(g, bx, by, 6, '240,90,90', .25*land); }
}
/* a berserker in bloodlust (Blood Thirst, Blood Frenzy, Red Thirst): a red haze about her, throbbing, mist curling off it */
function bloodlust(g, h, x, y, now){
  const p = .5 + .5*Math.max(0, Math.sin(now*7 + h.id)), y0 = y - 15;
  glowAt(g, x, y0, 18 + 4*p, '190,20,24', .12 + .08*p);
  for (let i = 0; i < 7; i++){ const ph = (now*.7 + i/7) % 1, a = i*.9 + now*.8, r = 9 + ph*8, px = x + Math.cos(a)*r, py = y0 + Math.sin(a)*r*.6 - ph*10;
    glowAt(g, px, py, 3, '200,30,30', .2*(1 - ph)); g.fillStyle = rgba('255,90,80', .6*(1 - ph)); g.fillRect(Math.round(px), Math.round(py), 1, 1); }
}
/* the ranger's companions as real animals (iq-m5-296, the user, 16 Nov: "for summon skills like the hawk and hound for
   ranger, shouldn't there be the actual animal appearing and fighting"): the hound at her heel and the hawk wheeling over
   her, each running or stooping at the foe the sim's bite lands on (h.spirits: tid, bt, n), then back; drawn solid, lit
   as the rest, with a shadow on the ground. Spirit summons (a red wolf, the twins, imps, demons) stay as they were */
const REAL_PACK = {hawkhound: ['hawk', 'hound'], falcon: ['hawk'], alpha: ['wolf'], wildhunt: ['wolf', 'wolf', 'hawk']};
const BITE = .7, HAWK_C = ['#e6cfa0', '#a5764a', '#6a4630', '#2e1e16'];
/* the companions move as animals (iq-m5-306b, the user: "should behave like real unit and not just pound back and forth
   like a yoyo. however since they are small they do not take up a cell and can stack and move through people"): each
   keeps a position and a velocity in the world and steers (accelerates and turns within a top speed) towards a goal;
   they are not bodies, so they pass through people and may share a spot. The hound runs to its master's target and stays
   at it, circling and snapping between bites, lunging in on its own bite, and trots back to heel when there is none; the
   hawk wheels over its master, or over the target in a fight, stoops on its bite and climbs away in an arc. View only */
const PACK_MOVE = {hound: {top: 5.2, acc: 26, orbit: .75, heel: .9}, wolf: {top: 5.6, acc: 28, orbit: .8, heel: 1}, hawk: {top: 6.5, acc: 18, orbit: 1.4, heel: 1.6, alt: 30, dive: 6}};
const PACK_ST = new WeakMap();
function realPack(g, run, S, h, x, y, kinds, now){
  const op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over';
  const P = h.spirits || {}, bt = P.bt != null ? run.t - P.bt : 9, who = ((P.n || 1) - 1) % kinds.length, f = run.foes.find(q => q.id === P.tid && q.alive && !q.downed);
  let ST = PACK_ST.get(h); if (!ST){ ST = {t: now, a: kinds.map((k, i) => ({x: h.x - .6 - i*.4, y: h.y + .4, vx: 0, vy: 0, alt: k === 'hawk' ? PACK_MOVE.hawk.alt : 0, dir: 1, ph: i*2.1 + (h.id || 0)}))}; PACK_ST.set(h, ST); }
  const dt = Math.min(.1, Math.max(0, now - ST.t)); ST.t = now;
  kinds.forEach((k, i) => { const M = PACK_MOVE[k] || PACK_MOVE.hound, A = ST.a[i] || (ST.a[i] = {x: h.x, y: h.y, vx: 0, vy: 0, alt: 0, dir: 1, ph: i}), mine = i === who && f && bt >= 0 && bt < BITE, q = mine ? bt/BITE : 0;
    // the goal: round the target in a fight, at heel (or wheeling over the master) out of one
    const cx = f ? f.x : h.x, cy = f ? f.y : h.y; A.ph += dt*(k === 'hawk' ? 1.3 : f ? 1.1 : .5);
    let r = f ? M.orbit : M.heel; if (mine) r = k === 'hawk' ? M.orbit*(1 - Math.sin(q*Math.PI)*.85) : M.orbit*(1 - Math.sin(q*Math.PI)*.75);
    let gx = cx + Math.cos(A.ph)*r, gy = cy + Math.sin(A.ph)*r*.7; if (!f && k !== 'hawk'){ const fc = h.facing || 1; gx = h.x - fc*(.6 + i*.35); gy = h.y + .25 + i*.15; }
    // steer: accelerate towards the goal, slowing as it nears, never past the top speed
    const dx = gx - A.x, dy = gy - A.y, d = Math.hypot(dx, dy), want = Math.min(M.top, d*4), wx = d > 1e-4 ? dx/d*want : 0, wy = d > 1e-4 ? dy/d*want : 0;
    let ax = (wx - A.vx), ay = (wy - A.vy); const al = Math.hypot(ax, ay), amax = M.acc*dt; if (al > amax){ ax *= amax/al; ay *= amax/al; }
    A.vx += ax; A.vy += ay; A.x += A.vx*dt; A.y += A.vy*dt; if (Math.abs(A.vx) > .3) A.dir = A.vx > 0 ? 1 : -1;
    if (Math.hypot(A.x - h.x, A.y - h.y) > 9){ A.x = h.x - .6; A.y = h.y + .4; A.vx = A.vy = 0; }      // (the master went down a stair or through a door: with them again)
    if (k === 'hawk'){ const goal = mine ? M.alt - (M.alt - M.dive)*Math.sin(q*Math.PI) : M.alt; A.alt += (goal - A.alt)*Math.min(1, dt*6); }
    const biting = mine && q >= .35 && q <= .65, [px, py0] = S(A.x, A.y), moving = Math.hypot(A.vx, A.vy) > .4, py = py0 - (k === 'hawk' ? A.alt : 0);
    if (biting && f){ const [fx] = S(f.x, f.y); A.dir = fx >= px ? 1 : -1; }
    g.fillStyle = 'rgba(16,12,20,.3)'; g.beginPath(); g.ellipse(Math.round(px), Math.round(py0 + (k === 'hawk' ? 2 : 0)), k === 'hawk' ? 4 : 7, k === 'hawk' ? 1.5 : 2.5, 0, 0, TAU); g.fill();
    if (k === 'hound') spr(g, 'a_dog', Math.round(px), Math.round(py + (moving ? -Math.abs(Math.sin(now*12 + i))*1.5 : 0)), A.dir < 0);
    else if (k === 'wolf') spr(g, 'mq_beast_wolf', Math.round(px), Math.round(py + (moving ? -Math.abs(Math.sin(now*11 + i)) : 0)), A.dir < 0, .6);
    else hawk(g, Math.round(px), Math.round(py), A.dir, now + i, biting || (mine && q > .2 && q < .5)); });
  g.globalCompositeOperation = op; }
/* a hawk, solid, wings beating (spread on the stoop) */
function hawk(g, x, y, d, now, stoop){ const C = HAWK_C, up = stoop ? 0 : (Math.sin(now*12) > 0 ? -2 : 1), R = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(x + (d > 0 ? dx : -dx - w), y + dy, w, h); };
  R(-7, -1 + up, 5, 1, C[2]); R(-6, -2 + up, 3, 1, C[1]); R(2, -1 + up, 5, 1, C[2]); R(3, -2 + up, 3, 1, C[1]);      // the wings
  R(-2, -2, 5, 3, C[1]); R(-2, -1, 5, 1, C[0]); R(3, -3, 2, 2, C[1]); R(5, -2, 1, 1, '#e8b030'); R(4, -3, 1, 1, '#1a1210'); R(-4, -1, 2, 1, C[2]); R(-1, 1, 1, 1, C[3]); R(1, 1, 1, 1, C[3]); }
export function drawLasting(g, run, S, now){
  drawLtWind(g, run, S, now);      // a lieutenant's own move winding up (iq-m5-056)
  g.save(); g.globalCompositeOperation = 'lighter';
  // the new callings' standing marks (iq-m5-066): a paladin's aura in a fight (a soft gold ring round him, as far as it
  // reaches), a berserker's rage (embers rising off her and a red glow, both growing with it), a berserker in the air
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const [x, y] = S(h.x, h.y);
    if (h.cls === 'paladin' && run.inFight){ const r = 3.5*32*.5, p = .5 + .5*Math.sin(now*2 + h.id); g.strokeStyle = rgba('255,226,140', .22 + .1*p); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
      for (let i = 0; i < 6; i++){ const a = now*.6 + i/6*TAU; g.fillStyle = rgba('255,240,190', .35 + .25*p); g.fillRect(Math.round(x + Math.cos(a)*r), Math.round(y + Math.sin(a)*r*.5) - 1, 1, 2); } }
    if (h.rage > .5){ const q = Math.min(1, h.rage/10); glowAt(g, x, y - 16, 10 + 12*q, '214,58,40', .18 + .3*q);
      for (let i = 0; i < 2 + Math.round(q*6); i++){ const ph = (now*1.3 + i*.37 + h.id*.11) % 1; g.fillStyle = rgba(i % 2 ? '255,150,70' : '255,90,50', (1 - ph)*(.5 + .5*q)); g.fillRect(Math.round(x - 7 + ((i*5 + h.id) % 14)), Math.round(y - 10 - ph*(26 + 14*q)), 1, 2); } }
    if (h.cls === 'berserker' && (h.buffs || []).some(b => b.k === 'leech' && b.until > run.t && LEECH_BUFFS.includes(b.sid))) bloodlust(g, h, x, y, now);      // bloodlust (iq-m5-066b)
    if (h.leapZ > 0) glowAt(g, x, y - 16 - h.leapZ*22, 12, '255,140,60', .4*h.leapZ);
    if (h.cls === 'warlock' && run.inFight && !((h.fiendT || 0) > 1)){ const bx = x - 12*(h.facing || 1), by = y - 6 + Math.sin(now*3 + h.id)*2; glowAt(g, bx, by - 6, 8, '140,240,100', .3 + (h.fiendFury > run.t ? .3 : 0)); g.save(); g.globalCompositeOperation = 'source-over'; imp(g, bx, by, h.facing || 1, now); g.restore(); }
    if (h.cls === 'bard' && run.inFight && (now*2 + h.id) % 1.6 < .5){ g.fillStyle = rgba('255,224,138', .8); const ph = (now*2 + h.id) % 1.6/.5; g.fillRect(Math.round(x + 6), Math.round(y - 30 - ph*10), 2, 2); g.fillRect(Math.round(x + 7), Math.round(y - 34 - ph*10), 1, 4); }
    if (h.sub){ g.save(); subMark(g, h, x, y, now); g.restore(); }
    if (h.formId){ g.save(); formTells(g, run, h, x, y, now, {glowAt, ghost, fight: !!run.inFight}); g.restore(); } }      // a higher form's tells (iq-m5-319, view/formfx.js)
  if (run.aegis && run.aegis.length) aegisDomes(g, run, S, now, glowAt);      // the Sunwarden's dome while it stands
  // the heroes' own ground (iq-m5-098): a hallowed one (Consecration, Hallowed Ground) mends friends and burns foes: a gold
  // rim, motes and chevrons rising (the friend's sign); a hostile one (Starfall, Caltrops, the Black Lotus, the Plague of Ash,
  // Trial by Fire) in its element, what it is made of falling or lying on it, its rim in steel with ticks turned in
  const fight = run.inFight !== false;
  for (const z of fight ? run.hzones || [] : []){ const [x, y] = S(z.x, z.y), L = SPELLS[z.sid] || ['holy'], R = (ELEM[L[0]] || ELEM.holy).ramp, r = z.r*32, left = clamp(z.until - run.t), lay = (L[1] || []).map(q => (q[1] || {}).k).join(' '), holy = z.hp > 0;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(R[1], .16*left)); gr.addColorStop(1, rgba(R[2], .04*left)); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba(holy ? SIDE_COL.friend.ramp[1] : SIDE_COL.harm.rim, .6*left); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 12; i++){ const an = i/12*TAU + now*.5, bx = x + Math.cos(an)*r*.95, by = y + Math.sin(an)*r*.475;
      if (holy){ const ph = (now + i/12) % 1; g.strokeStyle = rgba(SIDE_COL.friend.ramp[1], .7*left*(1 - ph)); g.beginPath(); g.moveTo(bx - 2, by - ph*8 + 1.5); g.lineTo(bx, by - ph*8); g.lineTo(bx + 2, by - ph*8 + 1.5); g.stroke(); }
      else { g.strokeStyle = rgba(SIDE_COL.harm.tick, .6*left); g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - Math.cos(an)*4, by - Math.sin(an)*2); g.stroke(); } }
    for (let i = 0; i < 9; i++){ const a = (now*1.4 + i*.37) % 1, px = x + Math.cos(i*2.1 + now*.6)*r*.7, py = y + Math.sin(i*2.1 + now*.6)*r*.35;
      if (holy) part(g, 'mote', px, py - a*24, 1, R, (1 - a)*left, 0);
      else if (/stars/.test(lay)){ part(g, 'star', px + (1 - a)*6, py - 70 + a*70, 0, R, left*(a > .85 ? 1 : .8), 0); }
      else if (/caltrops/.test(lay)){ g.fillStyle = rgba('150,154,166', left); g.fillRect(Math.round(px) - 1, Math.round(py), 3, 1); g.fillRect(Math.round(px), Math.round(py) - 1, 1, 3); }
      else if (/lotus|plague/.test(lay)){ part(g, /lotus/.test(lay) ? 'bubble' : 'smoke', px, py - a*20, 1, R.concat([R[3]]), (1 - a)*left*.8, 0); }
      else part(g, 'ember', px, py - a*20, 1, R, (1 - a)*left, 0); } }
  for (const m of run.falls || []){ const [x, y] = S(m.x, m.y), k = Math.max(0, Math.min(1, 1 - (m.at - run.t)/1.2)); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,0,${(.15 + .35*k).toFixed(2)})`;
    g.beginPath(); g.ellipse(x, y, 4 + k*24, (4 + k*24)*.5, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; const fy = y - 140*(1 - k), fx = x + (1 - k)*50;
    for (let j = 5; j >= 1; j--){ g.fillStyle = rgba(j < 2 ? '255,240,180' : j < 4 ? '255,138,48' : '160,50,20', .7 - j*.1); g.beginPath(); g.arc(fx + j*4, fy - 6 - j*8, 5*(1 - j*.12), 0, TAU); g.fill(); }
    glowAt(g, fx, fy - 6, 16, '255,90,32', .8); g.fillStyle = 'rgba(255,190,110,1)'; g.beginPath(); g.arc(fx, fy - 6, 4.5, 0, TAU); g.fill(); }
  for (const f of run.foes){ if (!f.alive) continue; const [x, y] = S(f.x, f.y);
    if (f.tomb){ const k = Math.max(0, Math.min(1, (f.tomb.at - run.t)/4)); g.fillStyle = `rgba(168,224,255,${(.22 + .2*k).toFixed(2)})`; g.beginPath(); g.moveTo(x - 11, y + 1); g.lineTo(x - 12, y - 30); g.lineTo(x - 3, y - 38); g.lineTo(x + 10, y - 33); g.lineTo(x + 12, y + 1); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(220,240,255,.85)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(Math.round(x - 9), Math.round(y - 30), 2, 22); if ((now*2) % 3 < .2){ g.fillStyle = '#fff'; g.fillRect(Math.round(x + 6), Math.round(y - 30), 1, 3); g.fillRect(Math.round(x + 5), Math.round(y - 29), 3, 1); } }
    else if (f.stunT > run.t && run.t - (f.stunFxT || 0) > 0){ for (let i = 0; i < 3; i++){ const a = now*5 + i/3*TAU; g.fillStyle = 'rgba(255,240,170,.9)'; g.fillRect(Math.round(x + Math.cos(a)*7), Math.round(y - 40 + Math.sin(a)*2), 2, 2); } } }
  for (const h of run.heroes){ if (!h.alive || h.downed) continue; const [x, y] = S(h.x, h.y), F = fight && h.form && h.form.until > run.t ? h.form : null;
    if (F){ const A = SKILL_ANIM[F.id] || ['', '255,220,140', '255,255,255'];
      if (F.pulse === 'slam'){ glowAt(g, x, y - 22, 34, A[1], .35); const k = (now*1.0) % 1; g.strokeStyle = rgba(A[1], (1 - k)*.6); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 10 + k*50, (10 + k*50)*.5, 0, 0, TAU); g.stroke();
        for (let i = 0; i < 4; i++){ const q = (now*.8 + i/4) % 1; g.fillStyle = rgba(A[2], 1 - q); g.fillRect(Math.round(x - 12 + i*8), Math.round(y - 6 - q*40), 1, 2); } }
      else if (F.pulse === 'archon'){ glowAt(g, x, y - 30, 20, A[2], .55); g.strokeStyle = rgba(A[2], .85); g.beginPath(); g.ellipse(x, y - 48, 9, 3, 0, 0, TAU); g.stroke();
        for (let i = 0; i < 6; i++){ const a = now*2 + i/6*TAU; g.fillStyle = rgba(A[1], .9); g.fillRect(Math.round(x + Math.cos(a)*14), Math.round(y - 22 + Math.sin(a)*5), 2, 2); } }
      else if (F.pulse === 'dawn'){ for (const s of [-1, 1]) for (let i = 0; i < 5; i++){ g.strokeStyle = rgba(A[1], .75 - i*.08); g.lineWidth = i < 2 ? 1.5 : 1; g.beginPath(); g.moveTo(x + s*3, y - 26); g.quadraticCurveTo(x + s*14, y - 42 + i*3, x + s*26, y - 30 + i*4.5 + Math.sin(now*4 + i*.3)*2); g.stroke(); } glowAt(g, x, y - 24, 26, A[2], .45); }
      else if (F.pulse === 'arrows') for (let i = 0; i < 5; i++){ const a = now*3 + i/5*TAU, px = x + Math.cos(a)*13, py = y - 16 + Math.sin(a)*5; arrow(g, px - Math.sin(a)*4, py + Math.cos(a)*2, px, py, A[2], A[1], .9); } }
    if (fight && h.spirits && h.spirits.until > run.t){ const q = (h.skills || []).filter(z => z.kind === 'spirits').sort((a, b) => (b.cdT || 0) - (a.cdT || 0))[0], L = q && SPELLS[q.id], o = L ? ((L[1].find(z => z[0] === 'spirits') || [])[1] || {}) : {};      // the summoned, each its own (iq-m5-098)
      const kinds = {wildhunt: ['wolf', 'wolf', 'hawk'], redwolf: ['wolf'], twins: ['twin', 'twin'], demons: ['imp', 'imp'], hawkhound: ['hawk', 'wolf'], alpha: ['wolf'], imps: ['imp', 'imp', 'imp'], greater: ['greater'], falcon: ['hawk']}[o.k] || ['wolf', 'wolf', 'hawk'], R = o.k === 'redwolf' ? ELEM.blood.ramp : L ? (ELEM[L[0]] || ELEM.spirit).ramp : ELEM.spirit.ramp;
      if (REAL_PACK[o.k]) realPack(g, run, S, h, x, y, REAL_PACK[o.k], now);      /* (iq-m5-296) a hawk and a hound of flesh and feather, running at what she shoots */
      else kinds.forEach((k2, i) => { const a = now*1.6 + i/kinds.length*TAU, px = x + Math.cos(a)*20, py = y + Math.sin(a)*9; glowAt(g, px, py - 5, 8, R[1], .3); beast(g, k2, px, py, Math.cos(a + 1.6) > 0 ? 1 : -1, R, .85, now, o.big); }); }
    if (fight && h.evade && h.evade.until > run.t) for (const s of [-1, 1]) ghost(g, h, x + s*13 + Math.sin(now*3 + s)*2, y, '224,208,255', .35);
    if (h.hidden > run.t){ g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(20,16,40,.45)'; g.beginPath(); g.ellipse(x, y - 14, 12, 18, 0, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter'; }
    if (fight && h.rampart > run.t){ g.strokeStyle = 'rgba(255,240,210,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4*32/2.6, 4*32/5.2, 0, 0, TAU); g.stroke();
      for (let i = 0; i < 10; i++){ const a = i/10*TAU + now*.4; g.fillStyle = 'rgba(255,240,210,.6)'; g.fillRect(Math.round(x + Math.cos(a)*49), Math.round(y + Math.sin(a)*24.6) - 3, 2, 3); } }
    if (fight && run.mercyUntil > run.t){ glowAt(g, x, y - 18, 18, '255,224,128', .45); g.strokeStyle = 'rgba(255,240,190,.7)'; g.beginPath(); g.ellipse(x, y - 38, 6, 2, 0, 0, TAU); g.stroke(); }
    // the quiet marks of passive skills (iq-m5-098: each its own, in its element; quiet, never a flash)
    for (const q of h.skills || []) if (q.kind === 'passive'){ const L = SPELLS[q.id]; if (!L) continue; const k2 = ((L[1][0] || [])[1] || {}).k, R = (ELEM[L[0]] || ELEM.steel).ramp, ph = (now*.7 + h.id*.3) % 3;
      if (k2 === 'halo'){ g.strokeStyle = rgba(R[1], .4); g.beginPath(); g.ellipse(x, y - 36, 6, 2, 0, 0, TAU); g.stroke(); }
      else if (k2 === 'orbit'){ const a = now*2 + h.id; part(g, 'rune', x + Math.cos(a)*9, y - 20 + Math.sin(a)*3, 1, R, .6, 0, h.id); }
      else if (k2 === 'glint' || k2 === 'edge'){ if (ph < .15){ part(g, 'star', x + (k2 === 'edge' ? 7*(h.facing || 1) : 2), y - (k2 === 'edge' ? 18 : 30), 0, R, .9, 0); } }
      else if (k2 === 'scope'){ if (ph < .3){ g.strokeStyle = rgba(R[1], .5); g.beginPath(); g.arc(x + 2, y - 30, 3, 0, TAU); g.stroke(); } }
      else if (k2 === 'tempo'){ if (ph < .4) part(g, 'note', x - 7, y - 30 - ph*10, 1, R, .6, 0); }
      else if (k2 === 'hide'){ g.strokeStyle = rgba(R[2], .25); g.beginPath(); g.ellipse(x, y, 9, 4.5, 0, 0, TAU); g.stroke(); }
      else if (k2 === 'guard'){ g.strokeStyle = rgba(R[1], .2); g.beginPath(); g.ellipse(x, y, 10, 5, 0, 0, TAU); g.stroke(); if (ph < .12) part(g, 'spark', x - 6, y - 20, 1, R, .8, 0); }
      else if (k2 !== 'devotion'){ g.strokeStyle = rgba(R[1], .18); g.beginPath(); g.ellipse(x, y, 9, 4.5, 0, 0, TAU); g.stroke(); } } }
  g.restore();
}
/* the warlock's lesser fiend: a small horned imp, red skin, green eyes, wings that beat */
function imp(g, x, y, fc, now){ const X = Math.round(x), Y = Math.round(y), up = Math.sin(now*18) > 0 ? 1 : 0;
  g.fillStyle = '#5a1a1a'; g.fillRect(X - 3, Y - 9, 6, 6); g.fillStyle = '#a83a2a'; g.fillRect(X - 2, Y - 9, 4, 5); g.fillRect(X - 2, Y - 13, 4, 4);
  g.fillStyle = '#e8d8a0'; g.fillRect(X - 3, Y - 15, 1, 2); g.fillRect(X + 2, Y - 15, 1, 2); g.fillStyle = '#9af07a'; g.fillRect(X + (fc > 0 ? 0 : -1), Y - 12, 1, 1); g.fillRect(X + (fc > 0 ? 2 : -2), Y - 12, 1, 1);
  g.fillStyle = '#3a1020'; g.fillRect(X - 7, Y - 11 - up, 4, 2 + up); g.fillRect(X + 3, Y - 11 - up, 4, 2 + up); g.fillStyle = '#5a1a1a'; g.fillRect(X - 2, Y - 3, 1, 3); g.fillRect(X + 1, Y - 3, 1, 3); g.fillRect(X + 3*(fc > 0 ? -1 : 1), Y - 5, 2, 1); }
/* a path's mark on a hero (part B, sim/subclasses.js look): an aura (a soft ring and rising motes), a crest (a plume of its
   colour over the head), a glow in the weapon hand; the cape is drawn behind the hero (subCape, from view/world.js) */
const hexRgb = h => { const n = parseInt(String(h).replace('#', ''), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
const LOOK = id => (SUBS[id] || [])[3] || {};
/* (a cape and a crest drawn as layers, tools/art/heroes82.py hc_ and hp_, are left to them: iq-m5-082) */
export function subMark(g, h, x, y, now){
  const L = LOOK(h.sub), lift = h.leapZ ? Math.round(h.leapZ*22) : 0; y -= lift;
  if (L.aura){ const c = L.aura.includes(',') ? L.aura : hexRgb(L.aura), p = .5 + .5*Math.sin(now*2.4 + h.id); g.strokeStyle = rgba(c, .25 + .15*p); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 10, 4.5, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 4; i++){ const ph = (now*.7 + i/4 + h.id*.13) % 1; g.fillStyle = rgba(c, (1 - ph)*.7); g.fillRect(Math.round(x - 7 + (i*5) % 14), Math.round(y - 4 - ph*26), 1, 2); } }
  if (L.glow){ const c = L.glow.includes(',') ? L.glow : hexRgb(L.glow); glowAt(g, x + 7*(h.facing || 1), y - 18, 6 + Math.sin(now*5 + h.id), c, .55); }
  if (L.crest && !META['hp_' + h.sub]){ g.save(); g.globalCompositeOperation = 'source-over'; const fc = h.facing || 1, X = Math.round(x - fc), Y = Math.round(y - 33); g.fillStyle = L.crest; g.fillRect(X, Y, 2, 3); g.fillRect(X - fc, Y - 1, 2, 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X + 1, Y + 2, 1, 1); g.restore(); }
}
export function subCape(g, h, x, y, fc){
  const L = LOOK(h.sub); if (!L.cape) return; const X = Math.round(x), Y = Math.round(y), sw = Math.round(Math.sin((h.anim && h.anim.walk || 0)*5)*1);
  g.fillStyle = L.cape; g.beginPath(); g.moveTo(X - 5*fc, Y - 22); g.lineTo(X + 3*fc, Y - 22); g.lineTo(X + 4*fc - sw, Y - 4); g.lineTo(X - 7*fc - sw, Y - 5); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(X - 5*fc, Y - 22); g.lineTo(X - 2*fc, Y - 22); g.lineTo(X - 4*fc - sw, Y - 5); g.lineTo(X - 7*fc - sw, Y - 5); g.closePath(); g.fill();
}
/* a smooth arc from (ax, ay) through the height of (mx, my) to (bx, by), as many short steps, drawn as far as q of the way
   (iq-m5-334v: Holy Light was three points joined by straight lines, a line bent at an angle over the head) */
function arcPts(ax, ay, mx, my, bx, by, q){ const cx = 2*mx - (ax + bx)/2, cy = 2*my - (ay + by)/2, n = 16, out = [];
  for (let i = 0; i <= n; i++){ const t = i/n*q, s = 1 - t; out.push([s*s*ax + 2*s*t*cx + t*t*bx, s*s*ay + 2*s*t*cy + t*t*by]); } return out; }
function stroke(g, pts, c1, c2, a){ g.lineJoin = 'round'; for (const [w, c, al] of [[6, c1, .18], [3, c1, .5], [1.2, c2, 1]]){ g.strokeStyle = rgba(c, al*a); g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }

/* a lieutenant's signature move (iq-m5-056, sim/monsters.js LT_MOVES), drawn since iq-m5-098 by the foes' moves
   (view/foefx.js) in the foes' language: the lash a whip of its element along its line and the burst the ground
   bursting (danger, after their red and orange warnings filled), the mend crimson motes rising into it and the call a
   crimson circle a servant claws up out of (theirs: never the Company's gold). Its wind-up: motes of its element and red
   sparks drawn in (drawFoeWind). Cosmetic only. */
const LT_COL = {fire: '255,120,50', frost: '120,200,255', poison: '130,220,80', shadow: '160,110,240'};
export const ltCol = el => LT_COL[el] || '232,222,196';
const LT_MOVE = {lash: 'ltlash', burst: 'ltburst', mend: 'ltmend', call: 'ltcall'};
export function drawLtSig(g, f, S, run){
  const e = run.foes.find(q => q.id === f.id), dx = (f.tx != null ? f.tx - f.x : 1), dy = (f.ty != null ? f.ty - f.y : 0), len = Math.hypot(dx, dy) || 1;
  drawFoeFx(g, {move: fxKey(f.fx) || LT_MOVE[f.key] || 'ltburst', x: f.key === 'mend' || !e ? (f.key === 'mend' ? null : f.x) : f.x, y: f.key === 'mend' ? null : f.y, id: f.id, el: f.el, dx: dx/len, dy: dy/len, len, r: 1.3, t: f.t, life: f.life, seed: Math.round((f.seed || 1)*97)}, S, run, performance.now()/1000);
}
/* the wind-up of a foe's move (a lieutenant's, a boss's, a caster's): view/foefx.js; the warnings on the ground are drawn
   with every other foe warning (view/foefx.js drawDanger) */
export function drawLtWind(g, run, S, now){ drawFoeWind(g, run, S, now); }
