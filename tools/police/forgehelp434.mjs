// The forge from a hero (434; the user, 25 Dec: "rework how forge forges items and explain how it works clearly if it's
// worth using the forge for anything"): the page FOR A HERO lists every job that would help them. The policing's pass:
//   data   what can be done stands first, then by gain; a job shown as ready is taken by the forge as it stands, and
//          once done the hero gains what the page said; a job that waits says why; reading the page changes nothing;
//          what the Steward does by himself follows the Purse
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), AREA = 'the forge from a hero (434)', AT = 'src/view/forgehelp.js forgeHelp';
async function mods(){ return {G: await imp('src/sim/guild.js'), I: await imp('src/sim/items.js'), R: await imp('src/sim/rng.js'), FG: await imp('src/sim/forge.js'), H: await imp('src/view/forgehelp.js'), ST: await imp('src/sim/sets.js'), RN: await imp('src/sim/run.js')}; }
/* a guild with a tier III forge, a smith and heroes of level 40 in middling gear, one of it epic and one with a free socket */
function guild(M, rich){ const g = M.G.newGuild(), r = M.R.rng(434); g.rooms = Object.assign({}, g.rooms, {forge: 3}); g.gold = rich ? 1e7 : 5; g.materials = rich ? {scrap: 99, dust: 99, essence: 99, ember: 99, down: 9} : {}; M.FG.fixForge(g).journeyman = true; M.FG.fixRoll(g).oathwall = {v: .3, from: 'x', day: 1};
  M.ST.fixSets(g); M.H.whoDoesWhat(g); M.FG.fixComm(g);
  g.gems = [{id: 'a', k: 'ruby', t: 1}, {id: 'b', k: 'sapphire', t: 0}];
  for (const h of Object.values(g.heroes)){ h.lv = 40; h.gear = M.I.starterKit(r, h.cls, 36); for (const s in h.gear){ const it = h.gear[s]; if (it && s !== 'weapon') h.gear[s] = M.I.makeItem(r, 34, 0, s === 'helm' ? 'epi' : 'rar', {slot: it.slot || s, kind: it.kind}); } if (h.gear.chest) h.gear.chest.sockets = [null]; }
  return g; }
/* do one ready job on its own copy of the guild and read the hero again: the words of what went wrong, or null */
function doJob(M, raw, n, id, bad){ const g = JSON.parse(raw), q = M.H.forgeHelp(g, n).find(o => o.id === id); if (!q) return 'is not on the page of the same guild'; if (['new', 'comm', 'reforge'].includes(q.k)) return null;
  const h = g.heroes[n], sl = q.sl, was = JSON.parse(JSON.stringify(h.gear[sl])), r = q.k === 'gem' ? M.FG.setGem(g, q.it, q.gem) : ['renew', 'seal'].includes(q.k) ? null : M.FG.order(g, q.k, q.it, {who: n, pid: q.pid}); if (r) return `is shown as ready, yet the forge answers "${r}"`;
  if (q.hours) M.FG.forgeTick(g, 1e7, []); if (q.k === 'socket') M.FG.setGem(g, h.gear[sl], M.FG.bestGemFor(g, h.cls, h.gear[sl])); if (q.ward) return h.gear.chest.lining ? null : 'left no lining';
  const now = h.gear[sl]; h.gear[sl] = was; const got = M.RN.fitGain(h, now, sl).gain + (bad || 0); return Math.abs(got - q.gain) > .0005 ? `promises ${(q.gain*100).toFixed(2)}% and gives ${(got*100).toFixed(2)}%` : null; }
export async function data(){ const out = [], err = t => out.push(F('error', AREA, t, AT)), M = await mods(), g = guild(M, true), kinds = new Set();
  for (const n of Object.keys(g.heroes)){ const raw = JSON.stringify(g), J = M.H.forgeHelp(g, n); if (JSON.stringify(g) !== raw) err('Reading the page changes the guild.');
    if (!J.length) err(`Nothing would help ${n}, in middling gear with a full purse.`); let shut = false, last = Infinity;
    for (const q of J){ kinds.add(q.k); const v = q.span ? q.span.hi/2 : q.gain; if (q.why) { if (!shut) last = Infinity; shut = true; } else if (shut) err(`${q.id} can be done, yet stands under one that cannot.`); if (v > last + 1e-9) err(`${q.id} helps more than the job above it.`); last = v;
      if (!q.now || !q.then || !q.cta || !q.does) err(`${q.id} is missing its words.`); if (!q.why){ const w = doJob(M, raw, n, q.id); if (w) err(`${q.id} for ${n} ${w}.`); } } }
  for (const k of ['temper', 'socket', 'gem', 'reforge', 'imprint', 'line', 'new']) if (!kinds.has(k)) err(`No hero of the test guild is offered ${k}.`);
  { const p = guild(M, false), J = M.H.forgeHelp(p, Object.keys(p.heroes)[0]); for (const q of J) if (!q.why && q.k !== 'gem') err(`${q.id} is offered to a guild with 5 gold.`); if (!J.some(q => /^Short of /.test(q.why || ''))) err('A poor guild is not told what it is short of.'); }
  { g.charter = Object.assign({}, g.charter, {purse: 'Save', saveForge: false}); const a = M.H.whoDoesWhat(g)[0]; g.charter.purse = 'Arm'; const b = M.H.whoDoesWhat(g)[0]; if (a === b || !/nothing/.test(a)) err('What the Steward does at the forge does not follow the Purse.'); }
  return out; }
/* a page that promises more than the forge gives must be caught */
export async function canary(){ const M = await mods(), g = guild(M, true), n = Object.keys(g.heroes)[0], raw = JSON.stringify(g), q = M.H.forgeHelp(g, n).find(o => o.k === 'temper' && !o.why); return !!q && !doJob(M, raw, n, q.id) && !!doJob(M, raw, n, q.id, -.01); }
