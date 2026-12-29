// HIDE and DIRECTOR (28 Dec, the user: "i like 1, 8, 4, 3"; view/director.js): the view that goes by itself to what is worth
// watching, and a screen with nothing on it
//   data   an hour of places put to the director: a fight cut to within seconds and seen to its end, no quiet place left before its
//          time, nothing shown for ever while there is another; whom it looks at (never a sleeper, talk first, not the same person
//          twice running); the clean screen draws nothing and takes no tap, gives way to a card that waits for him and to a page;
//          the unseen look at the screen can take every canvas call the interface makes; a touch ends the director before all else
// Its canary: a director that follows the best score alone (no holding) must be caught.
import fs from 'fs'; import path from 'path';
import { F, ROOT } from './lib.mjs';
import { stream } from './honest.mjs';
const A = 'the director and the clean screen (457)', imp = f => import(ROOT + '/src/' + f), read = f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
export async function data(was){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {}; const out = [], err = (m, f) => out.push(F('error', A, m, f || 'src/view/director.js'));
  const R = await imp('view/director.js'), { DIRECT } = R, D = R.newDirect(), rnd = stream('director457');
  /* an hour, a second at a time: the hall always there, the Company in a dungeon with fights now and then, a scene now and then */
  let fight = 0, scene = 0, wait = 0, longest = 0, stay = 0, shown = new Set(), cutFrom = 0, early = 0;
  for (let t = 0; t < 3600; t++){ D.t = t; if (!fight && rnd() < .012) fight = 10 + Math.floor(rnd()*50); if (!scene && rnd() < .003) scene = 40;
    const L = [{k: 'hall', s: 30 + 4*rnd()}, {k: 'co', s: fight ? 80 : 42 + 4*rnd()}]; if (scene) L.push({k: 'scene', s: 75});
    const C = L.find(p => p.k === D.key), p = was ? L.slice().sort((a, b) => b.s - a.s).find((q, i) => !i && q.k !== D.key) || null : R.pickPlace(D, L);
    if (p){ if (C && C.s >= DIRECT.hot) cutFrom++; else if (C && p.s < DIRECT.hot && t - D.at < DIRECT.stay) early++; R.goTo(D, p); stay = 0; shown.add(p.k); } else if (L.find(q => q.k === D.key).s < DIRECT.hot) longest = Math.max(longest, ++stay);
    const now = L.find(q => q.k === D.key); if (now.s < DIRECT.hot && (fight || scene)){ wait++; if (wait > DIRECT.calm + 1){ err('A fight went on unseen while a quiet place was shown.'); break; } } else wait = 0;
    if (fight) fight--; if (scene) scene--; }
  if (cutFrom) err(`A fight or a scene left before it was over (${cutFrom} in an hour).`); if (early) err(`A quiet place left before its time (${early} in an hour).`);
  if (longest > 240) err(`One quiet place shown for ${longest} seconds on end.`); if (shown.size < 3) err('Not every place was shown in an hour.');
  if (R.pickPlace(R.newDirect(), [])) err('Somewhere to go was found with nothing to show.');
  /* whom to look at */
  if (R.rate({}, {act: 'sleep'}) || R.rate({upstairs: 1}, {act: 'use'}) || R.rate({away: 1})) err('A sleeper, or somebody not to be seen, may be looked at.');
  if (!(R.rate({}, {talking: true}) > R.rate({}, {act: 'use'}) && R.rate({}, {act: 'use'}) > R.rate({}, {act: 'idle'}) && R.rate({}, {act: 'idle'}) > R.rate({animal: 'cat'}))) err('People talking, then people at something, do not come first.');
  { const S = R.newDirect(), P = [['a', 10], ['b', 6], ['c', 2], ['z', 0]].map(([id, r]) => ({id, r})), n = {}; let last = null, twice = 0; for (let i = 0; i < 400; i++){ S.t += 15; const b = R.pickShot(S, P, rnd); n[b.id] = (n[b.id] || 0) + 1; if (b.id === last) twice++; last = b.id; }
    if (n.z) err('Somebody with nothing to see was looked at.'); if (twice) err('The same person looked at twice running.'); if (!n.a || !n.b || !n.c) err('Somebody is never looked at.'); }
  /* a dungeon's fight: as near as everybody in it allows, everybody on the screen */
  const px = u => [(u.x - u.y)*16, (u.x + u.y)*8], w = 402, U = (x, y) => ({x: 40 + x, y: 40 + y, alive: true, aware: true});
  for (const k of [1, 2, 2.9]) for (const back of [0, 1]){ const run = {inFight: true, heroes: [U(0, 0), U(k, 0)].concat(back ? [U(-9, 7)] : []), foes: [U(0, k), U(k, k)]}, A = R.fitFight(run, w, w*2), m = px(A), at = run.heroes.slice(0, 2).concat(run.foes).map(px), X = at.map(q => q[0] - m[0]), Y = at.map(q => q[1] - m[1] - DIRECT.low*w*2/A.z), mid = V => Math.abs(Math.max(...V) + Math.min(...V))/2*A.z;
    if (A.z < DIRECT.lean[0] || A.z > DIRECT.lean[1]) err('A fight seen from too near or too far.'); if (mid(X) > w*.12 || mid(Y) > w*.12) err(`The fight is not in the middle of the screen${back ? ' when one of the party stands far behind it' : ''}.`);
    if (Math.max(...X.map(Math.abs))*A.z + DIRECT.side > w/2 + 1) err('Somebody in the fight is off the screen, or has no room for the words over them.'); if (A.z < DIRECT.close) err('A close fight is not seen from near.'); }
  if (R.fitFight({inFight: false, heroes: [U(0, 0), U(2, 1)], foes: []}, w).x != null) err('With no fight on, the view is taken from the party.');
  /* the clean screen, on the interface's own code */
  { const { Hud } = await imp('view/hud.js'), h = new Hud(); let drawn = 0, blind = 0; h.guild = null; h.mode = 'hall'; h.bottom = 0; h._modal = {k: 'hallmap'}; h.deciding = false; h.hinted = true;
    h.drawScreen = function(g){ g === R.BLIND ? blind++ : drawn++; this.hits = [{x: 0, y: 0, w: 9, h: 9}]; this.deciding = !!this.card; }; const look = () => { h._waitAt = -1e9; return h.cleanDraw(R.BLIND, null, 230, 499, 0, 1, null); };
    h.setClean(true); if (!look() || drawn || h.hits.length || h.reserve || h.headerB) err('The clean screen keeps something of the interface.', 'src/view/hud.js cleanDraw'); if (!blind) err('The clean screen never looks whether a card waits.', 'src/view/hud.js cleanDraw');
    h.card = true; if (look()) err('A card that waits for him stays hidden.', 'src/view/hud.js cleanDraw'); if (!h.clean) err('The clean screen is lost to a card.', 'src/view/hud.js cleanDraw'); h.card = false; if (!look()) err('The clean screen does not come back once the card is answered.', 'src/view/hud.js cleanDraw');
    { const M = await imp('view/setshow.js'); M.playMoment({k: 'piece'}); if (look()) err('A set\'s moment is played out unseen under a clean screen.', 'src/view/hud.js worldOnly'); M.playMoment(null); if (!look()) err('The clean screen does not come back after a set\'s moment.', 'src/view/hud.js cleanDraw'); }
    h.bout = {phase: 'part'}; if (look()) err('The card at the close of a recruit\'s bout stays hidden under a clean screen.', 'src/view/hud.js worldOnly'); if (h.worldOnly()) err('HIDE and DIRECTOR stand over the card at the close of a recruit\'s bout.', 'src/view/hud.js worldOnly'); h.bout = {phase: 'fight'}; if (!look()) err('The clean screen is lost while a recruit\'s bout is fought.', 'src/view/hud.js worldOnly'); h.bout = null;
    { const D = 86400, DAY = (await imp('sim/realm.js')).DAY || D, G = {gold: 500, heroes: {}, clock: 1680, realm: {trip: {phase: 'out', kind: 'move', dest: 'saltmere', party: [], start: 0, end: 36000, legs: null, events: [{id: 'toll', at: .05, vars: {}, res: {branch: 'pay', fx: {}}, scene: {o: {seed: 1, land: {}}}}]}}};
      h.guild = G; h.mode = 'road'; h.modal = h._modal = {k: 'road'}; const { wordWaits } = await imp('view/roadword.js'); let on = false; try { on = wordWaits(h); } catch (e) { err('The question on the road could not be asked: ' + e.message, 'src/view/roadword.js wordWaits'); }
      if (!on) err('A question on the road does not count as waiting.', 'src/view/roadword.js wordWaits'); else if (look()) err('A question on the road stays hidden under a clean screen.', 'src/view/hud.js cleanDraw');
      h.wordFold = G.realm.trip.events[0]; if (!look()) err('The clean screen does not come back once the question on the road is folded away.', 'src/view/hud.js cleanDraw'); h.wordFold = null; h.guild = null; h.mode = 'hall'; h.modal = h._modal = {k: 'hallmap'}; }
    h.setDirect(true); if (!h.direct || !h.clean) err('The director does not begin with a clean screen.', 'src/view/hud.js setDirect'); h._modal = {k: 'heroes'}; if (look() || h.clean || h.direct) err('A page opened over the clean screen does not bring the buttons back.', 'src/view/hud.js cleanDraw'); }
  /* every canvas call the interface makes can be made unseen */
  { const API = 'save restore translate scale rotate transform setTransform resetTransform clearRect fillRect strokeRect beginPath closePath moveTo lineTo arc arcTo ellipse rect roundRect quadraticCurveTo bezierCurveTo clip fill stroke drawImage putImageData fillText strokeText setLineDash getLineDash getTransform measureText createLinearGradient createRadialGradient createConicGradient createPattern getImageData isPointInPath'.split(' ');
    const src = ['view', 'gfx'].flatMap(d => fs.readdirSync(path.join(ROOT, 'src', d)).filter(f => f.endsWith('.js')).map(f => read(d + '/' + f))).join('\n'); for (const m of API) if (!R.BLIND[m] && new RegExp(`\\bg\\.${m}\\(`).test(src)) err(`The unseen look at the screen cannot take ${m}().`); }
  /* a touch gives the view back before anything else can take it */
  { const s = read('main.js'), a = s.indexOf('function press(ev)'), b = s.indexOf('hud.direct && !hud.waits4', a), c = s.indexOf('hud.holdDown(', a); if (a < 0 || b < 0 || b > c) err('A touch reaches the game before it ends the director.', 'src/main.js press'); }
  return out.length ? out.slice(0, 8) : [F('info', A, 'fights cut to and seen out, quiet places held, people picked, cards and pages let through, a touch ends it', 'src/view/director.js')]; }
export async function canary(){ const R = await data(true); return R.filter(f => f.sev === 'error').length >= 1 && R.some(f => /before/.test(f.text)) ? null : 'A director that never holds a view was not caught.'; }
