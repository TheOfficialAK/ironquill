/* The watch frame (the owner, 15 Dec: "my interactions like tourneys are not visually seen... im just tapping shit and
   sending heroes but i see none of it, hence.. what cannot be seen... doesnt exist", and "i want depth"). One frame round
   every piece of the guild's work played out on the scene engine: a bout of the Guild Tourney in the oval arena (sim/
   tourney.js stages it), a contract taken from a notice, a lent hero's day or a run with another guild (view/workreel.js:
   the way in, the master, the haul or the road home). main.js plays the scenes and keeps the frame's clock (2x, SKIP, the
   reel's next scene); this file draws what the frame adds over the scene:
   - the ribbon: WATCHING, what it is, the part playing, 2x and SKIP, and how far it has played;
   - a bout's scoreboard: our four's health against theirs, the day's rounds as pips, the herald's call as it opens;
   - the end: the bout's plate with the King's purse, the champions crowned on the dais with the cup and their sashes, or
     the work's card with what it paid, the coins flying into the purse once (view/tapfeel.js).
   View only: everything shown was settled by the sim before it plays, so watching, 2x or SKIP changes nothing. Static
   layers (the dais and its sky) are painted once and kept; what moves (confetti, the cup's glint, the coins) moves each
   frame at full richness, each piece on its own phase. */
import { text as T, textWidth, fit } from '../gfx/font.js';
import { nine } from '../gfx/draw.js';
import { figureStill } from './rig.js';
import { heroLayers } from './world.js';
import { guildCols } from '../sim/heraldry.js';
import { HOUSES } from '../sim/houses.js';
import { ROUND_WORD } from '../sim/tourney.js';
import { FEEL } from './tapfeel.js';
import { liveDraw } from './framepace.js';
import { whole } from '../sim/numfmt.js';

const CREAM = '#e6e8ec', DIM = '#a8adb8', FAINT = '#707684', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', SHADOW = 'rgba(20,16,34,';
export const WATCH = {herald: 4.5, ribbon: 26, score: 20, card: 64};      // seconds the herald's card stands; the ribbon's, the scoreboard's and the work card's heights (px)
const nowS = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
const cap1 = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
const roundWord = b => b.kind === 'beast' ? 'the beast round' : b.kind === 'joust' ? 'the joust' : ROUND_WORD[b.round] || 'the bout';

/* the frame's handle for the HUD (made once a watch, its numbers brought up to date each frame) */
export function frameCtl(FS, G, act){ const F = FS.frame, C = F.ctl || (F.ctl = {F, fast(){ F.rate = F.rate > 1 ? 1 : 2; liveDraw(); }});
  C.kind = F.kind; C.at = (G.clock || 0) - FS.start; C.time = FS.e.scene.time; C.skip = act.skip; C.close = act.close; C.G = G; return C; }
const champFinal = C => { const b = C.F.b, K = C.F.C; return C.kind === 'bout' && b.won && b.round === 2 && !b.kind && K && K.champ === 'us'; };
const atEnd = C => C.kind === 'work' ? C.F.i >= C.F.R.clips.length - 1 && C.at >= C.time : C.at >= C.time;
/* how much has played, 0..1 (a reel: its scenes before this one and this one's share) */
function played(C){ if (C.kind !== 'work') return Math.max(0, Math.min(1, C.at/Math.max(1, C.time)));
  const cl = C.F.R.clips; let all = 0, done = 0; cl.forEach((c, i) => { all += c.time; if (i < C.F.i) done += c.time; }); return Math.max(0, Math.min(1, (done + Math.min(C.at, C.time))/Math.max(1, all))); }

/* ---- the top: ribbon, scoreboard, the herald ---- */
export function watchTop(hud, g, run, W, y){ const C = hud.watchCtl; if (!C) return 0; const F = C.F, w = W - 8, rh = WATCH.ribbon;
  nine(g, 'plate', 4, y, w, rh, 4);
  const sk = 'SKIP', fs = F.rate > 1 ? '1x' : '2x', skw = textWidth(sk) + 14, fw = textWidth(fs) + 14, cx2 = 4 + w - 6 - skw, cx1 = cx2 - 4 - fw, done = atEnd(C);
  const title = C.kind === 'bout' ? `THE GUILD TOURNEY: ${roundWord(F.b).toUpperCase()}` : F.R.title, part = C.kind === 'bout' ? (F.b.kind === 'beast' ? `«G» against ${F.b.foe}` : `«G» against ${F.b.foe || 'the field'}`) : `${F.R.clips[F.i].cap}, ${F.i + 1} OF ${F.R.clips.length}`;
  T(g, 'WATCHING', 12, y + 4, GOLD); T(g, fit(title, cx1 - 18 - textWidth('WATCHING') - 6), 18 + textWidth('WATCHING'), y + 4, CREAM); T(g, fit(cap1(part), cx1 - 18), 12, y + 14, DIM);
  if (!done){ [[cx1, fw, fs, () => C.fast(), 'watchFast'], [cx2, skw, sk, () => C.skip(), 'watchSkip']].forEach(([x, bw, t, fn, tip]) => { nine(g, 'slate', x, y + 4, bw, 16, 3); T(g, t, x + bw/2, y + 8, t === '1x' ? GREEN : GOLD, 'center');
    hud.hits.push({x: x - 2, y: y, w: bw + 4, h: rh, fn, tip}); }); }
  hud.hits.push({x: 4, y, w: done ? w : cx1 - 8, h: rh, fn: () => {}, tip: 'watchFrame'});
  // how far it has played: a groove with rounded ends, the played part lit
  const by = y + rh + 1, bw0 = w - 8, p = played(C); g.fillStyle = '#14121c'; g.fillRect(9, by, bw0 - 2, 3); g.fillRect(8, by + 1, bw0, 1);
  const pw = Math.round((bw0 - 2)*p); if (pw > 0){ g.fillStyle = '#b8862e'; g.fillRect(9, by, pw, 3); g.fillStyle = GOLD; g.fillRect(9, by, pw, 1); g.fillStyle = '#fff2c0'; g.fillRect(8 + pw, by, 1, 3); }
  let used = rh + 5;
  if (C.kind === 'bout'){ used += scoreboard(hud, g, run, W, y + used, C) + 2; if (C.at < WATCH.herald) herald(g, W, y + used + 30, C); }
  return used; }

/* our four's health against theirs, and the day's rounds as pips (each marked from the bouts already fought that day) */
function scoreboard(hud, g, run, W, y, C){ const F = C.F, b = F.b, G = C.G, h = WATCH.score, cols = guildCols(G);
  g.fillStyle = 'rgba(12,10,18,.72)'; g.fillRect(6, y, W - 12, h); g.fillRect(5, y + 1, W - 10, h - 2);
  const sum = L => { let a = 0, m = 0; for (const q of L){ if (!q || q.maxHp == null) continue; a += Math.max(0, q.alive === false ? 0 : q.hp); m += q.maxHp; } return m ? a/m : 0; };
  const ours = sum(run.heroes), theirs = sum(run.foes), half = Math.floor((W - 12)/2), pipW = 64, bw = half - pipW/2 - 34;
  pennant(g, 10, y + 3, cols[0], cols[1], 1, nowS()); bar(g, 26, y + 11, bw, ours, '#c83a3a', '#ee6a5a', false); T(g, fit('«G»', bw), 26, y + 2, CREAM);
  const foeName = b.foe || 'The field', fx = W - 26; pennant(g, W - 10, y + 3, '#5a5f6e', '#c8ccd6', -1, nowS() + 1.3); bar(g, fx - bw, y + 11, bw, theirs, '#6a4fa0', '#a98ae0', true); T(g, fit(foeName, bw), fx, y + 2, CREAM, 'right');
  // the day's rounds: the first, the half-final, the beast round (when there is one), the final; the joust its own
  const day = ((G.realm.tourney || {}).bouts || []).filter(q => q.day === b.day && q.start <= b.start), steps = b.kind === 'joust' ? [['JOUST', q => q.kind === 'joust']] : [['R1', q => q.round === 0 && !q.kind], ['HALF', q => q.round === 1 && !q.kind], ['BEAST', q => q.kind === 'beast'], ['FINAL', q => q.round === 2 && !q.kind]].filter(([k]) => k !== 'BEAST' || b.kind === 'beast' || day.some(q => q.kind === 'beast') || (F.C && F.C.beast));
  const px0 = Math.round(W/2 - pipW/2), sw = Math.floor(pipW/steps.length);
  steps.forEach(([k, is], i) => { const q = day.find(is), cur = q && q.id === b.id, x = px0 + i*sw + sw/2, col = cur ? GOLD : q ? (q.won ? GREEN : AMBER) : FAINT;
    g.fillStyle = col; g.fillRect(x - 2, y + 4, 5, 3); g.fillRect(x - 1, y + 3, 3, 5); if (cur){ g.fillStyle = '#fff2c0'; g.fillRect(x - 1, y + 4, 1, 1); }
    if (cur) T(g, k, Math.round(W/2), y + 10, col, 'center'); });      // (the round playing named under the pips; the others by their colour: won, lost, to come)
  hud.hits.push({x: 6, y, w: W - 12, h, fn: () => {}, tip: b.kind === 'joust' ? 'tourneyJoust' : 'tourneyBout'});
  return h; }
function bar(g, x, y, w, v, dk, lt, rtl){ g.fillStyle = '#0e1013'; g.fillRect(x, y, w, 5); g.fillStyle = '#2a1620'; g.fillRect(x + 1, y + 1, w - 2, 3);
  const f = Math.round((w - 2)*Math.max(0, Math.min(1, v))), x0 = rtl ? x + w - 1 - f : x + 1; if (f > 0){ g.fillStyle = dk; g.fillRect(x0, y + 1, f, 3); g.fillStyle = lt; g.fillRect(x0, y + 1, f, 1); } }
/* a swallow-tailed pennant on its staff, stirring in the air (its own phase) */
function pennant(g, x, y, c0, c1, dir, t){ g.fillStyle = '#4a3a2a'; g.fillRect(x, y - 1, 1, 15); g.fillStyle = '#c8a050'; g.fillRect(x, y - 2, 1, 1);
  const k = Math.sin(t*3.1)*1.2; g.fillStyle = c0; g.beginPath(); g.moveTo(x + dir, y); g.lineTo(x + dir*12, y + 1 + k); g.lineTo(x + dir*8, y + 4 + k*.6); g.lineTo(x + dir*12, y + 7 + k); g.lineTo(x + dir, y + 8); g.closePath(); g.fill();
  g.fillStyle = c1; g.fillRect(x + (dir > 0 ? 1 : -4), y + 3, 4, 2); g.fillStyle = SHADOW + '.35)'; g.fillRect(x + (dir > 0 ? 1 : -1), y + 6, 1, 2); }
/* the herald's call as the bout opens: fades in, stands, fades out */
function herald(g, W, y, C){ const F = C.F, b = F.b, a = Math.min(1, C.at/.5, (WATCH.herald - C.at)/.6); if (a <= 0) return;
  const lines = [['THE HERALD CRIES', GOLD], [cap1(roundWord(b)) + '!', CREAM], [b.kind === 'beast' ? `The «G» against ${b.foe}` : `The «G» against ${b.foe || 'the field'}`, CREAM], [b.kind === 'beast' ? 'Drive it back to its pen!' : 'Fight fair, and yield when beaten!', DIM]];
  const bw = Math.min(W - 40, Math.max(...lines.map(([l]) => textWidth(l))) + 52), bx = Math.round(W/2 - bw/2), bh = 52;
  g.globalAlpha = a; g.fillStyle = SHADOW + '.4)'; g.beginPath(); g.ellipse(W/2 + 4, y + bh + 4, bw/2, 5, 0, 0, Math.PI*2); g.fill();
  nine(g, 'plate', bx, y, bw, bh, 4); const t = nowS(); pennant(g, bx + 10, y + 16, guildCols(C.G)[0], guildCols(C.G)[1], 1, t); pennant(g, bx + bw - 10, y + 16, '#5a5f6e', '#c8ccd6', -1, t + 1.7);
  lines.forEach(([l, c], i) => T(g, fit(l, bw - 44), W/2, y + 6 + i*10, c, 'center')); g.globalAlpha = 1; liveDraw(); }

/* ---- the end ---- */
/* drawn once the last scene has played: true when the frame's card stands (the HUD keeps its back button under it) */
export function watchEnd(hud, g, run, W, H, navY){ const C = hud.watchCtl; if (!C || !atEnd(C)) return false; const k = Math.min(1, (C.at - C.time)/.4);
  g.globalAlpha = k; try { if (champFinal(C)) crowning(hud, g, run, W, navY, C); else if (C.kind === 'bout') boutCard(hud, g, W, navY, C); else workCard(hud, g, W, navY, C); } finally { g.globalAlpha = 1; }
  liveDraw(); return true; }
/* coins from the card's line to the purse, once a watch */
function paid(C, r, n){ if (C.F.paid) return; C.F.paid = true; const t = nowS(); for (let i = 0; i < n; i++) FEEL.flights.push({from: r, to: 'purse', pop: 'purse', t0: t + .25 + i*.07, i, last: i === n - 1}); liveDraw(); }
function goldLine(g, x, y, n, C, cw){ const s = `+${whole(n)} gold`, w = textWidth(s); coin(g, x - w/2 - 8, y + 3, nowS()); T(g, s, x + 4, y, GOLD, 'center'); paid(C, {x: x - w/2 - 10, y: y - 2, w: w + 16, h: 12}, Math.min(6, 3 + Math.floor(Math.log10(Math.max(1, n))))); }
function coin(g, x, y, t){ const s = Math.abs(Math.sin(t*4)); g.fillStyle = '#8a5a1a'; g.fillRect(x - 3, y - 2, 6, 5); g.fillRect(x - 2, y - 3, 4, 7); g.fillStyle = GOLD; g.fillRect(x - 2, y - 2, Math.max(1, Math.round(4*s)), 4); g.fillStyle = '#fff2c0'; g.fillRect(x - 1, y - 2, 1, 1); }
function card(g, W, navY, h){ const w = Math.min(W - 24, 300), x = Math.round(W/2 - w/2), y = navY - h - 10;
  g.fillStyle = SHADOW + '.45)'; g.beginPath(); g.ellipse(W/2 + 5, y + h + 3, w/2 - 6, 5, 0, 0, Math.PI*2); g.fill(); nine(g, 'plate', x, y, w, h, 4); return {x, y, w}; }
function boutCard(hud, g, W, navY, C){ const b = C.F.b, beast = b.kind === 'beast', joust = b.kind === 'joust', h = b.won && b.purse ? 52 : 42, R = card(g, W, navY, h);
  const head = beast ? (b.won ? `${b.foe} is driven back!` : `${b.foe} holds the sand`) : joust ? (b.won ? 'The pass is won!' : 'Unseated') : b.won ? `The «G» win ${roundWord(b)}!` : `The «G» yield to ${b.foe}`;
  const sub = beast ? (b.won ? 'They ride into the final fresh.' : 'They ride into the final bruised.') : b.won ? (b.round === 2 ? 'The cup goes to the hall.' : 'On to the next round.') : 'Bruised, and cheered off the sand.';
  T(g, fit(head, R.w - 16), W/2, R.y + 7, b.won ? GOLD : AMBER, 'center'); T(g, fit(sub, R.w - 16), W/2, R.y + 19, DIM, 'center');
  if (b.won && b.purse){ T(g, 'THE KING\'S PURSE', W/2, R.y + 31, FAINT, 'center'); goldLine(g, W/2, R.y + 41, b.purse, C, R.w); }
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: b.kind === 'beast' ? 'tourneyBeast' : joust ? 'tourneyJoust' : 'tourneyBout'}); }
function workCard(hud, g, W, navY, C){ const R0 = C.F.R, H0 = HOUSES[R0.house] || (R0.house ? {name: R0.house} : null), h = WATCH.card, R = card(g, W, navY, h);
  const head = R0.won ? `${R0.who} clear ${R0.dest}` : `${R0.who} fall back from ${R0.dest}`, note = R0.notice === 'urgent' ? 'The urgent notice is answered; the town is grateful.' : R0.notice === 'patron' ? `${H0 ? H0.name : 'The patron'} hears it done.` : R0.kind === 'squad' ? 'The squad\'s share comes home.' : R0.kind === 'lend' ? 'The hero comes home with the fee.' : 'The run\'s share comes home.';
  T(g, R0.title, W/2, R.y + 7, GOLD, 'center'); T(g, fit(head, R.w - 16), W/2, R.y + 19, R0.won ? CREAM : AMBER, 'center'); T(g, fit(R0.won ? note : 'They come home hurt, but whole.', R.w - 16), W/2, R.y + 31, DIM, 'center');
  if (R0.gold > 0) goldLine(g, W/2, R.y + 45, R0.gold, C, R.w); else T(g, 'Nothing paid this time.', W/2, R.y + 45, FAINT, 'center');
  hud.hits.push({x: R.x, y: R.y, w: R.w, h, fn: () => {}, tip: 'watchWork'}); }

/* the champions crowned: our four on the stone dais, the guild's sashes, the cup raised by the one in the middle, confetti
   falling, each piece on its own phase; the dais and its light painted once and kept */
const DAIS = new Map();
function daisArt(w, h){ const key = w + 'x' + h; let c = DAIS.get(key); if (c) return c;
  c = typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; DAIS.set(key, c);      // (made once a size and kept)
  const q = c.getContext('2d'), cx = w/2, cy = h - 22, rx = w/2 - 10, ry = 13;
  const SKYB = ['#2a2440', '#352c4e', '#45375a', '#5a4462', '#76545e'];
  SKYB.forEach((col, i) => { q.fillStyle = col; q.beginPath(); q.ellipse(cx, cy, w/2 - 2 - i*w*.06, cy - 2 - i*(cy - 30)*.17, 0, 0, Math.PI*2); q.fill(); });      // the evening behind, an arch in bands (never a box's ruled edge)
  q.fillStyle = 'rgba(242,197,94,.10)'; q.beginPath(); q.ellipse(cx, cy - 40, rx*.8, 46, 0, 0, Math.PI*2); q.fill();      // the torches' warmth behind the four
  q.fillStyle = SHADOW + '.5)'; q.beginPath(); q.ellipse(cx + 8, cy + 9, rx, ry, 0, 0, Math.PI*2); q.fill();      // the dais's cast shadow, away from the light
  [[0, '#3c3a46'], [-3, '#55525e'], [-6, '#77727c'], [-9, '#9a948e']].forEach(([dy, col]) => { q.fillStyle = col; q.beginPath(); q.ellipse(cx, cy + dy, rx - (dy ? 2 : 0), ry, 0, 0, Math.PI*2); q.fill(); });      // three steps of stone, lit from above
  q.fillStyle = '#b8b0a2'; q.beginPath(); q.ellipse(cx - rx*.25, cy - 11, rx*.55, ry*.45, 0, 0, Math.PI*2); q.fill();      // the lit plane, upper left
  q.fillStyle = '#7a2a30'; q.beginPath(); q.ellipse(cx, cy - 9, rx*.7, ry*.55, 0, 0, Math.PI*2); q.fill(); q.fillStyle = '#9a3a3a'; q.beginPath(); q.ellipse(cx - 4, cy - 10, rx*.6, ry*.4, 0, 0, Math.PI*2); q.fill();      // the red cloth laid on it
  q.fillStyle = '#2a2632'; for (let i = 0; i < 9; i++){ const a = Math.PI*(.12 + i*.095); q.fillRect(Math.round(cx + Math.cos(a)*rx) - 1, Math.round(cy + Math.sin(a)*ry*.9) - 1, 2, 2); }      // (drawlint: painted once a size) joints of the stones along the front
  return c; }
const CONF = ['#f2c55e', '#e8e2d2', '#c0533a', '#3d6db3', '#6aa35a', '#d9894a', '#8a4fa0'];
function crowning(hud, g, run, W, navY, C){ const G = C.G, K = C.F.C || {}, cols = guildCols(G), t = nowS(), four = run.heroes.filter(h => !h.guest).slice(0, 4);
  const s = W - 24 >= 4*56 + 30 ? 2 : 1, fw = 26*s, ah = 40*s + 64, w = Math.min(W - 16, Math.max(4*fw + 60, 220)), x = Math.round(W/2 - w/2), y = navY - ah - 36;
  g.fillStyle = SHADOW + '.45)'; g.beginPath(); g.ellipse(W/2 + 5, y + ah + 30, w/2, 6, 0, 0, Math.PI*2); g.fill(); nine(g, 'plate', x - 4, y - 16, w + 8, ah + 44, 4);
  const art = daisArt(w, ah); g.drawImage(art, x, y);
  const gap = Math.floor((w - 40 - 4*fw)/3), x0 = x + 20, feetY = y + ah - 30;
  four.forEach((h, i) => { const st = figureStill(heroLayers(h)), fx = x0 + i*(fw + gap), lift = i === 1 ? Math.round(Math.sin(t*2 + i)*1) : 0;
    g.fillStyle = SHADOW + '.32)'; g.beginPath(); g.ellipse(fx + 13*s + 6*s, feetY + 2*s, 9*s, 2.5*s, -.15, 0, Math.PI*2); g.fill();      // the cast shadow, down and right
    g.fillStyle = SHADOW + '.6)'; g.beginPath(); g.ellipse(fx + 13*s, feetY, 7*s, 2*s, 0, 0, Math.PI*2); g.fill();      // the contact shadow
    if (st) g.drawImage(st, fx, feetY - 34*s - lift, 26*s, 40*s);
    // the guild's sash, shoulder to hip
    const sx = fx, sy = feetY - 34*s - lift; g.fillStyle = cols[0]; g.beginPath(); g.moveTo(sx + 8*s, sy + 17*s); g.lineTo(sx + 11*s, sy + 17*s); g.lineTo(sx + 19*s, sy + 26*s); g.lineTo(sx + 16*s, sy + 26*s); g.closePath(); g.fill();
    g.fillStyle = cols[1]; g.beginPath(); g.moveTo(sx + 9*s, sy + 17*s); g.lineTo(sx + 10*s, sy + 17*s); g.lineTo(sx + 18*s, sy + 26*s); g.lineTo(sx + 17*s, sy + 26*s); g.closePath(); g.fill();
    T(g, fit(h.name.split(' ')[0], fw + gap - 4), fx + 13*s, feetY + 5, CREAM, 'center'); });
  // the cup, raised over the second of the four, glinting
  if (four.length > 1){ const fx = x0 + (fw + gap), cx = fx + 17*s, cy = feetY - 10*s + Math.round(Math.sin(t*2)*1);      // held up before the chest
    g.fillStyle = '#8a5a1a'; g.fillRect(cx - 4*s, cy - 6*s, 8*s, 1*s); g.fillStyle = '#c89436'; g.beginPath(); g.moveTo(cx - 4*s, cy - 5*s); g.lineTo(cx + 4*s, cy - 5*s); g.lineTo(cx + 2*s, cy - 1*s); g.lineTo(cx - 2*s, cy - 1*s); g.closePath(); g.fill();
    g.fillStyle = GOLD; g.fillRect(cx - 3*s, cy - 5*s, 2*s, 3*s); g.fillStyle = '#c89436'; g.fillRect(cx - s/2, cy - 1*s, s, 2*s); g.fillRect(cx - 2*s, cy + s, 4*s, s);
    g.fillRect(cx - 6*s, cy - 5*s, s, 2*s); g.fillRect(cx + 5*s, cy - 5*s, s, 2*s);      // the handles
    const gl = (t*1.3) % 3; if (gl < .5){ g.fillStyle = '#fff6d8'; g.fillRect(cx - 2*s, cy - 6*s - 2, 1, 5); g.fillRect(cx - 2*s - 2, cy - 6*s, 5, 1); } }
  // confetti, each piece its own fall, sway and colour
  for (let i = 0; i < 46; i++){ const ph = ((i*73) % 97)/97, sp = 18 + (i*37) % 23, cy0 = ((t*sp + ph*ah*1.7) % (ah - 34)), cx0 = x + 6 + ((i*53) % 89)/89*(w - 12) + Math.sin(t*1.7 + i)*4;
    g.fillStyle = CONF[i % CONF.length]; g.fillRect(Math.round(cx0), Math.round(y + 2 + cy0), (Math.sin(t*5 + i) > 0) ? 2 : 1, 2); }
  // the words: who, the cup, the purse
  const ty = y + ah + 2; T(g, 'CHAMPIONS OF THE GUILD TOURNEY', W/2, y - 11, GOLD, 'center'); T(g, fit(`The «G» take the cup to the trophy hall`, w - 12), W/2, ty, CREAM, 'center');
  if (K.champPurse) goldLine(g, W/2, ty + 12, K.champPurse, C, w); else if (C.F.b.purse) goldLine(g, W/2, ty + 12, C.F.b.purse, C, w);
  hud.hits.push({x: x - 4, y: y - 16, w: w + 8, h: ah + 44, fn: () => {}, tip: 'tourney'}); }
