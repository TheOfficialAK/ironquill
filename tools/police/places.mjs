// Checks for iq-m5-042, iq-m5-043 and iq-m5-047: more to do in every place (docs/m5-places-spec.md, the first batch and
// the second, whose checks are at the end of this file: batch2, batch2World, batch2Sim).
//   scenes (iq-m5-043) the three scenes to watch and the local legends: every branch the code can pick has its beats,
//          every foe they send exists and fights, every great beast and trophy has its look, every legend its place,
//          endings and tip, the keepsakes their curios, no legend counted; the maps (gallery, hunt, lists) built with
//          every spot their beats walk to, reachable from the way in; played for weeks: the seam breaks through, the
//          hunt rides out when its feast is on, a bout once a stay, the legends heard and looked into, nobody left behind
//          by a Company that sets out, wounds only of hours
//   data   every curio has its tip, a known icon shape and a place it can be found by an activity that exists; every
//          set its tip; every signature its tip, its building (a closed building's look and sign in view/buildart.js, a
//          catalogue entry, its own tip) and its activity; every feast its tip and a set piece staged in the town; the
//          five steps of standing their tips and the place's best reward; the lantern festival only where a river runs;
//          the street events that should keep to their country do (no urchins in a village, no fried eel in the north)
//   world  each signature's building stands in its town, with a door onto ground people reach, and the weirs stand
//          in water beside the eel weirs
//   sim    place first: each lasting place's stay spends 20 to 30% of its hours on its own things (the life engine's
//          tilt, as tools/lifetest.mjs measures it)
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], CU = await imp('src/sim/curios.js'), PL = await imp('src/sim/places.js'), TI = await imp('src/view/tips.js'), CA = await imp('src/view/curioart.js'), LI = await imp('src/sim/life.js');
  const W = await imp('src/sim/world.js'), EV = await imp('src/sim/events.js'), HP = await imp('src/sim/happen.js'), CT = await imp('src/world/catalogue.js'), BA = await imp('src/view/buildart.js'), TS = await imp('src/view/townstage.js');
  const acts = new Set(LI.ACTIVITIES.map(a => a.id)), at = 'src/sim/curios.js'; const SIGHT_KEEPS = new Set((await imp('src/sim/sights.js')).SIGHTS.map(q => q.keep).filter(Boolean));
  const n = Object.values(CU.CURIOS).filter(c => !CU.SETS[c.set].open && !CU.SETS[c.set].beasts && !CU.SETS[c.set].rifts).length;      /* (the beasts' set is taken on battlefields, never in a place: CG1, held by tools/police/coll310.mjs) */ if (n < 55 || n > 70) out.push(F('warn', 'curios', `${n} curios: the spec asks for about 60.`, at));
  for (const c of Object.values(CU.CURIOS)){
    if (!TI.tipOf('curio:' + c.id)) out.push(F('error', 'curios', `The curio ${c.name} has no tip.`, 'src/view/placetips.js'));
    if (!CA.CURIO_SHAPES.includes(c.shape)) out.push(F('error', 'curios', `The curio ${c.name} has no icon (shape "${c.shape}").`, 'src/view/curioart.js'));
    if (!CU.SETS[c.set]) out.push(F('error', 'curios', `The curio ${c.name} belongs to no set.`, at));
    if (CU.SETS[c.set] && (CU.SETS[c.set].beasts || CU.SETS[c.set].rifts)) continue;      /* (the Rifts' set too, CG2) */      // (found on a beast's battlefield, never by a place's activity: tools/police/coll310.mjs)
    for (const a of c.src) if (!acts.has(a) && !(a === 'sight' && SIGHT_KEEPS.has(c.id))) out.push(F('error', 'curios', `The curio ${c.name} is found by "${a}", which is not an activity.`, at));
    const where = c.where.replace(/^village:/, ''); if (!['fair', '*'].includes(where) && !(W.placeById(where) || W.HIDDEN_PLACES.some(q => q.id === where))) out.push(F('error', 'curios', `The curio ${c.name} is found in "${where}", which is not a place.`, at));
    if (!['fair', '*'].includes(where) && !CU.SETS[c.set].open){ const P = W.placeById(where), own = PL.ownOf(P); if (P && !c.src.some(a => own.includes(a))) out.push(F('warn', 'curios', `The curio ${c.name} is found only by things that are not ${P.name}'s own.`, at)); }
    for (const s of [c.name, c.what]) if (/\.\.\.|…/.test(s)) out.push(F('error', 'text', `"${s}" is cut short with dots.`, at)); }
  for (const k of Object.keys(CU.SETS)) if (!TI.tipOf('curioset:' + k)) out.push(F('error', 'curios', `The set ${k} has no tip.`, 'src/view/placetips.js'));
  for (const k of ['cabinet', 'curios', 'pstanding', 'feasts', 'feasts:on', 'feasts:off', 'fortune']) if (!TI.tipOf(k)) out.push(F('error', 'tooltips', `No tip for "${k}".`, 'src/view/placetips.js'));
  PL.STEPS.forEach((s, i) => { if (!TI.tipOf('pstanding:' + i)) out.push(F('error', 'standing', `The step ${s} has no tip.`, 'src/view/placetips.js')); });
  for (const P of W.PLACES) if (!P.dyn && !TI.tipOf('ptop:' + P.id)) out.push(F('error', 'standing', `${P.name} has no tip for its best reward.`, 'src/view/placetips.js'));
  // the signatures and their buildings
  for (const [id, S] of Object.entries(PL.SIGS)){
    if (!TI.tipOf('sig:' + id)) out.push(F('error', 'signatures', `The signature ${S.name} has no tip.`, 'src/view/placetips.js'));
    const B = PL.BUILDINGS[S.bld]; if (!B) { out.push(F('error', 'signatures', `The signature ${S.name} has no building.`, 'src/sim/places.js')); continue; }
    if (!TI.tipOf('svc:' + S.bld)) out.push(F('error', 'signatures', `The building ${B.name} has no tip.`, 'src/view/placetips.js'));
    // (open ground, the King's tiltyard since round 6, has no walls or roof to draw: its lists are laid out in the town)
    if (!B.open && !BA.USES.includes(S.bld)) out.push(F('error', 'signatures', `The building ${B.name} has no look of its own (view/buildart.js USE).`, 'src/view/buildart.js'));
    if (!B.open && !CT.entry('bld_' + S.bld)) out.push(F('error', 'signatures', `The building ${B.name} is not in the World Builder's catalogue.`, 'src/world/catalogue.js'));
    if (!LI.ACTIVITIES.some(a => a.at === S.bld)) out.push(F('error', 'signatures', `Nothing is ever done in ${B.name}.`, 'src/sim/life.js')); }
  for (const [k, Fe] of Object.entries(PL.FEASTS)){ if (!TI.tipOf('feast:' + k)) out.push(F('error', 'feasts', `The feast ${Fe.name} has no tip.`, 'src/view/placetips.js'));
    if (!LI.ACTIVITIES.some(a => a.feast === k)) out.push(F('error', 'feasts', `Nobody can take part in ${Fe.name}.`, 'src/sim/life.js')); }
  // every signature set piece is staged in the town
  for (const key of Object.keys(HP.PIECES).filter(k => k.startsWith('sig:'))){ const ev = key.slice(4); for (const k of HP.piecesFor(key)) if (!(TS.SCRIPTED[k] || []).includes(ev)) out.push(F('error', 'happen', `The signature "${ev}" is played as a ${k}, which has no staging for it.`, 'src/view/townstage.js')); }
  // every set piece is noted when its thing happens (iq-m5-189): a feast's by the events director under its own key, any
  // other activity's by the life engine (SIG_PIECE) the first time the Company goes to it that day; else it is never played
  for (const a of LI.ACTIVITIES){ if (a.feast){ if (!HP.PIECES['sig:' + a.feast]) out.push(F('error', 'happen', `The feast "${a.feast}" has no set piece in the town.`, 'src/sim/happen.js')); continue; }
    if (HP.PIECES['sig:' + a.id] && LI.SIG_PIECE && !LI.SIG_PIECE[a.id] && !PL.FEASTS[a.id]) out.push(F('error', 'happen', `The set piece "${a.id}" is never noted: the life engine has no line for it (SIG_PIECE).`, 'src/sim/life.js')); }
  // the lantern festival floats lanterns down a river: only where one runs (the spec's slip)
  const lan = EV.EVENTS.find(e => e.id === 'lanterns'); for (const P of W.PLACES) if (lan && lan.need({P, g: {realm: {rivals: {list: []}, cult: {threat: 0}}}}) && !PL.onRiver(P)) out.push(F('error', 'events', `The lantern festival can come to ${P.name}, which has no river to float them on.`, 'src/sim/events.js'));
  // street events in their country
  const kindsOf = id => (EV.EVENTS.find(e => e.at === 'street' && e.id === id) || {}).kinds;
  for (const id of ['purse', 'urchin', 'thief']){ const k = kindsOf(id); if (!k || k.includes('village') || k.includes('stilt')) out.push(F('error', 'events', `The street event "${id}" can happen in a village or a stilt town.`, 'src/sim/events.js')); }
  { const eel = EV.EVENTS.find(e => e.at === 'street' && e.id === 'eel'), hold = W.placeById('hrimgard'); if (eel && (!eel.need || eel.need({P: hold, g: {}}))) out.push(F('error', 'events', 'Fried eel can be sold in Hrimgard.', 'src/sim/events.js')); }
  return out;
}

export async function world(){
  const out = [], PL = await imp('src/sim/places.js'), W = await imp('src/sim/world.js'), CM = await imp('src/view/citymap.js'), { T } = await imp('src/sim/dungeon.js'), at = 'src/view/citymap.js';
  for (const P of W.PLACES.filter(p => !p.dyn)){ const want = PL.sigBuildings(P); if (!want.length) continue; const L = CM.buildCity(P.id), d = L.d;
    for (const s of want){ const b = L.bld.find(q => q.svc === s); if (!b){ out.push(F('error', 'signatures', `${P.name} has no ${PL.BUILDINGS[s].name}: its signature has nowhere to happen.`, at)); continue; }
      if (!(b.doors || []).length) out.push(F('error', 'signatures', `${P.name}'s ${PL.BUILDINGS[s].name} has no door.`, at));
      // reachable: a free cell inside it joins the town's square by open ground
      const seen = new Uint8Array(d.W*d.H), sq = [Math.floor(L.square[0]), Math.floor(L.square[1])], pass = i => d.tiles[i] === T.FLOOR && !d.block[i]; let st = -1;
      for (let r = 0; r < 24 && st < 0; r++) for (let dy = -r; dy <= r && st < 0; dy++) for (let dx = -r; dx <= r; dx++){ const i = (sq[1] + dy)*d.W + sq[0] + dx; if (i >= 0 && i < d.W*d.H && pass(i) && (!L.wide || L.wide[i])){ st = i; break; } }      // (from the street nearest the square: a village with no square has only its middle, which may fall inside a house, iq-m5-086)
      const q = st >= 0 ? [st] : []; if (st >= 0) seen[st] = 1; while (q.length){ const i = q.pop(), x = i % d.W; for (const j of [i + 1, i - 1, i + d.W, i - d.W]){ if (j < 0 || j >= d.W*d.H || seen[j] || Math.abs(j % d.W - x) > 1 || !pass(j)) continue; seen[j] = 1; q.push(j); } }
      let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (seen[y*d.W + x]) ok = true;
      if (!ok) out.push(F('error', 'signatures', `${P.name}'s ${PL.BUILDINGS[s].name} cannot be walked into from the square.`, at));
      if (s === 'weirs'){ const n = L.objs.filter(o => o.type === 'weir').length; if (!n) out.push(F('warn', 'signatures', `${P.name}'s eel weirs have no weirs in the water.`, at)); } } }
  return out;
}

/* place first: the share of a stay on the place's own things, for each lasting place (target 20 to 30%) */
export async function sim({stays = 10} = {}){
  const out = [], G = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), RN = await imp('src/sim/rng.js'), PL = await imp('src/sim/places.js');
  for (const P of W.PLACES.filter(p => !p.dyn)){
    const g = G.newGuild(); g.realm.seed = 99; g.realm.rank = 'D'; g.rooms = {maproom: 3, tavern: 1}; R.chart(g); const r = RN.rng(99);
    for (const h of Object.values(g.heroes)){ h.lv = 30; h.xp = 0; h.gear = {}; for (const s of IT.SLOTS) if (s !== 'ring2') h.gear[s] = IT.makeItem(r, 30, 0, 'rar', {slot: s}); }
    g.gold = 1600; g.clock = 9*R.HOUR; g.realm.lastHour = 9; const own = PL.ownOf(P); let tot = 0, mine = 0;
    for (let i = 0; i < stays; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + W.stayHours(P.id); g.realm.trip = {phase: 'home', place: P.id, party, readyAt: g.clock + hours*R.HOUR};
      for (let k = 0; k < Math.ceil(hours); k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); for (const a of Object.values(g.life.acts)){ tot++; if (own.includes(a.id)) mine++; } }
      g.realm.trip = {phase: 'out', kind: 'move', party}; LI.lifeHour(g); for (let k = 0; k < (2 + i % 3)*24; k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); } }
    const sh = mine/Math.max(1, tot); if (sh < .17 || sh > .33) out.push(F('warn', 'place first', `${P.name}: ${Math.round(sh*100)}% of a stay on its own things (the target is 20 to 30%).`, 'src/sim/places.js PLACE_TUNE', 'Tune its home weight or reserved block; measure with node tools/lifetest.mjs.'));
    else out.push(F('info', 'place first', `${P.name}: ${Math.round(sh*100)}% of a stay on its own things.`, 'tools/lifetest.mjs')); }
  return out;
}

/* ------------------------------------------------------------------ the places' own scenes and the local legends (iq-m5-043) */
export async function scenes(){
  const out = [], SC = await imp('src/sim/scene.js'), PS = await imp('src/sim/placescenes.js'), LG = await imp('src/sim/legends.js'), RN = await imp('src/sim/run.js'), CU = await imp('src/sim/curios.js');
  const TI = await imp('src/view/tips.js'), W = await imp('src/sim/world.js'), TA = await imp('src/view/trophyart.js'), SK = await imp('src/sim/skills.js'), LI = await imp('src/sim/life.js'), PL = await imp('src/sim/places.js');
  const at = 'src/sim/scene.js', party = [['Brann', 'knight'], ['Brynja', 'cleric'], ['Wren', 'ranger'], ['Odrin', 'mage']].map(([name, cls]) => ({name, cls, lv: 20, traits: []}));
  const play = (id, branch, foes, map, land) => { const S = SC.SCENES[id]; const run = RN.resolveScene({seed: 31 + id.length, id, map: map || S.map, land: land || S.land, level: 20, party, branch, grade: 3, foes, npcs: S.npcs ? S.npcs({branch}) : [], vars: Object.assign({hero: 'Brann', dest: 'Cinderhold'}, S.vars || {})}); return run; };
  // every branch the sim can pick has its beats
  for (const b of ['shift', 'prop', ...PS.PS_TUNE.seam.kinds.map(k => k[0])]) if (!SC.SCENES.seam.beats[b]) out.push(F('error', 'scenes', `The deep seam can come to "${b}", which its scene has no beats for.`, at));
  for (const b of ['find', 'relic', 'way', 'beast', 'hoax', 'stranger']) if (!SC.SCENES.legend.beats[b]) out.push(F('error', 'scenes', `A legend can turn out "${b}", which its scene has no beats for.`, at));
  for (const id of SC.PLACE_SCENES) if (!SC.SCENES[id] || !SC.SCENES[id].place) out.push(F('error', 'scenes', `The place's own scene "${id}" is missing or not marked as a place's.`, at));
  // every foe they send exists and fights to an end; a beast at bay is a beast of the builder at its own size
  for (const kind of [...PS.SEAM_FOES, ...PS.PS_TUNE.hunt.beasts, ...Object.values(LG.REGION_BEAST), 'champion']){ const id = PS.PS_TUNE.hunt.beasts.includes(kind) ? 'longhunt' : kind === 'champion' ? 'lists' : LG.REGION_BEAST && Object.values(LG.REGION_BEAST).includes(kind) ? 'legend' : 'seam';
    const branch = id === 'seam' ? 'breach' : id === 'legend' ? 'beast' : null, run = play(id, branch, [{kind, n: id === 'seam' ? 3 : 1, at: id === 'seam' ? null : 'set', name: kind === 'champion' ? 'Ser Aldric of the Palace' : null}]);
    if (!run.result.fought) out.push(F('error', 'scenes', `The foe "${kind}" (${id}) never appears: sim/run.js SCENE_FOE does not know it.`, 'src/sim/run.js'));
    else if (run.result.time >= (SC.SCENES[id].cap || 170)) out.push(F('warn', 'scenes', `The ${id} scene against "${kind}" ran to its time limit.`, 'src/sim/run.js'));
    if (run.heroes.some(h => h.dead)) out.push(F('error', 'scenes', `A hero died in the ${id} scene (nobody dies in a place's scene).`, at)); }
  for (const b of PS.PS_TUNE.hunt.beasts){ if (!PS.BEAST_NAME[b]) out.push(F('error', 'scenes', `The great beast "${b}" has no name.`, 'src/sim/placescenes.js')); if (!TA.TROPHY_LOOKS.includes(PS.BEAST_LOOK[b])) out.push(F('error', 'trophies', `The great beast "${b}" has no trophy look.`, 'src/view/trophyart.js')); }
  if (!TA.TROPHY_LOOKS.includes('laurel')) out.push(F('error', 'trophies', 'The Champion\'s Laurel has no look.', 'src/view/trophyart.js'));
  // the deed: crowned Champion counts as the named-monster deed
  { const h = {cls: 'knight', lv: 60, rare: {deeds: {champion: 3}}}; if (!SK.rareMet(h, 'k_crown', null) && !Object.keys(SK.RARE.knight).some(id => SK.rareMet(h, id, null))) out.push(F('error', 'skills', 'Crowned Champion of the King\'s Lists opens no legendary skill (the spec: it counts as a deed).', 'src/sim/skills.js')); }
  // the legends: a place, three endings, a tip for each state, a keepsake for each curio; one or two in every lasting place
  for (const q of Object.values(LG.LEGENDS)){ const w = `src/sim/legends.js (${q.id})`;
    if (!(W.placeById(q.place) || W.HIDDEN_PLACES.some(p => p.id === q.place))) out.push(F('error', 'legends', `The legend ${q.name} belongs to "${q.place}", which is not a place.`, w));
    if (!['curio', 'relic', 'way', 'beast'].includes(q.kind)) out.push(F('error', 'legends', `The legend ${q.name} gives "${q.kind}" when true, which nothing knows how to give.`, w));
    if (q.kind === 'curio' && !CU.CURIOS[LG.keepsakeOf(q)]) out.push(F('error', 'legends', `The legend ${q.name} gives a keepsake that is not a curio.`, w));
    if (q.how === 'road' && !q.map) out.push(F('error', 'legends', `The legend ${q.name} is looked into out in the country but has no map.`, w));
    if (!['night', 'search', 'road'].includes(q.how)) out.push(F('error', 'legends', `The legend ${q.name} is looked into by "${q.how}".`, w));
    for (const k of ['true', 'hoax', 'stranger']){ const t = q.text[k]; if (!t) out.push(F('error', 'legends', `The legend ${q.name} has no ending for "${k}".`, w)); else { if (/\.\.\.|…/.test(t)) out.push(F('error', 'text', `"${t.slice(0, 40)}" is cut short with dots.`, w)); for (const m of t.matchAll(/\{(\w+)\}/g)) if (!['hero', 'site'].includes(m[1])) out.push(F('error', 'legends', `The legend ${q.name} uses {${m[1]}}, which nothing fills.`, w)); } } }
  for (const P of W.PLACES.filter(p => !p.dyn)){ const n = LG.legendsOf(P, 1).length; if (n < 1 || n > 2) out.push(F('warn', 'legends', `${P.name} has ${n} legends (the spec: one or two per place).`, 'src/sim/legends.js')); }
  { const P = {id: 'dyn_test', name: 'Hob\'s Fair', kind: 'fair', region: 'heartland', dyn: 'fair', services: []}; const L = LG.legendsOf(P, 7); if (L.length !== 1 || /\{place\}/.test(JSON.stringify(L))) out.push(F('error', 'legends', 'A new place does not get a legend of its own, or its name is left as {place}.', 'src/sim/legends.js')); }
  for (const k of ['heard', 'looking', 'true', 'hoax', 'stranger', 'gone']) if (!TI.tipOf('legend:' + k)) out.push(F('error', 'tooltips', `No tip for a legend that is ${k}.`, 'src/view/placetips.js'));
  for (const k of ['legends', 'seamMeter', 'kingsLists', 'longHunt', 'hiddenWay', 'champLaurel', 'curioset:legends']) if (!TI.tipOf(k)) out.push(F('error', 'tooltips', `No tip for "${k}".`, 'src/view/placetips.js'));
  // the journal never counts: a legend's line has no number in it but a day
  { const g = {realm: {seed: 3}, life: {legends: {}}}; for (const q of Object.values(LG.LEGENDS)) for (const st of ['heard', 'looking', 'true', 'hoax', 'stranger']){ const t = LG.legendLine(g, q, {state: st, where: q.place, got: 'A keepsake for the archive.'}); if (/\b\d+\b/.test(t) || /\bof \d|\bleft\b/.test(t)) out.push(F('error', 'journal', `A legend's line in the journal counts: "${t.slice(0, 60)}".`, 'src/sim/legends.js')); } }
  // the activities: each scene has one, and each sits in its building or out of town
  for (const [id, svc] of [['seam', 'pithead'], ['longhunt', 'lodge'], ['lists', 'tiltyard'], ['crowning', 'tiltyard'], ['legend', null]]){ const a = LI.ACTIVITIES.find(x => x.id === id); if (!a) out.push(F('error', 'signatures', `No activity "${id}".`, 'src/sim/life.js')); else if (a.at !== svc) out.push(F('error', 'signatures', `The activity "${id}" is set in "${a.at}", not ${svc || 'the streets'}.`, 'src/sim/life.js')); }
  for (const k of ['longhunt', 'crowning']) if (!PL.FEASTS[k]) out.push(F('error', 'feasts', `The feast "${k}" is missing: it would never come round.`, 'src/sim/places.js'));
  return out;
}
/* the scenes' maps: every spot their beats walk to is on open ground the Company can reach from where it comes in */
export async function sceneMaps(){
  const out = [], SC = await imp('src/sim/scene.js'), PA = await imp('src/sim/path.js'), { T } = await imp('src/sim/dungeon.js');
  for (const [map, land] of [['gallery', {terrain: 'ash', region: 'cinder'}], ['gallery', {terrain: 'ash', region: 'cinder', open: true}], ['hunt', {terrain: 'peaks', region: 'frostspine'}], ['lists', {terrain: 'farm', region: 'heartland'}], ['gullrock', {terrain: 'farm', region: 'heartland'}]]) for (const seed of [1, 7, 23]){
    const d = SC.buildArea(seed, map, land), st = d.spots.start, at = `src/sim/scene.js (${map}${land.open ? ', broken through' : ''})`;
    for (const [k, p] of Object.entries(d.spots)){ if (k === 'cover' || k === 'seats' || !Array.isArray(p) || Array.isArray(p[0])) continue; const i = Math.floor(p[1])*d.W + Math.floor(p[0]);
      if (k !== 'boat' && (i < 0 || i >= d.W*d.H || d.tiles[i] !== T.FLOOR)){ out.push(F('error', 'scenes', `The ${map} map's spot "${k}" is not on open ground.`, at)); continue; }
      const from = d.ferry && !['start', 'set'].includes(k) ? d.spots.land : st;      // (Gull Rock, iq-m5-189: the island's spots from where the smack lands them)
      if (k === 'boat'){ if (d.tiles[i] === T.FLOOR) out.push(F('error', 'scenes', `The ${map} map's boat is moored on dry ground.`, at)); continue; }
      if (!PA.findPath(d, from[0], from[1], p[0], p[1])) out.push(F('error', 'scenes', `The ${map} map's spot "${k}" cannot be reached from ${from === st ? 'the way in' : 'the landing'}.`, at)); }
    if (map === 'gallery' && !(d.olights || []).length) out.push(F('warn', 'scenes', 'The deep seam\'s gallery has no lamps: it would be pitch dark.', at)); }
  return out;
}
/* played for weeks: the seam breaks through, the hunt rides when its feast is on, one bout a stay, the legends heard and
   looked into, the Company never sets out with someone still down the seam or out on the hunt, wounds only of hours */
export async function simScenes({stays = 10} = {}){
  const out = [], G = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), RN = await imp('src/sim/rng.js'), PL = await imp('src/sim/places.js'), TR = await imp('src/sim/trip.js');
  for (const pid of ['cinderhold', 'hrimgard', 'highmoor', 'reedmarsh', 'coldwater', 'saltmere']){ const P = W.placeById(pid);
    const g = G.newGuild(); g.realm.seed = 41; g.realm.rank = 'D'; g.rooms = {maproom: 3, tavern: 1}; R.chart(g); const r = RN.rng(41);
    for (const h of Object.values(g.heroes)){ h.lv = 30; h.gear = {}; for (const s of IT.SLOTS) if (s !== 'ring2') h.gear[s] = IT.makeItem(r, 30, 0, 'rar', {slot: s}); }
    g.gold = 1600; g.clock = 9*R.HOUR; g.realm.lastHour = 9; let bouts = 0, stayN = 0, maxW = 0, left = 0;
    for (let i = 0; i < stays; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + W.stayHours(P.id) + (pid === 'hrimgard' ? 40 : 0); g.realm.trip = {phase: 'home', place: P.id, party, readyAt: g.clock + hours*R.HOUR}; stayN++; const b0 = ((g.realm.lists || {}).log || []).length;
      for (let k = 0; k < Math.ceil(hours) || (k < 60 && TR.sceneHold(g, g.realm.trip)); k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); for (const h of Object.values(g.heroes)) if (h.injuredUntil > g.clock) maxW = Math.max(maxW, (h.injuredUntil - g.clock)/R.HOUR); }      // the Company waits as sim/trip.js makes it
      const S = g.life.scene; if (S && S.o && S.names.some(n => g.life.acts[n] && g.life.acts[n].id === S.act && g.life.acts[n].until > g.realm.lastHour)) left++;
      bouts = Math.max(bouts, ((g.realm.lists || {}).log || []).length - b0);
      g.realm.trip = {phase: 'out', kind: 'move', party}; LI.lifeHour(g); for (let k = 0; k < (2 + i % 3)*24; k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); } }
    const L = g.life, heard = Object.values(L.legends || {}).filter(x => x.place === pid), done = heard.filter(x => !['heard', 'looking'].includes(x.state)).length;
    if (pid === 'cinderhold'){ const S = (g.realm.seam || {}).cinderhold; if (!S || !S.marks) out.push(F('warn', 'deep seam', `${stays} stays in Cinderhold and the deep seam never broke through.`, 'src/sim/placescenes.js PS_TUNE.seam')); else out.push(F('info', 'deep seam', `${stays} stays in Cinderhold: ${S.shifts} shifts, ${S.marks} breakthroughs (${S.finds.map(f => f.k).join(', ')}).`, 'src/sim/placescenes.js')); }
    if (pid === 'hrimgard'){ const Hn = g.realm.hunt || {}; if (!Hn.n) out.push(setupFail('long hunt', `${stays} long stays in Hrimgard and the Company never rode the Long Hunt.`, 'src/sim/places.js FEASTS.longhunt')); else out.push(F('info', 'long hunt', `Hrimgard: the Long Hunt ridden ${Hn.n} times, the beast brought down ${Hn.won}.`, 'src/sim/placescenes.js')); }
    if (pid === 'highmoor'){ if (bouts > 1) out.push(F('error', 'kings lists', `A stay in Highmoor saw ${bouts} bouts of the King's Lists (one a visit).`, 'src/sim/life.js listsOk')); const lg = (g.realm.lists || {}).log || []; if (!lg.length) out.push(F('warn', 'kings lists', `${stays} stays in Highmoor and no bout of the King's Lists.`, 'src/sim/life.js')); else out.push(F('info', 'kings lists', `Highmoor: ${lg.length} bouts in ${stays} stays, ${lg.filter(q => q.won).length} won.`, 'src/sim/placescenes.js')); }
    if (pid === 'saltmere'){ const Gr = g.realm.gull || {}; if (!Gr.n) out.push(setupFail('gull rock', `${stays} stays in Saltmere and the Company never sailed to Gull Rock.`, 'src/sim/gullrock.js gullCtx')); else if (Gr.n > stays) out.push(F('error', 'gull rock', `${Gr.n} sails to Gull Rock in ${stays} stays (once a stay).`, 'src/sim/gullrock.js')); else out.push(F('info', 'gull rock', `Saltmere: ${Gr.n} sails to Gull Rock in ${stays} stays (${Gr.rough || 0} rough, the sea cave fought ${Gr.cave || 0}, cleared ${Gr.won || 0}, ${Gr.leads || 0} relic leads).`, 'src/sim/gullrock.js')); }
    if (!heard.length) out.push(setupFail('legends', `${stays} stays in ${P.name} and the Company never heard its legend.`, 'src/sim/life.js beginStay'));
    else out.push(F('info', 'legends', `${P.name}: ${heard.length > 1 ? 'its legends' : 'its legend'} heard; ${done ? 'looked into' : 'not looked into yet'}.`, 'src/sim/legends.js'));
    if (left) out.push(F('error', 'continuity', `In ${P.name} the Company set out ${left} time${left > 1 ? 's' : ''} with someone still in a scene (down the seam, out on the hunt).`, 'src/sim/trip.js'));
    if (maxW > 8) out.push(F('warn', 'hard but fair', `In ${P.name} a hero came out of a place's scene with a wound of ${Math.round(maxW)} hours (a few hours at most).`, 'src/sim/placescenes.js woundOf')); }
  return out;
}

/* ------------------------------------------------------------------ the second batch (iq-m5-047) */
// Checks for more to do in every place, the second batch (docs/m5-places-spec.md; sim/pastimes.js, sim/epithets.js,
// sim/friends.js):
//   batch2       every feast has the events director's line and its activity; every thing of the batch is an activity
//                worked out by sim/pastimes.js (or a plain one with its own outcomes), in its own building; the prizes
//                have their tips, icons and something that gives them; every lasting village a saint and a saint's
//                badge; every lasting place a local name of its own, and none of the names by what was done names a
//                place; the tips of the batch's own words exist and say how
//   batch2World  the buildings dressed with what they need beside them: the hull by the shipwrights' hall and the boats
//                by the boathouse and the lifeboat house, near water; the clamps by the bothy; the barrows behind the
//                watch hut
//   batch2Sim    played for long stays in each place: each thing happens; one ship named at most; a local name once
//                per hero per place and never two alike in a town; a friend lives in their own town and is never the
//                guild's own named friend; wounds of hours only
export async function batch2(){
  const out = [], PL = await imp('src/sim/places.js'), PT = await imp('src/sim/pastimes.js'), LI = await imp('src/sim/life.js'), EV = await imp('src/sim/events.js'), CU = await imp('src/sim/curios.js'), CA = await imp('src/view/curioart.js');
  const TI = await imp('src/view/tips.js'), W = await imp('src/sim/world.js'), EP = await imp('src/sim/epithets.js'), FR = await imp('src/sim/friends.js'), at = 'src/sim/pastimes.js';
  const PU3 = await imp('src/sim/pursuits.js');
  for (const k of Object.keys(PL.FEASTS)) if (!EV.FEAST_LINE[k]) out.push(F('error', 'feasts', `The feast "${k}" has no line for the events director: it would fail the hour it starts.`, 'src/sim/events.js FEAST_LINE'));
  for (const id of PT.PASTIMES){ const a = LI.ACTIVITIES.find(x => x.id === id); if (!a){ out.push(F('error', 'batch two', `"${id}" is worked out by sim/pastimes.js but is not an activity.`, 'src/sim/life.js')); continue; }
    if (!a.out.some(o => o[1].pt)) out.push(F('error', 'batch two', `The activity "${id}" never asks sim/pastimes.js what it comes to.`, 'src/sim/life.js'));
    if (!a.at || !PL.BUILDINGS[a.at]) out.push(F('error', 'batch two', `The activity "${id}" is not set in a building of its own.`, 'src/sim/life.js')); }
  for (const c of Object.values(CU.CURIOS).filter(q => q.set === 'prizes')){ const t = TI.tipOf('curio:' + c.id);
    if (!t || !t.how) out.push(F('error', 'curios', `The prize ${c.name} has no tip saying how it is got.`, 'src/view/placetips.js'));
    if (!CA.CURIO_SHAPES.includes(c.shape)) out.push(F('error', 'curios', `The prize ${c.name} has no icon (shape "${c.shape}").`, 'src/view/curioart.js'));
    if (!c.src.every(a => LI.ACTIVITIES.some(x => x.id === a))) out.push(F('error', 'curios', `The prize ${c.name} is given by something that is not an activity.`, 'src/sim/places.js PRIZES'));
    if (!PT.PASTIMES.includes(c.src[0]) && !PU3.PURSUITS.includes(c.src[0]) && !LI.ACTIVITIES.some(x => x.id === c.src[0] && (x.ps || x.out.some(o => o[1].keep === c.id)))) out.push(F('error', 'curios', `Nothing ever gives the prize ${c.name}.`, at)); }      // (the third batch's are given by sim/pursuits.js, or its scenes, iq-m5-189)
  for (const P of W.PLACES.filter(p => !p.dyn)){
    if (!/^Saint /.test(PL.saintOf(P))) out.push(F('error', 'batch two', `${P.name} has no saint of its own.`, 'src/sim/places.js saintOf'));
    if (P.kind === 'village' && !CU.CURIOS['pz_badge_' + P.id]) out.push(F('error', 'curios', `${P.name} gives no saint's badge at its wake.`, 'src/sim/curios.js'));
    if (!EP.EPITHET_PLACES[P.id]) out.push(F('warn', 'local names', `${P.name} has no local name of its own to fall back on.`, 'src/sim/epithets.js BY_PLACE'));
    for (const a of PL.ownOf(P)) if (!EP.EPITHET_FORMS[a]) out.push(F('warn', 'local names', `${P.name}'s own "${a}" gives no local name.`, 'src/sim/epithets.js BY_ACT')); }
  const names = W.PLACES.filter(p => !p.dyn).map(p => p.name);
  for (const [a, forms] of Object.entries(EP.EPITHET_FORMS)) for (const f of forms){ const nm = names.find(n => f.includes(n)); if (nm) out.push(F('error', 'local names', `The local name "${f}" (for "${a}") names ${nm}, but is given wherever "${a}" is done.`, 'src/sim/epithets.js BY_ACT')); }
  if (!(FR.FRIEND_TUNE.lose < FR.FRIEND_TUNE.rel)) out.push(F('error', 'friends', 'A friendship would end the moment it began (FRIEND_TUNE.lose is not below .rel).', 'src/sim/friends.js'));
  for (const k of ['epithet', 'friends', 'colt', 'namedShip', 'forgemark', 'sagaBoard', 'causeway', 'writ:coach', 'writ:ship', 'blessing', 'curioset:prizes']){ const t = TI.tipOf(k); if (!t) out.push(F('error', 'tooltips', `No tip for "${k}".`, 'src/view/placetips.js')); else if (!t.how) out.push(F('error', 'tooltips', `The tip "${k}" does not say how.`, 'src/view/placetips.js')); }
  return out;
}
export async function batch2World(){
  const out = [], W = await imp('src/sim/world.js'), CM = await imp('src/view/citymap.js'), { T } = await imp('src/sim/dungeon.js'), at = 'src/view/citymap.js';
  const WANT = {shipwrights: ['hull', 1, true], boathouse: ['skiff', 2, true], lifeboathouse: ['skiff', 1, true], bothy: ['clamp', 1, false], watchhut: ['barrowmound', 1, false]};
  for (const P of W.PLACES.filter(p => !p.dyn)){ const L = CM.buildCity(P.id), d = L.d;
    for (const [svc, [type, n, wet]] of Object.entries(WANT)){ const b = L.bld.find(q => q.svc === svc && !q.open); if (!b) continue; const cx = b.x + b.w/2, cy = b.y + b.h/2;
      const near = (L.objs || []).filter(o => o.type === type && Math.abs(o.x + o.w/2 - cx) + Math.abs(o.y + o.h/2 - cy) < 20);
      if (near.length < n) out.push(F('warn', 'batch two', `${P.name}'s ${svc} has ${near.length ? 'too few' : 'no'} ${type} beside it.`, at));
      if (wet){ let water = false; for (let r = 0; r < 20 && !water; r++) for (let dy = -r; dy <= r && !water; dy++) for (let dx = -r; dx <= r; dx++){ const X = Math.floor(cx) + dx, Y = Math.floor(cy) + dy; if (X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[Y*d.W + X] === T.WATER){ water = true; break; } }
        if (!water) out.push(F('error', 'batch two', `${P.name}'s ${svc} stands nowhere near water.`, at)); } } }
  return out;
}
export async function batch2Sim({stays = 8} = {}){
  const out = [], G = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), RN = await imp('src/sim/rng.js'), PT = await imp('src/sim/pastimes.js'), EP = await imp('src/sim/epithets.js');
  const WANT = {highmoor: 'courtday', saltmere: 'launch', cinderhold: 'anviltrial', hrimgard: 'saga', reedmarsh: 'stiltraces', town: 'regatta', millbrook: 'barrowwatch', thornby: 'colt', fenwick: 'wisps', ashby: 'clamp', coldwater: 'flock', gullhaven: 'lifeboat'};
  const seen = {}, renown = {}; let wmax = 0, faults = 0;
  const PL0 = await imp('src/sim/places.js');
  for (const P of W.PLACES.filter(p => !p.dyn)){ const g = G.newGuild(); g.realm.seed = 4711; g.realm.rank = 'C'; g.rooms = {maproom: 3, tavern: 1, forge: 1}; R.chart(g); const r = RN.rng(5);
    for (const h of Object.values(g.heroes)){ h.lv = 40; h.gear = {}; for (const s of IT.SLOTS) if (s !== 'ring2') h.gear[s] = IT.makeItem(r, 40, 0, 'rar', {slot: s}); }
    g.forge = Object.assign(g.forge || {}, {journeyman: true}); g.trophies = [{site: 'p1', name: 'The Barrow King of Thornfield Ossuary', grade: 2, day: 1}, {site: 'p2', name: 'The Gravecaller of the Sunken Chapel', grade: 3, day: 2}];
    g.gold = 5000; g.clock = 9*R.HOUR; g.realm.lastHour = 9; LI.fixLife(g); g.life.places[P.id] = {visits: 10, regard: 60, price: 1, fest: -1, last: 0};
    const ren0 = g.realm.renown || 0, n = {}, onDuring = {};
    for (let i = 0; i < stays; i++){ const party = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: P.id, party, readyAt: g.clock + 72*R.HOUR};
      for (let k = 0; k < 72; k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g);
        for (const a of Object.values(g.life.acts)) if (a.from === g.realm.lastHour) n[a.id] = (n[a.id] || 0) + 1;
        { const fz = PL0.feastAt(g.realm.seed, P.id, g.realm.lastHour); if (fz) onDuring[fz.k] = (onDuring[fz.k] || 0) + 1; }      // (was the place's feast on while the Company stayed?)
        for (const h of Object.values(g.heroes)) if (h.injuredUntil > g.clock) wmax = Math.max(wmax, (h.injuredUntil - g.clock)/R.HOUR); }
      g.realm.trip = {phase: 'out', kind: 'move', party}; LI.lifeHour(g); for (let k = 0; k < 24*(1 + i % 3); k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); } }
    seen[P.id] = n; renown[P.id] = (g.realm.renown || 0) - ren0;
    if ((g.realm.ships || []).length > PT.PT_TUNE.launch.ships){ faults++; out.push(F('error', 'batch two', `${P.name}: ${g.realm.ships.length} ships named after heroes (once only).`, 'src/sim/pastimes.js launch')); }
    for (const [nm, h] of Object.entries(g.heroes)){ const by = {}; for (const e of EP.epithetsOf(h)){ if (by[e.place]){ faults++; out.push(F('error', 'local names', `${nm} has two local names in ${e.place}.`, 'src/sim/epithets.js')); } by[e.place] = 1; } }
    for (const pl of Object.keys(g.life.places)){ const forms = Object.values(g.heroes).flatMap(h => EP.epithetsOf(h).filter(e => e.place === pl).map(e => e.form)); if (new Set(forms).size < forms.length){ faults++; out.push(F('error', 'local names', `Two heroes go by the same local name in ${pl}.`, 'src/sim/epithets.js')); } }
    for (const [nm, M] of Object.entries(g.life.friends || {})) for (const [pl, f] of Object.entries(M)){ if (!f.id.startsWith(pl + ':')){ faults++; out.push(F('error', 'friends', `${nm}'s friend in ${pl} lives somewhere else.`, 'src/sim/friends.js')); }
      if (((g.life.places[pl] || {}).friend) === f.id){ faults++; out.push(F('error', 'friends', `${nm}'s own friend in ${pl} is the guild's named friend there.`, 'src/sim/friends.js')); } }
    const want = WANT[P.id];
    /* (a feast that comes round once in four weeks can fall between a few stays: then it is only noted) */
    const PL = await imp('src/sim/places.js'), fe = want && PL.FEASTS[want] && PL.FEASTS[want].at(P) ? PL.FEASTS[want] : null, span = stays*3 + Math.floor(stays/3)*6 + (stays % 3)*2;
    if (want && !n[want]) out.push(F(fe && !((onDuring[want] || 0) >= 3) ? 'info' : 'warn',      // (only a fault when the feast was on for a few hours of a stay and nobody went: its last hour at night is no chance, iq-m5-064)
      'batch two', `${stays} long stays in ${P.name} (about ${span} days) and nobody took part in its "${want}"${fe ? ` (it comes round every ${fe.cycle(4711, P.id)} days)` : ''}.`, 'src/sim/life.js'));
    if (P.kind === 'village' && !n.wake) out.push(F('info', 'batch two', `${stays} long stays in ${P.name} and its wake did not come round (it comes every two or three festival months).`, 'src/sim/places.js FEASTS.wake')); }
  if (wmax > 6) out.push(F('warn', 'hard but fair', `A hero came out of the batch's things with a wound of ${Math.round(wmax)} hours (an hour or two at most is meant).`, 'src/sim/pastimes.js'));
  if (!faults) out.push(F('info', 'batch two', `Played ${stays} long stays in each lasting place: ${Object.entries(WANT).map(([p, a]) => `${a} ${(seen[p] || {})[a] || 0}`).join(', ')}; renown over all those stays, by place: ${Object.entries(renown).map(([p, v]) => `${p} ${v}`).join(', ')}.`, 'src/sim/pastimes.js'));
  return out;
}

/* ------------------------------------------------------------------ the third batch (iq-m5-189): the rest of the place ideas
   data   every idea of docs/m5-places-ideas.json not yet built before is now: its activities exist and ask sim/pursuits.js
          (or are a scene), its signature has a building with a tip, its feasts a line and a tip, its prizes a tip with a
          HOW and an activity that gives them, its words plain (the language engine's rules)
   world  every lasting place's new buildings stand and can be walked into (the generic check above holds them); the
          dynamic places (a caravan, a war camp, a fair, a new village) build theirs too
   sim    long stays in every place the batch lives in: how often each thing happens, the worst wound (an hour or two),
          renown from the batch per place (capped), no unfilled text, NaN or undefined in the life log */
const IDEA_SKIP = new Set(['hm-kings-lists', 'ch-deep-seam', 'hg-long-hunt']);
export async function batch3(){
  const out = [], PL = await imp('src/sim/places.js'), PU = await imp('src/sim/pursuits.js'), LI = await imp('src/sim/life.js'), EV = await imp('src/sim/events.js'), CU = await imp('src/sim/curios.js');
  const TI = await imp('src/view/tips.js'), LG = await imp('tools/police/language.mjs'), fs = await import('fs'), at = 'src/sim/pursuits.js';
  const ideas = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/m5-places-ideas.json'), 'utf8')), srcAll = fs.readdirSync(path.join(ROOT, 'src/sim')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ROOT, 'src/sim', f), 'utf8')).join('\n');
  const acts = new Map(LI.ACTIVITIES.map(a => [a.id, a]));
  for (const I of ideas){ if (I.batch1 || IDEA_SKIP.has(I.id) || !PU.IDEAS[I.id]) continue;      // (the first two batches' ideas are held by their own checks)
    if (!srcAll.includes(`'${I.id}'`)) { out.push(F('error', 'batch three', `The place idea "${I.name}" (${I.id}) is not built.`, at)); continue; }
    const ids = PU.IDEAS[I.id]; if (!ids) continue;      // (the first two batches' ideas are held by their own checks)
    if (!ids.length) out.push(F('error', 'batch three', `"${I.name}" has no activity that plays it.`, at));
    for (const id of ids){ const a = acts.get(id); if (!a){ out.push(F('error', 'batch three', `"${I.name}"'s activity "${id}" does not exist.`, 'src/sim/life.js')); continue; }
      if (!a.ps && !a.out.some(o => o[1].pu)) out.push(F('error', 'batch three', `The activity "${id}" never asks sim/pursuits.js what it comes to.`, 'src/sim/life.js'));
      if (!a.ps && !PU.PURSUITS.includes(id)) out.push(F('error', 'batch three', `Nothing works out what "${id}" (${I.name}) comes to.`, at)); }
    const S = PL.SIGS[I.id]; if (S && !TI.tipOf('sig:' + I.id)) out.push(F('error', 'batch three', `"${I.name}" has no tip.`, 'src/view/placetips.js'));
    if (!S && !TI.tipOf('sig:' + I.id)) out.push(F('error', 'batch three', `"${I.name}" has neither a signature nor a tip.`, 'src/view/placetips.js'));
    if (S) for (const s of [S.what, S.forWhat]) for (const R of LG.wordFaults(s)) out.push(F('error', 'words', `"${I.name}": ${R.what || R.id}.`, 'src/sim/places.js SIGS')); }
  for (const id of PU.PURSUITS) if (!acts.has(id)) out.push(F('error', 'batch three', `"${id}" is worked out by sim/pursuits.js but is not an activity.`, at));
  for (const k of ['furnace', 'lowwater', 'hedgelay', 'drovers', 'moontide']){ if (!PL.FEASTS[k]){ out.push(F('error', 'feasts', `The feast "${k}" is gone.`, 'src/sim/places.js')); continue; }
    if (!EV.FEAST_LINE[k]) out.push(F('error', 'feasts', `The feast "${k}" has no line for the events director.`, 'src/sim/events.js FEAST_LINE')); }
  const P3 = PL.PRIZES.slice(PL.PRIZES.findIndex(p => p[0] === 'pz_thread'));
  for (const p of P3){ const c = CU.CURIOS[p[0]], t = TI.tipOf('curio:' + p[0]); if (!c) { out.push(F('error', 'curios', `The prize ${p[1]} is not a curio.`, 'src/sim/curios.js')); continue; }
    if (!t || !t.how) out.push(F('error', 'curios', `The prize ${p[1]} has no tip saying how it is got.`, 'src/view/placetips.js'));
    if (!srcAll.includes(`'${p[0]}'`.replace(/^'|'$/g, '')) || (srcAll.split(p[0]).length < 3)) out.push(F('warn', 'curios', `Nothing seems to give the prize ${p[1]} (${p[0]} is named only in its table).`, at)); }
  return out;
}
export async function batch3World(){
  const out = [], PL = await imp('src/sim/places.js'), CM = await imp('src/view/citymap.js'), at = 'src/view/citymap.js';
  // the dynamic places' own buildings: a caravan, a war camp, a fair and a new village, made up as sim/changes.js makes them
  const fake = [{id: 'dyntest_caravan1', name: 'The Saffron caravan', kind: 'camp', dyn: 'caravan', region: 'heartland', size: 1, pop: 16, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board']},
    {id: 'dyntest_war1', name: 'House Varrow\'s war camp', kind: 'camp', dyn: 'war', house: 'varrow', region: 'heartland', size: 1, pop: 20, districts: ['camp'], services: ['barracks', 'smithy', 'temple', 'board']},
    {id: 'dyntest_fair1', name: 'Hob\'s Fair', kind: 'fair', dyn: 'fair', region: 'heartland', size: 1, pop: 30, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board']},
    {id: 'dyntest_village1', name: 'Newsted', kind: 'village', dyn: 'village', region: 'heartland', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board']}];
  const W = await imp('src/sim/world.js'), node = (W.PLACES.find(p => p.id === 'thornby') || {}).node;
  for (const P0 of fake){ const P = Object.assign({node, x: undefined, y: undefined}, P0); W.PLACES.push(P);
    try { const L = CM.buildCity(P.id); for (const s of PL.sigBuildings(P)) if (!L.bld.some(b => b.svc === s)) out.push(F('error', 'batch three', `${P.name} (a ${P.dyn}) has no ${PL.BUILDINGS[s].name}.`, at)); }
    catch (e){ out.push(F('error', 'batch three', `A ${P.dyn} could not be laid out: ${e.message}.`, at)); }
    finally { W.PLACES.splice(W.PLACES.indexOf(P), 1); } }
  return out;
}
export async function batch3Sim({stays = 8} = {}){
  const out = [], G = await imp('src/sim/guild.js'), LI = await imp('src/sim/life.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), IT = await imp('src/sim/items.js'), RN = await imp('src/sim/rng.js'), PU = await imp('src/sim/pursuits.js'), PL = await imp('src/sim/places.js');
  const mine = new Set(Object.values(PU.IDEAS).flat()), seen = {}, renown = {}; let wmax = 0, bad = 0;
  for (const P of W.PLACES.filter(p => !p.dyn && PL.ownOf(p).some(a => mine.has(a)))){ const g = G.newGuild(); g.realm.seed = 5193; g.realm.rank = 'C'; g.rooms = {maproom: 3, tavern: 1, forge: 1}; R.chart(g); const r = RN.rng(7);
    for (const h of Object.values(g.heroes)){ h.lv = 40; h.gear = {}; for (const s of IT.SLOTS) if (s !== 'ring2') h.gear[s] = IT.makeItem(r, 40, 0, 'rar', {slot: s}); }
    g.gold = 5000; g.clock = 9*R.HOUR; g.realm.lastHour = 9; LI.fixLife(g); g.life.places[P.id] = {visits: 10, regard: 40, price: 1, fest: -1, last: 0};
    const n = {}; let ren = 0;
    for (let i = 0; i < stays; i++){ const party = Object.keys(g.heroes).slice(0, 4); g.realm.trip = {phase: 'home', place: P.id, party, readyAt: g.clock + 72*R.HOUR};
      for (let k = 0; k < 72; k++){ g.clock += R.HOUR; g.realm.lastHour++; const r0 = g.realm.renown || 0; LI.lifeHour(g);
        for (const a of Object.values(g.life.acts)) if (a.from === g.realm.lastHour && mine.has(a.id)){ n[a.id] = (n[a.id] || 0) + 1; ren += (g.realm.renown || 0) - r0; }
        for (const h of Object.values(g.heroes)) if (h.injuredUntil > g.clock) wmax = Math.max(wmax, (h.injuredUntil - g.clock)/R.HOUR); }
      g.realm.trip = {phase: 'out', kind: 'move', party}; LI.lifeHour(g); for (let k = 0; k < 24*(1 + i % 3); k++){ g.clock += R.HOUR; g.realm.lastHour++; LI.lifeHour(g); } }
    for (const e of g.life.log || []) if (/undefined|NaN|\{[a-z]+\}|\.\.\./.test(e.text)){ bad++; if (bad < 4) out.push(F('error', 'batch three', `${P.name}'s life log: "${e.text.slice(0, 140)}".`, 'src/sim/pursuits1.js')); }
    if (!Number.isFinite(g.gold)) out.push(F('error', 'batch three', `${P.name}: the guild's gold is not a number after the stays.`, 'src/sim/pursuits.js'));
    seen[P.id] = n; renown[P.id] = ren;
    if (ren > stays*3) out.push(F('info', 'renown caps', `${P.name}: ${ren} renown in ${stays} stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).`, 'src/sim/pursuits1.js'));
    for (const a of PL.ownOf(P).filter(a => mine.has(a))) if (!n[a]) out.push(F('info', 'batch three', `${stays} long stays in ${P.name} and nobody took up "${a}" (some come round only in their weather, season or feast).`, 'src/sim/life.js')); }
  if (wmax > 6) out.push(F('warn', 'hard but fair', `A hero came out of the batch's things with a wound of ${Math.round(wmax)} hours (an hour or two at most is meant).`, 'src/sim/pursuits1.js'));
  out.push(F('info', 'batch three', `Played ${stays} long stays in each place of the third batch: ${Object.entries(seen).map(([p, n]) => `${p} ${Object.entries(n).map(([a, v]) => a + ' ' + v).join(' ')}`).join('; ')}; renown by place: ${Object.entries(renown).map(([p, v]) => `${p} ${v}`).join(', ')}; worst wound ${Math.round(wmax)} h.`, 'src/sim/pursuits.js'));
  return out;
}
