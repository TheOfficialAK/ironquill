/* A quick play of iq-m5-344 (not shipped): a late guild with allies at each step, the asks both ways, and a Guild Tourney
   played through its heralds, the ride, the bouts and the ride home. node tools/guilds344.mjs [seed] */
import { newGuild } from '../src/sim/guild.js';
import { realmDay, DAY, HOUR, dayNo } from '../src/sim/realm.js';
import { rivalsHour } from '../src/sim/rivals.js';
import { worldDay } from '../src/sim/changes.js';
import { basesHour } from '../src/sim/camps.js';
import { fixTogether } from '../src/sim/together.js';
import { askAlly, asksFor, tierOf } from '../src/sim/allyasks.js';
import { tourneyView, fixTourney } from '../src/sim/tourney.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
const seed = +(process.argv[2] || 7);
const g = newGuild(); g.realm.seed = seed; g.realm.rank = 'B'; g.realm.renown = 70000; g.gold = 400000;
const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'], r = rng(seed);
for (let i = 0; i < 14; i++) g.heroes['Hero ' + i + ' Vale' + i] = {cls: CLS[i % 6], lv: 40, xp: 0, perks: [], acumen: .6, traits: [], gear: {}, mood: 0, duty: 'party'};
for (const h of Object.values(g.heroes)){ h.lv = Math.max(h.lv || 1, 40); h.gear = starterKit(r, h.cls, h.lv); }
for (let h = 0; h < 48; h++){ g.clock += HOUR; rivalsHour(g); }
const T = fixTogether(g), L = g.realm.rivals.list.filter(q => q.alive).slice(0, 2);
T.pacts = L.map((q, i) => ({id: q.id, name: q.name, warm: i ? 90 : 65, since: 1, last: 1, shared: 0}));
for (const q of L) for (const a of asksFor(g, q.id)) console.log(q.name, tierOf(T.pacts.find(p => p.id === q.id)), a.k, a.why || 'open', '->', a.why ? '' : (askAlly(g, q.id, a.k) || 'agreed'));
let feedN = g.realm.feed.length;
for (let d = 0; d < 100; d++){ for (let h = 0; h < 24; h++){ g.clock += HOUR; rivalsHour(g); basesHour(g); if (h === 0){ realmDay(g); worldDay(g); } } }
const V = tourneyView(g); console.log(JSON.stringify((fixTourney(g).cur || {}).rounds)); console.log('tourney log', JSON.stringify(V.log), 'won', V.won, 'banners', V.banners.length);
for (const f of g.realm.feed.slice(-80)) if (/[Tt]ourney|ally|allies|ask/.test(f.text)) console.log(' feed:', f.text);
