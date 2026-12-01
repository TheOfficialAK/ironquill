// R8, the north's epics and elder beasts (M6.12 to M6.14), checked part by part as each lands.
//   N6  each northern epic about doubled to the design's size on every way through it (stages, deep floors, havens); a
//       stage on one way names a choice that offers it; an epic begun before they grew keeps its stage by its id; the
//       talk for the new stages; a master's second fight under its own name
//   N7  the Starfall and Beyond the Hoarfast built: offered only after a great star (the Starfall) and in Deepwinter (the
//       Hoarfast), their trailheads known, a master at the end, the talk and the handbook page
//   N-ELD the north's four elder beasts: each roaming only the north, its own art on the second page, its own moves and
//       fields, its prize with its own icon and floor sprite, its own trophy head and spoor; the neighbours both ways
// The canaries: a stage on a way no choice offers (canary()); the Starfall offered with no great star (canaryStar());
// an elder beast with no prize of its own (canaryElder()); a mythic set's power the fight never reads (canaryMythic()).
//   N-RIV the north's two guilds founded once when the north opens, at Frostwold and Starfall, their halls in the north's
//       countries with their yards; a raid either way waits while the passes are shut (canary: a raid let over them)
//   G23 the north's legendary sets II (four pieces, Grade VII) and first ancestral sets (five): each power played on the
//       small fight (and an ancestral set's great step), its quest in its region, every piece drawn
//   G25 the four mythic ancestral sets: five pieces each, from the north's mythic dungeons in their own region, each power
//       played on a small fight laid out by hand (and its great step at five pieces), every piece drawn
// Run on its own: node tools/police/r8.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/epic.js';
/* the design's sizes (docs/designs/north-design.html section 6): stages, deep floors, havens, each within about a tenth */
export const N6_SIZE = {karrow: [18, 18, 4], bell: [16, 0, 0], greenway: [17, 10, 0], caravan: [15, 9, 0]};
const wayStages = (P, chose) => P.stages.filter(S => !S.way || chose[S.way[0]] === S.way[1]);
const waysOf = P => { const C = P.stages.filter(S => S.choice); if (!C.length) return [{}]; return C[0].choice.opts.map(o => ({[C[0].id]: o[1]})); };
export function wayFaults(EPICS){ const out = [], bad = what => out.push(F('error', 'epics', what, at));
  for (const [id, P] of Object.entries(EPICS)) for (const S of P.stages) if (S.way){ const C = P.stages.find(q => q.id === S.way[0]);
    if (!C || !C.choice || !C.choice.opts.some(o => o[1] === S.way[1])) bad(`${P.name}: ${S.name} is on a way no choice offers.`); }
  return out; }
/* N8: the story epics about half again (stages at least 1.4 times what they were, and a deep floor more), and an epic begun
   before they grew landing where it was */
export const N8_WAS = {ninth: [6, 5, 'warm'], causeway: [7, 4, 'gardens'], ashgate: [7, 5, 'wolfdeep']};
export function storyFaults(EP){ const out = [], bad = what => out.push(F('error', 'epics', what, at));
  for (const [id, [st, fl, old]] of Object.entries(N8_WAS)){ const P = EP.EPICS[id], L = P.stages, f = L.reduce((a, S) => a + (S.k === 'deep' || S.k === 'master' ? S.floors || 1 : 0), 0);
    if (L.length < st*1.4) bad(`${P.name}: ${L.length} stages, about half again on ${st} wanted.`);
    if (f <= fl) bad(`${P.name}: ${f} deep floors, more than its old ${fl} wanted.`);      /* (the time itself, about half again, measured by tools/epicplay.mjs) */
    const was = {ninth: 3, causeway: 3, ashgate: 3}[id], g = {realm: {epics: {on: {id, si: was, haven: 2, remember: {}}}}}, O = EP.epicOn(g), S = L[O.si];
    if (!S || S.id !== old) bad(`${P.name}: an epic begun before it grew lands on ${S ? S.id : 'nothing'}, not ${old}.`); }
  return out; }
export async function story(){ await imp('src/sim/guild.js'); return storyFaults(await imp(at)); }
export async function canaryStory(){ await imp('src/sim/guild.js'); const EP = await imp(at), E = {EPICS: Object.assign({}, EP.EPICS, {ninth: Object.assign({}, EP.EPICS.ninth, {stages: EP.EPICS.ninth.stages.slice(0, 6)})}), epicOn: EP.epicOn}; return storyFaults(E).length > 0; }
export async function data(){ await imp('src/sim/guild.js'); const EP = await imp(at), TB = await imp('src/sim/talkbank.js'), out = wayFaults(EP.EPICS), bad = (what, where) => out.push(F('error', 'epics', what, where || at));
  for (const [id, [st, fl, hv]] of Object.entries(N6_SIZE)){ const P = EP.EPICS[id];
    for (const ch of waysOf(P)){ const L = wayStages(P, ch), n = L.length, f = L.reduce((a, S) => a + (S.k === 'deep' || S.k === 'master' ? S.floors || 1 : 0), 0), h = L.filter(S => S.k === 'haven').length, w = JSON.stringify(ch);
      if (Math.abs(n - st) > Math.ceil(st*.12)) bad(`${P.name} ${w}: ${n} stages, the design ${st}.`);
      if (fl && Math.abs(f - fl) > Math.ceil(fl*.12)) bad(`${P.name} ${w}: ${f} deep floors, the design ${fl}.`);
      if (hv && h < hv) bad(`${P.name} ${w}: ${h} havens, the design ${hv}.`);
      if (L.filter(S => S.k === 'master').length < 2) bad(`${P.name} ${w}: its master fights in one phase only.`); } }
  // an epic begun before they grew: its place kept by its stage's id
  for (const [id, old] of [['karrow', 'drowned'], ['bell', 'ridge'], ['greenway', 'larkspire'], ['caravan', 'wind']]){
    const g = {realm: {epics: {on: {id, si: {karrow: 6, bell: 6, greenway: 4, caravan: 6}[id], haven: 1, remember: {[{karrow: 6, bell: 6, greenway: 4, caravan: 6}[id]]: 2}}}}};
    const O = EP.epicOn(g), S = EP.EPICS[id].stages[O.si];
    if (!S || S.id !== old) bad(`${EP.EPICS[id].name}: an epic begun before it grew lands on ${S ? S.id : 'nothing'}, not ${old}.`);
    if (!O.remember[O.si]) bad(`${EP.EPICS[id].name}: an epic begun before it grew loses the master's memory of the Company.`); }
  if (!TB.TOPICS.some(t => t.id === 'epic_grown')) bad('no talk for the northern epics\' new stages.', 'src/sim/talkbank.js');
  return out; }
export async function starFaults(open, g0){ const out = [], bad = what => out.push(F('error', 'epics', what, at)), NP = await imp('src/sim/northplaces.js');
  const g = JSON.parse(JSON.stringify(g0)); g.realm.rank = 'S';
  let none = null, some = null; for (let s = 1; s < 400 && (none == null || some == null); s++){ g.realm.seed = s; const d = Math.floor((g.clock || 0)/(20*60*60)) + 1; if (NP.greatStarSince(g, d, 28) == null){ if (none == null) none = s; } else if (some == null) some = s; }
  g.realm.seed = none; if (open(g, 'starfall')) bad('The Starfall is offered with no great star fallen.');
  g.realm.seed = some; if (!open(g, 'starfall')) bad('The Starfall is not offered after a great star.');
  return out; }
export async function n7(){ await imp('src/sim/guild.js'); const EP = await imp(at), G = await imp('src/sim/guild.js'), W = await imp('src/sim/world.js'), TB = await imp('src/sim/talkbank.js'), HB = await imp('src/view/handbook.js'), out = [], bad = (what, where) => out.push(F('error', 'epics', what, where || at));
  for (const id of ['starfall', 'hoarfast']){ const P = EP.EPICS[id]; if (!P || !P.built){ bad(`${id} is not built.`); continue; }
    if (!(W.HIDDEN_PLACES || []).concat(W.PLACES).some(q => q.id === P.from)) bad(`${P.name}: its trailhead ${P.from} is no place.`);
    if (P.stages[P.stages.length - 1].k === 'master' || !P.stages.some(S => S.k === 'master')) bad(`${P.name}: no master, or nothing after it.`); }
  if (JSON.stringify(EP.EPICS.hoarfast.season) !== '[10]') bad('Beyond the Hoarfast is not Deepwinter only.');
  out.push(...await starFaults(EP.epicOpen, G.newGuild()));
  for (const t of ['great_star', 'epic_north']) if (!TB.TOPICS.some(q => q.id === t)) bad(`no talk ${t}.`, 'src/sim/talkbank.js');
  if (!HB.HANDBOOK.some(p => p.id === 'northepics')) bad('no handbook page for the new northern epics.', 'src/view/handbook.js');
  return out; }
export async function canaryStar(){ await imp('src/sim/guild.js'); const EP = await imp(at), G = await imp('src/sim/guild.js'); return (await starFaults((g, id) => id === 'starfall' || EP.epicOpen(g, id), G.newGuild())).length > 0; }
export async function canary(){ await imp('src/sim/guild.js'); const EP = await imp(at), E = JSON.parse(JSON.stringify({x: EP.EPICS.bell}));
  E.x.stages.find(S => S.id === 'cornice').way = ['shielings', 'nowhere']; return wayFaults(E).length > 0; }
export const ELDERS = ['hornfather', 'oldtusk', 'thunderelk', 'skerry'];
export async function elderFaults(K){ const out = [], bad = what => out.push(F('error', 'great beasts', what, 'src/sim/beastdata.js'));
  const BD = await imp('src/sim/beastdata.js'), BF = await imp('src/sim/battlefield.js'), MV = await imp('src/sim/beastfight.js'), {META} = await imp('src/gfx/atlas-meta.js');
  const fs = await import('node:fs'), TA = fs.readFileSync(new URL('../../src/view/trophyart.js', import.meta.url), 'utf8'), arts = new Set(), prizes = new Set();
  for (const k of ELDERS){ const E = K.kinds[k]; if (!E){ bad(`the elder beast ${k} is missing`); continue; }
    if (E.tier !== 'elder') bad(`${k} is not an elder beast`);
    if (!E.homes.length || E.homes.some(r => !BD.NORTH.has(r))) bad(`${k} roams outside the north`);
    if (!META[E.art] || META[E.art][6] !== 1 || META[E.art][1] < 4000) bad(`${k}'s art is not in R8's band of the second page`);
    if (arts.has(E.art)) bad(`${k} shares its art`); arts.add(E.art);
    for (const m of E.moves) if (!MV.MOVES[m]) bad(`${k}'s move ${m} is not played`);
    for (const f of E.fields) if (!BF.FIELD_MAPS.has(f)) bad(`${k}'s field ${f} is not laid`);
    if (!BD.FIELD_NAME || E.fields.some(f => !BD.FIELD_NAME[f])) bad(`${k}'s fields are not named`);
    const P = K.prizes[k]; if (!P){ bad(`${k} has no prize of its own`); continue; } if (prizes.has(P.name)) bad(`${k}'s prize shares its name`); prizes.add(P.name);
    for (const n of ['ic_wb_' + k, 'lf_wb_' + k]) if (!META[n]) bad(`${k}'s prize has no ${n}`);
    if (!TA.includes(`'${E.look}':`)) bad(`${k} has no trophy head of its own (${E.look})`);
    if (!BF.SPOOR[k]) bad(`${k} leaves no spoor of its own`); }
  for (const [a, L] of Object.entries(K.neighbours)) for (const b of L) if (!(K.neighbours[b] || []).includes(a)) bad(`the regions ${a} and ${b} are neighbours one way only`);
  return out; }
export async function elders(){ const BD = await imp('src/sim/beastdata.js'); return elderFaults({kinds: BD.KINDS, prizes: BD.PRIZES, neighbours: BD.NEIGHBOURS}); }
export async function canaryElder(){ const BD = await imp('src/sim/beastdata.js'), P = Object.assign({}, BD.PRIZES); delete P.oldtusk; return (await elderFaults({kinds: BD.KINDS, prizes: P, neighbours: BD.NEIGHBOURS})).length > 0; }
/* the eleven sets' powers and the six keepsakes' fight powers in real played contracts (each set worn whole by a party of
   its type at its grade, each keepsake worn by one of a party; the run stepped as the game steps it, never a hook called
   by hand): each must go off within a few contracts, so a gate in run.js that keeps a power from its hook is caught here */
export const KEEP_FIGHT = ['k_bellrope', 'k_glenleaf', 'k_starshard'];
export async function liveSets(only){ const out = [], Run = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), D = await imp('src/sim/setdata.js'), Rg = await imp('src/sim/rng.js'), TY = await imp('src/sim/types.js'), K = await imp('src/sim/keepsakes.js');
  const { realOpts, gradeSites } = await imp('tools/realopts.mjs'), CUT = {knight: 'plate', paladin: 'plate', berserker: 'leather', ranger: 'leather', rogue: 'leather', mage: 'cloth', warlock: 'cloth', cleric: 'cloth', bard: 'cloth'};
  const fired = {}, TRIES = 5, cases = G23.concat(MYTHIC).map(id => ({id, pw: D.SETS[id].power, name: `${D.SETS[id].name}'s ${D.SET_POWERS[D.SETS[id].power][0]}`}))
    .concat(KEEP_FIGHT.map(pw => { const k = K.KEEP_IDS.find(x => K.KEEPSAKES[x].pw === pw); return {keep: k, pw, name: `${K.KEEPSAKES[k].name}'s ${K.KEEP_POWERS[pw][0]}`}; }))
    .filter(c => !only || only.includes(c.pw));
  cases.forEach((c, k) => { const S = c.id && D.SETS[c.id], gr = S ? Math.min(8, S.grades[0]) : 4, home = S ? TY.TYPES[S.type].home : ['knight', 'cleric', 'mage', 'ranger'], r = Rg.rng(Rg.hashSeed('r8live', c.pw));
    for (let t = 0; t < TRIES && !fired[c.pw]; t++){ const heroes = {}, party = [], lv = Math.max(1, gradeSites(gr)[0].level - 6*t);      /* (each try a little under level, so a power wanting a near thing meets one) */
      for (let i = 0; i < 4; i++){ const cl = home[i % home.length], name = ['Ash', 'Bree', 'Cole', 'Dara'][i], gear = I.starterKit(r, cl, lv);
        if (S && i < 2) S.pieces.forEach((q, p) => { const it = I.makeSetPiece(r, lv, 0, c.id, p, CUT[cl]); gear[I.slotFor({gear}, it)] = it; });
        if (c.keep) { const it = K.makeKeepsake(c.keep, I.itemPower(lv, 0, 'leg', r)); gear[I.slotFor({gear, lv}, it)] = it; }
        heroes[name] = {gear, stress: c.keep === 'bellrope' ? .95 : 0}; party.push({name, cls: cl, lv}); }      /* (the Bell-Rope wants a shaken ally: its party comes in near the edge) */
      const G = gradeSites(gr), site = G[(k + t) % G.length], run = Run.newRun(Object.assign({seed: 3800 + k*7 + t*13, party, guild: {heroes, bonds: {}}}, realOpts(site, 3800 + k + t, 5), {floors: 2}));
      while (!run.result && run.t < 5000){ run.events.length = 0; Run.step(run); for (const e of run.events) if (e.type === 'power') fired[e.pid] = (fired[e.pid] || 0) + 1; } } });
  for (const c of cases) if (!fired[c.pw]) out.push(F('error', 'the north\'s sets', `${c.name} never went off in ${TRIES} played contracts.`, c.keep ? 'src/sim/keepsakes.js' : 'src/sim/armouryfx.js'));
  out.push(F('info', 'the north\'s sets', `${cases.filter(c => fired[c.pw]).length} of ${cases.length} powers went off in played contracts.`, 'src/sim/armouryfx.js'));
  return out; }
/* the epics' keepsakes (R8 G24): each its power, icon, epic and tips; a kind of its own; a keepsake only in an open keepsake
   slot and nothing else in one; a slot locked below its level. fits: gear.js fitsSlot (the canary hands in one that lets a ring in) */
export async function keepFaults(fits){ await imp('src/sim/guild.js'); const out = [], bad = what => out.push(F('error', 'the epics\' keepsakes', what, 'src/sim/keepsakes.js'));
  const K = await imp('src/sim/keepsakes.js'), PW = await imp('src/sim/powers.js'), EP = await imp(at), M = (await imp('src/gfx/atlas-meta.js')).META, GR = await imp('src/sim/gear.js'), TP = await imp('src/view/tips.js'), SD = await imp('src/sim/setdata.js');
  const f = fits || GR.fitsSlot;
  for (const id of K.KEEP_IDS){ const D = K.KEEPSAKES[id]; if (!PW.PWR[D.pw]) bad(`${D.name}'s power is not in the library.`); if (!M['ic_keep_' + id]) bad(`${D.name} has no icon.`);
    if (!EP.EPICS[D.epic]) bad(`${D.name}'s epic ${D.epic} does not exist.`); if (!TP.tipOf('power:' + D.pw)) bad(`${D.name}'s power has no tip.`); }
  for (const k of ['keepsake', 'keepsakeLocked']) if (!TP.tipOf(k)) bad(`No tip for ${k}.`);
  const kinds = new Set(Object.values(PW.POWERS).map(P => P[3]).concat(Object.values(SD.SET_POWERS).map(P => P[3])));      /* (run.js reads some kinds by name, e.g. steady) */
  for (const [id, P] of Object.entries(K.KEEP_POWERS)) if (kinds.has(P[3])) bad(`${id}'s kind ${P[3]} is another power's too.`);
  const ks = K.makeKeepsake('bellrope', 500), ring = {slot: 'ring', kind: 'ring', rar: 'rare', power: 300, affixes: []};
  for (const lv of [1, 39, 40, 79, 80]){ const h = {cls: 'knight', lv, gear: {}}, open = K.keepSlotsFor(lv);
    for (const sl of K.KEEP_SLOTS){ if (f(h, ks, sl) !== open.includes(sl)) bad(`At level ${lv} a keepsake ${open.includes(sl) ? 'does not fit' : 'fits'} ${sl}${open.includes(sl) ? '' : ', locked until ' + K.keepOpenAt(sl)}.`);
      if (f(h, ring, sl)) bad(`A ring fits the keepsake slot ${sl}.`); }
    for (const sl of ['ring', 'amulet', 'weapon']) if (f(h, ks, sl)) bad(`A keepsake fits the ${sl} slot.`); }
  return out; }
export async function keeps(){ return keepFaults(); }
/* a keepsake is never lost or doubled: worn through a settled contract (the Steward's tidy and fitting after it), worn by a
   hero who is let go (it goes to the stash), and in the stash through a lost raid (never carried off) */
export async function keepLife(){ await imp('src/sim/guild.js'); const out = [], bad = what => out.push(F('error', 'the epics\' keepsakes', what, 'src/sim/keepsakes.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), D = await imp('src/sim/dismiss.js'), V = await imp('src/sim/vault.js'), K = await imp('src/sim/keepsakes.js'), I = await imp('src/sim/items.js');
  const Re = await imp('src/sim/realm.js'), Tr = await imp('src/sim/trip.js'), Aw = await imp('src/sim/away.js'), CO = await imp('src/sim/company.js'), RN = await imp('src/sim/rng.js');
  const g = G.newGuild(); g.gold = 1e6; g.rooms.barracks = 1; g.recruits = [{name: 'Tamsin Reed', cls: 'cleric', traits: [], acumen: .5, lv: 42, fee: 1}]; if (H.hire(g, 0) !== 'ok') return [F('error', 'the epics\' keepsakes', 'Could not hire the test hero.', at)];
  const n = 'Tamsin Reed', give = (id, where) => { const it = K.makeKeepsake(id, 500); it.uid = 'i' + (g.nextItem++); where(it); return it; };
  give('bellrope', it => { g.heroes[n].gear.keepsake = it; }); give('glenleaf', it => { g.heroes[n].gear.keepsake2 = it; }); give('starshard', it => { g.stash.push(it); });
  const b = CO.fixCompany(g).members[0]; give('wardknot', it => { g.heroes[b].gear.keepsake = it; });
  const count = () => { const c = {}; const see = it => { if (it && it.keepsake) c[it.keepsake] = (c[it.keepsake] || 0) + 1; };
    for (const h of Object.values(g.heroes)) for (const sl of I.ALL_SLOTS) see((h.gear || {})[sl]); (g.stash || []).forEach(see); ((g.company && g.company.pack && g.company.pack.goods) || []).forEach(see); return c; };
  const want = JSON.stringify({bellrope: 1, glenleaf: 1, starshard: 1, wardknot: 1}), same = what => { const c = count(), k = Object.keys(c).sort(), x = JSON.stringify(Object.fromEntries(k.map(q => [q, c[q]]))); if (x !== want) bad(`After ${what} the keepsakes are ${x}, not one of each.`); };
  const s = Re.SITES.find(q => q.grade === 2), names = CO.fixCompany(g).members.slice(), gs = G.startOf(g, s, names), o = Tr.contractOpts(g, s), S = Aw.resolveContract(gs, o, RN.hashSeed('keeplife', 1), {}); S.result.won = true; S.ropts = o; G.settle(g, S); same('a settled contract');
  const r = D.dismissHero(g, n); if (!r.ok) bad(`The test hero could not be let go: ${r.why}`); same('a hero let go');
  if (V.exposedItems(g).some(it => it.keepsake)) bad('Raiders could carry off a keepsake from the stash.'); same('a raid');
  return out; }
export async function canaryKeep(){ await imp('src/sim/guild.js'); const GR = await imp('src/sim/gear.js'); return (await keepFaults((h, it, sl) => GR.fitsSlot(h, it, sl) || (sl === 'keepsake' && it.slot === 'ring'))).length > 0; }
export async function nrivFaults(wait){ const out = [], bad = what => out.push(F('error', 'the north\'s guilds', what, 'src/sim/northrivals.js'));
  const G = await imp('src/sim/guild.js'), NW = await imp('src/sim/northways.js'), RV = await imp('src/sim/rivals.js'), RH = await imp('src/sim/rivalhall.js'), NR = await imp('src/sim/northrivals.js'), V = await imp('src/sim/vault.js');
  const g = G.newGuild(); g.realm.rank = 'C'; RV.freshRivals(g.realm); NW.northDay(g); NW.northDay(g);
  const qs = g.realm.rivals.list.filter(q => q.northKey); if (qs.length !== 2) bad(`${qs.length} northern guilds founded, two wanted, once.`);
  for (const q of qs){ if (!NW.isNorthNode(q.home)) bad(`${q.name}'s hall is not in the north.`); const L = RH.hallLook(q, g.realm.seed), C = RH.COUNTRY[L.country];
    if (!C || !C.yard || !C.yard.every(k => L.yard.includes(k))) bad(`${q.name}'s hall is not laid out in its own country.`); }
  const w = wait || NR.northWait, q = qs[0]; if (q){ g.clock = 9*28*1800 + 100; if (!w(g, q)) bad('A raid over the shut passes does not wait.'); g.clock = 3*28*1800 + 100; if (w(g, q)) bad('A raid waits in summer, with the passes open.'); }
  return out; }
/* the north's together calls (R8 N-TOG): resting in a northern town, an ally's call is a sledge train or Greyhedge's
   firebreak; answered, the firebreak becomes the Company's next stop, its fight is staged on the road into Greyhedge, and a
   held line counts as cuts of the firebreak (the Blight's edge drawn back). done: together.js fireDone (the canary's does nothing) */
export async function ntogFaults(done){ await imp('src/sim/guild.js'); const out = [], bad = what => out.push(F('error', 'the north together', what, 'src/sim/together.js'));
  const G = await imp('src/sim/guild.js'), TG = await imp('src/sim/together.js'), RV = await imp('src/sim/rivals.js'), NP = await imp('src/sim/northplaces.js'), CH = await imp('src/sim/changes.js'), Rg = await imp('src/sim/rng.js'), EV = await imp('src/sim/events.js'), SC = await imp('src/sim/scene.js');
  const fin = done || TG.fireDone, seen = {};
  for (let s = 0; s < 40 && !(seen.firebreak && seen.sledge); s++){ const g = G.newGuild(); g.realm.rank = 'B'; RV.freshRivals(g.realm); g.realm.trip = {phase: 'home', place: 'ambermouth'}; CH.syncDyn(g);
    const q = g.realm.rivals.list.find(z => z.alive && !z.cult && (z.heroes || []).length >= 3); if (!q) continue; TG.fixTogether(g);
    if (!TG.makeCall(g, q, Rg.rng(Rg.hashSeed('ntog', s)), true)) continue; const C = TG.fixTogether(g).calls.slice(-1)[0];
    if (C.k === 'caravan'){ if (!C.sledge) bad('A caravan out of Ambermouth is not a sledge train.'); else seen.sledge = true; continue; }
    if (C.k !== 'firebreak') continue; seen.firebreak = true;
    const why = TG.answerCall(g, C.n, true); if (why) { bad(`The firebreak call could not be answered: ${why}`); continue; }
    if (!TG.fixTogether(g).fire || (g.realm.next || {}).place !== 'greyhedge') bad('Answering the firebreak call does not send the Company to Greyhedge.');
    const F = TG.fireFor(g, 'greyhedge'); if (!F || F.heroes.length < 1) bad('No ally stands on the firebreak on the road in.');
    const c0 = NP.blightCuts(g); fin(g, true); if (NP.blightCuts(g) < c0 + 2) bad('A held firebreak does not push the Blight back.'); if (TG.fixTogether(g).fire) bad('The firebreak call is not cleared once fought.'); }
  if (!seen.firebreak) bad('No call to Greyhedge\'s firebreak in forty tries with the north open.'); if (!seen.sledge) bad('No sledge train in forty tries out of a northern town.');
  for (const id of ['jointsledge', 'jointfirebreak']){ if (!EV.eventById(id)) bad(`No road event ${id}.`); if (!SC.SCENES[id] || !(SC.SCENES[id].foes({grade: 4}).length)) bad(`No scene or foes for ${id}.`); }
  CH.syncDyn(G.newGuild());      /* (the realm's places back to a new guild's) */
  return out; }
export async function ntog(){ return ntogFaults(); }
export async function canaryNtog(){ return (await ntogFaults((g) => { g.realm.together.fire = null; })).length > 0; }
export async function nriv(){ return nrivFaults(); }
export async function canaryNriv(){ return (await nrivFaults(() => null)).length > 0; }
export const MYTHIC = ['starwell', 'deepship', 'heartwood', 'crownlight'];
/* each power once, four pieces and five: true if both do what the card says */
export async function playsMythic(D, X, id){ const {fight} = await imp('tools/police/northsets21.mjs'), S = D.SETS[id], P = D.SET_POWERS[S.power], kind = P[3];
  const one = big => { const T = fight(), {run, h, b, fs, ev, A} = T, v = D.setPowerV(id, big ? 5 : 4); h.pwK = {[kind]: v}; h.pw = {[S.power]: v}; const fired = k => ev.some(e => e.k === k);
    switch (kind){
      case 'burnBright': { h.hp = 10; const d1 = X.armTake(run, fs[1], h, 'melee', 50, A), d2 = X.armTake(run, fs[1], h, 'melee', 50, A); b.hp = 100; const d3 = X.armTake(run, fs[1], b, 'melee', 40, A);
        return d1 < 10 && d2 === 0 && fired('burnBright') && (big ? d3 < 40 : d3 === 40); }
      case 'pullDeep': { h.x = 1; A.shove = (w, f, d) => { f.pulled = d; }; X.armKill(run, h, A); return fired('pullDeep') && fs[0].pulled == null && fs[1].reelT > run.t && (big ? fs[3].reelT > run.t && fs[1].chillT > run.t : !(fs[3].reelT > run.t)); }
      case 'rooted': { const c = {id: 4, team: 0, alive: true, x: 1, y: 1, hp: 30, maxHp: 100}; run.heroes.push(c); b.hp = 60; X.armCast(run, h, h.skills[0], [[b, 40], [c, 30]], A);
        return X.armTake(run, fs[1], b, 'melee', 500, A) < 60 && (big ? X.armTake(run, fs[1], c, 'melee', 500, A) < 30 : X.armTake(run, fs[1], c, 'melee', 500, A) === 500); }
      case 'lightsDown': { for (let i = 0; i < 4; i++) X.armDeal(run, h, fs[1], 'fire', 100, false, A); const other = ev.some(e => e.k === 'hurt' && e.f !== fs[1].id);
        return fired('lightsDown') && ev.filter(e => e.k === 'hurt' && e.f === fs[1].id).length === 1 && (big ? other && h.skills[0].cdT < 9 : !other); } }
    return false; };
  return one(false) && one(true); }
export const G23 = ['mosslight', 'longwatch', 'runecarve', 'unlitiron', 'greymother', 'starwatch', 'finwife'];
export async function plays23(D, X, id){ const {fight} = await imp('tools/police/northsets21.mjs'), S = D.SETS[id], P = D.SET_POWERS[S.power], kind = P[3];
  const one = big => { const {run, h, b, fs, ev, A} = fight(), v = D.setPowerV(id, big ? 5 : 4); h.pwK = {[kind]: v}; h.pw = {[S.power]: v}; const fired = k => ev.some(e => e.k === k), deal = (who, f, k) => X.armDeal(run, who, f, k, 100, false, A).dmg;
    const o = {id: 3, team: 0, alive: true, x: 0, y: 1, hp: 100, maxHp: 100, pwK: {}}; run.heroes.push(o);
    switch (kind){
      case 'bloom': return deal(h, fs[1], 'fire') && fired('bloom') && deal(h, fs[2], 'fire') > 100 && deal(h, fs[2], 'melee') === 100;
      case 'keepFire': { b.chillT = 9; const d = X.armTake(run, fs[1], b, 'melee', 100, A), hp = b.hp; run.t = 2; X.armStep(run, A); return d < 100 && b.chillT === 0 && b.hp > hp; }
      case 'cutDeep': return deal(h, fs[1], 'fire') && fired('cutDeep') && deal(o, fs[1], 'melee') > 100 && deal(o, fs[2], 'melee') === 100;
      case 'holdDark': { const d = X.armTake(run, fs[1], h, 'melee', 90, A), d2 = X.armTake(run, fs[1], b, 'melee', 90, A); return d < 50 && (big ? d2 < 90 : d2 === 90); }
      case 'moonFrenzy': { X.armKill(run, h, A); X.armKill(run, h, A); const one = deal(h, fs[1], 'melee'); run.slain = (run.slain || 0) + 1; X.armStep(run, A); const two = deal(h, fs[1], 'melee'); return one > 100 && (big ? two > one : two === one); }
      case 'readFall': { run.tac = {mark: fs[1].id}; return deal(h, fs[1], 'melee') > 100 && deal(h, fs[2], 'melee') === 100 && (big ? deal(o, fs[1], 'melee') > 100 : deal(o, fs[1], 'melee') === 100); }
      case 'highWater': { run.fightT0 = 0; run.t = 5; b.hp = 60; X.armCast(run, h, h.skills[0], [[b, 40]], A); const early = b.hp; run.t = 35; b.hp = 60; X.armCast(run, h, h.skills[0], [[b, 40]], A);
        return early === 60 && b.hp > 60 && (big ? (o.ward || b.ward || h.ward || 0) > 0 : !(b.ward || o.ward || h.ward)); } }
    return false; };
  return one(false) && (!S.steps || one(true)); }
export async function g23Faults(D, X){ const out = [], bad = (what, where) => out.push(F('error', 'the north\'s sets II', what, where || 'src/sim/setdata.js')), R = await imp('src/sim/realm.js'), C = await imp('src/sim/curios.js'), M = (await imp('src/gfx/atlas-meta.js')).META, T = await imp('src/sim/types.js');
  for (const id of G23){ const S = D.SETS[id]; if (!S){ bad(`${id} is not a set.`); continue; }
    if (!(await plays23(D, X, id))) bad(`${S.name}'s ${D.SET_POWERS[S.power][0]} does not do what its card says in the fight.`, 'src/sim/armouryfx.js');
    const site = R.SITES.find(s => s.id === S.quest); if (!site || !site.north || site.grade < 7) bad(`${S.name}'s quest is not one of the north's Grade VII and harder dungeons.`);
    else if (C.siteRegion(site) !== S.region) bad(`${S.name}'s quest ${site.name} is not in its region.`);
    S.pieces.forEach((p, i) => { for (const n of [`ic_st_${id}_${i}`, `lf_st_${id}_${i}`]) if (!M[n]) bad(`${p[1]} has no ${n}.`, 'tools/art/northsets23.py');
      if (p[0] === 'helm') for (const c of T.TYPES[S.type].home) for (const n of [`st_${id}_hh_${c}_leg`, `st_${id}_hh_${c}_anc_bk`]) if (!M[n]) bad(`${p[1]} has no ${n}.`, 'tools/art/northsets23.py'); }); }
  return out; }
export async function canaryG23(){ const D = await imp('src/sim/setdata.js'), X = await imp('src/sim/armouryfx.js'), P = D.SET_POWERS.set_greymother, was = P[3];
  P[3] = 'nothing_at_all'; try { return !(await plays23(D, X, 'greymother')); } finally { P[3] = was; } }
export async function g23(){ return g23Faults(await imp('src/sim/setdata.js'), await imp('src/sim/armouryfx.js')); }
export async function mythicFaults(D, X){ const out = [], bad = (what, where) => out.push(F('error', 'the mythic sets', what, where || 'src/sim/setdata.js')), R = await imp('src/sim/realm.js'), C = await imp('src/sim/curios.js'), M = (await imp('src/gfx/atlas-meta.js')).META, T = await imp('src/sim/types.js');
  for (const id of MYTHIC){ const S = D.SETS[id]; if (!S){ bad(`${id} is not a set.`); continue; }
    if (S.rar !== 'anc' || S.pieces.length !== 5 || !S.steps) bad(`${S.name} is not an ancestral set of five with its steps.`);
    if (!(await playsMythic(D, X, id))) bad(`${S.name}'s ${D.SET_POWERS[S.power][0]} does not do what its card says in the fight.`, 'src/sim/armouryfx.js');
    const site = R.SITES.find(s => s.id === S.quest); if (!site || !site.north || site.grade < 9) bad(`${S.name}'s quest is not one of the north's mythic dungeons.`);
    else if (C.siteRegion(site) !== S.region) bad(`${S.name}'s quest ${site.name} is not in its region.`);
    S.pieces.forEach((p, i) => { for (const n of [`ic_st_${id}_${i}`, `lf_st_${id}_${i}`]) if (!M[n]) bad(`${p[1]} has no ${n}.`, 'tools/art/mythic25.py');
      if (p[0] === 'helm') for (const c of T.TYPES[S.type].home) for (const n of [`st_${id}_hh_${c}_leg`, `st_${id}_hh_${c}_leg_bk`]) if (!M[n]) bad(`${p[1]} has no ${n}.`, 'tools/art/mythic25.py'); }); }
  return out; }
export async function mythic(){ return mythicFaults(await imp('src/sim/setdata.js'), await imp('src/sim/armouryfx.js')); }
export async function canaryMythic(){ const D = await imp('src/sim/setdata.js'), X = await imp('src/sim/armouryfx.js'), P = D.SET_POWERS.set_heartwood, was = P[3];
  P[3] = 'nothing_at_all'; try { return !(await playsMythic(D, X, 'heartwood')); } finally { P[3] = was; } }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), n7(), canary(), canaryStar(), elders(), canaryElder(), story(), canaryStory(), mythic(), canaryMythic(), g23(), nriv(), canaryNriv(), keeps(), canaryKeep(), ntog(), canaryNtog()]).then(([a, b, c, c2, e, c3, s8, c4, m, c5, g, nr, c6, kp, c7, nt, c8]) => { a = a.concat(b, e, s8, m, g, nr, kp, nt); c = c && c2 && c3 && c4 && c5 && c6 && c7 && c8; for (const x of a) console.log(x.sev, x.text); console.log(a.length, 'faults; canary caught:', c); });
/* the north's great halls laid in whole pieces (R8, the user, 1 Dec: "the same issue of using single cell assets for a
   space that requires much bigger"): a rival's great hall built in its country and dressed as a raid draws it
   (view/feasthall.js on its tables): of its tables, its goods and its stock, at least PIECES.whole of the cells they
   cover stand under a piece of more than one cell. splitGoods: the canary's, the trading floor's lots broken into
   one-cell crates and sacks */
export const PIECES = {whole: .7, least: 24, single: /^(f_table|icrate|f_sacks|f_barrels|tradebales|f_desk|f_kegs)$/};
export function wholeShare(props, r3, G, foot){ const inG = (x, y) => x >= G.x && x < G.x + G.w && y >= G.y && y < G.y + G.h; let one = 0, many = 0;
  for (const p of props){ const x = Math.floor(p.x), y = Math.floor(p.y); if (!inG(x, y) || p.r3) continue; const [w, h] = foot(p.type); if (w*h > 1) many += w*h; else if (PIECES.single.test(p.type)) one++; }
  for (const o of r3) if (inG(o.x, o.y) && o.w*o.h > 1) many += o.w*o.h;
  return many + one ? many/(many + one) : 0; }      /* (an empty hall reads 0: a bare floor fails too) */
export async function piecesFaults(splitGoods){ const out = [], bad = what => out.push(F('error', 'the north\'s halls', what, 'src/sim/hallgrid.js'));
  const G = await imp('src/sim/guild.js'), RH = await imp('src/sim/rivalhall.js'), HG = await imp('src/sim/hallgrid.js'), FH = await imp('src/view/feasthall.js'), C = await imp('src/world/catalogue.js');
  const g = G.newGuild(); g.realm.rank = 'B';
  const cases = []; for (const country of Object.keys(RH.COUNTRY)) for (const ways of Object.keys(RH.WAYS)) for (const t of (RH.COUNTRY[country].tables ? [RH.COUNTRY[country].tables] : RH.WAYS[ways].tables)) cases.push([country, ways, t]);      /* (every rival hall: each country, each way and each way of sitting at table) */
  cases.push(['heart', 'raider', 'rows', 1], ['fen', 'trader', 'round', 1]);      /* (a small rival's hall too: its tiers at I, rank D) */
  for (const [country, ways, tables, lowT] of cases){ const look = RH.hallLook({id: 71, name: country, ways, country, home: country}, 5); look.country = country; Object.assign(look, {tables, sq: RH.COUNTRY[country].sq || null});
    const rooms = {}; for (const id of ['barracks', 'tavern', 'infirmary', 'yard', 'archive', 'forge', 'armoury', 'chapel', 'vault', 'trophy', 'maproom']) rooms[id] = lowT || (id === 'maproom' ? 2 : 3);
    const L = HG.buildHall({rooms, realm: {rank: lowT ? 'D' : 'B', tre: {}, war: {fort: 0}}, clock: 0}, {raid: true, look}), d = L.d, G0 = (d.rooms || []).find(q => q.id === 'great'); if (!G0){ bad(`The ${country}'s hall has no great hall to read.`); continue; }
    if (splitGoods) for (const p of (d.objs || [])) if (/^(balelot|cratepallet|orebin|tallyboard|weighbeam)$/.test(p.type)) p.type = 'icrate';
    const r3 = splitGoods ? [] : FH.feastHall({d, rooms: {great: Object.assign({}, G0, {state: 'built'})}, keep: new Set()}, {c: 3});      /* (the canary's: no long boards either) */
    const share = wholeShare(d.props.concat((d.objs || []).map(o => ({type: o.type, x: o.x, y: o.y}))), r3, G0, t => C.footOf(t, 0) || [1, 1]);
    if (globalThis.__PIECES_LOG) console.log(country, ways, tables, splitGoods ? 'split' : 'as built', share.toFixed(2));
    const filled = d.props.concat(d.objs || []).filter(p => { const x = Math.floor(p.x), y = Math.floor(p.y); return x >= G0.x && x < G0.x + G0.w && y >= G0.y && y < G0.y + G0.h; }).length + r3.length;
    if (!splitGoods && filled < PIECES.least) bad(`A ${ways} guild's great hall in ${RH.COUNTRY[country].name} (its tables ${tables}) stands nearly bare: ${filled} pieces in it.`);
    if (share < PIECES.whole) bad(`A ${ways} guild's great hall in ${RH.COUNTRY[country].name} (its tables ${tables}) is laid mostly of one-cell tables or goods: ${Math.round(share*100)}% of what stands there is a whole piece (at least ${PIECES.whole*100}%).`); }
  return out; }
export async function pieces(){ return piecesFaults(); }
export async function canaryPieces(){ return (await piecesFaults(true)).length > 0; }
