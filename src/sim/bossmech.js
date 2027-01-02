/* New boss mechanics by grade (iq-m5-226; the design of 8 Nov, docs/designs/m5-designs.md, "New boss mechanics by grade",
   signed off "all A"). Each grade from III to VIII opens one mechanic into a pool; a master draws from what its grade
   allows by what fits its family: one at III and IV, two at V and VI, three at VII and VIII; a mythic master two more;
   the Heat dial's Tyrant one more (sim/heat.js HEAT_HOOKS.tyrant). Each mechanic is warned, readable and answerable by
   more than one calling, and nothing kills outright: a hero caught is knocked out, never lost.
     III servants: a mender or a shield-bearer among its servants keeps it going: bring it down first.
     IV  ground:   the arena hurts (falling masonry, steam, rising water, black ice, thorns, spores, fire): step out.
     V   rite:     a long, clearly warned cast: cut it short (a bash, a pinning shot, a stun) or it lands on the party.
     VI  ward:     at its change it wraps itself in a ward and its element shifts: break the ward in time or it mends.
     VII twin:     it splits, or a bound twin rises: both must fall close together, or the one standing raises the other.
     VIII last:    a third change at a fifth of its health: everything at once, its fury rising fast, the hazards spreading.
   The fury (the soft enrage) grows faster at VII and VIII. Masters with more to do have a little less health for it.
   The draw is the site's own (the same master keeps its ways), seeded, never from the fight's stream. Played through
   sim/run.js's api (bApi): mechDress (dressBoss), mechHold and mechStep (bossAct), mechTaken (hurt), mechFall (a death),
   mechResult (the contract's result); the time-away model reads mechAway. The words are plain; the heroes' lines are in
   sim/mechtalk.js (kept private: counts only). */
import { hashSeed, rng } from './rng.js';
import { HEAT_HOOKS } from './heat.js';
/* the grade the foes think at: their dungeon's own, a step or two above it where the place has had long to learn
   (`wits`, sim/highdungeons.js): the same foes with the same strength, better led */
export const witOf = run => (run.grade || 1) + ((run.where && run.where.wits) || 0);

export const MECH = {
  hp: .05,                                   // a master's health a mechanic (a little less for more to do)
  count: {3: 1, 4: 1, 5: 2, 6: 2, 7: 3, 8: 3, 9: 4, 10: 4}, mythic: 2, tyrant: 1,      // (IX and X a way more than VIII, M6.5 m2 A)
  fury: {7: 1.5, 8: 2, 9: 2.2, 10: 2.4},                      // the soft enrage's steps grow faster
  servant: {mend: .04, every: 6, guard: .55, hp: 1.6, again: .5},
  ground: {every: 13, last: 7, first: 8, r: 1.2, warn: 1.9, pct: .18, n: 2},      // (a rough nudge: Grade IV at 16 of 24 with .28 every 10 s)
  rite: {first: 14, every: 26, cast: 4.5, pct: .5, howl: .3, dc: 16},
  ward: {at: .5, share: .18, time: 12, mend: .08, back: 1},
  twin: {hp: .38, rise: 12, again: .4, max: 2, fall: 12},
  last: {at: .2, cd: 1.35, fury: 2}
};
/* the six, in the order the grades open them */
export const MECHS = {
  servants: {grade: 3, name: 'Servants with a job', line: 'Among its servants a mender or a shield-bearer keeps it going. Bring that one down first.'},
  ground:   {grade: 4, name: 'Ground that hurts', line: 'The ground itself turns on the party, and it drives heroes into it. Step out of the marked ground.'},
  rite:     {grade: 5, name: 'The great rite', line: 'A long, clearly warned cast. Cut it short with a bash, a pinning shot or a stun, or it lands hard on the whole party.'},
  ward:     {grade: 6, name: 'A ward to break', line: 'At its change it wraps itself in a ward and its element shifts. Break the ward in time or it mends and the ward comes back.'},
  twin:     {grade: 7, name: 'Two bodies', line: 'It splits, or a bound twin rises. Both must fall close together, or the one left standing raises the other.'},
  last:     {grade: 8, name: 'The last stand', line: 'At a fifth of its health it turns a third time: everything it knows at once, its fury rising fast, the ground spreading.'},
  remake:   {grade: 99, name: 'A floor it changes', line: 'Twice in the fight it breaks up its own floor and leaves the party a narrow way through. Get to the clear ground before it closes, and fight it from there.'}      /* (never drawn by grade: the harder dungeons' masters have it, sim/harder.js) */
};
export const MECH_KEYS = Object.keys(MECHS).filter(k => MECHS[k].grade <= 10);      // (the grades' own ways; 'remake' belongs to the harder dungeons)
/* what fits a family (weights over 1 drawn more often; under 1 less) */
const FIT = {undead: {servants: 1.4, twin: 1.3}, barrow: {servants: 1.3, ground: 1.2}, wraith: {twin: 1.5, rite: 1.2}, cultist: {rite: 1.5, servants: 1.2},
  beast: {servants: 1.3, rite: 1.2, ward: .7}, construct: {ward: 1.6, servants: 1.2, rite: .7}, fungal: {ground: 1.5, twin: 1.2}, drowned: {ground: 1.4, rite: 1.1},
  fey: {twin: 1.6, ward: 1.1}, demon: {ground: 1.4, rite: 1.3}, sylvan: {ground: 1.3, servants: 1.2}, bound: {ward: 1.5, rite: 1.2}, troll: {ward: .8, servants: 1.2, ground: 1.1},
  giant: {ground: 1.5, rite: .9}, gloom: {servants: 1.4, ground: 1.2}, crone: {rite: 1.5, twin: 1.2}, brood: {servants: 1.5, ground: 1.1}, lurker: {ground: 1.4, twin: 1.2},
  crag: {ground: 1.4, ward: 1.2}, lightless: {ground: 1.3, twin: 1.2}, blight: {ground: 1.4, servants: 1.2}, rimeborn: {ground: 1.3, ward: 1.3}, stoked: {ground: 1.4, servants: 1.2}, petitioner: {servants: 1.4, rite: 1.2}, chalkborn: {ground: 1.4, ward: 1.3},
  folded: {servants: 1.5, ward: 1.1}, wicker: {ground: 1.3, twin: 1.3}, donor: {ward: 1.5, ground: 1.2}, hauler: {servants: 1.4, ward: 1.3}, wrecker: {rite: 1.4, ground: 1.3}, kept: {servants: 1.5, rite: 1.2}, poured: {ward: 1.5, ground: 1.4}, heronkin: {servants: 1.3, twin: 1.3}, nixen: {twin: 1.4, rite: 1.3}};
/* each family's own version (the mender, the shield-bearer, the rite's name, the ward, the twin); a default for the rest */
const W0 = {mend: 'mender', guard: 'shield-bearer', rite: 'the Great Rite', ward: 'ward', twin: 'twin', split: 'rises beside it'};
const FW = {
  kept: {mend: 'lamp-trimmer', guard: 'door-holder', rite: 'the Calling of the Shift', ward: 'coat of soot and iron', twin: 'relief', split: 'calls its relief up the stair'},
  poured: {mend: 'mould-tender', guard: 'plate-bearer', rite: 'the Second Pour', ward: 'cold skin', twin: 'casting', split: 'is cast a second time'},
  stoked: {mend: 'coal-tender', guard: 'furnace-door bearer', rite: 'the Long Shift', ward: 'slag crust', twin: 'relief', split: 'calls its relief up from the pit'},
  petitioner: {mend: 'candle-warden', guard: 'door-keeper', rite: 'the Reading of the Names', ward: 'hoarfrost', twin: 'second in line', split: 'calls the next in line'},
  folded: {mend: 'fold-tender', guard: 'hurdle-bearer', rite: 'the Night Count', ward: 'frozen fleece', twin: 'bellwether', split: 'whistles up its bellwether'},
  wicker: {mend: 'weaver', guard: 'basket-shield', rite: 'the Cradle Song', ward: 'willow weave', twin: 'changeling', split: 'weaves a changeling of itself'},
  donor: {mend: 'glazier', guard: 'pane-bearer', rite: 'the Reading of the Gifts', ward: 'lead and glass', twin: 'reflection', split: 'steps out of its own reflection'},
  hauler: {mend: 'rope-splicer', guard: 'sledge-brake', rite: 'the Long Pull', ward: 'old ice', twin: 'second shadow', split: 'lets its own shadow off the rope'},
  wrecker: {mend: 'oil-bringer', guard: 'plank-bearer', rite: 'the Lighting of the Lamp', ward: 'salt glass', twin: 'drowned mate', split: 'calls its drowned mate up the shingle'},
  chalkborn: {mend: 'turf-layer', guard: 'pit-prop bearer', rite: 'the Long Settling', ward: 'fresh turf', twin: 'other half', split: 'calls the half of it that is still in the hill'},
  nixen: {mend: 'bridesmaid', guard: 'groomsman', rite: 'the Last Dance', ward: 'wet veil', twin: 'own reflection', split: 'steps out of the water beside itself'},
  heronkin: {mend: 'nest-tender', guard: 'reed sentry', rite: 'the Long Stillness', ward: 'folded wings', twin: 'own reflection', split: 'calls its reflection up out of the water'},
  undead: {mend: 'bone-priest', guard: 'shield of bones', rite: 'the Rite of Unmaking', ward: 'grave-ward', twin: 'shade', split: 'casts off its shade'},
  barrow: {mend: 'barrow-keeper', guard: 'cairn-guard', rite: 'the Long Cold', ward: 'rime-ward', twin: 'barrow-twin', split: 'calls up its barrow-twin'},
  wraith: {mend: 'mourner', guard: 'veil-bearer', rite: 'the Keening', ward: 'veil', twin: 'echo', split: 'splits into itself and its echo'},
  cultist: {mend: 'ash-priest', guard: 'zealot shield-bearer', rite: 'the Burning Litany', ward: 'ash-ward', twin: 'sworn twin', split: 'calls its sworn twin from the smoke'},
  beast: {mend: 'brood-tender', guard: 'pack-guard', rite: 'the Great Howl', ward: 'hide of scabs', twin: 'mate', split: 'calls its mate'},
  construct: {mend: 'tinker-engine', guard: 'plated shield', rite: 'the Grinding Charge', ward: 'plated shield', twin: 'twin engine', split: 'unfolds a twin engine'},
  fungal: {mend: 'spore-tender', guard: 'cap-shield', rite: 'the Bloom', ward: 'mycelium sheath', twin: 'budding', split: 'buds a second body'},
  drowned: {mend: 'tide-priest', guard: 'wreck-shield', rite: 'the Undertow', ward: 'tide-ward', twin: 'drowned twin', split: 'drags up a drowned twin'},
  fey: {mend: 'glamour-weaver', guard: 'thorn-knight', rite: 'the Revel Song', ward: 'glamour', twin: 'mirror image', split: 'steps out of its mirror image'},
  demon: {mend: 'flesh-mender', guard: 'brimstone shield', rite: 'the Summoning Word', ward: 'hellward', twin: 'bound double', split: 'tears its double out of the fire'},
  sylvan: {mend: 'sap-singer', guard: 'bark-shield', rite: 'the Green Call', ward: 'bark-ward', twin: 'heartwood twin', split: 'grows a heartwood twin'},
  bound: {mend: 'binder', guard: 'warding spark', rite: 'the Unbinding', ward: 'binding-ward', twin: 'second spirit', split: 'splits into two spirits'},
  troll: {mend: 'moss-witch', guard: 'whelp with a shield', rite: 'the Bellow', ward: 'stone-skin', twin: 'brother', split: 'bellows up its brother'},
  giant: {mend: 'cave-crone', guard: 'shield-thane', rite: 'the War-Chant', ward: 'rune-skin', twin: 'kin', split: 'calls its kin'},
  gloom: {mend: 'hive-nurse', guard: 'chitin-guard', rite: 'the Swarming', ward: 'chitin sheath', twin: 'second queen', split: 'births a second queen'},
  crone: {mend: 'rook-sister', guard: 'feathered guard', rite: 'the Curse of Rooks', ward: 'hex-ward', twin: 'sister', split: 'calls her sister'},
  brood: {mend: 'egg-tender', guard: 'silk-guard', rite: 'the Hatching', ward: 'silk cocoon', twin: 'brood-mother', split: 'calls a second mother'},
  lurker: {mend: 'shoal-tender', guard: 'shell-guard', rite: 'the Deep Call', ward: 'shell', twin: 'mate from the deep', split: 'calls its mate from the deep'},
  crag: {mend: 'stone-tender', guard: 'slab-shield', rite: 'the Rockfall Rite', ward: 'stone-skin', twin: 'rock-twin', split: 'cracks into two'},
  lightless: {mend: 'dark-tender', guard: 'shroud-bearer', rite: 'the Dark Hymn', ward: 'shroud', twin: 'shadow', split: 'casts off its shadow'},
  blight: {mend: 'rot-tender', guard: 'blight-shield', rite: 'the Withering', ward: 'rot-ward', twin: 'budding', split: 'buds a second body'},
  rimeborn: {mend: 'frost-tender', guard: 'ice-shield', rite: 'the Whiteout', ward: 'rime-shell', twin: 'ice-twin', split: 'calls its ice-twin'}};
export const famWords = fam => Object.assign({}, W0, FW[fam] || {});
/* the ground that hurts, by the setting (sim/settings.js) and the family: its look (foe fx key), element and words */
export const GROUND = {
  rock:  {fx: 'rockfall', el: 'physical', what: 'Masonry falls from the roof!'},
  steam: {fx: 'elburst', el: 'fire', what: 'Steam bursts from the vents!', linger: 4},
  water: {fx: 'lurker_burst', el: 'frost', what: 'Black water surges up!'},
  ice:   {fx: 'troll_burst', el: 'frost', what: 'Black ice cracks open underfoot!'},
  thorn: {fx: 'sylvan_burst', el: 'poison', what: 'Rings of thorn tear up through the floor!'},
  spore: {fx: 'rotpatch', el: 'poison', what: 'Spore clouds burst from the floor!', linger: 4},
  fire:  {fx: 'elburst', el: 'fire', what: 'The ground splits and burns!', linger: 5}};
const BY_SET = {crypt: 'rock', mine: 'rock', fort: 'rock', quarry: 'rock', giant: 'rock', temple: 'rock', sewer: 'spore', forge: 'steam', frost: 'ice', wreck: 'water', feyhall: 'thorn', chalk: 'rock', banks: 'rock', staithe: 'water', saltern: 'rock', undermere: 'water', logworks: 'thorn'};
const BY_FAM = {kept: 'fire', poured: 'fire', stoked: 'fire', petitioner: 'ice', folded: 'ice', wicker: 'thorn', donor: 'fire', hauler: 'ice', wrecker: 'water', chalkborn: 'rock', heronkin: 'water', nixen: 'water', demon: 'fire', fungal: 'spore', blight: 'spore', drowned: 'water', lurker: 'water', fey: 'thorn', sylvan: 'thorn', rimeborn: 'ice', cultist: 'fire'};
export const groundOf = (fam, set) => BY_FAM[fam] || BY_SET[set] || 'rock';
/* element shifts at the ward (VI): what it turns to from what it was */
const SHIFT = {physical: 'shadow', fire: 'frost', frost: 'fire', poison: 'shadow', shadow: 'fire'};
export const SHIFT_K = {fire: {fire: .65, frost: 1.25}, frost: {fire: 1.3}, shadow: {}, poison: {}, physical: {}};

/* the draw: a master's mechanics, the site's own (seeded by the site and the master, never the fight's stream) */
export function mechDraw(grade, fam, o){ o = o || {}; const G = Math.max(0, Math.min(10, grade || 0)); if (G < 3) return [];
  const reach = Math.min(10, G + (o.tyrant ? MECH.tyrant : 0)), pool = MECH_KEYS.filter(k => MECHS[k].grade <= reach);
  let n = (MECH.count[G] || 0) + (o.mythic ? MECH.mythic : 0) + (o.tyrant ? MECH.tyrant : 0); n = Math.min(n, pool.length);
  const r = rng(hashSeed(String(o.site || ''), String(o.name || ''), 'bossmech', G)), F = FIT[fam] || {};
  // ranked by weight with a seeded draw (the newer a mechanic, a little likelier), so a Tyrant's one more is the next in line
  const ranked = pool.map(k => ({k, s: Math.pow(r(), 1/((F[k] || 1)*(1 + .25*(MECHS[k].grade - 3))))})).sort((a, b) => b.s - a.s).map(x => x.k);
  const base = ranked.filter(k => !o.tyrant || MECHS[k].grade <= G).slice(0, n - (o.tyrant ? MECH.tyrant : 0));
  for (const k of ranked) if (base.length < n && !base.includes(k)) base.push(k);
  return MECH_KEYS.filter(k => base.includes(k)); }
/* the Heat dial's Tyrant: called at the top of dressBoss, before the master is dressed (sim/run.js) */
HEAT_HOOKS.tyrant = (run, f) => { f.tyrant = true; };

/* ------------------------------------------------------------------ in the fight */
/* a master dressed (sim/run.js dressBoss, once its spec is on it) */
export function mechDress(run, f){
  if (!f || !f.boss || f.bspec && f.bspec.minor || f.lt || run.epic && !(run.where && run.where.wits) || f.great || run.scene || run.raid && !run.raid.mon || f.mech) return;
  if (!f.bspec && !run.site) return;      // (a test run with no site keeps the M1 tuning exactly)
  const fam = f.bspec ? f.bspec.fam : 'undead', nm = f.bspec ? f.bspec.name : f.name;      // (the Bone Warden keeps its name and lore, and walks the same ladder as the dead)
  const keys = mechDraw(witOf(run), fam, {site: run.site, name: nm, mythic: !!f.mythic, tyrant: !!f.tyrant}); if (run.where && run.where.wits >= 3) keys.push('remake'); if (!keys.length) return;
  const W = famWords(fam);
  f.mech = {keys, seen: [], W, fam, ground: groundOf(fam, run.where && run.where.set), el: (f.bspec && f.bspec.el) || 'physical', tm: {}, n: 0};
  f.hp = f.maxHp = Math.round(f.maxHp*(1 - MECH.hp*Math.min(3, keys.length)));      // (at most three: a mythic's two more come on top)
  f.furyK = MECH.fury[run.grade] || 1; }
const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w, An = w => an(w).replace(/^a/, 'A');
const has = (f, k) => !!(f.mech && f.mech.keys.includes(k) && (!f.ph || !f.ph.ks || f.ph.open.includes(k) || k === 'ward' || k === 'last' || k === 'remake'));      /* (with phases, a way comes in phase by phase, R10c) */
function seen(run, f, k, A, why){ const M = f.mech; if (M.seen.includes(k)) return; M.seen.push(k); run.events.push({type: 'mechseen', id: f.id, key: k}); A.talk(f, k, 'seen', why); }
/* every tick of the master's turn, before anything else: what runs on its own clock (returns true while it is down and
   waiting on its twin) */
export function mechHold(run, f, heroes, A){
  const M = f.mech, S = MECH;
  // two bodies: fallen while its twin stands
  if (M.fallen != null){ if (!M.twin || !M.twin.alive){ M.fallen = null; return false; }
    if (run.t - M.fallen >= S.twin.fall){ M.fallen = null; f.immune = false; f.hp = Math.max(f.hp, Math.round(f.maxHp*S.twin.again)); run.events.push({type: 'heal', x: f.x, y: f.y, n: f.hp, id: f.id});
      A.log(`${M.twin.name} raises ${f.name} again!`, 'bad'); A.talk(f, 'twin', 'again'); }
    else { f.cd = Math.max(f.cd || 0, .3); return true; } }
  // the rite cut short by a stun or a stagger (a bash and a pinning shot cut it as any cast, sim/run.js interruptStep)
  if (f.cast && f.cast.rite && !f.cast.cut && ((f.stunT || 0) > run.t || f.stagger > 0)){ f.cast.cut = true; f.castWas = f.cast; f.cast = null; f.anim.cast = 0; M.riteLive = false; A.log(`The ${M.W.rite.replace(/^the /, '')} is broken off!`, 'gold'); A.talk(f, 'rite', 'cut'); }
  if (M.riteLive && !f.cast){ M.riteLive = false; if (f.castWas && f.castWas.rite && f.castWas.cut) A.talk(f, 'rite', 'cut'); }      // (cut by a bash or a pinning shot, sim/run.js interruptStep)
  // servants with a job
  if (M.job){ const s = M.job;
    if (!s.alive){ M.job = null; A.log(`The ${M.W[M.jobKind]} falls. ${f.name} is on its own now.`, 'gold'); A.talk(f, 'servants', 'done'); }
    else if (M.jobKind === 'mend' && (M.tm.mend = (M.tm.mend == null ? S.servant.every : M.tm.mend) - A.dt) <= 0){ M.tm.mend = S.servant.every;
      if (f.hp < f.maxHp){ const n = Math.round(f.maxHp*S.servant.mend*(run.pk > 1 && run.pkB > 1 ? run.pk/run.pkB : 1));      /* (kept to the party's harm past four, as run.js mendK) */ f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id}); s.anim.cast = .5; } } }
  // the ward: break it in time
  if (M.ward){ M.ward.t -= A.dt;
    if (f.shield <= 0){ M.ward = null; A.log(`${f.name}'s ${M.W.ward} breaks.`, 'gold'); A.talk(f, 'ward', 'done'); }
    else if (M.ward.t <= 0){ const n = Math.round(f.maxHp*S.ward.mend*(run.pk > 1 && run.pkB > 1 ? run.pk/run.pkB : 1));      /* (kept to the party's harm past four, as run.js mendK) */ f.hp = Math.min(f.maxHp, f.hp + n); run.events.push({type: 'heal', x: f.x, y: f.y, n, id: f.id});
      if (M.ward.back > 0){ M.ward.back--; M.ward.t = S.ward.time; f.shield = Math.round(f.maxHp*S.ward.share); run.events.push({type: 'shield', id: f.id}); A.log(`${f.name} mends behind its ${M.W.ward}, and the ward comes back.`, 'bad'); }
      else { M.ward = null; f.shield = 0; A.log(`${f.name} mends behind its ${M.W.ward}.`, 'bad'); } } }
  // the twin fallen: it rises again unless its other half follows it down in time
  if (M.twinDown != null && f.alive && run.t - M.twinDown >= S.twin.rise){ M.twinDown = null;
    if ((M.rises || 0) < S.twin.max){ M.rises = (M.rises || 0) + 1; const t = A.twin(f, S.twin.hp*S.twin.again); if (t){ M.twin = t; A.log(`${f.name} raises its ${M.W.twin} again!`, 'bad'); A.talk(f, 'twin', 'again'); } } }
  return false; }
/* the master's own turn, after its cast (returns true when it acts) */
function remake(run, f, e, A){
  const M = f.mech, G = GROUND[M.ground] || GROUND.rock, rm = run.d.rooms[f.room]; if (!rm) return;
  const wide = (rm.w >= rm.h) === (M.remade === 1), len = wide ? rm.w : rm.h, across = wide ? rm.h : rm.w, n = Math.max(4, Math.round((across - 1)/3)), gaps = A.shuffle(Array.from({length: n}, (_, i) => i));
  const taken = (p, i) => { const u = len*p, v = (i + .5)*across/n, x = rm.x + (wide ? u : v), y = rm.y + (wide ? v : u); return run.zones.some(z => Math.hypot(z.x - x, z.y - y) < (z.r || 0) + 1); };      // (the way through is never where the ground already hurts)
  [1/3, 2/3].forEach((p, b) => { const own = gaps.slice(b).concat(gaps.slice(0, b)), gap = own.find(i => !taken(p, i)) ?? own[0]; for (let i = 0; i < n; i++){ if (i === gap) continue; const u = len*p, v = (i + .5)*across/n, x = rm.x + (wide ? u : v), y = rm.y + (wide ? v : u);
    A.zone({shape: 'circle', x, y, r: 1.9, t: 2.2, pct: MECH.ground.pct*e, kit: f.kit, big: false, kind: 'ground', fx: [G.fx], el: G.el, ash: 14, ashPct: .04}); } });
  run.events.push({type: 'shout', x: f.x, y: f.y, el: M.el}); A.log(`${f.name} breaks up the floor of its own hall. There is one way through on either side.`, 'warn'); seen(run, f, 'remake', A); }
export function mechStep(run, f, heroes, tgt, e, A){
  const M = f.mech, S = MECH, frac = f.hp/f.maxHp, T = (k, first) => { if (M.tm[k] == null) M.tm[k] = first; return M.tm[k] <= 0; };
  for (const k in M.tm) if (k !== 'mend') M.tm[k] -= A.dt*(f.cdK || 1);
  // its own floor broken up, twice: two bands of ground across the lair, each with one way through (sim/harder.js)
  if (has(f, 'remake') && (M.remade || 0) < 2 && frac < (M.remade ? 1/3 : 2/3)){ M.remade = (M.remade || 0) + 1; remake(run, f, e, A); return true; }
  // servants: one at the start, another once at half health if the first is down
  if (has(f, 'servants') && !M.job && (M.calls || 0) < (frac < S.servant.again ? 2 : 1)){ M.calls = (M.calls || 0) + 1; const kind = A.pick(['mend', 'guard']), s = A.servant(f, kind);
    if (s){ M.job = s; M.jobKind = kind; s.job = kind; s.jobOf = f.id; A.log(kind === 'mend' ? `${An(M.W.mend)} kneels beside ${f.name}, mending it.` : `${An(M.W.guard)} steps up to shield ${f.name}.`, 'warn'); seen(run, f, 'servants', A, kind); return true; } }
  // the last stand: a fifth of its health
  if (has(f, 'last') && !M.last && !M.lastByPhase && frac < S.last.at){ M.last = true; f.cdK = (f.cdK || 1)*S.last.cd; f.furyK = Math.max(f.furyK || 1, S.last.fury); f.cast = null;
    run.events.push({type: 'shout', x: f.x, y: f.y, el: M.el}); A.log(`${f.name} makes its last stand: everything it knows, all at once!`, 'warn'); seen(run, f, 'last', A); return true; }
  // the ward and its element, at its change
  if (has(f, 'ward') && !M.warded && frac < S.ward.at){ mechWard(run, f, A); return true; }
  // two bodies: at half health it splits, or its twin rises
  if (has(f, 'twin') && !M.twin && !M.split && frac < .5 && !(f.ph && run.t - f.ph.at <= 8)){ M.split = true; const t = A.twin(f, S.twin.hp); if (t){ M.twin = t; A.log(`${f.name} ${M.W.split}! Bring both down together.`, 'warn'); seen(run, f, 'twin', A); return true; } }
  // the great rite: long and warned
  if (has(f, 'rite') && T('rite', S.rite.first)){ M.tm.rite = S.rite.every*(M.last ? .7 : 1); const howl = M.fam === 'beast';
    M.riteLive = true; A.cast(f, M.W.rite.replace(/^the /, '').replace(/^./, c => c.toUpperCase()), S.rite.cast, true, () => { M.riteLive = false;
      for (const h of A.standing()) A.hurt(f, h, h.maxHp*(howl ? S.rite.howl : S.rite.pct)*e*A.save(h, 'rite', S.rite.dc));
      run.events.push({type: 'shout', x: f.x, y: f.y, el: M.el}); if (howl) A.adds(f, 2);
      A.log(howl ? `${f.name}'s howl shakes the hall, and the pack answers!` : `${M.W.rite.replace(/^./, c => c.toUpperCase())} lands on the whole party!`, 'bad'); A.talk(f, 'rite', 'landed'); }, {rite: true});
    A.log(`${f.name} begins ${M.W.rite}. Cut it short!`, 'warn'); seen(run, f, 'rite', A); return true; }
  // ground that hurts: driven at the heroes' feet, the back line first
  if (has(f, 'ground') && T('ground', S.ground.first)){ M.tm.ground = M.last ? S.ground.last : S.ground.every; const G = GROUND[M.ground];
    const back = heroes.filter(h => !A.isTank(h)), pick = A.shuffle(back.length ? back : heroes.slice()).slice(0, S.ground.n + (M.last ? 1 : 0));
    for (const h of pick) A.zone({shape: 'circle', x: h.x, y: h.y, r: S.ground.r*(M.last ? 1.25 : 1), t: S.ground.warn, pct: S.ground.pct*e, kit: f.kit, big: false, kind: 'ground', fx: [G.fx], el: G.el, ash: G.linger || 0, ashPct: .04});
    if (!M.groundSaid || M.last){ M.groundSaid = true; A.log(G.what, 'warn'); } seen(run, f, 'ground', A); return false; }
  return false; }
/* the ward and its element shift (at its change, or a Shell turn's, sim/phases.js) */
export function mechWard(run, f, A){ const M = f.mech, S = MECH; M.warded = true; f.shield = Math.round(f.maxHp*S.ward.share); M.ward = {t: S.ward.time, back: S.ward.back};
  const was = M.el; M.el = SHIFT[was] || 'shadow'; A.tint(f, M.el); run.events.push({type: 'shield', id: f.id});
  A.log(`${f.name} wraps itself in ${an(M.W.ward)}, and its ${was === 'physical' ? 'hide' : was} turns to ${M.el}. Break the ward!`, 'warn'); seen(run, f, 'ward', A); }
/* a blow on the master: its shield-bearer, its new element */
export function mechTaken(run, hero, f, kind){ const M = f.mech; if (!M) return 1; let k = 1;
  if (M.job && M.job.alive && M.jobKind === 'guard') k *= MECH.servant.guard;
  if (M.warded && SHIFT_K[M.el] && SHIFT_K[M.el][kind]) k *= SHIFT_K[M.el][kind];
  return k; }
/* a death in the fight: the master or its twin (returns true when the master stays on its feet, held by its twin) */
export function mechFall(run, tgt, src, A){
  if (tgt.mech && tgt.mech.twin && tgt.mech.twin.alive && !tgt.mechKill){ const M = tgt.mech; tgt.hp = 1; tgt.immune = true; tgt.cast = null; M.fallen = run.t; M.twinDown = null;
    run.events.push({type: 'shell', id: tgt.id}); A.log(`${tgt.name} falls, but its ${M.W.twin} still stands. Bring it down, quickly!`, 'warn'); A.talk(tgt, 'twin', 'half'); return true; }
  if (tgt.twinOf != null){ const f = A.foe(tgt.twinOf); if (!f || !f.alive || !f.mech) return false; const M = f.mech;
    if (M.fallen != null){ M.fallen = null; f.immune = false; f.mechKill = true; A.kill(f, src); return false; }
    M.twinDown = run.t; A.log(`${tgt.name} falls. ${f.name} must follow it soon, or it rises again.`, 'gold'); A.talk(f, 'twin', 'half'); }
  return false; }
export const mechResult = run => { const f = run.foes.find(q => q.boss && q.mech); return f ? {site: run.site, keys: f.mech.keys.slice(), seen: f.mech.seen.slice()} : null; };
/* the guild remembers what each master was seen to do (the boss sheet: a mechanic once it has been seen) */
export function noteMechs(g, R){ const m = R && R.mechs; if (!m || !m.site || !m.seen.length) return; const S = g.realm && (g.realm.mechSeen || (g.realm.mechSeen = {})); if (!S) return;
  const was = S[m.site] || []; S[m.site] = [...MECH_KEYS, 'remake'].filter(k => was.includes(k) || m.seen.includes(k)); g.realm.mechLast = {site: m.site, keys: m.seen.slice(), at: g.clock || 0}; }
export const mechKnown = (g, site) => (g && g.realm && g.realm.mechSeen && g.realm.mechSeen[site]) || [];
/* the time-away model reads the same mechanics: a little harder lair for each (the health paid back for most of it) */
export const MECH_AWAY = .03;
export function mechAway(grade, mythic){ const n = (MECH.count[grade] || 0) + (mythic ? MECH.mythic : 0); return Math.pow(1 - MECH_AWAY, n); }
/* the boss sheet's rows: only what has been seen (never a count of what is left) */
export function mechRows(f, known){ const M = f.mech; if (!M) return []; const W = M.W, out = [];
  for (const k of M.keys){ if (!M.seen.includes(k) && !(known || []).includes(k)) continue; const I = MECHS[k];
    const nm = k === 'servants' ? `Its ${W.mend} or ${W.guard}` : k === 'rite' ? W.rite.replace(/^./, c => c.toUpperCase()) : k === 'ward' ? `Its ${W.ward}` : k === 'twin' ? `Its ${W.twin}` : k === 'ground' ? I.name : I.name;
    out.push([nm, I.line, true]); }
  return out; }
export const MECH_TIPS = {
  bossMech: {title: 'A master\'s ways', what: 'From Grade III a master has ways of its own: a servant with a job, ground that hurts, a great rite, a ward to break, two bodies, a last stand. One at Grades III and IV, two at V and VI, three at VII and VIII.',
    forWhat: 'Each asks something of the party; answered well, the fight is shorter and costs less health.',
    how: 'The heroes answer on their own: a mender first, out of marked ground, a rite cut by a bash, a pinning shot or a stun, both bodies down together. The boss sheet lists a way once seen. Heat\'s Tyrant adds one.', page: 'bossmech'},
  bossFury: {title: 'A master\'s fury', what: 'The longer a fight with a master runs, the harder it hits. At Grades VII and VIII the fury grows faster, and a last stand makes it rise faster still.',
    forWhat: 'It rewards a Company that finishes the fight quickly.',
    how: 'Bring it down sooner: better levels and gear and a party that answers its ways finish before the fury builds. Nothing kills outright: a hero caught is knocked out, never lost.', page: 'bossmech'}};
