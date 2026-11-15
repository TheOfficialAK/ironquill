/* Sound and music (iq-m5-283), held by data and sim checks (no browser; the real game is tools/sound283.cjs).
   - static: SETTINGS carries MUSIC, EFFECTS and VOLUME, and the handbook has a Sound page; the switches have tips
   - data: the engine and the composer load and run with no AudioContext and never throw (a stub offline context stands
     in); every place (the Quarter's four stages, every town, the road and the map in every country, every dungeon
     setting and kind, a lair, every camp, the start page) maps to a score of its own, each with its own signature;
     every effect kind has a recipe, and every event the view ingests has an entry in audio/hear.js
   - sim: a contract played with the cues read every step, and the same contract played without, step to the same state
     (sound reads the run and writes nothing); the switches kept in the save survive a round trip
   Run on its own: node tools/police/sound283.mjs */
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
import { stubCanvas } from './lush191stub.mjs';      // a working canvas stub while this check runs, restored after (so no check depends on another's order, iq-m5-209)

/* an OfflineAudioContext-shaped stub that records nothing and never throws: proves the engine needs no real audio */
function stubCtx(){ const node = () => { const n = new Proxy({}, {get(o, k){ if (k in o) return o[k]; if (k === 'gain' || k === 'frequency' || k === 'delayTime' || k === 'detune' || k === 'Q' || k === 'threshold' || k === 'knee' || k === 'ratio' || k === 'attack' || k === 'release' || k === 'pan') return param();
    if (k === 'connect' || k === 'disconnect' || k === 'start' || k === 'stop') return () => {}; if (k === 'buffer' || k === 'type' || k === 'loop' || k === 'loopStart' || k === 'playbackRate') return o[k]; return o[k] = () => {}; }, set(o, k, v){ o[k] = v; return true; }}); return n; },
    param = () => ({value: 0, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){}, setTargetAtTime(){}, cancelScheduledValues(){}, connect(){}});
  return {currentTime: 0, sampleRate: 44100, state: 'running', destination: node(), createGain: node, createOscillator: node, createBiquadFilter: node, createDelay: node, createDynamicsCompressor: node, createStereoPanner: node,
    createBufferSource: () => Object.assign(node(), {playbackRate: param()}), createBuffer: (c, n, sr) => ({getChannelData: () => new Float32Array(n), length: n, sampleRate: sr}), resume: () => Promise.resolve(), suspend: () => Promise.resolve()}; }

export async function data(){ const out = [], undo = stubCanvas(); try {
  const E = await imp('src/audio/engine.js'), V = await imp('src/audio/voices.js'), SC = await imp('src/audio/scores.js'), C = await imp('src/audio/composer.js'), SO = await imp('src/audio/sound.js'), H = await imp('src/audio/hear.js'), W = await imp('src/sim/world.js'), ST = await imp('src/sim/settings.js');
  // no AudioContext at all: every call does nothing, nothing throws
  const hadAC = globalThis.AudioContext; try { delete globalThis.AudioContext; delete globalThis.webkitAudioContext;
    for (const fn of ['unlock', 'applyLevels', 'setHidden', 'live', 'now']) if (typeof E[fn] === 'function') try { E[fn](false); } catch (e) { out.push(F('error', 'sound', `audio/engine.js ${fn}() threw with no AudioContext: ${e.message}`, 'src/audio/engine.js', 'Every call is a no-op where there is no AudioContext (Node, old browsers).')); }
    try { SO.soundInit(); SO.soundFrame({mode: 'realm', guild: {clock: 0, realm: {}}, region: 'vellmarch'}); SO.soundHear(null); SO.soundTap(); } catch (e) { out.push(F('error', 'sound', `audio/sound.js threw with no AudioContext: ${e.message}`, 'src/audio/sound.js', 'Never throws and never blocks the game where there is no AudioContext.')); } }
  finally { if (hadAC) globalThis.AudioContext = hadAC; }
  // the engine and the composer run against a stub context without throwing, and a score schedules notes
  try { const ctx = stubCtx(), G = E.buildGraph(ctx), PK = new Proxy({}, {get: (o, id) => SO.PLACE_KIND[id] || {region: 'vellmarch', kind: 'town'}});
    for (const el of V.ELEMENTS) V.sound(G, 'spell', 0, 1, {el}, null); for (const k of V.FX_KINDS) V.sound(G, k, 0, 1, {style: 'slash', ground: 'stone', rar: 'leg', el: 'fire'}, null);
    E.A.offline = true; let scheduled = 0; try { for (const key of ['start', 'town:town:day', 'dun:crypt:fight', 'lair:giant']){ const p = new C.Player(G, key, SC.specFor(key, PK)); p.start(0, 1); p.setDanger(.6); p.dz = .6; E.A.notes = 0; for (let i = 0; i < 40; i++) p.schedule(100); scheduled += E.A.notes; } } finally { E.A.offline = false; }
    if (!scheduled) out.push(F('error', 'sound', 'the composer scheduled no notes against a stub context.', 'src/audio/composer.js'));
  } catch (e) { out.push(F('error', 'sound', `the engine or composer threw against a stub context: ${e.message}`, 'src/audio/engine.js')); }
  // under the screensaver it is silent (the user, 13 Nov): the score's level 0, and its bars let pass with no note scheduled
  if (E.SOUND.saverDuck !== 0) out.push(F('error', 'sound', `the score under the screensaver is at ${E.SOUND.saverDuck}, not silent.`, 'src/audio/engine.js', 'Under the screensaver the score goes fully silent, as the effects do (the user, 13 Nov).'));
  try { const G = E.buildGraph(stubCtx()), p = new C.Player(G, 'town:town:day', SC.specFor('town:town:day', new Proxy({}, {get: () => ({region: 'vellmarch', kind: 'town'})}))); p.start(0, 1); const n0 = E.A.notes, b0 = p.bar; p.skip(60);
    if (E.A.notes !== n0) out.push(F('error', 'sound', 'Player.skip scheduled notes; under the screensaver nothing should be scheduled.', 'src/audio/composer.js'));
    if (p.bar <= b0 || p.at < 60) out.push(F('error', 'sound', 'Player.skip did not move the score on to the clock, so it would burst on waking.', 'src/audio/composer.js')); }
  catch (e) { out.push(F('error', 'sound', `Player.skip threw: ${e.message}`, 'src/audio/composer.js')); }
  // every place maps to a score of its own (a distinct signature)
  const PK = Object.fromEntries(W.PLACES.map(P => [P.id, {region: P.region, kind: P.kind}])), keys = new Set(), sigs = new Map(), add = k => { keys.add(k); const s = SC.signature(k, PK); if (sigs.has(s) && sigs.get(s) !== k) return [k, sigs.get(s)]; sigs.set(s, k); return null; };
  const clash = [];
  for (let st = 0; st < 4; st++) for (const n of ['day', 'night']){ const c = add(`quarter:${st}:${n}`); if (c) clash.push(c); }
  for (const P of W.PLACES) for (const n of ['day', 'night']){ const c = add(`town:${P.id}:${n}`); if (c) clash.push(c); }
  const regions = ['vellmarch', 'heartland', 'gloamfen', 'cinder', 'frostspine', 'fells', 'rimefields', 'deepweald'];
  for (const r of regions){ add('realm:' + r); add('road:' + r); }
  for (const set of Object.keys(ST.SETTINGS)){ const dk = set === 'fells' ? 'fellsdeep' : set; if (SC.DUNGEON[dk]){ add('dun:' + dk); add('lair:' + dk); } }
  for (const k of ['crypt', 'barrow', 'tower', 'abbey', 'mine', 'gate', 'den', 'dig', 'cave']) add('dun:' + k);
  for (const c of ['road', 'forward', 'deep']) add('camp:' + c); add('start');
  // every key resolves to a spec with a mode and a tune
  for (const k of keys){ const sp = SC.specFor(k, PK); if (!sp || !sp.mode || !SC.MODES[sp.mode]) out.push(F('error', 'sound', `the score "${k}" has no mode.`, 'src/audio/scores.js')); if (!sp.words) out.push(F('error', 'sound', `the score "${k}" has no description.`, 'src/audio/scores.js')); }
  // every dungeon setting has a score (unique per the 13 Nov rule)
  for (const set of Object.keys(ST.SETTINGS)){ const dk = set === 'fells' ? 'fellsdeep' : set; if (!SC.DUNGEON[dk]) out.push(F('error', 'sound', `the dungeon setting "${set}" has no score.`, 'src/audio/scores.js', 'Every setting maps to a score of its own.')); }
  if (clash.length > 2) out.push(F('error', 'sound', `${clash.length} places share a score with another (e.g. ${clash[0].join(' = ')}): each place should sound like itself.`, 'src/audio/scores.js'));
  // every event the view ingests has an entry in hear.js (or a stated silence); every effect kind is real
  const src = await import('node:fs').then(fs => fs.readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8'));
  const types = new Set([...src.matchAll(/e\.type === '([a-z_]+)'/g)].map(m => m[1]));
  for (const t of types){ if (!(t in H.EVENT_SOUND)) out.push(F('error', 'sound', `the view draws the event "${t}" but audio/hear.js has no entry for it (sound it or mark it silent).`, 'src/audio/hear.js', 'Every event view/world.js ingests has an entry.')); }
  for (const t of Object.keys(H.EVENT_SOUND)){ const c = H.EVENT_SOUND[t]({type: t, sid: 'k_cleave', rar: 'leg', out: 'courage', drop: {rar: 'leg'}}); if (c && !V.FX[c.k]) out.push(F('error', 'sound', `audio/hear.js sends "${t}" to the effect "${c.k}", which audio/voices.js has no recipe for.`, 'src/audio/voices.js')); }
  for (const k of Object.values(H.SHOT_SOUND)) if (!V.FX[k.k]) out.push(F('error', 'sound', `a shot sends "${k.k}", which has no recipe.`, 'src/audio/voices.js'));
  } finally { undo(); } return out; }

export async function statics(){ const out = [], fs = await import('node:fs'), undo = stubCanvas(); try {
  const hud = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'), saver = fs.readFileSync(new URL('../../src/view/saver.js', import.meta.url), 'utf8');
  if (!/SOUND_SWITCH/.test(saver)) out.push(F('error', 'sound', 'view/saver.js does not export SOUND_SWITCH.', 'src/view/saver.js'));
  if (!/music:.*S\.music/.test(saver) || !/fx:.*S\.fx/.test(saver) || !/vol:/.test(saver)) out.push(F('error', 'sound', 'view/saver.js settingsOf does not read the music, fx and vol settings.', 'src/view/saver.js'));
  for (const k of ['MUSIC', 'EFFECTS', 'VOLUME']) if (!hud.includes(`'${k}'`) && !hud.includes(`"${k}"`)) out.push(F('error', 'sound', `SETTINGS has no ${k} control.`, 'src/view/hud.js'));
  const T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  for (const key of ['soundMusic', 'soundFx', 'soundVol']){ const t = T.tipOf ? T.tipOf(key) : (await imp('src/view/tips.js')).TIPS[key]; if (!t) out.push(F('error', 'sound', `the setting "${key}" has no tip.`, 'src/view/tips.js')); }
  if (!HB.HANDBOOK.find(p => p.id === 'sound')) out.push(F('error', 'sound', 'the handbook has no Sound page.', 'src/view/handbook.js'));
  if (HB.pageFor('soundMusic') !== 'sound') out.push(F('error', 'sound', 'the MUSIC tip does not link to the Sound page.', 'src/view/handbook.js'));
  } finally { undo(); }
  // sw.js has the audio files in its shell
  const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); for (const f of ['engine', 'voices', 'scores', 'composer', 'hear', 'sound']) if (!sw.includes(`src/audio/${f}.js`)) out.push(F('error', 'sound', `sw.js SHELL is missing src/audio/${f}.js.`, 'sw.js'));
  return out; }

/* a running hash of a run's state, tick by tick (the sim check and its canary, tools/police/canaries.mjs) */
export const fold = (h, t) => { for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0; return h; };
export async function sim(o = {}){ const out = [], R = await imp('src/sim/run.js'), SO = await imp('src/audio/sound.js'), H = await imp('src/audio/hear.js');
  // a contract played with the cues read every step steps to the same state as one played without: sound reads, never writes
  const sig = r => r.heroes.map(h => h.x.toFixed(5) + ',' + h.y.toFixed(5) + ',' + h.hp + ',' + (h.alive !== false)).join('|') + ' ' + r.slain + ' ' + r.gold + ' ' + r.floorIdx + ' ' + r.tick;
  // (every tick's state folded into one running hash, not only the last tick's: a nudge the sim later erases, such as
  // the party set out anew at a floor's foot, still shows; iq-m5-289, the canary found a nudge the end no longer saw)
  for (const seed of o.seeds || [7, 41, 1856]){ const a = R.newRun({seed}), b = R.newRun({seed}); let sa = 0, sb = 0;
    for (let i = 0; i < (o.ticks || 4000) && !a.result; i++){ R.step(a); H.cuesOf(a, []); H.dangerOf(a); H.lairOf(a); SO.soundHear(a); sa = fold(sa, sig(a)); }
    for (let i = 0; i < (o.ticks || 4000) && !b.result; i++){ R.step(b); sb = fold(sb, sig(b)); }
    if (sa !== sb) out.push(F('error', 'sound', `reading the cues changed a contract (seed ${seed}): the sim must play the same with sound on or off.`, 'src/audio/hear.js', 'Sound reads the run and its events; it writes to neither.')); }
  // the switches kept in the save survive a round trip
  const SV = await imp('src/view/saver.js'); const g = {settings: {}}; SV.setSetting(g, 'music', false); SV.setSetting(g, 'fx', true); SV.setSetting(g, 'vol', 3);
  const g2 = JSON.parse(JSON.stringify(g)), s = SV.settingsOf(g2); if (s.music !== false || s.fx !== true || s.vol !== 3) out.push(F('error', 'sound', 'the sound switches did not survive a save round trip.', 'src/view/saver.js'));
  const d = SV.settingsOf({settings: {}}); if (!d.music || !d.fx) out.push(F('error', 'sound', 'sound is not on by default.', 'src/view/saver.js', 'MUSIC and EFFECTS are on by default.'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await data(), ...await statics(), ...await sim()]; for (const f of all) console.log(f.sev, f.text); console.log(all.filter(f => f.sev === 'error').length, 'errors'); }
