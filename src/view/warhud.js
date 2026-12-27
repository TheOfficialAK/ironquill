/* The Ashfall War's screen (AW4; the design's section 7, W4 A): the status strip, the front strip (the three lines and
   how each post stands: held, pressed, falling back, given up), the war's card (the wave and its captain, Ashgrave's parts
   or the Ember Heart, the speed box), the tab bar; and the cards that wait for you with time standing still, each with the
   Steward's call marked in gold and taken after WAR.askWait seconds of the war waiting (sim/war.js answer):
   - THE WAR COUNCIL: where each company stands, the Steward's plan; a tap on a company moves it to the next post.
   - A LULL: each badly hurt post: HOLD, FALL BACK, SEND THE RESERVE.
   - ASHGRAVE LANDS: STRIKE THE WINGS, THE CLAWS, THE TAIL, THE JAW, or THE STEWARD'S CALL.
   View only: answers go through sim/war.js answer, recorded for the war's replay. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, wrap } from '../gfx/font.js';
import { statusStrip, speedBox } from './header.js';
import { postsOf, coShare, answer, WAVES, WAR } from '../sim/war.js';
import { partBars } from './warview.js';
import { answerAsh } from '../sim/ashfall.js';
import { emJoins, EM_SAY } from '../sim/emeritus.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', RED = '#f27c5c', GREEN = '#7cc46a', AMBER = '#e0b040';
const BTN = 22, ROW = 28;
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const btn = (h, g, x, y, w, t, def, fn, tip) => { nine(g, 'plate', x, y, w, BTN, 4); if (def){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, BTN - 1); } T(g, t, x + w/2, y + (BTN - 6)/2, def ? GOLD : CREAM, 'center'); h.hits.unshift({x, y: y - 3, w, h: ROW, fn, tip}); };

/* how a post stands, for the strip: its colour and word */
export function postState(W, id){
  const Cs = W.cos.filter(C => C.post === id && C.state !== 'broken'); if (!Cs.length) return {c: FAINT, w: 'empty'};
  if (Cs.some(C => C.state === 'fall')) return {c: AMBER, w: 'falling back'};
  const s = Math.min(...Cs.map(C => coShare(W, C))), m = Math.min(...Cs.map(C => C.morale));
  return s < .35 || m < .3 ? {c: RED, w: 'badly pressed'} : s < .65 ? {c: AMBER, w: 'pressed'} : {c: GREEN, w: 'holding'}; }

export function warHud(h, g, W, H, top, cloud, X){
  const war = X.W; h.headerB = null;
  statusStrip(h, g, W, top, {place: 'Before Highmoor', cloud, tip: 'ashfall'});
  const y0 = top + 4 + 26, w = W - 8;
  // the front strip: three rows (outer, middle, last), six posts each
  const P = postsOf(war), cw = Math.floor((w - 110)/6);
  panel(g, 4, y0, w, 64, null);
  const waveName = war.wave < 0 ? 'the host gathers' : `wave ${war.wave + 1}: ${WAVES[war.wave].name}`;
  T(g, 'THE ASHFALL WAR', 12, y0 + 6, GOLD); T(g, war.lull > 0 ? `a lull before wave ${war.wave + 2}` : waveName, 12, y0 + 16, CREAM);
  for (let li = 0; li < 3; li++) for (let pi = 0; pi < 6; pi++){ const id = li*6 + pi, st = postState(war, id), x = 12 + pi*cw, y = y0 + 28 + li*11;
    g.fillStyle = st.c; g.fillRect(x, y, cw - 3, 8); h.hits.push({x, y: y - 2, w: cw - 2, h: 11, tip: 'warPost', fn: () => { X.follow = null; X.cam = [P[id].x, P[id].y]; X.z = 1; }}); }
  speedBox(h, g, W - 107, y0 + 8, 103);
  // Ashgrave's parts, or the Ember Heart
  const A = war.ash; let y1 = y0 + 70;
  if (A.state !== 'away'){ const bars = partBars(A), bh = 14 + bars.length*11; panel(g, 4, y1, w, bh, null);
    T(g, A.state === 'slain' ? 'ASHGRAVE IS SLAIN' : A.state === 'unbound' || A.state === 'unbinding' ? 'THE OLD FLAME UNBOUND' : 'ASHGRAVE THE OLD FLAME', 12, y1 + 5, A.state === 'unbound' ? RED : GOLD);
    bars.forEach(([n, f, br], i) => { const y = y1 + 15 + i*11; T(g, n, 12, y, br ? FAINT : CREAM); const bx = W - 120; g.fillStyle = '#2a1414'; g.fillRect(bx, y + 1, 100, 6); g.fillStyle = br ? '#55443c' : war.kill === PARTKEY[n] ? GOLD : RED; g.fillRect(bx, y + 1, Math.round(100*Math.max(0, f)), 6); if (br) T(g, 'BROKEN', bx + 50, y, FAINT, 'center'); });
    h.hits.push({x: 4, y: y1, w, h: bh, tip: A.state === 'unbound' ? 'emberHeart' : 'ashParts', fn: () => { X.follow = 'ash'; X.z = Math.max(.6, X.z); }}); y1 += bh + 4; }
  const navY = H - 40 - (h.bottom || 0), m0 = h._modal; h._modal = {k: 'war'}; h.drawNav(g, W, H, navY); h._modal = m0;      /* COMPANY lit (view/sheets.js SCENES.war); never through the setter, which took it for a sheet closing and laid that sheet's dim and CLOSE bar over the whole war every frame (452) */ h.hits.push(...h.navHits); h.footerT = navY; h.headerB = y1;
  if (war.ask) askCard(h, g, W, navY, war, X);
}
const PARTKEY = {'the left wing': 'wingL', 'the right wing': 'wingR', 'the foreclaws': 'claws', 'the tail': 'tail', 'the jaw and fire-throat': 'jaw'};

/* the card that waits: time stands still (h.deciding) until it is answered or the Steward's call is taken */
function askCard(h, g, W, bottom, war, X){
  h.deciding = true; const Q = war.ask, w = Math.min(W - 16, 320), x = Math.round((W - w)/2), left = Math.max(0, Math.ceil(WAR.askWait - Q.wait)), rows = [];
  let title, L;
  if (Q.k === 'council'){ title = 'THE WAR COUNCIL'; L = wrap('The Steward has drawn up the lines. A tap on a company sends it to the next post.', w - 20);
    const P = postsOf(war), pl = (Q.pick || (Q.pick = {places: Q.steward.places.map(p => Object.assign({}, p))})).places;
    const per = 5, pages = Math.ceil(pl.length/per), pg = Math.min(pages - 1, Q.pick.page || 0);      /* (every company, a page at a time: none left out of your reach, iq-m5-403) */
    for (const p of pl.slice(pg*per, pg*per + per)){ const C = war.cos[p.co]; rows.push({t: `${C.name}: ${P[p.post].name}, ${['outer', 'middle', 'last'][P[p.post].line]} line`, fn: () => { p.post = (p.post + 1) % 18; }}); }
    if (pages > 1) rows.push({t: `MORE COMPANIES (PAGE ${pg + 1} OF ${pages})`, fn: () => { Q.pick.page = (pg + 1) % pages; }});
    rows.push({t: 'TAKE THE FIELD', def: true, fn: () => answer(war, Q.pick)}); }
  else if (Q.k === 'lull') return lullCard(h, g, x, w, bottom, war, Q, left);
  else { title = 'ASHGRAVE LANDS'; L = wrap('He is down on the field. Where do the Company and the squads strike?', w - 20);
    const go = Q.steward.go; for (const [t, k] of [['STRIKE THE WINGS', 'wingL'], ['STRIKE THE CLAWS', 'claws'], ['STRIKE THE TAIL', 'tail'], ['STRIKE THE JAW', 'jaw']]){ if (war.ash.parts[k].broken) continue; rows.push({t, fn: () => answer(war, {part: k === 'wingL' && war.ash.parts.wingL.broken ? 'wingR' : k, go})}); }
    rows.push({t: 'THE STEWARD\'S CALL', def: true, fn: () => answer(war, null)}); }
  const ch = 18 + L.length*10 + 4 + rows.reduce((n, r) => n + (r.none ? 12 : ROW), 0) + 14, y = Math.max(h.headerB || 0, bottom - ch - 8);
  panel(g, x, y + 8, w, ch, title); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM)); h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}, tip: 'ashfall'});
  let by = y + 18 + L.length*10 + 4;
  for (const r of rows){ if (r.none){ T(g, r.t, x + 10, by, DIM); by += 12; continue; }
    btn(h, g, x + 10, by, w - 20, r.t + (r.def && !/STEWARD/.test(r.t) ? ' (THE STEWARD\'S)' : ''), r.def, r.fn, 'ashfall'); by += ROW; }
  T(g, `The Steward decides in ${left} s if you do not.`, x + w/2, by + 2, FAINT, 'center');
}

/* a lull's card (iq-m5-450), low at the foot so the field and its work show over it: one badly hurt post a page, its three
   choices side by side. A choice lit can be changed by going back a post; the last one chosen sends them all, and when the
   Steward's time runs out what you chose stands and the rest is his (the sim's own answer, kept as given) */
export function lullCard(h, g, x, w, bottom, war, Q, left){ const A = Q.steward.acts.slice(0, 3), n = A.length, K = Q.pick || (Q.pick = {page: 0, acts: {}}), pg = Math.max(0, Math.min(n - 1, K.page)), a = A[pg], P = postsOf(war), C = a && war.cos[a.co];
  const send = () => answer(war, {acts: Q.steward.acts.map(b => K.acts[b.co] ? {co: b.co, act: K.acts[b.co]} : b)}); if (left <= 1 && Object.keys(K.acts).length) return send();
  const L = wrap(C ? `${C.name} at ${P[C.post].name} is badly hurt.` : 'The next wave gathers.', w - 20), ch = 14 + L.length*10 + ROW + 14, y = bottom - ch - 8;
  panel(g, x, y, w, ch, n > 1 ? `A LULL: POST ${pg + 1} OF ${n}` : 'A LULL'); L.forEach((l, i) => T(g, l, x + 10, y + 12 + i*10, CREAM)); h.hits.unshift({x, y, w, h: ch, fn: () => {}, tip: 'ashfall'});
  const by = y + 14 + L.length*10, back = pg > 0 ? 34 : 0, bw = w - 20 - back - 8, bx = [0, .25, .57, 1]; if (back) btn(h, g, x + 10, by, 30, '<', false, () => { K.page = pg - 1; }, 'ashfall');
  if (C) [['HOLD', 'hold'], ['FALL BACK', 'fall'], ['SEND THE RESERVE', 'reserve']].forEach(([t, v], i) => btn(h, g, Math.round(x + 10 + back + bw*bx[i] + i*4), by, Math.round(bw*(bx[i + 1] - bx[i])), t, (K.acts[a.co] || a.act) === v, () => { K.acts[a.co] = v; if (pg < n - 1) K.page = pg + 1; else send(); }, 'ashfall'));
  T(g, `${K.acts[a && a.co] ? 'Your' : 'The Steward\'s'} choice is lit. He decides in ${left} s.`, x + w/2, by + ROW, FAINT, 'center'); }

/* THE ASHFALL WAR's call (sim/ashfall.js answerAsh): over the realm map, the town or the hall while his host gathers;
   time stands still while it waits, the Steward's march taken after a day if you are away */
export function marchCard(h, g, W, H, y){
  const G = h.guild, A = G && G.realm && G.realm.ashfall; if (!A || !A.ask || A.ask.yes || A.war || h.catchUp || h._marchCard === h.hits) return y; h._marchCard = h.hits;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), L = wrap('Ashgrave the Old Flame and his host gather on the road to Highmoor. The realm calls every guild to its walls: the Company, your squads and guilds as you choose them (WHO RIDES), and the houses\' knights.' + (emJoins(G, 'war') ? ' ' + EM_SAY.card : ''), w - 20);
  const ch = 18 + L.length*10 + 4 + 3*ROW + 4; h.deciding = true;
  panel(g, x, y + 8, w, ch, 'THE ASHFALL WAR'); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM)); h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}, tip: 'ashfall'});
  let by = y + 18 + L.length*10 + 4;
  btn(h, g, x + 10, by, w - 20, 'MARCH ON HIGHMOOR (THE STEWARD\'S CALL)', true, () => { answerAsh(G, true, 'you'); h.note = {text: 'The Company marches on Highmoor.', t: 0}; }, 'ashfall'); by += ROW;
  btn(h, g, x + 10, by, w - 20, 'NOT YET', false, () => { answerAsh(G, false, 'you'); h.note = {text: 'The host keeps gathering. The Steward marches tomorrow if you do not.', t: 0}; }, 'ashfall'); by += ROW;
  btn(h, g, x + 10, by, w - 20, 'WHO RIDES', false, () => { h.open({k: 'warmuster'}); }, 'warMuster');      /* (your squads and guilds for the war, view/warmustersheet.js, iq-m5-403) */
  return y + 8 + ch; }

/* the way back to the war while you look elsewhere (it waits meanwhile): a chip under the strip, AT THE WALLS OF HIGHMOOR */
export function warChip(h, g, W, y){
  const t = 'THE ASHFALL WAR WAITS: BACK TO THE FIELD', w = Math.min(W - 16, t.length*5 + 24), x = Math.round((W - w)/2);
  // kept clear of the HUD's own boxes (h.reserve) and of every card drawn this frame (a card lays a hit over itself)
  const boxes = (h.reserve || []).concat(h.hits.filter(q => q.w >= 120 && q.h >= 40));
  const clash = yy => boxes.some(b => b.x < x + w && x < b.x + b.w && b.y < yy + BTN + 2 && yy - 2 < b.y + b.h);
  for (let n = 0; n < 60 && clash(y); n++){ const b = boxes.filter(q => q.x < x + w && x < q.x + q.w && q.y < y + BTN + 2 && y - 2 < q.y + q.h).sort((a, c) => (c.y + c.h) - (a.y + a.h))[0]; y = b.y + b.h + 4; }
  if (clash(y) || y + BTN > (h.navY || 1e9) - 2) return;      /* no room this frame: the tab COMPANY leads back all the same */
  nine(g, 'plate', x, y, w, BTN, 4); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, BTN - 1); T(g, t, x + w/2, y + (BTN - 6)/2, GOLD, 'center');
  h.hits.unshift({x, y: y - 3, w, h: ROW, tip: 'ashfall', fn: () => { h.warShown = true; h.modal = null; }}); }
