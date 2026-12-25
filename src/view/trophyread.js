/* The trophy hall read (iq-m5-311, the user, 17 Nov: "trophy heads, yes you propose well"). Pure, read only: nothing here
   writes to the save or reaches the sim. What a trophy came from (who felled it, where and when) is read from what the
   save already keeps (the trophy's own record, the great beasts' tally of kills with the names of those who fought, the
   Hall of Fame's first clears, the squads' last runs, the names in the trophy's own words); where the save never wrote
   it down, the card says so plainly rather than guessing. Also: which trophies glow (a Rift's shard, a mythic grade's
   master), the best few the great hall shows, and the heads a rival guild hangs in its own hall (from the dungeons the
   realm says it cleared first: view/rivalhall.js dressRival). */
import { siteById, GRADES, roman } from '../sim/realm.js';
import { dateWord } from '../sim/calendar.js';
import { trophiesSeen } from '../sim/tourneyseen.js';      // (nothing before its bout has played, 15 Dec)
import { isGreat, trophyTier } from '../sim/vault.js';
import { bossSpec } from '../sim/monsters.js';
import { EPICS } from '../sim/epic.js';
import { mid } from '../sim/squadnames.js';

/* a trophy's own glow, drawn on the one budget of added light (view/fxbudget.js takeGlow): a Rift's shard in its violet,
   the heart of a Rift of the hardest kind deeper and stronger, a master of the mythic grades (IX and X, and the epics'
   masters past them) in a pale gold */
export const TROPHY_GLOW = {shard: {col: '196,150,255', r: 14, a: .26, beat: 1.4}, hard: {col: '168,104,255', r: 20, a: .34, beat: 1.1}, mythic: {col: '255,226,150', r: 16, a: .24, beat: .8}};
export function glowOf(t){ if (!t) return null; const look = String(t.look || '');
  if (look === 'rift:hard' || t.rift === 'hard') return TROPHY_GLOW.hard;
  if (/^rift:/.test(look)) return TROPHY_GLOW.shard;
  if ((t.grade || 0) >= 9) return TROPHY_GLOW.mythic;
  return null; }
/* how famous a trophy is (the great hall's few, the trophy hall's centre): the grade first, a great beast's or a giant's
   head above any master, the deathmark grades and a named monster a little more */
export const trophyFame = t => (t.grade || 1)*10 + (isGreat(t) ? 30 : 0) + (t.named ? 4 : 0) + (GRADES[t.grade] && GRADES[t.grade].deathmark ? 2 : 0) + ((t.grade || 0) >= 9 ? 6 : 0);
/* the great hall's best few by its condition: none in a ruin, one once it is patched up, up to three in a proud hall */
export const HALL_BEST = [0, 0, 1, 2, 3, 3];
export const hallBestN = c => HALL_BEST[Math.max(0, Math.min(5, c | 0))];

const listOf = names => { const a = (names || []).filter(Boolean); return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
const the = s => String(s || '').replace(/^The /, 'the ');
/* the fight a trophy came from: {kind, who, where, when, missing[]} in plain words (never guessed: what the save never
   kept is named in `missing`, and the card says it was not written down) */
export function trophyStory(g, t){
  const out = {kind: '', who: null, where: null, when: null, missing: []}, site = String(t.site || ''), R = (g && g.realm) || {};
  out.when = t.day ? `On ${dateWord(t.day)}.` : null; if (!t.day) out.missing.push('when');
  const B = R.beasts || {}, slain = B.slain || [], fame = (g && g.fame) || {}, runs = ((R.runs || {}).list) || [];
  let m;
  if ((m = site.match(/^beast:/))){ const kill = slain.filter(k => k.by === 'you' && k.kind === t.beast && (k.day === t.day || Math.abs((k.day || 0) - (t.day || 0)) <= 1)).pop();
    out.kind = `A great beast's head, the ${(trophyTier(t) || 'lesser')} kind.`;
    const near = (kill && kill.near) || ((String(t.name).match(/brought down near (.+)$/) || [])[1]); out.where = near ? `Brought down near ${near}.` : null;
    if (kill && kill.names && kill.names.length) out.who = `Felled by ${listOf(kill.names)}${kill.with ? `, beside ${kill.with}` : ''}.`; }
  else if ((m = site.match(/^giant:([^:]+):/))){ const s = siteById(m[1]), kill = slain.filter(k => k.by === 'you' && k.kind === 'giant' && k.day === t.day).pop();
    out.kind = 'A giant\'s head, from beyond a lair.'; out.where = s ? `Beyond the lair of ${the(s.name)}, Grade ${roman(s.grade)}.` : (kill && kill.near ? `Beyond the lair of ${the(kill.near)}.` : null);
    if (kill && kill.names && kill.names.length) out.who = `Felled by ${listOf(kill.names)}.`; }
  else if ((m = site.match(/^epic:(.+)$/))){ const E = EPICS[m[1]]; out.kind = 'The master of an epic journey.'; out.where = E ? `At the end of ${the(E.name)}.` : null; }
  else if (/^hunt:/.test(site)){ out.kind = 'A great beast of the Long Hunt.'; out.where = 'Taken on the Long Hunt.'; }
  else if (/^laurel:/.test(site)){ out.kind = 'A champion\'s prize.'; out.where = 'Won in the King\'s Lists.'; const w = String(t.name).match(/won by (.+)$/); if (w) out.who = `Won by ${w[1]}.`; }
  else if (/^games:/.test(site)){ const tq = /Tourney/.test(String(t.name)); out.kind = tq ? 'A laurel of the Guild Tourney.' : 'A laurel of the guild\'s own Games, before they joined the Tourney.'; const w = String(t.name).match(/won by (.+?) in (.+)$/); if (w){ out.who = `Won by ${w[1]}.`; out.where = tq ? `At the Guild Tourney in ${w[2]}.` : `At the Games in ${w[2]}.`; } }      /* (the Tourney's archery and melee, the menu merges of 15 Dec) */
  else if (/^legend:/.test(site)){ out.kind = 'The beast of a local legend.'; const w = String(t.name).match(/from a legend of (.+)$/); if (w) out.where = `Hunted down from a legend of ${w[1]}.`; }
  else if (/^named:/.test(site)){ out.kind = 'A named monster, put down for good.'; }
  else if (t.from){ const q = ((R.rivals || {}).list || []).find(z => z.id === t.from); out.kind = 'Taken in a raid on another guild\'s hall.'; out.where = `From ${q ? q.name + '\'s' : 'a rival\'s'} hall.`; out.who = 'Carried home by the warband.'; }
  else if (site){ const s = siteById(site); out.kind = /^rift:/.test(String(t.look || '')) ? (t.rift === 'hard' ? 'The heart of a Hollow Rift of the hardest kind.' : 'A shard of a Hollow Rift.') : isGreat(t) ? 'A great head.' : 'A master\'s head, from its first clear.';
    if (s) out.where = `At ${the(s.name)}, Grade ${roman(s.grade)}.`; else { const w = String(t.name).match(/(?:master|shard|heart-shard) of (.+?)(?:, a Rift.*)?$/); if (w) out.where = `At ${the(w[1])}, a place now gone.`; }
    const F = (fame.firsts || {})[t.grade]; if (F && F.site === site) out.who = F.by ? `Felled by the squad ${F.by}.` : 'Felled by the Company.';
    else { const run = runs.filter(r => r.site === site && r.won && Math.abs((r.day || 0) - (t.day || 0)) <= 1).pop(); if (run && run.who && run.who.length) out.who = `Felled by ${listOf(run.who.map(w => w.n))}${run.squadName ? `, of ${mid(run.squadName)}` : ''}.`; } }
  if (!out.who) out.missing.push('who'); if (!out.where) out.missing.push('where');
  return out; }
/* the card's lines, in the order shown (whatever was not written down said so once, plainly) */
export function storyLines(g, t){ const S = trophyStory(g, t), L = [];
  if (S.kind) L.push({text: S.kind, dim: true}); if (S.who) L.push({text: S.who}); if (S.where) L.push({text: S.where}); if (S.when) L.push({text: S.when});
  const gone = S.missing.map(k => ({who: 'who felled it', where: 'where it fell', when: 'when'})[k]); if (gone.length) L.push({text: `The guild's books never wrote down ${listOf(gone)}.`, faint: true});
  if (t.taken) L.push({text: `Taken by ${t.by || 'raiders'}: a raid on their hall in time could win it back.`, warn: true});
  return L; }
/* a trophy's key for a tap (its site and its day: one trophy each) and the record behind a key */
export const trophyKey = t => `${t.site || t.name}@${t.day || 0}`;
export function trophyByKey(g, key){ const all = trophiesSeen(g);      /* (a cup or laurel shown once its bout has played, 15 Dec) */ let t = all.find(x => trophyKey(x) === key); if (t) return t;
  const R = (g && g.realm && g.realm.raids) || {}; for (const s of R.stolen || []) if (s.trophy && trophyKey(s.trophy) === key) return Object.assign({}, s.trophy, {taken: true, by: s.name}); return null; }
/* the heads a rival guild hangs in its own hall: the masters of the dungeons the realm says it cleared first (the realm's
   first clears, sim/rivals.js R.firstClear), the deepest first, up to n; looks from the master's own family (bossSpec) */
export function rivalTrophies(g, hostId, n){ const R = (g && g.realm) || {}, q = ((R.rivals || {}).list || []).find(z => z.id === hostId); if (!q) return [];
  const FC = R.firstClear || {}, out = [];
  for (const [id, by] of Object.entries(FC)){ if (by !== q.name) continue; const s = siteById(id); if (!s) continue; const b = bossSpec(s); out.push({site: id, grade: s.grade, name: b ? `The head of ${b.name}` : `The master of ${s.name}`, look: b ? 'fam:' + b.fam : GRADES[s.grade].final}); }
  return out.sort((a, b) => b.grade - a.grade || (a.site < b.site ? -1 : 1)).slice(0, n || 3); }
/* the tip on the card (view/tips.js reads it) */
export const TROPHY_TIPS = {
  trophyCard: {title: 'A trophy\'s story', what: 'Who felled it, where and when, as the guild\'s books kept it.', forWhat: 'Heads on boards along the trophy hall\'s back walls, plaques between, finds in cases, more on stands. The finest nearest its door; the overflow to the great hall and the gate.',
    how: 'Tap any trophy in the Guild Quarter, or a row of TROPHIES on the HALL card. NEXT TROPHY goes on to the next. A trophy that glows is a Rift\'s shard or a master of the mythic grades.'}};
