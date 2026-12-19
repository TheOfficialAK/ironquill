/* IRON AND BRASS (the owner's pick of the menu looks, 14 Dec: "Iron and brass"): the menus' frames drawn in code, in
   place of the atlas's slate and plate. Dark iron plates with a bevel, chamfered corners (never a straight cut) and
   brass rivets on the large frames; a main action a brass button; a chosen tab in dark brass.
   The palette (also the menus' text colours, view files): IRON, the frames and wells; BRASS, the metal; ON_BRASS, letters
   on a brass button. Only the look changes: what a frame holds and where it sits are as before.
   (412, the user 19 Dec: "black on yellow is weird as well") a main action is no longer flat yellow with black letters: a
   dark bronze face inside a bright brass rim, lit along its top edge, with light parchment letters (about 7.5 to 1 on the
   face; every menu text at least 4.5 to 1 on its panel, checked by tools/uiaudit.cjs). */
export const IRON = {bg: '#101216', sheet: '#1b1e24', edge: '#08090b', hi: '#3a404c', lo: '#121418', plate: '#2c313a', plateHi: '#3e4552', plateLo: '#1f2329',
  row: '#252a32', rowDim: '#181b20', rule: '#3a404c', well: '#0e1013', nav: '#0b0c0f'};
export const BRASS = {fill: '#d9a441', hi: '#ecc066', lo: '#8a6526', edge: '#241a08', dark: '#3a2f1a', rivet: '#e2b04a', rivetLo: '#6a4c1c',
  rim: '#c8963a', face: '#5a4422', faceLo: '#3e2e14'};      // (412) the brass button: its rim, its bronze face and the face's shadowed foot
export const ON_BRASS = '#f6e7c4';      // (412) letters on a brass button: light parchment, 7.5 to 1 on its face
export const INK = '#22180a';      // (dark letters, kept for anything still drawn on bright brass; no menu button since 412)
const R = Math.round;
/* a chamfered block: the edge colour all round with the corners cut, then the face inside it */
function block(g, x, y, w, h, edge, face){
  g.fillStyle = edge; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = face; g.fillRect(x + 2, y + 1, w - 4, h - 2); g.fillRect(x + 1, y + 2, w - 2, h - 4); }
function rivet(g, x, y){ g.fillStyle = BRASS.rivetLo; g.fillRect(x, y + 1, 3, 1); g.fillRect(x + 1, y, 1, 3); g.fillStyle = BRASS.rivet; g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x, y + 1, 1, 1); g.fillRect(x + 1, y, 1, 1); }
/* kind: 'slate' a panel (a sheet, a card, a box in it), 'plate' an iron button, chip or tab, 'brass' a main action,
   'tabOn' the chosen tab, 'nav' the tab bar, 'head' a sheet's title plate */
export function ironFrame(g, kind, x, y, w, h){
  x = R(x); y = R(y); w = R(w); h = R(h); if (w <= 0 || h <= 0) return;
  if (w < 5 || h < 5){ g.fillStyle = kind === 'brass' ? BRASS.face : IRON.plate; g.fillRect(x, y, w, h); return; }
  if (kind === 'brass'){      // (412) the brass button: a dark edge, a brass rim all round, the bronze face lit at its top and shadowed at its foot
    block(g, x, y, w, h, BRASS.edge, BRASS.rim); g.fillStyle = BRASS.face; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    g.fillStyle = BRASS.hi; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = BRASS.lo; g.fillRect(x + 2, y + h - 2, w - 4, 1);
    g.fillStyle = BRASS.faceLo; g.fillRect(x + 2, y + h - 3, w - 4, 1); return; }
  if (kind === 'tabOn'){ block(g, x, y, w, h, IRON.edge, BRASS.dark); g.fillStyle = BRASS.fill; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = '#2a2214'; g.fillRect(x + 2, y + h - 2, w - 4, 1); return; }
  if (kind === 'plate'){ block(g, x, y, w, h, IRON.edge, IRON.plate); g.fillStyle = IRON.plateHi; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = IRON.plateLo; g.fillRect(x + 2, y + h - 2, w - 4, 1); return; }
  if (kind === 'nav'){ g.fillStyle = IRON.nav; g.fillRect(x, y, w, h); g.fillStyle = IRON.edge; g.fillRect(x, y, w, 1); g.fillStyle = IRON.hi; g.fillRect(x, y + 1, w, 1); return; }
  // slate and head: the panel, its bevel, and rivets where there is room for them
  block(g, x, y, w, h, IRON.edge, IRON.sheet); g.fillStyle = IRON.hi; g.fillRect(x + 2, y + 1, w - 4, 1); g.fillStyle = IRON.lo; g.fillRect(x + 2, y + h - 2, w - 4, 1);
  if (kind === 'head'){ g.fillStyle = BRASS.lo; g.fillRect(x + 6, y + h - 4, w - 12, 1); g.fillStyle = BRASS.fill; g.fillRect(x + 6, y + h - 5, w - 12, 1); rivet(g, x + 2, y + 3); rivet(g, x + 2, y + h - 6); rivet(g, x + w - 5, y + 3); rivet(g, x + w - 5, y + h - 6); return; }
  if (w >= 48 && h >= 34){ rivet(g, x + 3, y + 3); rivet(g, x + w - 6, y + 3); rivet(g, x + 3, y + h - 6); rivet(g, x + w - 6, y + h - 6); }
}
