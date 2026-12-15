/* THE GUILD TOURNEY (iq-m5-344, design 10A; the sim is sim/tourney.js). One sheet, paged, never scrolled:
   - who picks the four (THE STEWARD'S, MINE, STAY OUT), when the next tourney is, the four who would ride (or why none),
     and with MINE the heroes free at the hall to tap in and out;
   - this season's tourney as it stands: the field, the bouts fought and who won them;
   - the past tourneys, the cups and the banners won. View only: every change goes through the sim's functions. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { titled } from './sheets.js';
import { arenaArt, arenaLive, fourCards, bracketArt, boutArt } from './tourneyart.js';      // the arena, the four and the bracket drawn (iq-m5-403; the oval arena, iq-m5-404)
import { guildCols } from '../sim/heraldry.js';
import { tourneyView, setTourneyMode, togglePick, setJoust, setJouster, TOURNEY_MODES, TOURNEY_WORD, ROUND_WORD, TOURNEY } from '../sim/tourney.js';
import { onDay } from '../sim/calendar.js';
import { seasonLine } from '../sim/fametitles.js'; import { EVENTS_LINE } from '../sim/tourneyevents.js';      // (the menu merges, 15 Dec)

const CREAM = '#e6e8ec', DIM = '#a8adb8', FAINT = '#707684', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const say = (h, text) => { h.note = {text, t: 0}; };
/* where one of yours stands, in words (iq-m5-404) */
const STATE_WORDS = {'AT HIGHMOOR': 'at Highmoor', 'RIDING': 'on the road to Highmoor', 'HOME BOUND': 'on the way home', 'FOLLOWS': 'away now; follows when free, if there is time', 'AT THE HALL': 'free at the hall',
  'ON THE JOURNEY': 'with the Company on its journey', 'MENDING': 'mending', 'ON GUARD': 'on guard', 'AWAY': 'away from the hall', 'OUT OF THE LISTS': 'outside the lists\' levels, so cannot ride', 'GONE': 'no longer with the guild'};
const queueWords = q => `${{four: 'rides', stand: 'stands in', follow: 'your pick', reserve: 'reserve'}[q.role]}, ${STATE_WORDS[q.st] || q.st.toLowerCase()}`;
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});

export function tourneySheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild; panel(g, x, y, w, ht, 'THE GUILD TOURNEY'); closeBtn();
  h.pagedBlocks(g, 'tourney', tourneyBlocks(h, g, x, w, G), x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
function tourneyBlocks(h, g, x, w, G){ const V = tourneyView(G), B = [];
  const cols = guildCols(G).slice(0, 2), aw = w - 20;      /* (iq-m5-403) Highmoor's tiltyard as the season stands, at the sheet's head */
  if (V.live){ const L = V.live, now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;      /* a bout of ours live in the lists: the charge, drawn as it runs, and WATCH (iq-m5-404) */
    B.push({h: 96, draw: by => { const o = {seed: (G.realm && G.realm.seed) | 0, ours: cols, foe: L.cols, field: V.banners8, t: now(), kind: L.kind}; if (L.kind === 'joust') boutArt(g, x + 10, by, aw, 92, o); else arenaLive(g, x + 10, by, aw, 92, o); T(g, `LIVE: ${L.round.toUpperCase()}`, x + 14, by + 3, GOLD); }});
    B.push(h.tb(g, L.kind === 'beast' ? `On the sand now: ${L.names.join(', ')} against ${L.foe}, the beast round.` : L.kind === 'joust' ? `In the tiltyard now: ${L.names[0]} against ${L.rider || L.foe}, the joust.` : `In the arena now: ${L.names.join(', ')} against ${L.foe}, ${L.round}.`, x + 10, w - 20, CREAM, 2, 'tourneyBout'));
    B.push({h: 22, draw: by => btn(h, g, x + 10, by, w - 20, 'WATCH THE BOUT', () => { h.onWatchBout && h.onWatchBout(L.id); }, GOLD, 'tourneyBout')}); }
  else B.push({h: 96, draw: by => { g.drawImage(arenaArt(aw, 92, {seed: (G.realm && G.realm.seed) | 0, state: V.art, ours: cols, field: V.banners8}), x + 10, by); }});
  B.push(h.tb(g, 'Once a season in Highmoor\'s great oval arena, eight guilds send four heroes each before the crowd. The bouts are four against four, fought until one side yields; nobody is hurt for long. Before the final, each guild still in faces a great beast on the sand: drive it back for a purse and a fresh start in the final. The joust, one rider a side in the King\'s tiltyard, is its own event for guilds that sign up. Both sides fight by the same rules: gear, skills, levels and tactics decide each bout, never luck. Each bout won pays the King\'s purse; the champion takes three times more, a cup for the trophy hall, a banner for the hall and the title to defend.', x + 10, w - 20, DIM, 6, 'tourney'));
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
  B.push(h.tb(g, V.joust ? `After the final, one rider of each guild rides the joust in the King's tiltyard, one on one to a yield. Each pass won pays ${V.purse ? Math.round(V.purse*TOURNEY.joust.purse) + ' gold' : 'part of a bout\'s purse'}; the joust's winner, ${V.purse ? V.purse*TOURNEY.joust.champ + ' gold' : 'twice a bout\'s'} more. Our rider: ${V.jouster ? `${V.jouster}, if they fight in the four` : 'the best of the four'}.` : 'The «G» stays out of the joust this season. Sign up and the best of your four (or your pick) rides it after the final.', x + 10, w - 20, V.joust ? CREAM : FAINT, 4, 'tourneyJoust'));
  { const four = (V.queue || []).filter(q => q.row === 0).map(q => q.name);
    if (V.joust && four.length) B.push({h: 24, draw: by => { const bw = Math.floor((w - 20 - 6*(four.length - 1))/four.length); four.forEach((n, j) => btn(h, g, x + 10 + j*(bw + 6), by, bw, `${n.split(' ')[0].toUpperCase()}${V.jouster === n ? ' *' : ''}`, () => { setJouster(G, n); h.onGuild && h.onGuild(); }, V.jouster === n ? GOLD : DIM, 'tourneyJoust')); }}); }
  if (V.beast) B.push(h.tb(g, `The beast round this season: ${V.beast}, as strong for every guild that faces it, set by the lists' level.`, x + 10, w - 20, DIM, 4, 'tourneyBeast'));
  const C = V.cur;
  if (C){ B.push(head(h, g, x, w, C.done ? 'THIS SEASON\'S TOURNEY' : 'THIS SEASON\'S FIELD', 'tourney'));
    B.push(h.tb(g, `${C.field.map(f => f.near ? `${f.name} (called to fill, levels ${Math.min(...f.four.map(z => z.lv))} to ${Math.max(...f.four.map(z => z.lv))})` : f.name).join(', ')}${C.ours ? ', and the «G»' : ''}.${C.ours ? ` For the «G»: ${C.ours.names.join(', ')}.` : C.why ? ` The «G» sends nobody: ${C.why}.` : ''}`, x + 10, w - 20, DIM, 4, 'tourney'));
    if (C.order && C.order.length) B.push({h: 74, draw: by => g.drawImage(bracketArt(w - 20, 70, C.order, C.rounds), x + 10, by)});      /* the bracket drawn (iq-m5-403) */
    for (const r of C.rounds) B.push(h.tb(g, `${ROUND_WORD[r.round].charAt(0).toUpperCase() + ROUND_WORD[r.round].slice(1)}: ${r.a} against ${r.b}; ${r.winner} won.`, x + 10, w - 20, r.us ? (r.won ? GREEN : AMBER) : FAINT, 2, 'tourney'));
    if (C.beast) B.push(h.tb(g, `The beast round, ${C.beast.name}: ${C.beast.went.map(e => `${e.name} ${e.won ? 'drove it back' : 'fell to it'}`).join('; ')}.`, x + 10, w - 20, C.beast.went.some(e => e.us) ? (C.beast.went.find(e => e.us).won ? GREEN : AMBER) : FAINT, 2, 'tourneyBeast'));
    if (C.done && C.champName) B.push(h.tb(g, C.champ === 'us' ? 'The «G» are champions!' : `Champions: ${C.champName}.`, x + 10, w - 20, C.champ === 'us' ? GOLD : CREAM, 4, 'tourney'));
    if (C.joust){ for (const p of C.joust.passes) B.push(h.tb(g, `The joust: ${C.joust.rider} against ${p.foe}${p.foe.includes(p.guild) ? '' : ` of ${p.guild}`}; ${p.won ? `won${p.purse ? `, ${p.purse} gold` : ''}` : 'unseated'}.`, x + 10, w - 20, p.won ? GREEN : AMBER, 2, 'tourneyJoust'));
      if (C.joust.champ) B.push(h.tb(g, C.joust.champ === 'us' ? `${C.joust.rider} wins the joust for the «G»!` : `The joust's winner: ${C.joust.champ}.`, x + 10, w - 20, C.joust.champ === 'us' ? GOLD : CREAM, 2, 'tourneyJoust')); } }
  if (V.log.length){ B.push(head(h, g, x, w, 'PAST TOURNEYS', 'tourney'));
    for (const e of V.log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.champ ? `${e.us ? 'the «G»' : e.champ} champions` : 'called off'}${e.went.length ? `; the «G»'s four ${e.best === 'champions' ? 'won it' : e.best ? `went out in ${e.best}` : 'rode'}` : ''}.`, x + 10, w - 20, e.us ? GOLD : FAINT, 2, 'tourney')); }
  if (V.banners.length){ B.push(head(h, g, x, w, `BANNERS WON (${V.banners.length})`, 'tourney'));
    for (const b of V.banners) B.push(h.tb(g, `${b.name}: ${b.names.join(', ')}.`, x + 10, w - 20, CREAM, 2, 'tourney')); }
  return B; }
