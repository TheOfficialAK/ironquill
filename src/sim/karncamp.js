/* The two camps of the Crucible Under Karn (sim/scene.js buildArea hands the map 'karncamp' here): a built room with the
   way through it along its near side, so the parties come in at one end and go on at the other. What stands in it and who
   does what are the view's (view/epicrest.js). Pure: the same camp every visit. */
import { T } from './dungeon.js';
import { SFK } from './scene.js';
export function buildKarnCamp(seed, land){
  const W = 29, H = 23, X0 = 2, X1 = 26, Y0 = 4, LANE = 17, tiles = new Uint8Array(W*H).fill(T.VOID), block = new Uint8Array(W*H), road = new Uint8Array(W*H), fk = new Uint8Array(W*H), at = (x, y) => y*W + x, rest = land && land.camp === 'rest';
  const open = (x, y) => { tiles[at(x, y)] = T.FLOOR; fk[at(x, y)] = SFK.flag; };
  for (let y = Y0; y <= LANE + 1; y++) for (let x = X0; x <= X1; x++) open(x, y);
  /* the chapel's far end is a five sided apse, the rest's corners are cut off where the vault comes down */
  for (let y = Y0; y < Y0 + 3; y++) for (let x = X0; x <= X1; x++) if (!rest && (x < X0 + 3 - (y - Y0) || x > X1 - 3 + (y - Y0)) || rest && y === Y0 && (x === X0 || x === X1)){ tiles[at(x, y)] = T.VOID; }
  for (const x of [0, 1, W - 2, W - 1]) for (const y of [LANE, LANE + 1]) open(x, y); for (let x = 0; x < W; x++) for (const y of [LANE, LANE + 1]) road[at(x, y)] = 1;
  const decals = [[3, 12, 'd_crack'], [6, 15, 'd_rubble'], [7, 13, 'd_dirt'], [12, 16, 'd_crack'], [15, 13, 'd_dirt'], [18, 16, 'd_rubble'], [21, 15, 'd_dirt'], [25, 12, 'd_crack'], [4, 7, 'd_dirt'], [10, 18, 'd_dirt'], [22, 18, 'd_crack'], [2, 15, 'd_rubble'], [26, 16, 'd_rubble']].map(([c, r, type]) => ({c, r, type}));
  const mid = 14, spots = {start: [1.5, LANE + 1], end: [W - 1.5, LANE + 1], mid: [mid + .5, LANE + .9], north: [mid + .5, LANE - 2.5], south: [mid + 2.5, LANE + 1.5], set: [mid - 2.5, LANE - 1.5], camp: [mid + .5, LANE - .5], cover: []};
  const deco = [], hang = (x, y, face, type) => deco.push({c: x, r: y, face, type, k: type === 'itorch' ? undefined : 'wd', v: 0, span: 1});
  if (!rest){ hang(13, Y0 - 1, 'L', 'wd_rose'); for (const x of [8, 18]) hang(x, Y0 - 1, 'L', 'wd_window'); for (const x of [6, 11, 16, 21]) hang(x, Y0 - 1, 'L', 'wd_sconce'); for (const y of [9, 14]) hang(X0 - 1, y, 'R', 'wd_sconce'); hang(X0 - 1, 11, 'R', 'wd_window'); }
  else { for (const x of [4, 9, 16, 23]) hang(x, Y0 - 1, 'L', 'wd_sconce'); for (const x of [6, 20]) hang(x, Y0 - 1, 'L', 'wd_pegs'); for (const y of [8, 14]) hang(X0 - 1, y, 'R', 'wd_sconce'); hang(X0 - 1, 11, 'R', 'wd_pegs'); }
  return {W, H, tiles, block, fk, wk: null, sky: new Uint8Array(W*H), decals, props: [], deco, traps: [], gates: [], objs: [], low: [], hide: null, lastFloor: false, kind: 'scene', map: 'karncamp', under: true, built: true, region: (land && land.region) || 'cinder', rock: 'plain',
    rooms: [{id: 0, x: X0, y: Y0, w: X1 - X0 + 1, h: LANE + 2 - Y0, cx: 14, cy: 11, type: 'hall', links: []}], roomOf: new Int16Array(W*H).fill(0), start: spots.start, stairs: null, exit: -1, spots, road, line: null, ford: [], stream: null, seed: seed >>> 0, floor: 1, where: {kind: rest ? 'forge' : 'tenement', set: rest ? 'forge' : 'tenement', terrain: 'ash', region: 'cinder'}, olights: []}; }
