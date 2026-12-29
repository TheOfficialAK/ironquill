/* Stress and earned traits (iq-m5-190; the M5 designs, section 2, signed off 8 Nov "all as recommended": 4A, 5A, 6A).

   Stress is its own bar beside mood: mood is how a hero feels today, stress what has built up over the trip and needs
   rest to let out. 0 is calm, 1 the breaking point; four words (Calm, Strained, Frayed, At the edge).
   - It rises in a contract when the hero goes down, a friend goes down, they come close to death, a trap or a curse
     catches them, the torches run out, a fight is lost or they fall back; their traits and their fears lean it.
   - It falls a little with every win and a lot with rest: a quiet camp night (by the road or inside a dungeon), an
     evening at a tavern, a prayer at a temple or the hall's chapel, the bathhouse, a bard's songs, a granted wish, days
     at home (the hourly round, stressHour, from sim/camps.js basesHour).
   - At the top comes a check of nerve, in plain words: HOLDS FIRM, SHAKEN (until the next camp: blows a tenth weaker,
     slower to act, a little slower to follow the plan) or, about one time in four, FINDS COURAGE (a virtue for the rest
     of the contract, and the stress falls well back). The same virtue found three times is kept as a trait (one kept
     virtue a hero).
   - Earned traits from deeds: honours (a family's bane, Deathmark-proven, Shield of the Fallen; two at most) and fears
     (of the dead, of the deep, of the dark; one at most), every fear with ways back: time, wins in that kind of place
     without falling, a temple's or the chapel's care.
   Guardrails: never a hero lost, never a hero who refuses to go, never a lasting downside without a way back, wounds as
   before. The sim is seeded: the check of nerve and a fear's earning draw from their own streams, so nothing else
   moves. What a hero says at the breaking point is their own and stays private (only kinds and counts in docs). */
import { checkBonus } from './herostats.js';      // hero stats (M6.6)
import { rng, hashSeed } from './rng.js';
import { hasTrait } from './people.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { heroWhere } from './company.js';
import { chapterOpen } from './chapter.js';
import { wingOn } from './wings.js';
import { chapelTier } from './hall.js';
import { bedless, NO_BED } from './beds.js';      // who has no bed at home tonight (the player, 12 Dec): they rest more slowly
import { wayK } from './roomways.js';      /* a room given over to one of its two paths (29 Dec) */
import { touchK } from './touches.js';      // a room's finishing touches (the owner, 12 Dec): feather mattresses, the infirmary's window, the chapel's

export const STRESS = {
  // a contract: what each thing adds (who: the hero it happened to; others: everyone else standing)
  up: {self_down: .2, ally_down: .07, near_death: .08, trap_hit: .04, retreat: .15, rise: .03, nat1: .02, save_fail: .02, torch_out: .04, curse: .03},
  // a contract: what lets a little out
  down: {win: .12, boss_down: .04, lieutenant_down: .02, camp: .04, night: .25, nightRough: .12, nat20: .02, cache: .01},
  // traits lean it (a share more or less of what rises)
  lean: {brave: .85, pious: .85, cautious: 1.1, superstitious: 1.1, grumpy: .95, cheerful: .9},
  superstitiousDead: 1.3,      // a superstitious hero among the dead and in crypts
  // the hourly round: what an hour lets out where they are
  hour: {hall: .02, town: .008, road: .004, camp: .025, campRough: .012, healers: .012},
  chapel: .25, bath: .3, bard: .15,      // the hall's chapel by tier, the bathhouse wing, a bard in the Company
  // what an evening's or a prayer's activity in town lets out (sim/life.js), by the building it is at
  life: {tavern: .12, inn: .05, temple: .15, bathhouse: .15, spa: .2, stage: .1, taleroom: .1, gardens: .05},
  wish: .3,      // a granted wish (sim/wishes.js)
  // the check of nerve at the top
  nerve: {at: 1, courage: .25, shaken: .45, per: 2, after: {holds: .8, shaken: .75, courage: .4}},
  // Shaken until the next camp
  shaken: {dmg: .9, act: .9, acumen: .03},
  // virtues: for the rest of the contract; kept, half of it always
  virtues: {steadfast: {up: .5, dr: .05}, fierce: {dmg: .06}, hopeful: {heal: .08, mood: .05}},
  keepAt: 3,
  // honours (two at most a hero)
  honours: {bane: {need: 3, dmg: .04}, deathmark: {need: 3, up: .8}, shield: {need: 12, up: .5}},
  maxHonours: 2,
  // fears (one at most a hero): earned when downed by its family or in its kind of place, a chance a contract
  fear: {chance: .3, up: 1.5, dmg: .03, days: 28, wins: 3, care: 3},
  // the time-away model reads it lightly (sim/away.js)
  away: {strength: .03, edge: .75, down: .1, ally: .03, lost: .12, won: .1, floor: .015, night: .15}
};
export const WORDS = ['Calm', 'Strained', 'Frayed', 'At the edge'];
export const stressWord = v => WORDS[Math.max(0, Math.min(3, Math.floor((v || 0)*4)))];
export const VIRTUES = {
  steadfast: ['Steadfast', 'Holds the line like stone: stress rises half as fast, and blows land a little lighter on them.'],
  fierce: ['Fierce', 'Something hard and bright: their blows land harder.'],
  hopeful: ['Hopeful', 'Sees the way through and says so: their healing is stronger, and the others take heart.']};
export const FEARS = {
  dead: ['Fear of the dead', 'Since the dead brought them down: among the dead and in crypts, stress rises faster and their blows are a touch weaker.'],
  deep: ['Fear of the deep', 'Since they fell far below: in mines, caves and the deeper floors, stress rises faster and their blows are a touch weaker.'],
  dark: ['Fear of the dark', 'Since they fell in the dark: on lightless floors, in fog or with no torch burning, stress rises faster and their blows are a touch weaker.']};
const FAM_WORD = {undead: 'the dead', cultist: 'the Cult', beast: 'beasts', construct: 'constructs', fungal: 'the fungal', drowned: 'the drowned', fey: 'the Old Folk', demon: 'demons',
  barrow: 'the barrow dead', sylvan: 'forest spirits', bound: 'bound spirits', troll: 'trolls', giant: 'giants', gloom: 'the Sightless', crone: 'the rook-crones', wraith: 'pale spirits', brood: 'the broods', lurker: 'water lurkers'};
export const famWord = f => FAM_WORD[f] || 'its kind';
export const HONOURS = {
  bane: f => [`Bane of ${famWord(f)}`, `Has slain ${STRESS.honours.bane.need} masters of ${famWord(f)} by their own hand: a little more harm against them.`],
  deathmark: () => ['Deathmark-proven', `Has won ${STRESS.honours.deathmark.need} Deathmark battles: stress rises a fifth slower.`],
  shield: () => ['Shield of the Fallen', `Has stood over fallen friends ${STRESS.honours.shield.need} times and won through: a friend going down stresses them half as much.`]};
const DEAD_FAMS = new Set(['undead', 'barrow', 'wraith']);
const DEAD_KINDS = new Set(['crypt', 'barrow', 'abbey']), DEEP_KINDS = new Set(['mine', 'cave', 'gate', 'dig']), DEEP_SETS = new Set(['mine', 'sewer', 'forge']);

/* ------------------------------------------------------------------ a hero's state, in the guild */
export function fixStress(h){ if (!h) return h; if (typeof h.stress !== 'number' || !isFinite(h.stress)) h.stress = 0; h.stress = Math.max(0, Math.min(1, h.stress));
  if (!h.earned) h.earned = {honours: [], fear: null, kept: null, found: {}, deeds: {}};
  const E = h.earned; E.honours = E.honours || []; E.found = E.found || {}; E.deeds = E.deeds || {}; if (E.fear === undefined) E.fear = null; if (E.kept === undefined) E.kept = null;
  delete h.shaken; return h; }
/* what a hero has earned, as trait chips: [key, name, what] (key for the tip) */
export function earnedOf(h){ const E = h && h.earned; if (!E) return []; const out = [];
  for (const o of E.honours || []){ const [nm, what] = HONOURS[o.k](o.fam); out.push(['honour:' + o.k, nm, what]); }
  if (E.kept && VIRTUES[E.kept]) out.push(['virtue:' + E.kept, VIRTUES[E.kept][0], `Found ${VIRTUES[E.kept][0].toLowerCase()} at the breaking point three times, and kept it: ${VIRTUES[E.kept][1].charAt(0).toLowerCase()}${VIRTUES[E.kept][1].slice(1)} (half as much as at the breaking point)`]);
  if (E.fear && FEARS[E.fear.k]) out.push(['fear:' + E.fear.k, FEARS[E.fear.k][0], FEARS[E.fear.k][1]]);
  return out; }

/* ------------------------------------------------------------------ in a contract (sim/run.js) */
const placeOf = run => { const w = run.where || {}; return {dead: DEAD_KINDS.has(w.kind), deep: DEEP_KINDS.has(w.kind) || DEEP_SETS.has(w.set), set: w.set, kind: w.kind}; };
/* is this fear's kind of place here, now (dark: a lightless floor, fog, or no torch burning where one is wanted) */
export function fearHere(run, k){ const P = run.stressPlace || (run.stressPlace = placeOf(run));
  if (k === 'dead') return P.dead || !!(run.roster && run.roster.list && run.roster.list.some(m => DEAD_FAMS.has(m.fam)) && P.kind !== 'mine');
  if (k === 'deep') return P.deep || (run.floorIdx || 0) >= 3;
  if (k === 'dark') return !!((run.lad && run.lad.mod === 'lightless') || (run.weather && /fog/.test(run.weather.k || '')) || run.torchOut);
  return false; }
export function stressInit(run, opts, log){
  run.stressOn = (!!opts.site || opts.stress != null) && !opts.raid && !opts.scene && !opts.noStress;
  if (!run.stressOn) return;
  Object.defineProperty(run, 'slog', {value: log || null, enumerable: false, writable: true});
  run.nr = rng(hashSeed(run.seed, 'nerve')); run.nerve = {holds: 0, shaken: 0, courage: 0};
  const G = opts.guild && opts.guild.heroes;
  for (const h of run.heroes){ const gh = G && G[h.name];
    h.stress = gh && typeof gh.stress === 'number' ? Math.max(0, Math.min(1, gh.stress)) : opts.stress != null ? +opts.stress : 0;
    const E = gh && gh.earned; h.honours = E ? (E.honours || []).map(o => Object.assign({}, o)) : []; h.fear = E && E.fear ? E.fear.k : null; h.kept = E ? E.kept : null;
    h.virtue = null; h.shaken = false; h.checks = 0; h.stoodOn = 0; h.masters = []; setHeal(h); }
}
const setHeal = h => { const v = virtueK(h, 'hopeful', 'heal'); if (v) h.vHeal = v; else delete h.vHeal; };
const honour = (h, k) => (h.honours || []).some(o => o.k === k);
const virtueK = (h, v, key) => (h.virtue === v ? 1 : 0) + (h.kept === v ? .5 : 0) > 0 ? ((h.virtue === v ? 1 : 0) + (h.kept === v ? .5 : 0))*STRESS.virtues[v][key] : 0;
/* how much of a rise reaches this hero */
function upK(run, h, kind){ let k = 1;
  if (run.heroes.some(o => o.fk && o.fk.soothe && !o.dead && !o.downed)) k *= 1 - run.heroes.find(o => o.fk && o.fk.soothe && !o.dead && !o.downed).fk.soothe;      // a Songweaver's Soothing Air (iq-m5-319)
  for (const [t, m] of Object.entries(STRESS.lean)) if (hasTrait(h, t)) k *= m;
  if (hasTrait(h, 'superstitious') && fearHere(run, 'dead')) k *= STRESS.superstitiousDead;
  if (honour(h, 'deathmark')) k *= STRESS.honours.deathmark.up;
  if (kind === 'ally_down' && honour(h, 'shield')) k *= STRESS.honours.shield.up;
  if (h.fear && fearHere(run, h.fear)) k *= STRESS.fear.up;
  const st = virtueK(h, 'steadfast', 'up'); if (st) k *= 1 - st;
  return k; }
/* an event in the contract (called beside sim/people.js moodEvent) */
export function stressEvent(run, kind, who){
  if (!run.stressOn) return;
  const up = STRESS.up[kind], dn = STRESS.down[kind];
  for (const h of run.heroes){ if (h.dead || h.stress == null) continue;
    if (up){ let d = up;
      if (kind === 'ally_down'){ if (h === who) continue; if (!h.downed) h.stoodOn = (h.stoodOn || 0) + 1;      /* (its own name: a body's over is its size past the cap, which every reach is measured by, sim/run.js dist) */ }
      else if (who && kind !== 'retreat' && kind !== 'torch_out' && kind !== 'rise') d = h === who ? up : up*.25;
      h.stress = Math.min(1, h.stress + d*upK(run, h, kind)); }
    else if (dn){ const d = who && kind !== 'win' ? (h === who ? dn : dn*.3) : dn; h.stress = Math.max(0, h.stress - d); } }
  if (up) for (const h of run.heroes) if (!h.dead && !h.downed && h.stress >= STRESS.nerve.at) nerveCheck(run, h);
}
/* the check of nerve: HOLDS FIRM, SHAKEN or FINDS COURAGE (a virtue). At most STRESS.nerve.per a hero a contract;
   past that the stress sits at the top until it is let out */
/* iq-m5-336e: Brann's Rallying Voice. While he stands, friends hold firmer at a check of nerve, and a shaken friend
   within his reach steadies after a while beside him */
export const RALLY = {shaken: .06, courage: .02, reach: 6, steady: 25};
const rallier = run => run.heroes.find(q => !q.dead && !q.downed && hasTrait(q, 'rallying'));
const rallied = (run, h) => { const L = rallier(run); return !!L && L !== h; };
export function rallyTick(run, dt){ if (!run.stressOn) return; const L = rallier(run); if (!L) return;
  for (const h of run.heroes){ if (!h.shaken || h.dead || h.downed || h === L) continue; if (Math.hypot(h.x - L.x, h.y - L.y) > RALLY.reach){ h.rallyT = 0; continue; }
    h.rallyT = (h.rallyT || 0) + dt; if (h.rallyT < RALLY.steady) continue; h.shaken = false; h.rallyT = 0; run.events.push({type: 'nerve_end', id: h.id});
    run.slog && run.slog(`${L.name}'s voice steadies ${h.name}.`, 'gold'); } }
function nerveCheck(run, h){
  if (h.checks >= STRESS.nerve.per || run.calmTick === run.tick) return; h.checks++;
  const N = STRESS.nerve, r = run.nr();
  let c = N.courage + (hasTrait(h, 'brave') ? .05 : 0) + (hasTrait(h, 'pious') ? .03 : 0) - (hasTrait(h, 'superstitious') ? .05 : 0) + (honour(h, 'deathmark') ? .03 : 0);
  let s = N.shaken - (hasTrait(h, 'brave') ? .08 : 0) + (hasTrait(h, 'superstitious') ? .08 : 0) - (h.kept === 'steadfast' ? .1 : 0) + (h.fear && fearHere(run, h.fear) ? .08 : 0);
  { const wm = checkBonus(h, 'nerve'); s -= .04*wm; c += .02*wm; }
  if (rallied(run, h)){ s -= RALLY.shaken; c += RALLY.courage; }
  if (h.loyal != null && !h.founder) s -= h.loyal >= 75 ? .03 : h.loyal <= 25 ? -.03 : 0;      // loyalty (sim/loyalty.js, M6.6): the devoted hold a little firmer      // a steady Will holds firmer (sim/herostats.js, M6.6 h1 A)
  c = Math.max(.1, Math.min(.4, c)); s = Math.max(.2, Math.min(.6, s));
  const out = r < c ? 'courage' : r < c + s ? 'shaken' : 'holds';
  h.stress = N.after[out]; run.nerve[out]++;
  const Hn = run.heroes.indexOf(h);
  if (out === 'courage'){ const v = pickVirtue(run, h); h.virtue = v; h.shaken = false; (run.virtues || (run.virtues = {}))[h.name] = v; setHeal(h);
    if (v === 'hopeful') for (const o of run.heroes) if (!o.dead) o.mood = Math.min(1, (o.mood || 0) + STRESS.virtues.hopeful.mood);
    run.slog && run.slog(`${h.name} FINDS COURAGE: ${VIRTUES[v][0].toLowerCase()} for the rest of the contract.`, 'gold'); }
  else if (out === 'shaken'){ h.shaken = true; run.slog && run.slog(`${h.name} is SHAKEN: unsteady until the next camp.`, 'bad'); }
  else run.slog && run.slog(`${h.name} HOLDS FIRM.`, 'gold');
  run.events.push({type: 'nerve', id: h.id, out, virtue: h.virtue || null, x: h.x, y: h.y, i: Hn});
}
function pickVirtue(run, h){ const w = [['steadfast', 1 + (h.cls === 'knight' || h.cls === 'paladin' ? 1 : 0) + (hasTrait(h, 'loyal') ? .5 : 0)], ['fierce', 1 + (h.cls === 'berserker' || h.cls === 'rogue' ? 1 : 0) + (hasTrait(h, 'brave') ? .5 : 0)],
  ['hopeful', 1 + (h.cls === 'cleric' || h.cls === 'bard' ? 1 : 0) + (hasTrait(h, 'cheerful') || hasTrait(h, 'pious') ? .5 : 0)]];
  const tot = w.reduce((a, q) => a + q[1], 0); let x = run.nr()*tot; for (const [k, v] of w){ x -= v; if (x <= 0) return k; } return 'steadfast'; }
/* a camp eases the shaken (a short breather or a night) and lets stress out */
export function stressCamp(run, kind){ if (!run.stressOn) return; const d = STRESS.down[kind] || 0; run.calmTick = run.tick;      /* (no new check of nerve in the tick the camp steadies them: a burn landing the same tick shook a hero past the camp, 14 Nov) */
  for (const h of run.heroes){ if (h.dead || h.stress == null) continue; h.stress = Math.max(0, h.stress - d); if (h.shaken){ h.shaken = false; run.events.push({type: 'nerve_end', id: h.id}); } } }
/* the fight's numbers: damage dealt, damage taken, healing done, the act clock, acumen (read in sim/run.js) */
export const famOf = f => f && (f.fam || (f.k && f.k.fam)) || null;
export function stressDmg(run, h, tgt){ if (!run.stressOn || h.stress == null) return 1; let k = 1;
  if (h.shaken) k *= STRESS.shaken.dmg; k *= 1 + virtueK(h, 'fierce', 'dmg');
  if (h.fear && fearHere(run, h.fear)) k *= 1 - STRESS.fear.dmg;
  const F = famOf(tgt); if (F) for (const o of h.honours || []) if (o.k === 'bane' && o.fam === F) k *= 1 + STRESS.honours.bane.dmg;
  return k; }
export const stressTaken = (run, h) => run.stressOn && h.stress != null ? 1 - virtueK(h, 'steadfast', 'dr') : 1;
export const stressHeal = (run, h) => run.stressOn && h.stress != null ? 1 + virtueK(h, 'hopeful', 'heal') : 1;
export const stressAct = (run, h) => run.stressOn && h.shaken ? STRESS.shaken.act : 1;
export const stressAcu = (run, h) => run.stressOn && h.shaken ? STRESS.shaken.acumen : 0;
/* a master falls: whose hand it was (for a family's bane) */
export function stressMaster(run, f){ if (!run.stressOn || f.lt) return; const h = run.heroes.find(q => q.name === f.lastBy); const F = famOf(f) || (f.kit ? 'undead' : null); if (h && F) h.masters.push(F); }
/* a hero goes down: what brought them down and where, for a fear */
export function stressDown(run, h, src){ if (!run.stressOn) return; const F = famOf(src);
  h.downWhy = F && DEAD_FAMS.has(F) ? 'dead' : fearHere(run, 'deep') ? 'deep' : fearHere(run, 'dark') ? 'dark' : fearHere(run, 'dead') ? 'dead' : h.downWhy || null; }
/* the contract's end: what goes home */
export function stressResult(run){ if (!run.stressOn) return undefined;
  const H = {}; for (const h of run.heroes) H[h.name] = {stress: Math.round(h.stress*1000)/1000, virtue: h.virtue || null, over: h.stoodOn || 0, masters: (h.masters || []).slice(), down: h.downed ? (h.downWhy || 'none') : null,
    here: Object.fromEntries(['dead', 'deep', 'dark'].map(k => [k, fearHere(run, k)]))};
  return {heroes: H, nerve: Object.assign({}, run.nerve), deathmark: !!run.deathmark}; }

/* ------------------------------------------------------------------ the guild (sim/guild.js settle) */
const feed = (g, text, good) => { if (!g.realm || !g.realm.feed) return; g.realm.feed.push({day: dayNo(g), text, good: !!good}); if (g.realm.feed.length > 80) g.realm.feed.splice(0, g.realm.feed.length - 80); };
export function stressSettle(g, run){
  const R = run.result; if (!R || !g.heroes) return;
  const S = R.stress, A = STRESS.away, won = !!R.won, downs = (R.injured || []).length + (R.grave || []).length;
  for (const h of run.heroes || []){ const G = g.heroes[h.name]; if (!G) continue; fixStress(G); const E = G.earned, X = S && S.heroes && S.heroes[h.name];
    if (X) G.stress = X.stress;
    else if (run.summary || R.summary){ const me = (R.injured || []).includes(h.name) || (R.grave || []).includes(h.name);      // the summary model: lightly, from what it settled
      let d = (me ? A.down : 0) + Math.max(0, downs - (me ? 1 : 0))*A.ally + (won ? -A.won : A.lost) + (R.floors || 1)*A.floor - ((R.nights && R.nights.n) || 0)*A.night;
      G.stress = Math.max(0, Math.min(.95, G.stress + d)); }
    G.stress = Math.round(Math.max(0, Math.min(1, G.stress))*1000)/1000;
    if (!X) continue;
    // a virtue found at the breaking point: three times the same, and it is kept
    if (X.virtue){ E.found[X.virtue] = (E.found[X.virtue] || 0) + 1;
      if (!E.kept && E.found[X.virtue] >= STRESS.keepAt){ E.kept = X.virtue; feed(g, `${h.name} keeps what they found at the breaking point: ${VIRTUES[X.virtue][0].toLowerCase()}, now part of who they are.`, true); } }
    // honours, from deeds
    const D = E.deeds; for (const f of X.masters) (D.masters || (D.masters = {}))[f] = (D.masters[f] || 0) + 1;
    if (won && X.over) D.over = (D.over || 0) + X.over;
    if (won && S.deathmark && !X.down) D.dm = (D.dm || 0) + 1;
    const give = (k, fam) => { if (E.honours.length >= STRESS.maxHonours || E.honours.some(o => o.k === k && o.fam === fam)) return; E.honours.push(fam ? {k, fam, day: dayNo(g)} : {k, day: dayNo(g)}); feed(g, `${h.name} earns an honour: ${HONOURS[k](fam)[0]}.`, true); };
    for (const [f, n] of Object.entries(D.masters || {})) if (n >= STRESS.honours.bane.need) give('bane', f);
    if ((D.dm || 0) >= STRESS.honours.deathmark.need) give('deathmark');
    if ((D.over || 0) >= STRESS.honours.shield.need) give('shield');
    // a fear: a win in its kind of place without falling counts towards its end
    if (E.fear && won && !X.down && X.here[E.fear.k]){ E.fear.wins = (E.fear.wins || 0) + 1; if (E.fear.wins >= STRESS.fear.wins) loseFear(g, h.name, G, 'wins'); }
    // a fear earned: downed by its family or in its kind of place, a chance a contract (none past one)
    else if (!E.fear && X.down && X.down !== 'none' && rng(hashSeed(run.seed, 'fear', h.name))() < STRESS.fear.chance){
      E.fear = {k: X.down, day: dayNo(g), wins: 0, care: 0}; feed(g, `${h.name} came back with a fear: ${FEARS[X.down][0].toLowerCase()}. It will pass with time, with wins, or with a temple's care.`); }
  }
}
export function loseFear(g, n, G, why){ const k = G.earned.fear.k; G.earned.fear = null;
  feed(g, `${n} is over their ${FEARS[k][0].toLowerCase()}${why === 'wins' ? ', won back fight by fight' : why === 'care' ? ', with a temple\'s care' : ', with time'}.`, true); }
/* a temple's or the chapel's care for a fear (sim/life.js: a prayer, a vigil, a confession) */
export function fearCare(g, n, k){ const G = g.heroes[n]; if (!G || !G.earned || !G.earned.fear) return; const F = G.earned.fear; F.care = (F.care || 0) + (k || 1); if (F.care >= STRESS.fear.care) loseFear(g, n, G, 'care'); }
/* a town's activity lets stress out by its building (sim/life.js) */
export function stressLife(g, n, at){ const G = g.heroes[n], d = STRESS.life[at]; if (!G || !d) return; fixStress(G); G.stress = Math.round(Math.max(0, G.stress - d)*1000)/1000; if (at === 'temple') fearCare(g, n, 1); }
/* a town's happening gone to, a festival, the Guild Ball (sim/attend.js, sim/houses.js, iq-m5-404): so much let out */
export function stressEase(g, n, d){ const G = g.heroes && g.heroes[n]; if (!G || !(d > 0)) return 0; fixStress(G); const was = G.stress; G.stress = Math.round(Math.max(0, G.stress - d)*1000)/1000; return was - G.stress; }
export function stressWish(h){ fixStress(h); h.stress = Math.max(0, h.stress - STRESS.wish); }
/* the hourly round (sim/camps.js basesHour): where each hero is lets stress out; fears pass with time */
export function stressHour(g){
  if (!g || !g.heroes) return; const H = STRESS.hour, rooms = g.rooms || {}, bath = wingOn(g, 'bathhouse');
  const co = new Set((g.company && g.company.members) || []), bard = Object.entries(g.heroes).some(([n, h]) => co.has(n) && h.cls === 'bard');
  const cn = g.realm && g.realm.cn, day = dayNo(g);
  const FCamp = g.realm && g.realm.camp && !g.realm.camp.packed && g.realm.camp.gave ? g.realm.camp : null, FT = g.realm && g.realm.trip;      // the forward camp, with the Company resting at it (sim/camps.js)
  const FC = FCamp && FT && FT.phase === 'home' && FT.place === FCamp.id ? new Set([...(FT.party || []), ...(FT.carry || [])]) : null;
  const CH = FT && FT.phase === 'home' && FT.place && chapterOpen(g, FT.place) ? new Set([...(FT.party || []), ...(FT.carry || [])]) : null;      // (sim/chapter.js)
  // (the finishing touches: feather mattresses in the barracks, the infirmary's garden window for the wounded, the chapel's
  // rose window on its own easing, its carved saints on a fear's days; sim/touches.js)
  const homeK = 1 + touchK(g, 'stressHome'), woundK = 1 + touchK(g, 'woundStress') + wayK(g, 'ease'), chapelX = 1 + touchK(g, 'chapelStress') + wayK(g, 'calm'), fearDays = STRESS.fear.days*(1 - touchK(g, 'fearFade'))*(1 - wayK(g, 'fear'));
  // (where each is, once; the heroes at home with no bed tonight, sim/beds.js: on a pallet by the great hall's hearth they
  // let stress out at NO_BED of the rate)
  const WH = {}; for (const n of Object.keys(g.heroes)) WH[n] = heroWhere(g, n);
  const noBed = new Set(bedless(g, Object.keys(WH).filter(n => !WH[n])));
  for (const [n, h] of Object.entries(g.heroes)){ fixStress(h);
    if (h.earned.fear && day - (h.earned.fear.day || day) >= fearDays){ loseFear(g, n, h, 'time'); }
    if (h.stress <= 0) continue;
    const w = WH[n]; let d;
    if (!w) d = H.hall*(1 + STRESS.chapel*chapelTier(rooms.chapel || 0)*chapelX)*(bath ? 1 + STRESS.bath : 1)*homeK*((h.injuredUntil || 0) > (g.clock || 0) ? woundK : 1)*(noBed.has(n) ? NO_BED : 1);
    else if (/CONTRACT/.test(w)) continue;      // in the dungeon: the contract carries it
    else if (/CAMP/.test(w)) d = cn && cn.party && cn.party.includes(n) && cn.restless ? H.campRough : H.camp;
    else if (/HEALERS/.test(w)) d = H.healers;
    else if (/\bIN |WAITING/.test(w)) d = CH && CH.has(n) ? H.hall : H.town;      // the guild's own chapter house rests the Company as the hall does (12 Dec: it was the town's rate)
    else d = H.road;
    if (co.has(n) && bard && h.cls !== 'bard') d *= 1 + STRESS.bard;
    if (FC && FC.has(n) && h.stress > .01) (FCamp.gave.eased || (FCamp.gave.eased = [])).includes(n) || FCamp.gave.eased.push(n);      // the forward camp let it out (12 Dec: shown on its card)
    h.stress = Math.round(Math.max(0, h.stress - d)*1000)/1000; }
  // a fear tended at the hall's chapel: a day at home with a chapel counts as a little care
  if ((rooms.chapel || 0) > 0 && Math.floor((g.clock || 0)/HOUR) % 24 === 0) for (const [n, h] of Object.entries(g.heroes)) if (h.earned && h.earned.fear && !heroWhere(g, n)) fearCare(g, n, .5*(1 + touchK(g, 'fearCare')));      // (the chapel's votive candles, half again)
}
/* the checks' eyes (tools/police/stress197.mjs) */
export function stressFaults(g){ const out = [];
  for (const [n, h] of Object.entries(g.heroes || {})){ const E = h.earned;
    if (typeof h.stress !== 'number' || !(h.stress >= 0 && h.stress <= 1)) out.push(`${n}: stress ${h.stress} is not a number from 0 to 1.`);
    if (h.shaken) out.push(`${n} is still Shaken at the guild (it ends at the next camp).`);
    if (!E) continue;
    if ((E.honours || []).length > STRESS.maxHonours) out.push(`${n} has ${E.honours.length} honours (at most ${STRESS.maxHonours}).`);
    if (E.fear && !FEARS[E.fear.k]) out.push(`${n} has an unknown fear ${E.fear.k}.`);
    if (E.fear && dayNo(g) - (E.fear.day || 0) > STRESS.fear.days + 1) out.push(`${n}'s fear has outlived its ${STRESS.fear.days} days.`);
    if (E.kept && !VIRTUES[E.kept]) out.push(`${n} keeps an unknown virtue ${E.kept}.`); }
  return out; }

/* tips (view/tips.js addTips): what each is, what it is for, and HOW */
export const STRESS_TIPS = {
  stress: {title: 'Stress', what: 'What has built up in a hero over the trip, apart from today\'s mood: Calm, Strained, Frayed, At the edge.', forWhat: 'At the edge comes a check of nerve: they hold firm, are shaken until the next camp, or about one time in four find courage.',
    how: 'It rises with falls, near things, traps, lost fights and dark going; it falls with wins and a lot with rest: a quiet camp, a tavern, a temple or the chapel, the bathhouse, a bard, a granted wish, days at home (a quarter slower with no bed).', page: 'stress'},
  nerve: {title: 'A check of nerve', what: 'At the edge of stress a hero is tested: HOLDS FIRM, SHAKEN or FINDS COURAGE.', forWhat: 'Shaken: blows a tenth weaker and slower to act until the next camp. Courage: a virtue for the rest of the contract, and stress falls well back.',
    how: 'It comes on its own; keep stress down with rest to see it less. A brave hero finds courage more often, a superstitious one is shaken more often.', page: 'stress'},
  shaken: {title: 'Shaken', what: 'A hero whose nerve went at the breaking point, marked over their head in the dungeon.', forWhat: 'Until the next camp their blows are a tenth weaker, they act a little slower and follow the plan a little less well.',
    how: 'It ends at the next camp, a short breather or a night; nothing of it is kept.', page: 'stress'},
  ...Object.fromEntries(Object.entries(VIRTUES).map(([k, [nm, what]]) => ['virtue:' + k, {title: nm, what: `A virtue found at the breaking point. ${what}`, forWhat: 'It lasts the rest of the contract; found three times, it is kept as a trait at half strength (one kept virtue a hero).',
    how: 'Found at a check of nerve, about one time in four. Its kind leans on the calling and the traits.', page: 'stress'}])),
  'honour:bane': {title: 'A family\'s bane', what: `An honour: ${STRESS.honours.bane.need} masters of one family slain by the hero's own hand.`, forWhat: 'A little more harm against that family.', how: 'Earned in contracts: the master\'s last blow must be theirs. Two honours at most a hero.', page: 'stress'},
  'honour:deathmark': {title: 'Deathmark-proven', what: `An honour: ${STRESS.honours.deathmark.need} Deathmark battles won without falling.`, forWhat: 'Stress rises a fifth slower, and courage comes a little more often.', how: 'Earned at the lairs of graded dungeons. Two honours at most a hero.', page: 'stress'},
  'honour:shield': {title: 'Shield of the Fallen', what: `An honour: stood over fallen friends ${STRESS.honours.shield.need} times in contracts that were won.`, forWhat: 'A friend going down stresses them half as much.', how: 'Earned by staying on their feet while others fall, and winning. Two honours at most a hero.', page: 'stress'},
  ...Object.fromEntries(Object.entries(FEARS).map(([k, [nm, what]]) => ['fear:' + k, {title: nm, what: `A fear. ${what}`, forWhat: 'A burden with a way back: it always passes.',
    how: `It passes after ${STRESS.fear.days} days, after ${STRESS.fear.wins} wins in that kind of place without falling, or with care: prayers at a temple in town, or days at home with a chapel. One fear at most a hero.`, page: 'stress'}]))
};
