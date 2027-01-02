/* Sound and music for the game (iq-m5-283): what main.js calls. Once a frame soundFrame reads what is on the screen
   (the mode, the place, the weather as eased for the view, a fight's danger) and, every few tenths of a second only,
   chooses the score, cross-fades into it, schedules its next notes and sets the ambience (wind, rain, a crowd, water,
   fire) and the odd sound of the place (a voice, a bird, a crackle, an anvil, a bell on the hour, thunder after the
   flash). soundHear reads a step's events (audio/hear.js) into effects placed by distance and side; soundTap is a
   soft tap on a button. On by default, MUSIC and EFFECTS each its own switch and a volume on SETTINGS (g.settings).
   The first touch unlocks it (engine.js unlock); hidden, it is suspended; under the screensaver it is silent.
   View only: it reads the guild and the run and writes to neither. */
import { A, SOUND, volOf, unlock, applyLevels, setHidden, live, guard, noise, hz, seeded, buildGraph } from './engine.js';
import { sound } from './voices.js';
import { Player } from './composer.js';
import { loadKit, warmAll } from './samples.js';
import { scoreKey, specFor } from './scores.js';
import { cuesOf, dangerOf, lairOf } from './hear.js';
import { settingsOf } from '../view/saver.js';
import { PLACES } from '../sim/world.js';
import { hallStage, hallCondition } from '../sim/hallstage.js';
import { siteById, DAY } from '../sim/realm.js';
import { SITE_SET, SETTINGS } from '../sim/settings.js';
import { siteKindOf } from '../sim/puzzles.js';
import { flashAt } from '../view/wxmix.js';

/* each place's country and kind, for its town score */
export const PLACE_KIND = Object.fromEntries(PLACES.map(P => [P.id, {region: P.region, kind: P.guild ? 'guild' : P.kind === 'mining' || P.kind === 'port' || P.kind === 'capital' || P.kind === 'hold' || P.kind === 'stilt' || P.kind === 'village' || P.kind === 'fair' || P.kind === 'camp' ? P.kind : 'town'}]));
const placeKind = id => PLACE_KIND[id] || (() => { const P = PLACES.find(q => q.id === id); return P ? {region: P.region || 'vellmarch', kind: P.guild ? 'guild' : P.kind || 'town'} : {region: 'vellmarch', kind: 'town'}; })();
const PK = new Proxy({}, {get: (o, id) => placeKind(id)});
/* a dungeon's score by its setting, else its kind (the older sites' own looks) */
export function dungeonKey(site){ if (!site) return 'crypt'; const set = site.set && SETTINGS[site.set] && !(SITE_SET[site.id] && SITE_SET[site.id].look) ? site.set : null;
  if (set) return set === 'fells' ? 'fellsdeep' : set; const k = siteKindOf(site); return ['crypt', 'barrow', 'tower', 'abbey', 'mine', 'gate', 'den', 'dig', 'cave'].includes(k) ? k : 'crypt'; }
/* the country a road scene or the map is in (the north's regions and the five older ones) */
const REGION_OK = new Set(['vellmarch', 'heartland', 'gloamfen', 'cinder', 'frostspine', 'fells', 'rimefields', 'deepweald', 'downs', 'sound', 'meres']);
const region = r => REGION_OK.has(r) ? r : 'vellmarch';

/* the moment on the screen, from the frame's bag (main.js): pure but for what it reads */
export function stateOf(o){ const g = o.guild, hour = g ? ((g.clock || 0) % DAY)/(DAY/24) : 12, night = hour < 5.5 || hour >= 21;
  if (o.start || o.mode === 'start') return {start: true};
  if (o.mode === 'hall'){ const rv = o.raid; return {mode: 'hall', stage: guard(() => hallStage(g), 0), night, fight: !!rv, danger: rv ? Math.max(.4, dangerOf(rv)) : 0}; }
  if (o.mode === 'war'){ const A = o.war && o.war.ash; return {mode: 'scene', region: 'heartland', fight: true, danger: !A || A.state === 'away' ? .55 : A.state === 'unbound' || A.state === 'unbinding' ? 1 : .85}; }      /* the Ashfall War: a battle's score rising when Ashgrave comes and again when he burns unbound (AW4) */
  if (o.mode === 'town') return {mode: 'town', place: o.place || 'town', night, hour};
  if (o.mode === 'camp') return {camp: 'forward', night};
  if (o.mode === 'bivouac') return {camp: 'road', night};
  if (o.mode === 'realm' || o.mode === 'road') return {mode: 'realm', region: region(o.region), night};
  if (o.mode === 'scene'){ const sv = o.scene, d = dangerOf(sv); if (sv && sv.d && sv.d.map === 'bivouac') return {camp: 'road', night}; return {mode: 'scene', region: region(sv && sv.d && sv.d.region), fight: d > 0, danger: d, night}; }
  if (o.mode === 'run'){ const run = o.run; if (!run) return {mode: 'realm', region: 'vellmarch'}; if ((run.heroes || []).some(h => h.asleep)) return {camp: 'deep'};
    const site = run.site && siteById(run.site), d = dangerOf(run); return {mode: 'run', dungeon: dungeonKey(site), lair: lairOf(run), fight: d > 0, danger: d, open: !!(site && SETTINGS[site.set] && SETTINGS[site.set].open)}; }
  return {mode: 'realm', region: 'vellmarch'}; }

/* ---- the ambience: beds of noise held while they are wanted (wind, rain, a crowd, water, fire), each eased ---- */
const BED = {
  wind: {buf: 'brown', f: ['bandpass', 520, .8], lfoF: [.07, 260], lfoG: .14, k: .5},
  rain: {buf: 'white', f: ['highpass', 1100, .5], f2: ['lowpass', 7000], k: .32},
  crowd: {buf: 'brown', f: ['bandpass', 430, 1.1], lfoG: .5, k: .7},
  water: {buf: 'brown', f: ['lowpass', 650, .7], lfoG: .23, k: .55},
  fire: {buf: 'brown', f: ['lowpass', 320, .7], lfoG: .9, k: .6},
};
export const BEDS = Object.keys(BED);
class Beds { constructor(G){ this.G = G; this.b = {}; }
  set(want, t){ for (const k of BEDS){ const v = Math.max(0, Math.min(1, want[k] || 0)), B = this.b[k];
    if (v > .01 && !B) this.b[k] = this.make(k, t); const Z = this.b[k]; if (!Z) continue;
    Z.g.gain.setTargetAtTime(v*BED[k].k, t, 1.2); if (v <= .01){ Z.off = Z.off || t; if (t - Z.off > 6){ guard(() => { for (const s of Z.src) s.stop(); Z.g.disconnect(); }); delete this.b[k]; } } else Z.off = 0; } }
  make(k, t){ const c = this.G.ctx, D = BED[k], s = c.createBufferSource(); s.buffer = noise(c, D.buf); s.loop = true; s.loopStart = 0; s.playbackRate.value = .9 + (k.length % 3)*.07;
    const f = c.createBiquadFilter(); f.type = D.f[0]; f.frequency.value = D.f[1]; f.Q.value = D.f[2]; s.connect(f); let last = f;
    if (D.f2){ const f2 = c.createBiquadFilter(); f2.type = D.f2[0]; f2.frequency.value = D.f2[1]; last.connect(f2); last = f2; }
    const am = c.createGain(); am.gain.value = 1; last.connect(am); const g = c.createGain(); g.gain.value = 0; am.connect(g); g.connect(this.G.amb); const src = [s];
    if (D.lfoF){ const l = c.createOscillator(); l.frequency.value = D.lfoF[0]; const lg = c.createGain(); lg.gain.value = D.lfoF[1]; l.connect(lg); lg.connect(f.frequency); l.start(t); src.push(l); }
    if (D.lfoG){ const l = c.createOscillator(); l.frequency.value = D.lfoG; const lg = c.createGain(); lg.gain.value = .35; l.connect(lg); lg.connect(am.gain); l.start(t); src.push(l); }
    s.start(t, (k.charCodeAt(0) % 10)/10); return {g, src, off: 0}; } }

/* what the place sounds like besides the score: the beds, and how often its small sounds come (a second) */
export function ambienceOf(st, o){ const sky = o.sky || {}, out = !(st.mode === 'run' && !st.open) && !st.camp || st.camp === 'road' || st.camp === 'forward', snow = sky.precip === 2;
  const W = {wind: out ? .18 + .6*(sky.wind || 0) : .07, rain: out ? (sky.rain || 0)*(snow ? .15 : 1) : 0, crowd: 0, water: 0, fire: 0}, R = {voice: 0, chirp: 0, crackle: 0, anvil: 0};
  const day = !st.night;
  if (st.mode === 'hall'){ W.crowd = st.stage >= 2 && day ? .16 : 0; W.fire = st.night ? .22 : .06; W.water = st.stage >= 2 ? .1 : 0; R.chirp = day && !(sky.rain > .3) ? .25 : 0; R.anvil = day && st.stage >= 1 ? .12 : 0; R.voice = W.crowd*.8; R.crackle = st.night ? .8 : 0; }
  if (st.mode === 'town'){ const P = PK[st.place], big = {capital: 1, port: .85, mining: .7, town: .6, hold: .55, stilt: .5, fair: .9, camp: .5, guild: .4, village: .3}[P.kind] || .5;
    W.crowd = (day ? .25 + .4*big : .06)*(sky.rain > .5 ? .5 : 1); R.voice = W.crowd*2.2; W.water = P.kind === 'port' || P.kind === 'stilt' || P.region === 'gloamfen' ? .35 : .08; W.fire = st.night ? .12 : 0;
    R.chirp = day && P.kind === 'village' ? .3 : day ? .08 : 0; R.anvil = day && (P.kind === 'mining' || P.kind === 'hold') ? .5 : day ? .1 : 0; R.crackle = st.night ? .3 : 0; }
  if (st.mode === 'realm'){ R.chirp = day && !(sky.rain > .3) ? .1 : 0; }
  if (st.mode === 'scene'){ R.chirp = day && !st.fight ? .3 : 0; W.water = .08; }
  if (st.mode === 'run'){ const wet = /sewer|cave|mine|wreck|rimeice/.test(st.dungeon); W.water = wet ? .22 : 0; W.fire = st.open ? 0 : .1; R.crackle = st.open ? 0 : .4; if (st.open) R.chirp = day ? .12 : 0; }
  if (st.camp){ W.fire = st.camp === 'deep' ? .25 : .5; R.crackle = st.camp === 'deep' ? 1 : 2.4; R.voice = 0; }
  if (st.start){ W.fire = .3; W.wind = .2; R.crackle = 1; }
  return {beds: W, rates: R}; }

/* where footsteps fall, by the ground the place is on */
export function groundOf(st, o){ if (st.mode === 'run'){ const d = st.dungeon; return d === 'frost' || d === 'rimeice' || d === 'lightsring' ? 'snow' : d === 'crater' || d === 'eyrie' ? 'stone' : /sewer|wreck|staithe|undermere/.test(d) ? 'wet' : /mine|cave|den|dig|karrow|chalk|logworks/.test(d) ? 'dirt' : st.open ? (d === 'quarry' ? 'sand' : 'grass') : 'stone'; }
  if (st.mode === 'scene'){ const r = st.region; return r === 'frostspine' || r === 'rimefields' ? 'snow' : r === 'gloamfen' ? 'mud' : r === 'cinder' ? 'sand' : 'dirt'; }
  if (st.mode === 'town'){ const P = PK[st.place]; return P.region === 'frostspine' || P.region === 'rimefields' ? 'snow' : P.kind === 'stilt' ? 'wood' : P.kind === 'village' || P.kind === 'camp' || P.kind === 'fair' ? 'dirt' : 'cobble'; }
  if (st.mode === 'hall') return st.stage ? 'cobble' : 'grass';
  return 'dirt'; }

const R = seeded(0x51ed);
const S = {key: null, cur: null, old: [], beds: null, next: 0, lastFlash: 0, hour: -1, cues: [], gap: {}, steps: new Map(), lastGold: null, tapAt: 0, peek: null, room: null, inited: false, listen: [0, 0]};
export const SOUND_STATE = globalThis.__IQ_SOUNDS = S;

/* once, at the start: the first touch unlocks, a hidden page suspends */
export function soundInit(){ if (S.inited || typeof document === 'undefined' || !document.addEventListener) return; S.inited = true;
  const go = () => { unlock(); applyLevels(); if (A.ctx && A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); };
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(ev, go, {capture: true, passive: true});
  document.addEventListener('visibilitychange', () => setHidden(document.hidden)); }
/* the player's switches and volumes (view/saver.js settingsOf: music, fx, mvol, fvol) */
export function soundSettings(g){ const s = settingsOf(g), W = A.want, mv = volOf(s.mvol), fv = volOf(s.fvol); if (W.music !== s.music || W.fx !== s.fx || W.mv !== mv || W.fv !== fv){ W.music = s.music; W.fx = s.fx; W.mv = mv; W.fv = fv; applyLevels(); } }

/* the cues of one step (the run as the view sees it); played on the next frame, at most a few at once */
export function soundHear(run){ if (!A.want.fx || !A.ctx || A.ctx.state !== 'running') return; const c0 = clock(); guard(() => { if (S.cues.length < 24){ const n = S.cues.length; cuesOf(run, S.cues); for (let i = n; i < S.cues.length; i++) S.cues[i].r = run; } }); A.cost = (A.cost || 0) + clock() - c0; }
/* the Ashfall War's sounds, from the blows the war's view draws this tick (sim/war.js W.ev): steel on steel, the engines'
   stones and bolts, arrows, and Ashgrave's fire, sweeps and roar; spaced by play's own gaps, so a mass battle never floods */
const WAR_FX = {clash: ['blow', {style: 'slash', hit: true}, .45], shot: ['arrow', {}, .35], stone: ['thud', {}, .7], bolt: ['bow', {}, .55], sweep: ['thud', {}, 1], tail: ['thud', {}, 1], grab: ['thud', {}, .8],
  gale: ['spell', {el: 'wind'}, .8], roar: ['thunder', {}, .9], breath: ['spell', {el: 'fire'}, 1], lava: ['spell', {el: 'fire'}, .9], storm: ['spell', {el: 'fire'}, .9], pillar: ['spell', {el: 'fire'}, 1], call: ['thunder', {}, .6]};
export function soundWar(evs){ if (!A.want.fx || !A.ctx || A.ctx.state !== 'running') return; for (const e of evs || []){ const F = WAR_FX[e.k]; if (F) play(F[0], F[1], null, F[2]); } }
/* the interface's small sounds (view/tapfeel.js): 'coin', 'open', 'close', 'denied', 'page' */
export function soundUi(k, v){ play(k, {}, null, v == null ? .8 : v); }
export function soundTap(){ S.tapAt = typeof performance !== 'undefined' ? performance.now() : 0; play('tap', {}, null, .8); }
function play(k, o, at, v){ if (!live() || !A.want.fx || A.duck < 1) return false; const t = A.ctx.currentTime, gk = k + (o && (o.style || o.el || o.ground) || ''), gap = k === 'step' ? .09 : k === 'blow' ? .07 : k === 'tap' || k === 'coin' ? .04 : .12;
  if (S.gap[gk] && t - S.gap[gk] < gap) return false; S.gap[gk] = t; return guard(() => sound(A.g, k, t + .01, v == null ? 1 : v, o, at), false); }
/* a world point's level and side from the listener (the party's middle, or the camera's) */
function placed(x, y){ if (x == null) return {v: 1, pan: 0}; const [lx, ly] = S.listen, dx = x - lx, dy = y - ly, d = Math.hypot(dx, dy); return {v: 1/(1 + (d/7)*(d/7)), pan: Math.max(-1, Math.min(1, (dx - dy)/12))}; }

/* once a frame (main.js): o = {mode, guild, run, scene, raid, town, hall, place, region, sky, vt, saver} */
export function soundFrame(o){ if (!A.ctx) return; const c0 = clock(); guard(() => frameIn(o)); A.cost = (A.cost || 0) + clock() - c0; }
const clock = () => typeof performance !== 'undefined' ? performance.now() : 0;
function frameIn(o){ {
  A.duck = o.saver ? SOUND.saverDuck : 1; soundSettings(o.guild);
  if (!A.want.music && !A.want.fx && !S.cur && !S.beds){ S.cues.length = 0; return; }      /* both switches off and everything let go: nothing to work out */
  if (A.ctx.state !== 'running'){ S.cues.length = 0; return; }
  const t = A.ctx.currentTime, st = stateOf(o);
  listenAt(o, st);
  // the cues heard since the last frame, at most six, the nearest first
  const seen = st.mode === 'run' ? o.run : st.mode === 'scene' ? o.scene : st.mode === 'hall' ? o.raid : null;
  if (S.cues.length){ const C = S.cues.splice(0).filter(c => c.r && c.r === seen).map(c => Object.assign(c, {p: placed(c.x, c.y)})).sort((a, b) => b.p.v - a.p.v).slice(0, 6); for (const c of C) if (c.p.v > .04) play(c.k, c.o, c.p, c.p.v); }
  steps(o, st);
  if (t < S.next) return; S.next = t + SOUND.every;
  // the score: cross-faded when the place or moment changes; the fight's danger played on the same score
  // (music after 407: the recorded instruments' list asked for at once, and after a few minutes of play every file
  // fetched once in the background so the service worker keeps them all for offline)
  if (A.want.music){ loadKit(); if (!S.playedFrom) S.playedFrom = t; else if (t - S.playedFrom > 150) warmAll(); }
  // a fight's end: whether the Company still stands (a fanfare when the danger passes where it was fought, a lament
  // when no one is left); not for a skirmish of a few seconds, and never two close together
  if (st.fight){ if (!S.fightFrom) S.fightFrom = t; S.alive = !(seen && seen.heroes && seen.heroes.length && !seen.heroes.some(h => h.alive !== false)); }
  const key = scoreKey(st); if (key !== S.key && A.want.music){ const sp = specFor(key, PK); for (const p of S.old) if (p.done && t > p.done) S.old.splice(S.old.indexOf(p), 1);
    const was = S.key || '', fought = S.fightFrom && t - S.fightFrom > 8 && t - (S.stingAt || -99) > 25 && (/:fight$/.test(was) || /^lair:/.test(was)) && !st.fight, outcome = !fought ? null : S.alive === false ? 'loss' : key === was.replace(/:fight$/, '') ? 'win' : null;
    if (!st.fight) S.fightFrom = 0;
    if (S.cur){ S.cur.stop(t + .05); S.old.push(S.cur); } S.cur = new Player(A.g, key, sp); S.cur.start(t + .1, S.key ? SOUND.fade : 2); S.key = key; A.key = key;
    if (outcome){ S.stingAt = t; guard(() => S.cur.sting(outcome, t + .4)); } }
  if (!A.want.music && S.cur){ S.cur.stop(t); S.old.push(S.cur); S.cur = null; S.key = null; }
  if (S.cur){ S.cur.setDanger(st.danger || 0); if (A.duck > 0) S.cur.schedule(t + SOUND.ahead); else S.cur.skip(t + SOUND.ahead); }      /* (silent under the screensaver: nothing scheduled) */
  // the ambience and the place's small sounds
  if (A.want.fx){ const AM = ambienceOf(st, o); (S.beds || (S.beds = new Beds(A.g))).set(AM.beds, t);
    for (const [k, rate] of Object.entries(AM.rates)) if (rate > 0 && R() < rate*SOUND.every) play(k, {}, {pan: R()*1.4 - .7}, k === 'voice' ? .5 + R()*.5 : .6 + R()*.4);
    // a vast hall's drum, far off in the dark (sim/vast.js run.drum): slow, louder the nearer the party comes, never still while the host waits
    { const R = st.mode === 'run' && o.run, V = R && R.drum && R.d && R.d.vast, up = V && R.foes.some(f => f.alive && f.hostW != null), h = up && R.heroes[0]; if (up && t > (S.drum || 0)){ const m = R.d.rooms[V.hall], far = Math.hypot(m.cx - h.x, m.cy - h.y), v = Math.max(.12, Math.min(.5, 14/(far + 14))); S.drum = t + (R.host && R.host.on ? 1.5 : 2.7); play('thud', {}, {pan: .35}, v); setTimeout(() => play('thud', {}, {pan: .35}, v*.6), 330); } }
    // thunder after the flash (view/wxmix.js flashAt: the same strike the view draws), a bell on the hour in a town with a temple
    const sky = o.sky || {}, fl = st.mode !== 'run' || st.open ? flashAt(o.vt || 0, sky.storm || 0) : 0; if (fl > .6 && S.lastFlash <= .6) setTimeout(() => play('thunder', {}, {pan: R() - .5}, .7 + .3*fl), 300 + R()*1200); S.lastFlash = fl;
    const hr = o.guild ? Math.floor(((o.guild.clock || 0) % DAY)/(DAY/24)) : -1; if (hr !== S.hour){ if (S.hour >= 0 && st.mode === 'town' && hr >= 7 && hr <= 20 && placeHasTemple(st.place)) play('bell', {}, {pan: .3}, .55); S.hour = hr; }
    /* the great hall's bell (BC3, iq-m5-308; the buildings design D3A): once its tower has a belfry (the hall's fourth
       condition), a peal rung over the Quarter when a raid comes and after a great win (a dungeon's grade cleared for the
       first time, a great beast brought down), heard when the Quarter is next in view */
    if (st.mode === 'hall' && o.guild){ const G = o.guild, wins = Object.keys((G.fame && G.fame.firsts) || {}).length + (((G.realm || {}).beasts || {}).slain || []).length, raid = !!(((G.realm || {}).raids || {}).live);
      if (S.wins != null && guard(() => hallCondition(G), 0) >= 4 && (wins > S.wins || raid && !S.raid)) for (let k = 0; k < (raid && !S.raid ? 5 : 3); k++) setTimeout(() => play('bell', {}, {pan: .2}, .6 - k*.06), k*900);
      S.wins = wins; S.raid = raid; }
    // a door: a building opened to view in a town, a room's sheet opened in the Quarter; coins: gold spent just after a tap
    const pk = o.town ? o.town.peek : null; if (pk != null && pk >= 0 && pk !== S.peek) play('door', {}, null, .5); S.peek = pk;
    const rm = o.hud && o.hud.modal && o.hud.modal.k === 'room' ? o.hud.modal.id : null; if (rm && rm !== S.room) play('door', {}, null, .6); S.room = rm;
    const gold = o.guild ? o.guild.gold : null; if (S.lastGold != null && gold != null && gold < S.lastGold && (performance.now() - S.tapAt) < 900) play('coins', {}, null, .8); S.lastGold = gold; }
  else if (S.beds){ S.beds.set({}, t); if (!Object.keys(S.beds.b).length) S.beds = null; }
} }
const TEMPLE = new Set(PLACES.filter(P => (P.services || []).some(s => s === 'temple' || s === 'shrine')).map(P => P.id));
const placeHasTemple = id => TEMPLE.has(id);
/* the listener: the party's middle in a dungeon or a scene, the camera in a town */
function listenAt(o, st){ const run = st.mode === 'run' ? o.run : st.mode === 'scene' ? o.scene : st.mode === 'hall' ? o.raid : null;
  if (run && run.heroes){ const H = run.heroes.filter(h => h.alive !== false); if (H.length) S.listen = [H.reduce((a, h) => a + h.x, 0)/H.length, H.reduce((a, h) => a + h.y, 0)/H.length]; } }
/* footsteps: the Company's own (in a dungeon or scene the party, in a town or the Quarter the heroes near the camera),
   a step each half pace walked, two walkers heard at most */
function steps(o, st){ if (!A.want.fx) return; const ground = groundOf(st, o); let W = [];
  const run = st.mode === 'run' ? o.run : st.mode === 'scene' ? o.scene : null;
  if (run && run.heroes) W = run.heroes.filter(h => h.alive !== false && !h.asleep).slice(0, 4).map(h => [h.id, h.x, h.y]);
  else { const M = st.mode === 'town' ? o.town : st.mode === 'hall' ? o.hall : null; if (M && M.walkers && M.cam){ const [cx, cy] = M.cam; for (const w of M.walkers.values()) if (w.hero || String(w.id || '').startsWith('h_')){ const d = Math.hypot(w.x - cx, w.y - cy); if (d < 10) W.push([w.id, w.x, w.y, d]); } W.sort((a, b) => a[3] - b[3]); W = W.slice(0, 3); } }
  let heard = 0; for (const [id, x, y, dd] of W){ const p = S.steps.get(id); if (!p){ S.steps.set(id, {x, y, acc: 0}); continue; }
    const d = Math.hypot(x - p.x, y - p.y); p.x = x; p.y = y; if (d > 2){ p.acc = 0; continue; } p.acc += d;
    if (p.acc >= .55){ p.acc = 0; if (heard++ < 2){ const at = dd != null ? {v: 1/(1 + dd*dd/30), pan: 0} : placed(x, y); play('step', {ground}, at, .55*at.v); } } }
  if (S.steps.size > 40) S.steps.clear(); }

/* ---- the samples for the docs (tools/sound283.cjs): a key's score rendered offline into a buffer of seconds ---- */
export async function renderScore(key, secs, OAC, rate){ const sr = rate || 22050, ctx = new OAC(2, Math.floor(sr*secs), sr), G = buildGraph(ctx); G.master.gain.value = .9;
  A.offline = true; try { const p = new Player(G, key, specFor(key, PK)); p.start(0, 1.5); const st = /fight/.test(key) ? .7 : 0; p.setDanger(st); p.dz = st; for (let i = 0; i < 400 && p.at < secs; i++) p.schedule(secs); } finally { A.offline = false; }
  return ctx.startRendering(); }
export { hz };
