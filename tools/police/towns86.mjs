// The World Builder's bar for every town (iq-m5-086, the user, 3 Nov: "cinderhold looks much better ... get the world
// builder to take a pass at every town to ensure each town (or new towns) is up to standard"). Every lasting place and the
// new places the changing world makes (a new village in each country, the guild's own village, a caravan, a war camp, a
// fair) are built and scored against Cinderhold's bar, so a new place is held to it by the rules, never by hand:
//   - the place's look: its style has its weathering, its trim, its smoke by fuel (view/buildart.js WEATHERING, TRIM_OF);
//     thatch drawn as thatch (thatchAt, never the old flat tufts in lines); no wall left bare of weathering
//   - repeats: houses side by side drawn the same (size, storeys, roof, walls, dressing) are counted
//   - flat stickers: a thing drawn as a flat sprite outdoors where the catalogue has it in 3D
//   - smoke and light: homes and hearths with chimneys; street lamps put out by day (each linked to its light, o.lq) and
//     on the lamplighters' round
//   - the wrong ground: nothing growing through a deck, a pier or a boardwalk, no reed poking up over one, no standing
//     mud or puddle laid for good under the sky (puddles come with the rain)
//   - cramped signatures: a village's shrine and its own buildings with room round them, never a house against them
//   - Highmoor's palace a palace (court, gatehouse, chapel), the arena with its stands, the port's quays with a ship
//     moored, the training yard on clear ground
// Each place gets a score out of 100 (info); a hard rule broken is an error, a score under the bar a warning.
import path from 'path';
import fs from 'fs';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
export const BAR = 80;
export const NEW_PLACES = [
  {id: 'tb_vh', name: 'Brightwell', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
  {id: 'tb_vf', name: 'Mirewick', kind: 'village', region: 'gloamfen', node: 'reedmarsh', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board', 'docks'], dyn: 'village', x: 0, y: 0},
  {id: 'tb_vn', name: 'Rimeholt', kind: 'village', region: 'frostspine', node: 'hrimgard', size: 1, pop: 16, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
  {id: 'tb_vc', name: 'Emberwick', kind: 'village', region: 'cinder', node: 'cinderhold', size: 1, pop: 16, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
  {id: 'tb_gv', name: 'Oathstead', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['green'], services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board', 'stables', 'bakery'], dyn: 'village', guild: true, stage: 2, endow: ['stables', 'bakery'], x: 0, y: 0},
  {id: 'tb_c', name: 'The Pell caravan', kind: 'camp', region: 'vellmarch', node: 'town', size: 1, pop: 16, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board'], dyn: 'caravan', x: 0, y: 0},
  {id: 'tb_w', name: 'A war camp', kind: 'camp', region: 'heartland', node: 'town', size: 1, pop: 22, districts: ['camp'], services: ['barracks', 'smithy', 'temple', 'board'], dyn: 'war', x: 0, y: 0},
  {id: 'tb_f', name: 'Rook\'s Fair', kind: 'fair', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], dyn: 'fair', x: 0, y: 0}];

export async function bar({quick} = {}){
  const out = [], say = (sev, text, where, fix) => out.push(F(sev, 'world', text, where || 'view/citymap.js, view/buildart.js', fix));
  const CM = await imp('src/view/citymap.js'), W = await imp('src/sim/world.js'), B = await imp('src/view/buildart.js'), C = await imp('src/world/catalogue.js'), { Fleet } = await imp('src/view/fleet.js'), R = await imp('src/world/rules.js'), PA = await imp('src/view/propart.js');
  const CAT = C.CATALOGUE, src = fs.readFileSync(path.join(ROOT, 'src/view/buildart.js'), 'utf8');
  // the look of every style, as rules (a new place takes them from its kind and country)
  for (const [k, st] of Object.entries(R.PLACE_STYLE)){ if (st.tent || k === 'guild' || st.soot) continue;
    if (!B.WEATHERING[k]) say('error', `the ${k} style has no weathering: its walls would stand bare and clean.`, 'view/buildart.js WEATHERING');
    for (const m of [st.wall, st.imp && st.imp.wall, st.poor && st.poor.wall].filter(Boolean)) if (!B.TRIM_OF[m]) say('error', `the ${m} walls of the ${k} style have no trim for their sills and lintels.`, 'view/buildart.js TRIM_OF'); }
  if (!/case 'thatch': return thatchAt\(/.test(src)) say('error', 'thatch is drawn the old way (flat tufts in lines that read as planks), not as bundled courses with a ridge roll.', 'view/buildart.js thatchAt');
  if (!PA.unlitLook) say('error', 'street lamps have no unlit look: they would glow at noon.', 'view/propart.js unlit');
  const places = W.PLACES.filter(p => !p.dyn).slice(0, quick ? 7 : 99).concat(quick ? NEW_PLACES.slice(0, 3) : NEW_PLACES);
  for (const p of NEW_PLACES) if (!W.PLACES.includes(p)) W.PLACES.push(p);
  const rows = [];
  try { for (const P of places){ const L = CM.buildCity(P.id), d = L.d, at = (x, y) => y*d.W + x, key = `${P.name} (${P.kind}${P.dyn ? ', new' : ''})`;
      const pen = {}, hard = []; const add = (k, v) => pen[k] = (pen[k] || 0) + v;
      const closed = L.bld.filter(b => b.spec && b.spec.kind === 'house'), homes = closed.filter(b => b.svc === 'home');
      // repeats: neighbours drawn the same
      const sig = b => { const s = b.spec; return [b.w, b.h, s.storeys, s.roofMat, s.wall, s.timber, !!s.dormers, !!s.flowers, s.roof, s.ridge].join('|'); };
      let twins = 0, pairs = 0;
      for (let i = 0; i < homes.length; i++) for (let j = i + 1; j < homes.length; j++){ const a = homes[i], b = homes[j]; if (a.x > b.x + b.w + 1 || b.x > a.x + a.w + 1 || a.y > b.y + b.h + 1 || b.y > a.y + a.h + 1) continue; pairs++; if (sig(a) === sig(b)) twins++; }
      const twinK = pairs ? twins/pairs : 0; add('repeats', Math.round(twinK*40));
      // flat stickers outdoors: sprites the catalogue draws in 3D
      let flat = 0, out3 = 0; for (const q of d.props){ const e = CAT[q.type]; if (!e) continue; const i = at(Math.floor(q.x), Math.floor(q.y)); if (!d.sky || !d.sky[i]) continue; if (e.as3d && !q.r3 && P.kind !== 'camp' && P.kind !== 'fair') flat++; }
      for (const o of L.objs) if (!o.in) out3++;
      if (flat) add('flat stickers', Math.min(20, flat*2));
      // smoke: the hearths that should smoke
      const hearths = closed.filter(b => /^(home|inn|tavern|smithy|bakery|forge)$/.test(b.svc)), cold = hearths.filter(b => !(b.spec.chim > 0)).length;
      if (hearths.length) add('no smoke', Math.round(cold/hearths.length*20));
      // light: street lamps linked to their light (put out by day) and on the round
      const street = (d.olights || []).filter(q => q.street), unlinked = street.filter(q => q.o && q.o.lq !== q).length, round = new Set(L.lamps || []), off = street.filter(q => !round.has(q)).length;
      if (unlinked) hard.push(`${unlinked} street lamp${unlinked > 1 ? 's are' : ' is'} not linked to its light, so it would burn all day`);
      if (off) add('lamps off the round', Math.min(10, off));
      if (!street.length && !(L.lamps || []).length && P.kind !== 'village' && P.kind !== 'camp' && P.kind !== 'fair') add('no street lamps', 10);
      // the wrong ground
      let wrong = 0, wet = 0;
      for (const q of d.props){ const e = CAT[q.type]; if (!e || e.g !== 'nature') continue; const x = Math.floor(q.x), y = Math.floor(q.y), i = at(x, y);
        if (d.tiles[i] === 1 && d.fk[i] === 2 && d.sky[i]) wrong++;
        if (d.tiles[i] === 2 && /reed/.test(q.type)){ let hit = false; for (let dy = 0; dy <= 2 && !hit; dy++) for (let dx = 0; dx <= 2; dx++){ if (!dx && !dy || dx > x) continue; const j = i - dy*d.W - dx; if (j >= 0 && d.tiles[j] === 1 && d.fk[j] === 2){ hit = true; break; } } if (hit) wrong++; } }
      for (const o of L.objs){ const e = CAT[o.type]; if (!e || e.g !== 'nature') continue; let hit = false; for (let y = o.y; y < o.y + o.h && !hit; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); if (d.tiles[i] === 1 && d.fk[i] === 2 && d.sky[i]){ hit = true; break; } } if (hit) wrong++; }
      for (const dc of d.decals || []) if ((dc.type === 'd_mud' || dc.type === 'd_puddle' || dc.type === 'd_stain') && d.sky[at(dc.c, dc.r)]) wet++;
      if (wrong) hard.push(`${wrong} growing thing${wrong > 1 ? 's' : ''} through a deck, a pier or a boardwalk`);
      if (wet) hard.push(`${wet} standing mud or puddle${wet > 1 ? 's' : ''} laid for good on dry ground`);
      // cramped signatures (a village's shrine and its own buildings)
      if (P.kind === 'village'){ const sigs = closed.filter(b => b.svc === 'shrine' || b.svc === 'temple' || b.roomy || /^(barn|parlour|churchhouse|taleroom|coltbarn|fold|wisphouse|watchhut|lifeboathouse|bothy|weirs)$/.test(b.svc));
        for (const s of sigs){ const near = closed.filter(b => b !== s && b.x <= s.x + s.w && s.x <= b.x + b.w && b.y <= s.y + s.h && s.y <= b.y + b.h); if (near.length){ if (s.roomy) hard.push(`${s.name || s.svc} was given its green and a house stands against it`); else add('cramped signatures', 8*near.length); } } }
      // each place's own
      if (P.id === 'highmoor'){ const pal = closed.find(b => b.grand === 'palace'); if (!pal || !pal.spec.grandPalace) hard.push('the palace is not built as a palace (court, gatehouse, chapel)');
        const ar = L.rooms && L.rooms.arena; if (ar && !L.objs.some(o => o.type === 'stand' && o.x >= ar.x && o.x < ar.x + ar.w && o.y >= ar.y && o.y < ar.y + ar.h)) hard.push('the arena has no stands'); }
      if (P.kind === 'port' && !new Fleet({place: P.id, L, bySvc: {}, walker: () => ({})}).berths.some(b => b.kind === 'coaster')) hard.push('no ship lies moored at the quays');
      const yd = L.rooms && L.rooms.yard; if (yd){ let wetY = 0; for (let y = yd.y; y < yd.y + yd.h; y++) for (let x = yd.x; x < yd.x + yd.w; x++) if (d.tiles[at(x, y)] === 2) wetY++; if (wetY) hard.push(`the training yard stands in the water (${wetY} cells)`); }
      const score = Math.max(0, 100 - Object.values(pen).reduce((a, b) => a + b, 0) - hard.length*15);
      rows.push(`${key} ${score}` + (Object.keys(pen).length ? ` (${Object.entries(pen).filter(([, v]) => v).map(([k, v]) => `${k} -${v}`).join(', ')})` : ''));
      for (const h of hard) say('error', `${key}: ${h}.`);
      if (score < BAR) say('warn', `${key} scores ${score}, under the World Builder's bar of ${BAR}: ${Object.entries(pen).map(([k, v]) => `${k} -${v}`).join(', ')}.`); } }
  finally { for (const p of NEW_PLACES){ const i = W.PLACES.indexOf(p); if (i >= 0) W.PLACES.splice(i, 1); } }
  say('info', `The World Builder's bar (${BAR}): ${rows.join('; ')}.`, 'tools/police/towns86.mjs');
  return out; }
