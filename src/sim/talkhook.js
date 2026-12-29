/* Talk everywhere: one hook for every event (TK1, iq-m5-307; the talk design D1A, D3A, signed off 17 Nov). Every kind of
   event the game raises has a row here saying who reacts to it (the Company first, then whoever is near: the guild's
   other heroes, townsfolk, keepers, the household, another guild), how likely, and whether an answer follows; the lines
   are drawn from the banks by the event's kind, then its family, then the mood engine's lines for the place, then
   silence (silence is allowed, a wrong line is not). Read only: the hook reads what the sim has already written (the
   events' log, a pursuit finished, a coin spent) or what a view announces (a floor turning, a puzzle met), and picks on
   the talk's own random stream. Nothing here changes the sim.

   The lines are private (natural talk's rule): docs, reports and commits give counts and kinds only. The banks register
   themselves (registerLines) from their own files, one a release (the road, the dungeon, towns, the Treasury and the
   hall, the guild's heroes, other guilds); tools/police/talkhook.mjs counts every kind against every voice.

   A bank entry: KIND or FAMILY => {say: {voice: [line]}, ex: {voice: [[opener, answer]]}, heroes: [line], folk: [line],
   keeper: [line], house: [line], guild: {temper: [line]}}; a line may lead with keys and a mood ('tense|...') as the talk
   bank's do, and {hero}, {place}, {dest}, {mate} are filled from what happened */
import { VOICES } from './voices.js';
import { isTrue, LIVED } from './talkgate.js';      /* what a line says of the guild holds as it is said (24 Dec) */
/* a line with a moment's tag ({rain}, {night}, {hurt}...) drawn only when it holds (the user, 17 Nov: better fitted): the
   callers pass what is true now as o.ctx (sim/everyday.js ctxOf); with none, only untagged lines */
const fitsNow = (s, C) => { const m = /^\{([a-z]+)\}/.exec(String(s)); return !m || !!(C && C.has(m[1])); }, ctxOf = (g, o) => (o && o.ctx) || null;
const untag = s => String(s).replace(/^\{[a-z]+\}/, '');

export const HOOK = {span: 1, chat: 2.6, reply: .45, fresh: 6};      // how many days an event stays worth talking of, its weight in a chat, an answer's chance, recent events looked at

/* the families: each event kind belongs to one (the road's by what it is, the rest by their table) */
const fam = (f, ids) => Object.fromEntries(ids.split(' ').map(id => [id, f]));
export const EVENT_FAM = Object.assign({},
  fam('road:danger', 'ambush wolves rockfall highwayman bear rivalblock banditcamp waylay poachers deserters'),
  fam('road:folk', 'pedlar lost escort pilgrims hurtknight wedding players courier hunter oldsoldier seer again jointcaravan jointsledge jointfirebreak rivals master rivalcamp'),
  fam('road:wonder', 'shrine chapel book wisps battlefield defiled hanged shadow waystone wreck herbs dog'),
  fam('road:weather', 'shelter mud ashsquall fog frost pass'),
  fam('road:crossing', 'bridge bridgemend newbridge ford toll ferryman shoe'),
  fam('water:danger', 'pirates squall seabeast overboard'),
  fam('water:calm', 'fogbank passenger fishing stowaway harbourtoll stranded'),
  fam('street:trouble', 'purse brawl swindle debt rats thief insult heckle watch rivals fence'),
  fam('street:light', 'child urchin footman admirer bout bucket horse bard ring eel apprentice dice veteran children sickbed snowball ashcough gulls channel sheep'),
  fam('town:feast', 'market tourney procession saintsday horsefair lanterns circus recruiting'),
  fam('town:trouble', 'fire fever preacher flood execution rats storm council'));

/* who reacts, by family: the speakers in order, how likely one says something about it when they next talk, whether an
   answer follows, how soon (days it stays fresh) */
const ROW = (who, p, reply, span) => ({who: who.split(' '), p, reply: !!reply, span: span || HOOK.span});
export const REACT = {
  'road:danger': ROW('company heroes folk keeper house', .8, 1, 2), 'road:folk': ROW('company folk keeper', .55, 1), 'road:wonder': ROW('company heroes', .5, 1),
  'road:weather': ROW('company', .45, 1), 'road:crossing': ROW('company folk keeper', .45, 1), 'water:danger': ROW('company heroes folk keeper', .8, 1, 2), 'water:calm': ROW('company', .45, 1),
  'street:trouble': ROW('company folk keeper', .6, 1), 'street:light': ROW('company folk', .45, 1), 'town:feast': ROW('company folk keeper house', .6, 1, 2), 'town:trouble': ROW('company folk keeper house', .7, 1, 2),
  'floor:aura': ROW('company', .7, 1), 'floor:cond': ROW('company', .7, 1), 'floor:happen': ROW('company', .7, 1), 'floor:twist': ROW('company', .7, 1), 'floor:mythic': ROW('company heroes folk', .9, 1, 3),
  'puzzle': ROW('company', .7, 1), 'mech': ROW('company', .8, 1), 'meet': ROW('company guild', .7, 1),
  'pursuit': ROW('company heroes folk keeper', .5, 1), 'signature': ROW('company folk keeper', .55, 1), 'feast': ROW('company heroes folk keeper house', .6, 1, 2),
  'treasury': ROW('company heroes folk keeper house guild', .55, 1, 3),
  'rift': ROW('company heroes folk keeper guild', .7, 1, 2), 'graid': ROW('company heroes house guild', .7, 1, 2), 'loyal': ROW('company heroes house', .6, 1, 2),
  'year': ROW('company heroes folk keeper house', .5, 1, 3), 'theme': ROW('company heroes house', .5, 1, 3), 'grade': ROW('company heroes guild', .8, 1, 3), 'adapt': ROW('company heroes', .6, 1, 2),      /* M6.4 to M6.6 (iq-m5-299 to 301): a Rift, a guild raid, loyalty, the turning year, a themed season, the mythic grades, foes that adapt */
  'squad': ROW('company heroes house', .7, 1, 2), 'order': ROW('company heroes', .6, 1), 'self': ROW('company heroes house', .6, 1, 3)};      /* TK6: a squad's own day, a captain's order, a scar, a path, a wish: those who were there tell it, the rest heard of it */

/* a kind's family: 'road:ambush' by the road's table, the rest by their prefix */
const PREFIX = {aura: 'floor:aura', mod: 'floor:cond', happen: 'floor:happen', twist: 'floor:twist', mythic: 'floor:mythic', puzzle: 'puzzle', mech: 'mech', meet: 'meet', pursuit: 'pursuit', sig: 'signature', feast: 'feast', tre: 'treasury', squad: 'squad', order: 'order', self: 'self', rift: 'rift', graid: 'graid', loyal: 'loyal', year: 'year', theme: 'theme', grade: 'grade', adapt: 'adapt'};
export function famOf(kind){ const [p, id] = String(kind).split(':'); if (p === 'road' || p === 'water' || p === 'street' || p === 'town') return EVENT_FAM[id] || null; return PREFIX[p] || null; }

/* the banks: lines by kind and by family, registered by their own files */
export const KIND_LINES = {}, FAM_LINES = {};
export function registerLines(byKind, byFam){ for (const [k, v] of Object.entries(byKind || {})) KIND_LINES[k] = merge(KIND_LINES[k], v); for (const [k, v] of Object.entries(byFam || {})) FAM_LINES[k] = merge(FAM_LINES[k], v); }
function merge(a, b){ if (!a) return b; const o = Object.assign({}, a); for (const [k, v] of Object.entries(b)){ if (Array.isArray(v)) o[k] = (o[k] || []).concat(v); else if (v && typeof v === 'object') o[k] = merge(o[k], v); else o[k] = v; } return o; }
export const VOICE_KEYS = Object.keys(VOICES);

/* the lines a speaker has for a kind: its own, then its family's (fitting); fallback is the caller's (the mood engine) */
export function linesFor(kind, group, voice){ const out = [], f = famOf(kind);
  for (const B of [KIND_LINES[kind], f && FAM_LINES[f]]){ if (!B) continue; const L = group === 'company' ? (B.say || {})[voice] : B[group];
    if (Array.isArray(L)) out.push(...L); else if (L && typeof L === 'object' && voice && L[voice]) out.push(...L[voice]); }
  return out; }
export function answersFor(kind, voice){ const out = [], f = famOf(kind); for (const B of [KIND_LINES[kind], f && FAM_LINES[f]]) if (B && B.ex && B.ex[voice]) out.push(...B.ex[voice]); return out; }

/* what has happened lately that the speaker could talk of, newest first: {kind, at (the place), day, hero} from what the
   sim has written (the events' log) and what the views announced */
/* kept per guild (a second guild in the same page or check never hears the first one's moments) */
const ANNS = new WeakMap(), NONE = [];
const annOf = (g, make) => { if (!g || typeof g !== 'object') return NONE; let L = ANNS.get(g); if (!L && make){ L = []; ANNS.set(g, L); } return L || NONE; };
export function announce(e, g){ const ANN = annOf(g || LAST, true); if (ANN === NONE) return; ANN.push(Object.assign({t: Date.now()}, e)); if (ANN.length > 40) ANN.splice(0, ANN.length - 40); }
let LAST = null;
/* the sim's moments the event log does not keep (TK4 to TK7): a pursuit, a signature, a feast, the Treasury's spending, a
   meeting inside; once a kind a day, kept in memory only (cosmetic, never in the save, never a random draw) */
export function hookNow(g, kind, o){ if (!g) return; LAST = g; const ANN = annOf(g, true), day = Math.floor((g.clock || 0)/1800) + 1; const who = o && o.who ? o.who.join('|') : ''; if (ANN.some(a => a.kind === kind && a.day === day && (a.who ? a.who.join('|') : '') === who)) return; announce(Object.assign({kind, day}, o || {}), g); }
export const annList = g => annOf(g || LAST).slice();
export function recent(g, where, o){ o = o || {}; const ANN = annOf(g), day = Math.floor((g.clock || 0)/1800) + 1, out = [], E = (g.ev && g.ev.log) || [];
  for (let i = E.length - 1; i >= 0 && out.length < HOOK.fresh; i--){ const e = E[i], kind = e.at + ':' + e.id, f = famOf(kind), R = f && REACT[f]; if (!R || day - e.day > R.span) continue;
    if ((e.at === 'street' || e.at === 'town') && where !== 'town' && where !== 'hall') continue; out.push({kind, day: e.day, text: e.text}); }
  for (let i = ANN.length - 1; i >= 0 && out.length < HOOK.fresh; i--){ const a = ANN[i]; if (a.day != null && day - a.day > ((REACT[famOf(a.kind)] || {}).span || HOOK.span)) continue; if (a.where && a.where !== where) continue; out.push(a); }
  return out; }

/* the hook's line for a hero of the Company about something that just happened (sim/chitchat.js heroChat calls it):
   {text, kind} or null; voice from the hero's (voices.js voiceFor), r the talk's own stream; group 'company' or 'heroes' */
/* who speaks of a moment: one that names who was there (a squad, a scar, a wish) is told in their own voice by those who
   were, and heard of by the rest at home ('heroes'); a Company hero not there says nothing of it as their own */
function whoGroup(e, o, group){ group = group || 'company'; if (!e.who) return group; return o && e.who.includes(o.me) ? 'company' : 'heroes'; }
export const LIGHT_MOODS = new Set(['merry', 'lively', 'triumphant', 'wry']);
const moodOf = s => { const m = /^([a-z]+)\|/.exec(s); return m ? m[1] : null; };
export function reactLine(g, voice, where, o, r, group){ r = r || Math.random; for (const e of recent(g, where, o)){ const f = famOf(e.kind), R = REACT[f], gp = whoGroup(e, o, group); if (!R || !gp || !R.who.includes(gp) || r() > R.p) continue;
    const C = ctxOf(g, o), L = linesFor(e.kind, gp, voice).filter(s => fitsNow(s, C) && !(o && o.grave && LIGHT_MOODS.has(moodOf(untag(s)))) && isTrue(g, {where})(untag(s), e.kind, e.who)); if (L.length) return {text: untag(L[Math.floor(r()*L.length)]), kind: e.kind, slots: e.slots || {}}; }
  return null; }
/* an opener and its answer about what just happened (sim/chitchat.js heroExchange): [opener, answer] in the opener's voice */
export function reactExchange(g, voice, where, o, r){ r = r || Math.random; for (const e of recent(g, where, o)){ const f = famOf(e.kind), R = REACT[f]; if (!R || !R.reply || (e.who && !(o && e.who.includes(o.me))) || r() > R.p) continue; const lived = LIVED.test(e.kind), CO = (g.company || {}).members || []; if (lived && !e.who && o && o.me && !CO.includes(o.me)) continue;
    const C = ctxOf(g, o), ok = isTrue(g, {where}), X = answersFor(e.kind, voice).filter(x => fitsNow(x[0], C) && x.every(s => ok(untag(s), e.kind, e.who))); if (X.length) return {pair: X[Math.floor(r()*X.length)].map(untag), kind: e.kind, by: lived ? e.who || CO : null}; }
  return null; }
/* a townsperson's, a keeper's or the household's word about what happened near them (folk, keeper, house) */
export function groupLine(g, group, where, o, r){ r = r || Math.random; for (const e of recent(g, where, o)){ const f = famOf(e.kind), R = REACT[f]; if (!R || !R.who.includes(group)) continue;
    const C = ctxOf(g, o), L = linesFor(e.kind, group).filter(s => fitsNow(s, C) && isTrue(g, {where})(untag(s), e.kind, e.who)); if (L.length && r() < R.p) return {text: untag(L[Math.floor(r()*L.length)]), kind: e.kind}; }
  return null; }

/* how well a kind is covered: for each Company voice its fitting lines (its own and its family's) and answers */
export function coverage(kind){ const by = {}; for (const v of VOICE_KEYS) by[v] = {lines: linesFor(kind, 'company', v).length, ex: answersFor(kind, v).length};
  const groups = {}; for (const gk of ['heroes', 'folk', 'keeper', 'house']) groups[gk] = linesFor(kind, gk).length; return {by, groups}; }
