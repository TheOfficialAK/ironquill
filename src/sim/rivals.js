/* The realm's other adventuring guilds, simulated as if people were playing them. They follow the guild's own rules:
   the same level curve, grades, ranks and renown, the same sites and entrances, contracts resolved by odds built like the
   summary model's. They keep online hours, walk the roads, rise and collapse, merge, and remember the guild.
   The population is not fixed: new guilds form when work goes unclaimed or the Cult is strong, and fail when they lose
   their heroes or their gold. Everything is seeded from the hall clock, so it replays exactly. */
import { rng, hashSeed } from './rng.js';
import { SITES, GRADES, RANKS, rankIndex, xpNeed, perLevel, powerAt, levelFactor, renownFor, entrances, entState, siteById, dayNo, DAY, HOUR, NODES, route, gradeOfLevel, roman } from './realm.js';
import { earn, spend } from './ledger.js';
import { dateWord } from './calendar.js';
import { nightLegs, legAt, hourOfClock } from './travel.js';

const A = ['Black', 'Sable', 'Iron', 'Crimson', 'Grey', 'Silver', 'Ash', 'Oak', 'Storm', 'Raven', 'Gilded', 'Hollow', 'Ember', 'Frost', 'Bone', 'Thorn', 'Wild', 'Pale', 'Red', 'Golden', 'Night', 'Salt', 'Copper', 'Willow'];
const B = ['horn', ' Lantern', ' Wolves', ' Oath', ' Company', 'shield', ' Banner', ' Blades', 'hand', ' Crows', ' Lions', ' Spears', ' Watch', ' Pact', ' Hounds', ' Keys', ' Torches', ' Wardens', ' Knives', 'mere', 'wood', ' Stag', ' Rose', ' Anvil'];
const LEADERS = ['Ysolde Marr', 'Garrick Vane', 'Old Hendry', 'Sera Quill', 'Bram Ashdown', 'Mother Wick', 'Tamsin Rook', 'Dagny Holt', 'Corin Black', 'Elsbet Fane', 'Ulric Stone', 'Nessa Crane', 'Jory Flint', 'Hale Mercer', 'Ivo Thorne', 'Petra Vos', 'Cass Morrow', 'Rhun Galt', 'Wenna Brisk', 'Osk the Tall'];
const CHARGE = ['stag', 'tower', 'star', 'crown', 'skull', 'key', 'wolf', 'rose', 'anvil', 'moon', 'raven', 'sword'];
const COLS = [['#7a1e1a', '#e8b04a'], ['#1e2a5a', '#d8d0e0'], ['#244a2a', '#e8d070'], ['#3a1e52', '#c8a8f0'], ['#5a3a1a', '#f0c890'], ['#1a1a1a', '#d84a3a'], ['#2a4a5a', '#f0f0f0'], ['#6a5a1a', '#1a1a1a']];
const STYLES = ['raider', 'trader', 'builder', 'glory'];
const HOMES = ['town', 's13', 's10', 's20', 's7', 's14'];
const CLS = ['knight', 'ranger', 'mage', 'cleric'];

/* a new guild: fresh, or a splinter of an older one */
function makeRival(R, r, lv, day){
  const used = new Set(R.rivals.list.map(q => q.name)); let name;
  for (let k = 0; k < 20; k++){ name = (r.pick(A) + r.pick(B)).replace(/^(\w+) (\w)/, '$1 $2'); if (!used.has(name)) break; }
  const style = r.pick(STYLES), n = style === 'builder' ? 5 + r.int(0, 3) : 4 + r.int(0, 2), heroes = [];
  for (let i = 0; i < n; i++) heroes.push({cls: CLS[i % 4], lv: Math.max(1, lv + r.int(-2, 1))});
  const avg = heroes.reduce((a, h) => a + h.lv, 0) / n, rank = Math.max(0, Math.min(6, gradeOfLevel(avg) - 1));
  return {id: R.rivals.next++, name, leader: r.pick(LEADERS), style, banner: {cols: r.pick(COLS), charge: r.pick(CHARGE)}, home: r.pick(HOMES),
    heroes, gold: Math.round(200 * powerAt(avg) / 720 * (2 + r() * 4)), renown: rank ? RANKS[rank][1] + r.int(0, 50) : r.int(0, 40), rank: RANKS[rank][0], know: Math.min(.9, avg/120 + r()*.2),
    online: r.int(0, 23), founded: day, stand: 0, trip: null, best: 0, kills: 0, lost: 0, alive: true};
}
export function freshRivals(R){
  R.rivals = {list: [], next: 1, gone: 0}; const r = rng(hashSeed('rivals', R.seed));
  // an established realm: many young guilds, fewer veterans, a handful of famous ones
  const n = 34 + r.int(0, 8);
  for (let i = 0; i < n; i++){ const tier = r(); const lv = tier < .5 ? r.int(1, 14) : tier < .8 ? r.int(15, 40) : tier < .95 ? r.int(41, 70) : r.int(71, 96); R.rivals.list.push(makeRival(R, r, lv, 0)); }
  return R.rivals;
}
export const avgLv = q => q.heroes.length ? q.heroes.reduce((a, h) => a + h.lv, 0) / q.heroes.length : 0;
const isOnline = (q, hour) => ((hour - q.online + 24) % 24) < 9;              // nine hours a day, evenings for most
const STAND = [[-60, 'Nemesis'], [-20, 'Rival'], [20, 'Neutral'], [60, 'Friendly'], [101, 'Ally']];
export const standWord = v => STAND.find(([t]) => v < t)[1];

/* one in-game hour of the realm's other guilds */
export function rivalsHour(g){
  const R = g.realm; if (!R.rivals) freshRivals(R);
  const day = dayNo(g), hour = Math.floor(((g.clock || 0) % DAY) / HOUR), r = rng(hashSeed('rivhour', (g.clock / HOUR) | 0, R.seed));
  for (const q of R.rivals.list){ if (!q.alive) continue;
    const T = q.trip;
    if (T && g.clock >= T.end){ finishTrip(g, q, T, r); q.trip = null; continue; }
    if (T || !isOnline(q, hour) || q.heroes.length < 3) continue;
    if (r() > ({raider: .5, trader: .3, builder: .25, glory: .45})[q.style]) continue;
    // pick a site for the party's level and rank, and an entrance
    const lv = avgLv(q), ri = rankIndex(q.rank), top = lv + (q.style === 'glory' ? 2 : q.style === 'builder' ? -2 : 0);
    const cands = SITES.filter(s => !s.gone && s.grade <= ri + 1 && s.level <= top + 1 && !(['lair', 'ruin', 'cave', 'crypt'].includes(s.dyn) && (R.sites[s.id] || {}).clears)); if (!cands.length) continue;      // (a cleared transient dungeon is empty, iq-m5-054)
    const s = cands.sort((a, b) => b.level - a.level)[Math.min(cands.length - 1, r.int(0, 2))], ents = entrances(s), e = r.pick(ents);
    const travel = Math.max(1, plen(route(q.home, s.node)) / 95);
    // the other guilds keep the road's hours too (the user, 31 Oct): by day, camped by the road at night
    const oL = nightLegs(travel, hourOfClock(g.clock)), ih = GRADES[s.grade].floors*.6, bL = nightLegs(travel, hourOfClock(g.clock + (oL.hours + ih)*HOUR));
    q.trip = {site: s.id, ent: e.k, start: g.clock, end: g.clock + (oL.hours + ih + bL.hours)*HOUR, travel, oh: oL.hours, ih, lo: oL.legs, lb: bL.legs};
  }
  // once a day: wages, recruiting, collapse, merging, and new guilds forming
  if (hour === 0 && R.rivals.day !== day){ R.rivals.day = day; rivalsDay(g, r); ambushDay(g); }
}
const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* where a rival party is on its trip: 'out' and 'back' on the road, 'in' at the dungeon */
export function rivalAt(g, q){ const T = q.trip; if (!T) return null;
  if (T.oh != null){ const t = ((g.clock || 0) - T.start)/HOUR, bh = (T.end - T.start)/HOUR - T.oh - T.ih;      // f: the share of the road covered; mode 'camp' at night
    if (t < T.oh){ const a = legAt(T.lo, t / Math.max(.01, T.oh)); return {phase: 'out', f: a.l, mode: a.mode}; }
    if (t < T.oh + T.ih) return {phase: 'in', f: 1};
    const b = legAt(T.lb, (t - T.oh - T.ih) / Math.max(.01, bh)); return {phase: 'back', f: b.l, mode: b.mode}; }
  const f = (g.clock - T.start) / (T.end - T.start), tf = T.travel / (T.travel*2 + GRADES[siteById(T.site).grade].floors*.6);
  return f < tf ? {phase: 'out', f: f / tf} : f > 1 - tf ? {phase: 'back', f: (f - (1 - tf)) / tf} : {phase: 'in', f: 1}; }

function finishTrip(g, q, T, r){
  const R = g.realm, s = siteById(T.site), G = GRADES[s.grade], lv = avgLv(q);
  const S = Math.log(levelFactor(lv, s.level)**2) / 2, p = 1 / (1 + Math.exp(-(-.1 + 3.5*S + 1.6*q.know - .35*Math.max(0, G.floors - 3))));
  const won = r() < p;
  q.know = Math.min(.95, q.know + .02);
  // XP: the guild's curve, a contract's worth at this level
  const xp = xpNeed(Math.max(1, Math.round(s.level))) / perLevel(s.level) * (won ? 1 : .4) * G.floors / 3;
  for (const h of q.heroes){ let k = 1; const over = h.lv - s.level - 2; if (over > 0) k = Math.max(.1, 1 - .12*over); h.xp = (h.xp || 0) + xp*k;
    while (h.lv < 100 && h.xp >= xpNeed(h.lv)){ h.xp -= xpNeed(h.lv); h.lv++; } }
  const gs = powerAt(s.level) / 720;
  if (won){ q.gold += Math.round(1300 * G.floors * gs * (.8 + r()*.4)); const rn = renownFor(s, {won: true, floors: G.floors, stats: {lts: G.floors - 1}}, false); q.renown += Math.round(rn*.6); q.kills++; q.best = Math.max(q.best, s.grade); q.lastWin = dayNo(g);
    const es = entState(g, s, T.ent); if (es){ es.by = q.name; es.byUntil = g.clock + 2*DAY; }
    // its record (iq-m5-054): clears, the fastest clear at its deepest grade (a jitter from the clock, not the stream), its deeds
    fixQ(q); q.clears = (q.clears || 0) + 1; { const jit = (hashSeed(q.id, g.clock | 0) % 1000)/1000, min = Math.round(G.floors*(3.4 + 2.2*jit)*(1.15 - .3*Math.min(1, q.know))*10)/10;
      if (!q.fast || s.grade > q.fast.grade || (s.grade === q.fast.grade && min < q.fast.min)) q.fast = {grade: s.grade, min, site: s.id}; }
    const FC = R.firstClear || (R.firstClear = {}), firstEver = !FC[s.id] && !((R.sites[s.id] || {}).clears); if (!FC[s.id]) FC[s.id] = q.name;
    rivalDeed(g, q, firstEver ? `First guild to clear ${s.name} (Grade ${roman(s.grade)}).` : `Cleared ${s.name} (Grade ${roman(s.grade)}).`, firstEver && s.grade >= 3 && dayNo(g) > 0);
    if (s.grade >= 3 && !firstEver && r() < .15) feed(g, `${q.name} cleared ${s.name} (Grade ${roman(s.grade)}).`, q);
    if (r() < .12) chat(g, q, 'clear', {site: s.name}, r); }
  else { q.renown += 1;
    if (G.deathmark && r() < .6){ const n = r() < .3 ? 2 : 1; for (let k = 0; k < n && q.heroes.length; k++){ q.heroes.splice(r.int(0, q.heroes.length - 1), 1); q.lost++; } rivalDeed(g, q, `Lost ${n > 1 ? 'two heroes' : 'a hero'} in the Deathmark battle at ${s.name}.`); if (r() < .5) feed(g, `${q.name} lost ${n > 1 ? 'two heroes' : 'a hero'} in the Deathmark battle at ${s.name}.`, q, true); if (r() < .4) chat(g, q, 'loss', {site: s.name, cls: r.pick(CLS), g: s.grade}, r); } }
  // rank up the same way the guild does, but without a proving clear (their history is off the books)
  let ri = rankIndex(q.rank); while (ri < RANKS.length - 1 && q.renown >= RANKS[ri + 1][1] && q.best >= ri + 1){ ri++; q.rank = RANKS[ri][0]; rivalDeed(g, q, `Rose to rank ${q.rank}.`, ri >= 3); }
}
function rivalsDay(g, r){
  const R = g.realm, L = R.rivals.list, day = dayNo(g);
  for (const q of L){ if (!q.alive) continue;
    // now and then a hero walks out: poached, homesick, or tired of the life
    for (let i = q.heroes.length - 1; i >= 0; i--) if (r() < .006) q.heroes.splice(i, 1);
    const lv = avgLv(q) || 1, wage = Math.round(12 * powerAt(lv) / 720) * q.heroes.length; q.gold -= wage;
    const want = q.style === 'builder' ? 7 : q.style === 'raider' ? 5 : 6, fee = Math.round(300 * powerAt(lv) / 720);
    if (q.heroes.length < want && q.gold > fee * 3){ q.gold -= fee; q.heroes.push({cls: CLS[r.int(0, 3)], lv: Math.max(1, Math.round(lv) - r.int(1, 4))}); }
    // collapse: too few heroes for too long, or deep in debt
    q.weak = q.heroes.length < 3 ? (q.weak || 0) + 1 : 0;
    const stale = day - (q.lastWin ?? q.founded ?? 0) > 12 && r() < .12;          // a guild that keeps failing loses heart
    if (q.weak >= 3 || q.gold < -wage*6 || stale){ q.alive = false; R.rivals.gone++; rivalDeed(g, q, `Disbanded on ${dateWord(day)}.`); feed(g, `${q.name} has disbanded${q.weak >= 3 ? ', too few left to carry on' : stale ? ' after a long run of failures' : ', its coffers empty'}.`, q, true); continue; }
  }
  // a weak guild may fold into a stronger friend
  const weak = L.filter(q => q.alive && q.heroes.length <= 3), strong = L.filter(q => q.alive && q.heroes.length >= 5);
  if (weak.length && strong.length && r() < .15){ const a = r.pick(weak), b = r.pick(strong); if (Math.abs(avgLv(a) - avgLv(b)) < 15){ b.heroes.push(...a.heroes.slice(0, 2)); b.gold += Math.max(0, a.gold); a.alive = false; R.rivals.gone++; feed(g, `${a.name} merges into ${b.name}.`, b); } }
  // new guilds: more often when work goes unclaimed or the Cult is strong; the realm carries what it has work for
  const alive = L.filter(q => q.alive).length, threat = (R.threat || 0) / 100, K = 36 + 18*threat + 10*Math.sin(day / 23), p = alive < K ? Math.max(.06, .6 * (K - alive) / K) : .015;
  if (r() < p){ const veteranSplit = r() < .2 && alive; const parent = veteranSplit ? r.pick(L.filter(q => q.alive && q.heroes.length >= 6)) : null;
    const q = makeRival(R, r, parent ? Math.round(avgLv(parent)) - 3 : r.int(1, 8), day); L.push(q); rivalDeed(g, q, parent ? `Founded on ${dateWord(day)} by heroes who left ${parent.name}.` : `Founded on ${dateWord(day)}.`);
    if (parent){ parent.heroes.splice(0, 2); feed(g, `A quarrel splits ${parent.name}: ${q.name} is founded under ${q.leader}.`, q); } else feed(g, `A new guild, ${q.name}, hangs its banner in ${q.home === 'town' ? 'Greywater' : 'the north'}.`, q); }
  // the dead are forgotten after a while
  if (L.length > 140) R.rivals.list = L.filter(q => q.alive || day - (q.founded || 0) < 60);
}
function feed(g, text, q, bad){ const R = g.realm; q = q || {}; R.feed.push({day: dayNo(g), text, rival: q.id, col: q.banner ? q.banner.cols[0] : undefined, bad});      // (an ambush called off names its rival by the ambush's record) if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }

/* the leaderboard: every living guild and the player's, by renown */
export function leaderboard(g){
  const R = g.realm, rows = (R.rivals ? R.rivals.list.filter(q => q.alive) : []).map(q => ({name: q.name, rank: q.rank, renown: q.renown, lv: Math.round(avgLv(q)), heroes: q.heroes.length, best: q.best, stand: q.stand, banner: q.banner, style: q.style, id: q.id}));
  const lv = Object.values(g.heroes).map(h => h.lv || 1).sort((a, b) => a - b);
  rows.push({name: g.name || 'Ironquill', you: true, rank: R.rank, renown: R.renown, lv: lv[Math.floor(lv.length/2)] || 1, heroes: Object.keys(g.heroes).length, best: Math.max(0, ...SITES.filter(s => R.sites[s.id] && R.sites[s.id].clears).map(s => s.grade))});
  return rows.sort((a, b) => b.renown - a.renown);
}
/* a rival party at the same entrance as the guild's: help with the boss, a race for the vault, or a rescue */
export function meetAt(g, siteId, ent){
  const R = g.realm; if (!R.rivals) return null;
  const q = R.rivals.list.find(q => q.alive && q.trip && q.trip.site === siteId && q.trip.ent === ent && rivalAt(g, q).phase === 'in');
  if (!q) return null;
  const r = rng(hashSeed('meet', q.id, g.clock | 0)), kind = q.stand > 20 || q.style === 'trader' ? 'help' : q.style === 'raider' || q.stand < -20 ? 'race' : r() < .35 ? 'rescue' : 'help';
  return {id: q.id, name: q.name, kind};
}

/* ---------------------------------------------------------------- the wall: rivals post on the guild board the way players
   write (lowercase, short, the odd typo), about what really happened; and now and then a rival asks the guild for
   something. Ignored, the Charter decides when the timer runs out. */
const TYPO = s => s.replace(/the /g, (m, i) => i % 7 === 0 ? 'teh ' : m).replace(/you/g, (m, i) => i % 5 === 0 ? 'u' : m);
const CHAT = {
  clear: ['{site} cleared. ez', 'gg {site}. warden dropped trash tho', 'finally got {site} done', 'anyone else farming {site}? its packed', 'cleared {site} first try', '{site} done, loot was mid', 'who left a chest in {site}? ty', 'full clear on {site}, nobody died', '{site} on farm now', 'ran {site} before supper', 'boss at {site} folded like paper', 'finally. {site}. finally.'],
  loss: ['wiped at {site} again', 'lost our {cls} at {site}. rip', '{site} is not a grade {g}, its a grade nope', 'never going back to {site}', '{site} ate our whole party', 'our {cls} pulled the entire floor', 'whoever said {site} was easy lied', 'grade {g} my foot', 'back to the hall to lick wounds', 'lost the map and the {cls}', 'traps at {site} are brutal', '{site}: 1, us: 0'],
  lfg: ['lf {cls} lv{lv}+ for {site} tonight', 'need a {cls} for {site}, will split loot', 'anyone up for {site}? we have 3', 'lfm {site}, need a healer', 'any {cls} free? {site} at dusk', 'running {site} grade {g}, 1 spot', 'lf 2 more for {site}, lv{lv}+', 'need a tank for {site}. pls', 'group for {site} forming at the inn'],
  trade: ['selling a {rar} {slot}, dm', 'wts spare {slot}, cheap', 'buying {slot}s lv{lv}ish', 'wtb {rar} {slot}, paying well', 'trading a {slot} for gems', 'got a {rar} {slot} nobody can use', 'selling draughts, 3 for a silver', 'anyone crafting {slot}s?', 'wts lv{lv} {slot}, barely used'],
  you_good: ['ironquill again?? respect', 'ironquill out here carrying', 'gg ironquill', 'how is ironquill always first', 'ironquill cleared {site}?? already??', 'teach me ur ways ironquill', 'ok ironquill is cracked', 'ironquill steward is a genius', 'hats off ironquill'],
  you_bad: ['ironquill got lucky', 'watch ur vault ironquill', 'ironquill is overrated tbh', 'see u at {site} ironquill', 'ironquill couldnt clear a cellar', 'ironquill all gear no brains', 'ironquill steward asleep again?', 'saw ironquill running from {site} lol', 'ironquill hall looks like a barn', 'ironquill pls stay out of {site}', 'rank means nothing ironquill', 'enjoy it while it lasts ironquill'],
  raid_won: ['ty for the loot ironquill', 'ironquill vault was wide open lol', 'easy money at the ironquill hall', 'ironquill should hire better guards', 'ironquill gold spends nice', 'thx for the trophy ironquill', 'in and out. ironquill never saw us', 'ironquill guards napping again', 'new shiny from the ironquill vault', 'ironquill should lock more slots', 'raided ironquill, would again', 'sorry not sorry ironquill'],
  raid_lost: ['ironquill guards are no joke', 'lost half the crew at the ironquill hall. never again', 'that vault door tho', 'ok ironquill, respect. for now', 'ironquill home advantage is unreal', 'never raiding ironquill at night again', 'who told us ironquill was weak', 'ironquill ambush got us at the gate', 'our healer is still shaking', 'ironquill guards hit like trolls', 'retreat was not the plan', 'gg ironquill. not raiding u again'],
  scout: ['nice hall ironquill. be a shame if', 'ironquill keeps a lot of gold lying around', 'anyone know how many guards ironquill runs', 'ironquill hall looks cosy', 'how deep is the ironquill vault anyway', 'ironquill gate guard looks sleepy', 'just passing by ironquill. honest', 'anyone mapped the ironquill hall', 'ironquill trophies look heavy'],
  chatter: ['quiet night', 'who took the gallows hill entrance, it was ours', 'cult activity near the fen, careful', 'greywater ale is still the worst', 'anyone seen the merchant restock', 'lol', 'anyone else get rained out', 'that new village has cheap bread', 'coach to the coast was 3 hours late', 'saw a merchant robbed on the north road', 'trading post has gems again', 'who keeps scribbling on the board', 'our cook quit lol', 'fog in the fen is no joke', 'need a smith who isnt booked', 'quiet week', 'lost my good boots in a bog', 'brb, the cart needs a wheel']
};
function chat(g, q, key, vars, r){
  const R = g.realm, set = CHAT[key]; if (!set) return; let t = r.pick(set);
  for (const [k, v] of Object.entries(vars || {})) t = t.replace('{' + k + '}', String(v).toLowerCase());
  t = (r() < .3 ? TYPO(t) : t).toLowerCase();
  R.wall = R.wall || []; R.wall.push({day: dayNo(g), who: q.name, col: q.banner.cols[0], text: t}); if (R.wall.length > 40) R.wall.shift();
}
/* a post from a rival about a raid on the guild's hall (sim/vault.js) */
export function rivalChat(g, q, key, r){ chat(g, q, key, {}, r); }
/* a post from a rival about something the guild did, with its words filled in (the Treasury's statues, iq-m5-046) */
export function rivalSays(g, q, key, vars, r){ chat(g, q, key, vars, r); }
CHAT.statue = ['saw the new statue in {town}. bit much', 'ironquill put up a statue of themselves in {town}. we should do that', 'pigeons love the new statue in {town}', 'the statue in {town} looks nothing like them',
  'they unveiled a statue in {town} today. there was cake', 'went to {town} and everyone kept pointing at the statue', 'if we save {town} next time do we get a statue too', 'that statue in {town} is taller than they are'];
/* an hour of chatter: online rivals post now and then, and react to what the guild has done */
export function wallHour(g){
  const R = g.realm; if (!R.rivals) return; const hour = Math.floor(((g.clock || 0) % DAY) / HOUR), r = rng(hashSeed('wall', (g.clock / HOUR) | 0, R.seed));
  const on = R.rivals.list.filter(q => q.alive && isOnline(q, hour)); if (!on.length) return;
  if (r() < .35){ const q = r.pick(on), s = r.pick(SITES.filter(z => !z.gone && z.grade <= rankIndex(q.rank) + 1)) || SITES[0], lv = Math.round(avgLv(q));
    const key = r.weighted([['lfg', 3], ['trade', 2], ['chatter', 2], [q.stand < -20 ? 'you_bad' : 'you_good', R.renown > 100 ? 1.2 : 0]]);
    chat(g, q, key, {site: s.name, cls: r.pick(CLS), lv, g: s.grade, rar: r.pick(['rare', 'epic']), slot: r.pick(['ring', 'helm', 'bow', 'staff', 'shield'])}, r); }
  // a request for the guild, at most one open at a time
  if (!R.request && r() < .04){ const q = r.pick(on), kind = r.weighted([['lend', 2], ['trade', 2], ['tip', 1.5], ['truce', q.stand < -20 ? 2 : 0]]), lv = Math.round(avgLv(q)), gs = powerAt(lv) / 720;
    const s = r.pick(SITES.filter(z => !z.gone && R.sites[z.id] && R.sites[z.id].state === 'charted')) || SITES[0];
    R.request = {from: q.id, name: q.name, col: q.banner.cols[0], kind, until: g.clock + 6*HOUR, site: s.id, gold: Math.round((kind === 'lend' ? 400 : 900) * gs),
      text: ''};
    R.request.text = ({lend: `${q.name} asks to borrow a hero for a day for a run at ${s.name}. They offer {gold} gold and owe the guild a favour.`, trade: `${q.name} offers a sealed chest from ${s.name} for {gold} gold. Could be anything.`, tip: `${q.name} has a tip about a quiet way into ${s.name}, free, as a gesture.`, truce: `${q.name} proposes a truce. No raids, no racing for vaults.`})[kind].replace('{gold}', R.request.gold.toLocaleString('en')); }
}
/* answer the open request (or let the Charter answer it when the timer runs out) */
export function answerRequest(g, yes, intoStash, makeChest){
  const R = g.realm, Q = R.request; if (!Q) return; R.request = null;
  const q = R.rivals.list.find(z => z.id === Q.from), say = t => R.feed.push({day: dayNo(g), text: t, col: Q.col});
  if (!yes){ if (q) touchRival(g, q, -(Q.kind === 'truce' ? 10 : 3), 'request', `The Ironquill turned down their ${({lend: 'request for a hero', trade: 'offer of a chest', tip: 'tip', truce: 'truce'})[Q.kind]}.`); say(`The guild turned down ${Q.name}.`); return; }
  if (Q.kind === 'lend'){ const free = Object.entries(g.heroes).filter(([, h]) => h.duty !== 'party' || true).map(([n]) => n).filter(n => !(R.trip && R.trip.party.includes(n)));
    if (!free.length){ say(`No hero was free to lend ${Q.name}.`); return; } const n = free[free.length - 1]; g.heroes[n].injuredUntil = Math.max(g.heroes[n].injuredUntil || 0, g.clock + DAY); earn(g, Q.gold, 'other'); if (q) touchRival(g, q, 15, 'request', `${n} of the Ironquill spent a day with them.`); say(`${n} spends a day with ${Q.name}: +${Q.gold} gold, and a favour owed.`); }
  else if (Q.kind === 'trade'){ if (g.gold < Q.gold){ say(`The guild couldn't afford ${Q.name}'s chest.`); return; } spend(g, Q.gold, 'purchases'); const it = makeChest(Q); intoStash(it); if (q) touchRival(g, q, 5, 'request', 'The Ironquill bought a chest from them.'); say(`Bought ${Q.name}'s chest: ${it.name}.`); }
  else if (Q.kind === 'tip'){ const s = siteById(Q.site), st = R.sites[s.id]; if (st){ st.grown = Math.max(st.grown || 0, 1); } if (q) touchRival(g, q, 8, 'request', 'The Ironquill took their tip.'); say(`${Q.name}'s tip: ${s.name} is richer than it looks.`); }
  else if (Q.kind === 'truce'){ if (q) touchRival(g, q, Math.max(0, 25 - (q.stand || 0)), 'request', 'A truce with the Ironquill.'); say(`A truce with ${Q.name}.`); }
}
/* the Charter's answer: Bold says yes to work and deals, Careful says no, Save never buys */
export function charterAnswer(g){ const Q = g.realm.request, C = g.charter || {}; if (!Q) return false;
  if (Q.kind === 'trade') return C.purse !== 'Save' && C.temperament === 'Bold'; if (Q.kind === 'lend') return C.care === 'Push' || C.temperament === 'Bold';
  return true; }

/* ---------------------------------------------------------------- the other guilds fleshed out (iq-m5-054, the user's points
   18 and 11): what each guild has done (its deeds), what has passed between it and the Ironquill (its history, from
   which a rivalry grows: every meeting on the road, in a dungeon or a town, every request, raid and ambush moves its
   standing and is remembered), the leaderboards the plan named (renown, the deepest grade cleared, the fastest clear of
   it), and the guild's one way to strike at a rival on the road before M6: an ambush laid for its next party. */
export const STYLE_WORD = {raider: 'Raiders: they take what others have, and raid halls.', trader: 'Traders: they buy, sell and share the road.', builder: 'Builders: careful, many heroes, slow and sure.', glory: 'Glory hunters: the hardest dungeons, first.'};
export const STAND_WORD_LINE = {Nemesis: 'They hate the guild: they raid its hall when they can, and block its roads.', Rival: 'They resent the guild: hard words on the board, and sometimes the road blocked.', Neutral: 'Neither friend nor foe.', Friendly: 'They like the guild: they share fires, maps and news.', Ally: 'Sworn friends: they help with bosses and never raid the hall.'};
const fixQ = q => { if (!q.deeds) q.deeds = []; if (!q.hist) q.hist = []; if (q.clears == null) q.clears = q.kills || 0; return q; };
/* a deed of a guild's, kept for its page (and told in the feed when tell is set) */
export function rivalDeed(g, q, text, tell){ fixQ(q); q.deeds.push({day: dayNo(g), text}); if (q.deeds.length > 10) q.deeds.splice(0, q.deeds.length - 10); if (tell) feed(g, text, q); }
/* something that passed between a guild and the Ironquill: its standing moves by d, it is remembered (kind: road, town,
   dungeon, request, raid, ambush, help), and when the standing crosses into a new word the realm hears of it */
export function touchRival(g, q, d, kind, text){
  if (!q || q.cult) return; fixQ(q); const was = standWord(q.stand || 0);
  q.stand = Math.max(-100, Math.min(100, Math.round((q.stand || 0) + (d || 0))));
  q.hist.push({day: dayNo(g), kind, text, d: d || 0}); if (q.hist.length > 12) q.hist.splice(0, q.hist.length - 12);
  const now = standWord(q.stand); if (now !== was){ const worse = (d || 0) < 0;
    feed(g, worse ? `${q.name} now count the ${g.name || 'Ironquill'} as ${now === 'Nemesis' ? 'their nemesis' : now === 'Rival' ? 'a rival' : now.toLowerCase()}.` : `${q.name} think better of the ${g.name || 'Ironquill'}: ${now === 'Ally' ? 'allies now' : now === 'Friendly' ? 'friends now' : 'no longer enemies'}.`, q, worse); }
}
/* the leaderboards: renown (the board), the deepest grade cleared (then clears), and the fastest clear at that grade */
export function boards(g){
  const rows = leaderboard(g), R = g.realm, L = (R.rivals ? R.rivals.list : []);
  for (const r of rows){ if (r.you){ let fast = null; for (const s of SITES){ const st = R.sites[s.id]; if (st && st.fast && s.grade === r.best && (fast == null || st.fast < fast)) fast = st.fast; } r.fast = fast; r.clears = SITES.reduce((a, s) => a + ((R.sites[s.id] || {}).clears || 0), 0); continue; }
    const q = L.find(z => z.id === r.id) || {}; r.fast = q.fast && q.fast.grade === r.best ? q.fast.min : null; r.clears = q.clears || q.kills || 0; }
  return {renown: rows, deepest: rows.slice().sort((a, b) => (b.best || 0) - (a.best || 0) || (b.clears || 0) - (a.clears || 0) || b.renown - a.renown),
    fastest: rows.filter(r => r.best && r.fast != null).sort((a, b) => b.best - a.best || a.fast - b.fast)};
}
/* ---------------------------------------------------------------- an ambush on the road (the user's point 11: "an option to
   raid or attack (making rivals)"; raiding halls stays M6)
   The guild lays an ambush for a rival guild's next party: the next time the Company is on the road (within three days),
   it waits for them on the way and falls on them, played as a road scene on the combat engine against heroes of that
   guild at their own level (sim/events.js 'waylay'). Hard but fair: won, the Company takes their purses and renown, but
   that guild's standing falls hard and it bears a grudge (more raids on the hall), the other guilds think a little less
   of the guild, and the house whose roads these are frowns on a feud; lost, the Company is beaten and robbed, and that
   guild crows about it. Nobody dies: the beaten get up and limp on. */
export const AMBUSH = {days: 3, standWin: -30, standLoss: -15, others: -2, rep: -8, minHeroes: 3};
export const ambushFor = g => { const A = g.realm && g.realm.ambush; return A && dayNo(g) <= A.until ? A : null; };
/* can the guild lay an ambush for this guild now? null, or why not in plain words */
export function ambushWhyNot(g, q){
  if (!q || !q.alive) return 'That guild is no more.'; if (q.cult) return null;
  if ((q.heroes || []).length < AMBUSH.minHeroes) return 'They have too few heroes left to send a party out.';
  const A = ambushFor(g); if (A && A.id === q.id) return 'An ambush is already laid for them.';
  if (!((g.company && g.company.members) || []).some(n => g.heroes[n])) return 'The guild has no Company to lay it.';
  return null; }
export function layAmbush(g, q){ const why = ambushWhyNot(g, q); if (why) return why; const day = dayNo(g);
  g.realm.ambush = {id: q.id, name: q.name, col: q.banner.cols[0], from: day, until: day + AMBUSH.days};
  feed(g, `The Company will lie in wait for the next party of ${q.name} it meets on the road, within ${AMBUSH.days} days.`, q); return null; }
export function callOffAmbush(g){ const A = g.realm.ambush; if (!A) return; g.realm.ambush = null; feed(g, `The ambush for ${A.name} is called off.`, {id: A.id, banner: {cols: [A.col]}}); }
/* each day: an ambush nobody sprang lapses */
export function ambushDay(g){ const A = g.realm && g.realm.ambush; if (A && dayNo(g) > A.until){ g.realm.ambush = null; feed(g, `The Company never met a party of ${A.name} on the road; the ambush is called off.`, {id: A.id, banner: {cols: [A.col]}}); } }
/* the rival's side of an ambush: the scene's foes are its heroes, at their own level against the Company's (foeK) */
export function ambushParty(g, q, companyLv){ const hs = q.heroes.slice().sort((a, b) => b.lv - a.lv).slice(0, 4), lv = hs.reduce((a, h) => a + h.lv, 0)/Math.max(1, hs.length);
  return {heroes: hs, lv, foeK: Math.max(.7, Math.min(1.9, Math.pow(levelFactor(lv, companyLv), 1.4)))*1.25}; }
/* after the ambush: what it costs or brings (won: the Company won the fight) */
export function ambushAfter(g, q, won, houseKey){
  const R = g.realm, ri = rankIndex(q.rank), friendly = (q.stand || 0) >= 20; R.ambush = null; fixQ(q);
  if (won){ touchRival(g, q, AMBUSH.standWin, 'ambush', 'The Ironquill ambushed one of their parties on the road, and won.'); q.grudge = Math.min(3, (q.grudge || 0) + 1);
    q.renown = Math.max(0, q.renown - (5 + 5*ri)); for (const o of R.rivals.list) if (o.alive && o !== q && !o.cult) o.stand = Math.max(-100, (o.stand || 0) + AMBUSH.others);
    rivalDeed(g, q, `A party of ${q.name} was ambushed on the road by the ${g.name || 'Ironquill'}.`);
    if (hashSeed(q.id, dayNo(g)) % 3) chat(g, q, 'ambushed', {}, rng(hashSeed('ambushchat', q.id, dayNo(g))));
    return {renown: friendly ? 0 : 2 + ri, stand: AMBUSH.standWin, rep: AMBUSH.rep, betrayal: friendly}; }
  touchRival(g, q, AMBUSH.standLoss, 'ambush', 'The Ironquill tried to ambush one of their parties on the road, and was beaten.'); q.grudge = Math.min(3, (q.grudge || 0) + 1); q.renown += 3 + 2*ri;
  rivalDeed(g, q, `${q.name} beat off an ambush by the ${g.name || 'Ironquill'} on the road.`, true);
  chat(g, q, 'ambush_won', {}, rng(hashSeed('ambushchat', q.id, dayNo(g)))); return {renown: 0, stand: AMBUSH.standLoss, rep: Math.round(AMBUSH.rep/2)};
}
CHAT.ambushed = ['ironquill jumped our lads on the road. noted.', 'so ironquill ambushes people now. ok.', 'watch the roads, ironquill is out for blood', 'ironquill hit our party on the way to a run. cowards', 'we will remember the road, ironquill'];
CHAT.ambush_won = ['ironquill tried to jump us on the road lol', 'ironquill ambush went great for us', 'nice try ironquill', 'ironquill laid an ambush and got sent home', 'tell ironquill to bring more next time'];
/* what a guild is up to right now, in a line */
export function rivalNow(g, q){ if (!q.trip) return `Resting at home${q.home === 'town' ? ' in Greywater' : ''}.`; const s = siteById(q.trip.site), at = rivalAt(g, q); if (!s || !at) return 'Out on the roads.';
  return at.phase === 'out' ? `A party is on the road to ${s.name}.` : at.phase === 'in' ? `A party is inside ${s.name}.` : `A party is on the way home from ${s.name}.`; }
