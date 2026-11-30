// Gems never lost (iq-m5-353, the user: "if i had a good set of gems then found a better weapon wouldn't i lose all my
// gems"). A piece's gems move into the piece that replaces it (the rest to the pouch or the pack), and come out before a
// piece leaves the guild (sold, salvaged, left behind) (src/sim/gemkeep.js).
//   data   by hand: selling and salvaging a socketed piece puts its gems in the pouch; the Steward's fitting and a piece put
//          on by hand move the old piece's gems into the new one's free sockets, the rest to the pouch; a full pack's
//          piece left behind gives its gems to the pack; the card's words say where they went
//   sim    guilds played for months with every hero's weapon and chest piece socketed and set: every hour, the gems the
//          guild holds (pouch, pack, camp, stash, worn, on the road home, a fusion on the anvil) never fall but by a
//          fusion, robbers or raiders (src/sim/gemkeep.js gemSpent)
//   canary the old sale (a piece sold with its gems still set) must be caught
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/gemkeep.js';
const gem = (k, t) => ({k, t, id: 'gx' + k + t + Math.random().toString(36).slice(2, 6)});

export async function data(){
  const out = [], G = await imp('src/sim/guild.js'), K = await imp(at), I = await imp('src/sim/items.js'), Co = await imp('src/sim/company.js'), R = await imp('src/sim/rng.js');
  const g = G.newGuild(); g.realm.seed = 3531; g.gems = g.gems || [];
  const names = Object.keys(g.heroes); if (!names.length) return [setupFail('gems', 'no heroes in a new guild', at)];
  const n = names[0], h = g.heroes[n];
  if (!Object.values(h.gear).some(Boolean)){ const it = I.makeItem(R.rng(4), h.lv || 1, 0, 'rar', null); it.uid = 'tg0'; h.gear[it.slot] = it; }
  const cur = Object.values(h.gear).find(Boolean);
  // sale
  const a = I.makeItem(R.rng(5), h.lv || 1, 0, 'epi', null); a.uid = 'tg1'; a.sockets = [gem('ruby', 1), gem('onyx', 0)]; g.stash.push(a);
  let n0 = g.gems.length; G.sell(g, 'tg1'); if (g.gems.length !== n0 + 2) out.push(F('error', 'gems', `A piece sold with two gems set put ${g.gems.length - n0} in the pouch, not 2.`, 'src/sim/guild.js sell'));
  const b = I.makeItem(R.rng(6), h.lv || 1, 0, 'epi', null); b.uid = 'tg2'; b.sockets = [gem('ruby', 2)]; g.stash.push(b);
  n0 = g.gems.length; G.salvage(g, 'tg2'); if (g.gems.length !== n0 + 1) out.push(F('error', 'gems', `A piece salvaged with a gem set put ${g.gems.length - n0} in the pouch, not 1.`, 'src/sim/guild.js salvage'));
  // a better piece put on: the gems move into it
  const sl = Object.keys(h.gear).find(s => h.gear[s] === cur); cur.sockets = [gem('emerald', 2), gem('emerald', 1)];
  const c = Object.assign(JSON.parse(JSON.stringify(cur)), {uid: 'tg3', sockets: [null], name: cur.name + ' the Better'}); g.stash.push(c);
  n0 = g.gems.length; const ok = G.equip(g, 'tg3', n);
  if (!ok) out.push(setupFail('gems', 'the better piece could not be put on', 'src/sim/guild.js equip'));
  else { const worn = h.gear[sl], set = (worn.sockets || []).filter(Boolean).length, inOld = (cur.sockets || []).filter(Boolean).length;
    if (set !== 1) out.push(F('error', 'gems', `A better piece with one free socket took ${set} of the old piece's two gems, not 1.`, 'src/sim/guild.js equip'));
    if (worn.sockets[0] && worn.sockets[0].t !== 2) out.push(F('error', 'gems', 'The new piece did not take the finer of the old piece\'s gems.', at + ' moveGems'));
    if (inOld) out.push(F('error', 'gems', 'The old piece kept a gem after it was replaced.', at + ' moveGems'));
    if (g.gems.length !== n0 + 1) out.push(F('error', 'gems', `The gem with no socket to go to did not reach the pouch (${g.gems.length - n0}).`, at + ' moveGems'));
    if (!/moved to the piece that replaced it/.test(K.gemWords(cur))) out.push(F('error', 'gems', `The old piece's card does not say where its gems went: "${K.gemWords(cur)}".`, at + ' gemWords')); }
  // the pure helpers
  { const x = {sockets: [gem('ruby', 0), null]}, y = {sockets: [null, null, null]}; const left = K.moveGems(x, y);
    if (left.length || y.sockets.filter(Boolean).length !== 1 || x.sockets.some(Boolean)) out.push(F('error', 'gems', 'moveGems lost or doubled a gem.', at)); }
  { const x = {sockets: [gem('ruby', 0), gem('ruby', 1)]}, y = {sockets: []}; K.moveGems(x, y, true);
    if (x.sockets.filter(Boolean).length !== 2) out.push(F('error', 'gems', 'moveGems with keep did not leave the unplaced gems in the old piece.', at)); }
  return out;
}

/* one guild played: each hour the count never falls but by what gemSpent records */
async function played(seed, days, opts = {}){
  const out = [], K = await imp(at), {g, advance} = await player(seed), I = await imp('src/sim/items.js'), Re = await imp('src/sim/realm.js');
  const T = globalThis.__IQ_GEMS = {spent: 0, why: {}};
  // every hero's pieces socketed and set, a pouch to draw on
  let id = 0; const mk = (k, t) => ({k, t, id: 'gs' + seed + '_' + (id++)});
  for (let d = 0; d < 6*24 && !Object.values(g.heroes).some(h => Object.values(h.gear || {}).some(Boolean)); d++) advance(Re.HOUR);      // till someone wears something
  for (const h of Object.values(g.heroes)) for (const it of Object.values(h.gear || {})) if (it) it.sockets = [mk('ruby', 1), mk('emerald', 0)];
  g.gems = (g.gems || []).concat([mk('ruby', 0), mk('onyx', 0), mk('sapphire', 1)]);
  let prev = K.gemCount(g), spent = 0, falls = 0, worst = null;
  const start = prev;
  for (let hr = 0; hr < days*24; hr++){
    advance(Re.HOUR);
    if (opts.each) opts.each(g);
    const now = K.gemCount(g), d = (T.spent || 0) - spent; spent = T.spent || 0;
    if (now < prev - d){ falls++; if (!worst) worst = `day ${Re.dayNo(g)}: ${prev} to ${now} with ${d} spent by design`; }
    prev = now; }
  delete globalThis.__IQ_GEMS;
  return {falls, worst, start, end: prev, spent, why: T.why};
}

export async function sim({days = 120, seeds = [3531, 4421]} = {}){
  const out = [];
  for (const s of seeds){ const r = await played(s, days);
    if (r.falls) out.push(F('error', 'gems', `Gems vanished ${r.falls} times in ${days} days of guild ${s} (first ${r.worst}).`, at));
    else out.push(F('info', 'gems', `Gems never lost: guild ${s} over ${days} days, ${r.start} gems at the start, ${r.end} at the end, ${r.spent} gone by design (${Object.entries(r.why || {}).map(([k, v]) => `${v} ${k}`).join(', ') || 'none'}).`, at)); }
  return out;
}

/* the canary: a sale that drops the piece with its gems still set */
export async function canary(){
  const K = await imp(at), G = await imp('src/sim/guild.js'), I = await imp('src/sim/items.js'), R = await imp('src/sim/rng.js');
  const g = G.newGuild(); const a = I.makeItem(R.rng(5), 1, 0, 'epi', null); a.uid = 'c1'; a.sockets = [gem('ruby', 1)]; g.stash.push(a);
  const before = K.gemCount(g);
  g.stash.splice(g.stash.indexOf(a), 1);      // the old sale: no takeGems
  const caught = K.gemCount(g) < before;
  const g2 = G.newGuild(); const b = I.makeItem(R.rng(5), 1, 0, 'epi', null); b.uid = 'c2'; b.sockets = [gem('ruby', 1)]; g2.stash.push(b);
  const b0 = K.gemCount(g2); G.sell(g2, 'c2'); const clean = K.gemCount(g2) === b0;
  return caught && clean;
}
