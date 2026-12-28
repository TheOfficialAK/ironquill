/* The words of a run's card (iq-m5-290): what view/runcardsheet.js draws, line by line with each line's colour and tip,
   and the short line that opens it (a hero's page, the Muster board, Since you left). Pure: no drawing, so the policing
   reads the very words the player reads (tools/police/runcard290.mjs). */
import { whole, num } from '../sim/numfmt.js';
import { className } from '../sim/classes.js';
import { onDay, today } from '../sim/calendar.js';
import { HOUR } from '../sim/realm.js';
import { standWord } from '../sim/rivals.js';
import { mid } from '../sim/squadnames.js';

const CREAM = '#e8e2f2', DIM = '#c4bed6', FAINT = '#a39cba', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', RED = '#ff9a8a';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const poss = n => /s$/.test(n) ? n + '\'' : n + '\'s';      /* a hero's or a guild's own */
/* the hour a thing happens, in words: "14:00", "tomorrow 14:00", "14:00 on 3 Thawmoot" */
export function atWord(G, t){ const hr = Math.ceil(t/HOUR - 1e-6), d = Math.floor(hr/24) + 1, now = today(G), hh = String(hr % 24).padStart(2, '0') + ':00';
  return d === now ? hh : d === now + 1 ? `tomorrow ${hh}` : `${hh} on ${onDay(d, G)}`; }
/* the card's words, as lines with their colours and tips (pure but for the guild's clock; the policing reads it) */
export function cardWords(G, r){
  const L = [], put = (text, col, tip, tag) => L.push({text, col, tip, tag}), now = G.clock || 0, site = r.siteName || 'a dungeon', gr = r.grade ? `Grade ${ROMAN[r.grade - 1] || r.grade}` : null;
  const lead = (r.who || [])[0] || {}, by = r.kind === 'squad' ? r.squadName || 'A squad' : lead.n || 'A hero';
  if (r.kind === 'squad') put(r.won ? `${by} cleared ${site}` : r.rescue ? `${by} were carried out of ${site}` : `${by} came back beaten from ${site}`, r.won ? GOLD : RED, 'squads', 'head');
  else if (r.kind === 'loan') put(r.won ? `${poss(by)} day with ${r.guild}: won` : `${poss(by)} day with ${r.guild}: beaten back`, r.won ? GOLD : RED, 'loan', 'head');
  else put(r.fell ? `${poss(by)} run with ${r.guild} fell through` : r.won ? `${by} ran ${site} with ${r.guild}` : `${by} and ${r.guild} were beaten back`, r.won ? GOLD : RED, 'finderRun', 'head');
  put([site, gr, onDay(r.day, G)].filter(Boolean).join('  ·  '), FAINT, r.site ? 'site:' + r.site : null);
  // how it went
  if (r.kind === 'squad'){
    if (r.won) put('Cleared, the master down.', GREEN, 'contract');
    else if (r.rescue) put(`Every one of them fell; ${r.rescue.by === 'rival' ? 'another guild\'s party' : r.rescue.by === 'squad' ? 'another squad' : 'bearers from the nearest village'} carried them out${r.rescue.fee ? ` for ${whole(r.rescue.fee)} gold` : ''}.`, RED, 'carriedOut');
    else if (r.doorBack) put(`At the lair door at depth ${whole(r.floor)} the odds read too long, and they turned back.`, AMBER, 'deathmark');
    else if (r.fellBack) put(`They fell back out of the lair at depth ${whole(r.floor)}, leaving part of the haul.`, AMBER, 'deathmark');
    else if (r.backed) put(`They backed out at depth ${whole(r.floor)} the way they came, leaving part of the haul.`, AMBER, 'contract');
    else put(`Beaten back at depth ${whole(r.floor)}.`, AMBER, 'contract'); }
  else if (r.kind === 'loan') put(r.won ? `A day's work beside ${r.guild} at ${site}, and the day won.` : `A day's work beside ${r.guild} at ${site}, and it went hard.`, r.won ? GREEN : AMBER, 'loan');
  else if (r.fell) put(`${r.guild} never went in; ${lead.n || 'the hero'} turned back from ${site}.`, AMBER, 'finderRun');
  else { put(r.won ? `Run to the end with ${r.guild}${r.stepped ? `; ${lead.n} stepped back at the lair door, as the guild's rule for the Company says` : ''}.` : `Beaten back at depth ${whole(r.floor)}.`, r.won ? GREEN : AMBER, 'finderRun'); }
  // who went
  put('WHO WENT', FAINT, r.kind === 'squad' ? 'squads' : r.kind === 'loan' ? 'loan' : 'finder', 'label');
  for (const w of r.who || []){ const up = w.lv > w.lv0; put(`${w.n}, ${className(w.cls)}, level ${up ? `${whole(w.lv0)} > ${whole(w.lv)}` : whole(w.lv)}${w.xp ? `  ·  +${whole(w.xp)} XP` : ''}${w.gone ? '  ·  no longer of the guild' : ''}`, up ? GREEN : CREAM, up ? 'level' : 'xp'); }
  // the gold
  if (r.kind === 'squad') put(`+${whole(r.gold)} gold to the guild's coffers  ·  +${whole(r.purse)} to the purse of ${mid(r.squadName || 'the squad')}`, GOLD, 'squadPurse');
  else if (r.kind === 'loan') put(`+${whole(r.fee)} gold: the fee for the day`, GOLD, 'loan');
  else put(r.fell ? `+${whole(r.fee)} gold for the trouble` : `+${whole(r.gold)} gold: ${whole(r.share)} as a share of the haul${r.heads ? ` by ${whole(r.heads)} heads` : ''}${r.fee ? `, ${whole(r.fee)} the fee` : ''}${r.short ? ` (${r.guild} shorted the share)` : ''}`, r.short ? AMBER : GOLD, 'finderShare');
  if (r.renown > 0) put(`+${num(r.renown)} renown${r.kind === 'loan' ? '' : ', through the squads\' pool'}`, GOLD, 'renownPool');
  else if (r.renown < 0) put(`-${num(-r.renown)} renown for the loss`, AMBER, 'lossRenown');
  if (r.relic) put('A relic came out with them.', GOLD, 'relics');
  if (r.beast) put(r.beast.slain ? `They slew ${r.beast.name}${r.beast.named ? ', an old score settled' : ''}.` : `They met ${r.beast.name}${r.beast.named ? ', one of the named' : ''}, and it lives on.`, r.beast.slain ? GREEN : AMBER, r.beast.named ? 'named' : 'champion');
  if (r.stand){ const d = (r.stand.to || 0) - (r.stand.from || 0); put(`Standing with ${r.guild}: ${d > 0 ? `up ${whole(d)}` : d < 0 ? `down ${whole(-d)}` : 'as it was'}, now ${standWord(r.stand.to || 0)}.`, d < 0 ? AMBER : CREAM, 'rivals'); }
  // wounds
  const W = r.wounds || [];
  if (W.length) for (const w of W) put(w.grave ? `${w.n}: gravely wounded, ${w.until > now ? `mends by ${atWord(G, w.until)}` : 'mended now'}` : w.knock ? `${w.n}: bruised, ${w.until > now ? `mends by ${atWord(G, w.until)}` : 'mended on the road home'}` : `${w.n}: wounded, ${w.until > now ? `mends by ${atWord(G, w.until)}` : 'mended now'}`, w.grave ? RED : AMBER, w.grave ? 'graveWound' : 'wounded');
  else put('Nobody came back hurt.', DIM, 'wounded');
  return L; }

/* the line under a hero's page or a squad's row that opens its card: "LAST RUN: cleared Saint Wendel's Court" */
export function lastRunLine(G, r){ if (!r) return 'no record kept';
  const site = r.siteName || 'a dungeon';
  if (r.kind === 'squad') return `${r.won ? 'cleared' : 'beaten back from'} ${site}, ${onDay(r.day, G)}`;
  if (r.kind === 'loan') return `a day with ${r.guild}, ${r.won ? 'won' : 'beaten back'}, ${onDay(r.day, G)}`;
  return `${r.fell ? 'a run that fell through' : `a run of ${site} with ${r.guild}, ${r.won ? 'won' : 'beaten back'}`}, ${onDay(r.day, G)}`; }

/* Since you left with many squads (the user's choice: one line a squad): a squad's runs while away in one line, its
   contracts, won and lost, the gold, the best find and any wounds (the last of each hero's) */
const RAR_RANK = {com: 0, unc: 1, rar: 2, epi: 3, exa: 4, leg: 5, anc: 6};
export function squadAwayLine(runs){
  const won = runs.filter(r => r.won).length, lost = runs.length - won, gold = runs.reduce((s, r) => s + (r.gold | 0), 0);
  let best = null; for (const r of runs) for (const h of r.haul || []) if (h.it && (!best || (RAR_RANK[h.it.rar] || 0) > (RAR_RANK[best.rar] || 0))) best = h.it;
  const hurt = new Set(); for (const r of runs) for (const w of r.wounds || []) hurt.add(w.n);
  const n = runs.length, parts = [`${n} contract${n === 1 ? '' : 's'}`, lost ? `${won} won, ${lost} lost` : won === 1 ? 'won' : 'all won', `${whole(gold)} gold`];
  if (best) parts.push(`best find ${best.name}`); if (hurt.size) parts.push(`${hurt.size} wounded`);
  return {text: parts.join(', '), best, worse: lost > won}; }
