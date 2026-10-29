/* Relics (iq-m5-013): the rarest things in Vellmarch. Each is one of a kind, named, and holds a power the whole guild
   feels while the relic stands on a podium in the hall (the user's pick, 28 Oct: display-only, the power is always on
   while it is displayed). Relics are never a sure thing: a boss, a champion or a named monster may carry one, but
   meeting it is no guarantee. Rival guilds hold relics of their own, which is what makes raiding them worth the risk
   (M6), and raiders who break into the hall may carry one off. The hall has 2 podiums, and 2 more for each tier of the
   Trophy hall; a relic without a podium waits in the vault, powerless.
   Seeded: a contract's relic roll comes from its seed, the rivals' hoards from the realm's. */
import { rng, hashSeed } from './rng.js';
import { dayNo } from './realm.js';

/* id: [name, kind of power, value, what it does, where it was made, colours (body, glow)] */
export const RELICS = {
  lantern:    ["Saint Orra's Lantern", 'mend', .25, 'Wounds mend a quarter faster.', 'It still burns with the saint\'s oil.', ['#e8c060', '255,210,120']],
  crown:      ['Crown of the Low Kings', 'gold', .06, '+6% gold from every contract.', 'Petty kings fought over it for three hundred years.', ['#f0c040', '255,200,80']],
  seal:       ['The Kingsgrave Seal', 'renown', .06, '+6% renown from every contract.', 'Whoever holds it speaks for the dead kings.', ['#c8a0f0', '200,150,255']],
  phylactery: ["The Gravecaller's Phylactery", 'fam:undead', .05, '+5% damage and armour against the undead.', 'Its owner would very much like it back.', ['#8ad0c0', '120,240,210']],
  ember:      ['Ember of the Ashgate', 'fam:cultist', .05, '+5% damage and armour against the Ashen Cult.', 'A coal from the Hollow that never cools.', ['#ff8040', '255,120,60']],
  horn:       ['Hollowmere Horn', 'fam:beast', .05, '+5% damage and armour against grave beasts.', 'Blown once, every beast in the mere answered.', ['#d8c8a0', '230,210,160']],
  bell:       ['The Drowned Bell', 'home', 4, '+4% home advantage when the hall is raided.', 'It rings before trouble comes.', ['#70a8e0', '120,180,255']],
  sundial:    ['Sixth Dawn Sundial', 'rest', .2, 'Rests between contracts are a fifth shorter.', 'It tells the hour of a dawn that never came.', ['#f0e0a0', '255,240,170']],
  brand:      ['The Cinderfield Brand', 'cult', .2, 'The Ashen Cult\'s threat rises a fifth slower.', 'The Cult burned a field to forge it, and lost it the same night.', ['#ff5a3a', '255,90,60']],
  chalice:    ['The Tallow-gold Chalice', 'salvage', .15, 'Salvaging gives 15% more materials.', 'Melted from a hundred candlesticks.', ['#e8d070', '255,230,120']],
  banner:     ['Banner of the First Company', 'squad', .1, 'Squads bring home 10% more gold.', 'Oswin\'s own colours, older than the guild.', ['#4a7ad0', '110,160,255']],
  mirror:     ['The Sunless Mirror', 'loot', .1, 'Monsters drop 10% more gold and loot.', 'It shows the room as it was before the monks walled it up.', ['#c0c8d8', '220,230,255']]
};
/* the chance a contract turns up a relic, by what was put down: no guarantee, ever */
const CHANCE = {boss: .012, champion: .05, named: .12};

export function fixRelics(g){
  const X = g.relics || (g.relics = {});
  if (!Array.isArray(X.owned)) X.owned = [];
  X.owned = X.owned.filter(o => RELICS[o.id]);
  if (X.shown == null) X.shown = X.owned.map(o => o.id);
  X.shown = X.shown.filter(id => X.owned.some(o => o.id === id)).slice(0, podiums(g));
  return X;
}
export const podiums = g => 2 + 2*((g.rooms || {}).trophy || 0);
/* every relic's holder: the guild, a rival guild (its id) or nobody yet */
export function holders(g){
  const out = {}; for (const o of fixRelics(g).owned) out[o.id] = 'guild';
  for (const o of (g.company && g.company.pack && g.company.pack.relics) || []) out[o.id] = 'guild';      // one the Company carries home in its pack (sim/pack.js)
  for (const q of (g.realm && g.realm.rivals && g.realm.rivals.list) || []) for (const id of q.relics || []) if (!out[id]) out[id] = q.id;
  return out;
}
/* the rival guilds' hoards: once, the strongest few each hold one */
export function seedRivalRelics(g){
  const RV = g.realm && g.realm.rivals; if (!RV || RV.relicsSeeded) return; RV.relicsSeeded = true;
  const r = rng(hashSeed('relics', g.realm.seed || 0)), ids = r.shuffle(Object.keys(RELICS)), top = RV.list.filter(q => q.alive).sort((a, b) => (b.renown || 0) - (a.renown || 0)).slice(0, 5);
  top.forEach((q, i) => { q.relics = (q.relics || []).concat([ids[i]]); });
}
/* the power of what stands on the podiums, by kind (several of a kind add up) */
export function relicPower(g, kind){
  const X = fixRelics(g); let v = 0; for (const id of X.shown){ const R = RELICS[id]; if (R && R[1] === kind) v += R[2]; } return v;
}
/* the Bestiary's per-family bonus with the relics on display added (what a contract starts with) */
export function withRelics(g, fam){
  const out = {}; for (const k in fam) out[k] = Object.assign({}, fam[k]);
  for (const f of ['undead', 'cultist', 'beast']){ const v = relicPower(g, 'fam:' + f), l = relicPower(g, 'loot'); if (!v && !l) continue; const o = out[f] || (out[f] = {b: 0, loot: 0}); o.b += v; o.loot += l; }
  return out;
}
/* a contract's chance at a relic: its boss, any champion or named monster it put down; returns the relic id or null */
export function rollRelic(g, res, seed){
  const R = res.result || {}, M = R.monsters || {}, held = holders(g), free = Object.keys(RELICS).filter(id => !held[id]);
  if (!free.length) return null;
  const r = rng(hashSeed(seed, 'relic')), slain = (M.slain || []).filter(s => s.rank === 'champion'), named = M.champion && M.champion.slain && M.champion.named;
  let p = 0; if (R.won && (res.grade || 1) >= 2) p += CHANCE.boss * (res.grade || 1) / 4; if (slain.length) p += CHANCE.champion; if (named) p += CHANCE.named;
  if (!(r() < p)) return null;
  return r.pick(free);
}
/* a relic comes to the guild: onto a free podium if there is one */
export function gainRelic(g, id, from){
  const X = fixRelics(g); if (X.owned.some(o => o.id === id)) return false;
  X.owned.push({id, day: dayNo(g), from}); if (X.shown.length < podiums(g)) X.shown.push(id);
  feed(g, `A relic! ${from}: ${RELICS[id][0]}. ${X.shown.includes(id) ? `It stands on a podium in the hall: ${RELICS[id][3].replace(/^\+/, '+')}` : 'Every podium is taken; it waits in the vault.'}`, {good: true, relic: id});
  return true;
}
/* put a relic on a podium, or take it down (to make room for another) */
export function toggleShown(g, id){
  const X = fixRelics(g); if (!X.owned.some(o => o.id === id)) return null;
  if (X.shown.includes(id)){ X.shown = X.shown.filter(z => z !== id); return 'down'; }
  if (X.shown.length >= podiums(g)) return 'full';
  X.shown.push(id); return 'up';
}
/* raiders who got in may carry off a relic from a podium (half the time); it goes to their guild */
export function stealRelic(g, r, q){
  const X = fixRelics(g); if (!X.shown.length || !(r() < .5)) return null;
  const id = r.pick(X.shown); X.shown = X.shown.filter(z => z !== id); X.owned = X.owned.filter(o => o.id !== id);
  if (q) q.relics = (q.relics || []).concat([id]);
  return id;
}
function feed(g, text, o){ const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
