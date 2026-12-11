// Save compatibility (iq-m5-131): every save in tools/savecorpus/ (written by earlier builds' real game) loaded by this
// build's sim and played on (tools/savecompat.mjs, its node half); the browser half (the real game booting each save,
// saving and booting again) runs in the tools layer when the local server is up. A release must pass both.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT, F } from './lib.mjs';
import { readCorpus, nodeCheck, cloudCheck } from '../savecompat.mjs';
import { SAVE_VER, MIGRATIONS } from '../../src/sim/save.js';

export async function data(){
  const out = [], all = readCorpus(), ver = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/APP_VERSION = '([^']+)'/) || [])[1];
  if (!all.length) out.push(F('error', 'saves', 'The save corpus is empty: nothing proves an update can load a player\'s save.', 'tools/savecorpus/', 'node tools/savecompat.mjs --make .'));
  const builds = [...new Set(all.map(S => S.build))];
  if (builds.length < 2) out.push(F('warn', 'saves', `The save corpus holds saves from ${builds.length} build only; it should span several releases.`, 'tools/savecorpus/'));
  for (const L of ['contract', 'raid', 'scene', 'camp', 'veteran']) if (!all.some(S => S.label === L && S.reached !== false)) out.push(F('warn', 'saves', `No save in the corpus caught the moment "${L}".`, 'tools/savecorpus/'));
  if (!builds.includes(ver)) out.push(F('info', 'saves', `This build's own saves are not in the corpus yet (${ver}); add them at release: node tools/savecompat.mjs --make .`, 'tools/savecorpus/'));
  // the cloud's form of every save within Firestore's limits (iq-m5-131: as a nested map every save was refused)
  for (const S of all){ const C = await cloudCheck(S); for (const f of C.fails) out.push(F('error', 'saves', `${S.file}: ${f}`, 'src/net/cloudform.js', 'The guild travels as one string; keep every document of it within Firestore\'s limits.')); }
  // a roaming dragon in an older save flies off to the Ashgate on load (save version 9, the Ashfall War)
  { const V = all.filter(S => S.label === 'veteran').pop(); if (V){ const SV = await import('../../src/sim/save.js'), raw = V.keys && V.keys['ironquill.guild'] ? JSON.parse(V.keys['ironquill.guild']) : null;
      if (raw && raw.realm){ const g0 = JSON.parse(JSON.stringify(raw)); g0.saveVer = Math.min(g0.saveVer || 8, 8); const B = g0.realm.beasts || (g0.realm.beasts = {list: []}); (B.list || (B.list = [])).push({id: 9901, kind: 'dragon', tier: 'great', region: 'cinder', near: 'cinderhold', phase: 'roam', from: [0, 0], to: [0, 0], t0: 0, t1: 0});
        const g = SV.loadGuild(JSON.stringify(g0), null).guild; if (g.realm.beasts.list.some(b => b.kind === 'dragon' && !b.gone)) out.push(F('error', 'saves', 'A roaming dragon in an older save still roams after the load: Ashgrave must be met only in the Ashfall War.', 'src/sim/save.js MIGRATIONS[9]')); }
      else out.push(F('warn', 'saves', `${V.file}: could not read its guild to try the dragon's retirement.`, 'tools/police/savecompat.mjs')); } }
  for (let v = 1; v <= SAVE_VER; v++) if (typeof MIGRATIONS[v] !== 'function') out.push(F('error', 'saves', `Save version ${v} has no migration.`, 'src/sim/save.js MIGRATIONS'));
  return out;
}
export async function sim(o = {}){
  const out = [], days = o.days || 4;
  for (const S of readCorpus()){
    let r; try { r = await nodeCheck(S, days); } catch (e){ r = {fails: ['the check threw: ' + e.message]}; }
    for (const f of r.fails) out.push(F('error', 'saves', `${S.file} (${S.note}): ${f}`, 'tools/savecompat.mjs'));
  }
  return out;
}
/* the browser half, with the local server's port free (it serves the folder itself) */
export function tools(){
  const port = process.env.SAVECOMPAT_PORT || 19223; let txt = '';
  try { txt = execSync(`node tools/savecompat.mjs --days=1`, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 1800000*Math.max(1, +process.env.CHECKS_SLOW || 1), env: Object.assign({}, process.env, {PORT: String(port)})}); }
  catch (e){ txt = String(e.stdout || '') + String(e.stderr || ''); }
  if (!/all load and play on/.test(txt)) return [F('error', 'saves', `Save compatibility failed:\n${txt.split('\n').filter(l => /FAIL|node:|browser:|savecompat:/.test(l)).slice(0, 14).join('\n')}`, 'tools/savecompat.mjs')];
  return [];
}
