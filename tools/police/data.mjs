// Data checks: the game's tables agree with each other. Events and their scenes, story arcs, skills and their art,
// monsters and their sprites, places, sites and the roads between them.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));

export async function events(){
  const out = [], E = await imp('src/sim/events.js'), SC = await imp('src/sim/scene.js'), A = await imp('src/sim/arcs.js'), { META } = await imp('src/gfx/atlas-meta.js');
  const VARS = new Set(['dest', 'hero', 'cleric', 'house', 'rival', 'place', 'd', 'folk', 'gold', 'rumour', 'near', 'ferryOf', 'river', 'ferry'])      /* (near, ferryOf, river, ferry: the road's crossings, iq-m5-216: sim/events.js fireRoad and placeCrossings fill them) */, FX = new Set(['mood', 'heroMood', 'gold', 'renown', 'regard', 'rep', 'stand', 'cult', 'hp', 'detour', 'pot', 'buyPot', 'rumour', 'master', 'book']);
  const ids = new Set(), CLS = ['knight', 'ranger', 'mage', 'cleric'];
  for (const e of E.EVENTS){ const at = `src/sim/events.js (event ${e.id})`;
    if (ids.has(e.at + ':' + e.id)) out.push(F('error', 'events', `Two ${e.at} events share the id "${e.id}".`, at)); ids.add(e.at + ':' + e.id);
    if (e.at === 'town'){ if (typeof e.town !== 'function') out.push(F('error', 'events', `Town event "${e.id}" has no line to tell.`, at)); continue; }
    const outs = []; if (e.ok) outs.push(e.ok); if (e.bad) outs.push(e.bad); if (Array.isArray(e.out)) outs.push(...e.out.map(q => q[1])); else if (e.out && typeof e.out === 'object') outs.push(e.out);
    if (e.test && (!e.ok || !e.bad)) out.push(F('error', 'events', `Event "${e.id}" rolls dice but lacks a ${e.ok ? 'bad' : 'good'} outcome.`, at));
    if (e.test) for (const c of e.test.who || []) if (!CLS.includes(c)) out.push(F('error', 'events', `Event "${e.id}" sends a "${c}", which is not a calling.`, at));
    for (const o of outs){ if (!o || !o.text){ out.push(F('error', 'events', `Event "${e.id}" has an outcome with no line.`, at)); continue; }
      for (const m of o.text.matchAll(/\{(\w+)\}/g)) if (!VARS.has(m[1])) out.push(F('error', 'events', `Event "${e.id}" uses {${m[1]}}, which nothing fills: the player would see the braces.`, at));
      for (const k of Object.keys(o.fx || {})) if (!FX.has(k)) out.push(F('warn', 'events', `Event "${e.id}" has an effect "${k}" that applyFx ignores.`, at));
      if (/\{gold\}/.test(o.text) && !(o.fx && o.fx.gold)) out.push(F('error', 'events', `Event "${e.id}" says {gold} gold but moves no gold.`, at)); }
    if (e.say && e.say.length > 48) out.push(F('info', 'events', `Event "${e.id}": its spoken line is long for a bubble (${e.say.length} letters).`, at)); }
  // scenes: every staged event exists; every road event with people in it has a scene or is deliberately text
  const road = new Set(E.EVENTS.filter(e => e.at === 'road' || e.at === 'water').map(e => e.id)), arcRoad = new Set();      // (the water's own play as scenes too, iq-m5-256)
  for (const a of A.ARCS) for (const s of a.steps) if (s.k === 'road') arcRoad.add('arc:' + a.id);
  const SPOTS = new Set(['start', 'end', 'mid', 'set', 'north', 'south', 'cover', 'camp', 'door', 'cross', 'deck', 'bell', 'work', 'work2', 'far'])      /* (the crossings' own, iq-m5-216: sim/scene.js buildArea sets them on its maps) */, WHO = /^(hero|cleric|lead|other|npc\d?|foe\d|all)$/;
  for (const [id, S] of Object.entries(SC.SCENES)){ const at = `src/sim/scene.js (scene ${id})`;
    // the places' own scenes (iq-m5-043) are begun by the life engine, not a road event: their spots are their map's own,
    // and they fill a few more names (the foe on the board, the place at stake, the legend, the site nearby)
    // (a deck's or a quay's own spots, iq-m5-256)
    const deck = ['riverdeck', 'shipdeck', 'quay'].includes(S.map), own = !!S.place, SP = own ? new Set([...Object.keys(SC.buildArea(1, S.map, S.land).spots), 'cover']) : deck ? new Set([...Object.keys(SC.buildArea(1, S.map, {water: S.map === 'shipdeck' ? 'sea' : 'river'}).spots), 'cover']) : SPOTS, VR = own ? /\{(dest|house|rival|hero|cleric|foe|spot|legend|site)\}/ : /\{(dest|house|rival|hero|cleric)\}/;
    if (!own && !road.has(id) && !arcRoad.has(id) && !id.startsWith('beyond_'))      // (what happened beyond the dungeon is staged from sim/beyond.js's notes, iq-m5-067)
    out.push(F('warn', 'scenes', `Scene "${id}" stages an event that does not exist.`, at));
    if (own && !SC.PLACE_SCENES.includes(id)) out.push(F('warn', 'scenes', `Scene "${id}" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.`, at));
    const lists = Object.entries(S.beats || {}); if (!lists.length) out.push(F('error', 'scenes', `Scene "${id}" has no beats.`, at));
    for (const c of [{luck: 1, branch: 0}, {luck: -1, branch: 1}]){ const npcs = S.npcs ? S.npcs(c) : [], foes = S.foes ? S.foes(c) : [];
      for (const q of npcs) if (!['rival', 'bear', 'dog', 'horse', 'shade', 'hurt'].includes(q.look) && !META[q.look]) out.push(F('error', 'scenes', `Scene "${id}": a bystander looks like "${q.look}", which is not a sprite.`, at)); }
    for (const [k, beats] of lists) for (const b of beats){ const [kind, a1, a2] = b;
      const br = isNaN(+k) ? k : +k;
      if (kind === 'walk' && !SP.has(a1)) out.push(F('error', 'scenes', `Scene "${id}" (${k}): walks to "${a1}", which is not a spot.`, at));
      if ((kind === 'say' || kind === 'act') && !WHO.test(a1)) out.push(F('error', 'scenes', `Scene "${id}" (${k}): "${a1}" is not someone in the scene.`, at));
      if (kind === 'say' && /\{(\w+)\}/.test(a2) && !VR.test(a2)) out.push(F('error', 'scenes', `Scene "${id}": a line uses a placeholder nothing fills.`, at));
      if (kind === 'say' && a2.length > 52) out.push(F('info', 'scenes', `Scene "${id}": a long bubble (${a2.length} letters): "${a2}"`, at));
      if (kind === 'npc' || kind === 'flee'){ const npcs = S.npcs ? S.npcs({luck: k === 'bad' ? -1 : 1, branch: +k || 0}) : []; if (a1 >= npcs.length) out.push(F('error', 'scenes', `Scene "${id}" (${k}): moves bystander ${a1}, but there are only ${npcs.length}.`, at)); }
      if (kind === 'say' && /^npc(\d)$/.test(a1)){ const npcs = S.npcs ? S.npcs({luck: k === 'bad' ? -1 : 1, branch: +k || 0}) : [], i = +a1.slice(3); if (i >= npcs.length) out.push(F('error', 'scenes', `Scene "${id}" (${k}): bystander ${i} speaks, but there are only ${npcs.length}.`, at)); }
      if (kind === 'say' && /^foe(\d)$/.test(a1)){ const foes = S.foes ? S.foes({luck: k === 'bad' ? -1 : 1, branch: br}) : []; if (!foes.length) out.push(F('error', 'scenes', `Scene "${id}" (${k}): a foe speaks, but there are no foes in that outcome.`, at)); }
      if (kind === 'fight'){ const foes = S.foes ? S.foes({luck: k === 'bad' ? -1 : 1, branch: br}) : []; if (!foes.length) out.push(F('error', 'scenes', `Scene "${id}" (${k}): a fight with nobody to fight.`, at)); } } }
  for (const id of road) if (!SC.SCENES[id] && !SC.TEXT_ONLY.has(id)) out.push(F('info', 'scenes', `Road event "${id}" has no scene, so it stays a line in the feed.`, 'src/sim/scene.js', 'Stage it, or add it to TEXT_ONLY if it is a small find or weather.'));
  for (const id of arcRoad) if (!SC.SCENES[id]) out.push(F('info', 'scenes', `Story step "${id}" on the road has no scene.`, 'src/sim/scene.js'));
  // town happenings (iq-m5-033): every street and town event is played in the town it happens in, so none is left as text
  const HP = await imp('src/sim/happen.js'), TS = await imp('src/view/townstage.js');
  for (const e of E.EVENTS){ if (e.at !== 'street' && e.at !== 'town') continue; const key = e.at + ':' + e.id, at = `src/sim/happen.js (${key})`, P = HP.PIECES[key];
    if (!P){ out.push(F('error', 'happen', `${e.at === 'street' ? 'Street' : 'Town'} event "${e.id}" has no set piece: it would only ever be a line in the feed.`, at, 'Add it to PIECES with a set piece, and stage it in view/townstage.js.')); continue; }
    if (!P.title || /\d/.test(P.title)) out.push(F('error', 'happen', `Event "${key}" has no plain words for its WATCH chip.`, at));
    if (e.at === 'town' && !P.start) out.push(F('warn', 'happen', `Town event "${e.id}" has no hours of the day: it starts at midnight.`, at));
    for (const k of HP.piecesFor(key)){ if (!TS.STAGED.includes(k)) out.push(F('error', 'happen', `Event "${key}" is played as "${k}", which is not a set piece.`, at));
      else if (!(TS.SCRIPTED[k] || []).includes(e.id)) out.push(F('error', 'happen', `Event "${key}" is played as a ${k}, but the ${k} has no staging of its own for it.`, 'src/view/townstage.js')); } }
  for (const key of Object.keys(HP.PIECES)) if (!key.startsWith('sig:') && !key.startsWith('gather:') && !E.EVENTS.some(e => e.at + ':' + e.id === key)) out.push(F('warn', 'happen', `A set piece for "${key}", which is not an event.`, 'src/sim/happen.js'));
  return out; }

export async function arcs(){
  const out = [], A = await imp('src/sim/arcs.js'), W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js');
  for (const a of A.ARCS){ const at = `src/sim/arcs.js (arc ${a.id})`;
    if (!a.steps || !a.steps.length) out.push(F('error', 'arcs', `Arc "${a.id}" has no steps.`, at));
    if (a.region && !W.REGIONS[a.region]) out.push(F('error', 'arcs', `Arc "${a.id}" is set in region "${a.region}", which does not exist.`, at));
    a.steps.forEach((s, i) => { if (s.place && !W.placeById(s.place)) out.push(F('error', 'arcs', `Arc "${a.id}" step ${i + 1} sends the Company to "${s.place}", which is not a place.`, at));
      if (s.site && !R.siteById(s.site)) out.push(F('error', 'arcs', `Arc "${a.id}" step ${i + 1} wants "${s.site}" cleared, which is not a site.`, at));
      if (s.k === 'road' && s.region && !W.REGIONS[s.region]) out.push(F('error', 'arcs', `Arc "${a.id}" step ${i + 1} is on the roads of "${s.region}", which is not a region.`, at));
      if (!s.text) out.push(F('error', 'arcs', `Arc "${a.id}" step ${i + 1} has no journal line.`, at));
      if (/\b\d+\s*(of|\/)\s*\d+\b|\bstep \d/i.test(s.text || '')) out.push(F('warn', 'arcs', `Arc "${a.id}" step ${i + 1}'s journal line shows a count (the road to the end must stay unknown).`, at)); }); }
  return out; }

export async function skills(){
  const out = [], S = await imp('src/sim/skills.js'), SA = await imp('src/view/skillart.js'), FX = await imp('src/view/skillfx.js');
  for (const [cls, list] of Object.entries(S.SKILLS)){ let lv = 0;      // skills at level 0 come from books only
    for (const [id, q] of Object.entries(list)){ const at = `src/sim/skills.js (${id})`;
      if (!SA.hasSkillIcon(id)) out.push(F('error', 'skills', `Skill ${id} (${q[0]}) has no icon.`, at));
      if (!FX.SKILL_ANIM[id]) out.push(F('error', 'skills', `Skill ${id} (${q[0]}) has no animation.`, at));
      if (typeof q[1] === 'number' && q[1] > 0){ if (q[1] < lv) out.push(F('warn', 'skills', `${cls}: ${id} unlocks at ${q[1]}, before the skill listed ahead of it.`, at)); lv = Math.max(lv, q[1]); }
      if (!q[5] || q[5].length < 12) out.push(F('warn', 'skills', `Skill ${id} has no proper description.`, at)); } }
  for (const [cls, list] of Object.entries(S.RARE || {})) for (const [id, q] of Object.entries(list)){ const at = `src/sim/skills.js (${id})`;
    if (!SA.hasSkillIcon(id)) out.push(F('error', 'skills', `Rare skill ${id} (${q[0]}) has no icon.`, at));
    if (!FX.SKILL_ANIM[id]) out.push(F('error', 'skills', `Rare skill ${id} (${q[0]}) has no animation.`, at)); }
  return out; }

export async function monsters(){
  const out = [], M = await imp('src/sim/monsters.js'), { META } = await imp('src/gfx/atlas-meta.js');
  for (const fam of Object.keys(M.FAMILIES)) for (const role of M.ROLES) for (const look of ['skel', 'ghoul', 'hound', 'crawler', 'mites', 'red', 'black', 'wolf', 'boar', 'beetle', 'centipede', 'rats', 'bats']){
    let L; try { L = M.layersFor({fam, look, role, el: 'physical', head: 0}); } catch (e) { continue; }
    for (const n of L) if (n && !META[n]) out.push(F('error', 'monsters', `Monster ${fam}/${look}/${role} asks for sprite "${n}", which is not in the atlas.`, 'src/sim/monsters.js')); }
  // the renown the Bestiary shows for a named monster's next death (433) is what settling it pays: the first in full, later ones less
  { const G = await imp('src/sim/guild.js'); for (const [returns, deaths] of [[0, 0], [2, 0], [0, 1], [1, 2], [3, 6]]){ const g = G.newGuild(), n = {id: 1, given: 'Skarn', title: 'the Test', base: 'the Test', spec: {fam: 'undead', look: 'ghoul', role: 'brute', el: 'frost', head: 0, affixes: []}, returns, deaths, dueAt: 0}; M.fixMonsters(g).named.push(n);
      const said = M.namedPay(n, 1); let paid = null; M.settleMonsters(g, {seed: 5, grade: 3, result: {monsters: {seen: [], slain: [], champion: {named: 1, slain: true, spec: n.spec, downed: [], name: 'Skarn'}}}}, (t, good, mult) => { if (mult) paid = mult; }, () => {});
      if (paid !== said || n.deaths !== deaths + 1 || (deaths > 0) !== (said < 2*Math.min(4, returns + deaths + 1))) out.push(F('error', 'monsters', `A named monster slain ${deaths} times: the Bestiary says its next death is worth ${said}, settling it paid ${paid}.`, 'src/sim/monsters.js namedPay')); } }
  return out; }

export async function world(){
  const out = [], W = await imp('src/sim/world.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/company.js'), G = await imp('src/sim/guild.js');
  const g = G.newGuild(); g.realm.seed = 4242;
  for (const P of W.PLACES){ const at = `src/sim/world.js (${P.id})`;
    if (!W.REGIONS[P.region]) out.push(F('error', 'world', `${P.name} is in region "${P.region}", which does not exist.`, at));
    for (const s of P.services || []) if (!W.SERVICES[s] && !['tradepost', 'board', 'cemetery', 'market', 'docks', 'mine', 'stage', 'castle', 'fishmarket', 'gardens', 'arena', 'guild', 'store'].includes(s)) out.push(F('warn', 'world', `${P.name} offers "${s}", which SERVICES does not name.`, at));
    let p; try { p = C.pathBetween('hall', P.id, g); } catch (e) { out.push(F('error', 'world', `No way from the hall to ${P.name}: ${e.message}`, at)); continue; }
    const h = C.legHours(g, p); if (!Number.isFinite(h) || h <= 0 || h > 400) out.push(F('error', 'world', `The journey from the hall to ${P.name} takes ${h} hours.`, at)); }
  for (const S of R.SITES){ const at = `src/sim/realm.js (site ${S.id})`;
    if (!(S.grade >= 1 && S.grade <= 10)) out.push(F('error', 'world', `${S.name} has grade ${S.grade}.`, at));
    if (!(S.floors >= 1)) out.push(F('error', 'world', `${S.name} has ${S.floors} floors.`, at));
    let p; try { p = C.pathBetween('hall', S.id, g); } catch (e) { out.push(F('error', 'world', `No way from the hall to ${S.name}: ${e.message}`, at)); continue; }
    const h = C.legHours(g, p); if (!Number.isFinite(h) || h <= 0 || h > 400) out.push(F('error', 'world', `The journey from the hall to ${S.name} takes ${h} hours.`, at)); }
  return out; }
