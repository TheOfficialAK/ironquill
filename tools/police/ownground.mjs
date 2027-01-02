// Each hero their own ground (src/view/ownground.js; the user, 30 Dec: "heroes tend to bunch up a lot like they don't know
// where to stand"). Two real contracts stepped with the view's places worked out every step: the run ends exactly as it does
// without them, nobody is ever drawn in a wall or further from their mark than the reach, and where the party stands (after a
// fight, or leaving one to a hero who came to learn) far fewer are drawn over one another than where the sim has them.
import { pathToFileURL } from 'node:url';
const ROOT = new URL('../../', import.meta.url).pathname, imp = p => import(pathToFileURL(ROOT + p).href), AT = 'src/view/ownground.js';
const F = (level, area, text, where) => ({level, area, text, where: where || ''});
const PARTY = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Aelred', 'paladin']];

export async function live(bent){ await imp('src/sim/guild.js'); const R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), OG = await imp(AT), P = await imp('src/sim/path.js'), out = [], bad = t => out.push(F('error', 'own ground', t, AT));
  const on = OG.OWN.on; if (bent) OG.OWN.on = false;
  try { let a = 0, b = 0, n = 0; for (const [gr, k] of [[2, 0], [3, 1]]){ const site = RL.SITES.filter(q => q.grade === gr && !q.dyn)[k], mk = () => { const o = RO.realOpts(site, 2100 + gr); o.seed = 2100 + gr; o.level = site.level; o.party = PARTY.map(([name, cls]) => ({name, cls, lv: site.level + 9})); o.learner = {name: 'Tamsin', cls: 'warlock', lv: Math.max(1, site.level - 2)}; return R.newRun(o); };
      const key = r => JSON.stringify([r.t, r.heroes.map(h => [h.x, h.y, h.hp]), r.result && r.result.win, r.log.length]), play = see => { const run = mk(); while (!run.result && run.t < 420){ R.step(run); if (see) see(run); } return key(run); };
      let walled = 0, far = 0, lx = 0, ly = 0, ls = 0; const seen = play(run => { const L = R.leader(run); if (!L) return; const G = OG.ownGround(run, run.t, L), H = run.heroes.filter(h => h.alive && !h.downed), at = h => { const q = G && OG.ownOf(G, h); return q ? [h.x + q.o[0], h.y + q.o[1]] : [h.x, h.y]; };
        ls = Math.hypot(L.x - lx, L.y - ly) < .004 ? ls + .05 : 0; lx = L.x; ly = L.y; for (const h of H){ const p = at(h); if (Math.hypot(p[0] - h.x, p[1] - h.y) > OG.OWN.reach + 1) far++; if ((p[0] !== h.x || p[1] !== h.y) && !P.passable(run.d, Math.floor(p[0]), Math.floor(p[1]), run.gateOpen)) walled++; }
        const back = h => h.still === 'letting them learn' && run.t - h.stillT < .2; if (run.inFight ? !H.some(back) : run.busy || ls < 1) return;
        for (const h of H){ if (run.inFight && !back(h)) continue; const near = f => Math.min(...H.filter(o => o !== h).map(o => { const p = f(h), q = f(o); return OG.seenApart(p[0] - q[0], p[1] - q[1]); })) < 18; n++; if (near(o => [o.x, o.y])) a++; if (near(at)) b++; } });
      if (seen !== play()) bad(`${site.name}: the contract ended otherwise with the places worked out, and they are for the eye alone`);
      if (walled) bad(`${site.name}: a hero was drawn in a wall ${walled} times`); if (far) bad(`${site.name}: a hero was drawn too far from where they are ${far} times`); }
    if (n < 2000) bad('the party hardly stood still at all, so nothing was measured'); else if (b > a*.75) bad(`the party stands in a knot: ${Math.round(b/n*100)} in a hundred still drawn over one another, ${Math.round(a/n*100)} before`); }
  finally { OG.OWN.on = on; } return out; }
export const canary = async () => (await live(true)).some(f => /in a knot/.test(f.text)) ? null : 'a party left standing where the sim puts it went unseen';
if (process.argv[1] && process.argv[1].endsWith('ownground.mjs')){ const t = Date.now(); console.log(process.argv[2] ? await canary() : await live(), Date.now() - t, 'ms'); }
