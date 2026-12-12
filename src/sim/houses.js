/* The three noble houses of Vellmarch (M5 step 6), one for each band of the realm, and the gatherings they hold.
   Each house keeps a reputation with the guild (0 to 1000): clearing sites in its band, answering its patron contracts
   and attending its Guild Ball raise it, and so does breaking the Ashen Cult's assaults. From Acquainted a house posts
   patron contracts (a named site in its band, half again the gold, three days to answer); at Trusted it grants its perk.
   The houses take turns holding a Guild Ball in Greywater's square every ten days or so, and the town holds a Harvest
   Fair now and then: rival guilds come, the guild's heroes at home go, and what happens there (dances, quarrels,
   introductions) is told in the feed. The town map shows them. Everything is seeded from the hall clock. */
import { awardNamed } from './renownplay.js';      /* the Harvest Queen's Circlet (iq-m5-353) */
import { allyAtBall } from './allyasks.js';      // an ally at the Guild Ball (iq-m5-344)
import { whole } from './numfmt.js';
import { anyCls } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { SITES, GRADES, siteById, blocked, dayNo, DAY, HOUR } from './realm.js';
import { injured } from './hall.js';
import { earn } from './ledger.js';
import { stressEase } from './stress.js';      // the gatherings let strain out (iq-m5-404)
import { addRegard } from './places.js';

export const HOUSES = {
  varrow:   {name: 'House Varrow', seat: 'Varrow Mill', band: [1, 2, 3], cols: ['#2f5a2a', '#e8d070'], perk: 'recruits', perkText: 'Recruits ask a quarter less to join.', words: 'Bread before banners'},
  ashcombe: {name: 'House Ashcombe', seat: 'Ashcombe Hall', band: [4, 5, 6], cols: ['#1e2a5a', '#d8d0e0'], perk: 'coach', perkText: 'Lends the guild a coach: travel at least as fast as a guild coach.', words: 'The road remembers'},
  morrandt: {name: 'House Morrandt', seat: 'the Morrandt Keep', band: [7, 8], cols: ['#5a1a1a', '#e8b04a'], perk: 'ward', perkText: 'A Morrandt ward on the vault: +6% home advantage in every raid.', words: 'We hold the north'}
};
export const REP_TIERS = [[0, 'Unknown'], [100, 'Acquainted'], [300, 'Favoured'], [600, 'Trusted'], [1000, 'Sworn']];
export const repTier = v => REP_TIERS.filter(([n]) => v >= n).length - 1;
export const houseOf = site => Object.keys(HOUSES).find(k => HOUSES[k].band.includes(site.grade));
export const hasPerk = (g, perk) => { const H = fixHouses(g); return Object.entries(HOUSES).some(([k, h]) => h.perk === perk && H.rep[k] >= 600); };

export function fixHouses(g){
  const R = g.realm; if (!R) return {rep: {}, patron: {}, events: {}};
  const H = R.houses || (R.houses = {}), D = {rep: {varrow: 0, ashcombe: 0, morrandt: 0}, patron: {}, ball: null, fair: null, nextBall: null, nextFair: null, log: []}; for (const k in D) if (H[k] === undefined) H[k] = D[k];     // in place
  return R.houses;
}
function feed(g, text, o){ const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); }
/* reputation changes, with a line in the feed when a house thinks better of the guild */
export function addRep(g, k, n, why){
  const H = fixHouses(g), was = repTier(H.rep[k]); H.rep[k] = Math.max(0, Math.min(1000, Math.round(H.rep[k] + n)));
  const now = repTier(H.rep[k]); if (now > was) feed(g, `${HOUSES[k].name} now counts the guild as ${REP_TIERS[now][1]}${now === 3 ? `. ${HOUSES[k].perkText}` : now === 1 ? ': it will post patron contracts.' : '.'}`, {good: true, col: HOUSES[k].cols[0]});
}

/* patron contracts: the house names a site in its band; cleared in time, it pays half again the gold and good standing */
export const patronFor = (g, siteId) => { const H = fixHouses(g); return Object.entries(H.patron).find(([, p]) => p && p.site === siteId && p.until > (g.clock || 0)) || null; };
export function patronBonus(g, siteId, won){
  const P = patronFor(g, siteId); if (!P) return 1; const [k, p] = P;
  if (!won) return 1;
  fixHouses(g).patron[k] = null; addRep(g, k, 40 + 10*siteById(siteId).grade); feed(g, `${HOUSES[k].name}'s patron contract for ${siteById(siteId).name} is fulfilled: half again the gold.`, {good: true, col: HOUSES[k].cols[0]});
  return 1.5;
}

/* once a day: patron contracts come and go; balls and fairs are announced, held and remembered */
export function housesDay(g){
  const H = fixHouses(g), day = dayNo(g), r = rng(hashSeed('houses', day, g.realm.seed));
  for (const [k, h] of Object.entries(HOUSES)){
    const p = H.patron[k];
    if (p && p.until <= g.clock){ H.patron[k] = null; feed(g, `${h.name}'s patron contract for ${siteById(p.site).name} lapsed.`); addRep(g, k, -10); }
    if (!H.patron[k] && H.rep[k] >= 100 && r() < .3){
      const cands = SITES.filter(s => h.band.includes(s.grade) && !blocked(g, s) && !(g.realm.trip && g.realm.trip.site === s.id));
      if (cands.length){ const s = r.pick(cands); H.patron[k] = {site: s.id, until: g.clock + 3*DAY, posted: day};
        feed(g, `${h.name} asks the guild to clear ${s.name} within three days, as its patron.`, {col: h.cols[0]}); } }
  }
  // the season of gatherings: a ball every 9 to 12 days, the houses taking turns; a harvest fair every 14 to 18
  if (H.nextBall == null) H.nextBall = day + 3 + r.int(0, 3);
  if (H.nextFair == null) H.nextFair = day + 6 + r.int(0, 4);
  if (day === H.nextBall){ const keys = Object.keys(HOUSES), host = keys[(H.balls || 0) % keys.length];
    H.ball = {host, day, from: Math.floor(g.clock / DAY)*DAY + 18*HOUR, to: Math.floor(g.clock / DAY)*DAY + 24*HOUR - 1, guests: guests(g, r, 6 + ((H.sponsor || {})[host] === day ? PATRON.guests : 0))}; H.balls = (H.balls || 0) + 1; H.nextBall = day + 9 + r.int(0, 3);      // (a ball the guild sponsors draws two more guilds)
    feed(g, `Tonight ${HOUSES[host].name} holds its Guild Ball in Greywater's square. ${H.ball.guests.length} guilds are coming.`, {good: true, col: HOUSES[host].cols[0], event: 'ball'}); }
  if (day === H.nextFair){ H.fair = {day, from: Math.floor(g.clock / DAY)*DAY + 8*HOUR, to: Math.floor(g.clock / DAY)*DAY + 20*HOUR, guests: guests(g, r, 4)}; H.nextFair = day + 14 + r.int(0, 4);
    feed(g, 'The Harvest Fair fills Greywater\'s square today: stalls, games, and every guild in reach.', {good: true, event: 'fair'}); }
}
const guests = (g, r, n) => r.shuffle((g.realm.rivals ? g.realm.rivals.list.filter(q => q.alive) : []).slice()).slice(0, n).map(q => q.id);
/* is a gathering on now? */
export function gathering(g){ const H = fixHouses(g), t = g.clock || 0; for (const [k, E] of [['ball', H.ball], ['fair', H.fair]]) if (E && t >= E.from && t <= E.to) return Object.assign({kind: k}, E); return null; }

/* what a gathering gives each hero who went (iq-m5-404): strain let out; Greywater's regard for each of the first three */
export const GATHER = {ball: {stress: .1, regard: .8}, fair: {stress: .08, regard: .8}, matK: .8};
/* the Harvest Fair's stalls (iq-m5-404): while it is on, materials bought for the guild (the Steward's and yours, sim/steward.js
   matPrice) cost a fifth less */
export const fairOn = g => { const F = g.realm && g.realm.houses && g.realm.houses.fair, t = g.clock || 0; return !!(F && t >= F.from && t <= F.to); };
/* every hour: a gathering that has just ended is remembered (who went from the guild, what happened there) */
export function housesHour(g, away){
  const H = fixHouses(g), t = g.clock || 0;
  for (const kind of ['ball', 'fair']){ const E = H[kind]; if (!E || t <= E.to || E.done) continue; E.done = true;
    const r = rng(hashSeed('gather', kind, E.day, g.realm.seed)), A = new Set(away || []);
    const went = Object.entries(g.heroes).filter(([n, h]) => !A.has(n) && !injured(g, h) && h.duty !== 'guard').map(([n]) => n);
    const rv = g.realm.rivals ? g.realm.rivals.list.filter(q => E.guests.includes(q.id)) : [];
    if (!went.length){ feed(g, kind === 'ball' ? `The ${HOUSES[E.host].name.replace('House ', '')} Ball went on without anyone from the guild.` : 'The Harvest Fair came and went; the guild was busy.'); continue; }
    for (const n of went) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + (kind === 'ball' ? .12 : .08));
    // (iq-m5-404) an evening off lets strain out, and Greywater thinks better of a guild that turns out for its square
    for (const n of went) stressEase(g, n, GATHER[kind].stress);
    { const PL = g.life && g.life.places; if (PL){ const rec = PL.town || (PL.town = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(rec, GATHER[kind].regard*Math.min(3, went.length)); } }
    // bonds warm between heroes who went together
    for (let i = 0; i < went.length; i++) for (let j = i + 1; j < went.length; j++){ const key = [went[i], went[j]].sort().join('|'); g.bonds[key] = Math.min(1, (g.bonds[key] || 0) + .03); }
    if (kind === 'ball'){ addRep(g, E.host, 15 + 3*Math.min(4, went.length), 'ball');
      const lines = [];
      if (rv.length){ const q = r.pick(rv), n = r.pick(went); q.stand = Math.min(100, q.stand + 1); lines.push(`${n} danced with a ${anyCls(r)} of ${q.name}, who think the better of the guild for it`); }
      if (rv.length > 1 && r() < .35){ const q = r.pick(rv); q.stand = Math.max(-100, q.stand - 6); lines.push(`words were had with ${q.name} over an old contract`); }
      if (went.length > 1){ const [a, b] = r.shuffle(went.slice()); lines.push(`${a} and ${b} sat up talking until the lamps burned out`); }
      { const al = allyAtBall(g, E, went); if (al) lines.push(al); }      // a SWORN ally beside the guild at the ball (iq-m5-344; no dice)
      feed(g, `At the ${HOUSES[E.host].name.replace('House ', '')} Ball: ${lines.join('; ')}.`, {good: true, col: HOUSES[E.host].cols[0]});
      if (r() < .3 && !H.patron[E.host] && H.rep[E.host] >= 100){ const cands = SITES.filter(s => HOUSES[E.host].band.includes(s.grade) && !blocked(g, s)); if (cands.length){ const s = r.pick(cands); H.patron[E.host] = {site: s.id, until: g.clock + 3*DAY, posted: dayNo(g)}; feed(g, `Before the night was out, ${HOUSES[E.host].name} asked the guild to clear ${s.name} within three days.`, {col: HOUSES[E.host].cols[0]}); } }
    } else {
      const gold = Math.round(20 + 10*went.length*(1 + r())); earn(g, gold, 'quests');
      feed(g, `At the Harvest Fair ${r.pick(went)} won the ${r.pick(['archery', 'arm-wrestling', 'pie-eating', 'riddle', 'caber'])} contest; the guild comes home ${gold} gold richer and in good spirits.`, {good: true});
      for (const q of rv) if (r() < .3) q.stand = Math.min(100, q.stand + 1);
      { const qn = went[hashSeed('harvestqueen', E.day, g.realm.seed) % went.length]; if (hashSeed('harvestcrown', E.day, g.realm.seed) % 3 === 0) awardNamed(g, 'fair', qn, s => feed(g, `${qn} is crowned at the Harvest Fair. ` + s, {good: true})); }      /* the Harvest Queen's Circlet, now and then (iq-m5-353; by the fair's own hash, no die) */
    }
  }
}

/* ---------------------------------------------------------------- patronage (Treasury II, P1, iq-m5-046)
   Once a house counts the guild as Sworn (its favour at 1,000, earned by deeds: favour is never bought), the guild may
   become its patron: a gift (+100 patronage), sponsoring the house's next Guild Ball (+250; once a ball, and two more
   guilds come), a dowry for a match with a friend of the guild (+400; once a house). At 1,000 patronage the house grants
   a title, a perk and a seat at its table; the perk sleeps while its favour is under Trusted (600). The Steward plays the
   patron only by the Save Purse, out of what is left over (sim/treasuryhub.js). Each perk is small and
   apart from the Trusted perks and the crusade fund:
     Varrow    Knight-Captain of Varrow          the hall's keep 5% less (Varrow's granaries; sim/steward.js upkeepDue)
     Ashcombe  Warden of the Ashcombe Roads      dangers on every road a fifth rarer (sim/events.js)
     Morrandt  Shield of Morrandt                the Ashen Cult rises a tenth slower (a voice at the war council; sim/cult.js)
   State: g.realm.houses.pat {house: n}, .titles {house: day}, .dowry {house: day}, .sponsor {house: the ball's day}. */
export const PATRON = {gift: {base: 6000, pts: 100, name: 'A gift'}, ball: {base: 20000, pts: 250, name: 'Sponsoring the Guild Ball'}, dowry: {base: 60000, pts: 400, name: 'A dowry for a match'}, title: 1000, guests: 2};
export const TITLES = {varrow: {title: 'Knight-Captain of Varrow', perk: 'The hall\'s keep is 5% less: Varrow\'s granaries feed the guild.'},
  ashcombe: {title: 'Warden of the Ashcombe Roads', perk: 'Dangers on every road are a fifth rarer: Ashcombe\'s wardens ride under the guild\'s name.'},
  morrandt: {title: 'Shield of Morrandt', perk: 'The Ashen Cult rises a tenth slower: a voice at Morrandt\'s war council.'}};
const fixPat = g => { const H = fixHouses(g); for (const k of ['pat', 'titles', 'dowry', 'sponsor']) if (!H[k]) H[k] = {}; return H; };
/* a title the guild holds, its perk awake (favour at Trusted or above) */
export const titleOn = (g, k) => { const H = ((g || {}).realm || {}).houses; return !!(H && H.titles && H.titles[k] != null && (H.rep || {})[k] >= 600); };
export const patronage = (g, k) => (fixPat(g).pat[k] || 0);
export const patronOpen = (g, k) => (fixHouses(g).rep[k] || 0) >= 1000;
/* the house that hosts the next Guild Ball */
export const nextHost = g => { const H = fixHouses(g), keys = Object.keys(HOUSES); return keys[(H.balls || 0) % keys.length]; };
/* why the guild may not do this for a house now, or null (cost: the gold, by the Treasury's price scale) */
export function whyNotPatron(g, k, act, cost){
  const H = fixPat(g); if (!HOUSES[k]) return 'No such house.'; if (!patronOpen(g, k)) return `${HOUSES[k].name} must count the guild as Sworn first.`;
  if (H.titles[k] != null) return `The guild is ${TITLES[k].title} already; the house's table is always laid for it.`;
  if (act === 'dowry' && H.dowry[k] != null) return 'A dowry has been given already.';
  if (act === 'ball'){ if (nextHost(g) !== k || H.nextBall == null) return `${HOUSES[k].name} does not host the next Guild Ball.`; if (H.sponsor[k] === H.nextBall) return 'The guild sponsors that ball already.'; }
  if ((g.gold || 0) < cost) return 'Not enough gold.'; return null;
}
/* a patron's act: 'gift', 'ball' or 'dowry'; pay: the Treasury's (sim/treasury.js trePay, passed in, so the books hold it); null when done */
export function patronAct(g, k, act, cost, pay, by){
  const why = whyNotPatron(g, k, act, cost); if (why) return why; const H = fixPat(g), P = PATRON[act], h = HOUSES[k];
  pay(g, cost, `${P.name} for ${h.name}`); H.pat[k] = (H.pat[k] || 0) + P.pts;
  if (act === 'dowry') H.dowry[k] = dayNo(g); if (act === 'ball') H.sponsor[k] = H.nextBall;
  const lead = by === 'steward' ? 'The Steward' : 'The guild', gold = whole(cost);
  feed(g, act === 'gift' ? `${lead} sends ${h.name} a gift worthy of a sworn friend: ${gold} gold.` : act === 'ball' ? `${lead} sponsors ${h.name}'s next Guild Ball in Greywater (${gold} gold): more lanterns, more musicians and more guilds.` : `${lead} gives the dowry for a match between ${h.name} and an old friend of the guild (${gold} gold). The house will not forget it.`, {good: true, col: h.cols[0]});
  if (H.titles[k] == null && H.pat[k] >= PATRON.title){ H.titles[k] = dayNo(g); feed(g, `${h.name} names the guild ${TITLES[k].title}, with a seat at its table. ${TITLES[k].perk}`, {good: true, col: h.cols[0]}); }
  return null;
}
