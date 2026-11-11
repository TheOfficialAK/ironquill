// The fen's and the Cinder Reach's working country round their towns and past their road scenes' edges, the policing's pass
// (iq-m5-209; the user's answer (9) of 11 Nov: "dress the fen (Gloamfen) and the Cinder Reach, still the barest ground").
//   towns   each fen and Cinder place lays its outskirts (view/outskirts209.js): fen work (peat banks and stacks, withy
//           fences, eel traps) only round a fen place, the old workings (spoil heaps, slag tips, adits, fallen headframes,
//           rails) only round a Cinder place; never inside the walls or a village's core, on a street or a road out, on
//           water (an eel trap at its edge, no further); every piece a catalogue entry; laid the same twice; no other
//           place touched
//   scenes  a road scene in the fen or the ash lays its pieces (src/world/scenedress209.js) only out on the margin past the
//           scene's edge (no cell the scene is played on), off the way the road and a stream run on out, never in
//           another country's scene; the same twice; and the sim never reads them (only sceneDress's d.vobjs carries them)
import { F, read } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const FEN = new Set(['peatbank', 'peatstack', 'withyfence', 'eeltrap']), ASH = new Set(['spoilheap', 'slagheap', 'oldadit', 'fallenframe', 'f_orecart', 'rails']);

export async function world({quick = false} = {}){
  const out = [], err = (t, w) => out.push(F('error', 'outskirts', t, w)), at0 = 'src/view/outskirts209.js', at1 = 'src/world/scenedress209.js';
  const undo = stubCanvas();
  try {
    const CM = await imp('src/view/citymap.js'), C = await imp('src/world/catalogue.js'), W0 = await imp('src/sim/world.js'), O = await imp(at0);
    const places = quick ? ['fenwick', 'ashby'] : ['reedmarsh', 'fenwick', 'cinderhold', 'ashby'], counts = [];
    for (const id of places){ const L = CM.buildCity(id), d = L.d, P = W0.PLACES.find(p => p.id === id), fen = P.region === 'gloamfen', got = (L.outskirts || {pieces: []}).pieces, c = {};
      if (!got.length) err(`${P.name} lays no working country round it.`, at0);
      const core = L.inner, wall = L.walled;
      for (const [k, x, y] of got){ c[k] = (c[k] || 0) + 1; const E = C.CATALOGUE[k];
        if (k !== 'rails' && !E) err(`${P.name}: "${k}" laid round the town has no catalogue entry.`, at0);
        if (fen ? !FEN.has(k) : !ASH.has(k)) err(`${P.name}: a ${k} laid round a ${fen ? 'fen' : 'Cinder'} place.`, at0);
        const i = y*d.W + x; if (L.street[i]) err(`${P.name}: a ${k} at (${x}, ${y}) on a street.`, at0);
        if (!wall && core && x >= core[0] - 6 && x < core[2] + 6 && y >= core[1] - 6 && y < core[3] + 6) err(`${P.name}: a ${k} at (${x}, ${y}) inside the village's core.`, at0);
        if (k !== 'eeltrap' && k !== 'rails' && d.tiles[i] === 2) err(`${P.name}: a ${k} at (${x}, ${y}) in the water.`, at0); }
      const again = (CM.buildCity(id).outskirts || {pieces: []}).pieces; if (JSON.stringify(again) !== JSON.stringify(got)) err(`${P.name}'s outskirts laid twice come out different (seed by place and cell, never by chance).`, at0);
      counts.push(`${P.name} ${Object.entries(c).map(([k, v]) => `${k} ${v}`).join(', ')}`); }
    // a place of neither country lays none
    { const L = CM.buildCity('millbrook'); if ((L.outskirts || {pieces: []}).pieces.length) err('Millbrook (the Heartland) lays the fen\'s or the Reach\'s working country.', at0); }
    // the road scenes
    const S = await imp('src/sim/scene.js'), SD = await imp(at1), sc = [];
    for (const [land, kind] of [[{terrain: 'marsh', region: 'gloamfen'}, 'fen'], [{terrain: 'ash', region: 'cinder'}, 'ash'], [{terrain: 'farm', region: 'heartland'}, null]]) for (const map of quick ? ['road'] : ['road', 'woods', 'camp', 'ford', 'bridge', 'ferry']){
      const d = S.buildArea(4242, map, land), v = S.sceneDress('ambush', d), mine = v.filter(o => o.margin), again = SD.countryDress(S.buildArea(4242, map, land));
      if (!kind){ if (mine.length) err(`A ${map} scene in the Heartland lays the fen's or the Reach's working country.`, at1); continue; }
      if (!mine.length) err(`A ${map} scene in the ${kind === 'fen' ? 'fen' : 'Cinder Reach'} lays nothing past its edge.`, at1);
      for (const o of mine){ for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) if (x >= 0 && y >= 0 && x < d.W && y < d.H) err(`A ${map} scene's ${o.type} stands on a cell the scene is played on (${x}, ${y}).`, at1);
        if ((kind === 'fen' ? !FEN.has(o.type) : !ASH.has(o.type)) || !C.CATALOGUE[o.type]) err(`A ${map} scene in the ${kind} lays a ${o.type}.`, at1); }
      if (JSON.stringify(again) !== JSON.stringify(mine)) err(`A ${map} scene's working country laid twice comes out different.`, at1);
      sc.push(`${kind} ${map} ${mine.length}`); }
    // the sim never reads them
    for (const f of ['src/sim/run.js', 'src/sim/scene.js']){ const t = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); if (/\.vobjs\b(?!\s*=)/.test(t.replace(/d\.vobjs = sceneDress/g, ''))) err(`${f} reads a scene's view-only things (d.vobjs).`, f); }
    if (O.OUTSKIRTS209.on !== true || SD.SCENEDRESS209.on !== true) err('The fen\'s and the Reach\'s working country is switched off.', at0);
    out.push(F('info', 'outskirts', `Round the towns: ${counts.join('; ')}. Past the scenes' edges: ${sc.join(', ')}.`, at0));
  } finally { undo(); }
  return out;
}
