/* THE UNENDING (R10, FN-U2/U3): the tower's page. Where it stands and the Foot; the guild's records each way (the highest
   floor whose stair a party reached, the longest climb in one go, the bands opened by their wardens); where a climb may
   start, each opening WHO CLIMBS (view/climbmustersheet.js: the Company, squads and guilds, iq-m5-403); a climb under
   way and how to watch it; the record stone's lines. Paged, never scrolled. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { onDay } from '../sim/calendar.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { stickTitles } from './mustersheet.js';
import { towerOpen, stoneLines, FOOT_ID } from '../sim/unending.js';
import { WAYS, startsFor, climbRecords } from '../sim/climb.js';
import { climbWaiting } from '../sim/waitroom.js';      // climbs of several guilds (R10 U6); who climbs is chosen on WHO CLIMBS (view/climbmustersheet.js, iq-m5-403)
import { epicOn, EPICS } from '../sim/epic.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function unendingSheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, B = []; panel(g, x, y, w, ht, 'THE UNENDING'); if (closeBtn) closeBtn();
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  if (!towerOpen(G)){ B.push(h.tbGo(g, 'The Unending stands once every mark of the end game is met, the day after the last.', x + 10, w - 20, FAINT, 6, 'THE END GAME', () => h.open({k: 'quests', tab: 'endgame', prev: h.modal}), 'quests', 'unending'));      /* (a button, not a menu path: the owner, 14 Dec) */
    h.pagedBlocks(g, 'unending', stickTitles(B), x, y + 12, w, y + ht - 8); return; }
  B.push(h.tb(g, 'At the Ashgate: the Spire into the sky and the Roots into the deep. Climbs start at the Foot of the Unending.', x + 10, w - 20, FAINT, 6, 'unending'));
  const O = epicOn(G), T0 = G.realm.trip, atFoot = !!(T0 && T0.phase === 'home' && T0.place === FOOT_ID);
  if (O && EPICS[O.id] && EPICS[O.id].kind === 'climb'){ const P = EPICS[O.id], S = P.stages[O.si] || {};
    head('THE CLIMB UNDER WAY', 'climb'); B.push(h.tbGo(g, `The Company is on ${P.name}: ${S.name || 'on the stair'}${O.climbed ? `, ${O.climbed} floor${O.climbed === 1 ? '' : 's'} climbed this time` : ''}.`, x + 14, w - 24, CREAM, 6, 'WATCH', () => h.companyView(), null, 'climb')); }
  else if (!atFoot) B.push(h.tbGo(g, 'The Company climbs from the Foot of the Unending.', x + 14, w - 24, CREAM, 6, 'GO TO THE FOOT', () => h.onTower && h.onTower(), null, 'unendingFoot'));
  { const W = climbWaiting(G); if (W && !O){ head('A CLIMB GATHERING', 'climbTogether'); B.push(h.tbGo(g, `${WAYS[W.way] ? WAYS[W.way].name : 'A climb'} from floor ${W.from}: the parties gather at the Foot and it sets out once every one is there.`, x + 14, w - 24, CREAM, 6, 'THE WAITING ROOM', () => h.open({k: 'waitroom', prev: h.modal}), null, 'climbTogether')); } }
  for (const R of climbRecords(G)){ head(R.name.toUpperCase(), 'climbRecord');
    B.push(h.tb(g, R.floor ? `Highest floor reached: ${R.floor}${R.day ? `, ${onDay(R.day, G)}` : ''}. Longest climb in one go: ${R.run} floor${R.run === 1 ? '' : 's'}.` : 'Not yet climbed.', x + 14, w - 24, R.floor ? CREAM : FAINT, 4, 'climbRecord'));
    const F = startsFor(G, R.way), go = WAYS[R.way].up ? 'CLIMB' : 'GO DOWN';
    if (R.with && R.with.length) B.push(h.tb(g, `Shared with ${R.with.length > 1 ? R.with.slice(0, -1).join(', ') + ' and ' + R.with[R.with.length - 1] : R.with[0]}, who climbed it beside the Company.`, x + 14, w - 24, DIM, 4, 'climbTogether'));
    /* WHO CLIMBS (iq-m5-403): every start floor opens the muster, the Company at the Foot or not, with squads and guilds to pick */
    const W = climbWaiting(G);
    if (O || W){ B.push(h.tb(g, `A climb may start at floor ${F.join(', floor ')}.`, x + 14, w - 24, DIM, 4, F.length > 1 ? 'warden' : 'climb')); continue; }
    for (const f of F) B.push(h.tbGo(g, f === 1 ? (WAYS[R.way].up ? 'Up the Spire from its first floor.' : 'Down into the Roots from their first floor.') : (f - 1) % 10 === 0 ? `From floor ${f}, the band its warden opened.` : `From floor ${f}, above the last landing reached.`, x + 14, w - 24, CREAM, 4, `${go} FROM FLOOR ${f}`,
      () => h.open({k: 'climbmuster', way: R.way, from: f, prev: h.modal}), null, f === 1 ? 'climb' : 'warden')); }
  const L = stoneLines(G); if (L.length){ head('THE RECORD STONE', 'recordStone');
    for (const s of L) B.push(h.tb(g, `${s.name}: ${WAYS[s.way] ? WAYS[s.way].name : s.way}, floor ${s.floor}${s.day ? `, ${onDay(s.day, G)}` : ''}.`, x + 14, w - 24, CREAM, 2, 'recordStone')); }
  h.pagedBlocks(g, 'unending', stickTitles(B), x, y + 12, w, y + ht - 8); }
