/* GROUND-NOSQ (R8; the user, 1 Dec: "for the ground/floor we should never see square-ish visuals"): the painted ground
   of the Quarter, a town, a northern rival's hall in snow and a dungeon read by tools/groundsq.cjs (with a game server on
   PORT): the colour's jump across cells' edges against inside them (tools/groundsqmetric.mjs) never past NOSQ.max, so
   no square patches or checker. The canary: a cell-checker ground must fail the same measure */
import { F, ROOT } from './lib.mjs';
import { cellEdgeRatio, checker } from '../groundsqmetric.mjs';
export const NOSQ = {max: 2};
export async function live(){
  const out = [], port = process.env.PORT || 8765, { execSync } = await import('child_process');
  try { execSync(`curl -s -f -o /dev/null http://localhost:${port}/src/main.js`, {timeout: 3000}); } catch (e){ return [F('info', 'world', `No game server on port ${port}: the ground was not read for square patches (tools/groundsq.cjs).`, 'tools/groundsq.cjs')]; }
  let txt = ''; try { txt = execSync(`node tools/groundsq.cjs ${port}`, {cwd: ROOT, timeout: 900000, encoding: 'utf8'}); } catch (e){ txt = String(e.stdout || '') + String(e.message || ''); }
  const rows = txt.trim().split('\n').map(l => { try { return JSON.parse(l); } catch (e){ return null; } }).filter(Boolean);
  for (const want of ['quarter', 'town', 'rival-snow', 'dungeon']){ const r = rows.find(q => q.name === want);
    if (!r || r.ratio == null) out.push(F('error', 'world', `The ground of the ${want} could not be read for square patches.`, 'tools/groundsq.cjs'));
    else if (r.ratio > NOSQ.max) out.push(F('error', 'world', `The ground of the ${want} shows square patches: its colour jumps ${r.ratio} times as much across cells' edges as inside them (at most ${NOSQ.max}).`, 'src/view/ground.js'));
    else out.push(F('info', 'world', `The ground of the ${want}: ${r.ratio} across cells' edges to inside them.`, 'tools/groundsq.cjs')); }
  for (const r of rows.filter(q => q.errors)) out.push(F('error', 'world', `The ground's reading hit a page error: ${r.errors[0]}`, 'tools/groundsq.cjs'));
  return out; }
export function canary(){ const w = 320, h = 200, u0 = -160, v0 = 40; return cellEdgeRatio(checker(w, h, u0, v0), w, h, u0, v0).ratio > NOSQ.max; }
