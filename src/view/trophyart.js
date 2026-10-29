/* Trophy art (round 2, 28 Oct): each kind of trophy looks its own: the Gravecaller's skull, the Ashen Sentinel's helm,
   the Bone Warden's crown, and a named monster's head in its family's look (a ghoul, a beast, a Cult banner). On a
   wall they hang on a dark wooden plaque; on a pedestal or as the centrepiece they stand free and glow. A stolen one
   leaves an empty hook. Drawn once per look and scale into a cached canvas. Cosmetic only. */
/* 10 x 10: o outline, a dark, b body, c light, e eyes or accent, f second colour */
const LOOK = {
  gravecaller: [[' oooooooo ', 'obbbbbbbbo', 'obcbbbbcbo', 'obeeobeeoo', 'obeeobeeob', 'obbbobbbbo', ' obbbbbbo ', ' obobobobo', '  oooooo  ', '          '], '#d8d0bc', '#80ff90', ''],
  sentinel:    [['   oooo   ', '  obbbbo  ', ' obbccbbo ', ' oooooooo ', ' obeoobeo ', ' obbbbbbo ', ' obboobbo ', ' obbbbbbo ', '  oooooo  ', '          '], '#7a7280', '#ff8a3a', ''],
  boss:        [['o  o  o  o', 'oeoeooeoeo', 'oeeeeeeeeo', ' oooooooo ', 'obbbbbbbbo', 'obeeobeeoo', 'obbbobbbbo', ' obobobobo', '  oooooo  ', '          '], '#e8e0cc', '#e8b840', ''],
  'fam:undead':  [['  oooooo  ', ' obbbbbbo ', 'obbbbbbbbo', 'obeobbeobo', 'obbbaabbbo', 'obbaaaabbo', ' obfffffo ', '  ofofofo ', '   ooooo  ', '          '], '#8a9a88', '#c0ff9a', '#e8e0cc'],
  'fam:beast':   [['o        o', 'oc      co', ' oc oooooo', '  obbbbbbo', ' obebbbebo', ' obbbbbbbo', ' obbaaabbo', '  obfffbo ', '   ooooo  ', '          '], '#8a6a48', '#ffd060', '#f0f0e0'],
  'fam:cultist': [['oooooooooo', 'obbbbbbbbo', 'obbeeeebbo', 'obeebbeebo', 'obbeeeebbo', 'obbbeebbbo', 'obbbbbbbbo', 'obobobobbo', 'oo o o o o', '          '], '#5a2a2a', '#ff6a2a', ''],
  // the places' own (iq-m5-043): the Long Hunt's great beasts (a cave bear's head, the white wolf's, the old tusker's
  // with its tusks) and the King's Lists' Champion's Laurel (a gilt wreath tied with a red ribbon)
  'hunt:bear':   [[' oo    oo ', 'obbo  obbo', 'obbbbbbbbo', 'obebbbbebo', 'obbbbbbbbo', ' obbaabbo ', ' obaffabo ', '  obaabo  ', '   oooo   ', '          '], '#6a4a30', '#2a1a10', '#d8c8b0'],
  'hunt:wolf':   [['o        o', 'oco    oco', 'obcoooocbo', 'obbbbbbbbo', 'obebbbbebo', ' obbbbbbo ', '  obaabo  ', '  obffbo  ', '   oooo   ', '          '], '#e8ecf2', '#3a6ab8', '#ffffff'],
  'hunt:boar':   [['  oooooo  ', ' obbbbbbo ', 'obbbbbbbbo', 'obebbbbebo', 'obbbbbbbbo', 'ofobaabofo', 'of obbo fo', ' o oaao o ', '   oooo   ', '          '], '#6a5040', '#ffd060', '#f2ead8'],
  laurel:        [['   oooo   ', '  obccbo  ', ' oc    co ', 'ob      bo', 'oc      co', 'ob      bo', ' oc    co ', '  obeebo  ', '   oeeo   ', '    oo    '], '#d8a83a', '#c83a3a', '']
};
export const TROPHY_LOOKS = Object.keys(LOOK);
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v)*k : v*(1 + k))))); return `rgb(${c.join(',')})`; };
const cache = new Map();
function headArt(look){ let cv = cache.get(look); if (cv) return cv; const L = LOOK[look] || LOOK.gravecaller, [rows, b, e, f] = L;
  cv = document.createElement('canvas'); cv.width = cv.height = 10; const c = cv.getContext('2d'), P = {o: '#140f1a', a: shade(b, -.4), b, c: shade(b, .4), e, f: f || shade(b, .3)};
  rows.forEach((row, r) => { for (let k = 0; k < 10; k++){ const ch = row[k]; if (ch === ' ') continue; c.fillStyle = P[ch]; c.fillRect(k, r, 1, 1); } }); cache.set(look, cv); return cv; }
/* a trophy on a wall plaque, its centre at (x, y) */
export function drawMount(g, look, x, y, taken){
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = '#140f1a'; g.fillRect(x - 6, y - 6, 12, 13); g.fillStyle = taken ? '#2a2018' : '#5a3a22'; g.fillRect(x - 5, y - 5, 10, 11); g.fillStyle = taken ? '#3a2c20' : '#7a5232'; g.fillRect(x - 5, y - 5, 10, 1); g.fillRect(x - 5, y - 5, 1, 9);
  g.fillStyle = '#140f1a'; g.fillRect(x - 3, y + 6, 6, 1);
  if (taken){ g.fillStyle = '#9a8a70'; g.fillRect(x - 1, y - 2, 2, 1); g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y + 2, 1, 1); return; }      // the empty hook
  g.drawImage(headArt(look), x - 5, y - 6);
}
/* a trophy standing free: on a pedestal, or (big) as the centrepiece */
export function drawStanding(g, look, x, y, big){
  const cv = headArt(look), s = big ? 2 : 1; g.imageSmoothingEnabled = false; g.drawImage(cv, Math.round(x - 5*s), Math.round(y - 10*s), 10*s, 10*s);
}
