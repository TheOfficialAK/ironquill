// A room being raised in the Guild Quarter, by stages (iq-m5-198; the user, 11 Nov: "building in the guild hall should
// have interim stages of construction so it looks WIP").
//   data   the stages: four, each with its words, its things on the plot (every one a 3D model in view/propart.js and
//          the catalogue, turned in four facings where it has a front), its builders' poses (every one a pose of the rig,
//          a stage's work never empty) and the sounds of the work; the stage read from the project's work done (begun at
//          1, past three quarters at 4, never 0 while a project stands)
//   world  every room of the Quarter on its old foundation, each stage painted whole (view/buildart.js) and every tier
//          going on a standing building painted at each stage: each one drawn, each stage unlike the others and unlike
//          the finished room, the footings lower than the half-raised walls, no lamp lit in a window nor smoke from a
//          chimney until it is finished, scaffolding seen from the second stage, the boarding seen on the slating roof,
//          a new tier keeping its walls and roof (its picture mostly the finished room's)
//   live   the Quarter laid out with a room at each stage and a tier going on, and a wing and the founders' memorial (the
//          masons build them too, the user, 11 Nov) (view/hallmap.js): the stage's things
//          placed on and round the plot, never in its doorway, its inside still reached from its door; at the usual zoom
//          the footings and the half-raised walls stand lower than a standing back wall, rising from stage to stage, the
//          front walls no higher than the cut; the builders' jobs at the site in the stage's poses
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/view/buildsite.js';
const say = (out, sev, text, where) => out.push(F(sev, 'building site', text, where || at));
/* a canvas good enough for view/buildart.js to hand back its pixels in Node */
function stubCanvas(){ if (globalThis.document && globalThis.document.__stub206) return; const prev = globalThis.document;
  globalThis.document = {__stub206: true, prev, createElement: () => { const c = {width: 0, height: 0, getContext(){ return {createImageData: (w, h) => ({data: new Uint8ClampedArray(w*h*4), width: w, height: h}), putImageData(im){ c.im = im; }, drawImage(){}, fillRect(){}, beginPath(){}, fill(){}, ellipse(){}, set fillStyle(v){}, set globalAlpha(v){}, set filter(v){}, save(){}, restore(){}}; }}; return c; }}; }
const px = r => r.cv && r.cv.im ? r.cv.im.data : null;
const hashOf = d => { let h = 2166136261; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) h = Math.imul(h ^ (d[i] | d[i + 1] << 8 | d[i + 2] << 16), 16777619) ^ i; return h >>> 0; };
const solid = d => { let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
const hasCol = (d, hex) => { const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16); for (let i = 0; i < d.length; i += 4) if (d[i + 3] && Math.abs(d[i] - r) < 10 && Math.abs(d[i + 1] - g) < 10 && Math.abs(d[i + 2] - b) < 10) return true; return false; };
const same = (a, b) => { let n = 0, m = 0; const L = Math.min(a.length, b.length); for (let i = 0; i < L; i += 4){ if (!a[i + 3] && !b[i + 3]) continue; m++; if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) n++; } return m ? n/m : 1; };


/* (iq-m5-337c) a building still being raised has nothing hung on its walls and no room's furniture, rugs or straw inside
   it: only the bare walls, the scaffold and the materials (the sim's site sprites and view/buildsite.js SITE_KIT). h: a
   laid-out HallMap; id: the building's id. Returns the things wrongly there, by kind */
const SITE_OK = /^(f_scaffold|f_woodpile|f_bucket|icrate|f_rubble|blockpile|timberstack|setline|scaffold|mortarboard|ginpole|limetub|sawhorse|slatestack|framestack)$/;
export function bareFaults(h, id){ const d = h.L.d, B = (h.L.bld || []).find(b => b.id === id); if (!B || B.state !== 'raising') return null;
  const inB = (x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h, out = [];
  for (const q of d.deco || []) if (inB(q.c, q.r)) out.push('wall ' + q.type);
  for (const p of (d.props || []).concat(h.objs || [])) if (!p.r3 && inB(Math.floor(p.x), Math.floor(p.y)) && !SITE_OK.test(p.type)) out.push('piece ' + p.type);
  for (const q of d.decals || []) if (inB(q.c, q.r) && /^d_(ru|straw)/.test(q.type)) out.push('floor ' + q.type);
  for (const c of d.carpets || []) if (c.hall === id) out.push('carpet');
  return out; }

export async function data(){
  await imp('src/sim/guild.js');      // (the sim's modules load in the game's own order)
  const out = [], S = await imp('src/view/buildsite.js'), PA = await imp('src/view/propart.js'), C = await imp('src/world/catalogue.js'), RD = await imp('src/view/rigdata.js');
  const CAT = C.CATALOGUE || {};
  for (let st = 1; st <= S.STAGES; st++){ if (!S.STAGE_WORDS[st] || !S.RETIER_WORDS[st]) say(out, 'error', `Stage ${st} has no words for the room's card.`);
    if (!S.SITE_KIT[st] || !(S.SITE_KIT[st].in.length + S.SITE_KIT[st].out.length)) say(out, 'error', `Stage ${st} has nothing on its plot.`);
    if (!S.SITE_WORK[st] || !S.SITE_WORK[st].length) say(out, 'error', `Stage ${st} has no builders' work.`);
    if (!S.SITE_SAY[st] || !S.SITE_SAY[st].length) say(out, 'warn', `Stage ${st} has no sounds of the work.`); }
  const models = new Set(); for (const k of Object.values(S.SITE_KIT)) for (const m of k.in.concat(k.out)) models.add(m); for (const L of Object.values(S.WORK_AT)) for (const m of L || []) models.add(m);
  for (const m of models){ if (!PA.MODELS[m]) say(out, 'error', `The site's ${m} has no 3D model.`, 'src/view/propart.js');
    const e = CAT[m]; if (!e) say(out, 'error', `The site's ${m} has no catalogue entry.`, 'src/world/catalogue.js'); }
  for (const k of ['timberstack', 'slatestack', 'limetub', 'framestack', 'ginpole', 'sawhorse', 'setline']){ const e = CAT[k]; if (e && e.turn !== 4) say(out, 'error', `The site's ${k} has a front but is not turned in four facings.`, 'src/world/catalogue.js'); }
  for (const [st, W] of Object.entries(S.SITE_WORK)) for (const [pose] of W){ if (!RD.CYCLES[pose]) say(out, 'error', `Stage ${st}'s builders work in "${pose}", a pose the rig does not have.`, 'src/view/rigdata.js');
    if (pose !== 'kneel' && !RD.WORK_POSE[pose]) say(out, 'error', `The pose "${pose}" is not in WORK_POSE.`, 'src/view/rigdata.js');
    if (S.WORK_AT[pose] && !S.WORK_AT[pose].some(m => (S.SITE_KIT[st] || S.SITE_KIT.re).in.concat((S.SITE_KIT[st] || S.SITE_KIT.re).out).includes(m))) say(out, 'warn', `Stage ${st}'s "${pose}" is worked at ${S.WORK_AT[pose].join(' or ')}, none of them on its plot: the builder falls back to the wall.`); }
  if (!RD.WALK_HOLD.haul) say(out, 'error', 'A block hauled to the wall is not carried while walking (WALK_HOLD).', 'src/view/rigdata.js');
  // the stage from the work done
  const p = {room: 'forge', tier: 1, days: 8, done: 0}; const seen = [];
  for (const f of [0, .1, .24, .26, .5, .74, .76, .99, 1.2]){ p.done = f*8; seen.push(S.stageOf(p)); }
  if (seen.join() !== '1,1,1,2,3,3,4,4,4') say(out, 'error', `The stage read from the work done runs ${seen.join(', ')} (want 1, 1, 1, 2, 3, 3, 4, 4, 4).`);
  if (S.stageOf(null) !== 0) say(out, 'error', 'A guild with no project reads a stage.');
  { const H = await imp('src/sim/hall.js'); if (S.DAY !== H.DAY) say(out, 'error', `view/buildsite.js reckons a day ${S.DAY} clock seconds, the sim ${H.DAY}.`); }
  // the Quarter talks about the work (the user's rule of 11 Nov, talk for every new feature): every situation (the masons
  // in, each stage, a new tier, the memorial, a room finished) has plain lines and a line in every hero voice, a mood, all
  // short enough for a bubble; counts only, the lines stay private
  { const V = await imp('src/sim/voices.js'), MO = await imp('src/sim/mood.js'); let n = 0;
    for (const k of ['arrive', 1, 2, 3, 4, 'tier', 'memorial', 'done']){ const B = S.SITE_TALK[k]; if (!B){ say(out, 'error', `Nobody talks about the building work's "${k}".`); continue; }
      if (B.any.length < 3) say(out, 'error', `The building work's "${k}" has only ${B.any.length} plain lines.`);
      for (const v of Object.keys(V.VOICES)) if (!(B.v[v] && B.v[v].length)) say(out, 'error', `The ${v} voice has nothing to say about the building work's "${k}".`);
      if (!MO.MOODS.includes(S.SITE_MOOD[k])) say(out, 'error', `The building work's "${k}" has no mood the talk knows.`);
      for (const t of B.any.concat(...Object.values(B.v))){ n++; if (t.length > 40) say(out, 'error', `A line about the building work's "${k}" runs ${t.length} letters, too long for a bubble.`); } }
    say(out, 'info', `The Quarter's talk about the building work: ${n} lines in 8 situations and every voice (kept private).`); }
  for (const L of Object.values(S.SITE_SAY)) for (const t of L) if (/\bday \d|\d+ (rooms?|floors?|steps?)\b/i.test(t)) say(out, 'error', `A builder's line counts what is left: "${t}".`);
  // (iq-m5-334a, the user, 24 Nov: lodgings not yet begun stood as finished buildings when the Quarter was zoomed out) the
  // buildings drawn whole when zoomed out are only those built or being raised: every state the hall's grid gives, at ranks
  // F, D and B, tried against view/hallmap.js closeUp's own filter
  { const fs = await import('fs'), src = fs.readFileSync(path.join(ROOT, 'src/view/hallmap.js'), 'utf8'), m = src.match(/this\.closed = \(L\.bld \|\| \[\]\)\.filter\((b => [^)]*)\)\.map/);
    if (!m) say(out, 'error', 'The Quarter\'s buildings drawn whole when zoomed out (view/hallmap.js closeUp) could not be found to check.', 'src/view/hallmap.js');
    else { const keep = eval(m[1]), HG = await imp('src/sim/hallgrid.js'), GU = await imp('src/sim/guild.js'), g = GU.newGuild(), seen = new Set();
      for (const r of ['F', 'D', 'B']){ g.realm.rank = r; for (const b of HG.buildHall(g).bld || []){ seen.add(b.state); if (b.state !== 'built' && b.state !== 'raising' && keep(b)) say(out, 'error', `${b.name || b.id} (${b.state}, rank ${r}) would be drawn as a whole finished building when the Quarter is zoomed out.`, 'src/view/hallmap.js'); } }
      if (!seen.has('plot')) say(out, 'error', 'No lodging plot at ranks D or B to try the zoomed-out rule on (setup).', 'src/sim/hallgrid.js'); } }
  return out; }

export async function world(){
  stubCanvas(); await imp('src/sim/guild.js');
  const out = [], BA = await imp('src/view/buildart.js'), HG = await imp('src/sim/hallgrid.js'), H = await imp('src/sim/hall.js');
  const P = {id: 'hall', kind: 'guild'}, tally = {rooms: 0, pictures: 0};
  const PLOTS = Object.entries(HG.PLAN).filter(([id]) => id !== 'great' && H.ROOMS[id]).concat(Object.entries(HG.WINGS_B || {}).map(([id, f]) => ['wing ' + id, f]));      // (the Treasury's wings too, raised by the same masons, iq-m5-198)
  for (const [id, f] of PLOTS){ tally.rooms++;
    const base = {svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, doors: [], tier: 1}, paint = sb => { tally.pictures++; return BA.paint(BA.makeSpec(sb, P)); };
    let done, P0; try { P0 = paint(base); done = px(P0); } catch (e){ say(out, 'error', `The finished ${id} could not be painted: ${e.message}`, 'src/view/buildart.js'); continue; }
    const pics = [], hs = new Set([hashOf(done)]);
    for (let st = 1; st <= 4; st++){ let r; try { r = paint(Object.assign({}, base, {raising: .5, stage: st})); } catch (e){ say(out, 'error', `The ${id} at stage ${st} could not be painted: ${e.message}`, 'src/view/buildart.js'); continue; }
      const d = px(r); if (!d || solid(d) < 200){ say(out, 'error', `The ${id} at stage ${st} is not drawn.`, 'src/view/buildart.js'); continue; }
      const k = hashOf(d); if (hs.has(k)) say(out, 'error', `The ${id} at stage ${st} looks the same as another stage or the finished room.`, 'src/view/buildart.js'); hs.add(k);
      if (r.chim.length) say(out, 'error', `Smoke rises from the ${id}'s chimney at stage ${st}: nobody lives in it yet.`, 'src/view/buildart.js');
      if (r.glass.length) say(out, 'error', `A lamp is lit in the ${id}'s window at stage ${st}.`, 'src/view/buildart.js');
      if (st >= 2 && !hasCol(d, '#a08056')) say(out, 'error', `The ${id} at stage ${st} shows no scaffolding.`, 'src/view/buildart.js');
      if (st === 4 && !hasCol(d, '#c2a87e') && !hasCol(d, '#a68e66')) say(out, 'error', `The ${id}'s roof at stage 4 shows no boarding where the slates are still to go on.`, 'src/view/buildart.js');
      pics[st] = solid(d); }
    if (pics[1] && pics[2] && !(pics[1] < pics[2])) say(out, 'error', `The ${id}'s footings (stage 1) cover as much as its half-raised walls (stage 2).`, 'src/view/buildart.js');
    // a new tier on the standing building, at every tier and stage
    for (let t = 2; t <= (H.ROOMS[id] ? H.maxTier(id) : 1); t++) for (let st = 1; st <= 4; st++){ let r; try { r = paint(Object.assign({}, base, {tier: t - 1, retier: st})); } catch (e){ say(out, 'error', `The ${id}'s tier ${t} going on (stage ${st}) could not be painted: ${e.message}`, 'src/view/buildart.js'); continue; }
      const d = px(r), plain = px(paint(Object.assign({}, base, {tier: t - 1})));
      if (!d || hashOf(d) === hashOf(plain)) say(out, 'error', `The ${id}'s tier ${t} going on (stage ${st}) looks just like the standing building: no scaffolding or materials.`, 'src/view/buildart.js');
      else if (same(d, plain) < .55) say(out, 'error', `The ${id}'s tier ${t} going on (stage ${st}) is drawn like a rebuild from the ground (${Math.round(same(d, plain)*100)}% of it the standing building).`, 'src/view/buildart.js'); } }
  say(out, 'info', `Rooms painted at every stage and tier: ${tally.rooms}; pictures ${tally.pictures}.`, 'src/view/buildart.js');
  return out; }

export async function live(){
  const out = [], HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), PT = await imp('src/sim/path.js'), S = await imp('src/view/buildsite.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let jobs = 0, poses = new Set();
  const heights = {};
  for (const [room, re] of [['forge', false], ['chapel', false], ['archive', false], ['tavern', true]]) for (let st = 1; st <= 4; st++){
    const g = GU.newGuild(); g.rooms = Object.assign({}, g.rooms, {barracks: 1, tavern: 1}); g.realm.rank = 'C'; if (!re) g.rooms[room] = 0; else g.rooms[room] = 1;
    g.project = {room, tier: re ? 2 : 1, days: 8, done: (st - .5)*2, craftsmen: true, startDay: 0, objectives: []};
    let h; try { h = new HM.HallMap(); h.sync(g, new Set()); } catch (e){ say(out, 'error', `Could not lay out the Quarter with the ${room} at stage ${st}: ${e.message}`, 'src/view/hallmap.js'); continue; }
    const where = `the ${room}${re ? '\'s new tier' : ''} at stage ${st}`, d = h.L.d, B = h.L.bld.find(b => b.id === room);
    if (!h.site || h.site.stage !== st) { say(out, 'error', `The Quarter reads ${where} as stage ${h.site && h.site.stage}.`, 'src/view/hallmap.js'); continue; }
    const objs = h.siteObjs || []; if (objs.length < 2) say(out, 'error', `${where}: only ${objs.length} things on the plot.`, 'src/view/hallmap.js siteDress');
    for (const [dx, dy, sx, sy] of B.doors || []) for (let k = -1; k <= 2; k++){ const x = dx + sx*k, y = dy + sy*k; if (objs.some(o => o.x === x && o.y === y)) say(out, 'error', `${where}: a ${objs.find(o => o.x === x && o.y === y).type} stands in its doorway.`, 'src/view/hallmap.js siteDress'); }
    const R = h.L.rooms[room], door = B.doors[0]; if (door){ const p = PT.findPath(d, door[0] + door[2]*2 + .5, door[1] + door[3]*2 + .5, Math.floor(R.x + R.w/2) + .5, Math.floor(R.y + R.h/2) + .5); if (!p) say(out, 'error', `${where}: its inside cannot be reached from its door.`, 'src/view/hallmap.js siteDress'); }
    if (!re){ let back = 0, front = 0; for (let y = B.y; y < B.y + B.h; y++) for (let x = B.x; x < B.x + B.w; x++){ const i = y*d.W + x; if (d.tiles[i] !== 0) continue; const v = d.stand && d.stand.get(i), fr = y === B.y + B.h - 1 || x === B.x + B.w - 1;
        if (st <= 2){ if (!v) { say(out, 'error', `${where}: a wall cell (${x}, ${y}) stands at full height at the usual zoom.`, 'src/view/hallmap.js closeUp'); continue; } if (fr) front = Math.max(front, v); else back = Math.max(back, v); }
        else if (v) say(out, 'error', `${where}: a wall cell still stands low though the walls are up.`, 'src/view/hallmap.js closeUp'); }
      if (st <= 2){ heights[room] = heights[room] || {}; heights[room][st] = back; if (front > 14) say(out, 'error', `${where}: its front walls stand ${front} px, higher than the cut (14).`, 'src/view/hallmap.js closeUp'); if (back >= 44) say(out, 'error', `${where}: its back walls are already up.`, 'src/view/hallmap.js closeUp'); } }
    if (!re){ const bad = bareFaults(h, room); if (!bad) say(out, 'error', `${where}: the room is not laid out as being raised (setup).`, 'src/view/hallmap.js');
      else if (bad.length) say(out, 'error', `${where}: drawn furnished before it is finished (${[...new Set(bad)].slice(0, 6).join(', ')}).`, 'src/view/hallrooms.js hangWalls'); }
    else if (!(h.L.d.deco || []).some(q => q.c >= B.x && q.c < B.x + B.w && q.r >= B.y && q.r < B.y + B.h)) say(out, 'error', `${where}: a new tier on the standing building took down what hung on its walls.`, 'src/view/hallrooms.js hangWalls');
    for (let n = 0; n < 24; n++){ const w = {id: 'x' + n, x: R.x + 1.5, y: R.y + 1.5}; const j = h.siteJob(w); if (!j) continue; jobs++; poses.add(j.then ? 'haul' : j.pose);
      if (j.act !== 'build') say(out, 'error', `${where}: a builder's job is "${j.act}", not building.`, 'src/view/hallmap.js siteJob');
      if (j.site !== room) continue;      /* (a mason at another works, Alastair's house going up beside it, is at that one's own stage: he was read as sawing at the archive's half-raised walls, 447) */
      if (!S.SITE_WORK[re ? 're' : st].some(([p]) => p === (j.then ? 'haul' : j.pose)) && j.pose !== 'mallet') say(out, 'warn', `${where}: a builder works in "${j.pose}", not one of the stage's poses.`, 'src/view/hallmap.js siteJob'); } }
  // the Treasury's wings and the founders' memorial, raised by the masons by the same stages (the user, 11 Nov)
  { const TR = await imp('src/sim/treasury.js'), HG = await imp('src/sim/hallgrid.js'); const seen = {wing: new Set(), memorial: new Set()};
    for (let st = 1; st <= 4; st++){ const g = GU.newGuild(); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = Math.min(3, H.maxTier(id)); g.realm.rank = 'B';
      const hr = Math.floor((g.clock || 0)/(H.DAY/24)), T = TR.fixTreasury(g), start = hr - Math.round((st - .5)/4*100);
      T.wings = {library: {start, until: start + 100, done: null}}; T.memorial = {start, until: start + 100, done: null};
      let h; try { h = new HM.HallMap(); h.sync(g, new Set()); } catch (e){ say(out, 'error', `Could not lay out the Quarter with a wing and the memorial at stage ${st}: ${e.message}`, 'src/view/hallmap.js'); continue; }
      for (const k of ['library', 'memorial']){ const S = (h.sites || []).find(s => s.room === k); if (!S || S.stage !== st){ say(out, 'error', `The ${k} is read at stage ${S && S.stage}, not ${st}.`, 'src/view/buildsite.js sitesOf'); continue; }
        const objs = (h.siteObjs || []).filter(o => o.siteId === k); if (!objs.length) say(out, 'error', `The ${k} at stage ${st} has nothing on its plot.`, 'src/view/hallmap.js siteDress');
        seen[k === 'library' ? 'wing' : 'memorial'].add(objs.map(o => o.type).sort().join()); }
      { const bad = bareFaults(h, 'library'); if (!bad) say(out, 'error', `The library wing at stage ${st} is not laid out as being raised (setup).`, 'src/view/hallmap.js'); else if (bad.length) say(out, 'error', `The library wing at stage ${st} is drawn furnished before it is finished (${[...new Set(bad)].slice(0, 6).join(', ')}).`, 'src/view/hallrooms.js hangWalls'); }
      const wb = (h.closed || []).find(b => b.id === 'library'); if (!wb || wb.spec.stage !== st) say(out, 'error', `The library wing is painted at stage ${wb && wb.spec.stage}, not ${st}.`, 'src/view/hallmap.js closeUp');
      const M = HG.memorialPlot(); if ((h.L.d.props || []).some(p => !p.r3 && /^f_scaffold$/.test(p.type) && Math.floor(p.x) >= M.x && Math.floor(p.x) < M.x + 2 && Math.floor(p.y) >= M.y && Math.floor(p.y) < M.y + 3)) say(out, 'error', `The memorial's old flat scaffold sprite still shows at stage ${st}.`, 'src/view/hallmap.js siteDress');
      let n = 0; for (let k = 0; k < 20; k++){ const j = h.siteJob({id: 'm' + k, x: 40, y: 40}); if (j && (j.site === 'library' || j.site === 'memorial')) n++; } if (!n) say(out, 'error', `No mason finds work at the wing or the memorial at stage ${st}.`, 'src/view/hallmap.js siteJob'); }
    for (const k of ['wing', 'memorial']) if (seen[k].size < 3) say(out, 'error', `The ${k}'s plot looks the same at several stages (${seen[k].size} different of 4).`, 'src/view/buildsite.js'); }
  for (const [room, H2] of Object.entries(heights)) if (H2[1] != null && H2[2] != null && !(H2[1] < H2[2])) say(out, 'error', `The ${room}'s footings stand ${H2[1]} px at the usual zoom, no lower than its half-raised walls (${H2[2]} px).`, 'src/view/hallmap.js closeUp');
  if (!jobs) say(out, 'error', 'No builder finds work at a site.', 'src/view/hallmap.js siteJob');
  for (const p of ['mallet', 'haul', 'hoist', 'saw']) if (!poses.has(p)) say(out, 'warn', `No builder was seen at "${p}" in the sample.`, 'src/view/hallmap.js siteJob');
  Date.now = now0;
  say(out, 'info', `Sites laid out: 16; builders' jobs ${jobs}, poses ${[...poses].join(', ')}.`, 'src/view/hallmap.js');
  return out; }

/* the canary (iq-m5-337c): the forge at stage 4 with its walls hung as the old code hung them (as if built) must be caught */
export async function canary(){ const HM = await imp('src/view/hallmap.js'), GU = await imp('src/sim/guild.js'), HR = await imp('src/view/hallrooms.js');
  const now0 = Date.now; Date.now = () => 1.7e12;
  try { const g = GU.newGuild(); g.rooms = Object.assign({}, g.rooms, {barracks: 1, tavern: 1, forge: 0}); g.realm.rank = 'C';
    g.project = {room: 'forge', tier: 1, days: 8, done: 7, craftsmen: true, startDay: 0, objectives: []};
    const h = new HM.HallMap(); h.sync(g, new Set()); const B = h.L.bld.find(b => b.id === 'forge'), clean = bareFaults(h, 'forge');
    if (!clean || clean.length) return false;
    HR.hangWalls(h.L.d, Object.assign({}, B, {state: 'built'}), 1); const bad = bareFaults(h, 'forge');
    return !!(bad && bad.length); } finally { Date.now = now0; } }

if (import.meta.url === 'file://' + process.argv[1]){ const r = [...await data(), ...await world(), ...await live()]; for (const f of r) console.log(f.sev, f.text); }
