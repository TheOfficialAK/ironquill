// WANTED (the owner, 14 Dec: "tell me what class we need for the squads so i don't end up hiring 20 bards by accident.
// squads can request based on what balances and makes a squad effective"). sim/wanted.js.
//   lineups(): the balanced-party reading on fixed line-ups (a healer, the front, damage both ways, a Cleric asked for
//     at any size when only a paladin heals, more than one Bard is too many).
//   guild(): a played guild's wanted list reads in words, every recruit says which seat it fills or that no squad needs
//     it, a Bard is never wanted while every squad already has one and no seat is open, and a rival hires what it lacks.
//   wiring(): the tavern asks first before a calling nobody asked for (never a block); the Muster board and a squad's card
//     show the Steward's line; rivals hire by rivalHireCls.
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
import { player } from './sim.mjs';
import { readFileSync } from 'node:fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const at = 'src/sim/wanted.js', RULE = 'Wanted list (14 Dec).';

export async function lineups(){
  const out = [], W = await imp(at), bad = t => out.push(F('error', 'logic', t, at, RULE));
  const roles = (c, n) => W.roleNeeds(c, n).need.map(a => a.role + (a.hard ? '!' : '')).join(' ');
  const CASES = [
    [['knight', 'cleric', 'rogue', 'ranger'], 4, ''],
    [['bard', 'bard', 'mage', 'knight'], 4, 'heal! close!'],
    [['paladin', 'rogue', 'ranger'], 4, 'cleric'],      /* (26 Dec, the user: "for squads, paladins don't count as a true healer") */
    [['paladin', 'rogue', 'ranger', 'mage'], 5, 'cleric'],
    [['berserker', 'cleric', 'mage'], 4, 'tank close!'],
    [['mage', 'warlock', 'ranger', 'bard'], 5, 'heal! front! close!'],
    [['knight', 'cleric', 'rogue', 'ranger', 'mage'], 6, 'flex']];
  for (const [c, n, want] of CASES){ const got = roles(c, n); if (got !== want) bad(`${c.join('/')} (${n} strong) reads "${got}", not "${want}".`); }
  if (!W.roleNeeds(['bard', 'bard', 'knight', 'cleric'], 4).surplus.includes('bard')) bad('Two Bards in a squad of four are not called too many.');
  for (const [r, R] of Object.entries(W.ROLES)) if (!R.fits.length || !R.word) bad(`The ask "${r}" has no callings or no words.`);
  return out; }

export async function guild(){
  const out = [], W = await imp(at), SQ = await imp('src/sim/squads.js'), bad = t => out.push(F('error', 'logic', t, at, RULE));
  const {g, advance, M} = await player(4108); for (let h = 0; h < 60*24; h++) advance(M.Re.HOUR);
  const L = SQ.fixSquads(g).list; if (!L.length) return [setupFail('logic', 'the wanted case found no squad after sixty days.', at)];
  const S = W.stewardWanted(g); if (!/^(Need: |No squad lacks)/.test(S.line) || /undefined|NaN/.test(S.line)) bad(`The Steward's line reads "${S.line}".`);
  for (const w of S.wants) if (!W.ROLES[w.role]) bad(`An ask for "${w.role}", which is no seat.`);
  const recs = (g.recruits && g.recruits.length ? g.recruits : []).concat(['knight', 'cleric', 'bard', 'mage', 'rogue'].map(cls => ({name: 'Test ' + cls, cls, lv: 5})));
  for (const p of recs){ const t = W.recruitTag(g, p, S); if (!t.text || /undefined|NaN/.test(t.text)) bad(`A ${p.cls} recruit's tag reads "${t.text}".`);
    if (t.ok !== !!W.recruitFit(g, p, S)) bad(`A ${p.cls} recruit's tag and fit disagree.`); }
  // every squad full and with its own Bard: nobody asks for a Bard
  for (const q of L){ q.seats = q.members.length; if (!q.members.some(n => g.heroes[n].cls === 'bard')) g.heroes[q.members[q.members.length - 1]].cls = 'bard'; }
  g.realm.rank = 'F'; const S2 = W.stewardWanted(g), f = W.recruitFit(g, {cls: 'bard', lv: 5}, S2);
  if (f && f.q) bad(`With every seat full and a Bard in each squad, ${f.q.name} still asks for a Bard.`);
  for (const q of L){ const l = W.squadWantLine(g, q); if (/undefined|NaN/.test(l)) bad(`${q.name}'s card reads "${l}".`); }
  // a rival with no healer hires one
  const RG = await imp('src/sim/rng.js'), rq = {rank: 'D', heroes: ['knight', 'knight', 'rogue', 'ranger', 'mage', 'berserker', 'warlock', 'knight'].map(cls => ({cls, lv: 10}))};
  const got = new Set(); for (let k = 0; k < 6; k++) got.add(W.rivalHireCls(rq, RG.rng(408 + k)));
  if ([...got].some(c => !['cleric', 'paladin'].includes(c))) bad(`A rival with no healer hires ${[...got].join(', ')}, not a healer.`);
  return out; }

export async function wiring(){
  const out = [], bad = (t, f) => out.push(F('error', 'logic', t, f, RULE));
  const hud = read('src/view/hud.js'), ms = read('src/view/mustersheet.js'), rv = read('src/sim/rivals.js');
  if (!/askFirst\(this, \{title: `Hire a \$\{className\(p\.cls\)\} no squad needs\?`/.test(hud)) bad('The tavern no longer asks before a calling nobody needs.', 'src/view/hud.js');
  if (!/if \(recruitFit\(G, p, W\)\) return go\(\);/.test(hud)) bad('A recruit a squad asked for no longer hires at once.', 'src/view/hud.js');
  if ((hud.match(/recruitTag\(G, p, W\)/g) || []).length < 2) bad('The tavern lists no longer tag each recruit.', 'src/view/hud.js');
  if (!/stewardWanted\(G\)\.line/.test(ms) || !/squadWantLine\(G, q\)/.test(ms)) bad('The Muster board or a squad\'s card lost the Steward\'s wanted line.', 'src/view/mustersheet.js');
  if (!/cls: rivalHireCls\(q, r\)/.test(rv)) bad('Rivals no longer hire what their squads lack.', 'src/sim/rivals.js');
  return out; }
