// The forge raised from its own sheet, 412 (the user, 15 Dec: "upgrade the forge but nothing here allows me to"; again
// 19 Dec with a screenshot: the third tab still read QUEUE AND SMITHS with no tier on it). The work of 4b400eb (branch
// work-menus) never reached a build; restored on work-412forge. The policing's pass:
//   data   the forge's third tab is THE FORGE and opens on the forge's own tier: what it gives now and next, the cost,
//          RAISE THE FORGE that starts the project (asked first), greyed with the reason; the old button that showed
//          only below tier 3 is gone; the tip and the handbook send the player to THE FORGE, not to a tab that no
//          longer exists; the raise the button calls really raises the forge past tier 3 (a guild at rank and purse)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the forge raised from its own sheet (412)', AT = 'src/view/hud.js forgeSheet tab forge';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT)), fs = await import('fs');
  const rd = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
  const H = rd('src/view/hud.js');
  if (!/\['forge', F\.queue\.length \? `THE FORGE \$\{F\.queue\.length\}` : 'THE FORGE', 'forgeHouse'\]/.test(H)) err('The forge\'s third tab is not called THE FORGE.');
  const at = H.indexOf("if (tab === 'forge'){"), body = at < 0 ? '' : H.slice(at, at + 6000);
  if (at < 0) err('The forge sheet has no THE FORGE tab.');
  else {
    if (!/RAISE THE FORGE TO TIER/.test(body)) err('THE FORGE tab offers no RAISE THE FORGE button.');
    if (!/startProject\(G, 'forge'/.test(body)) err('RAISE THE FORGE on THE FORGE tab does not start the forge\'s project.');
    if (!/askFirst\(/.test(body)) err('RAISE THE FORGE spends gold without asking first.');
    if (!/projectCost\(G, 'forge'/.test(body) || !/ROOMS\.forge\.eff\(nx\)/.test(body)) err('THE FORGE tab does not show the next tier\'s cost and what it gives.');
    if (/if \(t < 3\) B\.push\(btn\('UPGRADE THE FORGE'/.test(body)) err('The old UPGRADE THE FORGE button (shown only below tier 3) is back.'); }
  for (const [p, re, what] of [['src/view/nexttips.js', /QUEUE AND SMITHS|tab UPGRADE THE FORGE/, 'the forge tab\'s tip'], ['src/view/tips.js', /QUEUE AND SMITHS/, 'the forge queue\'s tip'], ['src/view/handbook.js', /UPGRADE THE FORGE:/, 'the handbook\'s forge page']])
    if (re.test(rd(p))) err(`${what} still names a tab the forge no longer has.`, p);
  const NT = (await imp('src/view/nexttips.js')).GEAR_LIST_TIPS || {};
  if (!NT.forgeHouse || !/RAISE THE FORGE/.test(NT.forgeHouse.how || '')) err('The tip of THE FORGE tab does not say RAISE THE FORGE.', 'src/view/nexttips.js');
  // the raise itself: a guild with its forge at tier 3, at the highest rank and with plenty, raises it to tier 4
  { const GU = await imp('src/sim/guild.js'), HA = await imp('src/sim/hall.js'), g = GU.newGuild();
    g.rooms = g.rooms || {}; g.rooms.forge = 3; g.project = null; g.gold = 1e9; g.materials = g.materials || {};
    const c0 = HA.projectCost(g, 'forge', {materials: false, craftsmen: false}) || {mats: {}, extra: {}};
    for (const k of new Set([...Object.keys(c0.mats || {}), ...Object.keys(c0.extra || {})])) g.materials[k] = 1e6;
    if (g.realm) g.realm.rank = 'S'; else g.rank = 'S';
    if (!(HA.maxTier('forge') > 3)) err(`The forge has only ${HA.maxTier('forge')} tiers; the tab's raise past tier 3 has nothing to raise.`, 'src/sim/hall.js');
    else { const r = HA.startProject(g, 'forge', {materials: false, craftsmen: false});
      if (r !== 'ok' || !g.project || g.project.room !== 'forge' || g.project.tier !== 4) err(`Raising a tier-3 forge from its tab did not begin tier 4 (${r}).`, 'src/sim/hall.js startProject'); } }
  return out; }
