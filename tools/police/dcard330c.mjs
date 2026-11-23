// The dungeon's card, the night's camp and the two clocks (iq-m5-330c; the user's live game, 23 Nov, a Grade III Rift).
//   data   every modifier the Heat dial, the ladder or a Rift can lay has plain words for the card (sim/heat.js MOD_SHORT);
//          every weather below ground has its cause and effect (view/dungeoncard.js WX_CARD); the card at its fullest
//          (a Rift, the weather, a night, a Deathmark) has a tip with a HOW on every line, never a count of floors, and
//          passes the language engine's word rules
//   static the realm's clock and the contract's are held by the same gates and run at the same pace (main.js hallTime and
//          the run's accumulator: paused, a catch-up, a decision card, the cloud's gate; both by campPace), and the
//          cloud's gate never holds the game once signed in this session (src/net/cloud.js)
//   sim    real contracts played into a night inside: the camp is on the party's own side, never back over a span, a
//          chasm or a puzzle it crossed (sim/dungeoncamp.js sideFrom), and nobody walks over one on the way to bed
//   canary a modifier with no words and a camp across a chasm must be caught
import fs from 'fs';
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'dungeon card';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/view/dungeoncard.js'));
  const H = await imp('src/sim/heat.js'), DC = await imp('src/view/dungeoncard.js'), TR = await imp('src/sim/trip.js'), TIP = await imp('src/view/tips.js'), LG = await imp('tools/police/language.mjs');
  for (const k of [...H.ALL_MODS, ...Object.keys(H.RIFT_OWN)]) if (!H.MOD_SHORT[k]) err(`the modifier ${k} has no plain words for the dungeon's card.`, 'src/sim/heat.js');
  for (const k of Object.keys(TR.WEATHER_NAME)) if (k !== 'clear' && !DC.WX_CARD[k]) err(`the weather below ground "${k}" has no cause and effect on the dungeon's card.`);
  for (const k of ['rain', 'snow', 'wind']) if (!DC.wxCardLine({k})) err(`the sky's "${k}" has no line below ground.`);
  for (const k of Object.keys(DC.WX_CAUSE)) if (!DC.wxEffects(k).length) err(`the weather below ground "${k}" does nothing the card can say (sim/run.js wxMods).`);
  const worst = {grade: 3, floorIdx: 2, t: 1018, deathmarkOn: true, d: {lastFloor: false}, heat: {n: 3, rift: true, mods: ['aura:rot', 'fortified', 'hollow']}, weather: {k: 'flood'}, busy: {kind: 'night', phase: 'pitch'}, slain: 71};
  const lines = DC.cardLines(worst);
  for (const L of lines){ const t = TIP.tipOf(L.tip); if (!t || !t.how) err(`the card's line "${L.text || 'the master'}" opens no tip with a HOW (${L.tip}).`);
    if (L.text){ if (/\bof\s+\d+\b|\bfloors? left\b|\d+\s+floors\b/i.test(L.text)) err(`the card's line "${L.text}" counts the floors.`);
      for (const R of LG.wordFaults(L.text)) err(`the card's line "${L.text}" breaks the word rule ${R.id}.`); } }
  const want = ['GRADE III', 'FLOOR 3', 'INSIDE', 'deeper: a Deathmark fight', 'A Hollow Rift', 'flooded', 'camp', 'foes slain'];
  for (const w of want) if (!lines.some(L => (L.text || '').includes(w))) err(`the card at its fullest has no line with "${w}".`);
  if (!out.length) out.push(F('info', AREA, `the dungeon's card: ${Object.keys(H.MOD_SHORT).length} modifiers and ${Object.keys(DC.WX_CARD).length} weathers in plain words, ${lines.length} lines at its fullest, each with its tip.`, 'src/view/dungeoncard.js'));
  return out; }

export async function stat(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || 'src/main.js'));
  const M = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'), C = fs.readFileSync(new URL('../../src/net/cloud.js', import.meta.url), 'utf8');
  const ht = (M.match(/function hallTime\(\)\{[\s\S]*?\n\}/) || [''])[0], ret = (ht.match(/if \(([^)]*)\) return;/) || [])[1] || '', acc = (M.match(/\n\s*if \(L && ([^\n]*?)\) acc \+= ([^;]*);/) || []);
  if (!ht || !acc[1]) out.push(setupFail(AREA, 'hallTime or the run\'s accumulator not found in main.js.', 'src/main.js'));
  else { for (const gate of ['paused', 'catchUp', 'hud.deciding', 'cloud.gate']) if (ret.includes(gate) && !acc[1].includes(gate)) err(`the realm's clock waits on ${gate} but the contract's does not: the two clocks part.`);
    if (!/campPace\(\)/.test(acc[2]) || !/advance\(d \* \(speed \|\| 0\) \* PACE \* k\)/.test(ht) || !/const k = campPace\(\)/.test(ht)) err('the realm\'s clock and the contract\'s are not both run at campPace (a night inside: both four times faster together).'); }
  const gate = (C.match(/get gate\(\)\{[\s\S]*?\n  \}/) || [''])[0];
  if (!/this\.had && \(this\.mode === 'connecting'/.test(gate)) err('the cloud\'s gate can hold the game on a reconnect after signing in (the realm\'s clock stood while a contract played on).', 'src/net/cloud.js');
  if (!out.length) out.push(F('info', AREA, 'both clocks: the same gates and the same pace; the cloud never holds the game once signed in.', 'src/main.js'));
  return out; }

/* the camp's spot against the side the leader stood on as the night began */
export function onSide(DCm, run, N, L){ const S = DCm.sideFrom(run, L.x, L.y); return S[Math.floor(N.y)*run.d.W + Math.floor(N.x)] >= 0; }

export async function sim(o = {}){
  const out = [], err = t => out.push(F('error', AREA, t, 'src/sim/dungeoncamp.js'));
  const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), DCm = await imp('src/sim/dungeoncamp.js');
  const sites = RL.SITES.filter(s => !s.dyn && s.grade >= 3 && s.grade <= 6 && TR.grandOf(s)).slice(0, o.quick ? 2 : 5); let nights = 0, crossed = 0;
  for (const [i, site] of sites.entries()) for (const k of o.quick ? [0] : [0, 1]){ const seed = 7300 + i*41 + k*13, opts = RO.realOpts(site, seed, 3);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(Object.assign({}, opts, {seed, party, clock0: 1800*20/24})); let cur = null, X = null, start = null;
    while (!run.result && run.t < (o.quick ? 9000 : 16000)){ R.step(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null;
      if (N && !cur){ cur = N; nights++; const L = run.heroes.find(h => h.alive && !h.downed) || run.heroes[0]; X = DCm.crossCells(run); start = new Map(run.heroes.map(h => [h.id, X[Math.floor(h.y)*run.d.W + Math.floor(h.x)]]));
        if (!onSide(DCm, run, N, {x: N.lx != null ? N.lx : L.x, y: N.ly != null ? N.ly : L.y})) err(`${site.name} (seed ${seed}), floor ${run.floorIdx + 1}: the night's camp is on the far side of a span, a chasm or a puzzle from where the party stood.`); }
      if (N && (N.phase === 'go' || N.phase === 'pitch')) for (const h of run.heroes){ if (!h.alive || h.downed || h.carried) continue; const on = X[Math.floor(h.y)*run.d.W + Math.floor(h.x)]; if (on && !start.get(h.id)){ crossed++; start.set(h.id, 1);
        err(`${site.name} (seed ${seed}), floor ${run.floorIdx + 1}: ${h.name} walked back over a span, a chasm or a puzzle on the way to the night's camp.`); } }
      if (!N) cur = null; } }
  if (!nights) out.push(setupFail(AREA, 'no night was camped inside a dungeon to look at.', 'src/sim/dungeoncamp.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `the night's camp: ${nights} nights inside, every camp on the party's own side, nobody back over a crossing to reach it.`, 'src/sim/dungeoncamp.js'));
  return out; }

/* the lair door's card only at the lair's door (iq-m5-330c, the user: it came up on floor 4 in a room with a key on a
   pedestal, nowhere near the lair): real contracts played to the door; when run.door begins, the leader stands within a
   few paces of a doorway of the master's room, and every hero standing is gathered by it (or the wait ran out) */
export async function door(o = {}){
  const out = [], err = t => out.push(F('error', AREA, t, 'src/sim/run.js'));
  const R = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'), RL = await imp('src/sim/realm.js'), DCm = await imp('src/sim/dungeoncamp.js');
  const sites = RL.SITES.filter(s => !s.dyn && s.grade >= 3 && s.grade <= 5).slice(0, o.quick ? 3 : 8); let doors = 0, far = 0;
  for (const [i, site] of sites.entries()){ const seed = 8100 + i*37, opts = RO.realOpts(site, seed, 3);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level + 4}));
    const run = R.newRun(Object.assign({}, opts, {seed, party})); let seen = false;
    while (!run.result && run.t < (o.quick ? 7000 : 12000)){ R.step(run);
      if (run.door && !seen){ seen = true; doors++; const d = run.d, ri = d.rooms.findIndex(q => q.type === 'boss'), ms = DCm.mouthsOf(d, ri).map(m => [m % d.W + .5, ((m / d.W) | 0) + .5]);
        const up = run.heroes.filter(h => h.alive && !h.downed), dist = h => Math.min(...ms.map(([x, y]) => Math.hypot(h.x - x, h.y - y)));
        const L = up.slice().sort((a, b) => dist(a) - dist(b))[0], dl = L ? dist(L) : 99, worst = Math.max(...up.map(dist));
        if (dl > R.DOOR_GATHER.out + 2.2){ far++; err(`${site.name} (seed ${seed}), floor ${run.floorIdx + 1}: the lair door's card began with the party ${dl.toFixed(1)} paces from the lair's door.`); }
        else if (worst > R.DOOR_GATHER.r + R.DOOR_GATHER.out + 3 && run.t - (run.toDoorT || 0) < R.DOOR_GATHER.most - 1) err(`${site.name} (seed ${seed}): the card began with a hero ${worst.toFixed(1)} paces off, not gathered at the door.`);
        run.doorPick = 'in'; } } }
  if (!doors) out.push(setupFail(AREA, 'no lair door was reached to look at.', 'src/sim/run.js'));
  if (!out.some(f => f.sev === 'error')) out.push(F('info', AREA, `the lair door: ${doors} doors reached, the card each time with the party gathered at the master's doorway.`, 'src/sim/run.js'));
  return out; }

export async function canary(){
  const out = [], H = await imp('src/sim/heat.js'), DCm = await imp('src/sim/dungeoncamp.js');
  // a modifier with no words
  const k = 'mod:dark', was = H.MOD_SHORT[k]; delete H.MOD_SHORT[k]; const r = await data(); H.MOD_SHORT[k] = was;
  if (!r.some(f => f.sev === 'error' && /mod:dark/.test(f.text))) out.push(F('error', 'canary', 'the dungeon card: a modifier with no words was not caught.', 'tools/police/dcard330c.mjs'));
  // a camp across a chasm: a floor of 12 by 5, a chasm down column 6 with a span; the leader at 2,2, the camp at 9,2
  const W = 12, Hh = 5, tiles = new Uint8Array(W*Hh).fill(1), chasm = new Uint8Array(W*Hh), bridge = new Uint8Array(W*Hh);
  for (let y = 0; y < Hh; y++){ chasm[y*W + 6] = 1; } bridge[2*W + 6] = 1; chasm[2*W + 6] = 0;
  const run = {d: {W, H: Hh, tiles, chasm, bridge, thin: bridge, block: null, puzzles: []}, gateOpen: true};
  if (onSide(DCm, run, {x: 9.5, y: 2.5}, {x: 2.5, y: 2.5})) out.push(F('error', 'canary', 'the dungeon card: a camp across a chasm from the party was not caught.', 'tools/police/dcard330c.mjs'));
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){ for (const fn of [data, stat, () => sim({quick: process.argv.includes('--quick')}), () => door({quick: process.argv.includes('--quick')}), canary]){ const r = await fn(); for (const f of r) console.log(f.sev, f.text); } }
