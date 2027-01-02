/* The watch frame (the owner, 15 Dec: "my interactions like tourneys are not visually seen... im just tapping shit and
   sending heroes but i see none of it, hence.. what cannot be seen... doesnt exist", and "i want depth"). One frame round
   every piece of the guild's work played out on the scene engine: a bout of the Guild Tourney, the joust, the archery or
   the melee on Highmoor's tourney ground, an iso instance like a camp (sim/tourney.js stages it, view/tourneyclips.js
   plays it, view/tourneyground.js gives it its crowd and its lists), a contract taken from a notice, a lent hero's day or a run with another guild (view/workreel.js:
   the way in, the master, the haul or the road home). main.js plays the scenes and keeps the frame's clock (2x, SKIP, the
   reel's next scene); this file draws what the frame adds over the scene:
   - the ribbon: WATCHING, what it is, the part playing, 2x and SKIP, and how far it has played;
   - a bout's scoreboard: our four's health against theirs, the day's rounds as pips, the herald's call as it opens;
   - the end: the bout's plate with the King's purse, the champions' plate once they are crowned before the King's stand
     on the ground itself (never a flat picture: the crowning is the reel's last scene), the archer's mark at the butts or
     the melee bout's end (real scenes on the combat engine, 15 Dec), or the work's card with what it paid, the coins flying into the purse once (view/tapfeel.js).
   - a bout between two other guilds, or another guild's beast round (the build after 409: fought on the combat engine as
     ours are, watched only when the player asks from THE GUILD TOURNEY): named for both guilds, their colours on the
     scoreboard, no purse;
   View only: everything shown was settled by the sim before it plays, so watching, 2x or SKIP changes nothing; a bout
   still being fought before the crowd has no 2x or SKIP, so nothing is seen before it has played (15 Dec). What it
   brings is paid as it airs, or at a SKIP (sim/tourney.js tourneySkip, main.js frameSkip). What
   moves (the pennants, the coins) moves each frame at full richness, each piece on its own phase. */
import { text as T, textWidth, fit } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { guildCols } from '../sim/heraldry.js';
import { HOUSES } from '../sim/houses.js';
import { ROUND_WORD } from '../sim/tourney.js';
import { FEEL } from './tapfeel.js';
import { liveDraw } from './framepace.js';
import { whole } from '../sim/numfmt.js';
import { isMany } from '../sim/squadnames.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', SHADOW = 'rgba(20,16,34,';
export const WATCH = {herald: 4.5, ribbon: 26, score: 20, card: 64};      // seconds the herald's card stands; the ribbon's, the scoreboard's and the work card's heights (px)
const nowS = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
const cap1 = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const roundWord = b => b.kind === 'beast' ? 'the beast round' : b.kind === 'joust' ? 'the joust' : b.kind === 'archery' ? 'the archery' : b.kind === 'melee' ? (b.last ? 'the melee\'s final' : 'the melee') : ROUND_WORD[b.round] || 'the bout';
/* who fights it: the «G», or another guild's hero in the archery or the melee (15 Dec) */
const sideOf = b => b.side ? b.side.name : '«G»', SideOf = b => b.side ? cap1(b.side.name) : 'The «G»', whoOf = b => b.side ? `${(b.names || [])[0] || 'Their best'} of ${b.side.name}` : (b.kind === 'archery' || b.kind === 'melee') ? `${(b.names || [])[0] || 'Ours'} for the «G»` : 'The «G»';
const secsW = t => `${Math.round(t*10)/10} seconds`;

/* the frame's handle for the HUD (made once a watch, its numbers brought up to date each frame) */
export function frameCtl(FS, G, act){ const F = FS.frame, C = F.ctl || (F.ctl = {F, fast(){ F.rate = F.rate > 1 ? 1 : 2; liveDraw(); }});
  C.kind = F.kind; C.at = (G.clock || 0) - FS.start; C.time = FS.e.scene.time; C.skip = act.skip; C.close = act.close; C.G = G; C.live = !!(F.b && (G.clock || 0) < F.b.start + F.b.time); return C; }      /* (live: still being fought before the crowd; no 2x or SKIP past it, 15 Dec) */
const champFinal = C => { const b = C.F.b, K = C.F.C; return C.kind === 'bout' && b.won && b.round === 2 && !b.kind && !b.other && K && K.champ === 'us'; };
const atEnd = C => C.kind === 'gone' ? false : C.F.R ? C.F.i >= C.F.R.clips.length - 1 && C.at >= C.time : C.at >= C.time;
const clipOf = C => C.F.R ? C.F.R.clips[C.F.i] || null : null;      // the scene of a reel playing now
/* how much has played, 0..1 (a reel: its scenes before this one and this one's share) */
function played(C){ if (C.kind === 'gone'){ const c = C.F.clip, n = C.F.n; return Math.max(0, Math.min(1, (n - 1 + Math.max(0, Math.min(1, (C.at - c.from)/Math.max(1, c.time - c.from))))/Math.max(n, C.F.reel.n))); }      /* (WHILE YOU WERE GONE: its moments one after another) */
  if (!C.F.R) return Math.max(0, Math.min(1, C.at/Math.max(1, C.time)));
  const cl = C.F.R.clips; let all = 0, done = 0; cl.forEach((c, i) => { all += c.time; if (i < C.F.i) done += c.time; }); return Math.max(0, Math.min(1, (done + Math.min(C.at, C.time))/Math.max(1, all))); }

/* ---- the top: ribbon, scoreboard, the herald ---- */
export function watchTop(hud, g, run, W, y){ const C = hud.watchCtl; if (!C) return 0; const F = C.F, w = W - 8, rh = WATCH.ribbon;
  nine(g, 'plate', 4, y, w, rh, 4);
  const sk = 'SKIP', fs = F.rate > 1 ? '1x' : '2x', skw = textWidth(sk) + 14, fw = textWidth(fs) + 14, cx2 = 4 + w - 6 - skw, cx1 = cx2 - 4 - fw, done = atEnd(C);
  const cl = clipOf(C), many = !!(F.R && F.R.clips.length > 1), gone = C.kind === 'gone' && F.clip, lead = gone ? cap1(gone.text) : 'WATCHING', title = gone ? `${F.n} OF ${F.reel.n}` : C.kind === 'bout' ? `THE GUILD TOURNEY: ${roundWord(F.b).toUpperCase()}` : F.R.title;
  const part = gone ? gone.sub || '' : C.kind === 'bout' ? (many && cl ? `${cl.cap}, ${F.i + 1} OF ${F.R.clips.length}` : F.b.kind === 'beast' ? `${sideOf(F.b)} against ${F.b.foe}` : F.b.kind === 'archery' ? `${whoOf(F.b)}, at the butts` : F.b.kind === 'melee' ? `${whoOf(F.b)} against ${F.b.rider || 'the other'} of ${F.b.foe || 'another guild'}` : `${sideOf(F.b)} against ${F.b.foe || 'the field'}`) : `${F.R.clips[F.i].cap}, ${F.i + 1} OF ${F.R.clips.length}`;
  T(g, lead, 12, y + 4, GOLD); T(g, fit(title, cx1 - 18 - textWidth(lead) - 6), 18 + textWidth(lead), y + 4, CREAM); T(g, fit(cap1(part), cx1 - 18), 12, y + 14, DIM);
  if (!done && !C.live){ [[cx1, fw, fs, () => C.fast(), 'watchFast'], [cx2, skw, sk, () => C.skip(), 'watchSkip']].forEach(([x, bw, t, fn, tip]) => { nine(g, 'slate', x, y + 4, bw, 16, 3); T(g, t, x + bw/2, y + 8, t === '1x' ? GREEN : GOLD, 'center');
    hud.hits.push({x: x - 2, y: y, w: bw + 4, h: rh, fn, tip}); }); }
  hud.hits.push({x: 4, y, w: done ? w : cx1 - 8, h: rh, fn: () => {}, tip: gone ? 'whileGone' : 'watchFrame'});
  // how far it has played: a groove with rounded ends, the played part lit
  const by = y + rh + 1, bw0 = w - 8, p = played(C); g.fillStyle = '#14121c'; g.fillRect(9, by, bw0 - 2, 3); g.fillRect(8, by + 1, bw0, 1);
  const pw = Math.round((bw0 - 2)*p); if (pw > 0){ g.fillStyle = '#b8862e'; g.fillRect(9, by, pw, 3); g.fillStyle = GOLD; g.fillRect(9, by, pw, 1); g.fillStyle = '#fff2c0'; g.fillRect(8 + pw, by, 1, 3); }
  let used = rh + 5;
  if (C.kind === 'bout'){ const sc = (!cl || (cl.score && cl.o && cl.o.id !== 'tourneyjoust')) && F.b.kind !== 'archery';      /* (the archery: one archer and the straw, its bar over the butt) */ if (sc) used += scoreboard(hud, g, run, W, y + used, C) + 2; if (C.at < WATCH.herald && F.i === 0) herald(g, W, y + used + 30, C); }      /* (the scoreboard while the bout itself is fought; the joust's riders are seen on the tilt, not in bars) */
  return used; }

/* our four's health against theirs, and the day's rounds as pips (each marked from the bouts already fought that day) */
function scoreboard(hud, g, run, W, y, C){ const F = C.F, b = F.b, G = C.G, h = WATCH.score, cols = guildCols(G);
  g.fillStyle = 'rgba(12,10,18,.72)'; g.fillRect(6, y, W - 12, h); g.fillRect(5, y + 1, W - 10, h - 2);
  const sum = L => { let a = 0, m = 0; for (const q of L){ if (!q || q.maxHp == null) continue; a += Math.max(0, q.alive === false ? 0 : q.hp); m += q.maxHp; } return m ? a/m : 0; };
  const ours = sum(run.heroes), theirs = sum(run.foes), half = Math.floor((W - 12)/2), pipW = 64, bw = half - pipW/2 - 34;
  const mc = b.side && b.side.cols ? b.side.cols : cols, fc = b.foeCols || ['#5a5f6e', '#c8ccd6'];      /* (another guild's hero in the melee in their own colours, 15 Dec) */
  pennant(g, 10, y + 3, mc[0], mc[1] || mc[0], 1, nowS()); bar(g, 26, y + 11, bw, ours, '#c83a3a', '#ee6a5a', false); T(g, fit(b.kind === 'melee' ? ((b.names || [])[0] || sideOf(b)) : sideOf(b), bw), 26, y + 2, CREAM);
  const foeName = b.kind === 'melee' ? (b.rider || b.foe || 'The other') : b.foe || 'The field', fx = W - 26; pennant(g, W - 10, y + 3, fc[0], fc[1] || fc[0], -1, nowS() + 1.3); bar(g, fx - bw, y + 11, bw, theirs, '#6a4fa0', '#a98ae0', true); T(g, fit(foeName, bw), fx, y + 2, CREAM, 'right');
  // the day's rounds: the first, the half-final, the beast round (when there is one), the final; the joust its own
  const day = b.other ? [b] : ((G.realm.tourney || {}).bouts || []).filter(q => q.day === b.day && q.start <= b.start), steps = b.other ? [[b.kind === 'beast' ? 'BEAST' : b.kind === 'joust' ? 'JOUST' : ['R1', 'HALF', 'FINAL'][b.round] || 'BOUT', q => q.id === b.id]] : b.kind === 'joust' ? [['JOUST', q => q.kind === 'joust']] : b.kind === 'melee' ? [['MELEE', q => q.kind === 'melee' && !q.side]] : [['R1', q => q.round === 0 && !q.kind], ['HALF', q => q.round === 1 && !q.kind], ['BEAST', q => q.kind === 'beast'], ['FINAL', q => q.round === 2 && !q.kind]].filter(([k]) => k !== 'BEAST' || b.kind === 'beast' || day.some(q => q.kind === 'beast') || (F.C && F.C.beast));
  const px0 = Math.round(W/2 - pipW/2), sw = Math.floor(pipW/steps.length);
  steps.forEach(([k, is], i) => { const q = day.find(is), cur = q && q.id === b.id, x = px0 + i*sw + sw/2, col = cur ? GOLD : q ? (q.won ? GREEN : AMBER) : FAINT;
    g.fillStyle = col; g.fillRect(x - 2, y + 4, 5, 3); g.fillRect(x - 1, y + 3, 3, 5); if (cur){ g.fillStyle = '#fff2c0'; g.fillRect(x - 1, y + 4, 1, 1); }
    if (cur) T(g, k, Math.round(W/2), y + 10, col, 'center'); });      // (the round playing named under the pips; the others by their colour: won, lost, to come)
  hud.hits.push({x: 6, y, w: W - 12, h, fn: () => {}, tip: b.kind === 'joust' ? 'tourneyJoust' : b.other ? 'tourneySideBout' : 'tourneyBout'});
  return h; }
function bar(g, x, y, w, v, dk, lt, rtl){ g.fillStyle = '#0e1013'; g.fillRect(x, y, w, 5); g.fillStyle = '#2a1620'; g.fillRect(x + 1, y + 1, w - 2, 3);
  const f = Math.round((w - 2)*Math.max(0, Math.min(1, v))), x0 = rtl ? x + w - 1 - f : x + 1; if (f > 0){ g.fillStyle = dk; g.fillRect(x0, y + 1, f, 3); g.fillStyle = lt; g.fillRect(x0, y + 1, f, 1); } }
/* a swallow-tailed pennant on its staff, stirring in the air (its own phase) */
function pennant(g, x, y, c0, c1, dir, t){ g.fillStyle = '#4a3a2a'; g.fillRect(x, y - 1, 1, 15); g.fillStyle = '#c8a050'; g.fillRect(x, y - 2, 1, 1);
  const k = Math.sin(t*3.1)*1.2; g.fillStyle = c0; g.beginPath(); g.moveTo(x + dir, y); g.lineTo(x + dir*12, y + 1 + k); g.lineTo(x + dir*8, y + 4 + k*.6); g.lineTo(x + dir*12, y + 7 + k); g.lineTo(x + dir, y + 8); g.closePath(); g.fill();
  g.fillStyle = c1; g.fillRect(x + (dir > 0 ? 1 : -4), y + 3, 4, 2); g.fillStyle = SHADOW + '.35)'; g.fillRect(x + (dir > 0 ? 1 : -1), y + 6, 1, 2); }
/* the herald's call as the bout opens: fades in, stands, fades out */
function herald(g, W, y, C){ const F = C.F, b = F.b, a = Math.min(1, C.at/.5, (WATCH.herald - C.at)/.6); if (a <= 0) return;
  const lines = [['THE HERALD CRIES', GOLD], [cap1(roundWord(b)) + '!', CREAM], [b.kind === 'beast' ? `${SideOf(b)} against ${b.foe}` : b.kind === 'archery' ? `${whoOf(b)}, to the line` : b.kind === 'melee' ? `${whoOf(b)} against ${b.rider || 'the other'}` : `${SideOf(b)} against ${b.foe || 'the field'}`, CREAM], [b.kind === 'beast' ? 'Drive it back to its pen!' : b.kind === 'archery' ? 'Bring the butt down, and quickly!' : 'Fight fair, and yield when beaten!', DIM]];
  const bw = Math.min(W - 40, Math.max(...lines.map(([l]) => textWidth(l))) + 52), bx = Math.round(W/2 - bw/2), bh = 52;
  g.globalAlpha = a; g.fillStyle = SHADOW + '.4)'; g.beginPath(); g.ellipse(W/2 + 4, y + bh + 4, bw/2, 5, 0, 0, Math.PI*2); g.fill();
  nine(g, 'plate', bx, y, bw, bh, 4); const t = nowS(); pennant(g, bx + 10, y + 16, guildCols(C.G)[0], guildCols(C.G)[1], 1, t); pennant(g, bx + bw - 10, y + 16, '#5a5f6e', '#c8ccd6', -1, t + 1.7);
  lines.forEach(([l, c], i) => T(g, fit(l, bw - 44), W/2, y + 6 + i*10, c, 'center')); g.globalAlpha = 1; liveDraw(); }

/* ---- the end ---- */
/* drawn once the last scene has played: true when the frame's card stands (the HUD keeps its back button under it) */
export function watchEnd(hud, g, run, W, H, navY){ const C = hud.watchCtl; if (!C || !atEnd(C)) return false; const k = Math.min(1, (C.at - C.time)/.4);
  g.globalAlpha = k; try { if (champFinal(C)) champCard(hud, g, W, navY, C); else if (C.kind === 'bout' && (C.F.b.kind === 'archery' || C.F.b.kind === 'melee')) eventCard(hud, g, W, navY, C); else if (C.kind === 'bout') boutCard(hud, g, W, navY, C); else workCard(hud, g, W, navY, C); } finally { g.globalAlpha = 1; }
  liveDraw(); return true; }
/* coins from the card's line to the purse, once a watch */
function paid(C, r, n){ if (C.F.paid) return; C.F.paid = true; const t = nowS(); for (let i = 0; i < n; i++) FEEL.flights.push({from: r, to: 'purse', pop: 'purse', t0: t + .25 + i*.07, i, last: i === n - 1}); liveDraw(); }
function goldLine(g, x, y, n, C, cw){ const s = `+${whole(n)} gold`, w = textWidth(s); coin(g, x - w/2 - 8, y + 3, nowS()); T(g, s, x + 4, y, GOLD, 'center'); paid(C, {x: x - w/2 - 10, y: y - 2, w: w + 16, h: 12}, Math.min(6, 3 + Math.floor(Math.log10(Math.max(1, n))))); }
function coin(g, x, y, t){ const s = Math.abs(Math.sin(t*4)); g.fillStyle = '#8a5a1a'; g.fillRect(x - 3, y - 2, 6, 5); g.fillRect(x - 2, y - 3, 4, 7); g.fillStyle = GOLD; g.fillRect(x - 2, y - 2, Math.max(1, Math.round(4*s)), 4); g.fillStyle = '#fff2c0'; g.fillRect(x - 1, y - 2, 1, 1); }
function card(g, W, navY, h){ const w = Math.min(W - 24, 300), x = Math.round(W/2 - w/2), y = navY - h - 10;
  g.fillStyle = SHADOW + '.45)'; g.beginPath(); g.ellipse(W/2 + 5, y + h + 3, w/2 - 6, 5, 0, 0, Math.PI*2); g.fill(); nine(g, 'plate', x, y, w, h, 4); return {x, y, w}; }
function boutCard(hud, g, W, navY, C){ const b = C.F.b, beast = b.kind === 'beast', joust = b.kind === 'joust', h = b.won && b.purse ? 52 : 42, R = card(g, W, navY, h);
  const head = beast ? (b.won ? `${b.foe} is driven back!` : `${b.foe} holds the sand`) : joust && b.other ? `${b.won ? (b.names || [])[0] : b.rider} takes the pass!` : joust ? (b.won ? 'The pass is won!' : 'Unseated') : b.won ? `${SideOf(b)} win ${roundWord(b)}!` : `${SideOf(b)} yield to ${b.foe}`;
  const sub = beast ? (b.won ? 'They ride into the final fresh.' : 'They ride into the final bruised.') : joust && b.other ? `${b.won ? b.rider : (b.names || [])[0]} is unseated.` : b.won ? (b.round === 2 ? (b.other ? `${SideOf(b)} are champions.` : 'The cup goes to the hall.') : 'On to the next round.') : b.other && b.round === 2 ? `${cap1(b.foe)} are champions.` : 'Bruised, and cheered off the sand.';
  T(g, fit(head, R.w - 16), W/2, R.y + 7, b.other ? CREAM : b.won ? GOLD : AMBER, 'center'); T(g, fit(sub, R.w - 16), W/2, R.y + 19, DIM, 'center');
  if (b.won && b.purse){ T(g, 'THE KING\'S PURSE', W/2, R.y + 31, FAINT, 'center'); goldLine(g, W/2, R.y + 41, b.purse, C, R.w); }
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: b.other ? 'tourneySideBout' : b.kind === 'beast' ? 'tourneyBeast' : joust ? 'tourneyJoust' : 'tourneyBout'}); }
function workCard(hud, g, W, navY, C){ const R0 = C.F.R, H0 = HOUSES[R0.house] || (R0.house ? {name: R0.house} : null), h = WATCH.card, R = card(g, W, navY, h);
  const one = R0.kind === 'squad' && !isMany(R0.who) ? 's' : '', head = R0.won ? `${R0.who} clear${one} ${R0.dest}` : `${R0.who} fall${one} back from ${R0.dest}`, note = R0.notice === 'urgent' ? 'The urgent notice is answered; the town is grateful.' : R0.notice === 'patron' ? `${H0 ? H0.name : 'The patron'} hears it done.` : R0.kind === 'squad' ? 'The squad\'s share comes home.' : R0.kind === 'lend' ? 'The hero comes home with the fee.' : 'The run\'s share comes home.';
  T(g, R0.title, W/2, R.y + 7, GOLD, 'center'); T(g, fit(head, R.w - 16), W/2, R.y + 19, R0.won ? CREAM : AMBER, 'center'); T(g, fit(R0.won ? note : 'They come home hurt, but whole.', R.w - 16), W/2, R.y + 31, DIM, 'center');
  if (R0.gold > 0) goldLine(g, W/2, R.y + 45, R0.gold, C, R.w); else T(g, 'Nothing paid this time.', W/2, R.y + 45, FAINT, 'center');
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: 'watchWork'}); }

/* the champions crowned: they were crowned before the King's stand on the ground itself (the reel's last scene, view/
   tourneyclips.js), so the plate only names them and pays the King's purse for the title */
function champCard(hud, g, W, navY, C){ const K = C.F.C || {}, h = 52, R = card(g, W, navY, h), t = nowS(), cols = guildCols(C.G);
  pennant(g, R.x + 10, R.y + 6, cols[0], cols[1], 1, t); pennant(g, R.x + R.w - 10, R.y + 6, cols[0], cols[1], -1, t + 1.7);
  T(g, 'CHAMPIONS OF THE GUILD TOURNEY', W/2, R.y + 7, GOLD, 'center'); T(g, fit('The «G» take the cup to the trophy hall', R.w - 44), W/2, R.y + 19, CREAM, 'center');
  const n = K.champPurse || C.F.b.purse; if (n){ T(g, 'THE KING\'S PURSE', W/2, R.y + 31, FAINT, 'center'); goldLine(g, W/2, R.y + 41, n, C, R.w); }
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: 'tourney'}); }
/* the archery's turn at the butts or a bout of the melee, as the sim fought it on the combat engine (sim/tourneyevents.js,
   15 Dec): the archer's mark, or who took the bout; the King's purse on the scene that ended the event won for the «G».
   Whether a mark was the field's best is told by the herald once the archery is over, never here before */
function eventCard(hud, g, W, navY, C){ const b = C.F.b, arch = b.kind === 'archery', who = (b.names || [])[0] || 'Ours', h = b.won && b.purse ? 52 : 42, R = card(g, W, navY, h), us = !b.side;
  const head = arch ? (b.mark != null ? `${who}: the butt down in ${secsW(b.mark)}` : `${who}: time, and the butt still stands`) : b.won ? `${who} takes the bout${us ? ' for the «G»' : ''}!` : us ? `${who} yields to ${b.rider || 'the other'}` : `${b.rider || 'The other'} takes the bout`;
  const sub = arch ? (b.mark != null ? 'The judges mark the time.' : `The judges mark the straw left: ${Math.round((b.straw || 0)*100)}%.`) : b.last ? (us && b.won ? 'The melee\'s laurel goes to the trophy hall.' : 'The melee\'s final is fought.') : b.won ? 'On to the next bout.' : 'Bruised, and cheered off the sand.';
  T(g, fit(head, R.w - 16), W/2, R.y + 7, us ? (b.won || (arch && b.mark != null) ? GOLD : AMBER) : CREAM, 'center'); T(g, fit(sub, R.w - 16), W/2, R.y + 19, DIM, 'center');
  if (us && b.won && b.purse){ T(g, 'THE KING\'S PURSE', W/2, R.y + 31, FAINT, 'center'); goldLine(g, W/2, R.y + 41, b.purse, C, R.w); }
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: 'tourneyEvents'}); }
