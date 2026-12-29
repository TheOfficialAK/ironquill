/* WHILE YOU WERE GONE (the user, 28 Dec: "i like 1, 8, 4, 3"; 8 was "a one-minute reel of the best scenes since you last
   looked"). The first line of SINCE YOU LEFT offers it, and it never opens by itself. Up to GONE.clips of what happened
   while the game was away, in the order it happened, each a stretch of about a quarter of a minute round the end of its fight:
   the great beasts' and giants' fights, the Company's own contracts and the squads', a raid on a town, an ally's call, a
   lent hero's day, a rescue, the Guild Tourney. Each is staged from the note the sim kept, as WATCH in the realm feed
   stages it: who was there in their own gear, ending as it ended. Nothing is shown that did not happen.
   Here: which moments (goneList), each made ready a few milliseconds a frame while the one before it plays (GoneReel). One
   clip's scene is held beside the one playing, no more. Playing them is main.js's (watchGone, goneStep). View only. */
import { hashSeed } from '../sim/rng.js';
import { newScene, sceneStep, DT } from '../sim/run.js';
import { siteById, DAY } from '../sim/realm.js';
import { beyondList, beyondTitle, snapParty } from '../sim/beyond.js';
import { mid } from '../sim/squadnames.js';
import { bossFights } from '../sim/hunts.js';
import { bossTries } from './bossreplay.js';
import { beyondTries } from './beyondscene.js';
import { workReel, reelable } from './workreel.js';
import { boutReel } from './tourneyclips.js';

export const GONE = {clips: 4, secs: 16, after: 3, same: 2, most: 9000, ms: 4, wait: 24};
/* clips: how many at most; secs: how long each plays (the scene's own seconds; a fight is watched at 1.15 of them, so four are about a minute); after: of those, past the last blow; same:
   of one kind while there are others; most: the ticks a scene is played out for at most; ms: a frame's share for making the next one
   ready, wait: while he waits for one */

/* what the sim had counted as he left (beginAway), so that only what came after is shown */
export const goneMark = g => { const R = (g || {}).realm || {}; return {at: g.clock || 0, boss: (R.bossFights || {}).n || 0, beyond: (R.beyond || {}).n || 0}; };
const cap1 = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1), title = s => cap1(String(s || '').toLowerCase());
/* the best of it, oldest first: [{kind, at, s, text, sub, tries()}]. r: the report of the time away (r.mark, r.log) */
export function goneList(g, r){ const M = r && r.mark; if (!g || !M) return []; const L = [];
  const put = (kind, at, s, text, sub, tries) => L.push({kind, at, s, text, sub, tries});
  const N = g.realm.night || {}, asked = [N.on, N.last].flatMap(O => (O && O.runs) || []), his = (e, sq) => !!sq && asked.some(q => q.site === e.site && q.name === sq);      // (what the squads did on his orders for the night comes first among their contracts, sim/nightorders.js)
  for (const e of bossFights(g).last) if (e.id > M.boss) put('boss', (e.day - .5)*DAY, 100 + (e.great ? 10 : 0), e.sub || title(e.title), e.won ? 'Brought down.' : 'It would not fall.', () => bossTries(e));
  for (const e of beyondList(g)){ const at = e.where || (siteById(e.site) || {}).name; if (e.id <= M.beyond || !at && e.kind !== 'beasthunt') continue;      // (a lent hero's day and a Party Finder run keep the dungeon's id alone)
    if (e.kind === 'finder' || e.kind === 'lend'){ if ((g.realm.loans || []).some(q => q.beyond === e.id && q.phase === 'job')) continue; }      // (still at it: no ending to show yet)
    if (reelable(e)){ const sq = e.kind === 'squad' && String(e.sub || '').split(' at ')[0], who = sq || ((e.party || [])[0] || {}).name; put('work', e.at, (sq ? 44 : 52) + (e.notice ? 10 : 0) + (his(e, sq) ? 14 : 0) + (e.grade || 1), at, sq ? `${e.won ? 'Cleared by' : 'Too much for'} ${mid(sq)}${his(e, sq) ? ', on your orders' : ''}.` : `${who}${e.rival ? `, beside ${e.rival}` : ', lent for the day'}.`, () => workReel(e, g, true)); }
    else put(e.kind, e.at, {rescue: 85, cultraid: 80, allycall: 74, roomhunt: 74}[e.kind] || 66, e.kind === 'rescue' ? `Carried out of ${e.where}` : e.kind === 'cultraid' ? beyondTitle(e).toLowerCase().replace('the cult falls on ', 'The Cult falls on ').replace(String(e.where).toLowerCase(), e.where) : title(beyondTitle(e)), e.kind === 'cultraid' ? e.won ? 'The town is held.' : 'The town burns.' : e.kind === 'rescue' ? null : e.sub || null, () => beyondTries(e)); }
  /* the Company's own contracts, settled by the summary while he was away: the master's fight, as the squads' are staged */
  for (const [i, c] of (r.log || []).entries()){ const s = c.site && siteById(c.site), who = c.who && c.who.length ? c.who : (g.company || {}).members || []; if (!s || c.at == null) continue;
    const e = {id: 'co' + i, kind: 'squad', seed: hashSeed('gone', c.site, c.at) >>> 0, party: snapParty(g, who), lv: Math.max(1, ...who.map(n => (g.heroes[n] || {}).lv || 1)), grade: s.grade, won: !!c.won, land: {terrain: s.terrain}, where: s.name, sub: `The Company at ${s.name}`, site: s.id};
    if (e.party.length) put('company', c.at, (c.won ? 60 : 68) + (s.grade || 1), s.name, c.won ? 'The Company clears it.' : 'The Company is driven back.', () => workReel(e, g, true)); }
  for (const b of ((g.realm.tourney || {}).bouts) || []) if (!b.other && !b.side && b.start > M.at && b.start + b.time <= (g.clock || 0)) put('tourney', b.start, 70 + (b.round === 2 ? 14 : 0), 'The Guild Tourney', b.foe ? `Our four against ${b.foe}.` : null, () => { const c = boutReel(b, null, g).clips.find(q => q.score); return c && {L: [1], o: () => c.o, ok: () => true}; });
  const n = {}, all = L.sort((a, b) => b.s - a.s || b.at - a.at), few = all.filter(q => (n[q.kind] = (n[q.kind] || 0) + 1) <= GONE.same);
  return few.concat(all.filter(q => !few.includes(q))).slice(0, GONE.clips).sort((a, b) => a.at - b.at); }

/* one moment made ready: played out unseen until it ends as it ended, then a fresh one brought to where the clip begins */
class Prep { constructor(q){ this.q = q; const T = q.tries(); if (!T) throw new Error('nothing to stage'); this.T = T; this.i = 0; this.begin(); }
  begin(){ this.o = this.T.o(this.T.L[this.i]); if (!this.o) throw new Error('nothing to stage'); this.run = newScene(this.o); this.last = 0; this.n = 0; }
  step(ms){ const t0 = performance.now(); let k = 0;
    while (!this.clip){ const R = this.run;
      if (this.want != null){ if (R.tick >= this.want || R.result){ R.events.length = 0; this.clip = {o: this.o, run: R, from: R.tick*DT, time: this.time, text: this.q.text, sub: this.q.sub}; break; } sceneStep(R); }
      else if (!R.result && this.n < GONE.most){ this.n++; sceneStep(R); if (R.inFight) this.last = R.tick*DT; }
      else { if (!this.T.ok(R.result || {})){ if (++this.i >= this.T.L.length) throw new Error('never ends as it ended'); this.begin(); continue; }
        const all = R.tick*DT, end = this.last ? Math.min(all, this.last + GONE.after) : Math.min(all, GONE.secs + 2); this.time = Math.max(end, Math.min(all, GONE.secs)); this.want = Math.max(0, Math.floor((this.time - GONE.secs)/DT)); this.run = newScene(this.o); }
      if (++k % 4 === 0 && performance.now() - t0 >= ms) break; }
    return !!this.clip; } }
/* the reel: its moments one after another. work(ms) a frame; take() the next one, or null while it is being made ready */
export class GoneReel { constructor(g, r){ this.r = r; this.L = goneList(g, r); this.n = this.L.length; this.i = 0; this.p = null; this.shown = 0; }
  get left(){ return this.i < this.n; }
  work(ms){ while (this.left){ try { this.p = this.p || new Prep(this.L[this.i]); return this.p.step(ms); } catch (e){ this.p = null; this.L.splice(this.i, 1); this.n--; } } return false; }      /* (one that cannot be staged, or never ends as it truly did, is left out) */
  take(){ const c = this.p && this.p.clip; if (!c) return null; this.p = null; this.i++; this.shown++; return c; } }
