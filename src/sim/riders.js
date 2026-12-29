/* Riders at dawn (29 Dec, his pick: "your hall is about to fall, a horn sounds, and the guilds and towns you once helped
   come over the hill. Who comes depends on whom you helped."). The simulation's part:
     who owes    read from deeds the save already keeps, never a score of its own: a guild that stood beside us or was helped,
                 a town held on a raid's night or raised again, somebody brought out of a dungeon. Each repays once (paid,
                 g.realm.riders); a new deed after that is a new debt. Never the raiders, nor anyone already at the wall
     who comes   chosen as the raid begins and laid into its inputs (inputs.riders), so what is watched, what is replayed and
                 what is settled away from the screen are one fight; a raid whose inputs hold none plays as it always did.
                 Only for a large raid, only those the news reached in time, three parties and a dozen people at most
     when        nothing here: the fight itself (sim/run.js dawnTick) lights the fire at the gate when the line is
                 failing, and they ride in from the last inn on the road, the real way at a real pace
   They fight by the rules everybody fights by; no foe is made stronger for them; the Steward never counts on them. */
import { HOUR, dayNo } from './realm.js';
import { placeById } from './world.js';
import { pathBetween, legHours, placeName } from './company.js';
import { homeHands, touchRival, rivalSays } from './rivals.js';
import { population } from './life.js';
import { seatOf } from './warband.js';
import { armed } from './callsquads.js';
import { addRegard } from './places.js';
import { rebuildHelped, raidGuard } from './works.js';
import { RESCUE_JOIN } from './questdungeons.js';
import { rng, hashSeed } from './rng.js';
import { the } from './words.js';

export const RIDERS = {parties: 3, people: 12, guild: 5, town: 4, min: 3, raiders: 6, horde: 6,      // how many come at most; the least a guild sends; the least raid that calls anyone
  ride: .5, foot: .75,      // hours on the road against a walk's: in the saddle, and on foot at a trot
  gap: 9,                   // seconds between one party and the next on the same road
  ready: 10,                // seconds to be up and out of the inn
  stop: 1,                  // the last inn is never further off than this many hours' walk
  late: 1.5,                // whoever is still further out than this when the raid begins is too late for it
  owed: 2, log: 12, thanks: {stand: 6, regard: 8}, mourn: 3};
/* what a guild remembers of us, by the words its own history keeps (g.realm.rivals q.hist): the deed, and how much it weighs */
export const DEEDS = [[/^Were brought out of|carried one of theirs in off the pass/, 'brought', 3], [/^Held .* against the Ashen Cult beside/, 'held', 3], [/of the «G» spent a day with them\.$/, 'lent', 2],
  [/^Rode a merchant's wagons safe/, 'caravan', 2], [/^Held Greyhedge's firebreak/, 'fire', 2], [/^Fought a boss alongside/, 'boss', 2], [/^Hunted .* beside the «G»/, 'hunt', 1], [/^Cleared .* beside the «G»/, 'joint', 1]];
const paidOn = (g, key) => { const P = ((g.realm.riders || {}).paid || {})[key]; return P == null ? -1 : P; };
/* who of a town can stand in a fight, and what they take down off the wall to do it with: its watch first, then its strong
   backs, and one who can bind a wound */
const ARMS = [[/guard|watch|knight of|arms master|drill sergeant|castellan|old soldier|pit fighter|mine captain|fencing/, 'knight', 3], [/^priest$|acolyte|sister of|almoner|apothecary|hearth-keeper/, 'cleric', 2], [/hunter|trapper/, 'ranger', 2.5],
  [/smith|woodcutter|striker|smelter|farrier|miner|docker|charcoal/, 'berserker', 2], [/shepherd|herder|fisher|boatman|sailor/, 'ranger', 1], [/carter|farmer|miller|cooper|tanner|ostler/, 'knight', 1]];
const armsOf = p => { const A = /^apprentice|widow/.test(p.role || '') ? null : ARMS.find(x => x[0].test(p.role || '')); return A && {name: p.name, role: p.role, cls: A[1], k: A[2]}; };
/* everyone who owes the guild a debt still unpaid, the weightiest first; read only */
export function owing(g){ const out = [], R = g.realm, day = dayNo(g);
  for (const q of ((R.rivals || {}).list || [])){ if (!q.alive || q.cult || (q.stand || 0) < -20) continue; const key = 'g:' + q.id, from = paidOn(g, key); let w = 0, why = null, best = 0, at = 0;
    for (const e of q.hist || []){ if (!(e.d > 0) || e.day <= from) continue; const D = DEEDS.find(x => x[0].test(e.text || '')); if (!D) continue; w += D[2]; if (D[2] >= best){ best = D[2]; why = D[1]; at = e.day; } }
    if (w >= RIDERS.owed) out.push({key, kind: 'guild', id: q.id, name: q.name, home: seatOf(q), why, w, day: at}); }
  const T = {}, owe = (id, why, w, d) => { if (!placeById(id) || d <= paidOn(g, 't:' + id)) return; const x = T[id] || (T[id] = {key: 't:' + id, kind: 'town', id, name: placeName(id), home: id, why, w: 0, day: d, best: 0}); x.w += w; if (w >= x.best){ x.best = w; x.why = why; x.day = d; } };
  for (const e of ((R.dyn || {}).raids || [])) if (e.held && !e.by) owe(e.place, 'held', 3, e.day);
  for (const [id, L] of Object.entries(R.works || {})) for (const w of Array.isArray(L) ? L : []) if (w.kind === 'rebuild' && w.done != null && rebuildHelped(w)) owe(id, 'rebuilt', 3, Math.floor(w.done/24));
  for (const x of ((g.life || {}).quests || [])) if (x.state === 'done' && x.place && ((((g.life || {}).places || {})[x.place] || {}).regard || 0) >= 20) owe(x.place, 'quest', 1, Math.floor((x.end || 0)/24));
  for (const x of Object.values(T)) if (x.w >= RIDERS.owed) out.push(x);
  for (const x of ((R.qd || {}).list || [])){ const n = x.npc; if (x.kind !== 'rescue' || x.state !== 'done' || !n || n.at !== 'safe' || (n.mendUntil || 0) > (g.clock || 0) || !RESCUE_JOIN.fits.test(n.role || '') || (g.heroes || {})[n.name]) continue; const key = 'p:' + n.name; if ((x.closed || 0) <= paidOn(g, key) || day - (x.closed || 0) < 2) continue;
    out.push({key, kind: 'person', id: n.home, name: n.name, home: n.home, role: n.role, look: n.look || null, why: 'rescued', w: 2.5, day: x.closed || 0}); }
  return out.sort((a, b) => b.w - a.w || b.day - a.day || (a.key < b.key ? -1 : 1)); }
/* a road's hours on foot to the hall, and the last inn on it (Greywater, for most; the last farm where nothing is near) */
const walk = (g, from) => { try { return legHours(g, pathBetween(from, 'hall', g, {roads: true})); } catch (e){ return 99; } };
const lastInn = g => Math.min(RIDERS.stop, walk(g, 'town'));
/* the people of a debt: a guild's best who are truly at home, a town's own guards and stout folk by name, the one brought out */
function people(g, D){
  if (D.kind === 'guild'){ const q = g.realm.rivals.list.find(z => z.id === D.id), at = homeHands(q, g.clock || 0).filter(h => h.name); if (at.length < RIDERS.min + 1) return [];
    return at.slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)).slice(0, Math.min(RIDERS.guild, Math.ceil(at.length/2))).map(h => ({name: h.name, cls: h.cls || 'knight', lv: h.lv || 1, rank: q.rank, whole: true})); }
  const P = placeById(D.home), lv = 6 + 6*((P && P.size) || 1) + raidGuard(g, D.home);
  if (D.kind === 'person') return armed([{name: D.name, cls: /hunter|bow|scout/.test(D.role || '') ? 'ranger' : /smith|foreman|sellsword/.test(D.role || '') ? 'berserker' : 'knight', lv}], 'rider:' + D.key);
  const all = population(D.home).map(armsOf).filter(Boolean).sort((a, b) => b.k - a.k), heal = all.find(p => p.cls === 'cleric'), bows = all.filter(p => p.cls === 'ranger').slice(0, 1), L = [heal, ...bows].filter(Boolean); for (const p of all) if (L.length < RIDERS.town && !L.includes(p) && p.cls !== 'cleric') L.push(p);
  return armed(L.sort((a, b) => b.k - a.k).map(p => ({name: p.name, cls: p.cls, lv, role: p.role})), 'rider:' + D.key); }
/* who would ride for the hall in this raid, laid into its inputs as it begins. seen: when the news went out; out: names of guilds
   that raid or already stand here. Never writes to the guild. [] when it is a raid to be feared and nobody owes the guild
   anything or can be there; null when no such help belongs to it at all (a small raid, the Cult's last) */
export function ridersFor(g, o){
  if (!o.large) return null; const t = g.clock || 0, news = Math.max(0, (t - (o.seen != null ? o.seen : t))/HOUR), owed = owing(g), inn = owed.length ? lastInn(g) : 0, out = [], not = new Set((o.not || []).map(String)), names = new Set(Object.keys(g.heroes || {}).concat(o.names || [])); let n = 0; const kinds = {guild: 0, town: 0, person: 0}, most = {guild: 2, town: 2, person: 1};
  for (const D of owed){ if (out.length >= RIDERS.parties || n >= RIDERS.people) break; if (kinds[D.kind] >= most[D.kind] || (D.kind === 'guild' && not.has(String(D.id)))) continue;
    const mounted = D.kind !== 'town' || (placeById(D.home) || {}).kind === 'capital', k = mounted ? RIDERS.ride : RIDERS.foot, road = walk(g, D.home), left = Math.max(inn*k, Math.min(road, inn)*k, road*k - Math.max(0, news - 2)); if (left > inn*k + RIDERS.late) continue;      /* (two hours for the news to reach them and the horses to be saddled) */
    const who = people(g, D).filter(p => !names.has(p.name)).slice(0, RIDERS.people - n); if (!who.length || (D.kind === 'guild' && who.length < RIDERS.min)) continue;
    const q = D.kind === 'guild' ? g.realm.rivals.list.find(z => z.id === D.id) : null; for (const p of who) names.add(p.name); n += who.length; kinds[D.kind]++;
    out.push({key: D.key, kind: D.kind, id: D.id, name: D.name, why: D.why, cols: q ? q.banner.cols.slice() : null, charge: q ? q.banner.charge : null, mounted, ride: Math.round((RIDERS.ready + left*HOUR)*10)/10, again: ((g.realm.riders || {}).rode || []).some(x => x.key === D.key), look: D.look || null, role: D.role || null, captain: q ? who[0].name : null, heroes: who.map(p => JSON.parse(JSON.stringify(p)))}); }
  out.sort((a, b) => a.ride - b.ride || (a.key < b.key ? -1 : 1)); for (let i = 1; i < out.length; i++) out[i].ride = Math.max(out[i].ride, out[i - 1].ride + RIDERS.gap); return out; }      /* (one road: a party behind another keeps behind it) */
/* whether a raid is one that could truly take the hall: a warband in numbers, a horde, a great beast */
export const largeRaid = o => !!(o.beast || (o.horde || 0) >= RIDERS.horde || (o.raiders || 0) >= RIDERS.raiders) && !o.last;
/* the raid is over and somebody rode (res.riders, sim/run.js dawnOut): the debt is paid and the friendship the warmer for it,
   their dead are taken off their own guild's roll, and it is told. Only who truly came: a party turned round on the road when
   the horns said it was over still holds the debt. Returns what the morning after needs, null when no fire was lit */
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
export function ridersAfter(g, L, res){ const Z = res.riders; if (!Z) return null; const S = g.realm.riders || (g.realm.riders = {paid: {}, rode: []}), day = dayNo(g), P = L.inputs.riders || [], out = {lit: Z.lit, came: []};
  for (const c of Z.came){ const p = P.find(x => x.key === c.key); if (!p) continue; S.paid[p.key] = day; const again = S.rode.some(x => x.key === p.key), n = p.heroes.length, dead = c.dead || [], hurt = c.down.filter(x => !dead.includes(x)); S.rode.push({key: p.key, kind: p.kind, name: p.name, day, why: p.why, won: !!res.won, dead: dead.slice()});
    out.came.push({key: p.key, kind: p.kind, id: p.id, name: p.name, why: p.why, cols: p.cols, charge: p.charge, look: p.look, role: p.role, mounted: p.mounted, again, n, folk: p.heroes.map(h => ({name: h.name, cls: h.cls, lv: h.lv, role: h.role || null})), dead, hurt});
    if (p.kind === 'guild'){ const q = g.realm.rivals.list.find(z => z.id === p.id); if (q){ if (dead.length) q.heroes = q.heroes.filter(h => !dead.includes(h.name)); touchRival(g, q, RIDERS.thanks.stand, 'riders', dead.length ? `Rode for the «G»'s hall, and ${dead.length > 1 ? `${dead.length} of theirs` : dead[0]} did not ride home.` : 'Rode for the «G»\'s hall when it was falling.');
        rivalSays(g, q, dead.length ? 'rode_dead' : 'rode_hall', {who: dead[0]}, rng(hashSeed('rode', g.realm.seed, q.id, day))); } }
    else { const LF = g.life || {}, rec = (LF.places || {})[p.id]; if (rec) addRegard(rec, RIDERS.thanks.regard); }
    const told = p.kind === 'guild' ? the(p.name) : p.kind === 'town' ? `${n} from ${p.name}` : p.name, T = told[0].toUpperCase() + told.slice(1);
    feed(g, `${T} saw the fire at the gate and rode for the «G».${dead.length ? ` ${dead.join(' and ')} ${dead.length > 1 ? 'are' : 'is'} laid out in the great hall, and the «G» will not forget it.` : ''}`, {good: !dead.length, rival: p.kind === 'guild' ? p.id : undefined, col: p.cols ? p.cols[0] : undefined, riders: true}); }
  S.rode = S.rode.slice(-RIDERS.log);
  if (!out.came.length) feed(g, P.length ? 'The fire was lit at the gate, but it was over before anybody could ride.' : 'The fire was lit at the gate. Nobody came: the «G» has no friend within a ride of the hall who owes it that much.', {bad: !res.won, riders: true});
  return out; }
/* everyone who has ridden for the hall, newest first, for the wall of the great hall and the talk */
export const rode = g => ((g.realm.riders || {}).rode || []).slice().reverse();
/* why each came, in a sentence (the card on them, the gate lodge's list) */
export const WHY = {brought: 'The guild brought theirs home once.', held: 'The guild stood with them against the Cult.', lent: 'The guild lent them its own when they asked.', caravan: 'The guild rode their road with them.', fire: 'The guild stood on their firebreak.', boss: 'The guild stood beside them when it was worst.', hunt: 'The guild hunted beside them.', joint: 'The guild went down into the dark with them.', rebuilt: 'The guild raised their homes again.', quest: 'The guild saw their trouble through.', rescued: 'The guild brought them out of a dungeon alive.'};
export const RIDERS_TIPS = {
  gateFire: {title: 'The fire at the gate', what: 'A great fire the Steward has lit by the hall\'s gate when its defenders are being overrun.', forWhat: 'It is seen for miles. Anyone who owes the guild a debt, and is near enough, takes horse for the hall.',
    how: 'He lights it by himself, in a large raid only, and only once the line is truly failing. A raid the hall can hold never sees it, and he never plans a defence around who might come.', page: 'riders'},
  ridersCame: {title: 'Who rode for us', what: 'Those who saw the fire at the gate and came: another guild\'s heroes, a town\'s own people, or somebody the guild once brought out of a dungeon.', forWhat: 'They fight as themselves, with their own arms, and whoever they lose is lost to them. Coming warms them to the guild still more.',
    how: 'Stand by other guilds when they call, hold a town the Cult marches on, help one rebuild, and bring lost people home. Each debt is repaid once, and a new deed makes a new one. Those too far off to be there in time cannot come.', page: 'riders'}};
