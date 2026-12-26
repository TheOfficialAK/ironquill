// A watched fight left and come back to (his photo of 26 Dec: a raid replay paused, the phone gone to another app; back in
// the game the replay was gone and its numbers and skill names stood over the quiet hall for good). Held without a browser:
//   text     what floats over a fight goes when its view changes hands (view/world.js forget, on), and what went by unseen
//            is not shown in a heap (jump); a fight watched as it goes keeps every number
//   routes   main.js lets it go by each way out of a replay or a watched fight, keeps a replay under SINCE YOU LEFT, and
//            notes the one watched as the game is put away, so a page ended meanwhile opens on it again
// The same steps in the real game: tools/awayfight.cjs (the tools layer). Its canary: a view that keeps its effects, and
// main.js with each route taken out in turn, must all be caught. Run on its own: node tools/police/awayfight.mjs
import { F, ROOT, read } from './lib.mjs';
const A = 'watched fights left and come back to', STORES = ['nums', 'fx', 'heldHits', 'waitHits', 'casts', 'calls', '_late'];
const ROUTES = [
  ['a replay over, or another raid begun', "raidRun = null; hud.raidLook = null; hallView.on(null)"], ['a replay opened over the hall', 'hallView.on(raidAgain ? raidRun : null)'],
  ['the hall left', "if (mode !== 'hall' && !raidAgain && hallView.nums.length + hallView.fx.length) hallView.forget()"], ['another scene watched', 'sceneRun.key = sceneKey; sceneWV.forget()'],
  ['time away over', 'if (!(v === hallView && raidAgain) && !(v === sceneWV && forcedScene)) v.forget()'], ['SINCE YOU LEFT closed', 'prev: raidRun && hud.inHall ? hud.modal : null'],
  ['a raid jumped on', 'hallView.jump(raidRun, want)'], ['a scene jumped on', 'sceneWV.jump(sceneRun, want)'], ['a raid\'s unseen steps', 'if (raidRun.tick > (raidRun.unseen || 0)){ hallView.ingest'], ['a scene\'s unseen steps', 'if (sceneRun.tick > (sceneRun.unseen || 0)){ sceneWV.ingest'],
  ['the game put away', 'noteReplay(true); save();'], ['the page opened again', '\n  replayBack();']];
const routes = src => { const out = ROUTES.filter(([, t]) => !src.includes(t)).map(([n]) => F('error', A, `main.js no longer minds a watched fight here: ${n}.`, 'src/main.js'));
  const t = src.indexOf('sceneWV.tick('); if (t < 0 || t > src.indexOf("if (mode !== 'hall' && raidAgain")) out.push(F('error', A, 'A watched scene\'s numbers age only while it is on the screen, so they pile up under a page.', 'src/main.js')); return out; };
async function text(V){ const out = [], say = m => out.push(F('error', A, m, 'src/view/world.js')), had = globalThis.document, img = globalThis.Image; globalThis.document = {createElement: () => ({getContext: () => null, style: {}})}; globalThis.Image = img || class {};
  try { const W = await import(ROOT + '/src/view/world.js'), v = new W.WorldView(), full = () => { for (const s of STORES) v[s] = [{x: 1, y: 1, t: 0}]; }, held = () => STORES.filter(s => v[s] && v[s].length); if (V) V(v);
    full(); v.on(null); if (held().length !== STORES.length) say('A view that never changed hands lets its numbers go.');
    v.on('a replay'); if (held().length) say(`A replay opens with what hung there before: ${held().join(', ')}.`); full(); v.on('a replay'); if (held().length !== STORES.length) say('A replay watched on loses its numbers.');
    v.on(null); if (held().length) say(`A replay left keeps hanging over the hall: ${held().join(', ')}.`);
    const r = {tick: 100}; full(); v.jump(r, 100 + W.JUMP - 1); if (r.unseen || held().length !== STORES.length) say('A fight watched as it goes loses its numbers.'); v.jump(r, 100 + W.JUMP); if (r.unseen !== 100 + W.JUMP || held().length) say('A fight jumped on shows what was missed in a heap.');
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; if (!img) delete globalThis.Image; } return out; }
export async function data(){ return routes(read('src/main.js')).concat(await text()); }
export async function canary(){ const src = read('src/main.js'), missed = ROUTES.filter(([, t]) => !routes(src.replace(t, '')).length).map(([n]) => n); if (!(await text(v => { v.forget = function(){ this.nums = []; }; })).length) missed.push('effects kept'); return missed.length ? 'not caught: ' + missed.join(', ') : null; }
if (process.argv[1] && process.argv[1].endsWith('awayfight.mjs')){ for (const f of await data()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
