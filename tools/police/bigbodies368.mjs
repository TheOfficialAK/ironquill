// Checks for M6.8: the north's big bodies (the user, 29 Nov: "monsters should not be limited to single cell size and be
// bigger if necessary"; src/sim/bodies.js BIG, src/sim/path.js findPath foot, src/sim/run.js tryMove and dist).
//   data  the rules: a big body only in the north and only past twice a person's size, its radius past the old cap and
//         capped, a footprint path that never enters a passage narrower than the footprint and still finds the way
//         through a wide one; every northern master form drawn at its own size has a body of its own
//   live  a northern master's contract as the game builds it: the master takes up its room (a footprint, a radius past
//         0.6), never stands with its body in a wall, the party's blows still reach it, and the contract ends
// The canary hands judge() records that break each rule and must be told so.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/bodies.js BIG, src/sim/path.js findPath, src/sim/run.js tryMove';

export async function data(){
  const out = [], Bd = await imp('src/sim/bodies.js'), P = await imp('src/sim/path.js'), D = await imp('src/sim/dungeon.js'), M = await imp('src/sim/monsters.js');
  const B = Bd.BIG; if (!(B.max >= .9 && B.max <= 1.6)) out.push(F('error', 'bigbodies', `A big body's radius is capped at ${B.max}: between .9 and 1.6 tiles.`, AT));
  if (!(B.from > 1.9)) out.push(F('error', 'bigbodies', `Bodies past ${B.from} people take a footprint: only those past about twice a person.`, AT));
  const south = {where: {north: false}}, north = {where: {north: true}};
  const e1 = {bodySize: 2.8}; Bd.bigBody(south, e1); if (e1.foot) out.push(F('error', 'bigbodies', 'A body in a southern dungeon took a footprint: the south fights as it did.', AT));
  const e2 = {bodySize: 2.8}; Bd.bigBody(north, e2); if (!e2.foot || !(e2.bodyR > Bd.BODY.max)) out.push(F('error', 'bigbodies', 'A northern master 2.8 people tall took no footprint.', AT));
  const e3 = {bodySize: 1.2}; Bd.bigBody(north, e3); if (e3.foot) out.push(F('error', 'bigbodies', 'A person-sized northern foe took a footprint.', AT));
  // a room, a one-wide passage and a three-wide passage to a second room: the footprint takes only the wide one
  const W = 30, H = 20, d = {W, H, tiles: new Uint8Array(W*H)}, open = (x, y) => { d.tiles[y*W + x] = D.T.FLOOR; };
  for (let y = 4; y < 16; y++) for (let x = 2; x < 9; x++) open(x, y); for (let y = 4; y < 16; y++) for (let x = 21; x < 28; x++) open(x, y);
  for (let x = 9; x < 21; x++) open(x, 5);
  const narrow = P.findPath(d, 5, 10, 24, 10, {foot: 1}), plain = P.findPath(d, 5, 10, 24, 10, {});
  if (!plain) out.push(setupFail('bigbodies', 'the test floor has no way through for a person', AT));
  if (narrow) out.push(F('error', 'bigbodies', 'A big body found a way through a passage one cell wide.', AT));
  for (let y = 10; y < 13; y++) for (let x = 9; x < 21; x++) open(x, y);
  if (!P.findPath(d, 5, 10, 24, 10, {foot: 1})) out.push(F('error', 'bigbodies', 'A big body found no way through a passage three cells wide.', AT));
  for (const f of M.masterForms().filter(q => /^(shard|storm|beetle|moon|gaunt|finfolk|aurora)$/.test(q.fam) && /^mg/.test(q.layers[0]))) if (!f.layers[0]) out.push(F('error', 'bigbodies', `The ${f.fam} master has no form drawn.`, AT));
  out.push(F('info', 'bigbodies', `Big bodies: past ${B.from} people, radius ${B.k} a person up to ${B.max} tiles, a footprint a cell either side.`, AT));
  return out; }

export function judge(rec, where = 'the contract'){
  const out = [];
  if (!rec.big) out.push(F('error', 'bigbodies', `${where}: the northern master took no body of its size.`, AT));
  if (rec.inWall > 0) out.push(F('error', 'bigbodies', `${where}: a big body stood with its body in a wall ${rec.inWall} ticks.`, AT));
  if (rec.big && !(rec.hit > 0)) out.push(F('error', 'bigbodies', `${where}: the party never landed a blow on the big body.`, AT));
  if (!rec.ended) out.push(F('error', 'bigbodies', `${where}: the contract never ended.`, AT));
  return out; }

export async function play(siteId = 'stormeyrie', seed = 368){
  const R = await imp('src/sim/run.js'), O = await import(path.join(ROOT, 'tools/realopts.mjs')), Re = await imp('src/sim/realm.js'), P = await imp('src/sim/path.js');
  const site = Re.siteById(siteId); if (!site) return {setup: 'no site ' + siteId};
  const o = O.realOpts(site, seed); o.seed = seed; o.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const run = R.newRun(o); let big = 0, inWall = 0, hit = 0;
  const wall = (x, y) => !P.passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen);
  while (!run.result && run.t < 14000){ R.step(run);
    for (const f of run.foes) if (f.foot && f.alive){ big = Math.max(big, f.bodyR); const r = f.bodyR*.7; if (wall(f.x - r, f.y) || wall(f.x + r, f.y) || wall(f.x, f.y - r) || wall(f.x, f.y + r)) inWall++; if (f.hp < f.maxHp) hit = 1; } }
  return {big, inWall, hit, ended: !!run.result, won: run.result && run.result.won}; }

export async function live(){ const rec = await play(); if (rec.setup) return [setupFail('bigbodies', rec.setup, AT)]; const out = judge(rec, 'the Stormwings\' Eyrie');
  out.push(F('info', 'bigbodies', `The Stormwings' Eyrie: the master's body ${rec.big.toFixed(2)} tiles, ${rec.won ? 'won' : 'lost'}.`, AT)); return out; }
export const CANARY = [{big: 0, inWall: 0, hit: 1, ended: true}, {big: 1, inWall: 9, hit: 1, ended: true}, {big: 1, inWall: 0, hit: 0, ended: true}, {big: 1, inWall: 0, hit: 1, ended: false}];
