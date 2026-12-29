/* Steady figures (iq-m5-083, the user, 3 Nov: "Characters seem to be glitchy and flicker when in town amongst others when
   trying to walk past or when standing next to others"). Watched frame by frame (tools/flicker83.cjs), the flicker had
   three roots, each a thing the drawing read straight from a position the crowd nudges:
   - the pose: anyone moved by a hair this frame was drawn mid-stride, so a person stood in a crowd and nudged aside
     every other frame swapped between a step and standing still thirty times a second; now a figure is drawn walking by
     its smoothed speed, with a gap between starting and stopping (gaitOf);
   - the facing: a walker heading nearly straight up or down the screen turned left and right with every cell of its
     path, and anyone stepping aside turned to face the way they were pushed; now a walker turns only when its way has
     a real sideways part (turnTo), and a step aside keeps the facing (view/crowd.js give);
   - the order drawn: two people side by side, their depths a hair apart and nudged back and forth, swapped who stood in
     front every frame; now a figure's depth follows its true depth with a little slack, and a tie goes by who it is
     (depthOf).
   A walker held up by someone stepped into them on one frame and was pulled back out on the next (the crowd steps thirty
   times a second, view/crowd.js): the drawn place keeps a thirtieth of a tile of play (posOf), so that never shows; a
   walker wavering left and right round someone now holds its side, and one getting nowhere stops or slips past.
   Purely the view's: nothing here reaches the sim. */

export const STEADY = {on: true, go: .45, stop: .18, tau: .1, slack: .1, turn: .35, play: .03};
const ST = new WeakMap();
const idk = id => { let h = 7; for (const ch of String(id)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return (h % 997)/997; };
const st = e => { let s = ST.get(e); if (!s){ s = {v: 0, walk: null, x: e.x, y: e.y, t: null, k: null, id: idk(e.id), dx: null, dy: null}; ST.set(e, s); } return s; };

/* where e is drawn: its place, followed with STEADY.play of slack (a thirtieth of a tile, under half a pixel at the usual
   zoom), so a nudge back and forth smaller than that never shows; a jump (a door, a seat, "simply there") at once */
export function posOf(e, x, y){
  if (!STEADY.on) return [x, y];
  const s = st(e), p = STEADY.play; if (s.dx == null || Math.abs(x - s.dx) + Math.abs(y - s.dy) > .6 || e.glide){ s.dx = x; s.dy = y; return [x, y]; }
  const ox = x - s.dx, oy = y - s.dy, l = Math.hypot(ox, oy); if (l > p){ const k = (l - p)/l; s.dx += ox*k; s.dy += oy*k; }
  return [s.dx, s.dy];
}

/* leaning in to use a piece of furniture (iq-m5-155, src/world/uses.js): once at their work, a user is drawn eased a
   little towards the piece (its lean, a few tenths of a tile), so the hands meet it: on the anvil, in the basin, on the
   windlass; back on their own spot as they turn to go. Drawn only: where they stand (and every check on it) is unchanged */
export function leanOf(e, now){
  const L = useLean(e);
  const s = st(e), dt = s.lt == null ? 0 : Math.max(0, Math.min(.1, now - s.lt)); s.lt = now; if (!s.lean) s.lean = [0, 0];
  const tx = L ? L[0] : 0, ty = L ? L[1] : 0, k = Math.min(1, dt*5);
  s.lean[0] += (tx - s.lean[0])*k; s.lean[1] += (ty - s.lean[1])*k; return s.lean; }
/* the lean e is at a piece of furniture with (towards it), or null: walking, seated or at nothing */
export function useLean(e){
  const J = e.task || (e.job && !(e.path && e.path.length) ? e.job : null), L = (J && J.lean) || e.useLean || null;
  return L && !(e.path && e.path.length || e.glide || e.seated) && (L[0] || L[1]) ? L : null; }
/* the depth a person at a piece of furniture is drawn at (iq-m5-161, the user, 7 Nov: "ensure that the object itself
   doesn't appear ON TOP of the person"). A 3D piece is drawn in the order of the front-most cell of its footprint under
   each column of the screen (view/propart.js strips; a piece of two cells as one image at its front-most cell), so a
   user standing on the near side of a long piece (a trough, a counter, a hitch rail) is level with it: their own cell's
   middle is the piece's key for that column. Before, their depth came from where they were drawn, eased .3 of a tile
   towards the piece (their lean) and followed with a little slack (depthOf), and both took them behind it, so the
   trough was drawn over the person washing at it. Now a user's depth is the cell they stand on: on the near side of
   the piece (it lies up the screen from them, their lean towards -x or -y) a hair in front of everything of it there
   (USE_DEPTH.near), on the far side (behind it) a hair behind their own cell, so only what truly stands in front of them
   covers them; anything else in front of them stands at least a cell nearer (a key a whole step on) and still does.
   raw: the depth they would have had; (x, y) where they stand (not the lean) */
export const USE_DEPTH = {near: .02, far: .005};
export function useKey(e, x, y, raw){
  const L = useLean(e); if (!L) return raw; const c = Math.floor(x) + Math.floor(y) + 1, s = L[0] + L[1];
  return s < 0 ? Math.max(raw, c + USE_DEPTH.near) : s > 0 ? Math.min(raw, c - USE_DEPTH.far) : raw; }
/* whether e is drawn walking (true) or standing (false): by its speed over the last tenth of a second, starting to walk
   past STEADY.go tiles a second and stopping under STEADY.stop; a walker with a path of its own (e.path) or stepping
   aside (e._shuf, view/crowd.js) walks; one seated, gliding onto a seat or held at its work stands. raw: the old test
   (moved a hair this frame), used the first time a figure is seen */
export function gaitOf(e, now, raw){
  if (!STEADY.on) return raw;
  const s = st(e);
  if (s.t == null || now - s.t > .5){ s.t = now; s.x = e.x; s.y = e.y; s.v = raw ? 1 : 0; s.walk = !!raw; return s.walk; }
  const dt = now - s.t; if (dt > 1e-4){ const v = Math.hypot(e.x - s.x, e.y - s.y)/dt, k = Math.min(1, dt/STEADY.tau); s.v += (v - s.v)*k; s.t = now; s.x = e.x; s.y = e.y; }
  if (e.seated || e.task || e.perfAt) return (s.walk = false);
  if (s.v >= STEADY.stop || s.mv == null) s.mv = now;
  const wants = ((e.path && e.path.length > 0) || e._shuf > 0) && !(e.team != null && now - s.mv > .5);      // (one of a road scene's people who has arrived keeps the last step of the way in the sim: stood there, not walking on the spot)
  if (s.walk){ if (s.v < STEADY.stop && !wants) s.walk = false; }
  else if (s.v > STEADY.go || (wants && s.v > STEADY.stop)) s.walk = true;
  return s.walk;
}
/* the depth e is drawn at: its true depth (raw) followed with STEADY.slack of play, so a hair's nudge back and forth
   never swaps it with a neighbour, and a tie between two broken by who they are */
export function depthOf(e, raw){
  if (!STEADY.on) return raw;
  const s = st(e); if (s.k == null || Math.abs(raw - s.k) > 1) s.k = raw;
  else if (raw > s.k + STEADY.slack) s.k = raw - STEADY.slack; else if (raw < s.k - STEADY.slack) s.k = raw + STEADY.slack;
  return s.k + s.id*1e-3;
}
/* a walker's facing from its step (dx, dy in tiles): turned only when the step goes across the screen enough to see
   (its sideways part, dx - dy, at least STEADY.turn of its up-and-down part, dx + dy); otherwise as it was */
export function turnTo(w, dx, dy){
  const sx = dx - dy, sy = dx + dy;
  if (!w.facing || !STEADY.on || Math.abs(sx) > STEADY.turn*Math.abs(sy)) w.facing = sx >= 0 ? 1 : -1;
}

/* A piece's place in the draw order (iq-m5-341, the user, 29 Nov, of the great hall at dinner: "the drawing order position
   of that small table is not right"). A one- or two-cell 3D thing is drawn as one image at the depth of its nearest
   cell (pieceKey); a longer one in upright strips half a cell wide, each at the depth of the nearest cell under it
   (stripKey, as view/propart.js cuts them). A two-cell piece's far cell is the half that reaches behind: a long piece's
   strip beside that far cell, or a one-cell thing there, stands at the same depth as the two-cell piece's near cell, and
   the sort left the two in the order they happened to be listed (the family's side table, listed after the high table,
   was drawn over the high table's end). A two-cell piece now goes a hair first (PIECE.tie) against whatever ties with
   it, so what stands beside its far cell is seen in front. Seats and beds take the same key (world/seats.js,
   view/bedlay.js), so their sitters and sleepers keep their order against it. */
export const PIECE = {tie: .004};      /* (tie: the canary of tools/police/depth341.mjs sets it to 0) */
export const pieceKey = (x, y, w, h, dk) => x + y + w + h - 1 - .01 - (w + h === 3 ? PIECE.tie : 0) + (dk || 0);
/* a strip's depth, relative to the piece's own corner: k the strip's half-cell column (screen x over TW, from the
   piece's corner), fw by fh its footprint */
export function stripKey(fw, fh, k){ k = Math.max(-fh, Math.min(fw - 1, k)); let best = -1e9;
  for (const d of [k, k + 1]){ const j = Math.min(fh - 1, fw - 1 - d); if (j >= Math.max(0, -d)) best = Math.max(best, 2*j + d); }
  return (best < -1e8 ? fw + fh - 2 : best) + 1; }
/* A long feast board or bench drawn in two-cell sections (412; the user, 19 Dec, of the great hall: 16 FPS, 4,000 drawing
   calls, the long tables cut into a strip for every half cell of the screen, each its own call wherever anything else
   sorts between two strips). Such a piece is painted whole (view/propart.js modelPix, so no seam shows between its
   sections) and its pixels shared out by the cell of the piece each one shows; each section is then one image at the
   depth of a two-cell piece (pieceKey), the order the depth check already holds two-cell pieces to. Two cells is the
   longest section that keeps a diner on the far bench behind the board and one on the near bench in front of it (the
   far bench's places and the near bench's sit a cell either side of the board). The places on such a bench take their
   section's depth (world/seats.js), so a diner is always drawn after the section they sit on. Returns each section
   [dx, dy, w, h] of a piece fw x fh cut every s cells along its long side */
export function segRects(fw, fh, s){ const out = [], along = fh > fw, n = along ? fh : fw;
  for (let a = 0; a < n; a += s){ const l = Math.min(s, n - a); out.push(along ? [0, a, fw, l] : [a, 0, l, fh]); }
  return out; }
/* the section of such a piece at (x, y) (a cell of it): [x0, y0, w, h] in the map's cells */
export function segAt(px, py, fw, fh, s, x, y){ const along = fh > fw, a = Math.floor(along ? y - py : x - px), a0 = Math.max(0, a - (a % s)), n = along ? fh : fw, l = Math.min(s, n - a0);
  return along ? [px, py + a0, fw, l] : [px + a0, py, l, fh]; }
/* which pieces are drawn in sections, and how long each is (0: none). PIECE_SEG.on off: the long strips as before */
export const PIECE_SEG = {on: true, n: 2, re: /^(feasttable|feastbench)\d$/};
export const segN = (type, w, h) => PIECE_SEG.on && w + h > 3 && PIECE_SEG.re.test(type) ? PIECE_SEG.n : 0;
/* where a section of such a piece is drawn (414; the user, 20 Dec, of the great hall on his iPhone: "how does it even look
   close to right"): a section's ox, oy are from the piece's own cell, as the whole picture's are (view/propart.js
   modelPix), so a section is laid at the cell's screen point plus its own offset. 412 laid it at the whole picture's
   corner plus its offset, the picture's offset counted twice: every board and bench drawn a long way up and to the left
   of its cells, over the runner and the next row, while its shadow and its diners stayed where they belong. X, Y: where
   the whole picture would be drawn (the cell's point plus B.ox, B.oy). SEG_XY.fix off: as 412 drew them */
export const SEG_XY = {fix: true};
export const segXY = (X, Y, B, sg) => SEG_XY.fix ? [X - B.ox + sg.ox, Y - B.oy + sg.oy] : [X + sg.ox, Y + sg.oy];

// two people side by side at a hair's depth from each other keep one order, by who they are, so neither flickers in front
// of the other as they shuffle (the anti-flicker probe, tools/flicker215.cjs, iq-m5-215); people further apart than
// DEPTH_TIE in depth are drawn by their depth as always. View only
const DEPTH_TIE = .2;
/* And never past a piece (437, the user of Alastair at the high table): the places were changed whatever stood between them,
   so whoever walked by behind the high seat sent him to their own place in the order, behind his chair, until they had
   passed. 435 keeps whoever sits or lies at their own place; now nobody on their feet either is taken across a piece that
   overlaps them on the screen (a table, a stall, a well). TIE.pieces false for the canary of tools/police/tie437.mjs */
export const TIE = {pieces: true, seated: true};
const bodyBox = m => { const w = Math.max(6, (m.box[2] - m.x - 6)/3); return [m.x - w, m.y - 3.6*w, m.x + w, m.y + 4]; };
const meets = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const RANK = new WeakMap(); let RF = 0;      // each person's place in the order the last time they were drawn
export function peopleOrder(D){
  { const P = []; for (let i = 0; i < D.length; i++){ const q = D[i][3]; if (q && q.u && !q.cover && !(TIE.pieces && q.laid)) P.push(i); }      // (the people in the order, whatever lies between them; never one in a bed or on a seat, who keeps exactly their place just after it: with a full hall asleep, sleepers level with each other rooms apart changed places and were drawn before their own beds, iq-m5-435)
    // every two people within DEPTH_TIE of each other drawn by who they are, wherever anyone else stands (iq-m5-320; the full
    // tier's probe: the old runs, cut at twice DEPTH_TIE deep, put two such people in different runs one frame and the same
    // run the next, and a third walking near could slip between them, so hens and townsfolk shuffling side by side swapped
    // and swapped back). Within each run of people no more than DEPTH_TIE apart in turn, the next drawn is the shallowest
    // whom nobody still to be drawn within DEPTH_TIE of them precedes by who they are: those pairs always by who they are,
    // everyone else as near their depth as that allows
    const idOf = e => String(e[3].u.id);
    for (let j = 0; j < P.length;){ let k = j; while (k + 1 < P.length && D[P[k + 1]][0] - D[P[k]][0] < DEPTH_TIE) k++;
      if (k > j){ const idx = P.slice(j, k + 1), E = idx.map(i => D[i]), n = E.length, done = new Uint8Array(n), ids = E.map(idOf), out = [];
        // where each may stand among the pieces between them: after the last behind them that they overlap (lo), before the
        // first in front (hi). Two are held apart by a piece only when one's hi comes before the other's lo, so somebody else
        // brushing a stall near by never changes which of two is in front (they flickered, the probe of 27 Dec)
        const lo = new Array(n).fill(-1), hi = new Array(n).fill(Infinity);
        if (TIE.pieces && idx[n - 1] - idx[0] >= n){ const B = E.map(e => e[3].box ? bodyBox(e[3]) : null);
          for (let i = idx[0] + 1; i < idx[n - 1]; i++){ const it = D[i], b = it[3] && it[3].u ? null : it[3] && it[3].ob || it[2];      /* (a building's strip by its own width, never the whole building's) */ if (!b) continue;
            for (let c = 0; c < n; c++) if (B[c] && meets(B[c], b)){ if (idx[c] > i) lo[c] = i; else if (hi[c] === Infinity) hi[c] = i; } } }
        // of two within DEPTH_TIE: as they were drawn the last time both were, else by who they are, unless a piece holds them
        // the other way; so once a stall has put one in front, stepping clear of it never puts them back
        const R = E.map(e => RANK.get(e[3].u)), was = (a, b) => R[a] && R[b] && R[a].f === R[b].f ? R[a].r < R[b].r : ids[a] < ids[b];
        const first = (a, b) => hi[a] <= lo[b] || !(hi[b] <= lo[a]) && was(a, b);
        for (let s2 = 0; s2 < n; s2++){ let pick = -1;
          for (let c = 0; c < n && pick < 0; c++){ if (done[c]) continue; let ok = true;
            for (let m = c - 1; m >= 0 && ok; m--) if (!done[m] && (E[c][0] - E[m][0] < DEPTH_TIE ? first(m, c) : hi[m] <= lo[c])) ok = false;
            for (let m = c + 1; m < n && ok && E[m][0] - E[c][0] < DEPTH_TIE; m++) if (!done[m] && first(m, c)) ok = false;
            if (ok) pick = c; }
          if (pick < 0) pick = done.indexOf(0); done[pick] = 1; out.push(pick); }
        // each in turn in the next of their places, moved only as far as the pieces ask
        const cap = new Array(n); for (let q = n - 1, m = Infinity; q >= 0; q--) cap[q] = m = Math.min(m, hi[out[q]]);
        let fl = -1, w = idx[0], z = idx[0]; const span = D.slice(idx[0], idx[n - 1] + 1), own = new Set(idx);
        for (let q = 0; q < n; q++){ fl = Math.max(fl, lo[out[q]]); const at = Math.min(Math.max(idx[q], fl + .5), cap[q] - .5);
          for (; z < at && z <= idx[n - 1]; z++) if (!own.has(z)) D[w++] = span[z - idx[0]];
          D[w++] = E[out[q]]; }
        for (; z <= idx[n - 1]; z++) if (!own.has(z)) D[w++] = span[z - idx[0]]; }
      j = k + 1; }
    if (TIE.pieces){ if (TIE.seated) bySitters(D); RF++; for (let i = 0; i < D.length; i++){ const q = D[i][3]; if (q && q.u && !q.cover && typeof q.u === 'object') RANK.set(q.u, {f: RF, r: i}); } } }
  return D; }
/* And beside somebody sitting down, sat or getting up (445; the anti-flicker probe of 27 Dec, two townsfolk by a stall): whoever
   is on a seat keeps exactly their place against it, so anyone on their feet within DEPTH_TIE of them went by a hair's depth
   and by who they are in turn as the sitter slid on or off, in front, behind and in front again within a second. The one on
   their feet now stays the side of the sitter they were last drawn, as two on their feet do; the sitter never moves, and
   nobody is taken past a piece that overlaps them or past anybody else */
function bySitters(D){
  for (let i = 0; i < D.length; i++){ const S = D[i][3]; if (!S || !S.u || !S.laid || S.cover || !S.box) continue; const RS = RANK.get(S.u); if (!RS || RS.f !== RF) continue; const bs = bodyBox(S);
    for (const step of [-1, 1]) for (let j = i + step; j >= 0 && j < D.length && Math.abs(D[j][0] - D[i][0]) < DEPTH_TIE; j += step){ const q = D[j][3]; if (!q || !q.u || q.cover){ continue; } if (q.laid || !q.box) break;
      const R = RANK.get(q.u), b = bodyBox(q); if (!R || R.f !== RF || (R.r < RS.r) === (j < i) || !meets(b, bs)) break;
      let ok = true; for (let m = j - step; m !== i && ok; m -= step){ const it = D[m], o = it[3] && it[3].ob || it[2]; if (o && meets(b, o)) ok = false; } if (!ok) break;
      const e = D[j]; D.splice(j, 1); D.splice(i, 0, e); i -= step < 0 ? 1 : -1; break; } } }
