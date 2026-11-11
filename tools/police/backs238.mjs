// The champions' crowns and the mythic masters seen from behind (iq-m5-238; the user, 11 Nov): the crown's back drawn on
// the front's grid and anchor, swapped in for the rig's view 'back'; every mythic master drawn from behind, by the rig's
// own turn. Read only; layer data.
import { readFileSync } from 'fs';
const AREA = 'backs: crowns and mythic masters (iq-m5-238)', F = (sev, area, msg, file) => ({sev, area, msg, file});
export async function data(){
  const out = [], err = (m, f) => out.push(F('error', AREA, m, f));
  const { META } = await import('../../src/gfx/atlas-meta.js'), M = await import('../../src/view/mythicart.js');
  const f = META.mx_crown, b = META.mx_crown_bk;
  if (!b) err('No back drawn for a champion\'s crown (mx_crown_bk).', 'tools/art/backs238.py');
  else if (!f || f[2] !== b[2] || f[3] !== b[3] || f[4] !== b[4] || f[5] !== b[5]) err('The crown\'s back is not on its front\'s grid and anchor, so it would jump as the figure turns.', 'tools/art/backs238.py');
  const W = readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8');
  if (!/RG && RG\.view === 'back' \? 'mx_crown_bk'/.test(W)) err('The crown is not swapped for its back when the rig shows a monster from behind.', 'src/view/world.js');
  if (!/drawMythic\([^)]*back: viewFor\(/.test(W)) err('The mythic masters are not told when they are seen from behind.', 'src/view/world.js');
  for (const k of M.MYTHIC_ART) if (typeof M.MYTHIC_BACK[k] !== 'function') err(`The mythic master ${k} has no back drawn.`, 'src/view/mythicart.js');
  // each back drawn without a throw on a canvas stand-in, its calls in the same counts as a front's (it is a figure, not a blank)
  const calls = fn => { let n = 0; const P = new Proxy({}, {get: (o, k) => k === 'createRadialGradient' ? () => ({addColorStop(){}}) : typeof k === 'string' && /^(globalAlpha|fillStyle|strokeStyle|lineWidth|globalCompositeOperation)$/.test(k) ? 0 : () => { n++; }, set: () => true});
    try { fn(P, 1.3, false, 0); } catch (e) { return -1; } return n; };
  for (const k of M.MYTHIC_ART){ const n = calls(M.MYTHIC_BACK[k]); if (n < 0) err(`The mythic master ${k}'s back throws when drawn.`, 'src/view/mythicart.js'); else if (n < 40) err(`The mythic master ${k}'s back draws almost nothing (${n} calls).`, 'src/view/mythicart.js'); }
  if (!out.length) out.push(F('info', AREA, `the crown's back on its front's grid; ${M.MYTHIC_ART.length} mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]`, 'tools/shots238.cjs'));
  return out;
}
