/* Greywater, the town by the hall: the guild board (the Steward's next pick, rumours, urgent contracts), the Drowned
   Lantern (recruits), the merchant (draughts and gear at fixed prices), the temple (mends wounds for gold) and the stables
   (faster travel). Prices follow the guild's level the way loot does. The town's standing with the guild grows with
   renown and sets how good the merchant's stock is. Everything is seeded from the hall clock, so it replays exactly. */
import { gainBook } from './skills.js';
import { rng, hashSeed } from './rng.js';
import { makeItem, sellPrice, canUse, score, slotFor, SLOTS } from './items.js';
import { powerAt, SITES, siteById, blocked, dayNo, DAY, HOUR, siteLevel } from './realm.js';
import { injured, guildLevel } from './hall.js';
import { priceMult, shiftThreat } from './cult.js';
import { the, The } from './words.js';
import { spend } from './ledger.js';
import { hhFx } from './household.js';

/* the town's standing with the guild: 1 to 6, from renown */
export const STANDING = [0, 300, 3000, 20000, 100000, 400000];
export const STANDING_NAME = ['', 'Strangers', 'Known', 'Trusted', 'Honoured', 'Revered', 'Legendary'];
export function standing(g){ const r = (g.realm && g.realm.renown) || 0; let s = 1; for (let i = 1; i < STANDING.length; i++) if (r >= STANDING[i]) s = i + 1; return s; }
export const nextStanding = g => STANDING[standing(g)] ?? null;
/* prices grow with the guild's level, as gold found does */
export const priceScale = g => powerAt(guildLevel(g)) / 720 * priceMult(g);       // the Cult's fear raises prices from 70
export const draughtPrice = g => Math.max(4, Math.round(30 * priceScale(g) * hhFx(g).draught));      // the household's gardeners grow the herbs (sim/household.js)
export const STABLE = [{name: 'On foot', cost: 0, speed: 1}, {name: 'A pack mule', cost: 800, speed: .85}, {name: 'A covered wagon', cost: 6000, speed: .72}, {name: 'A guild coach', cost: 40000, speed: .6}];
export const mendCost = (g, h) => Math.max(5, Math.round(60 * priceScale(g) * Math.max(.2, ((h.injuredUntil || 0) - (g.clock || 0)) / DAY)));

export function freshTown(){ return {v: 1, stock: [], stockAt: -1, draughts: 0, urgent: null, log: []}; }
export function fixTown(g){ const T = g.town || (g.town = {}), D = freshTown(); for (const k in D) if (T[k] === undefined) T[k] = D[k]; return T; }     // in place

/* the merchant's shelf: six pieces at the guild's level, better with standing; restocked every two days */
const RARS = [null, [['com', 6], ['unc', 4]], [['com', 4], ['unc', 5], ['rar', 2]], [['unc', 5], ['rar', 4], ['epi', .6]], [['unc', 3], ['rar', 5], ['epi', 1.5]], [['rar', 5], ['epi', 2.5], ['leg', .4]], [['rar', 4], ['epi', 3], ['leg', .8]]];
export function restock(g){
  const T = fixTown(g), day = Math.floor((g.clock || 0) / (2*DAY)); if (T.stockAt === day && T.stock.length) return;
  T.stockAt = day; const r = rng(hashSeed('merchant', day, g.realm.seed)), lv = guildLevel(g), st = standing(g);
  const heroes = Object.values(g.heroes); T.stock = [];
  for (let i = 0; i < 6; i++){
    const h = heroes.length ? r.pick(heroes) : null, slot = r.pick(SLOTS.filter(s => s !== 'ring2'));
    const it = makeItem(r, Math.max(1, lv + r.int(-1, 1)), 0, r.weighted(RARS[st]), h ? wantFor(h.cls, slot, r) : null);
    it.uid = 'm' + day + '_' + i; it.price = Math.round(sellPrice(it) * 4 * priceMult(g)); T.stock.push(it);
  }
}
const KITS = {knight: {weapon: ['sword', 'axe'], offhand: ['shield'], armour: 'plate'}, ranger: {weapon: ['bow'], offhand: ['quiver'], armour: 'leather'}, mage: {weapon: ['staff'], offhand: ['tome'], armour: 'cloth'}, cleric: {weapon: ['mace', 'staff'], offhand: ['shield', 'tome'], armour: 'cloth'}};
function wantFor(cls, slot, r){ const k = KITS[cls]; return {slot, kind: slot === 'weapon' ? r.pick(k.weapon) : slot === 'offhand' ? r.pick(k.offhand) : ['helm', 'chest', 'gloves', 'boots'].includes(slot) ? k.armour : slot}; }

/* buying from the shelf puts the piece in the stash */
export function buyItem(g, uid, intoStash){
  const T = fixTown(g), i = T.stock.findIndex(it => it.uid === uid); if (i < 0) return 'gone';
  const it = T.stock[i]; if (g.gold < it.price) return 'cost';
  spend(g, it.price, 'purchases'); T.stock.splice(i, 1); const c = Object.assign({}, it); delete c.price; intoStash(c);
  note(g, `Bought ${the(it.name)} at the merchant for ${it.price} gold.`); return 'ok';
}
export function buyDraughts(g, n){ const T = fixTown(g), cost = draughtPrice(g) * n; if (g.gold < cost) return 'cost'; spend(g, cost, 'purchases'); T.draughts += n; return 'ok'; }
export function buyStable(g){ const R = g.realm, t = (R.stable || 0) + 1, S = STABLE[t]; if (!S) return 'max'; if (g.gold < S.cost) return 'cost'; spend(g, S.cost, 'purchases'); R.stable = t; note(g, `The guild buys ${S.name.toLowerCase()}: travel is ${Math.round((1 - S.speed)*100)}% faster.`); return 'ok'; }
export function mend(g, name){ const h = g.heroes[name]; if (!h || !injured(g, h)) return 'fine'; const c = mendCost(g, h); if (g.gold < c) return 'cost'; spend(g, c, 'purchases'); h.injuredUntil = g.clock; note(g, `The temple mends ${name} for ${c} gold.`); return 'ok'; }

/* before a contract the Steward shops by the Charter's Purse: draughts for the road, and a clear upgrade off the shelf */
export function stewardShop(g, intoStash){
  const T = fixTown(g), purse = (g.charter || {}).purse || 'Arm', p = draughtPrice(g);
  const want = {Arm: 4, Build: 2, Save: 0}[purse];
  if (T.draughts < want && g.gold > p * 12) buyDraughts(g, want - T.draughts);
  if (purse === 'Arm'){ restock(g);
    for (const it of T.stock.slice()){ if (g.gold < it.price * 3) continue;
      for (const h of Object.values(g.heroes)){ if (!canUse(h.cls, it, h.lv)) continue; const cur = h.gear[slotFor({cls: h.cls, gear: h.gear}, it)];
        if (score(it, h.cls) > score(cur, h.cls) * 1.15){ buyItem(g, it.uid, intoStash); break; } } } }
  // the Protect dial pays the temple to get the wounded back on their feet
  if ((g.charter || {}).care === 'Protect') for (const [n, h] of Object.entries(g.heroes)) if (injured(g, h) && g.gold > mendCost(g, h) * 4) mend(g, n);
}
/* the draughts the guild has bought go with the next party */
export function takeDraughts(g){ const T = fixTown(g), n = T.draughts; T.draughts = 0; return n; }

/* urgent contracts: now and then a charted site is posted with a red ribbon, for half again the gold and renown if cleared
   within two days. Called once per in-game day. */
export function townDay(g){
  const T = fixTown(g), day = dayNo(g), r = rng(hashSeed('urgent', day, g.realm.seed));
  if (T.urgent && T.urgent.until < g.clock){ g.realm.feed.push({day, text: `The urgent notice for ${siteById(T.urgent.site).name} came down unanswered.`}); T.urgent = null; }
  if (!T.urgent && r() < .3){ const cands = SITES.filter(s => !blocked(g, s) && (!g.realm.trip || g.realm.trip.site !== s.id));
    if (cands.length){ const s = r.pick(cands); T.urgent = {site: s.id, until: g.clock + 2*DAY, why: r.pick(URGENT)}; g.realm.feed.push({day, text: `Urgent on the guild board: ${s.name}. ${T.urgent.why}`}); } }
  // now and then a trainer passes through with a skill book to sell; the Steward buys it when the coffers allow
  const tr = rng(hashSeed('trainer', day, g.realm.seed)), lv = Math.max(1, ...Object.values(g.heroes).map(h => h.lv || 1)), price = Math.round(200 * (1 + lv/6));
  if (tr() < .08){ const cls = tr.pick(['knight', 'ranger', 'mage', 'cleric']);
    if ((g.charter || {}).purse !== 'Save' && g.gold >= price*4){ spend(g, price, 'purchases'); gainBook(g, tr, `Bought for ${price} gold from a ${cls}s' trainer passing through Greywater`, cls); }
    else g.realm.feed.push({day, text: `A trainer passed through Greywater with a ${cls}'s skill book for ${price} gold. ${(g.charter || {}).purse === 'Save' ? 'The Purse is set to Save, so the Steward let it go.' : 'The coffers could not spare it.'}`}); }
  restock(g);
}
const URGENT = ['A farmer\'s boy went in after a dare.', 'Lights were seen moving at night.', 'A merchant\'s cart vanished on the road past it.', 'The dead were heard singing.', 'A priest asks for it to be cleansed before the feast day.', 'Two hunters never came back.'];
/* a cleared urgent contract pays its bonus */
export function urgentBonus(g, siteId, won){
  const T = fixTown(g); if (!won || !T.urgent || T.urgent.site !== siteId || T.urgent.until < g.clock) return 1;
  T.urgent = null; shiftThreat(g, -6, 'urgent'); return 1.5;
}
function note(g, text){ g.notes = g.notes || []; g.notes.push({t: Date.now(), text}); if (g.notes.length > 20) g.notes.shift(); }
export { siteLevel, HOUR };
