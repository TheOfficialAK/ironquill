/* THE WAITING ROOM's CALLS (iq-m5-337a, the user's P1, A): every call on the guild in one list, in the shared menu pattern
   (the menus' design of 25 Nov, M3 A): the head says the Steward's choice and why; then the groups NEEDS YOU NOW, USEFUL
   NOW, THE REST and CANNOT YET (each with why); a row is a name, one key fact on the right and a second line only when it
   matters now; a tap opens the call's card with its buttons (view/togethersheet.js callCard).
   The kinds: a guild's call (a town to hold against the Cult, a caravan to escort; an ally's or a Neutral guild's), the
   waiting room's hunts, giants and joint runs (the guild's own and other guilds'), the Hollow Rifts open, and a guild raid
   (its wing for the Company, or a raid dungeon to plan one on). The raid help an ally gives the hall when raiders come is
   said on the raid itself (sim/together.js allyDefence), and listed here while a raid is scouted.
   The pure part, which the sheet draws and the policing reads: nothing here changes the guild. */
import { callBack } from '../sim/takeback.js';
import { fixTogether, callWords, CALL_WORD, isAlly } from '../sim/together.js';
import { callAnswerers } from '../sim/callsquads.js';
import { roomView, roomStewardWould, squadOptions } from '../sim/waitroom.js';
import { stewardWould, callsMode, stewardSaid } from '../sim/callboard.js';
import { openRifts, riftsOpen, riftsMode, condWords, RIFT } from '../sim/rifts.js';
import { graidOpen, fixGraid, raidDungeons, graidWhy, GRAID_API, GR } from '../sim/guildraid.js';
import { SITES, blocked, rankIndex, HOUR, DAY } from '../sim/realm.js';
import { placeName } from '../sim/company.js';
import { standWord } from '../sim/rivals.js';
import { raidNames } from '../sim/vault.js';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const hrs = (G, at) => Math.max(1, Math.round(((at || 0) - (G.clock || 0))/HOUR));
const low = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const stop = s => s ? s.replace(/\.?$/, '.') : s;
const rivalOf = (G, id) => (((G.realm || {}).rivals || {}).list || []).find(z => z.id === id) || null;
export const CALL_GROUPS = [['now', 'NEEDS YOU NOW', 'callsNow'], ['useful', 'USEFUL NOW', 'callsUseful'], ['rest', 'THE REST', 'callsRest'], ['cannot', 'CANNOT YET', 'callsCannot']];
const countdown = h => h == null ? 'WHEN THE COMPANY IS THERE' : h <= 0 ? 'SETTING OUT' : h >= 48 ? `IN ${Math.round(h/24)} DAYS` : `IN ${h} H`;
const sayWord = S => S ? `The Steward ${S.yes ? 'would go' : 'would not'}: ${S.why}.` : '';

/* every call as a row: {key, kind, group, name, right, sub, why, col ('ok' | 'warn' | 'none'), bar, tip, steward, ref} */
export function callItems(G){
  const out = [], R = G.realm || {}, T = fixTogether(G);
  if (!T) return out;
  const goWord = (G, C) => { const Z = callAnswerers(G, C), n = Z.filter(z => z.can && z.who === 'squad').length; return n ? `${n} squad${n === 1 ? '' : 's'} can go, or the Company (${C.hours} h)` : `no squad can go; the Company is about ${C.hours} h away`; };      /* (the owner, 16 Dec: any squad may answer, sim/callsquads.js) */
  // a guild's call: it waits for your answer
  for (const C of T.calls.filter(c => !c.answer)){ const W = callWords(G, C), q = rivalOf(G, C.id), S = stewardWould(G, C);
    const where = C.k === 'hold' ? placeName(C.place) : placeName(C.to);
    if (C.ask){ out.push({key: 'call:' + C.n, kind: 'call', group: 'now', name: `${C.name} ask: ${CALL_WORD[C.k] || 'a favour'}`, right: `ANSWER IN ${hrs(G, C.until)} H`,
      sub: 'An ally · an ask between friends', why: sayWord(S), col: 'warn', bar: q && q.banner ? q.banner.cols[0] : null, tip: 'allyAsks', steward: S, ref: {C, W}}); continue; }      /* an ally's ask by the pact's warmth (iq-m5-344) */
    out.push({key: 'call:' + C.n, kind: 'call', group: 'now', name: C.k === 'hold' ? `Hold ${where} with ${C.name}` : C.k === 'firebreak' ? `Hold Greyhedge's firebreak with ${C.name}` : C.sledge ? `Guard a sledge train to ${where} with ${C.name}` : `Escort a caravan to ${where} with ${C.name}`, right: `ANSWER IN ${hrs(G, C.until)} H`,
      sub: `${C.open ? `${q ? standWord(q.stand || 0) : 'A guild'}, no ally` : 'An ally'} · ${goWord(G, C)}`, why: sayWord(S), col: 'warn', bar: q && q.banner ? q.banner.cols[0] : null, tip: C.open ? 'openCall' : 'allyCall', steward: S, ref: {C, W}}); }
  // a call you said yes to: on, and taken back from its card while nobody is there yet (439)
  for (const [k, S] of [['hold', T.cult], ['caravan', T.caravan], ['firebreak', T.fire]]){ const U = callBack(G, k); if (!U) continue; const at = k === 'hold' ? placeName(S.place) : k === 'caravan' ? placeName(S.to) : 'Greyhedge', q = rivalOf(G, S.id), by = S.squad != null ? ((G.squads || {}).list || []).find(z => z.id === S.squad) : null;
    out.push({key: 'given:' + k, kind: 'given', group: 'rest', name: `${k === 'hold' ? `Hold ${at}` : k === 'caravan' ? `Escort a caravan to ${at}` : 'Hold the firebreak'} with ${S.name || (S.call && S.call.name) || (q && q.name) || 'an ally'}`, right: 'YOU SAID YES', sub: `${by ? by.name : 'The Company'} answered it`, why: '', col: 'ok', bar: q && q.banner ? q.banner.cols[0] : null, tip: 'allyCall', ref: {k}}); }
  // a raid scouted: allies who can be there in time ride in to hold the hall (said here, nothing to answer)
  { const P = (R.raids || {}).plan; if (P && (P.allies || []).length) out.push({key: 'raidhelp', kind: 'raidhelp', group: 'rest', name: `Allies ride to hold the hall against ${raidNames(P)}`, right: 'COMING',
    sub: P.allies.map(A => A.name).join(', '), why: '', col: 'ok', tip: 'allyDefend', ref: {P}}); }
  // the waiting room's listings
  let V = []; try { V = roomView(G); } catch (e) { V = []; }
  const raw = new Map(T.room.map(L => [L.n, L]));
  for (const L of V){ const key = 'room:' + L.n, kind = L.k === 'joint' ? 'joint' : L.k === 'giant' ? 'giant' : 'hunt', title = L.title, gr = `Grade ${ROMAN[L.grade] || L.grade}`;
    const cnt = countdown(L.hours), base = {key, kind, name: title, tip: kind === 'joint' ? 'jointRun' : 'roomHunt', bar: L.col || null, ref: {L}};
    if (L.ours){ const hostJ = L.k === 'joint', add = L.k === 'beast' && (() => { try { return squadOptions(G, L.n).some(o => o.ok); } catch (e) { return false; } })();      /* (a squad can still be added: useful now, not in hand, the owner, 14 Dec) */
      if (add){ out.push(Object.assign(base, {group: 'useful', right: 'ADD SQUAD', sub: `The «G»'s own · ${gr} · at ${L.place}`, why: 'A squad can still ride to it: its card lists each one with ADD.', col: 'ok'})); continue; }
      out.push(Object.assign(base, {group: hostJ && L.setOut ? 'now' : 'rest', right: hostJ && L.setOut ? 'ALL READY' : L.k === 'beast' || L.k === 'giant' ? 'IN HAND' : cnt,
        sub: hostJ ? `Hosted by the «G» · ${gr}${(L.parties || []).length > 1 ? ` · with ${L.parties.slice(1).map(p => p.who).join(', ')}` : ''}` : `The «G»'s own · ${gr} · at ${L.place}`,
        why: hostJ && L.setOut ? 'Every party is ready: SET OUT sends them now.' : '', col: hostJ && L.setOut ? 'warn' : 'ok'})); continue; }
    const host = L.ally ? 'an ally' : L.stand ? low(L.stand) : 'a guild', S = raw.has(L.n) ? roomStewardWould(G, raw.get(L.n)) : null;
    const sub = `Hosted by ${L.hostName} (${host}) · ${gr}${L.k === 'joint' ? '' : ` · at ${L.place}`}`;
    if (L.company){ out.push(Object.assign(base, {group: 'rest', right: cnt, sub, why: 'The Company is in it.', col: 'ok', steward: null})); continue; }
    if (!L.companyWhy) out.push(Object.assign(base, {group: 'useful', right: cnt, sub, why: sayWord(S), col: 'ok', steward: S}));
    else if ((L.squads || []).length || (L.sendable || []).length) out.push(Object.assign(base, {group: 'rest', right: cnt, sub, why: `${stop(L.companyWhy)} ${(L.squads || []).length ? `${L.squads[0].name} could ride` : `${L.sendable[0]} could go`}.`, col: 'ok', steward: S}));      /* (squads or heroes can still go: not drawn as nothing to do, the owner, 14 Dec) */
    else out.push(Object.assign(base, {group: 'cannot', right: cnt, sub, why: stop(L.companyWhy), col: 'none', steward: S})); }
  // the Hollow Rifts
  if (riftsOpen(G)) for (const s of openRifts(G, SITES)){ const why = riftsMode(G) === 'never' ? 'The Charter\'s RIFTS says NEVER.' : blocked(G, s) ? stop(blocked(G, s)) : null;
    const left = Math.max(0, (s.until || 0) - (Math.floor((G.clock || 0)/1800) + 1)), right = left <= 0 ? 'CLOSES TODAY' : `CLOSES IN ${left} D`;
    const on = !!(R.next && R.next.place === s.id);
    out.push({key: 'rift:' + s.id, kind: 'rift', group: why ? 'cannot' : on ? 'rest' : 'useful', name: s.name, right, sub: `A Hollow Rift · Grade ${ROMAN[s.grade] || s.grade} · ${condWords(s)}`,
      why: why || (on ? 'The Company is bound for it.' : riftsMode(G) === 'steward' ? 'The Steward takes it when it suits, by the Charter\'s RIFTS.' : 'The Charter\'s RIFTS says ASK ME: GO HERE NEXT sends the Company.'), col: why ? 'none' : 'ok', tip: 'rift', ref: {s}}); }
  else out.push({key: 'rift:none', kind: 'rift', group: 'cannot', name: 'Hollow Rifts', right: `RANK ${RIFT.rank}`, sub: '', why: `They open at rank ${RIFT.rank}.`, col: 'none', tip: 'rift', ref: {}});
  // a guild raid: the plan set (the Company's wing), else a raid dungeon to plan one on
  if (graidOpen(G)){ const GG = fixGraid(G);
    if (GG.plan){ const P = GG.plan; out.push({key: 'graid:plan', kind: 'graid', group: 'rest', name: P.name, right: 'SET', sub: `The Company's wing: ${P.wings[0]} · ${P.parties.map((p, i) => `${p.name} ${P.wings[i + 1]}`).join(' · ')}`, why: '', col: 'ok', tip: 'guildRaid', ref: {site: P.site}}); }
    else { let shown = 0, cannot = 0;
      for (const D of raidDungeons(GRAID_API)){ const why = graidWhy(G, GRAID_API, D.site);
        if (!why){ out.push({key: 'graid:' + D.site, kind: 'graid', group: shown ? 'rest' : 'useful', name: D.name, right: `GRADE ${ROMAN[D.grade] || D.grade}`, sub: 'A guild raid: three wings, the Company in one, two other parties in the others', why: '', col: 'ok', tip: 'guildRaid', ref: {site: D.site}}); shown++; }
        else if (cannot < 2){ out.push({key: 'graid:' + D.site, kind: 'graid', group: 'cannot', name: D.name, right: `GRADE ${ROMAN[D.grade] || D.grade}`, sub: '', why: stop(why), col: 'none', tip: 'guildRaid', ref: {site: D.site}}); cannot++; } } } }
  else out.push({key: 'graid:none', kind: 'graid', group: 'cannot', name: 'Guild raids', right: `RANK ${GR.rank}`, sub: '', why: `They open at rank ${GR.rank}, on the Deep Wards under the grand dungeons.`, col: 'none', tip: 'guildRaid', ref: {}});
  if (rankIndex(R.rank || 'F') < rankIndex('C')) out.push({key: 'joint:none', kind: 'joint', group: 'cannot', name: 'Joint runs and guilds\' calls', right: 'RANK C', sub: '', why: 'Joint runs and other guilds\' calls on the «G» open at rank C.', col: 'none', tip: 'jointRun', ref: {}});
  return out; }

/* the groups in the design's order: [[key, title, tip, rows]] (an empty group left out) */
export function callGroups(G){ const I = callItems(G); return CALL_GROUPS.map(([k, t, tip]) => [k, t, tip, I.filter(r => r.group === k)]).filter(x => x[3].length); }

/* the head: the Steward's choice and why. Under THE STEWARD'S CALL what he last answered; else what he would choose */
export function callHead(G){
  const I = callItems(G), mode = callsMode(G), said = stewardSaid(G)[0], open = I.filter(r => r.steward);
  const pick = open.find(r => r.group === 'now' && r.steward.yes) || open.find(r => r.steward.yes) || null;
  const tail = mode === 'steward' ? 'The Charter\'s CALLS is THE STEWARD\'S CALL: he answers within the hour.' : 'The Charter\'s CALLS is ASK ME: he waits for your word.';
  if (mode === 'steward' && said && (G.clock || 0) - (said.at || 0) < DAY){
    return {title: `THE STEWARD SAID ${said.yes ? 'YES' : 'NO'} TO ${said.name.toUpperCase()}`, body: `${cap(said.why)}. ${tail}`, tip: 'callsMode', pick}; }
  if (pick) return {title: `THE STEWARD'S CHOICE: ${pick.name.toUpperCase()}`, body: `${cap(pick.steward.why)}. ${tail}`, tip: 'callsMode', pick};
  const now = I.filter(r => r.group === 'now');
  if (now.length) return {title: 'A CALL WAITS FOR YOU', body: `The Steward would not go: ${now[0].steward ? now[0].steward.why : 'it is not for the Company now'}. ${tail}`, tip: 'callsMode', pick: null};
  return {title: 'NOTHING CALLS ON THE COMPANY NOW', body: `Guilds post their calls and runs here as they come; a hunt or a Rift may open any day. ${tail}`, tip: 'callsMode', pick: null}; }

/* how many the CALLS tab would show as waiting on you (the tab's word) */
export const callsWaiting = G => callItems(G).filter(r => r.group === 'now').length;
