/* Screen headers, layout A (decided 29 Oct, the user's pick on https://claude.ai/artifact/7MEWDdnhPUEHUF9KWMuKrt):
   one slim status strip across the top of every screen (where you are, gold, the day, time and weather, and a small
   save light: green saved, amber saving, red a problem with a line saying what; tap it to read where it is saved), then
   one card for what matters on that screen, with speed controls at its right where time can be sped up. The strip
   sits below the iOS top fade on every phone (main.js layout: the safe-area inset plus a margin).
   Takes the Hud (h) for its hits and helpers; draws only text and panels. Nothing here changes the guild. */
import { purseShown, feelTarget } from './tapfeel.js';      // the purse ticks and takes the coins (14 Dec)
import { whole } from '../sim/numfmt.js';
import { clockLine as clockNote } from '../net/servertime.js';      // the clock time away was read by (iq-m5-216)
import { onDay, dateWord } from '../sim/calendar.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { dayOf } from '../sim/hall.js';
import { wxWord as wxW, wxKey as wxK, wxShown, WX_HERE } from './wxmix.js';
import { skyKey, SKY_WORD } from './skies.js';
/* the sky in a word: an eclipse, falling stars or the northern lights while they last, else the weather */
const wxWord = (W, G) => SKY_WORD[skyKey(G, WX_HERE)] || wxW(W), wxKey = (W, G) => skyKey(G, WX_HERE) || wxK(W);
import { pursuedBanner } from '../sim/questlog.js';      // the pursued quest's banner (iq-m5-111)      // what falls where you are looking: rain, sleet or snow (iq-m5-094)

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', RED = '#ff8a7a', GREEN = '#8fd46a', AMBER = '#f0a53c';
export const STRIP_H = 13;
/* the clock as the strip shows it: 3 Thawmoot, Year 1137 · 11:20 · Overcast (minutes to the ten, so it does not flicker) */
export function clockLine(G, noYear){ const DAYS = 1800, s = (G.clock || 0) % DAYS, hr = s / DAYS * 24, hh = Math.floor(hr), mm = Math.floor((hr - hh)*6)*10;      // (noYear: the year left out on a narrow phone, iq-m5-203)
  return `${noYear ? dateWord(dayOf(G)).replace(/, Year \d+$/, '') : dateWord(dayOf(G))}  ·  ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}  ·  ${wxWord(wxShown(G), G)}`; }
/* the save: {col, problem, where} from the cloud (src/net/cloud.js) and the local save (main.js) */
export function saveState(h, cloud){ const S = saveState0(h, cloud), n = clockNote(); if (n) S.where = `${S.where} ${n}`;
  if (cloud && cloud.mode !== 'off' && S.problem && S.col !== GREEN){ S.problem = `${S.problem.replace(/\.$/, '')}. ${lastCloud(cloud)}`; S.where = `${S.where} ${lastCloud(cloud, true)}`; }      // (iq-m5-331, the user: amber or red, the line says when the cloud last took a save)
  return S; }
/* when a save last landed in the cloud (net/cloud.js landedAt, set only when a write lands), in the phone's own time:
   "Last cloud save 00:18 (12 min ago)"; full: with the date, for the save light's tap */
export function lastCloud(cloud, full, now = Date.now()){ const t = cloud && cloud.landedAt; if (!t) return 'No cloud save yet this session.';
  const d = new Date(t), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`, m = Math.max(0, Math.floor((now - t)/60000));
  const ago = m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m/60)} h ${m % 60} min ago` : `${Math.floor(m/1440)} days ago`;
  const date = full ? ` on ${d.getDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()]} ${d.getFullYear()}` : '';
  return `Last cloud save ${hm}${date} (${ago}).`; }      // (iq-m5-216: the clock time away was read by, when not the server's)
/* a cloud save refused and tried again is said quietly (amber, no red line) while a save landed this long ago (ms) */
const SAVE_QUIET = 4*60*1000;
function saveState0(h, cloud){
  const now = performance.now()/1000, saving = h.savedAt && now - h.savedAt < .6, err = h.saveErr;
  if (err) return {col: RED, problem: err, where: 'The guild could not be saved on this device. Free some space in the browser\'s storage, then it saves again.'};
  if (h.loadErr) return {col: RED, problem: h.loadErr, where: h.loadWhere || 'The save on this device could not be read, so a new guild began. The old save is kept aside on this device, and the cloud asks which guild to keep.'};      // (iq-m5-131, src/sim/save.js; iq-m5-145: picked up from the copy kept on the device, main.js recoverLocal)
  if (!cloud) return {col: saving ? AMBER : GREEN, where: 'Saved on this device.'};
  const st = cloud.status, mode = cloud.mode;
  if (mode === 'error') return {col: RED, problem: 'No connection: saved on this device until it is back.', where: 'Saved on this device. The cloud cannot be reached.'};
  if (mode === 'signedout') return {col: AMBER, problem: null, where: 'Saved on this device. Sign in to keep it in the cloud.'};
  if (mode === 'connecting') return {col: AMBER, where: 'Saved on this device; connecting to the cloud.'};
  if (mode === 'google'){ const who = (cloud.user && (cloud.user.displayName || cloud.user.email)) || 'your account';
    if (st === 'OFFLINE') return {col: RED, problem: 'Offline: saved on this device.', where: `Saved on this device. The cloud copy for ${who} catches up when you are online.`};
    if (st === 'RETRYING' && cloud.inflight){ const why = cloud.errorLine;      /* (iq-m5-324a: a save still on its way on a slow connection is not a save refused) */
      return {col: AMBER, problem: cloud.quick ? 'The cloud has stopped answering; opening the line again.' : 'The connection is slow: the last save is still on its way to the cloud.',      /* (quick: this session's last save landed fast, so it hangs, 24 Dec) */ where: `Saved on this device; the cloud copy for ${who} lands when the upload finishes.${why ? ` The cloud said: ${why}.` : ''}`}; }
    if (st === 'RETRYING' && cloud.lastErr && /resource-exhausted/.test(String(cloud.lastErr.code))){ const why = cloud.errorLine;      /* (the cloud's own daily allowance: said as it is) */
      return {col: RED, problem: 'The cloud\'s allowance for today is used up: saved on this device.', where: `Saved on this device; the cloud copy for ${who} is tried again later.${why ? ` The cloud said: ${why}.` : ''}`}; }
    if (st === 'RETRYING' && cloud.lastErr && cloud.lastErr.kind === 'lease'){      /* (iq-m5-334d: the device's hold on the guild refused, said as that, with the cloud's own words) */
      const code = String(cloud.lastErr.code || '').replace(/^lease: /, '').replace(/^firestore\//, '').slice(0, 24), msg = cloud.lastErr.msg;
      return {col: AMBER, problem: `This device's hold on the guild was refused${code ? ` (${code})` : ''}; asking again.`, where: `Saved on this device. Saves go to the cloud for ${who} once this device holds the guild again.${msg ? ` The cloud said: ${msg}.` : ''}`}; }
    if (st === 'RETRYING' && cloud.lastErr && cloud.lastErr.kind === 'read' && !cloud.confirmed){      /* (24 Dec, the user's photos: a line that dropped and could not be read again was said as a save the cloud refused; nothing was refused. Saved here is said only once this device has kept the guild, h.savedAt, set by main.js when its save landed; the line itself only from the second try) */
      const here = !!h.savedAt; return {col: AMBER, problem: (cloud.misses || 0) < 2 ? null : here ? 'Can\'t reach the cloud; your guild is saved on this device.' : 'Can\'t reach the cloud; trying again.',
        where: `${here ? 'Saved on this device. ' : ''}The line to the cloud is being opened again; the cloud copy for ${who} catches up as soon as it answers.`}; }
    if (st === 'RETRYING' && cloud.lastErr && cloud.lastErr.kind === 'read' && cloud.landedAt && Date.now() - cloud.landedAt < 600000){      /* (iq-m5-334a, the user's screenshot of 24 Nov: a read of the cloud's copy that failed was said as a save refused, red, while saves were landing: it is a read, said as one, amber) */
      const code = String(cloud.lastErr.code || '').replace(/^read: /, '').replace(/^firestore\//, '').slice(0, 24);
      return {col: AMBER, where: `Saved on this device and in the cloud for ${who}. The cloud's copy is being read again${code ? ` (${code})` : ''}; your saves still reach the cloud.`}; }      // (15 Dec, the owner's screenshots: no red line for it under the date; the light amber, the words on a tap)
    if (st === 'RETRYING' && cloud.lastErr && cloud.lastErr.kind === 'listen' && !cloud.inflight){      /* (417: the cloud's connection dropped and is being made again: no save was refused, so amber, said as it is, with its code) */
      const code = String(cloud.lastErr.code || '').replace(/^listen: /, '').replace(/^firestore\//, '').slice(0, 24);
      if (cloud.landedAt && Date.now() - cloud.landedAt < SAVE_QUIET) return {col: AMBER, where: `Saved on this device and in the cloud for ${who}. The line that listens for other devices dropped${code ? ` (${code})` : ''} and is being opened again; your saves still reach it.`};      /* (447, his photo of 27 Dec: a line under the date while the last save had landed "just now". Nothing waits on it: the light amber, the words on a tap; the line only once no save has landed for a few minutes) */
      return {col: AMBER, problem: `The cloud connection dropped${code ? ` (${code})` : ''}; reconnecting.`, where: `Saved on this device; saves reach the cloud for ${who} once it is back.`}; }
    if (st === 'RETRYING' && cloud.landedAt && Date.now() - cloud.landedAt < SAVE_QUIET) return {col: AMBER, where: `Saving to the cloud for ${who}; a save is being tried again.`};      /* (iq-m5-407, the user, 14 Dec: the red line shown while a retry was about to land: red only once no save has landed for a few minutes) */
    if (st === 'RETRYING'){ const why = cloud.errorLine;      // (iq-m5-131: the real error, in plain words, with its code and time)
      const code = cloud.lastErr ? String(cloud.lastErr.code || '').replace(/^firestore\//, '').slice(0, 24) : '';      /* (iq-m5-330c: the cloud's own word on the line itself, so a screenshot says why) */
      return {col: RED, problem: `The cloud did not take the last save${code ? ` (${code})` : ''}; trying again.`, where: `Saved on this device; the cloud copy for ${who} is being retried.${why ? ` The cloud said: ${why}.` : ''}`}; }
    { const W = cloud.waitWords && cloud.waitWords(who); if (W) return {col: AMBER, problem: W.problem, where: W.where}; }      // (iq-m5-282) waiting long for the cloud: said, and why (net/cloud.js waitWords)
    if (st === 'SYNCING' || saving) return {col: AMBER, where: `Saving to the cloud for ${who}.`};
    return {col: GREEN, where: `Saved in the cloud for ${who}, and on this device.`}; }
  return {col: saving ? AMBER : GREEN, where: 'Saved on this device.'};
}
/* a small gold coin (the font has no diamond) */
function coin(g, x, y){ g.fillStyle = '#7a5a12'; g.fillRect(x, y + 1, 5, 4); g.fillRect(x + 1, y, 3, 6); g.fillStyle = GOLD; g.fillRect(x + 1, y + 1, 3, 4); g.fillStyle = '#fff2b0'; g.fillRect(x + 1, y + 1, 1, 1); }
/* the strip: returns the y under it. o: {place, cloud} */
export function statusStrip(h, g, W, top, o){
  const G = h.guild; if (!G) return top;
  const purse = purseShown(G), gold0 = whole(purse), room = W - 42 - textWidth(gold0) - 26;
  // a dungeon's grade and floor beside its name (iq-m5-368), shortened when room is short, never a count of floors
  let place = String(o.place || '').toUpperCase();
  if (o.sub){ const full = `${place} · ${o.sub}`, short = `${place} · ${o.subShort || o.sub}`; place = textWidth(full) <= room ? full : textWidth(short) <= room ? short : full; }
  const gold = whole(purse), S = saveState(h, o.cloud); let clock = clockLine(G);
  // always two lines (the user, 28 Nov: a long place name broke the strip and the save light dropped a line, so the screen
  // shifted): the place and the save light on the first, the light at the right; the gold, the day, the time and the weather
  // on the second, the same on every screen. A place too long for its line wraps onto a line more, never under the light;
  // a narrow phone's clock leaves out the year, then takes a row of its own. Never off the screen
  // (28 Nov, the user: the gold ran into the date) the gold moved up to the first line, at its right beside the save light
  // and clear of the light's tap; the second line the day, the time and the weather alone
  // (iq-m5-383, the user: the place its own first line) the gold back on the second line, at its right after the clock;
  // a narrow phone's clock leaves out the year, then the gold takes a row of its own under it
  const gw = textWidth(gold.replace(/\d/g, '0')) + 8,      /* (410: placed as if every digit were full width, so the purse's ticking number keeps its left edge when a 1 comes or goes: the anti-flicker probe, realm map) */
    gr = W - 8, PLc = wrap(place, W - 42 - 8), pn = PLc.length, pw = Math.max(0, ...PLc.map(textWidth));
  if (8 + textWidth(clock) + 12 + gw > gr) clock = clockLine(G, true);
  const cw = textWidth(clock), three = 8 + cw + 12 + gw > gr;
  const PL = S.problem ? wrap(S.problem, W - 16) : [], rows = pn + 1 + (three ? 1 : 0) + PL.length, H0 = STRIP_H + (rows - 1)*10;      // (a problem in full, never cut short)
  g.fillStyle = 'rgba(16,13,22,.94)'; g.fillRect(0, 0, W, top + H0); g.fillStyle = '#4a4460'; g.fillRect(0, top + H0, W, 1);      // (its ground runs up behind the status bar to the screen's top edge, iq-m5-113; the words stay below the fade)
  if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.boxes.push({n: 'strip', x: 0, y: top, w: W, h: H0});
  const ty = top + 3;
  PLc.forEach((L, i) => T(g, L, 8, ty + i*10, GOLD));
  // the save light at the right edge; tap it to read where the guild is kept
  const lx = W - 12; g.fillStyle = '#0a0b0e'; g.fillRect(lx - 1, ty, 6, 6); g.fillStyle = S.col; g.fillRect(lx, ty + 1, 4, 4);
  const cx = 8, cy = ty + pn*10, lineY = three ? cy + 10 : cy, gx = gr - gw;
  coin(g, gx, lineY + 1); T(g, gold, gx + 8, lineY, GOLD); T(g, clock, cx, cy, DIM); feelTarget('purse', {x: gx - 1, y: lineY - 1, w: gw + 1, h: 10});      /* (the purse: where paid coins fly from and earned ones land, its number ticking to its sum, view/tapfeel.js) */
  PL.forEach((L, i) => T(g, L, 8, top + 3 + (rows - PL.length + i)*10, S.col));      // (in the light's own colour: amber for a wait, red for a real problem; every line was red until 447)
  { const SB = top + H0 + 8, SY = Math.max(0, Math.min(top, SB - (h.thumb ? h.thumb(0) : 0))); h.hits.unshift({x: W - 40, y: SY, w: 40, h: SB - SY, fn: () => { if (!h.tip || !h.tip({title: S.problem ? 'A problem saving' : 'Saved', what: S.problem ? `${S.problem} ${S.where}` : S.where, forWhat: 'The light: green saved, amber saving, red a problem, with a line saying what.'}, {x: W - 40, y: top, w: 40, h: H0})) h.note = {text: S.where, t: 0}; }}); }
  // the strip's words have tips too (the user, 30 Oct): where you are, the gold, the day and the weather
  { const W0 = wxShown(G), at = (x, y, w, hh, tip) => { if (tip) h.hits.unshift({x, y, w, h: hh, tip}); };      // first, so a sheet under the strip never takes the tap
    const PB = ty + pn*10 - 2, PTH = h.thumb ? h.thumb(0) : 0, PY = Math.max(h.meterFoot || 0, Math.min(top, PB - PTH)), PM = !!(o.tipObj && PB - PY < PTH);      /* (the place name reaches up to the screen's top edge like the save light; where the strip is still too short for a thumb (the installed app), a dungeon's name and the date line under it are one button whose card gives the date too, iq-m5-401; never up into the frame meter's row, start-screen-401) */
    if (o.tipObj){ const tob = PM ? Object.assign({}, o.tipObj, {what: `${o.tipObj.what || ''} The date: ${clock}.`.trim()}) : o.tipObj; h.hits.unshift({x: 4, y: PY, w: pw + 8, h: PM ? PTH : PB - PY, fn: () => h.tip && h.tip(tob, {x: 4, y: top, w: pw + 8, h: pn*10})}); } else at(4, PY, pw + 8, PB - PY, o.tip); const GB0 = lineY + 10, GTH = h.thumb ? h.thumb(0) : 13, GY = Math.max(0, Math.min(lineY - 3, GB0 - GTH)), GB = Math.max(GB0, GY + GTH); const GW = Math.max(gw + 6, GTH); h.hits.unshift({x: Math.max(0, gx - 3 - Math.floor((GW - gw - 6)/2)), y: GY, w: GW, h: GB - GY, tip: 'gold',      /* (held at the screen's top edge, it grows down by what it lacks: a thumb's height on the opaque-bar phone too, and a short sum a thumb's width, iq-m5-290) */      /* (a thumb's tap where there is room: up into the strip's ground, never into the card below; iq-m5-215) */ fn: h.openLedger ? () => h.openLedger() : undefined, on: !!(h.modal && h.modal.k === 'ledger')});      /* (on: the ledger is open already) */      // the gold opens the ledger (iq-m5-184, F1; its tip on a long press)
    if (!PM) at(cx - 3, cy - 3, textWidth(clock.replace(/  ·  [^·]*$/, '')) + 6, 13, 'day'); at(cx + textWidth(clock.replace(/[^·]*$/, '')), cy - 3, textWidth(wxWord(W0, G)) + 6, 13, 'weather:' + wxKey(W0, G)); }
  h.stripH = H0;
  // the pursued quest (iq-m5-111, the quest rework): a slim banner under the strip on the realm map, in town and at the
  // hall; a tap opens its card
  if (o.quest){ const PB = pursuedBanner(G); if (PB){ const by = top + H0 + 1, txt = `>  ${PB.text}`, L = wrap(txt, W - 20), bh = Math.max(L.length*10 + 3, h.thumb ? h.thumb(2, 28) : 0), ty = by + Math.round((bh - L.length*10 - 3)/2);      // (a thumb's row, iq-m5-215)
    g.fillStyle = 'rgba(42,36,24,.94)'; g.fillRect(0, by, W, bh); g.fillStyle = GOLD; g.fillRect(0, by, 3, bh); g.fillStyle = '#4a4460'; g.fillRect(0, by + bh, W, 1);
    if (globalThis.__IQ_AUDIT) globalThis.__IQ_AUDIT.boxes.push({n: 'questbanner', x: 0, y: by, w: W, h: bh});
    L.forEach((l, i) => T(g, l, 8, ty + 2 + i*10, GOLD)); h.hits.unshift({x: 0, y: by, w: W, h: bh + 2, fn: () => h.open({k: 'quest', key: PB.key, back: h.mode === 'town' ? 'town' : h.mode === 'realm' ? 'realm' : 'hallmap'}), tip: 'questBanner'});
    return by + bh + 1; } }
  return top + H0 + 1;
}
/* the card under the strip: rows of {text, col} or {draw(y)} blocks, chips, a right column for speed (and a map);
   returns {y (under the card), x, w} */
export function speedBox(h, g, x, y, w){
  // two buttons a thumb's size (iq-m5-215, the tap-target check: four side by side were half a fingertip wide): pause, and
  // the speed, each press stepping 1x, 2x, 4x and round; pressed while paused it carries on at the speed it shows
  const sp = h.speed; if (sp > 0) h.lastSpeed = sp; const last = h.lastSpeed || 1, STEPS = [1, 2, 4], next = STEPS[(STEPS.indexOf(last) + 1) % STEPS.length];
  nine(g, 'slate', x, y, w, 18); const bw = Math.floor((w - 8)/2);
  [['II', sp === 0, sp === 0 ? last : 0], [last + 'x', sp > 0, sp === 0 ? last : next]].forEach(([t, on, v], i) => { const bx = x + 4 + i*bw;
    if (on){ g.fillStyle = h.campFast && i === 1 ? '#2e4a2a' : '#4a4460'; g.fillRect(bx + 1, y + 3, bw - 2, 12); } T(g, t, bx + bw/2, y + 5, on ? GOLD : DIM, 'center');
    h.hits.push({x: bx, y: y - 6, w: bw, h: 34, act: 'speed', v, tip: i === 1 && on && h.campFast ? 'campPace' : 'speed'}); });      // green while the Company camps: the clock runs faster (main.js campPace)
  return y + 18;
}
/* a chip: a small plate with a label, tapped for fn; returns its width */
export function chip(h, g, x, y, label, fn, col, ht){ const w = textWidth(label) + 12, H = ht || 14; nine(g, 'plate', x, y, w, H, 4); T(g, label, x + w/2, y + Math.round((H - 14)/2) + 4, col || GOLD, 'center'); if (fn) h.hits.push({x: x - 2, y: y - 4, w: w + 4, h: Math.max(22, H + 8), fn, vis: {x, y, w, h: H}}); return w; }      /* (ht: a taller chip, its words in the middle: rows of chips laid evenly, iq-m5-330c) */      /* (iq-m5-275: 22 high, so a chip with no free space round it is still 40 CSS px on the 17 Pro) */
/* a small bar: v from 0 to 1 */
export function bar(g, x, y, w, v, col){ g.fillStyle = '#0e1013'; g.fillRect(x, y, w, 4); g.fillStyle = col || '#c9a24a'; g.fillRect(x + 1, y + 1, Math.round((w - 2)*Math.max(0, Math.min(1, v))), 2); }
export { CREAM, DIM, FAINT, GOLD, RED, GREEN };
