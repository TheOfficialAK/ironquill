/* A GUILD RAID (M6.5, sim/guildraid.js): the raid dungeon's three wings and who takes each, the Steward's proposal with
   CHANGE for the two other parties, SEND THE RAID or CALL IT OFF, and the guild's last raids. Opened from a grand
   dungeon's sheet (GUILD RAID); row 'graid' in view/sheets.js. Paged, never scrolled; every line in full. The choice
   being made lives on the sheet's own modal (m.plan, m.pick), never the guild, until it is sent. */
import { nine } from '../gfx/draw.js';
import { askFirst } from './askfirst.js';      // calling it off asked first (iq-m5-406)
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { dayNo } from '../sim/realm.js';
import { GRAID_API, GR, fixGraid, raidOf, graidWhy, proposeGraid, launchGraid, cancelGraid, wingParties } from '../sim/guildraid.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
export { GRAID_API };
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }

export function graidSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, B = [], tb = (s, col, tip, after) => B.push(h.tb(g, s, x + 10, w - 20, col, after == null ? 4 : after, tip)), A = GRAID_API, D = raidOf(A, m.site), GD = fixGraid(G);
  panel(g, x, y, w, ht, 'A GUILD RAID');
  if (!D){ tb('This dungeon has no Deep Wards for a guild raid.', FAINT, 'guildRaid'); h.pagedBlocks(g, 'graid', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const set = GD.plan && GD.plan.site === D.site ? GD.plan : null;
  if (!m.plan && !set) m.plan = proposeGraid(G, A, D.site);
  const P = set || m.plan, why = set ? null : graidWhy(G, A, D.site);
  tb(D.name, GOLD, 'guildRaid', 2);
  tb('Three parties go in together and walk one route: each outer wing led by its own party to the lever at its end, then the Company\'s wing down to the heart, where the master waits for them all.', DIM, 'guildRaid', 6);
  // the wings and who takes each; CHANGE cycles the parties the guild could ask
  P.wings.forEach((wn, i) => { const who = i === 0 ? 'The Company' : P.parties[i - 1] ? `${P.parties[i - 1].name}${P.parties[i - 1].ally ? ', an ally' : ''} (level ${P.parties[i - 1].lv})` : 'Nobody yet', L = wrap(`${wn.charAt(0).toUpperCase() + wn.slice(1)}: ${who}`, w - (set || i === 0 ? 24 : 96));
    const C = set || i === 0 ? [] : (wingParties(G, A, D.site) || []).filter(p => !P.parties.some((q, j) => j !== i - 1 && q && q.id === p.id)), alt = C.some(p => !(P.parties[i - 1] && p.id === P.parties[i - 1].id));
    const NL = !set && i > 0 && !alt ? wrap('No other guild near its level can come now.', w - 96) : [], hh = Math.max(h.thumb(), (L.length + NL.length)*10 + 8);      /* (CHANGE with nobody to change to says so, drawn dim: the owner, 14 Dec) */
    B.push({h: hh + 3, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 1, w - 16, hh);
      L.forEach((l, k) => T(g, l, x + 14, by + 5 + k*10, i === 0 ? GOLD : CREAM)); NL.forEach((l, k) => T(g, l, x + 14, by + 5 + (L.length + k)*10, FAINT)); h.tipHit(x + 8, by - 1, w - 90, (L.length + NL.length)*10 + 8, 'graidWing');
      if (!set && i > 0){ chip(h, g, x + w - 18 - textWidth('OTHER GUILD'), by + 3, 'OTHER GUILD', () => {      /* (says what it changes: the guild on this wing, menus audit 14 Dec) */ if (!alt){ h.note = {text: 'No other guild near its level can come now.', t: 0}; return; }
        const cur = C.findIndex(p => P.parties[i - 1] && p.id === P.parties[i - 1].id); P.parties[i - 1] = C[(cur + 1) % C.length]; }, alt ? GOLD : FAINT); h.withTip('graidWing'); } }}); });
  B.push({h: 4, draw: () => {}});
  if (set) tb(`Set on ${dayNo(G) === set.set ? 'today' : 'an earlier day'}: the Company is bound there as its next stop.`, GREEN, 'guildRaid');
  else if (why) tb(`Not now: ${why.charAt(0).toLowerCase() + why.slice(1)}.`, RED, 'guildRaid');
  else if (P.parties.length < 2) tb('Two parties are needed beside the Company, and no other guild near its level can come now.', RED, 'guildRaid');
  B.push({h: 30, draw: by => { const bw = Math.min(w - 20, 170), bx = Math.round(x + w/2 - bw/2);
    if (set){ h.button(g, bx, by + 3, bw, 'CALL IT OFF', null); h.hits[h.hits.length - 1].fn = () => askFirst(h, {title: 'Call off the guild raid?', lines: ['The other parties are told it is off, and the Company is no longer bound there.'], yes: 'CALL IT OFF', danger: true, act: () => { cancelGraid(G); m.plan = null; h.onGuild && h.onGuild(); }}); }      /* (asked first, iq-m5-406) */
    else if (!why && P.parties.length === 2){ h.button(g, bx, by + 3, bw, 'SEND THE RAID', null, GOLD); h.hits[h.hits.length - 1].fn = () => { const e = launchGraid(G, A, P); h.note = {text: e || 'The raid is set: the Company is bound for the Deep Wards.', t: 0}; if (!e){ m.plan = null; h.onGuild && h.onGuild(); } }; }
    h.withTip('guildRaid'); }});
  tb(`Each raid dungeon once a week. The floors are laid for the crowd, and the foes and the master grow with every party, each a little less than the one before. If the raid turns, every party falls back together. The haul is shared by heads.`, FAINT, 'graidHeart', 6);
  const past = GD.log.filter(r => r.site === D.site).slice(-4).reverse();
  if (past.length){ tb('LAST RAIDS HERE', GOLD, 'guildRaid', 2); for (const r of past) tb(`${r.won ? 'Won' : r.shut ? 'Ended at the heart\'s door' : 'Failed at the heart'}, with ${r.with.map(p => p.name).join(' and ')}.`, r.won ? GREEN : DIM, 'guildRaid'); }
  h.pagedBlocks(g, 'graid', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
