/* The townsfolk's looks (iq-m5-111, the quest rework): moved here from view/citymap.js so a person looks the same in their
   town and on a card. Each role has its looks; a person takes one of their own sex (sim/life.js sexOf: names fit roles
   now, so a serving lass is drawn as a woman), chosen by a hash of who they are, the same every time. portrait() draws
   the head and shoulders of that look, enlarged, for the quest card and the talk card. View only. */
import { hashSeed } from '../sim/rng.js';
import { sexOf } from '../sim/life.js';
import { atlas } from '../gfx/draw.js';
import { META } from '../gfx/atlas-meta.js';
export const LOOK = {guard: ['tf_guard', 'tf_guard_b'], priest: ['tf_priest', 'tf_nun'], smith: ['tf_smith'], forgemaster: ['tf_smith'], miner: ['tf_miner'], docker: ['tf_docker', 'tf_sailor'],
  fishwife: ['tf_fishwife'], noble: ['tf_noble_m', 'tf_noble_f'], steward: ['tf_noble_m'], trader: ['tf_merchant', 'tf_woman_b'], jeweller: ['tf_merchant'], crier: ['tf_merchant'],
  'guild clerk': ['tf_merchant', 'tf_scholar'], scholar: ['tf_scholar'], almoner: ['tf_nun'], player: ['tf_bard'], skald: ['tf_bard'], child: ['tf_child_a', 'tf_child_b'],
  beggar: ['tf_beggar'], farmer: ['tf_farmer'], hermit: ['tf_elder'], innkeeper: ['tf_man_c', 'tf_wench'], barkeep: ['tf_wench', 'tf_man_a'], 'bath keeper': ['tf_wench'],
  armourer: ['tf_smith'], 'journeyman armourer': ['tf_smith'], fitter: ['tf_man_b'], 'spa keeper': ['tf_woman_d'], 'bath attendant': ['tf_wench'], masseuse: ['tf_woman_b'], tailor: ['tf_merchant', 'tf_woman_b'],
  seamstress: ['tf_woman_c', 'tf_woman_a'], baker: ['tf_man_c'], 'baker\'s boy': ['tf_child_a'], moneychanger: ['tf_merchant'], 'counting clerk': ['tf_scholar'], 'head gardener': ['tf_farmer'], groundskeeper: ['tf_farmer', 'tf_man_b'],
  gravedigger: ['tf_man_d'], verger: ['tf_priest'], castellan: ['tf_noble_m'], herald: ['tf_noble_m', 'tf_guard_b'], 'knight of the keep': ['tf_guard'], factor: ['tf_merchant'], fisher: ['tf_sailor'], founder: ['tf_smith'], striker: ['tf_smith'], 'hearth-keeper': ['tf_wench'],
  'arms master': ['tf_guard'], 'pit fighter': ['tf_man_d'], ostler: ['tf_man_b'], apothecary: ['tf_woman_d', 'tf_elder'], washer: ['tf_woman_c', 'tf_woman_a'], porter: ['tf_man_d', 'tf_docker'], carter: ['tf_man_a', 'tf_man_b']};
export const COMMON = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_elder', 'tf_child_a', 'tf_child_b'];
const FEM = new Set(['tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_noble_f', 'tf_fishwife', 'tf_nun', 'tf_wench', 'tf_courtesan', 'tf_courtesan_b']);
const KIDS = new Set(['tf_child_a', 'tf_child_b']);
/* the look of a person of the town (the same pick as before for anyone whose looks fit them) */
export function folkLook(p){ const h = hashSeed(p.id), looks = LOOK[p.role] || COMMON, sex = sexOf(p.name), child = /child|urchin|boy\b|lass\b/.test(p.role);
  const fit = looks.filter(l => (KIDS.has(l) ? child : !child || looks.every(x => !KIDS.has(x))) && (!sex || KIDS.has(l) || FEM.has(l) === (sex === 'f')));
  const pool = fit.length ? fit : (sex ? COMMON.filter(l => !KIDS.has(l) && l !== 'tf_elder' && FEM.has(l) === (sex === 'f')) : looks);
  return (fit.length && fit.length === looks.length ? looks : pool)[(h >>> 3) % (fit.length && fit.length === looks.length ? looks : pool).length]; }
/* the head and shoulders of a person's look, enlarged (s times), in a framed box at (x, y); returns its width */
export function portrait(g, p, x, y, s, look){ const n = look || (p ? folkLook(p) : 'tf_man_a'), m = META[n]; s = s || 2; const W = 16*s, H = 17*s;
  g.fillStyle = '#0c0a12'; g.fillRect(x - 1, y - 1, W + 2, H + 2); g.fillStyle = '#2c2839'; g.fillRect(x, y, W, H);
  g.fillStyle = '#3a3448'; g.fillRect(x, y + H - 6*s, W, 6*s);
  if (m){ const [sx, sy, w] = m, cw = Math.min(16, w), ox = Math.floor((16 - cw)/2); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(atlas, sx, sy + 1, cw, 17, x + ox*s, y + 1, cw*s, 17*s); g.restore(); }
  g.strokeStyle = '#6a5a3a'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, W + 1, H + 1); return W; }
