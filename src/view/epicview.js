/* Epic journeys on screen (iq-m5-187; the sim is sim/epic.js). Drawn in the HUD's style by the UI engine's rules: every
   line in full and wrapped, pages instead of scrolling, cards sized to their words, the bar at a sheet's foot.
   - epicLine: the stage's name and the three budgets in words (WARMTH plenty · LIGHT enough · FOOD running low), under
     the header of the epic's scene and its dungeon;
   - epicCards: the stage's end (A GOOD PLACE TO STOP · SAVED, CONTINUE, and at a haven LEAVE FOR NOW) and the master's
     door (GO IN or FALL BACK, the Steward's call marked); time stands still while one is up (hud.deciding);
   - epicAskCard: Osric's TAKE IT ON or NOT YET, over the realm map, the hall and a town;
   - epicChip: while the epic waits because the player is looking at another place, a chip to go back to it;
   - epicSheet: THE WAY SO FAR: a hand-drawn route of only what has been walked, the stages passed by name, the
     companions, the kit and the budgets. Never a count, never what is left.
   View only: answers go through sim/epic.js (answerCard, answerEpic). */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { EPICS, epicOn, epicCard, answerCard, answerEpic, fixEpics, BUDGETS, BUDGET_NAME, budgetWord, stageNow, wayList, KIT, epicReady, lowBudget, cardWords } from '../sim/epic.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const budCol = v => v >= .66 ? GREEN : v >= .34 ? CREAM : v >= .22 ? AMBER : RED;

/* the stage and the budgets, under the header (returns the height used) */
export function epicLine(h, g, x, y, w){
  const G = h.guild, O = G && epicOn(G); if (!O) return 0; const S = stageNow(G), parts = BUDGETS.map(b => [BUDGET_NAME[b], budgetWord(O.bud[b]), budCol(O.bud[b]), b]);
  g.fillStyle = 'rgba(16,13,22,.86)'; g.fillRect(x, y, w, 24);
  T(g, `${S ? S.word + ': ' + S.name.toUpperCase() : ''}`, x + 6, y + 3, GOLD); h.tipHit(x, y, w, 11, 'epicStage');
  const LG = EPICS[O.id] && EPICS[O.id].kind === 'legend'; if (LG) T(g, `${EPICS[O.id].name}  ·  level ${O.lv}`, x + 6, y + 13, FAINT);      // (a legendary dungeon burns no budgets)
  let bx = x + 6; for (const [nm, wd, col, b] of LG ? [] : parts){ const s1 = nm + ' ', tw = textWidth(s1) + textWidth(wd); if (bx + tw > x + w - 6) break;
    T(g, s1, bx, y + 13, FAINT); T(g, wd, bx + textWidth(s1), y + 13, col); h.tipHit(bx - 2, y + 11, tw + 4, 12, 'epicBudget:' + b); bx += tw + 12; }
  if (O.city){ const lab = 'THE MAKERS\' HALLS ›', tw = textWidth(lab); T(g, lab, x + w - 6, y + 3, GREEN, 'right'); h.hits.unshift({x: x + w - tw - 10, y, w: tw + 10, h: 12, fn: () => h.open({k: 'makers', back: null}), tip: 'makers'}); }      // the stay in Larkspire (iq-m5-219)
  h.hits.push({x, y, w, h: 24, fn: () => h.open({k: 'epic', back: null})});
  if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.boxes.push({n: 'epicline', x, y, w, h: 24});
  return 24; }

/* the cards inside the epic: the stage's end and the master's door */
export function epicCards(h, g, W, H){
  const G = h.guild, C = G && epicCard(G); if (!C || h.catchUp) return false; const O = epicOn(G), P = EPICS[O.id], S = P.stages[O.si] || {};
  h.deciding = true; const w = Math.min(W - 16, 300), x = Math.round((W - w)/2);
  const CW = cardWords(G, C), {title, say, opts} = CW;      // (each epic's own words, sim/epic.js cardWords: iq-m5-219)
  const L = wrap(say, w - 20), OL = opts.map(([lab, v, means]) => ({lab: lab + (v === C.def && opts.length > 1 ? ' (THE STEWARD\'S CALL)' : ''), v, ml: wrap(means, w - 24)}));
  const ch = 18 + L.length*10 + 4 + OL.reduce((a, q) => a + 22 + q.ml.length*10, 0), y = Math.round(Math.max(40, H*.42 - ch/2));
  panel(g, x, y, w, ch, title); L.forEach((l, i) => T(g, l, x + 10, y + 10 + i*10, CREAM));
  h.hits.unshift({x, y, w, h: ch, fn: () => {}});
  let by = y + 14 + L.length*10;
  for (const q of OL){ const bh = 16, def = q.v === C.def; nine(g, 'plate', x + 10, by, w - 20, bh, 4); if (def && OL.length > 1){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, bh - 1); }
    T(g, q.lab, x + w/2, by + 4, def ? GOLD : CREAM, 'center');
    h.hits.unshift({x: x + 8, y: by - 2, w: w - 16, h: bh + 4, fn: () => { answerCard(G, q.v); h.onGuild && h.onGuild(); }, tip: CW.tip});
    by += bh + 4; q.ml.forEach((l, i) => T(g, l, x + 12, by + i*10, DIM)); by += q.ml.length*10 + 2; }
  if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.boxes.push({n: 'epiccard', x, y, w, h: ch});
  return true; }

/* Osric's card: TAKE IT ON or NOT YET (over the realm map, the hall and a town; returns the card's bottom, or y) */
export function epicAskGeom(h, W, y){ const G = h.guild, E = G && G.realm && G.realm.epics, A = E && E.ask; if (!A || A.answer || h.catchUp) return null; const P = EPICS[A.id]; if (!P) return null;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), L = wrap(P.kind === 'own' ? `${P.hero} asks the Company: "${P.say}" Osric thinks you are ready to walk ${P.name} with them. It saves at every stage and waits while you are away.` : `${P.giver.name}, ${P.giver.role}, asks the guild: "${P.say}" Osric thinks the Company is ready for ${P.name}. It saves at every stage and waits while you are away; you watch it from the first step to the last.`, w - 20);
  const TT = Math.max(22, h.thumb ? h.thumb(0) : 22);      /* (the buttons a thumb tall, 13 Nov: the UI audit's tap floor) */
  return {x, y, w, L, P, A, TT, h: 18 + L.length*10 + 26 + (TT - 22) + 10}; }
export function epicAskCard(h, g, W, H, y){ const Q = epicAskGeom(h, W, y); if (!Q) return y; const {x, w, L, A} = Q, G = h.guild; h.deciding = true;
  const TT = Q.TT, ch = 18 + L.length*10 + 26 + (TT - 22); panel(g, x, y + 8, w, ch, Q.P.kind === 'own' ? 'A HERO\'S OWN' : 'AN EPIC JOURNEY'); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
  const by = y + 8 + ch - 22 - Math.round((TT - 22)/2), bw = Math.floor((w - 30)/2);
  h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}});
  [['TAKE IT ON', true], ['NOT YET', false]].forEach(([t, v], i) => { const bx = x + 10 + i*(bw + 10); nine(g, 'plate', bx, by, bw, 16, 4); T(g, t, bx + bw/2, by + 5, v ? GOLD : DIM, 'center');
    h.hits.unshift({x: bx - 2, y: by + 8 - Math.round(TT/2), w: bw + 4, h: TT, fn: () => { h.note = {text: answerEpic(G, v, A.id), t: 0}; h.onGuild && h.onGuild(); }, tip: 'epicAsk'}); });
  return y + 8 + ch; }

/* the chip while the epic waits for the player (they are looking at another place) */
export function epicChip(h, g, W, ry){ const G = h.guild, O = G && epicOn(G); if (!O || !h.epicHeld) return 0; const P = EPICS[O.id], txt = `${P.name.toUpperCase()} WAITS  ·  BACK TO IT`, tw = Math.min(W - 16, textWidth(txt) + 20), x = 8;
  g.fillStyle = '#0a0b0e'; g.fillRect(x, ry - 1, tw + 2, 16); g.fillStyle = '#2c2416'; g.fillRect(x + 1, ry, tw, 14); g.fillStyle = '#7ac8e8'; g.fillRect(x + 1, ry, 3, 14);
  T(g, txt.length*5 > tw - 12 ? 'THE JOURNEY WAITS  ·  BACK TO IT' : txt, x + 8, ry + 4, GOLD); h.hits.push({x, y: ry - 2, w: tw + 4, h: 18, fn: () => h.companyView(), tip: 'epicWaits'}); return 18; }

/* THE WAY SO FAR */
export function epicSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, E = fixEpics(G), O = E.on, id = O ? O.id : Object.keys(E.left)[0] || Object.keys(E.done)[0], P = EPICS[id];
  panel(g, x, y, w, ht, 'THE WAY SO FAR'); closeBtn();
  const B = []; if (!P){ B.push(h.tb(g, 'The guild has not set out on an epic journey yet.', x + 10, w - 20, DIM, 6, 'epic')); h.pagedBlocks(g, 'epic', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }      /* (the sheet's catch-all, as below) */
  const way = wayList(G, id);
  B.push(h.tb(g, `${P.name}${O ? '' : E.done[id] ? ': done' : ': left for now'}.`, x + 10, w - 20, GOLD, 4, 'epic'));
  // the route as walked, drawn by hand: a winding line through the stages passed, each a mark by its kind
  if (way.length){ const rh = 56; B.push({h: rh + 6, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, rh);
    const n = way.length, pts = way.map((s, i) => [x + 22 + (n > 1 ? i*(w - 44)/(n - 1) : (w - 44)/2), by + rh/2 + Math.round(Math.sin(i*1.7 + 1)*12)]);
    g.strokeStyle = '#a8adb8'; g.lineWidth = 1; g.setLineDash && g.setLineDash([3, 2]); g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px + .5, py + .5) : g.moveTo(px + .5, py + .5)); g.stroke(); g.setLineDash && g.setLineDash([]);
    pts.forEach(([px, py], i) => { const k = way[i].k, col = k === 'haven' ? GREEN : k === 'master' ? RED : k === 'deep' ? '#7a8ac8' : GOLD;
      g.fillStyle = '#0a0b0e'; g.fillRect(px - 3, py - 3, 7, 7); g.fillStyle = col; g.fillRect(px - 2, py - 2, 5, 5); });
    const [lx, ly] = pts[pts.length - 1]; if (O){ g.fillStyle = CREAM; g.fillRect(lx + 4, ly - 6, 1, 8); g.fillStyle = GOLD; g.fillRect(lx + 5, ly - 6, 4, 3); } }}); }
  for (const s of way){ const L = wrap(s.words, w - 30);
    B.push({h: 12 + L.length*10 + 4, draw: by => { T(g, s.name, x + 12, by, s.k === 'haven' ? GREEN : CREAM); T(g, s.k === 'haven' ? 'HAVEN' : s.k === 'master' ? 'MASTER' : s.k === 'deep' ? 'THE DEEP' : s.k === 'set' ? 'SET PIECE' : 'TREK', x + w - 12, by, FAINT, 'right');
      L.forEach((l, i) => T(g, l, x + 12, by + 11 + i*10, DIM)); }}); }
  if (!way.length) B.push(h.tb(g, 'Nothing walked yet: the journey has only begun.', x + 10, w - 20, DIM, 4));
  if (O){ B.push(h.tb(g, `With the Company: ${O.party.join(', ')}.`, x + 10, w - 20, CREAM, 6, 'epicCompany'));
    if (P.kind === 'legend'){ const A = ((G.realm.legend || {}).party || {}).allies || []; if (A.length) B.push(h.tb(g, `Beside it: ${A.map(a => a.name).join(' and ')}.`, x + 10, w - 20, CREAM, 6, 'legendGo')); if (O.havenAt) B.push(h.tb(g, `The last camp: ${O.havenAt}.`, x + 10, w - 20, FAINT, 4, 'legendCamp')); }
    else {
    B.push(h.tb(g, `Kit: ${(P.kit || []).map(k => (KIT[k] || {}).name).filter(Boolean).join(', ')}.`, x + 10, w - 20, DIM, 4, 'epicKit'));
    B.push(h.tb(g, BUDGETS.map(b => `${BUDGET_NAME[b].charAt(0) + BUDGET_NAME[b].slice(1).toLowerCase()} ${budgetWord(O.bud[b])}`).join('. ') + '.', x + 10, w - 20, CREAM, 4, 'epicBudget'));
    if (O.havenAt) B.push(h.tb(g, `The last haven: ${O.havenAt}. If the Company is beaten, those who live there carry it back.`, x + 10, w - 20, FAINT, 4, 'epicHaven')); } }
  else if (E.left[id] && P.kind === 'legend') B.push(h.tbGo(g, `The camp at ${E.left[id].havenAt.replace(/^The /, 'the ')} is kept for now.`, x + 10, w - 20, DIM, 4, 'WHO GOES DOWN', () => h.open({k: 'climbmuster', way: P.site, from: 1, prev: h.modal}), 'climbmuster', 'legendGo'));
  else if (E.left[id]) B.push(h.tbGo(g, `The way to ${E.left[id].havenAt || 'the trailhead'} is known. Take it on again to go back in${epicReady(G, id).length ? ' once the Company is ready' : ''}.`, x + 10, w - 20, DIM, 4, 'TAKE IT ON', () => h.open({k: 'quest', key: 'epic:' + id, prev: h.modal}), 'quest', 'epic'));      /* (a button, not a menu path: the owner, 14 Dec) */
  h.pagedBlocks(g, 'epic', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
