// the days before and after the Ashfall War (view/warcamp.js, view/warmap.js): what is drawn is what is so.
//   site    the ground stands only while the host gathers and for WARCAMP.days after the war, never while it is fought
//   come    the companies come in over the hours by the road, never all at once, and never more than 80 people on the ground
//   night   deep in the night most are in their tents
//   after   the hurt lie at the cots, the cairns grow by the day, and there is a feast fire only after a war that was won
//   map     the host's ground lies on dry land outside Highmoor, the riders end at it, the dragon passes only near the war
//   save    nothing of it written to the save
// Its canary (canary()): a host that is all there at once, and too large, must be caught.
import { F, ROOT } from './lib.mjs'; import { stubCanvas } from './leave200.mjs';
const A = 'the war, before and after', AT = 'src/view/warcamp.js', imp = p => import(ROOT + '/src/' + p), HOUR = 75, DAY = 1800;
export async function play(blind = false){ stubCanvas(); if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  const out = [], bad = m => out.push(F('error', A, m, AT)), N = {}, { newGuild } = await imp('sim/guild.js'), WC = await imp('view/warcamp.js'), WM = await imp('view/warmap.js'), AF = await imp('sim/ashfall.js'), R = await imp('sim/realm.js'), X = await imp('world/crossings.js'), W = WC.WARCAMP, was = [W.full, W.come];
  try { if (blind){ W.full = 150; W.come = [0, 0]; }
    const g = newGuild(), D = 40, at = (d, h) => { g.clock = d*DAY + h*HOUR; }; g.realm.rank = 6; at(D, 7); const Q = AF.fixAsh(g), day = R.dayNo(g), set = o => { Q.war = Q.ask = Q.last = Q.back = null; Object.assign(Q, o); };
    const people = m => [...m.walkers.values()], live = (m, secs, each) => { for (let t = 0; t < secs; t += .1){ g.clock += .15; m.seenT = performance.now() + 60000; m.sync(g); m.tick(g, .1); each && each(); } };
    set({}); if (WC.warSite(g) || WM.dragonAt(g)) bad('the ground or the dragon shows with no war near.');
    set({ask: {day, yes: true}}); const S = WC.warSite(g); if (!S || S.k !== 'muster') bad('no ground while the host gathers.');
    set({ask: {day, yes: true}, war: {}}); if (WC.warSite(g)) bad('the ground stands while the war is fought.');
    for (const [n, k] of [[0, 'after'], [W.days - 1, 'after'], [W.days + 1, null]]){ set({last: {won: true, day: day - n, burned: []}}); const s = WC.warSite(g); if ((s ? s.k : null) !== k) bad(`${n} days after the war the ground is ${s ? s.k : 'gone'}.`); }
    /* the muster: from its first hours to the next night */
    set({ask: {day, yes: true}}); const kept = JSON.stringify(g.realm), S0 = WC.warSite(g), m = new WC.WarCamp(g, S0); let most = 0, wrong = 0, seen = new Set(); m.sync(g); for (const w of m.walkers.keys()) seen.add(w); N.first = m.walkers.size;
    const watch = () => { most = Math.max(most, m.walkers.size); for (const [k, w] of m.walkers) if (!seen.has(k)){ seen.add(k); if (w.x < 40 || Math.abs(w.y - 21.5) > 2.6){ wrong++; if (process.env.V) console.log(k, w.x.toFixed(1), w.y.toFixed(1), (g.clock % DAY/HOUR).toFixed(1)); } } };
    live(m, 460, watch); at(D + 1, 12); const m2 = new WC.WarCamp(g, WC.warSite(g)); m2.sync(g); live(m2, 20); N.full = m2.walkers.size; N.most = most; N.wrong = wrong;
    if (Math.max(most, N.full) > 80) bad(`${Math.max(most, N.full)} people on the ground at once, past the 80 agreed.`); if (N.full < 40) bad(`only ${N.full} on the ground once the host is in.`); if (N.first > N.full*.6) bad(`${N.first} of ${N.full} were there from the first hour: nobody was seen to come.`); if (wrong) bad(`${wrong} came onto the ground from nowhere, not by the road.`);
    at(D + 1, 26.5); const m3 = new WC.WarCamp(g, WC.warSite(g)); m3.sync(g); live(m3, 60); const abed = people(m3).filter(w => w.inTent || w.lying).length; N.abed = abed + '/' + m3.walkers.size; if (abed < m3.walkers.size*.7) bad(`${abed} of ${m3.walkers.size} in their tents at half past two at night.`);
    /* after it */
    const cairns = []; for (const [n, won] of [[0, true], [3, true], [0, false]]){ at(D + n, 11); set({last: {won, day, burned: []}}); const c = new WC.WarCamp(g, WC.warSite(g)); c.sync(g); live(c, 40); cairns.push(c.d.objs.filter(o => o.type === 'cairn').length); const feast = c.fires.filter(f => !f.band).length; if (!!feast !== (won && n <= W.feast)) bad(`${feast ? 'a feast fire' : 'no feast fire'} ${n} days after a war ${won ? 'won' : 'lost'}.`); if (n === 0 && !people(c).some(w => w.lying)) bad('none of the hurt at the cots after the war.'); if (c.walkers.size > 80) bad(`${c.walkers.size} on the field, past the 80 agreed.`); }
    N.cairns = cairns.join(); if (!(cairns[1] > cairns[0])) bad('no company raised a cairn as the days went.');
    /* the realm map */
    const P = WM.warPt(); if (X.waterAt && X.waterAt(P[0], P[1])) bad('the host\'s ground lies in the water.'); at(D, 8); set({ask: {day, yes: true}}); let rode = 0, end = 0, past = 0; const s = WC.warSite(g);
    for (let i = 0; i < 260; i++){ g.clock += 15; for (const r of WM.warRiders(g, s)){ rode++; const e = r.path[r.path.length - 1]; end = Math.max(end, Math.hypot(e[0] - P[0], e[1] - P[1])); if (r.f < 0 || r.f > 1) bad('a company rides off its road.'); } if (WM.dragonAt(g)) past++; }
    N.rode = rode; N.end = Math.round(end); N.past = past; if (!rode) bad('no company was seen on the roads.'); if (end > 70) bad(`the riders stop ${Math.round(end)} short of the ground.`); if (!past || past > 200) bad(`the dragon was over the land in ${past} looks of 260.`);
    at(D, 7); set({ask: {day, yes: true}}); if (JSON.stringify(g.realm) !== kept) bad('the ground wrote to the save.');
  } finally { [W.full, W.come] = was; }
  return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play(true)).out;
if (process.argv[1] && process.argv[1].endsWith('warcamp451.mjs')) for (const b of [false, true]){ const r = await play(b); console.log(b ? 'canary' : 'check', JSON.stringify(r.N), r.out.map(o => o.text || o.msg || JSON.stringify(o)).join(' | ')); }
