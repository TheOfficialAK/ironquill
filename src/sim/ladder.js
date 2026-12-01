/* The unlock ladder (iq-m5-077; the user, 2 Nov: "keep play's pace as it is, but ensure that as the dungeons progress there
   is more and more interesting content unlocked at higher levels so it doesn't feel monotonous or grindy", and "elite and
   mythic monsters can have auras ... a large horned demon boss whose body is on fire ... all amongst others").
   Each grade brings something new to watch, on top of everything the grade before had:
     - auras on elite monsters from Grade III (fire, frost and rot first; shadow and thorns at IV; storm and blood at V;
       false-hallowed light at VI; the void at VII), each doing something in the fight, said in plain words;
     - mythic monsters from Grade VI: rare, larger, an aura and a name, a fine piece of gear when they fall;
     - mythic masters drawn by hand at their great size from Grade VI (the Burning Lord among them: view/mythicart.js);
     - floor conditions (lightless, cursed, burning, flooded, collapsing, echoing) and mid-run happenings (a shrine's
       blessing or curse, a wounded scout of a lost patrol, an ambush, a vault behind its guardian), each staged in the
       dungeon (sim/delve.js) with plain-English dice where a test applies, costs and rewards that are hard but fair;
     - puzzle twists past Grade III (a guardian wakes, the stone is unstable, an echo answers);
     - at the top grades, a sealed under-vault may open somewhere once a Grade VII or VIII master falls: a short-lived
       dungeon deeper than any other, kept by a mythic master (sim/changes.js openSite, deep).
   The plan for a contract is drawn here from its own random stream (planLadder, from sim/trip.js contractOpts), so a
   contract at Grades I to II with nothing new is what it always was; what the guild met lately is left out for a few
   contracts (LAD.span), like the puzzles' span. Nothing here counts rooms or floors for the player. */
import { rng, hashSeed } from './rng.js';

export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
/* the tuning: chances by grade (index = grade), how many recent contracts' modifiers, events and auras are left out */
export const LAD = {
  mod: [0, 0, .14, .2, .24, .28, .3, .33, .36, .4, .44],      // (IX and X, M6.5: the mythic grades carry on)        // a floor carries a condition (never two the same in one contract)
  event: [0, 0, .3, .4, .45, .5, .5, .55, .55, .6, .6],         // a contract holds one happening, on one floor
  elite: [0, 0, 0, .3, .4, .5, .55, .6, .65, .7, .75],          // an elite carries an aura
  mythic: [0, 0, 0, 0, 0, 0, .14, .2, .26, .34, .42],            // a floor holds a mythic monster (one at most)
  twist: [0, 0, 0, 0, .35, .4, .45, .5, .5, .55, .6],           // a contract's puzzles carry a twist
  sigMaster: .7,                                      // a Grade VI to VIII master of a family with a signature form takes it
  deep: [0, 0, 0, 0, 0, 0, 0, .14, .2, .2, .2],               // a master's fall opens an under-vault somewhere (Grade VII and VIII)
  span: {mod: 4, event: 3, aura: 2, twist: 2},
  ambush: [0, 0, 0, 0, .08, .1, .12, .14, .16, .18, .2]};       // a rival party met on a floor turns on the Company (behind LADDER_HOOKS.ambush)
/* the ladder's hooks for what another file plays (iq-m5-116; the unlock ladder's missing part: rival ambushes inside
   dungeons). sim/meet.js (the others met inside, work-others110) registers ambush(run, api, floor): on that floor a rival
   party it places waits for the Company and fights. Until a hook is registered nothing is planned, so no contract changes;
   the ambush is drawn from its own stream, so the rest of the plan never moves when it is */
export const LADDER_HOOKS = {ambush: null};
/* the auras. fx: what it does (sim/delve.js auraTick); r: reach in paces; col: its light (r,g,b); what: the plain words */
export const AURAS = {
  fire:   {name: 'Fire-wreathed', grade: 3, col: '255,120,40', r: 1.7, fx: 'burn', pct: .009, what: 'Flames roll off it: heroes who stand beside it burn.'},
  frost:  {name: 'Rime-shrouded', grade: 3, col: '140,210,255', r: 2.1, fx: 'chill', what: 'Bitter cold hangs round it: heroes near it move and strike slower.'},
  rot:    {name: 'Rot-cloaked', grade: 3, col: '140,200,70', r: 1.9, fx: 'rot', k: .5, what: 'A sick green fog hangs on it: heroes in the fog are healed only half as much.'},
  shadow: {name: 'Shadow-veiled', grade: 4, col: '150,100,230', r: 1.9, fx: 'drain', pct: .007, what: 'Darkness drinks from heroes beside it, and mends it with what it takes.'},
  thorns: {name: 'Thorn-backed', grade: 4, col: '200,170,90', r: 0, fx: 'thorns', k: .15, what: 'Thorns of bone or bramble cover it: each blow struck at it up close cuts whoever struck it.'},
  storm:  {name: 'Storm-wreathed', grade: 5, col: '170,200,255', r: 5, fx: 'chain', cd: 6.5, pct: .045, n: 3, what: 'Lightning crawls over it, and every few breaths it leaps from hero to hero.'},
  blood:  {name: 'Blood-sworn', grade: 5, col: '220,50,60', r: 4, fx: 'mend', cd: 4.5, pct: .04, what: 'A red mist binds it to its kin: every few breaths it mends the monsters round it.'},
  hallow: {name: 'False-hallowed', grade: 6, col: '255,224,150', r: 3, fx: 'ward', k: .15, what: 'A stolen holy light, gone sour: monsters inside it take less harm.'},
  void:   {name: 'Void-touched', grade: 7, col: '110,70,170', r: 6, fx: 'pull', cd: 8, what: 'The air bends towards it: now and then it drags a hero across the floor to its side.'}};
/* the signature mythic masters, drawn by hand (view/mythicart.js): the family that breeds them, their title, their aura */
export const SIGNATURES = {
  cinder: {fam: 'demon', title: 'the Burning Lord', aura: 'fire', size: 1.85, what: 'A great horned lord of the pit whose body burns: cracked black hide over a furnace, fire pouring from its shoulders and its crown of horns.'},
  rime:   {fam: 'undead', title: 'the Rime Sovereign', aura: 'frost', size: 1.75, what: 'A towering dead queen in frozen regalia, a crown of ice over an empty face, shards of ice turning slowly round her.'},
  thunder: {fam: 'construct', title: 'the Thunder Colossus', aura: 'storm', size: 1.8, what: 'A colossus of stone and old bronze with a storm caught in its chest, lightning crawling over its plates.'}};
export const SIG_OF_FAM = Object.fromEntries(Object.entries(SIGNATURES).map(([k, v]) => [v.fam, k]));
/* floor conditions: grade from; set: the weather it lays on the floor for the view and the fight (sim/run.js wxMods);
   gold: the floor's gold is worth more; what: plain words; see: the line when the party comes down into it */
export const MODS = {
  dark:     {name: 'Lightless', grade: 2, gold: 1.1, sight: .8, what: 'Torches gutter and the dark presses in: the party sees less far. Whatever is down here has gone untouched longer, so it pays a little more.', see: 'The torches gutter and shrink. This floor swallows light.'},
  cursed:   {name: 'Cursed', grade: 3, gold: 1.25, heal: .8, what: 'An old curse lies on these halls: every healing does a fifth less. The curse kept thieves out, so the floor holds a quarter more gold.', see: 'Something old and bitter hangs on this floor. Wounds close slower here.'},
  burning:  {name: 'Burning', grade: 4, gold: 1.2, set: {k: 'ash', strength: 1}, fire: {cd: 10, pct: .05, r: 1.1}, what: 'Fires smoulder in the halls: patches of flame flare up underfoot in a fight (step off them), and fire burns hotter. Treasure melted into the floor pays a fifth more.', see: 'The air is hot and thick with ash. Flames lick up between the flagstones.'},
  flooded:  {name: 'Flooded', grade: 4, gold: 1.2, set: {k: 'flood', strength: .9}, what: 'Water stands in the low rooms: wading is slow and fire burns weaker. What the water hid from looters pays a fifth more.', see: 'Black water stands knee-deep in the low halls.'},
  collapsing: {name: 'Collapsing', grade: 5, gold: 1.15, rush: {t: 40, every: 3, pct: .04, late: .1}, notLast: true, what: 'The halls are giving way: once the floor\'s guardian falls the roof starts to come down, and the party runs for the stair, dodging falling rock. What they grab on the way pays a little more.', see: 'Dust trickles from the ceiling. These halls will not stand much longer.'},
  echoing:  {name: 'Echoing', grade: 6, gold: 1.2, rise: .3, what: 'The dead walk in these echoing halls: a slain monster may rise once more as a shade. The old dead guarded rich graves: a fifth more gold.', see: 'Every footstep comes back twice. Here the fallen do not stay down.'}};
/* happenings: grade from; what: plain words */
export const EVENTS = {
  shrine: {name: 'A forgotten shrine', grade: 2, what: 'A shrine to some forgotten saint: the most devout hero kneels and asks its blessing. Answered, the party fights harder and is mended a little for the rest of the floor; refused, a chill saps their blows on that floor.'},
  scout:  {name: 'A lost patrol', grade: 3, what: 'The last of a lost patrol, wounded and hiding, with monsters between the party and them: cleared and bandaged, the scout shows the way about the floor and the town pays a reward.'},
  ambush: {name: 'An ambush', grade: 4, what: 'Monsters lie in wait behind the party. The sharpest eyes may spot it in time (and the party strikes first); missed, the ambushers strike first.'},
  vault:  {name: 'A guarded vault', grade: 5, what: 'A sealed treasure vault with its guardian asleep before it: an aura-bearing elite (a mythic one from Grade VII). Put down, it leaves the vault\'s hoard: gold and a fine piece of gear.'}};
/* puzzle twists: grade from */
export const TWISTS = {
  guarded:  {name: 'Guarded', grade: 4, what: 'A guardian wakes when the puzzle is worked: the party fights it first, then goes back to the work.'},
  unstable: {name: 'Unstable', grade: 5, dc: 2, what: 'The stonework is unstable: the puzzle is a little harder, and a wrong move brings rock down on those close by. Solved, a loosened stone shows a little hidden gold.'},
  echo:     {name: 'Echoing', grade: 7, what: 'The puzzle answers with an echo: solved, it gives up a gem from the old works.'}};
/* the ladder by grade, as the what's-new note and the handbook say it: what each grade adds (keys into the tables above,
   and 'mythic', 'sigmaster', 'deep' for the rest). The police check (tools/police/ladder.mjs) holds that every grade adds
   something over the one before. */
export function ladderAt(grade){
  const out = [];
  for (const [k, A] of Object.entries(AURAS)) if (A.grade === grade) out.push({k: 'aura:' + k, name: A.name + ' elites', what: A.what});
  for (const [k, M] of Object.entries(MODS)) if (M.grade === grade) out.push({k: 'mod:' + k, name: M.name + ' floors', what: M.what});
  for (const [k, E] of Object.entries(EVENTS)) if (E.grade === grade) out.push({k: 'event:' + k, name: E.name, what: E.what});
  for (const [k, T] of Object.entries(TWISTS)) if (T.grade === grade) out.push({k: 'twist:' + k, name: T.name + ' puzzles', what: T.what});
  if (grade === 4) out.push({k: 'ambush', name: 'Cutthroats below', what: 'Now and then a band of cutthroat treasure hunters works the same floor and lies in wait for the party: a fight to keep the haul, nobody killed; beaten, they yield and are robbed.'});
  if (grade === 6) out.push({k: 'mythic', name: 'Mythic monsters', what: 'Rare monsters of legend, bigger than their kin, each with an aura and a name: hard to bring down, and they carry fine gear.'},
    {k: 'sigmaster', name: 'Mythic masters', what: 'Some masters of the deepest dungeons take a mythic form of their own, larger and burning, frozen or storm-wreathed, with an aura in the fight.'});
  if (grade === 7) out.push({k: 'deep', name: 'Under-vaults', what: 'When a master of the deepest dungeons falls, the ground sometimes gives up a way into a sealed under-vault somewhere in the realm: deeper than any other dungeon, its master mythic, gone once cleared.'});
  if (grade === 8) out.push({k: 'mythic8', name: 'Mythic spoils', what: 'A mythic monster in a Grade VIII dungeon sometimes carries an ancestral piece.'});
  return out;
}

/* ---------------------------------------------------------------- the plan for one contract
   {mods: [key or null per floor], event: {kind, floor} | null, auras: [the two the contract's elites draw from], mythic:
   {floor, aura} | null, twist: {kind, floor} | null}. recent: what the guild met lately (noteLadder), left out */
export function planLadder(o){
  const grade = o.grade || 1, floors = Math.max(1, o.floors || 1), r = rng(hashSeed('ladder', (o.seed >>> 0) || 0, o.site || '')), rec = o.recent || {};
  const lastOf = (k, n) => (rec[k] || []).slice(-n).flat();
  const plan = {grade, mods: Array(floors).fill(null), event: null, auras: [], mythic: null, twist: null, deep: !!o.deep};
  // floor conditions: one a floor at most, never the same twice in a contract, none the guild met in its last few contracts
  const modBan = new Set(lastOf('mod', LAD.span.mod));
  const pool = Object.keys(MODS).filter(k => MODS[k].grade <= grade);
  const modP = Math.min(.6, LAD.mod[grade] + (o.deep ? .2 : 0));
  for (let f = 0; f < floors; f++){
    if (r() >= modP) continue;
    const cand = pool.filter(k => !modBan.has(k) && !plan.mods.includes(k) && !(MODS[k].notLast && f === floors - 1));
    if (!cand.length) continue; plan.mods[f] = r.pick(cand); }
  // a happening: one at most, on a floor before the lair's (a one-floor dungeon: its only floor)
  if (r() < LAD.event[grade]){ const ban = new Set(lastOf('event', LAD.span.event)), cand = Object.keys(EVENTS).filter(k => EVENTS[k].grade <= grade && !ban.has(k));
    if (cand.length) plan.event = {kind: r.pick(cand), floor: floors > 1 ? r.int(0, floors - 2) : 0}; }
  // the auras this contract's elites carry (two of the grade's, not the last contract's when there is room)
  const auraOk = Object.keys(AURAS).filter(k => AURAS[k].grade <= grade);
  if (auraOk.length){ const ban = new Set(lastOf('aura', LAD.span.aura)), last = new Set(lastOf('aura', 1)), fresh = r.shuffle(auraOk.filter(k => !ban.has(k))),
      next = r.shuffle(auraOk.filter(k => ban.has(k) && !last.has(k))), rest = r.shuffle(auraOk.filter(k => last.has(k)));      // (never the last contract's while there are others)
    plan.auras = fresh.concat(next, rest).slice(0, Math.min(2, auraOk.length)); }
  // a mythic monster (Grade VI up), on a floor before the lair's
  if (r() < LAD.mythic[grade] + (o.deep ? .5 : 0)){ const a = auraOk.length ? r.pick(auraOk) : 'fire'; plan.mythic = {floor: floors > 1 ? r.int(0, floors - 2) : 0, aura: a}; }
  // a twist on the puzzles of one floor (Grade IV up)
  if (r() < LAD.twist[grade]){ const ban = new Set(lastOf('twist', LAD.span.twist)), cand = Object.keys(TWISTS).filter(k => TWISTS[k].grade <= grade && !ban.has(k));
    if (cand.length) plan.twist = {kind: r.pick(cand), floor: r.int(0, floors - 1)}; }
  if (LADDER_HOOKS.ambush){ const ra = rng(hashSeed('ambush', (o.seed >>> 0) || 0, o.site || '')); if (ra() < (LAD.ambush[grade] || 0)) plan.ambush = {floor: floors > 1 ? Math.floor(ra()*(floors - 1)) : 0}; }
  return plan;
}
/* what a plan holds, as keys for the guild's record (the variety span) */
export const planKeys = p => !p ? {mod: [], event: [], aura: [], twist: []} : {mod: p.mods.flat().filter(Boolean), event: p.event ? [p.event.kind || p.event] : [], aura: (p.metAuras || p.auras || []).slice(), twist: p.twist ? [p.twist.kind || p.twist] : []};
export function fixLadder(g){ const R = g.realm || (g.realm = {}); const L = R.ladder || (R.ladder = {}); const D = {recent: {mod: [], event: [], aura: [], twist: []}, seen: 0, notes: [], met: {}};
  for (const k in D) if (L[k] === undefined) L[k] = D[k]; for (const k of ['mod', 'event', 'aura', 'twist']) if (!L.recent[k]) L.recent[k] = []; return L; }
export const ladderRecent = g => (g && g.realm && g.realm.ladder && g.realm.ladder.recent) || {};
/* after a contract (sim/guild.js settle): what it held joins the recent list (each list keeps a contract per entry) and
   the guild's tally of what it has met */
export function noteLadder(g, met){
  if (!g || !g.realm || !met) return; const L = fixLadder(g), K = planKeys(met);
  for (const k of ['mod', 'event', 'aura', 'twist']){ L.recent[k].push(K[k]); if (L.recent[k].length > 8) L.recent[k].splice(0, L.recent[k].length - 8);
    for (const x of K[k]) L.met[k + ':' + x] = (L.met[k + ':' + x] || 0) + 1; }
  if (met.mythicMet) L.met.mythic = (L.met.mythic || 0) + met.mythicMet;
}
/* the highest grade the guild's rank opens (GRADES[].rank, passed in to keep this file's imports few) */
export const topGradeOf = (rank, GRADES, rankIndex) => { let t = 1; for (let n = 1; n <= 8; n++) if (rankIndex(rank) >= rankIndex(GRADES[n].rank)) t = n; return t; };
/* the what's-new note: the first time the guild may take contracts of a new grade (by its rank, GRADES[].rank), the grade's
   new things are queued for the player once (g.realm.ladder.notes); the HUD shows them as a card. Never names a hidden
   thing that has not been found: an under-vault is said to exist only as something that "sometimes" opens. */
export function ladderNotes(g, topGrade){
  const L = fixLadder(g); if (!topGrade || topGrade <= L.seen) return null;
  const was = L.seen; L.seen = topGrade; if (topGrade < 2) return null;      // (a new guild starts at Grade I: nothing to tell yet)
  for (let gr = was === 0 ? topGrade : Math.max(2, was + 1); gr <= topGrade; gr++){      // (an older save hears of its own grade's only)
    const items = ladderAt(gr); if (items.length) L.notes.push({grade: gr, items: items.map(q => ({name: q.name, what: q.what}))}); }
  if (L.notes.length > 4) L.notes.splice(0, L.notes.length - 4);
  return L.notes.length ? L.notes[L.notes.length - 1] : null;
}
export const nextNote = g => { const L = g && g.realm && g.realm.ladder; return L && L.notes && L.notes.length ? L.notes[0] : null; };
export const dropNote = g => { const L = g && g.realm && g.realm.ladder; if (L && L.notes) L.notes.shift(); };
/* the tips (view/tips.js): every aura, condition, happening and twist, what it is, what it is for and how it comes */
const at = n => `Grade ${ROMAN[n]}`;
export function ladderTips(){
  const T = {ladder: {title: 'What deeper dungeons hold', what: 'Each grade of dungeon brings something new: auras on elites, floor conditions, happenings on the way, puzzle twists, mythic monsters.', forWhat: 'Variety as the guild climbs: harder things to watch that pay better.', how: 'Climb the grades: the guild\'s rank opens each. A note says what a new grade holds the first time it opens.', page: 'deeper'}};
  for (const [k, A] of Object.entries(AURAS)) T['aura:' + k] = {title: A.name, what: A.what, forWhat: 'It makes an elite more dangerous to stand near; the heroes keep out of its reach where they can.', how: `Elites carry auras from ${at(A.grade)} dungeons on. Put the elite down and the aura goes with it.`, page: 'deeper'};
  for (const [k, M] of Object.entries(MODS)) T['mod:' + k] = {title: `${M.name} floor`, what: M.what, forWhat: `A harder floor that pays more: its gold is worth ${Math.round((M.gold - 1)*100)}% more.`, how: `Comes on some floors of ${at(M.grade)} dungeons and deeper. The heroes deal with it on their own.`, page: 'deeper'};
  for (const [k, E] of Object.entries(EVENTS)) T['event:' + k] = {title: E.name, what: E.what, forWhat: 'Something on the way down worth watching, with its own reward or cost.', how: `Happens now and then in ${at(E.grade)} dungeons and deeper. The heroes see to it themselves.`, page: 'deeper'};
  for (const [k, X] of Object.entries(TWISTS)) T['twist:' + k] = {title: `${X.name} puzzle`, what: X.what, forWhat: 'A puzzle with a turn to it, so the deeper ones are not solved the same way twice.', how: `Comes to some puzzles in ${at(X.grade)} dungeons and deeper.`, page: 'deeper'};
  T['ladder:ambush'] = {title: 'Cutthroats below', what: 'A band of treasure hunters on the same floor who lie in wait for the party and turn on it.', forWhat: 'A fight for the haul: beaten off, they yield and are robbed; if they win, they take a share of the gold. Nobody dies.', how: `Comes now and then from ${at(4)} dungeons, on a floor where nobody else is working the halls. Nothing to do: the party fights them off; a stronger party fares better.`, page: 'deeper'};
  T['mythic:monster'] = {title: 'A mythic monster', what: 'A rare monster of legend: bigger than its kin, named, wrapped in an aura, a small gold mark over it.', forWhat: 'A hard fight that pays: a fine piece of gear and a gem when it falls.', how: `Met now and then from ${at(6)} dungeons on.`, page: 'deeper'};
  for (const [k, S] of Object.entries(SIGNATURES)) T['mythic:' + k] = {title: S.title.charAt(0).toUpperCase() + S.title.slice(1), what: S.what, forWhat: `A master in a mythic form of its own, with the ${AURAS[S.aura].name.toLowerCase()} aura in the fight.`, how: `Some masters of ${at(6)} dungeons and deeper take this form. Bring it down like any master: it falls to a party that knows it.`, page: 'deeper'};
  return T;
}
