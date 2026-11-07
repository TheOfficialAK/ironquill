// The raid countdown (iq-m5-136, the user's point 18, 7 Nov: a rival's raid on the hall kept showing "any time", then "1
// hour", resetting, and never came). Guilds as tools/raidtest.mjs plays them (rivals living hour by hour, the guild
// earning), every raid scouted followed to its end: the countdown the header shows read each hour, every time it went
// back up (the raid put off) counted, and how each ended (the raid came, or the scouts went). Usage:
// node tools/raidclock136.mjs [seeds=12] [days=60]
import { newGuild } from '../src/sim/guild.js';
import { rivalsHour } from '../src/sim/rivals.js';
import { raidHour, vaultDay, fixVault, raidCountdown } from '../src/sim/vault.js';
import { HOUR, powerAt, realmDay, dayNo } from '../src/sim/realm.js';
import { starterKit, makeItem } from '../src/sim/items.js';
import { rng, hashSeed } from '../src/sim/rng.js';
const SEEDS = +(process.argv[2] || 12), DAYS = +(process.argv[3] || 60), CLS = ['knight', 'ranger', 'mage', 'cleric', 'knight', 'cleric'];
export function raidClock(seeds = SEEDS, days = DAYS){
  const out = {plans: 0, came: 0, gone: 0, open: 0, resets: 0, putOff: 0, reset: [], lies: 0, ex: []};
  for (let s = 1; s <= seeds; s++){
    const g = newGuild(); g.realm.seed = hashSeed('rc', s) >>> 0; g.realm.rivals = null; fixVault(g); const r = rng(hashSeed('rcg', s));
    const names = Object.keys(g.heroes); for (let i = names.length; i < 6; i++) g.heroes['Hero' + i] = {cls: CLS[i % CLS.length], lv: 1, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: 'party'};
    g.rooms.vault = 1; let lastDay = 0, hr = Math.floor(g.clock / HOUR), cur = null;
    for (let h = 0; h < days*24; h++){ g.clock += HOUR; hr++;
      const day = dayNo(g), lv = Math.max(1, Math.round(20 + day/15)); for (const hh of Object.values(g.heroes)){ hh.lv = lv; if (!hh.gear.weapon) hh.gear = starterKit(r, hh.cls, lv); }
      if (day !== lastDay){ lastDay = day; realmDay(g); vaultDay(g); g.gold += Math.round(2600 * powerAt(lv) / 720 * .8); if (r() < .7) g.stash.push(Object.assign(makeItem(r, lv, 0, 'rar'), {uid: 'x' + day + s})); }
      const away = (h % 24) < 12 ? Object.keys(g.heroes).slice(0, 4) : [], R = g.realm.raids, before = (R.log || []).length;
      rivalsHour(g); raidHour(g, hr, away);
      const P = R.plan;
      if (P && (!cur || cur.P !== P)){ out.plans++; cur = {P, last: null, resets: 0}; }
      if (cur && !P){ if ((R.log || []).length > before || R.live) out.came++; else out.gone++; if (cur.resets) out.reset.push(cur.resets); cur = null; }
      if (cur && P){ const C = raidCountdown(g); if (!C){ out.lies++; continue; }
        if (cur.last != null && C.hours > cur.last + .5){ cur.resets++; out.resets++; if (out.ex.length < 6) out.ex.push(`seed ${s} day ${day}: the countdown went from ${cur.last} h back to ${C.hours} h (${C.words})`); }
        if (C.hours === 0 && C.words !== 'any moment') out.lies++;
        cur.last = C.hours; out.putOff += P.tries ? 0 : 0; }
      while (R.live && g.clock >= R.live.end) raidHour(g, hr, away); }
    if (cur) out.open++; }
  return out; }
if (import.meta.url === `file://${process.argv[1]}`){ const o = raidClock();
  for (const e of o.ex) console.log('  ' + e);
  console.log(`${SEEDS} guilds, ${DAYS} days: ${o.plans} raids scouted; ${o.came} came, ${o.gone} called off, ${o.open} still to come; the countdown went back up ${o.resets} times (${o.reset.length} raids)${o.lies ? `; ${o.lies} hours it said nothing true` : ''}`);
  console.log(o.resets || o.lies ? 'COUNTDOWN RESETS' : 'the countdown holds'); }
