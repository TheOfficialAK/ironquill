/* WHO RIDES (iq-m5-403, the user: "for the unending and the ashfall war, we can team up with other guilds or my own squads
   right? please ensure the UI is intuitive and makes sense and doesnt limit us from the intended experience", and "there
   can be suggested for these, but always allow me to choose"). Who answers the realm's call to Highmoor: the Company, then
   every squad of the guild's and every other guild, PICK or DROP on each that could come (a word on the Steward's picks),
   the plain reason on each that cannot; STEWARD'S PICKS and CLEAR; the houses' knights, the militias and the King's
   bowmen who come whatever is picked. Each pick is kept at once (sim/ashfall.js setAshMuster) and can change until the war
   begins; after that the sheet shows who rode. Opened from THE ASHFALL WAR's card (WHO RIDES) and the quest book's THE
   END GAME. Row 'warmuster' in view/sheets.js. Paged, never scrolled; every line in full. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { stickTitles } from './mustersheet.js';
import { newSquadWhy } from '../sim/squads.js';      // (why the guild has no squad yet)
import { fixAsh, ashChoices, setAshMuster, warInputs, AF } from '../sim/ashfall.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function warMusterSheet(h, g, x, y, w, ht){
  const G = h.guild, A = fixAsh(G), B = [], tb = (s, col, tip, after) => B.push(h.tb(g, s, x + 10, w - 20, col, after == null ? 4 : after, tip));
  const head = (t, tip) => B.push({h: 16, title: true, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  panel(g, x, y, w, ht, 'WHO RIDES');
  if (A.war){ head('ON THE FIELD', 'warMuster'); tb('The war has begun. These rode to Highmoor:', DIM, 'warMuster');
    for (const p of (A.war.inputs || {}).groups || []) if (p.kind === 'party') tb(`${p.name}${p.ours ? '' : ', a guild'}: level ${p.level}, ${p.heroes.length} hero${p.heroes.length === 1 ? '' : 'es'}.`, p.ours ? CREAM : DIM, 'warMuster', 2);
    h.pagedBlocks(g, 'warmuster', stickTitles(B), x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const C = ashChoices(G), pick = C.pick, set = keys => { const e = setAshMuster(G, keys); if (e) h.note = {text: e, t: 0}; else h.onGuild && h.onGuild(); };
  tb('The Company always rides to Highmoor. Choose which squads and guilds ride beside it, until the war begins.', DIM, 'warMuster', 6);      /* (two lines; the rest is in the tip: the owner, 14 Dec) */
  B.push({h: 26, draw: by => { let cx = x + 10; cx += chip(h, g, cx, by + 4, 'STEWARD\'S PICKS', () => set(null), C.mine ? GOLD : FAINT) + 8; chip(h, g, cx, by + 4, 'CLEAR', () => set([]), pick.length ? GOLD : FAINT); h.tipHit(x + 8, by, w - 16, 22, 'warMuster'); }});
  tb(C.mine ? 'Your own line-up. STEWARD\'S PICKS brings back the suggestion.' : 'The Steward\'s suggestion. Pick any others instead, or fewer.', FAINT, 'warMuster', 6);
  const nG = pick.filter(k => k.startsWith('g')).length;
  const row = c => { const on = pick.includes(c.key), sug = c.sugWhy && !C.mine ? ` Suggested: ${c.sugWhy}.` : '', L = wrap(`${c.name}: ${c.why || c.line}${c.why ? '' : sug}`, w - (c.why ? 30 : 96));
    B.push({h: L.length*10 + 8, draw: by => { L.forEach((l, k) => T(g, l, x + 14, by + 3 + k*10, c.why ? FAINT : on ? GREEN : CREAM)); h.tipHit(x + 8, by, w - 100, L.length*10 + 4, 'warMuster');
      if (!c.why) chip(h, g, x + w - 70, by + 1, on ? 'DROP' : 'PICK', () => { if (on) return set(pick.filter(k => k !== c.key)); if (c.k === 'guild' && nG >= C.guilds){ h.note = {text: `${C.guilds} guilds at most answer the call: DROP one first.`, t: 0}; return; } set(pick.concat([c.key])); }, on ? DIM : GOLD); }}); };
  head('THE COMPANY', 'warMuster'); tb('The Company rides at the head of the guild, always.', GOLD, 'warMuster');
  const S = C.choices.filter(c => c.own), Gs = C.choices.filter(c => !c.own);
  head('YOUR SQUADS', 'warMuster'); if (!S.length) B.push(h.tbGo(g, `The guild has no squads yet. ${newSquadWhy(G) || 'One forms within the hour.'}`, x + 10, w - 20, FAINT, 4, 'THE MUSTER BOARD', () => h.open({k: 'muster', prev: h.modal}), 'muster', 'muster'));      /* (no dead end: the owner, 14 Dec) */ S.forEach(row);
  head(`OTHER GUILDS (${nG} OF ${C.guilds})`, 'warMuster'); if (!Gs.length) tb('No other guild stands now.', FAINT); Gs.forEach(row);
  const I = warInputs(G), more = I.groups.filter(p => p.kind !== 'party'), cnt = k => more.filter(p => p.kind === k).length;
  head('THEY COME WHATEVER YOU PICK', 'warMuster');
  tb(`The houses' knights by their regard for the guild (${cnt('knights')} compan${cnt('knights') === 1 ? 'y' : 'ies'}), the militias of the towns that count you friends (${cnt('militia')}), and the King's bowmen (${cnt('bowmen') || AF.bowmen}).`, DIM, 'ashParts');
  h.pagedBlocks(g, 'warmuster', stickTitles(B), x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
