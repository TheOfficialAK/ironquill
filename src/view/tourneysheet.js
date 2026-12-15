/* THE GUILD TOURNEY (iq-m5-344, design 10A; the sim is sim/tourney.js). One sheet, paged, never scrolled:
   - who picks the four (THE STEWARD'S, MINE, STAY OUT), when the next tourney is, the four who would ride (or why none),
     and with MINE the heroes free at the hall to tap in and out;
   - this season's tourney as it stands: the field, the bouts fought and who won them, each with WATCH once it has aired
     (ours and those between two other guilds alike, the build after 409: every bout is fought on the combat engine, and
     another guild's plays only when asked for here; a pass of the joust between two other guilds the same, after 23f3096);
   - the past tourneys, the cups and the banners won. View only: every change goes through the sim's functions. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { titled } from './sheets.js';
import { fourCards, bracketArt } from './tourneyart.js';      // the four and the bracket drawn (iq-m5-403); the ground itself is the world view's (main.js groundPic, 15 Dec)
import { guildCols } from '../sim/heraldry.js';
import { tourneyView, setTourneyMode, togglePick, setJoust, setJouster, TOURNEY_MODES, TOURNEY_WORD, ROUND_WORD, TOURNEY } from '../sim/tourney.js';
import { onDay } from '../sim/calendar.js';
import { seasonLine } from '../sim/fametitles.js'; import { EVENTS_LINE, TOURNEY_EVENTS } from '../sim/tourneyevents.js';      // (the menu merges, 15 Dec)

const CREAM = '#e6e8ec', DIM = '#a8adb8', FAINT = '#707684', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
/* the ground's picture: its height on the sheet (drawn at twice that by main.js groundPic and shown at half) */
export const TSHEET = {pic: 120};
const say = (h, text) => { h.note = {text, t: 0}; };
/* where one of yours stands, in words (iq-m5-404) */
const STATE_WORDS = {'AT HIGHMOOR': 'at Highmoor', 'RIDING': 'on the road to Highmoor', 'HOME BOUND': 'on the way home', 'FOLLOWS': 'away now; follows when free, if there is time', 'AT THE HALL': 'free at the hall',
  'ON THE JOURNEY': 'with the Company on its journey', 'MENDING': 'mending', 'ON GUARD': 'on guard', 'AWAY': 'away from the hall', 'OUT OF THE LISTS': 'outside the lists\' levels, so cannot ride', 'GONE': 'no longer with the guild'};
/* the archery's mark, the melee's final (sim/tourneyevents.js) */
const evMark = e => e.k === 'archery' && e.field && e.field[0] ? (e.field[0].t != null ? `, bringing the butt down in ${Math.round(e.field[0].t*10)/10} seconds` : ', with the most straw shot away') + ((e.field.find(q => q.us) && !e.us) ? `; the «G»'s ${e.field.find(q => q.us).name} came ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][e.field.findIndex(q => q.us)] || 'in the field'}` : '')
  : e.k === 'melee' && e.second ? `, beating ${e.second} of ${e.secondGuild} in the final` : '';
const queueWords = q => `${{four: 'rides', stand: 'stands in', follow: 'your pick', reserve: 'reserve'}[q.role]}, ${STATE_WORDS[q.st] || q.st.toLowerCase()}`;
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
/* a line of this season's tourney with WATCH at its right: a bout that has aired, played in the watch frame (main.js watchBout) */
const watchRow = (h, g, x, w, text, col, tip, id) => { const bw = 52, t = h.tb(g, text, x + 10, w - 26 - bw, col, 2, tip);
  return {h: Math.max(t.h, 22), draw: by => { t.draw(by); btn(h, g, x + w - 10 - bw, by, bw, 'WATCH', () => { if (!(h.onWatchBout && h.onWatchBout(id))) say(h, 'That bout is no longer kept to watch.'); }, DIM, 'tourneyWatchBout'); }}; };
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});

export function tourneySheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild; panel(g, x, y, w, ht, 'THE GUILD TOURNEY'); closeBtn();
  h.pagedBlocks(g, 'tourney', tourneyBlocks(h, g, x, w, G), x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
function tourneyBlocks(h, g, x, w, G){ const V = tourneyView(G), B = [];
  const cols = guildCols(G).slice(0, 2), aw = w - 20, PH = TSHEET.pic;      /* (15 Dec) Highmoor's tourney ground at the sheet's head, drawn by the world view as the camps and towns are (main.js groundPic): a bout of ours live as it is fought, else the ground as it stands */
  const pic = (by, L) => { const cv = h.groundPic ? h.groundPic(aw, PH, L || null, (V.ours && V.ours.names) || []) : null;
    if (cv){ const s0 = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(cv, x + 10, by, aw, PH); g.imageSmoothingEnabled = s0; }
    else { g.fillStyle = '#1a1c22'; g.fillRect(x + 10, by, aw, PH); T(g, 'THE TOURNEY GROUND', x + 10 + aw/2, by + PH/2 - 4, FAINT, 'center'); }
    g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + PH, aw, 1);
    if (L && h.onWatchBout) h.hits.push({x: x + 10, y: by, w: aw, h: PH, fn: () => h.onWatchBout(L.id), tip: 'tourneyGround'}); };      /* (a press only when a bout of ours is on to watch: an empty ground took a tap and did nothing, 410) */
  if (V.live){ const L = V.live;      /* a bout of ours live on the ground: the ring, or the joust down the tilt, as it runs, and WATCH (iq-m5-404) */
    B.push({h: PH + 4, draw: by => { pic(by, L); T(g, `LIVE: ${L.round.toUpperCase()}`, x + 14, by + 3, GOLD); }});
    B.push(h.tb(g, L.kind === 'beast' ? `In the ring now: ${L.names.join(', ')} against ${L.foe}, the beast round.` : L.kind === 'archery' ? `At the butts now: ${L.names[0]}${L.side ? ` of ${L.side}` : ''}, the archery.` : L.kind === 'melee' ? `In the ring now: ${L.names[0]}${L.side ? ` of ${L.side}` : ''} against ${L.rider || L.foe}, the melee.` : L.kind === 'joust' ? `Down the tilt now: ${L.names[0]} against ${L.rider || L.foe}, the joust.` : `In the ring now: ${L.names.join(', ')} against ${L.foe}, ${L.round}.`, x + 10, w - 20, CREAM, 2, 'tourneyBout'));
    B.push({h: 22, draw: by => btn(h, g, x + 10, by, w - 20, 'WATCH THE BOUT', () => { h.onWatchBout && h.onWatchBout(L.id); }, GOLD, 'tourneyBout')}); }
  else B.push({h: PH + 4, draw: by => pic(by, null)});
  B.push(h.tb(g, 'Once a season on Highmoor\'s tourney ground, eight guilds pitch their pavilions and send four heroes each into the ring before the crowd and the King\'s stand. The bouts are four against four, fought until one side yields; nobody is hurt for long. Before the final, each guild still in faces a great beast in the ring: drive it back for a purse and a fresh start in the final. The joust, one rider a side down the tilt in the lists, is its own event for guilds that sign up. Both sides fight by the same rules: gear, skills, levels and tactics decide each bout, never luck, and the bouts and joust passes between other guilds are fought the same way. Each bout won pays the King\'s purse as it is fought before the crowd; the champion takes three times more, a cup for the trophy hall, a banner for the hall and the title to defend.', x + 10, w - 20, DIM, 6, 'tourney'));
  if (V.open && (V.purse || V.holder)) B.push(h.tb(g, `${V.purse ? `A bout won by the four who would ride pays ${V.purse} gold; the title, ${V.purse*TOURNEY.purse.champ} more.` : ''}${V.holder ? `${V.purse ? ' ' : ''}Holders of the title: ${V.holder}.` : ''}`, x + 10, w - 20, CREAM, 4, 'tourney'));      /* (iq-m5-403) */
  B.push(h.tb(g, seasonLine(G), x + 10, w - 20, GOLD, 4, 'seasonTitle')); B.push(h.tb(g, EVENTS_LINE, x + 10, w - 20, DIM, 4, 'tourneyEvents'));      /* the season's title and the archery and melee (sim/fametitles.js, sim/tourneyevents.js; the menu merges, 15 Dec) */
  if (!V.open){ B.push(h.tb(g, `The Guild Tourney opens to the «G» at rank ${TOURNEY.rank}.`, x + 10, w - 20, FAINT, 4, 'tourney')); return B; }
  B.push(h.tb(g, `The next: ${V.name}, ${onDay(V.next, G)}${V.days > 0 ? `, in ${V.days} day${V.days === 1 ? '' : 's'}` : ', today'}. The heralds cry it a week before; the four ride three days before.`, x + 10, w - 20, CREAM, 6, 'tourney'));
  B.push(head(h, g, x, w, 'WHO PICKS THE FOUR', 'tourneyFour'));
  B.push({h: 26, draw: by => { const bw = Math.floor((w - 20 - 12)/3); TOURNEY_MODES.forEach((k, i) => btn(h, g, x + 10 + i*(bw + 6), by, bw, TOURNEY_WORD[k], () => { setTourneyMode(G, k); h.onGuild && h.onGuild(); }, V.mode === k ? GOLD : DIM, 'tourneyFour')); }});
  B.push(h.tb(g, V.ours.names ? `Would ride now: ${V.ours.names.join(', ')}.` : `Nobody would ride now: ${V.ours.why}.`, x + 10, w - 20, V.ours.names ? CREAM : AMBER, 6, 'tourneyFour'));
  if (V.lv != null) B.push(h.tb(g, `The lists: riders of levels ${V.lv - V.band} to ${V.lv + V.band}, on both sides. The heralds set it by your four's levels when they cry the tourney, and every guild sends its best four within it. When too few have four in it, the guilds nearest in level fill the field.`, x + 10, w - 20, DIM, 4, 'tourneyFour'));      /* (iq-m5-404) the entry band */
  { const Q = V.queue || [], tags = Object.fromEntries(Q.map(q => [q.name, q])), r0 = Q.filter(q => q.row === 0).map(q => q.name), r1 = Q.filter(q => q.row === 1).map(q => q.name);      /* the four as they ride, then your picks who follow and your reserves (iq-m5-403, 404) */
    if (r0.length) B.push({h: 90, draw: by => fourCards(g, G, r0, x + 10, by, w - 20, {ours: cols, tags, slots: TOURNEY.four})});
    if (r1.length){ B.push(h.tb(g, 'Following when free, and standing by:', x + 10, w - 20, DIM, 2, 'tourneyFour')); B.push({h: 90, draw: by => fourCards(g, G, r1, x + 10, by, w - 20, {ours: cols, tags, slots: TOURNEY.four})}); }
    for (const q of Q) if (q.role !== 'four' || q.st !== 'AT THE HALL') B.push(h.tb(g, `${q.name}: ${queueWords(q)}.`, x + 10, w - 20, q.st === 'OUT OF THE LISTS' ? AMBER : FAINT, 1, 'tourneyFour')); }
  if (V.mode === 'you'){ B.push(h.tb(g, `Tap heroes to queue them, at the hall or away: the first four ride, the next ${TOURNEY.reserves} stand by as reserves; tap again to move a hero along. A pick away when the four ride follows when free, if there is time to reach Highmoor; a reserve (else the Steward's best free) stands in until then, or for good if they cannot make it. Chosen: ${V.pick.length ? V.pick.join(', ') : 'nobody yet'}${V.reserve.length ? `; reserves: ${V.reserve.join(', ')}` : ''}.`, x + 10, w - 20, DIM, 4, 'tourneyFour'));
    const all = Object.keys(G.heroes || {}).sort((a, b) => (G.heroes[b].lv || 1) - (G.heroes[a].lv || 1) || (a < b ? -1 : 1)), L = V.pick.concat(V.reserve, all.filter(n => V.free.includes(n) && !V.pick.includes(n) && !V.reserve.includes(n)), all.filter(n => !V.free.includes(n) && !V.pick.includes(n) && !V.reserve.includes(n)));      /* (iq-m5-404) every hero, not only those idling at the hall */
    for (let i = 0; i < L.length; i += 2){ const row = L.slice(i, i + 2);
      B.push({h: 24, draw: by => { const bw = Math.floor((w - 26)/2); row.forEach((n, j) => { const on = V.pick.includes(n), H = G.heroes[n] || {};
        const res = V.reserve.includes(n); btn(h, g, x + 10 + j*(bw + 6), by, bw, `${on ? `${V.pick.indexOf(n) + 1} ` : res ? 'R ' : ''}${n.split(' ')[0].toUpperCase()} ${H.lv || 1}`, () => { const why = togglePick(G, n); if (why) say(h, why); h.onGuild && h.onGuild(); }, on ? GOLD : res ? GREEN : V.free.includes(n) ? DIM : FAINT, 'tourneyFour'); }); }}); }
    if (!L.length) B.push(h.tb(g, 'Nobody is free at the hall now: the Company keeps to its journey, and guards, squads and the wounded stay.', x + 10, w - 20, FAINT, 4)); }
  /* the joust (iq-m5-404): sign up or not, and who rides it (your pick of the four, else the best of them) */
  B.push(head(h, g, x, w, 'THE JOUST', 'tourneyJoust'));
  B.push({h: 26, draw: by => { const bw = Math.floor((w - 26)/2); btn(h, g, x + 10, by, bw, 'SIGNED UP', () => { setJoust(G, true); h.onGuild && h.onGuild(); }, V.joust ? GOLD : DIM, 'tourneyJoust'); btn(h, g, x + 16 + bw, by, bw, 'NOT THIS TIME', () => { setJoust(G, false); h.onGuild && h.onGuild(); }, V.joust ? DIM : GOLD, 'tourneyJoust'); }});
  B.push(h.tb(g, V.joust ? `After the final, one rider of each guild rides the joust down the tilt in the lists, one on one to a yield. Each pass won pays ${V.purse ? Math.round(V.purse*TOURNEY.joust.purse) + ' gold' : 'part of a bout\'s purse'}; the joust's winner, ${V.purse ? V.purse*TOURNEY.joust.champ + ' gold' : 'twice a bout\'s'} more. Our rider: ${V.jouster ? `${V.jouster}, if they fight in the four` : 'the best of the four'}.` : 'The «G» stays out of the joust this season. Sign up and the best of your four (or your pick) rides it after the final.', x + 10, w - 20, V.joust ? CREAM : FAINT, 4, 'tourneyJoust'));
  { const four = (V.queue || []).filter(q => q.row === 0).map(q => q.name);
    if (V.joust && four.length) B.push({h: 24, draw: by => { const bw = Math.floor((w - 20 - 6*(four.length - 1))/four.length); four.forEach((n, j) => btn(h, g, x + 10 + j*(bw + 6), by, bw, `${n.split(' ')[0].toUpperCase()}${V.jouster === n ? ' *' : ''}`, () => { setJouster(G, n); h.onGuild && h.onGuild(); }, V.jouster === n ? GOLD : DIM, 'tourneyJoust')); }}); }
  if (V.beast) B.push(h.tb(g, `The beast round this season: ${V.beast}, as strong for every guild that faces it, set by the lists' level.`, x + 10, w - 20, DIM, 4, 'tourneyBeast'));
  const C = V.cur;
  if (C){ B.push(head(h, g, x, w, C.done ? 'THIS SEASON\'S TOURNEY' : 'THIS SEASON\'S FIELD', 'tourney'));
    B.push(h.tb(g, `${C.field.map(f => f.near ? `${f.name} (called to fill, levels ${Math.min(...f.four.map(z => z.lv))} to ${Math.max(...f.four.map(z => z.lv))})` : f.name).join(', ')}${C.ours ? ', and the «G»' : ''}.${C.ours ? ` For the «G»: ${C.ours.names.join(', ')}.` : C.why ? ` The «G» sends nobody: ${C.why}.` : ''}`, x + 10, w - 20, DIM, 4, 'tourney'));
    if (C.order && C.order.length) B.push({h: 74, draw: by => g.drawImage(bracketArt(w - 20, 70, C.order, C.rounds), x + 10, by)});      /* the bracket drawn (iq-m5-403) */
    /* (15 Dec, the owner: "a bout's result stays hidden until it has played"): a result not yet played before the crowd is
       shown as still to come, the pairing only (sim/tourneyseen.js curSeen) */
    for (const r of C.rounds){ const line = `${ROUND_WORD[r.round].charAt(0).toUpperCase() + ROUND_WORD[r.round].slice(1)}: ${r.a} against ${r.b}; ${r.pending ? (r.us ? 'to be fought before the crowd' : 'its result to come') : `${r.winner} won`}.`, col = r.pending ? DIM : r.us ? (r.won ? GREEN : AMBER) : FAINT;
      B.push(!r.pending && r.bout != null ? watchRow(h, g, x, w, line, col, 'tourney', r.bout) : h.tb(g, line, x + 10, w - 20, col, 2, 'tourney')); }      /* (WATCH once it has aired, the build after 409) */
    if (C.beast){ const us0 = C.beast.went.find(e => e.us); B.push(h.tb(g, `The beast round, ${C.beast.name}:`, x + 10, w - 20, us0 && !us0.pending ? (us0.won ? GREEN : AMBER) : FAINT, 2, 'tourneyBeast'));
      for (const e of C.beast.went){ const line = `${e.name} ${e.pending ? 'still to face it' : e.won ? 'drove it back' : 'fell to it'}.`, col = e.pending ? DIM : e.us ? (e.won ? GREEN : AMBER) : FAINT;
        B.push(!e.pending && e.bout != null ? watchRow(h, g, x, w, line, col, 'tourneyBeast', e.bout) : h.tb(g, line, x + 10, w - 20, col, 2, 'tourneyBeast')); } }
    if (C.done && C.champName) B.push(h.tb(g, C.champ === 'us' ? 'The «G» are champions!' : `Champions: ${C.champName}.`, x + 10, w - 20, C.champ === 'us' ? GOLD : CREAM, 4, 'tourney'));
    else if (C.done && C.champPending) B.push(h.tb(g, 'The champions: still to be decided before the crowd.', x + 10, w - 20, DIM, 4, 'tourney'));
    if (C.done && C.renown) B.push(h.tb(g, `What the «G» won here brought the guild ${C.renown} renown.`, x + 10, w - 20, GOLD, 2, 'tourneyEvents'));
    if (C.joust){ if (C.joust.pending && !C.joust.passes.length) B.push(h.tb(g, `The joust: ${C.joust.rider || 'our rider'} still to ride.`, x + 10, w - 20, DIM, 2, 'tourneyJoust'));
      const who = (n, gd) => String(n).includes(gd) ? n : `${n} of ${gd}`;      /* (a rider whose name already says their guild is not named twice) */
      for (const p of [...C.joust.passes.map(q => Object.assign({us: true}, q)), ...(C.joust.side || [])].sort((p, q) => p.round - q.round)){
        if (p.us){ B.push(h.tb(g, `The joust: ${C.joust.rider} against ${who(p.foe, p.guild)}; ${p.won ? `won${p.purse ? `, ${p.purse} gold` : ''}` : 'unseated'}.`, x + 10, w - 20, p.won ? GREEN : AMBER, 2, 'tourneyJoust')); continue; }
        B.push(watchRow(h, g, x, w, `The joust: ${who(p.a, p.ag)} against ${who(p.b, p.bg)}; ${p.winner} keeps the saddle.`, FAINT, 'tourneyJoust', p.bout)); }      /* (two other guilds' riders, ridden on the combat engine: WATCH once it has aired, after 23f3096) */
      if (C.joust.champ) B.push(h.tb(g, C.joust.champ === 'us' ? `${C.joust.rider} wins the joust for the «G»!` : `The joust's winner: ${C.joust.champ}.`, x + 10, w - 20, C.joust.champ === 'us' ? GOLD : CREAM, 2, 'tourneyJoust')); }
    { const EV = (C.events || []).filter(e => (e.winner || e.pending) && C.ours);      /* the archery and the melee, watched on the ground (main.js watchEvent, 15 Dec) */
      for (const e of EV){ const ev = TOURNEY_EVENTS.find(q => q.k === e.k); if (!ev) continue;
        const Nm = ev.name.charAt(0).toUpperCase() + ev.name.slice(1);
        if (e.pending){ B.push(h.tb(g, `${Nm}: still to come before the crowd.`, x + 10, w - 20, DIM, 2, 'tourneyEvents')); continue; }
        B.push(h.tb(g, `${Nm}: ${e.us ? `${e.winner} wins it for the «G»` : `${e.winner} of ${e.guild} wins it`}${evMark(e)}.`, x + 10, w - 20, e.us ? GOLD : FAINT, 2, 'tourneyEvents'));
        B.push({h: 22, draw: by => btn(h, g, x + 10, by, w - 20, `WATCH THE ${ev.name.replace(/^the /, '').toUpperCase()}`, () => { if (!(h.onWatchEvent && h.onWatchEvent(e.k))) say(h, `The «G» sent nobody to ${ev.name} this season.`); }, DIM, 'tourneyWatchEvent')}); } } }
  if (V.log.length){ B.push(head(h, g, x, w, 'PAST TOURNEYS', 'tourney'));
    for (const e of V.log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.champ ? `${e.us ? 'the «G»' : e.champ} champions` : 'called off'}${e.went.length ? `; the «G»'s four ${e.best === 'champions' ? 'won it' : e.best ? `went out in ${e.best}` : 'rode'}` : ''}.`, x + 10, w - 20, e.us ? GOLD : FAINT, 2, 'tourney')); }
  if (V.banners.length){ B.push(head(h, g, x, w, `BANNERS WON (${V.banners.length})`, 'tourney'));
    for (const b of V.banners) B.push(h.tb(g, `${b.name}: ${b.names.join(', ')}.`, x + 10, w - 20, CREAM, 2, 'tourney')); }
  return B; }
