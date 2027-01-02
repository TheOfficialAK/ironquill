/* Film moments (view/film.js, view/filmset.js; the user, 29 Dec: a short scene that "feels like a movie"). They stay rare and
   never come twice, a skipped one may come again, the switch turns them off, and time stands still for them: each one is
   played on a real contract, which is left exactly as it was and ends the same as one nobody watched.
   What a film holds is kept from the player, so a fault here names it by its number alone. */
import { readFileSync } from 'node:fs';
const root = new URL('../../', import.meta.url), text = p => readFileSync(new URL(p, root), 'utf8'), where = 'src/view/film.js';
let DOC = null, IMG = null;      /* (each check has its globals put back after it, and an import comes only once) */
async function load(){ await import('./canvaslite.mjs'); DOC = globalThis.document = globalThis.document || DOC; IMG = globalThis.ImageData = globalThis.ImageData || IMG; globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0); globalThis.addEventListener = globalThis.addEventListener || (() => {}); globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}, removeItem(){}};
  const run = await import('../../src/sim/run.js'), film = await import('../../src/view/film.js'); await import('../../src/view/filmset.js'); await import('../../src/view/filmset2.js'); const again = await import('../../src/view/filmagain.js'); return {run, film, again}; }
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
  for (const m of (text('src/view/filmset.js') + text('src/view/filmset2.js')).matchAll(/F\.say\([^,]+, '((?:[^'\\]|\\.)*)'/g)){ n++; if (m[1].length > 84) bad('few words', 'a line too long for its bubble'); }
  /* the page of those seen: not there until one has been, and only ever those */
  const {openBooks} = await import('../../src/sim/collections.js'), has = g => openBooks(g).some(b => b[0] === 'films'); is('no page before the first', has({}), false); is('no page for one that left no note', has({films: {seen: ['f1']}}), false); is('its page once seen', has({films: {seen: ['f1'], kept: [{id: 'f1'}]}}), true);
  { const src = text('src/view/collectsheet.js'), at = src.indexOf('export function filmsSheet'), page = src.slice(at, src.indexOf('export function', at + 9)); n++; if (/filmsOf|filmset/.test(page) || !/films \|\| \{\}\)\.kept/.test(page) || /\bK\.id\b/.test(page)) bad('nothing told', 'its page reads more than the ones seen'); }
  { const {ownGround} = await import('../../src/view/ownground.js'), d = {W: 5, H: 5, tiles: new Uint8Array(25).fill(1), roomOf: new Int16Array(25)}; is('nobody on ground of their own while a film sets its people', ownGround({film: true, d, heroes: [], foes: []}), null); }
  if (!out.length) out.push({area: 'film moments', where, sev: 'info', text: `Film moments: ${n} readings, ${L.length} films.`}); return out; }

/* the one just seen, laid again from its note as the save keeps it (view/filmagain.js): the same floor, the same people on it, the
   same film to its end, and the guild not touched by it */
function layAgain(A, F, note, run, G){ const was = JSON.stringify(G), X = A.filmFloor(JSON.parse(JSON.stringify(note)), G); if (!X) return 'could not be laid again'; const a = run.d, b = X.run.d, same = (p, q) => p.length === q.length && p.every((v, i) => v === q[i]);
  if (a.W !== b.W || !same(a.tiles, b.tiles) || !same(run.explored, X.run.explored) || a.props.length !== b.props.length || a.props.some((q, i) => q.type !== b.props[i].type || q.x !== b.props[i].x || !!q.searched !== !!b.props[i].searched)) return 'laid again otherwise than it stood';
  if (run.heroes.some(h => h.alive !== false && !h.ally && G.heroes[h.name] && !X.run.heroes.some(q => q.name === h.name && Math.hypot(q.x - h.x, q.y - h.y) < .02))) return 'somebody was not put back where they stood';
  const f = F.filmStart(X.def, X.run, X.g, view()); let secs = 0; while (F.FM.on && secs < 60){ F.filmTick(1/30); secs += 1/30; if (f.R.overlay) f.R.overlay(pen(), (x, y) => [(x - y)*16, (x + y)*8], secs, 402, 700); }
  return secs > 59 ? 'never ended the second time' : JSON.stringify(G) !== was ? 'the guild was changed by watching it again' : null; }
/* a contract as it stands, everything that is not a function */
function snap(o){ const seen = new WeakSet(); return JSON.stringify(o, (k, v) => { if (typeof v === 'function') return undefined; if (v && typeof v === 'object'){ if (seen.has(v)) return '~'; seen.add(v); if (v instanceof Set) return [...v]; if (v instanceof Map) return [...v]; if (ArrayBuffer.isView(v)) return Array.from(v).join(''); } return v; }); }
const pen = () => new Proxy({}, {get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({width: 1}) : /create.*Gradient/.test(String(k)) ? () => ({addColorStop(){}}) : () => {}, set: (t, k, v) => (t[k] = v, true)});
function playOn(F, def, run){ const g = {clock: 0}, before = snap(run), f = F.filmStart(def, run, g, view()); let secs = 0; const S = (x, y) => [(x - y)*16, (x + y)*8];
  while (F.FM.on && secs < 60){ F.filmTick(1/30); secs += 1/30; const R = f.R; for (const h of R.heroes) if (!Number.isFinite(h.x + h.y)) throw new Error('somebody walked nowhere'); if (R.overlay) R.overlay(pen(), S, secs, 402, 700); for (const st of R.stage) st.draw(pen(), ...S(st.x, st.y), secs, {}); }
  return {secs, same: before === snap(run), seen: F.seenOf(g).includes(def.id)}; }
/* the contracts they are played on: each film where its own moment comes, the last one also left alone and compared */
const CASES = [{site: 'sexton', kind: 'relic', s: 1, ids: ['f4'], lair: 'f1'}, {site: 'hollowoak', kind: 'rescue', s: 2, ids: ['f2']}, {site: 'gallows', kind: 'none', s: 2, ids: ['f5', 'f3'], twin: true},
  {site: 'brackley', kind: 'escort', s: 3, ids: ['f6']}, {site: 'bell', kind: 'escort', s: 3, ids: ['f9']}, {site: 'millrace', kind: 'none', s: 7, ids: ['f10', 'f7']}, {site: 'sexton', kind: 'none', s: 1, ids: ['f8'], o: {gen: 7}}];
export async function live(broken){
  const out = [], bad = (w, m) => out.push({area: 'film moments', sev: 'error', text: `film moments, ${w}: ${m}`, where}), {run: Q, film: F, again: A} = await load(), argv = process.argv; process.argv = [argv[0], 'x']; const {questRun} = await import('../questtest.mjs'); process.argv = argv;
  const {SITES} = await import('../../src/sim/realm.js'), L = new Map(F.filmsOf().map(f => [f.id, f])), GU = await import('../../src/sim/guild.js'), G = GU.newGuild(); GU.startOf(G, SITES[0], Object.keys(G.heroes));      /* (as any guild that has set out once) */ let played = 0, len = [], big = 0;
  const see = (def, run, C) => { const note = A.filmNote(def.id, run, {clock: 0}); if (!note) bad(def.id, 'left no note to watch it again by'); else if (!broken){ big = Math.max(big, JSON.stringify(note).length); const w = layAgain(A, F, note, run, G); if (w) bad(def.id, `${w} (${C.site})`); if (big > 16000) bad(def.id, `its note is ${big} letters long`); }
    const r = playOn(F, broken ? Object.assign({}, def, {make(f, q, g){ def.make(f, q, g); q.heroes[0].hp -= 1; }}) : def, run); played++; len.push(r.secs); if (!r.same) bad(def.id, `the contract was not left as it was (${C.site})`); if (!r.seen) bad(def.id, 'played to its end and not kept as seen'); if (r.secs < 6 || r.secs > 30) bad(def.id, `${Math.round(r.secs)} seconds long`); };
  for (const C of broken ? CASES.slice(0, 1) : CASES){ const site = SITES.find(q => q.id === C.site), run = questRun(site, C.kind, C.s, C.o), left = new Set(C.ids), g = {clock: 0}; let lair = C.lair;
    const go = (r, watch) => { while (!r.result && r.t < 9000 && (watch ? C.twin || left.size || lair : true)){ Q.step(r); if (!watch || r.inFight || r.tick % 5) continue;
      for (const id of left) if (L.get(id).when(r, g)){ left.delete(id); see(L.get(id), r, C); }
      if (lair){ const m = r.foes.find(f => f.boss && f.alive); if (m && r.heroes.some(h => !h.downed && h.alive !== false && Math.hypot(h.x - m.x, h.y - m.y) < 14)){ see(L.get(lair), r, C); lair = null; } } } };
    go(run, true); for (const id of left) bad(id, `its moment never came (${C.site})`); if (lair) bad(lair, `never near a master (${C.site})`);
    if (C.twin){ const b = questRun(site, C.kind, C.s, C.o); go(b, false); if (snap(run) !== snap(b)) bad('the same ending', `a contract watched ends another way than one nobody watched (${C.site})`); } }
  if (!out.length) out.push({area: 'film moments', where, sev: 'info', text: `Film moments: ${played} played on real contracts, ${Math.round(Math.min(...len))} to ${Math.round(Math.max(...len))} seconds, each contract left as it was and one ending the same as its twin; each laid and played again from its note, ${Math.round(big/1000)} KB at most.`}); return out; }
export async function canary(){ return (await live(true)).some(f => f.sev === 'error' && /not left as it was/.test(f.text)) ? null : 'A film that writes on the contract was not caught.'; }
