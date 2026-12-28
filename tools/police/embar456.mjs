// Alastair's health over his head wherever he fights (28 Dec, the user: "btw for Alastair that now can be downed, he should
// have a health bar yea"): it was drawn, but in a crowd his name was moved off it and everybody else's lay over it
//   data   the tag as the view makes it in every kind of fight (a raid on the hall, one watched again, a hunt or a giant, a
//          guild raid's dungeon, a rival's hall): a bar on his name, as full as his own health; none about the hall by day;
//          laid in a huddle: at his head, nobody's name or bar over the tag, its own the lowest part of it; his card in bed
// Its canary: the tag as it was (a name alone, its bar left to the crowd) must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'Alastair\'s health over his head in every fight', at = 'src/view/world.js', imp = f => import(ROOT + '/src/' + f);
const FIGHTS = {'a raid on the hall': {raid: {}}, 'a raid watched again': {raid: {}, bars: true}, 'a great beast hunt': {scene: {}, home: true, bars: true}, 'a guild raid\'s dungeon': {}};
export async function data(was){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const out = [], err = (m, f) => out.push(F('error', A, m, f || at));
  const W = await imp('view/world.js'), { textWidth } = await imp('gfx/font.js'), V = Object.values(W).find(v => typeof v === 'function' && v.prototype && v.prototype.unitTop0), g = new Proxy({globalAlpha: 1}, {get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; }});
  const top = (run, hp, foe) => { const v = Object.create(V.prototype); v.labels = []; v.nums = []; v.coverA = () => 1; const e = {id: 9, name: 'Alastair', cls: 'paladin', team: 0, emeritus: true, hp, maxHp: 100, x: 5, y: 5, aware: true, alive: true};
    v.unitTop0(Object.assign({heroes: [e], foes: []}, run), e, !!foe, false, 100, 100, g, 0); const L = v.labels.find(l => l.keep); if (L && was){ L.bw = L.bar ? L.bar.w : 0; L.bar = null; } return L; };
  for (const [n, run] of Object.entries(FIGHTS)) for (const hp of [100, 50, 8]){ const L = top(run, hp); if (!L) err(`No name over him in ${n}.`); else if (!L.bar) err(`No health bar with his name in ${n}.`); else if (L.bar.foe || Math.abs(L.bar.fw/L.bar.w - hp/100) > .05) err(`His bar in ${n} is not his health: ${L.bar.fw} of ${L.bar.w} at ${hp} in a hundred.`); }
  { const L = top({raid: {}}, 50, true); if (!L || !L.bar || !L.bar.foe) err('Riding on a rival\'s hall his bar is not drawn as the rest of the warband\'s.'); }
  { const L = top({home: true}, 60); if (!L || L.bar) err('A fight\'s bar over him about the hall with no fight on.'); }
  // a huddle at the gate: his tag laid at his head, clear of everybody's
  for (const k of [2, 3]){ const me = Object.assign(top({raid: {}}, 50), {x: 160, y: 60}), ns = [me, ...[[158, 58], [164, 61], [155, 63], [161, 66], [167, 57], [160, 52]].map(([x, y], i) => ({kind: 'name', x, y, text: ['Brann', 'Odrin', 'Wren', 'Brynja', 'Sigrun', 'Tove'][i], above: true, bw: 14}))];
    const R = W.stackNames(ns, k, textWidth), q = R.find(o => o.l === me), hit = (a, b) => a.x0 < b.x0 + b.tw && b.x0 < a.x0 + a.tw && a.y0 < b.y0 + b.th && b.y0 < a.y0 + a.th; if (!q){ err('In a huddle his tag is not laid.'); continue; }
    const foot = Math.round((me.y + 3)*k); if (Math.abs(q.y0 + q.th - foot) > 1 || Math.abs(q.x0 + q.tw/2 - me.x*k) > 1) err('In a huddle his name is moved off his own bar.');
    if (q.th < 9 + 4*k || q.tw < 14*k) err('His tag leaves no room for his bar.'); for (const o of R) if (o !== q && hit(o, q)) err(`${o.l.text}'s name lies over his tag.`); }
  // his card while he is in bed says for how long
  { const H = await imp('view/hallmap.js'), me = {id: 'x', name: 'Alastair', job: {}, staff: {id: 'f_alastair', fam: true}}, card = clock => H.HallMap.prototype.personInfo.call({walkers: new Map([['x', me]]), doingOf: () => 'In bed.'}, 'x', {clock, heroes: {}, realm: {emeritus: {bed: {from: 0, until: 750}}}}).now;
    if (!/about 10 hours/.test(card(0)) || !/about 1 hour\./.test(card(700)) || card(800) !== 'In bed.') err('His card does not say how long he keeps to his bed.', 'src/view/hallmap.js personInfo'); }
  return out.length ? out.filter((q, i) => out.findIndex(z => z.text === q.text) === i).slice(0, 8) : [F('info', A, 'a bar with his name in every kind of fight, as full as his health, at his head in a huddle; none by day.', at)]; }
export async function canary(){ const R = await data(true); return R.filter(f => f.sev === 'error').length >= 4 ? null : 'His name parted from his bar was not caught.'; }
