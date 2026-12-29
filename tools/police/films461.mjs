/* Film moments (view/film.js, view/filmset.js; the user, 29 Dec: a short scene that "feels like a movie"). They stay rare and
   never come twice, a skipped one may come again, the switch turns them off, and time stands still for them: each one is
   played on a real contract, which is left exactly as it was and ends the same as one nobody watched.
   What a film holds is kept from the player, so a fault here names it by its number alone. */
import { readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), text = p => readFileSync(new URL(p, root), 'utf8'), where = 'src/view/film.js';
async function load(){ await import('./canvaslite.mjs'); globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0); globalThis.addEventListener = globalThis.addEventListener || (() => {}); globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}, removeItem(){}};
  const run = await import('../../src/sim/run.js'), film = await import('../../src/view/film.js'); await import('../../src/view/filmset.js'); return {run, film}; }
const view = () => ({cam: [0, 0], iso: (x, y) => [(x - y)*16, (x + y)*8], forget(){}});
export async function data(){
  const out = [], bad = (w, m) => out.push({area: 'film moments', sev: 'error', text: `film moments, ${w}: ${m}`, where}); let n = 0; const is = (w, a, b) => { n++; if (a !== b) bad(w, `${a}, not ${b}`); };
  const {film: F} = await load(), L = F.filmsOf(), G = () => ({clock: 1800*50}); let T = 0;
  is('each its own number', new Set(L.map(f => f.id)).size, L.length);
  const was = L.map(f => [f, f.when]), due = (r, g) => { const f = F.filmDue(r, g, T += 9); return f ? f.id : null; };
  try { for (const f of L) f.when = () => true;
    const R = (seed, o) => Object.assign({seed, d: {}}, o), one = L.find(f => !f.keep), seed = Array.from({length: 400}, (_, i) => i + 1).find(s => F.drawn(one, {seed: s})), keep = L.find(f => f.keep).id, all = L.map(f => f.id), others = all.filter(i => i !== one.id);
    is('its moment', due(R(seed), Object.assign(G(), {films: {seen: others}})), one.id);
    is('seen once', due(R(seed), Object.assign(G(), {films: {seen: all}})), null);
    is('one a contract', due(R(seed), Object.assign(G(), {films: {seen: others, last: seed}})), null);
    is('a rest between two', due(R(seed), Object.assign(G(), {films: {seen: others, day: 48}})), null);
    is('after the rest', due(R(seed), Object.assign(G(), {films: {seen: others, day: 46}})), one.id);
    is('a quest\'s own waits for nobody', due(R(seed), Object.assign(G(), {films: {seen: all.filter(i => i !== keep), day: 50}})), keep);
    for (const [w, o] of [['a visit with a shape of its own', {noFilm: true}], ['an epic', {epic: {}}], ['a fight', {inFight: true}], ['a contract that is over', {result: {}}], ['a raid', {raid: {}}], ['a scene on the road', {scene: {}}]]) is(w, due(R(seed, o), G()), null);
    let k = 0; for (let s = 1; s <= 600; s++) if (L.some(f => !f.keep && F.drawn(f, {seed: s}))) k++; n++; if (k > 360) bad('rare', 'most contracts could hold one that no quest asked for');
    /* skipped early it may come another day; seen past its middle it is done with */
    const H = {id: 1, alive: true, x: 5, y: 5, anim: {}}, W = 5, d = {W, H: 5, tiles: new Uint8Array(25).fill(1), roomOf: new Int16Array(25)}, bare = {id: 'police', make(f){ f.end(10); }};
    for (const [secs, want] of [[2, 0], [6, 1]]){ const g = G(), r = {seed: 7, d, heroes: [H], foes: []}; F.filmStart(bare, r, g, view()); for (let t = 0; t < secs; t += .05) F.filmTick(.05); F.filmSkip(); for (let i = 0; i < 20; i++) F.filmTick(.05); is('a tap ends it', F.FM.on, false); is(secs < 4 ? 'skipped at once' : 'skipped near its end', F.seenOf(g).length, want); is('that contract is done with', g.films.last, 7); }
  } finally { for (const [f, w] of was) f.when = w; }
  /* the switch, both clocks, and nothing said about what they hold */
  const {settingsOf} = await import('../../src/view/saver.js'); is('on by default', !!settingsOf({}).film, true); is('switched off', !!settingsOf({settings: {film: 0}}).film || !!settingsOf({settings: {film: false}}).film, false);
  const M = text('src/main.js'); n += 2; if (!/\|\| FM\.on \|\| hud\.deciding\) return;/.test(M)) bad('time stands still', 'the realm\'s clock does not wait for a film'); if (!/!FM\.on && !paused && !catchUp && !hud\.deciding && !cloud\.gate\) acc \+=/.test(M)) bad('time stands still', 'the contract\'s clock does not wait for a film');
  for (const m of text('src/view/filmset.js').matchAll(/F\.say\([^,]+, '((?:[^'\\]|\\.)*)'/g)){ n++; if (m[1].length > 84) bad('few words', 'a line too long for its bubble'); }
  if (!out.length) out.push({area: 'film moments', where, sev: 'info', text: `Film moments: ${n} readings, ${L.length} films.`}); return out; }

/* a contract as it stands, everything that is not a function */
function snap(o){ const seen = new WeakSet(); return JSON.stringify(o, (k, v) => { if (typeof v === 'function') return undefined; if (v && typeof v === 'object'){ if (seen.has(v)) return '~'; seen.add(v); if (v instanceof Set) return [...v]; if (v instanceof Map) return [...v]; if (ArrayBuffer.isView(v)) return Array.from(v).join(''); } return v; }); }
const pen = () => new Proxy({}, {get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({width: 1}) : /create.*Gradient/.test(String(k)) ? () => ({addColorStop(){}}) : () => {}, set: (t, k, v) => (t[k] = v, true)});
function playOn(F, def, run){ const g = {clock: 0}, before = snap(run), f = F.filmStart(def, run, g, view()); let secs = 0; const S = (x, y) => [(x - y)*16, (x + y)*8];
  while (F.FM.on && secs < 60){ F.filmTick(1/30); secs += 1/30; const R = f.R; for (const h of R.heroes) if (!Number.isFinite(h.x + h.y)) throw new Error('somebody walked nowhere'); if (R.overlay) R.overlay(pen(), S, secs, 402, 700); for (const st of R.stage) st.draw(pen(), ...S(st.x, st.y), secs, {}); }
  return {secs, same: before === snap(run), seen: F.seenOf(g).includes(def.id)}; }
/* the contracts they are played on: each film where its own moment comes, the last one also left alone and compared */
const CASES = [{site: 'sexton', kind: 'relic', s: 1, ids: ['f4'], lair: 'f1'}, {site: 'hollowoak', kind: 'rescue', s: 2, ids: ['f2']}, {site: 'gallows', kind: 'none', s: 2, ids: ['f5', 'f3'], twin: true}];
export async function live(broken){
  const out = [], bad = (w, m) => out.push({area: 'film moments', sev: 'error', text: `film moments, ${w}: ${m}`, where}), {run: Q, film: F} = await load(), argv = process.argv; process.argv = [argv[0], 'x']; const {questRun} = await import('../questtest.mjs'); process.argv = argv;
  const {SITES} = await import('../../src/sim/realm.js'), L = new Map(F.filmsOf().map(f => [f.id, f])); let played = 0, len = [];
  const see = (def, run, C) => { const r = playOn(F, broken ? Object.assign({}, def, {make(f, q, g){ def.make(f, q, g); q.heroes[0].hp -= 1; }}) : def, run); played++; len.push(r.secs); if (!r.same) bad(def.id, `the contract was not left as it was (${C.site})`); if (!r.seen) bad(def.id, 'played to its end and not kept as seen'); if (r.secs < 6 || r.secs > 30) bad(def.id, `${Math.round(r.secs)} seconds long`); };
  for (const C of broken ? CASES.slice(0, 1) : CASES){ const site = SITES.find(q => q.id === C.site), run = questRun(site, C.kind, C.s), left = new Set(C.ids), g = {clock: 0}; let lair = C.lair;
    const go = (r, watch) => { while (!r.result && r.t < 9000 && (watch ? C.twin || left.size || lair : true)){ Q.step(r); if (!watch || r.inFight || r.tick % 5) continue;
      for (const id of left) if (L.get(id).when(r, g)){ left.delete(id); see(L.get(id), r, C); }
      if (lair){ const m = r.foes.find(f => f.boss && f.alive); if (m && r.heroes.some(h => !h.downed && h.alive !== false && Math.hypot(h.x - m.x, h.y - m.y) < 14)){ see(L.get(lair), r, C); lair = null; } } } };
    go(run, true); for (const id of left) bad(id, `its moment never came (${C.site})`); if (lair) bad(lair, `never near a master (${C.site})`);
    if (C.twin){ const b = questRun(site, C.kind, C.s); go(b, false); if (snap(run) !== snap(b)) bad('the same ending', `a contract watched ends another way than one nobody watched (${C.site})`); } }
  if (!out.length) out.push({area: 'film moments', where, sev: 'info', text: `Film moments: ${played} played on real contracts, ${Math.round(Math.min(...len))} to ${Math.round(Math.max(...len))} seconds, each contract left as it was and one ending the same as its twin.`}); return out; }
export async function canary(){ return (await live(true)).some(f => f.sev === 'error' && /not left as it was/.test(f.text)) ? null : 'A film that writes on the contract was not caught.'; }
