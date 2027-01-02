/* The rests on an epic journey, lived in (iq-m5-452, the user, 26 Dec: "please don't forget about ... epic dungeons").
   Each haven of view-only ground beside the way: its own shelter, its own people at their own work, its own beasts, and
   the Company living the hours it stops there (it used to stand still on the scene's last frame): bedrolls laid by the
   fire, a meal, the hurt tended, sleep with a watch kept turn about, packs made up again. Where nobody lives it is the
   Company's own bivouac. What they do goes by how they came in (hale, or badly knocked about) and by whether the people
   there know them already. View only: the scene, its length, the mending and the pay are the sim's (sim/epic.js) and are
   never read back; nothing is kept. At most EPICREST.full people. The words are private: counts only in the docs */
import { T } from '../sim/dungeon.js';
import { buildArea } from '../sim/scene.js';
import { hashSeed, rng } from '../sim/rng.js';
import { DAY, HOUR, dayNo } from '../sim/realm.js';
import { EPICS, epicOn } from '../sim/epic.js';
import { campOwn } from '../sim/awake.js';
import { isHealer } from '../sim/classes.js';
import { footOf, as3d, inside3d } from '../world/catalogue.js';
import { SEASON } from '../world/rules.js';
import { art } from './propart.js';
import { makeSpec, painted } from './buildart.js';
import { holdLantern } from './townstage.js';
import { seatBook } from './seating.js';
import { otherLine, topicChat, topicExchange } from '../sim/talkbank.js';
import { WarCamp } from './warcamp.js';

export const EPICREST = {on: true, full: 16, hurt: .6, eat: .3, wake: .8, eye: 1.6};
const pick = a => a[Math.floor(Math.random()*a.length)], far = (a, x, y) => Math.hypot(a.x - x, a.y - y);
/* each rest: `pcs` its pieces [type, dx, dy, turn, look] from the fire; `work` what is done at which; `folk` who lives there
   and `home` where they go in at night; `beasts`; `k` what the talk is about. No folk: a bivouac, the Company's own hands */
export const RESTS = {
  /* a bivouac anywhere: the plain one, when nothing else is known of the place */
  bivouac: {k: 'alone', pcs: [['leanto', -4, -3, 0], ['cx_woodpile', 3, -3, 0], ['cx_cauldron', 2, -1, 0]], work: {cx_woodpile: ['chop', 'sort'], cx_cauldron: ['stir']}},
  cisterns: {k: 'under', pcs: [['tc_cistern', -2, -4, 0], ['oillamp', 3, -3, 0], ['lampniche', -6, 0, 1], ['cx_tarpline', -5, 2, 0], ['cx_lanternpole', 4, 2, 0]], work: {tc_cistern: ['look', 'sort', 'wash'], oillamp: ['mend', 'wipe']}},
  lamproom: {k: 'under', folk: ['tf_elder'], pcs: [['lampniche', -5, -4, 0], ['lampniche', -2, -4, 0], ['lampniche', 1, -4, 0], ['minerlamp', 4, -4, 0], ['trestle', -6, -1, 1], ['oillamp', -6, 2, 1], ['leanto', 4, -2, 3]], home: 'leanto', work: {lampniche: ['wipe', 'mend'], trestle: ['mend', 'sort'], oillamp: ['wipe']}, beasts: ['a_cat']},
  keepers: {k: 'colony', folk: ['tf_woman_a', 'tf_smith', 'tf_child_a', 'tf_elder', 'tf_man_b', 'tf_child_b', 'tf_woman_c'], pcs: [['cx_cauldron', 2, -1, 0], ['longtable', -3, -3, 0], ['lampniche', -6, -4, 0], ['lampniche', 4, -4, 0], ['cx_dryline', -6, 1, 1], ['tent', 0, -5, 0], ['tent', 5, -2, 3], ['creels', -5, -2, 1], ['oillamp', 3, 3, 0]], home: 'tent', work: {cx_cauldron: ['stir'], lampniche: ['wipe', 'mend'], cx_dryline: ['hang'], creels: ['sort'], longtable: ['sort', 'serve']}, beasts: ['a_hen', 'a_hen', 'a_cat']},
  hammer: {k: 'under', pcs: [['greatforge', -5, -4, 0], ['anvil', -2, -3, 0], ['gearwheel', 2, -5, 0], ['orecart', 4, -2, 3], ['cx_bedrolls', 4, 2, 0], ['dx_pitlamp', -6, 1, 1]], work: {greatforge: ['warm', 'look'], anvil: ['mend', 'grind'], orecart: ['rummage']}},
  shielings: {style: 'fells', k: 'herders', folk: ['tf_n_woman_b', 'tf_n_herder', 'tf_n_child_a', 'tf_n_elder'], pcs: [['bld_fold', -6, -5, 0], ['cx_cauldron', 2, -1, 0], ['tent', 1, -5, 0], ['ox_hurdlepen', 5, -4, 0], ['cx_haynets', 5, 1, 3], ['woodstack', -6, 1, 1], ['cx_quern', -4, 0, 1]], home: 'tent', work: {cx_cauldron: ['stir'], cx_haynets: ['scatter'], woodstack: ['chop'], cx_quern: ['grind']}, beasts: ['a_horse', 'a_horse_b', 'a_dog', 'mq_crag_ram']},
  eyrie: {style: 'hold', k: 'high', folk: ['tf_n_man_b', 'tf_n_child_b'], pcs: [['eagleperch', -4, -4, 0], ['eagleperch', -1, -4, 0], ['hx_hawkperch', 2, -3, 0], ['bld_mews', 4, -5, 0], ['drystone', -6, -1, 1], ['hiderack', -6, 2, 1]], home: 'bld_mews', work: {eagleperch: ['serve', 'brush'], hx_hawkperch: ['serve', 'mend'], hiderack: ['mend', 'mend']}, beasts: ['a_dog']},
  stormhut: {k: 'alone', pcs: [['overhang', -4, -5, 0], ['snowwall', -6, -1, 1], ['snowwall', 3, -4, 0], ['f_stove', -2, -2, 0], ['woodstack', 4, 0, 3]], work: {woodstack: ['chop', 'sort'], snowwall: ['sweep', 'look'], f_stove: ['warm']}},
  warming: {k: 'high', folk: ['tf_priest', 'tf_porter', 'tf_priest', 'tf_elder'], pcs: [['f_stove', -2, -2, 0], ['f_stove', 2, -2, 0], ['fallenbell', 4, -5, 0], ['cx_shrine', -6, -4, 0], ['longtable', -1, -4, 0], ['woodstack', -6, 1, 1], ['leanto', 5, -1, 3]], home: 'leanto', work: {f_stove: ['stir', 'warm'], cx_shrine: ['pray', 'bow'], woodstack: ['chop'], fallenbell: ['wipe'], longtable: ['serve']}},
  glade: {k: 'wood', folk: ['tf_woman_c'], pcs: [['tx_lanternshrine', -4, -4, 0], ['tx_lanternline', 0, -4, 0], ['lanternpost', 4, -3, 0], ['stumpseat', -5, 1, 0], ['starlantern', 5, 1, 0], ['lanternpost', -6, -1, 0]], work: {tx_lanternshrine: ['pray', 'wipe'], lanternpost: ['wipe', 'mend'], starlantern: ['look']}, beasts: ['mq_fey_stag', 'mq_fey_stag']},
  larkspire: {k: 'city', folk: ['tf_woman_b', 'tf_noble_f', 'tf_bard', 'tf_child_a', 'tf_man_c', 'tf_scholar', 'tf_woman_d', 'tf_elder'], pcs: [['tx_lanternline', -5, -5, 0], ['tx_lanternline', 1, -5, 0], ['longtable', -3, -3, 0], ['longtable', 1, -3, 0], ['starlantern', -6, -1, 0], ['starlantern', 5, -2, 0], ['tx_lanternshrine', 5, 2, 3], ['bench', -5, 2, 1]], work: {longtable: ['serve', 'sort'], starlantern: ['wipe', 'look'], tx_lanternshrine: ['pray']}, beasts: ['a_cat']},
  wardens: {k: 'wood', folk: ['tf_n_guard', 'tf_n_trapper', 'tf_guard_b', 'tf_n_man_c'], pcs: [['cx_pickets', 3, -5, 0], ['tent', -4, -5, 0], ['tent', 0, -5, 0], ['target', 6, -1, 3], ['hiderack', -6, 0, 1], ['cx_chopblock', 4, 1, 0], ['bannerpole', -6, -3, 0]], home: 'tent', watch: true, work: {hiderack: ['mend'], cx_chopblock: ['chop'], cx_pickets: ['sort', 'look'], target: ['look', 'mend']}, beasts: ['a_dog']},
  herders: {style: 'hold', k: 'herders', folk: ['tf_n_herder', 'tf_n_woman_c', 'tf_n_child_a', 'tf_n_man_d', 'tf_n_child_b', 'tf_n_elder'], pcs: [['bld_sledshed', -6, -5, 0], ['tent', 0, -5, 0], ['tent', 4, -4, 3], ['tx_sledgerack', -6, 0, 1], ['cx_cauldron', 2, -1, 0], ['hiderack', 5, 1, 3]], home: 'tent', work: {cx_cauldron: ['stir'], hiderack: ['mend'], tx_sledgerack: ['mend', 'wipe']}, beasts: ['mq_beast_elk', 'mq_fey_stag', 'mq_fey_stag', 'a_dog']},
  mere: {style: 'hold', k: 'fishers', folk: ['tf_n_fisher', 'tf_n_woman_d', 'tf_n_fisher', 'tf_n_child_b'], pcs: [['bld_icehut', -5, -5, 0], ['icehole', 3, -4, 0], ['icehole', 6, 0, 0], ['icepole', 1, -5, 0], ['fishrack', -6, 0, 1], ['creels', 4, 2, 0]], home: 'bld_icehut', work: {icehole: ['fish', 'look'], fishrack: ['hang', 'mend'], creels: ['sort']}, beasts: ['a_cat']},
  lightsring: {k: 'alone', pcs: [['stele', -5, -4, 0], ['stele', -2, -5, 0], ['stele', 1, -5, 0], ['stele', 4, -4, 0], ['stele', -6, -1, 0], ['stele', 6, -1, 0], ['snowwall', -5, 2, 1]], work: {stele: ['look', 'read']}},
  dugout: {k: 'diggers', folk: ['tf_miner', 'tf_n_man_d'], pcs: [['leanto', -5, -4, 0], ['orecart', 2, -3, 0], ['starshard', 5, -2, 0], ['f_stove', -2, -2, 0], ['cx_washtub', 4, 1, 3], ['starstone', 5, -4, 0]], home: 'leanto', work: {orecart: ['rummage', 'sort'], cx_washtub: ['wash'], starshard: ['pry', 'look'], starstone: ['pry']}, beasts: ['a_horse']},
  starwatch: {style: 'hold', k: 'stars', folk: ['tf_scholar', 'tf_n_priest', 'tf_scholar', 'tf_woman_a'], pcs: [['telescope', -4, -4, 0], ['hx_charttable', 5, -1, 0], ['hx_astrolabe', -6, 3, 0], ['bld_stardome', -1, -7, 0], ['starstone', -6, 0, 0], ['oillamp', 5, 1, 0]], home: 'bld_stardome', nights: true, work: {telescope: ['look', 'point'], hx_charttable: ['read', 'point', 'look'], hx_astrolabe: ['mend', 'look']}},
  rimcamp: {k: 'alone', pcs: [['cx_tarpline', -5, -3, 0], ['drystone', 2, -4, 0], ['drystone', 4, -4, 0], ['starshard', -6, 1, 0], ['cairn', 6, 1, 0], ['cx_campkit', 3, -1, 0]], work: {starshard: ['look', 'pry'], cairn: ['lift', 'look']}},
  whalebone: {k: 'herders', folk: ['tf_n_woman_a', 'tf_n_trapper', 'tf_n_child_a', 'tf_n_man_a'], pcs: [['whalearch', -4, -5, 0], ['whaleribs', 2, -5, 0], ['ox_doglines', -6, 0, 1], ['kennel', -6, -3, 1], ['tent', 5, -2, 3], ['f_stove', 2, -2, 0], ['hiderack', 5, 2, 3], ['tx_sledgerack', 0, -4, 0]], home: 'tent', work: {hiderack: ['mend'], f_stove: ['stir'], ox_doglines: ['serve', 'brush'], tx_sledgerack: ['mend']}, beasts: ['a_dog', 'a_dog', 'a_dog', 'a_dog']},
  runestone: {k: 'alone', pcs: [['runestone', -2, -5, 0], ['snowwall', -5, -3, 0], ['snowwall', 2, -4, 0], ['cx_bedrolls', 4, 1, 0], ['sledge', 5, -2, 3]], work: {runestone: ['read', 'look'], sledge: ['mend', 'rummage']}},
  frozenship: {k: 'alone', pcs: [['hullribs', -4, -6, 0], ['f_stove', -2, -2, 0], ['creels', 3, -3, 0], ['netrack', 5, -1, 3], ['dx_icespikes', -6, 1, 0], ['cx_lanternpole', 3, 2, 0]], work: {creels: ['rummage', 'sort'], netrack: ['look', 'pry'], hullribs: ['look', 'saw']}},
  camp9: {k: 'diggers', folk: ['tf_miner', 'tf_miner', 'tf_smith', 'tf_man_b', 'tf_woman_d'], pcs: [['orecart', -4, -3, 0], ['orecart', -6, 0, 1], ['fieldforge', 2, -4, 0], ['tent', 5, -3, 3], ['tent', -1, -5, 0], ['minerlamp', 4, 2, 0], ['cx_cauldron', 2, -1, 0]], home: 'tent', work: {orecart: ['sort', 'rummage'], fieldforge: ['mend', 'grind'], cx_cauldron: ['stir'], minerlamp: ['wipe']}},
  ledge: {k: 'diggers', folk: ['tf_miner', 'tf_man_c'], pcs: [['gearwheel', -4, -4, 0], ['orecart', 2, -4, 0], ['dx_pitlamp', 5, -3, 0], ['leanto', -6, -1, 1], ['minerlamp', 4, 1, 0]], home: 'leanto', work: {gearwheel: ['crank', 'mend'], orecart: ['sort'], minerlamp: ['wipe']}},
  stilts: {style: 'stilt', k: 'fen', folk: ['tf_fishwife', 'tf_man_a', 'tf_child_b', 'tf_woman_b', 'tf_child_a', 'tf_elder'], pcs: [['tx_stiltstore', -5, -5, 0], ['bld_stiltloft', 1, -6, 0], ['tx_stiltrack', 5, -3, 3], ['netrack', -6, 0, 1], ['eeltrap', 4, 2, 0], ['reedstack', -4, -2, 0], ['cx_cauldron', 2, -1, 0]], home: 'bld_stiltloft', work: {netrack: ['mend'], eeltrap: ['sort', 'rummage'], reedstack: ['sort', 'chop'], cx_cauldron: ['stir'], tx_stiltrack: ['hang']}, beasts: ['a_hen', 'a_hen', 'a_dog']},
  hut: {k: 'fen', folk: ['tf_woman_d'], pcs: [['leanto', -4, -4, 0], ['peatstack', 2, -4, 0], ['reedstack', 5, -2, 0], ['eeltrap', 5, 1, 0], ['cx_dryline', -6, 0, 1], ['cx_shrine', 0, -5, 0]], home: 'leanto', work: {peatstack: ['sort', 'lift'], cx_dryline: ['hang'], cx_shrine: ['pray'], reedstack: ['sort']}, beasts: ['a_cat', 'a_hen']},
  watch: {k: 'wall', folk: ['tf_guard', 'tf_guard_b', 'tf_guard', 'tf_smith', 'tf_guard_b'], pcs: [['drystone', -5, -5, 0], ['drystone', -3, -5, 0], ['tent', 0, -5, 0], ['tent', 4, -4, 0], ['fieldforge', -6, -1, 1], ['cx_pickets', 5, 1, 3], ['bannerpole', 3, -3, 0], ['cx_alarm', -6, 2, 0]], home: 'tent', watch: true, work: {fieldforge: ['mend', 'grind'], cx_pickets: ['sort'], cx_alarm: ['look', 'wipe']}},
  allycamp: {k: 'wall', folk: ['tf_man_b', 'tf_woman_c', 'tf_guard', 'tf_man_c', 'tf_woman_b', 'tf_smith'], pcs: [['cx_rivaltent', -5, -5, 0], ['cx_rivaltent', 0, -5, 0], ['tent', 5, -4, 0], ['cx_rivalbanner', -2, -3, 0], ['cx_rivalshields', -6, 0, 1], ['cx_rivalwagon', 4, 1, 3], ['cx_spitroast', 2, -2, 0]], home: 'tent', watch: true, work: {cx_spitroast: ['stir', 'crank'], cx_rivalshields: ['wipe', 'mend'], cx_rivalwagon: ['rummage', 'lift']}, beasts: ['a_horse', 'a_horse_c']}
};
const SEATS = [['logseat', -1, 2], ['stumpseat', 2, 1], ['stumpseat', -2, 0], ['stumpseat', 1, -2], ['logseat', 0, 3]];

/* the ground: a copy of the scene's own map with a yard opened beside the way (underground a side chamber), the sim's map
   never touched. A rest that is fought for has its yard on the far side of the road from where they come */
export function restGround(src, id, south){ const S = RESTS[id] || RESTS.bivouac, d = {}, W = src.W, H = src.H, idx = (x, y) => y*W + x; for (const k in src) if (k[0] !== '_') d[k] = src[k];
  for (const k of ['tiles', 'block', 'fk', 'wk', 'sky']) if (src[k] && src[k].slice) d[k] = src[k].slice(); for (const k of ['props', 'objs', 'decals', 'low']) d[k] = (src[k] || []).slice();
  const R = rng(hashSeed('epicrest', id)), M = src.spots.mid, fx = Math.floor(M[0]) - (src.under ? 5 : 2), fy = Math.floor(M[1]) + (south ? 7 : src.under ? -8 : -7), A = src.under ? 7.6 : 7.8, B = src.under ? 5 : 5.6, seen = new Uint8Array(W*H).fill(1), floor = src.fk && src.fk[idx(Math.floor(M[0]), Math.floor(M[1]) + (south ? 3 : -2))];
  const wob = [R()*6.28, R()*6.28], inYard = (x, y) => { const u = (x + .5 - fx - .5)/A, v = (y + .5 - fy - .5)/B, a = Math.atan2(v, u); return Math.hypot(u, v) < 1 + .09*Math.sin(3*a + wob[0]) + .06*Math.sin(7*a + wob[1]); }, y0 = Math.min(fy, Math.floor(M[1])), y1 = Math.max(fy, Math.floor(M[1]) - 1), way = (x, y) => Math.abs(x - fx) < 2.4 + Math.sin(y*1.7 + wob[0])*.6 && y > y0 && y < y1;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ if (!inYard(x, y) && !way(x, y)) continue; const i = idx(x, y); if (d.road && d.road[i]) continue; if (d.tiles[i] !== T.FLOOR){ d.tiles[i] = T.FLOOR; if (d.fk && floor != null) d.fk[i] = floor; } d.block[i] = 0; }
  d.dry = [fx + .5, fy + .5, 10];
  const cell = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); return (inYard(X, Y) || way(X, Y)) && !(d.road && d.road[idx(X, Y)]); };
  d.props = d.props.filter(p => !cell(p.x, p.y)); d.objs = d.objs.filter(o => { for (let j = o.y; j < o.y + (o.h || 1); j++) for (let i = o.x; i < o.x + (o.w || 1); i++) if (cell(i, j)){ for (let b = o.y; b < o.y + (o.h || 1); b++) for (let a = o.x; a < o.x + (o.w || 1); a++) d.block[idx(Math.floor(a), Math.floor(b))] = 0; return false; } return true; });
  const free = (x, y) => x > 0 && y > 0 && x < W && y < H && d.tiles[idx(x, y)] === T.FLOOR && !d.block[idx(x, y)] && !(d.road && d.road[idx(x, y)]) && Math.max(Math.abs(x - fx), Math.abs(y - fy)) > 0;
  const pieces = [], put = (type, x, y, turn, alt) => { const v = (turn || 0) + (alt ? 4*alt : 0), [w, h] = footOf(type, v); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [2, 0], [-2, 0], [0, 2]]){ let ok = true; for (let j = y + b; j < y + b + h && ok; j++) for (let i = x + a; i < x + a + w; i++) if (!free(i, j)){ ok = false; break; } if (!ok) continue;
    for (let j = y + b; j < y + b + h; j++) for (let i = x + a; i < x + a + w; i++) d.block[idx(i, j)] = 1; const o = {type, v, x: x + a, y: y + b, w, h}; pieces.push(o); if (type.startsWith('f_')){ o.prop = true; d.props.push({type, x: o.x + .5, y: o.y + .5, solid: true, light: type === 'f_stove' ? 1 : 0}); } return o; } return null; };
  const fire = {type: 'campfire', x: fx + .5, y: fy + .5, solid: true, light: 1}; d.block[idx(fx, fy)] = 1; d.props.push(fire);
  /* a great piece (a mews, a stilt loft, a cistern) stands behind the yard on ground cleared for it, its front to the fire */
  for (const [t, x] of S.pcs){ const [w, h] = footOf(t, 0); if (h < 4) continue; const X = Math.max(2, Math.min(W - w - 2, fx + x)), Y = Math.max(2, fy - 3 - h); if (south) continue; for (let j = Y - 1; j < Y + h + 1; j++) for (let i = X - 1; i < X + w + 1; i++) if (j > 0 && i > 0 && i < W && !(d.road && d.road[idx(i, j)])){ d.tiles[idx(i, j)] = T.FLOOR; if (d.fk && floor != null) d.fk[idx(i, j)] = floor; d.block[idx(i, j)] = 0; }
    d.props = d.props.filter(p => p.x < X - 1 || p.x > X + w + 1 || p.y < Y - 1 || p.y > Y + h + 1); d.objs = d.objs.filter(o => o.x + (o.w || 1) < X || o.x > X + w || o.y + (o.h || 1) < Y || o.y > Y + h); put(t, X, Y, 0); }
  for (const [t, x, y] of SEATS) put(t, fx + x, fy + y, 0); for (const [t, x, y, turn, alt] of S.pcs) if (footOf(t, 0)[1] < 4) put(t, fx + x, fy + y, turn, alt);
  /* where bedrolls can be laid: open ground by the fire, a step apart, never before a seat */
  const rolls = [], P = []; for (let y = -4; y <= 5; y++) for (let x = -6; x <= 5; x++){ const r = Math.hypot(x + 1, y + .5); if (r > 2.6 && r < 6.2) P.push([r + R()*.5, fx + x, fy + y]); } P.sort((a, b) => a[0] - b[0]);
  for (const [, x, y] of P){ if (rolls.length > 6) break; if (free(x, y) && free(x + 1, y) && free(x, y + 1) && free(x + 1, y + 1) && !rolls.some(q => Math.abs(q.x - x) < 3 && Math.abs(q.y - y) < 2)) rolls.push({type: 'bedroll', v: rolls.length % 4 + (rolls.length % 3 << 2), look: rolls.length % 4, x, y, w: 2, h: 1}); }
  return {d, S, id, pieces, rolls, fire: [fire.x, fire.y], explored: seen}; }

export class EpicRest extends WarCamp {
  constructor(g, src, id, o){ super(g, null); this.g = g; this.key = id; this.land = o.S && o.S.land || {}; this.known = o.known; this.hard = o.hard; Object.assign(this, restGround(src, id, o.south));
    this.walkers = new Map(); this.bubbles = []; this.visible = this.explored; this.d.objs = this.d.objs.concat(this.pieces.filter(p => !p.prop && !/^bld_/.test(p.type))); this.seats = seatBook(this.d, this.pieces); this.laid = new Set(); this.up = -1; this.guests = []; this.p = 0; this.leg = -1; this.cam = this.fire.slice(); this.homes = this.pieces.filter(p => p.type === this.S.home);
    const d = this.d; this.flat = as3d(d.props, () => true, false, d).concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === T.FLOOR)); this.build();
    const L = (this.S.folk || []).slice(0, Math.max(0, EPICREST.full - o.party)), B = this.S.beasts || []; L.forEach((l, i) => this.folk('ep_' + i, l, i)); B.forEach((l, i) => this.beast('eb_' + i, l, i)); }
  build(){ this.up = this.laid.size; const d = this.d; this.buildings = d.objs.filter(o => !o.low && !o.live).concat(this.flat, d.vobjs || [], this.rolls.filter((_, i) => this.laid.has(i))).map(o => ({type: o.type, x: o.x, y: o.y, B: art(o.type, o.v, null, d.sky && !d.sky[Math.floor(o.y)*d.W + Math.floor(o.x)] ? null : SEASON.now), a: 1, birds: 0, baked: !o.from && o.type !== 'bedroll', ref: o, v: o.v}));
    for (const o of this.pieces) if (/^bld_/.test(o.type)){ const P = {id: 'rest:' + this.id, kind: 'village', region: this.land.region, style: this.S.style}, key = P.id + ':' + o.type, sp = o.sp || (o.sp = Object.assign(makeSpec({svc: o.type.slice(4), w: o.w, h: o.h, x: o.x, y: o.y, doors: [[o.x + (o.w >> 1), o.y + o.h - 1, 0, 1]]}, P), {season: SEASON.now})); this.buildings.push({x: o.x, y: o.y, B: painted(key, sp), a: 1, birds: 0}); } }
  body(id, at, x){ const w = Object.assign({id, name: '', cls: 'knight', gear: {}, x: at[0], y: at[1], alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*2, npc: true, own: campOwn(id), band: {kind: 'folk'}}, x); w.px = w.x; w.py = w.y; this.walkers.set(id, w); return w; }
  open(r0, r1){ for (let k = 0; k < 40; k++){ const a = Math.random()*6.28, r = r0 + Math.random()*(r1 - r0), x = this.fire[0] + Math.cos(a)*r, y = this.fire[1] + Math.sin(a)*r*.8; if (this.free(x, y)) return [x, y]; } return [this.fire[0], this.fire[1] + 1.2]; }
  folk(id, l, i){ return this.body(id, this.open(1.6, 5), {layers: [l], i, small: /child/.test(l), kid: /child/.test(l), kind: 'folk'}); }
  beast(id, l, i){ const big = /^mq_|horse/.test(l); return this.body(id, this.open(3.4, 5.6), {layers: [l], i, animal: l.replace(/^a_|_[bc]$/g, ''), small: !big, big, kind: 'beast'}); }
  /* the scene is over: the Company and whoever stood with them live on from where they stand, the same people to the eye */
  settle(sr){ if (this.guests.length || !sr) return; const late = this.p > .1 && this.p < EPICREST.wake, at = w => { const s = this.at && this.at[w.id]; return s || [w.x, w.y]; };
    const all = [...sr.heroes, ...sr.npcs]; for (const h of all){ const m = !late && (this.d === sr.d || this.same) ? at(h) : this.open(2.6, 5), hero = sr.heroes.includes(h), w = Object.assign({}, h, {x: m[0], y: m[1], px: m[0], py: m[1], downed: false, lying: false, alive: true, path: null, npc: !hero, anim: {walk: 0, work: null, atk: 0, hit: 0}, wait: .3 + Math.random()*2.5, own: campOwn(h.name || h.id), kind: hero ? 'guest' : 'folk', band: {kind: hero ? 'ours' : 'folk'}, i: this.guests.length, tended: false, task: null, seated: false, seatGo: null, glide: null, bed: null, hurt: hero && h.hp/h.maxHp < EPICREST.hurt, host: !hero});
      if (!this.free(w.x, w.y) && !this.d.road) { const q = this.open(2.6, 5); w.x = w.px = q[0]; w.y = w.py = q[1]; } this.walkers.set(w.id, w); if (hero){ if (late) this.laid.add(this.guests.length); this.guests.push(w); } }      /* (looked in on halfway: the beds are down and everyone is about the place) */
    if (this.hard && this.guests.length && !this.guests.some(w => w.hurt)) this.guests[this.guests.length - 1].hurt = true;
    this.medic = this.guests.find(w => !w.hurt && isHealer(w)) || this.guests.find(w => !w.hurt); }

  /* the hours of the stop: 0 bedrolls, 1 the meal, 2 the long middle, 3 packing up, and ready by the road */
  get part(){ return this.p < .07 ? 0 : this.p < EPICREST.eat ? 1 : this.p < EPICREST.wake ? 2 : 3; }
  step(g, p, dt){ this.g = g; this.p = p; const k = this.part; if (k !== this.leg){ this.leg = k; for (const w of this.guests) w.wait = Math.min(w.wait, .4 + Math.random()*5); } this.tick(g, dt); if (this.up !== this.laid.size) this.build(); }
  piece(w, types, acts){ const L = this.pieces.filter(p => types.includes(p.type)); for (let k = 0; k < 4 && L.length; k++){ const o = pick(L), c = [o.x + o.w/2, o.y + o.h/2]; if ([...this.walkers.values()].filter(q => q !== w && q.task && q.task.of === o).length > 1) continue;
      const t = this.round(w, c, Math.max(o.w, o.h)/2 + .35, Math.max(o.w, o.h)/2 + .95, pick(acts(o.type)), [9, 20], {of: o}); if (t) return t; } return null; }
  job(w){ const J = this.S.work || {}; return this.piece(w, Object.keys(J), t => J[t]); }
  gather(w, sit, stand, wait){ return Math.random() < .72 && this.seat(w, this.fire, pick(sit)) || this.round(w, this.fire, 1.4, 2.5, pick(stand), wait || [10, 22]); }
  wish(w){ const h = (this.hour + (w.own - .5)*1.1 + 24) % 24, r = Math.random(), dark = h >= 21.5 || h < 5.6; if (w.kind === 'beast') return this.roam(w, r); if (w.kind === 'guest') return this.stay(w, r, dark); return this.live(w, r, dark, h); }
  roam(w, r){ return this.round(w, this.fire, w.big ? 3.6 : 1.8, w.big ? 5.8 : 5, null, w.big ? [14, 30] : [5, 14]); }
  roll(w){ const o = this.rolls[w.i]; return o ? [o.x + o.w/2, o.y + o.h/2, o] : null; }
  stay(w, r, dark){ const k = this.part, F = this.fire, b = this.roll(w), down = this.guests.find(q => q.hurt && !q.tended && q !== w);
    if (k < 3 && b && !this.laid.has(w.i)){ const t = this.beside(w, b, 'kneel', [3, 5]); if (t){ t.lay = w.i; return t; } this.laid.add(w.i); }
    if (k === 3){ if (this.laid.has(w.i)){ const t = b && this.beside(w, b, 'kneel', [2, 4]); if (t){ t.pack = w.i; return t; } this.laid.delete(w.i); }
      const o = [...this.laid].find(i => !this.guests.some(q => q !== w && (q.i === i && (q.lying || !q.hurt && this.p < .9) || q.task && q.task.pack === i))); if (o != null && !w.hurt){ const c = this.roll({i: o}), t = c && this.beside(w, c, 'kneel', [2, 4]); if (t){ t.pack = o; return t; } }      /* (theirs is up: a hand with whoever is slow, or hurt) */
      return r < .4 && this.round(w, [F[0], F[1]], 1.5, 3, pick(['sort', 'stretch', 'talk', 'lift']), [5, 9]) || this.round(w, F, 2.4, 4.6, pick(['look', 'talk', 'sort']), [6, 12]); }
    if (w.hurt && b && this.p < .74) return {at: [b[0], b[1]], bed: b, act: null, wait: [9, 14]};
    if (w === this.medic && down && r < (k === 1 ? .85 : .5)){ const c = this.roll(down), t = c && this.beside(w, c, 'bandage', [8, 14]); if (t){ t.mend = down; return t; } }
    if (k < 2) return this.gather(w, ['eatsit', 'eatsit', 'sipsit'], ['eat', 'eat', 'sip', 'warm']);
    if (dark && b){ const n = this.guests.filter(q => !q.hurt), on = n.length ? n[Math.floor((this.p - EPICREST.eat)/(EPICREST.wake - EPICREST.eat)*n.length*.999)] : null; if (on === w){ w.hold = holdLantern; return this.round(w, F, 3.6, 5.6, 'look', [8, 15]); } return {at: [b[0], b[1]], bed: b, act: null, wait: [9, 14]}; }
    if (b && w.own < .36 && this.p > .4 && this.p < .75 && this.guests.filter(q => q !== w && (q.lying || q.task && q.task.bed)).length < 2) return {at: [b[0], b[1]], bed: b, act: null, wait: [9, 14]};      /* (a doze by day for some, never all) */
    if (r < .34){ const t = this.job(w); if (t) return t; }
    return r < .5 ? this.round(w, F, 2, 4.4, pick(this.hard ? ['mend', 'wipe', 'look'] : ['mend', 'wipe', 'talk', 'stretch', 'look']), [9, 18]) : this.gather(w, this.hard ? ['warmsit', 'warmsit', 'writesit'] : ['talksit', 'dicesit', 'sipsit', 'readsit'], this.hard ? ['warm'] : ['talk', 'warm', 'sip']); }
  beside(w, b, act, wait){ for (const [x, y] of [[0, 1], [.6, 1], [-.6, 1], [0, -1], [1.5, 0], [-1.5, 0]]){ const t = this.to(w, [b[0] + x, b[1] + y], [b[0], b[1]], act, wait); if (t) return t; } return null; }
  live(w, r, dark, h){ const S = this.S, F = this.fire, G = this.guests, down = G.find(q => q.hurt && !q.tended);
    if (dark && !(S.nights && !w.kid) && !(S.watch && w.i === 0) && this.homes.length && (h < 12 || w.own < .7)){ const o = this.homes[w.i % this.homes.length]; for (const x of [0, .7, -.7, 1.3]){ const at = [o.x + o.w/2 + x, o.y + o.h + .45]; if (this.free(at[0], at[1])) return {at, face: [o.x + o.w/2, o.y], tent: true, act: null, wait: [40, 80]}; } }
    if (S.watch && w.i === 0){ if (dark) w.hold = holdLantern; return this.round(w, F, 4, 6, 'look', [12, 24]); }
    if (G.length && this.p < EPICREST.eat){ if (down && !w.kid && r < .3){ const b = this.roll(down), t = b && this.beside(w, b, pick(['bandage', 'serve']), [8, 14]); if (t){ t.mend = t.act === 'bandage' ? down : null; return t; } }
      const g = pick(G); if (this.known && r < .6 || w.host && r < .7) return !w.kid && r < .3 && this.seat(w, F, 'talksit') || this.round(w, [g.x, g.y], .9, 1.5, this.leg < 1 && r < .5 ? 'wave' : pick(['talk', 'serve', 'talk']), [7, 13]);
      if (!this.known && r < .4) return this.round(w, F, 3.6, 5.4, 'look', [6, 11], {face: [g.x, g.y]}); }      /* (strangers are watched from a little way off first) */
    if (w.kid) return r < .7 ? this.round(w, F, 2.2, 5.2, pick(['look', 'cheer', null]), [2, 6]) : this.gather(w, ['warmsit'], ['look']);
    if (h >= 18 || r < .22) return this.gather(w, G.length && this.known && !this.hard ? ['talksit', 'sipsit', 'dicesit'] : ['talksit', 'sipsit', 'warmsit'], ['talk', 'warm', 'sip']);
    return this.job(w) || this.round(w, F, 2, 4.6, pick(['mend', 'sort', 'talk', 'wipe']), [9, 18]); }
  arrive(w){ super.arrive(w); const t = w.task; if (w.bed && t.bed) Object.assign(w.bed, {type: 'bedroll', look: t.bed[2].look}); if (t && t.lay != null) w.after = () => this.laid.add(t.lay); else if (t && t.pack != null) w.after = () => this.laid.delete(t.pack); else if (t && t.mend) w.after = () => { t.mend.n = (t.mend.n || 0) + 1; if (t.mend.n > 1) t.mend.tended = true; }; else w.after = null;
    if (this.part === 3 && w.kind === 'guest' && t && t.pack == null) w.wait = Math.min(w.wait, 1.2); }      /* (time to be off: whatever they were at is cut short) */
  start(w){ if (w.after && !w.seated){ const f = w.after; w.after = null; f(); } super.start(w); }
  talky(w){ return w.kind === 'beast' ? 0 : super.talky(w); }
  talk(g, R, seen){ if (R.to.kind === 'beast') return null; const o = {rest: this.S.k, how: this.hard ? 'hard' : 'easy', known: this.known}, me = R.w.kind === 'guest', you = R.to.kind === 'guest';
    return me && you && Math.random() < .5 && topicExchange(g, R.w.name, 'camp', o, null, seen) || (me ? topicChat(g, R.w.name, 'camp', o, null, seen) : otherLine(g, 'folk', 'camp', o, null, seen)); }
  /* the camera drawn over to the fire, unhurried */
  eye(c, dt){ const k = 1 - Math.exp(-dt/EPICREST.eye), t = [this.fire[0] + .4, this.fire[1] + .6]; return c ? [c[0] + (t[0] - c[0])*k, c[1] + (t[1] - c[1])*k] : t; }
}

/* which rest is on screen now, if one is: {S, id, live: the hours after the scene, p how far through them} */
export function restOn(g){ const O = EPICREST.on && epicOn(g), C = O && O.cur; if (!C) return null; const P = EPICS[O.id], L = C.k === 'scene' ? C.o : O.last && O.last.o; if (!P || !L) return null;
  const kind = String(L.id || '').split(':').pop(); if (!['haven', 'carried', 'turnback'].includes(kind)) return null; const live = C.k !== 'scene'; if (live && C.k !== 'rest' && !(C.k === 'card' && kind === 'haven')) return null; if (!live && kind === 'turnback') return null;
  const back = kind === 'turnback' && O.haven >= 0, S = P.stages[back ? O.haven : O.si] || {}; if (S.map === 'landing' || (P.stages[O.si] || {}).map === 'landing') return null;
  const way = O.way.find(w => w.id === S.id), known = kind !== 'haven' || !!(way && way.day < dayNo(g)), hp = Object.values(L.hpStart || {});
  return {S, id: S.k === 'haven' && RESTS[S.id] ? S.id : 'bivouac', kind, live, back, known, hard: kind === 'carried' || hp.some(v => v < EPICREST.hurt), south: !!(S.fight || S.piece === 'bellows'), key: [O.id, O.si, O.seq, kind].join(':'), p: C.k === 'rest' ? Math.max(0, Math.min(1, (g.clock - C.at)/Math.max(1, C.until - C.at))) : C.card === 'choice' ? 0 : 1}; }

let ON = null;
export const restNow = () => ON, restHeld = sr => !!(ON && ON.live && ON.sr === sr);      /* (the hours of a rest: the camera is the fire's, not the scene's) */
/* the scene's frame with its rest in it (from main.js sceneFrame): `F` the frame as it was, null when no rest is on */
export function restFrame(sr, g, F, cam, held, now){ const N = restOn(g); if (!N){ ON = null; return null; }
  if (!ON || ON.k !== N.key || ON.sr !== sr && !N.live){ const src = N.back ? buildArea(hashSeed('resthaven', N.S.id) >>> 0, N.S.map || 'pass', N.S.land || {terrain: 'peaks', region: 'frostspine'}) : sr.d; ON = {k: N.key, sr, t: now, R: new EpicRest(g, src, N.id, Object.assign({party: sr.heroes.length + sr.npcs.length}, N))}; ON.R.same = !N.back; }
  ON.live = N.live; const R = ON.R, dt = Math.max(0, Math.min(.1, now - ON.t)); ON.t = now; if (N.live){ R.p = N.p; R.settle(sr); } R.step(g, N.p, dt);
  const own = [...R.walkers.values()].filter(w => !w.inTent), c = N.live && !held ? R.eye(cam, dt) : cam;
  return Object.assign(Object.create(sr), {d: R.d, explored: R.explored, visible: R.visible, heroes: N.live ? own : [...sr.heroes, ...sr.npcs, ...own], foes: N.live ? [] : F.foes, bubbles: N.live ? R.bubbles : [...(sr.bubbles || []), ...R.bubbles], home: F.home, bars: !N.live, cam: c, buildings: R.buildings, sky: F.sky, ambient: F.ambient, stage: null, stageGround: F.stageGround || null}); }
