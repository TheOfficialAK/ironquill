/* The Ashfall War in the game (AW5; docs/designs/war-design.html W1 A, W3 A, W7 A, W8 as the user changed it, section 9).
   Ashgrave is no longer hunted as a roaming beast (sim/beasts.js pickTier never sends the dragon): before the war he is
   only seen in the sky. At rank S with the Crypt of Ash cleared the war opens: his host gathers before Highmoor and the
   Steward marches the Company there (THE ASHFALL WAR card, MARCH ON HIGHMOOR, the Steward's call after a day). Once the
   Company is resting at Highmoor the war begins (R.ashfall.war: its seed, the forces drawn from the save, Ashgrave's
   memory; played live by main.js and replayed from its ticks and the cards answered, as a contract is), and the whole
   game waits while you are away mid-battle (main.js beginAway). Won: the great beast's mark (sim/endgame.js), his skull in
   the trophy hall, the prize, the ranking's prizes (sim/beasts.js beastShare, rankPrize), the Hall of Fame; renown within
   a great kill's cap. Lost: nobody dies, the host burns part of the realm (towns scorched until rebuilt), and he returns in
   about two weeks healed whole, slightly stronger and smarter (sim/war.js warMemory). Once slain he never returns. */
import { dayNo, siteById } from './realm.js';
import { hashSeed, rng } from './rng.js';
import { fixEnd } from './endgame.js';
import { fixCompany, companyParty, companyPlace, setNext } from './company.js';
import { fixSquads, squadLine } from './squads.js';
import { HOUSES, fixHouses, repTier } from './houses.js';
import { PLACES } from './world.js';
import { standingAt } from './places.js';
import { allies } from './together.js';
import { standWord } from './rivals.js';      // a guild's regard in words, for WHO RIDES (iq-m5-403)
import { scorch } from '../world/rules.js';
import { beastShare, rankPrize } from './beasts.js';
import { warMemory, WAVES } from './war.js';
import { EMB, emJoins, emWarHero, emComes } from './emeritus.js'; import { emToBed } from './emrest.js';
import { heroFight } from './run.js';      // a hero's fight numbers from gear, path and passives, for the war (iq-m5-403)
import { lootKit, starterKit, SLOTS } from './items.js';
import { gradeTop, capRarity } from './realm.js';
import { stewardSub } from './subclasses.js';
const awayLine = (g, q) => { try { return squadLine(g, q); } catch (e) { return 'Away now'; } };      // a squad's whereabouts in words, for the musters (iq-m5-403)

export const AF = {back: [12, 16], burn: 3, allies: 3, finder: 2, militia: [2, 8], bowmen: 3, ask: 1, near: 'highmoor', log: 30};
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

export function fixAsh(g){ const R = g && g.realm; if (!R) return null; const A = R.ashfall || (R.ashfall = {n: 0, mem: {}, war: null, ask: null, back: 0, won: 0, log: []});
  if (!A.mem) A.mem = {}; if (!Array.isArray(A.log)) A.log = []; return A; }
/* the war's door: rank S, the Crypt of Ash cleared, Ashgrave not yet slain, back from his last withdrawal */
/* the war's opening rule (the user's choice A, 30 Nov): rank S, the Crypt of Ash cleared, and all four founders at level 100
   (seats 5 and 6 never count) */
const FOUNDER_NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja'];      /* (named here, not imported from people.js: that import loops back into the curios before the north's places are laid) */
export const founderGap = g => FOUNDER_NAMES.filter(n => g.heroes && g.heroes[n] && (g.heroes[n].lv || 0) < 100);
const said = ns => ns.length > 1 ? ns.slice(0, -1).join(', ') + ' and ' + ns[ns.length - 1] : ns[0];
export function ashWhy(g){      // what still holds the war back, in plain words ('' when nothing does)
  const R = g.realm || {}, why = [];
  if (R.rank !== 'S') why.push('the guild has yet to reach rank S');
  if (!(R.sites && R.sites.ash && R.sites.ash.clears)) why.push('the Crypt of Ash has yet to be cleared');
  const ns = founderGap(g); if (ns.length) why.push(`${said(ns)} ${ns.length > 1 ? 'have' : 'has'} yet to reach level 100`);
  return why.length ? why.join('; ').replace(/^./, c => c.toUpperCase()) + '.' : ''; }
export function ashOpen(g){ const R = g.realm, E = fixEnd(g), A = fixAsh(g);
  return !!(R && R.rank === 'S' && R.sites && R.sites.ash && R.sites.ash.clears && !founderGap(g).length && E && !E.bossSlain && dayNo(g) >= (A.back || 0)); }
export const warOn = g => !!(g.realm && g.realm.ashfall && g.realm.ashfall.war && !g.realm.ashfall.war.done);
function note(g, k, text, o){ const A = fixAsh(g); A.log.push(Object.assign({day: dayNo(g), k, text}, o || {})); if (A.log.length > AF.log) A.log.shift(); feed(g, text, Object.assign({war: true}, o || {})); }

/* once a day (from changes.js worldDay): the host gathers, the card asks, the Steward's march after a day */
export function ashfallDay(g){
  const A = fixAsh(g); if (!A || A.war) return;
  if (!ashOpen(g)){      // the realm hears him stir once the crypt is cleared at rank S, and waits on the founders
    const R = g.realm || {}, E = fixEnd(g), gap = founderGap(g).join(',');
    if (R.rank === 'S' && R.sites && R.sites.ash && R.sites.ash.clears && E && !E.bossSlain && !A.n && A.waitSaid !== gap){ A.waitSaid = gap;
      note(g, 'wait', gap ? `Ashgrave the Old Flame stirs under the Cinder Reach, but the realm will not call its guilds to Highmoor until the founders stand at their height: ${ashWhy(g)}` : 'Ashgrave the Old Flame stirs under the Cinder Reach: the founders stand at their height.'); }
    return; }
  if (!A.ask){ A.ask = {day: dayNo(g)}; note(g, 'gather', A.n ? 'Ashgrave is seen over the Cinder Reach again, healed whole, and his host gathers on the road to Highmoor.' : 'Ashgrave the Old Flame has been seen over the Cinder Reach: the Ashen Cult and his brood gather on the road to Highmoor. The realm calls every guild to its walls.', {good: false}); return; }
  if (!A.ask.yes && dayNo(g) - A.ask.day >= AF.ask) answerAsh(g, true, 'steward'); }
/* MARCH ON HIGHMOOR (the card's only answer; NOT YET holds a day) */
export function answerAsh(g, yes, by){ const A = fixAsh(g); if (!A.ask) return false; if (!yes){ A.ask.day = dayNo(g); return true; }
  A.ask.yes = by || 'you'; setNext(g, AF.near); note(g, 'march', `The Company marches on Highmoor to stand before its walls${by === 'steward' ? ', the Steward\'s call' : ''}.`);
  emComes(g, 'war', 'Highmoor', feed); return true; }
/* every hour (from camps.js basesHour): the war begins once the Company is resting at Highmoor */
export function ashfallHour(g){ const A = fixAsh(g); if (!A || A.war || !A.ask || !A.ask.yes || !ashOpen(g)) return;
  if (companyPlace(g) !== AF.near) return;
  A.war = {seed: hashSeed('ashfall', g.realm.seed, A.n, dayNo(g)), day: dayNo(g), inputs: warInputs(g), mem: Object.assign({}, A.mem), ticks: 0, cards: [], done: false};
  note(g, 'begin', 'The Ashfall War begins before Highmoor: the host comes down the north road.'); }

/* an old save's roaming dragon (save version 9): it flies off to the Ashgate, the card asking to hunt it gone, the hunt
   called off; nothing it did is undone */
export function retireDragon(g){
  const B = g.realm && g.realm.beasts; if (!B || !Array.isArray(B.list)) return 0; let n = 0;
  for (const b of B.list) if (b.kind === 'dragon' && !b.gone){ b.gone = {day: dayNo(g), by: 'away'}; n++;
    if (B.ask && B.ask.id === b.id) B.ask = null; if (B.hunt && B.hunt.id === b.id) B.hunt = null; }
  if (n) feed(g, 'Ashgrave the Old Flame has flown off to the Ashgate. He will come again, with all his host, against Highmoor.', {bad: true});
  return n; }

/* the forces from the save: the Company, the squads and guilds on WHO RIDES (ashChoices: yours, else the Steward's), the houses' knights
   by their regard, the militias of the towns that count the guild Friends or better, the realm's bowmen */
/* WHO RIDES (iq-m5-403, the user: "for the unending and the ashfall war, we can team up with other guilds or my own squads
   right? please ensure the UI is intuitive and makes sense and doesnt limit us", and "there can be suggested for these,
   but always allow me to choose"): every squad of the guild's and every guild that might ride to Highmoor, each with what
   it is and, when it cannot, why in plain words; the Steward's suggestion (every squad at home, the sworn allies, then the
   friendliest guilds: what rode before there was a choice) with a word on each. A.muster holds your own line-up (keys
   'sq<id>', 'g<id>'), null while the Steward's stands; it can change until the war begins (warInputs reads it then).
   A squad picked that is still away when the war begins cannot ride, and the sheet says so. */
export const AF_GUILDS = () => AF.allies + AF.finder;
export function ashChoices(g){ const A = fixAsh(g), H = g.heroes, P = companyParty(g), co = new Set(P.names), out = [], lvl = n => (H[n] && H[n].lv) || 1;
  for (const q of fixSquads(g).list){ const ms = q.members.filter(n => H[n] && !co.has(n)), lv = ms.length ? Math.round(ms.reduce((s, n) => s + lvl(n), 0)/ms.length) : 0;
    out.push({key: 'sq' + q.id, k: 'squad', id: q.id, own: true, name: q.name || `Squad ${q.id}`, lv, n: ms.length, away: !!q.trip, why: ms.length ? null : 'Every one of its heroes rides with the Company already.',
      line: !ms.length ? null : q.trip ? `${awayLine(g, q)}: it rides only if it is home when the war begins.` : `Your squad: ${ms.length} hero${ms.length === 1 ? '' : 'es'}, level ${lv}, at home.`}); }
  const AL = allies(g), alId = new Set(AL.map(q => q.id));
  for (const q of ((g.realm.rivals || {}).list || [])){ if (!q.alive || q.cult) continue; const a = alId.has(q.id), hs = (q.heroes || []).slice(0, 4), lv = hs.length ? Math.round(hs.reduce((s, h) => s + h.lv, 0)/hs.length) : 0, sw = standWord(q.stand || 0);
    out.push({key: 'g' + q.id, k: 'guild', id: q.id, ally: a, stand: sw, name: q.name, lv, n: hs.length, why: !hs.length ? 'No heroes left to send.' : !a && (q.stand || 0) < 0 ? `${sw} to the guild: they will not ride at its call.` : null,
      line: null}); const c = out[out.length - 1]; if (!c.why) c.line = `${a ? 'A sworn ally' : sw}, level ${lv}: a party of ${hs.length}.`; }
  const sug = [], sw = {};
  for (const c of out) if (c.own && !c.why && !c.away){ sug.push(c.key); sw[c.key] = 'your squad, at home'; }
  for (const q of AL.slice(0, AF.allies)){ const c = out.find(z => z.key === 'g' + q.id); if (c && !c.why){ sug.push(c.key); sw[c.key] = 'a sworn ally'; } }
  for (const c of out.filter(z => z.k === 'guild' && !z.ally && !z.why).sort((a, b) => ((((g.realm.rivals || {}).list || []).find(q => q.id === b.id) || {}).stand || 0) - ((((g.realm.rivals || {}).list || []).find(q => q.id === a.id) || {}).stand || 0) || a.id - b.id).slice(0, AF.finder)){ sug.push(c.key); sw[c.key] = `${c.stand.toLowerCase()}, the best regard among the other guilds`; }
  for (const c of out) if (sw[c.key]) c.sugWhy = sw[c.key];
  out.sort((a, b) => (!!a.why - !!b.why) || (a.k === b.k ? 0 : a.k === 'squad' ? -1 : 1) || (b.ally ? 1 : 0) - (a.ally ? 1 : 0) || b.lv - a.lv || a.id - b.id);
  const pick = A.muster && Array.isArray(A.muster.keys) ? A.muster.keys.filter(k => out.some(c => c.key === k && !c.why)) : sug;
  return {choices: out, suggest: sug, pick, mine: !!(A.muster && Array.isArray(A.muster.keys)), guilds: AF_GUILDS()}; }
/* your line-up for the war (null: the Steward's suggestion again). Returns null or why not */
export function setAshMuster(g, keys){ const A = fixAsh(g); if (A.war) return 'The war has begun: those who rode are on the field.';
  if (keys == null){ A.muster = null; return null; }
  const C = ashChoices(g), K = [...new Set(keys)];
  for (const k of K){ const c = C.choices.find(z => z.key === k); if (!c) return 'That party is not among those who could ride.'; if (c.why) return `${c.name}: ${c.why.charAt(0).toLowerCase() + c.why.slice(1)}`; }
  if (K.filter(k => k.startsWith('g')).length > C.guilds) return `${C.guilds} guilds at most answer the call beside the guild's own.`;
  A.muster = {keys: K, day: dayNo(g)}; return null; }
/* a hero's numbers for the war (iq-m5-403, the user: "it's not about odds right it's about equipment and skills etc"):
   the item card's own reckoning (sim/run.js heroFight: gear, path, passives, drilling, scars), the same for every hero on
   the field. A hero of another guild wears the kit its guild really has (items.js lootKit at its rank's grades, the
   rule a raider of theirs fights by), seeded by the guild and the hero so it is the same kit every time; an empty slot of
   one of ours the common kit, as in a dungeon */
export function warFight(h){ const lv = h.lv || 1, kit = starterKit(rng(hashSeed('warkit', h.name, h.cls, lv)), h.cls, lv), G = Object.assign({}, h.gear || {});
  for (const sl of SLOTS) if (!G[sl]) G[sl] = kit[sl];      /* (an empty slot filled from the common kit, as a dungeon run fills it: sim/run.js kitFor) */
  const F = heroFight(Object.assign({}, h, {gear: G})); return {hp: Math.round(F.hp), dps: Math.round(F.dps*100)/100, hps: Math.round(F.hps*100)/100, arm: Math.round(F.arm*1000)/1000}; }
export function guildWarHero(q, h, i){ const r = rng(hashSeed('ashkit', q.id, i, h.cls, h.lv)), H = {name: `${q.name} ${i + 1}`, cls: h.cls, lv: h.lv || 1, traits: [], gear: h.gear || lootKit(r, h.cls, h.lv || 1, q.rank ? gradeTop(q.rank) : Math.max(1, Math.min(8, 1 + Math.floor((h.lv || 1)/12))), capRarity)};
  H.sub = h.sub || (H.lv >= 10 ? stewardSub(H) : null); return {name: H.name, cls: h.cls, level: H.lv, fight: warFight(H)}; }
export function warInputs(g){
  const groups = [], H = g.heroes, C = fixCompany(g), P = companyParty(g), lvl = n => (H[n] && H[n].lv) || 1;
  const names = P.names.filter(n => H[n]), pick = new Set(ashChoices(g).pick);      /* (who rides: your line-up, else the Steward's, iq-m5-403) */
  groups.push({name: 'the Company', kind: 'party', ours: true, level: Math.round(names.reduce((s, n) => s + lvl(n), 0)/Math.max(1, names.length)), heroes: names.map(n => ({name: n, cls: H[n].cls, level: lvl(n), ours: true, company: C.members.includes(n), fight: warFight(H[n])}))});
  for (const q of fixSquads(g).list){ if (q.trip || !pick.has('sq' + q.id)) continue; const ms = q.members.filter(n => H[n] && !names.includes(n)); if (!ms.length) continue;
    groups.push({name: q.name || `Squad ${q.id}`, kind: 'party', ours: true, level: Math.round(ms.reduce((s, n) => s + lvl(n), 0)/ms.length), heroes: ms.map(n => ({name: n, cls: H[n].cls, level: lvl(n), ours: true, fight: warFight(H[n])}))}); }
  const RL = ((g.realm.rivals || {}).list || []), gk = [...pick].filter(k => k.startsWith('g')).slice(0, AF_GUILDS());
  for (const k of gk){ const q = RL.find(z => 'g' + z.id === k); if (!q || !q.alive || q.cult) continue; const hs = (q.heroes || []).slice(0, 4); if (!hs.length) continue; const lv = Math.round(hs.reduce((s, h) => s + h.lv, 0)/hs.length);
    groups.push({name: q.name, kind: 'party', guild: q.name, level: lv, heroes: hs.map((h, i) => guildWarHero(q, h, i))}); }
  const em = emJoins(g, 'war'); if (em) groups[0].heroes.push(emWarHero(g));      /* Alastair in the Company's post (never counted in its level) */
  const lvAll = groups[0].level || 80, HS = fixHouses(g);
  for (const k of Object.keys(HOUSES)){ const t = repTier(HS.rep[k] || 0); for (let i = 0; i < Math.max(1, t - 1); i++) groups.push({name: `${HOUSES[k].name}'s knights`, kind: 'knights', level: lvAll - 10}); }
  const friends = PLACES.filter(p => p.kind !== 'village' && standingAt(g, p.id).step >= 2).length, nm = Math.max(AF.militia[0], Math.min(AF.militia[1], friends));
  for (let i = 0; i < nm; i++) groups.push({name: i ? `militia of the realm (${i + 1})` : 'Highmoor\'s militia', kind: 'militia', level: lvAll - 20});
  for (let i = 0; i < AF.bowmen; i++) groups.push({name: `the King's bowmen (${i + 1})`, kind: 'bowmen', level: lvAll - 20});
  return {level: lvAll, groups, em: em ? EMB.foe.war : null};
}

/* the war's end, from main.js once the war is over */
export function ashfallEnd(g, W){
  const A = fixAsh(g), war = A.war; if (!war || war.done) return null; war.done = true; A.n++; if (W.heroes.some(h => h.em && h.down)) emToBed(g, AF.near);
  const dealt = W.heroes.filter(h => h.harm > 0).sort((a, b) => b.harm - a.harm || a.id - b.id).map(h => [h.name, Math.round(h.harm)]),
    healed = W.heroes.filter(h => h.healed > 0).sort((a, b) => b.healed - a.healed || a.id - b.id).map(h => [h.name, Math.round(h.healed)]);
  const res = {bt: {rank: {dealt, healed, all: dealt.reduce((s, x) => s + x[1], 0)}}}, ours = W.heroes.filter(h => h.ours).map(h => h.name);
  if (W.over.won){
    const b = {id: 'ashfall' + A.n, kind: 'dragon', tier: 'great', near: AF.near, region: 'heartland', from: [0, 0], to: [0, 0], t0: 0, t1: 0};
    const out = beastShare(g, b, ours, 1, res, null);
    const H = {k: 'giant', id: 'ash', name: 'Ashgrave the Old Flame', o: {level: war.inputs.level}, res, names: W.heroes.map(h => h.name)};
    const pr = rankPrize(g, H, true); A.won = dayNo(g); A.war = null; A.last = {won: true, day: dayNo(g), prize: pr, climax: W.snap ? {snap: W.snap, cards: (W.answers || []).filter(a => a.tick >= W.snap.tick), n: W.tick - W.snap.tick} : null};      /* (the war's record, so the Hall of Fame can play it again: R10 FN-U1, the main session's A) */
    note(g, 'won', 'The Ashfall War is won: Ashgrave the Old Flame is slain before the walls of Highmoor, and the realm sings of the «G».', {good: true});
    return {won: true, out, prize: pr}; }
  // lost: the host burns part of the realm and withdraws; he returns in about two weeks, healed, stronger, smarter
  A.mem = warMemory(W); const r = rng(hashSeed('ashfall-lost', g.realm.seed, A.n)), day = dayNo(g);
  A.back = day + r.int(AF.back[0], AF.back[1]);
  const hm = PLACES.find(p => p.id === AF.near), near = PLACES.filter(p => p.id !== AF.near && p.region === (hm ? hm.region : 'heartland') && p.kind !== 'capital').sort((a, b) => a.id < b.id ? -1 : 1);
  const burned = r.shuffle(near.slice()).slice(0, AF.burn).map(p => { scorch(g, p.id); return p.name; });
  A.war = null; A.ask = null; A.last = {won: false, day, burned, back: A.back, why: W.over.why};
  note(g, 'lost', `The Ashfall War is lost: the lines before Highmoor broke and the host burned ${burned.join(', ')} before it drew off. Ashgrave will come again, and he remembers how he was fought.`, {bad: true});
  return {won: false, burned};
}
/* words for the card and the tips */
export const WARF_TIPS = {
  ashfall: {title: 'The Ashfall War', forWhat: 'The end game\'s last battle: how the great beast\'s mark is met.', what: 'Ashgrave the Old Flame comes against Highmoor with the Ashen Cult and his brood in seven waves. The realm stands in three lines before the walls: the Company, the squads and guilds you choose on WHO RIDES (the Steward suggests every squad at home, your sworn allies and the friendliest guilds), the houses\' knights and the towns\' militias.',
    how: 'Reach rank S, clear the Crypt of Ash and bring all four founders, Brann, Wren, Odrin and Brynja, to level 100 (seats 5 and 6 do not count); the quest book\'s END GAME page says what is still missing. When his host gathers, march on Highmoor; the war begins once the Company rests there. Break his wings, claws, tail and jaw in any order, then the Ember Heart. Lost, he comes back in about two weeks, healed and a little stronger and smarter.', page: 'ashfall'},
  ashParts: {title: 'Ashgrave\'s parts', forWhat: 'What to break and why.', what: 'His two wings let him fly and burn a whole line; his foreclaws sweep posts and grab heroes; his tail smashes engines behind him; his jaw breathes fire and roars. Broken, each takes its moves for good.', how: 'Name a part on the strike card, or leave it to the Steward\'s call: the leader reads it like a kill order.', page: 'ashfall'},
  warPost: {title: 'A post of the line', forWhat: 'Where a company stands and holds.', what: 'Each of the three lines has six posts: the two flanks, the two centres, the engines and the reserve behind. Green holds, amber is pressed or falling back, red is badly pressed, grey is empty.', how: 'Tap a post on the strip to look at it. In a lull its card offers HOLD, FALL BACK or SEND THE RESERVE.', page: 'ashfall'},
  warMuster: {title: 'Who rides', forWhat: 'Your say in who stands before Highmoor beside the Company.', what: 'Every squad of the guild\'s and every guild that might answer the realm\'s call: up to five guilds, any mix of allies and others, and as many of your squads as you like. The Steward suggests every squad at home, the sworn allies and the guilds that think best of you; you pick any others, or fewer. The houses\' knights, the militias and the King\'s bowmen come whatever you pick.', how: 'WHO RIDES on THE ASHFALL WAR\'s card while his host gathers, or on the quest book\'s THE END GAME until the war begins: PICK and DROP, STEWARD\'S PICKS or CLEAR. A squad away when the war begins cannot ride.'},
  warGround: {title: 'The ground outside Highmoor', forWhat: 'Where the host gathers before the Ashfall War, and what is left there afterwards.', what: 'While his host gathers, every company that will ride comes to the meadow under Highmoor\'s south wall by the roads and pitches its tents, drills and waits. After the war the same ground is the field: the hurt are tended, what burned is cleared and each company raises a cairn before it goes home.', how: 'Tap the line about it on the MAP or the ground itself to watch. WHO RIDES there is your say in who comes. Nothing waits on it: the war begins once the Company rests at Highmoor.', page: 'ashfall'},
  emberHeart: {title: 'The Ember Heart', forWhat: 'The last part: never a weakened state.', what: 'With every outer part broken his chest splits on the Ember Heart: a full bar as large as all the parts together, and new moves as dangerous as all he lost.', how: 'Keep the strikers up with healers; every blow at the heart splashes fire back on the one who struck it.', page: 'ashfall'}};
export { WAVES };
