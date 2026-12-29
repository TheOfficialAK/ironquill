/* THE STASH and THE FORGE made clear (iq-m5-334s; the menus' design signed off 25 Nov, M3 A, M4 A, M5 A): the pure part,
   which the sheets in view/hud.js draw and the policing reads. Reads only; nothing here changes the guild.
   - the stash in groups: UPGRADES FOR SOMEONE (the hero it betters, by the Steward's own reckoning), KEPT FOR A HERO
     (your choice), SET PIECES, THE REST (to sell or salvage), each filtered by a slot chip ALL · WEAPONS · ARMOUR ·
     TRINKETS;
   - the forge's pieces to work on, worn first (the Company's, then the hall's, then those away), then the stash's;
   - the forge's head line: what is on the anvil now and when it is done. */
import { gearVerdict } from '../sim/verdict.js';
import { planNow } from '../sim/gearfirst.js';
import { fitGain, fitPass } from '../sim/run.js';
import { canUse, slotFor } from '../sim/items.js';
import { wayForge } from '../sim/roomways.js';
import { fixForge, findItem, smithSpeed, tierOf, RECIPES } from '../sim/forge.js';
import { forgeFx } from '../sim/hall.js';
import { awayNames, fixCompany, heroWhere } from '../sim/company.js';
import { readyWord } from '../sim/wear.js';

export const SLOT_CHIPS = [['all', 'ALL'], ['weapons', 'WEAPONS'], ['armour', 'ARMOUR'], ['trinkets', 'TRINKETS']];
const SLOT_OF = {keepsake: 'trinkets', keepsake2: 'trinkets', keepsake3: 'trinkets', weapon: 'weapons', offhand: 'weapons', helm: 'armour', chest: 'armour', gloves: 'armour', boots: 'armour', amulet: 'trinkets', ring: 'trinkets', ring2: 'trinkets', trinket: 'trinkets'};
export const slotGroup = it => SLOT_OF[it && it.slot] || 'trinkets';
export const chipOf = k => SLOT_CHIPS.some(c => c[0] === k) ? k : 'all';
const RANK = {anc: 6, leg: 5, exa: 4, epi: 3, rar: 2, unc: 1, com: 0};
const byWorth = (a, b) => (RANK[b.rar] - RANK[a.rar]) || ((b.power || 0) - (a.power || 0));
export const first = n => String(n || '').split(' ')[0];

/* the hero a stash piece is an upgrade for: the one verdict (sim/verdict.js gearVerdict, the owner, 14 Dec: "it's either
   better or it's not"): the one the Steward's stash plan holds it for, or the first in the order gear goes it betters by
   his own measure; never a hero it only reads better for on another reckoning. plan: the Steward's (sim/gearfirst.js
   planNow): where it names the hero, only that hero is weighed, the same answer as the verdict's without reading the whole
   guild for every piece (a big stash took some 90 ms in one go) */
export function upgradeFor(G, it, plan){ if (it.keepFor) return null; const P = plan && plan.get(it.uid), h = P && !P.set && (P.k === 'held' || P.k === 'now') && !(it.forHero && G.heroes[it.forHero]) && G.heroes[P.who];
  if (h && canUse(h.cls, it, h.lv || 1)){ const F = fitGain(h, it, slotFor({cls: h.cls, gear: h.gear || {}}, it)); if (F.ok) return {name: P.who, up: F.gain}; }
  const V = gearVerdict(G, it, 'stash');
  return V && V.k === 'give' && G.heroes[V.who] ? {name: V.who, up: V.gain} : null; }
/* a piece the plan keeps for a hero at a level to come (shown under THE REST with their name, faint), or null */
export function soonFor(G, it, plan){ const W = (plan || planNow(G)).get(it.uid); return W && W.k === 'soon' && G.heroes[W.who] ? W : null; }

/* the stash's groups for a slot chip: [key, title, tip, [{it, who}]] in the design's order, the empty ones left out */
export const stashGroups = (G, chip) => fitPass(() => groupsIn(G, chip));      /* (one pass over the whole stash, as sim/gearfirst.js stashPlan: each hero read once, not once a piece) */
function groupsIn(G, chip){
  const k = chipOf(chip), out = {up: [], kept: [], sets: [], rest: []}, plan = planNow(G);
  for (const it of (G.stash || []).filter(q => k === 'all' || slotGroup(q) === k).sort(byWorth)){
    if (it.keepFor && G.heroes[it.keepFor]){ out.kept.push({it, who: it.keepFor}); continue; }
    const b = upgradeFor(G, it, plan); if (b){ out.up.push({it, who: b.name, up: b.up}); continue; }
    const sn = soonFor(G, it, plan);
    if (it.set){ out.sets.push({it, who: sn ? sn.who : null, soon: !!sn}); continue; }
    out.rest.push({it, who: sn ? sn.who : null, soon: !!sn}); }
  out.up.sort((a, b) => byWorth(a.it, b.it));
  return [['up', 'UPGRADES FOR SOMEONE', 'stashUpgrades', out.up], ['kept', 'KEPT FOR A HERO', 'keepFor', out.kept], ['sets', 'SET PIECES', 'itemSet', out.sets],
    ['rest', 'THE REST · TO SCRAP OR SELL', 'stashRest', out.rest]].filter(q => q[3].length); }
/* the count on each chip */
export function chipCounts(G){ const c = {all: (G.stash || []).length, weapons: 0, armour: 0, trinkets: 0}; for (const it of G.stash || []) c[slotGroup(it)]++; return c; }
/* how many upgrades wait (the head line) */
export const upgradesWaiting = G => fitPass(() => { const plan = planNow(G); return (G.stash || []).filter(it => upgradeFor(G, it, plan)).length; });

/* ------------------------------------------------------------------ the forge */
/* a piece's key at the forge (worn gear has no uid until it is marked) */
export const pieceKey = e => e.it.uid || e.it.fid || (e.who || '') + e.it.slot + e.it.name;
/* the pieces the forge can work on, in groups worn first: [key, title, tip, [{it, who, cls}]] (uncommon and better worn,
   rare and better in the stash, as before) */
/* the forge's WHO chip (iq-m5-334u: the WORK list ran to six pages on a big guild, and a tab never runs past two): whose
   pieces the list shows, the Company's worn pieces first by default */
export const WHO_CHIPS = [['co', 'THE COMPANY'], ['hall', 'AT THE HALL'], ['stash', 'THE STASH'], ['all', 'ALL']];
export const whoOf = k => WHO_CHIPS.some(c => c[0] === k) ? k : 'co';
/* how many pieces each WHO chip shows under a slot chip */
export function whoCounts(G, chip){ const c = {co: 0, hall: 0, stash: 0, all: 0}; for (const [k, , , L] of forgeGroups(G, chip, 'all')){ c.all += L.length; if (c[k] != null) c[k] += L.length; } return c; }
/* at the hall now: nowhere else by heroWhere, and in no squad that is out (iq-m5-393) */
const atHall = (G, n) => !heroWhere(G, n) && !((G.squads && G.squads.list) || []).some(q => q.trip && q.members.includes(n));
export function forgeGroups(G, chip, who){
  const k = chipOf(chip), away = new Set(awayNames(G)), co = new Set(fixCompany(G).members), g0 = {co: [], hall: [], away: [], stash: []};
  const keep = it => it && it.rar !== 'com' && (k === 'all' || slotGroup(it) === k);
  for (const [n, hh] of Object.entries(G.heroes)) for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket']){ const it = (hh.gear || {})[s]; if (!keep(it)) continue;
    (away.has(n) ? g0.away : co.has(n) ? g0.co : atHall(G, n) ? g0.hall : g0.away).push({it, who: n, cls: hh.cls}); }
  for (const it of G.stash || []) if (keep(it) && it.rar !== 'unc') g0.stash.push({it, who: null});
  for (const L of Object.values(g0)) L.sort((a, b) => byWorth(a.it, b.it));
  const W = who == null ? 'all' : whoOf(who);
  return [['co', 'WORN BY THE COMPANY', 'company', g0.co], ['hall', 'WORN AT THE HALL', 'forge', g0.hall], ['stash', 'IN THE STASH', 'stash', g0.stash], ['away', 'WORN BY HEROES AWAY · WAITS FOR THEM', 'forgeAway', g0.away]].filter(q => q[3].length && (W === 'all' || q[0] === W)); }
export const forgeList = (G, chip) => forgeGroups(G, chip).flatMap(q => q[3]);

const VERB = {temper: 'TEMPERING', reforge: 'REFORGING', socket: 'CUTTING A SOCKET IN', fuse: 'FUSING', forge: 'FORGING', imprint: 'IMPRINTING'};
/* a queued job's words: whose piece, by name */
export function jobName(G, j){ const at = j.fid && findItem(G, j.fid); return at && at.where !== 'stash' ? `${first(at.where)}'s ${at.it.name}` : j.name; }
/* the head line: {title, body} (what is on the anvil and when it is done, how many wait) */
export function anvilWords(G){
  const F = fixForge(G), t = tierOf(G); if (!t) return {title: 'NO FORGE YET', body: 'Raise the forge in the Guild Quarter: tier I tempers and fuses gems, II reforges and cuts sockets, III forges new pieces and imprints.'};
  const away = awayNames(G), sp = smithSpeed(G, away), FX = forgeFx(t), A = new Set(away);
  const ok = j => !j.fid || !(at => at && A.has(at.where))(findItem(G, j.fid)), working = F.queue.filter(ok).slice(0, FX.lanes), rest = F.queue.length - working.length;
  if (!F.queue.length) return {title: 'THE ANVIL IS COLD', body: `Nothing on the queue. Choose a piece below to work on${sp ? '' : '; nobody works the anvil yet'}.`};
  const j = working[0], more = rest ? ` ${rest === 1 ? 'One more job' : rest + ' more jobs'} queued.` : '';
  if (!j) return {title: 'THE ANVIL WAITS', body: `Every job is for gear out with its wearer: the forge starts when they are home.${more}`};
  if (!sp) return {title: `ON THE ANVIL: ${VERB[j.kind] || RECIPES[j.kind].name.toUpperCase()} ${jobName(G, j).toUpperCase()}`, body: `Nobody works the anvil yet: a hero on Smith duty, a journeyman or a master would.${more}`};
  const end = (G.clock || 0) + j.left/(sp*FX.fast*wayForge(G, j, findItem)), when = readyWord(G, end), two = working[1] ? ` The second hearth works ${jobName(G, working[1])}.` : '';
  return {title: `ON THE ANVIL: ${VERB[j.kind] || RECIPES[j.kind].name.toUpperCase()} ${jobName(G, j).toUpperCase()}`, body: `Done ${when.startsWith('tomorrow') ? when : 'at ' + when}.${two}${more}`}; }

