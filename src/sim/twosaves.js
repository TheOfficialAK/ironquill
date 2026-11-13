/* Two saves, rolling (iq-m5-223; the user, 11 Nov: "can we have a new game button small one, below the continue, that
   wipes, we will have a rolling 2 game save (the current, and 1 other)"). The game keeps two guilds: the one in play
   and one other, the previous. NEW GAME on the start page puts the guild in play aside as the previous one (the older
   previous one is then gone) and starts a new guild from zero, as the launch wipe does; SWITCH TO PREVIOUS GUILD swaps
   the two, so neither is ever lost. Each is confirmed on its own card by holding a button for two seconds (TWO.hold):
   nothing happens by accident. NEW GAME wipes the guild kept aside for good (the user, 11 Nov): its card names it, or
   says nothing is wiped, names the guild that moves to the previous slot, and, only when one is wiped, asks a second
   hold (proof.wipe).
   Where the previous guild is kept: on the device in IndexedDB (src/net/backup.js, key 'other') and in the cloud as
   guilds/<uid>/lanes/run_previous (src/net/cloud.js swapLanes: the previous lane and the guild's own lane written in one
   batch, so the cloud holds both or neither). Both are written and confirmed BEFORE anything on the device is
   replaced; if either cannot be kept, nothing changes and the game says why. The guild swapped in carries a new wipe
   id (g.wipe), so every other device takes it without the "two saves disagree" card (cloud.js settle), and a summary
   of the guild put aside (g.other: name, rank, day, heroes, gold, when), which the start page reads for its SWITCH
   line on any device.
   A contract under way travels in the record's snapshot and is picked up by the usual rules (src/sim/save.js
   resumeRun); a guild swapped back in counts its time away from when it was put aside (its g.at), capped as time away
   always is (src/sim/awaytime.js).
   Pure apart from the io the caller hands in (src/main.js; tools/police/twosaves.mjs hands in fakes), so the rule
   "exactly two, never one lost, never without the hold" is checked in node. */
import { newGuildFromZero, SAVE_VER } from './save.js';
import { dateWord } from './calendar.js';
import { dayNo } from './realm.js';

import { whole } from './numfmt.js';
export const TWO = {hold: 2, keep: 2};      // hold: seconds the confirming button is held; keep: guilds kept
/* a guild's summary as the cards and the SWITCH line show it */
export function saveSummary(g, at){
  return {name: (g && g.name) || 'Godhand', rank: (g && g.realm && g.realm.rank) || 'F', day: g && g.realm ? dayNo(g) : 1, heroes: Object.keys((g && g.heroes) || {}).length, gold: Math.round((g && g.gold) || 0), at: at || Date.now()};
}
export const summaryShort = s => s ? `${s.name}, rank ${s.rank}, ${dateWord(s.day || 1)}` : '';
export const summaryLine = s => s ? `${s.name}: ${dateWord(s.day || 1)}, rank ${s.rank}, ${s.heroes} hero${s.heroes === 1 ? '' : 'es'}, ${whole(s.gold || 0)} gold` : '';
/* the words of the confirming card, by kind (the start page draws them) */
export function askWords(kind, cur, other, second){
  if (kind === 'new' && second) return {title: `WIPE ${String(other.name).toUpperCase()} FOR GOOD?`, lines: [
    `Wiped for good: ${summaryLine(other)}. It cannot be brought back.`,
    'To keep it, cancel and switch to it first.'], hold: 'HOLD TO WIPE IT'};
  if (kind === 'new') return {title: 'START A NEW GAME?', lines: [
    other ? `Wiped for good: ${summaryShort(other)}, the guild kept aside now. To keep it, switch to it first.` : 'Nothing is wiped: no other guild is kept yet.',
    `Moves to the previous slot: ${summaryLine(cur)}. It is kept on this device and in your account, and you can switch back to it from here.`,
    'The new guild starts from nothing: the four founders at level 1 in the ruined hall.'],
    hold: other ? 'HOLD, THEN CONFIRM' : 'HOLD TO START OVER'};
  return {title: 'SWITCH TO THE PREVIOUS GUILD?', lines: [
    `Back in play: ${summaryLine(other)}. Its time away counts from when it was put aside.`,
    `Moves to the previous slot: ${summaryLine(cur)}. Nothing is wiped.`],
    hold: 'HOLD TO SWITCH'};
}
export const newId = r => 'ng-' + Math.floor((r == null ? Math.random() : r)*36**6).toString(36).padStart(6, '0');
/* a record: one guild as the device keeps it. guild: the stored string; run: the contract's snapshot string (no guild
   in it); know, growth, heard: what the guild had learned and heard; at: when it was put aside; summary */
export function newRecord(id, now){
  const g = newGuildFromZero(id); g.at = now;
  return {guild: JSON.stringify(g), run: JSON.stringify({seed: null, ticks: 0, ropts: null, site: null, speed: 1, at: now, know: {}, growth: {}, guildStart: null}), know: {}, growth: {}, heard: [], at: now, summary: saveSummary(g, now)};
}
/* the record swapped in: its guild carries a new wipe id and the summary of the guild put aside */
export function stampIn(rec, id, putAside){
  const g = JSON.parse(rec.guild); g.wipe = id; g.swappedAt = putAside.at; g.other = putAside.summary;
  if (!(+g.saveVer > 0)) g.saveVer = SAVE_VER;
  return Object.assign({}, rec, {guild: JSON.stringify(g)});
}
/* the cloud's form of a record (a lane's payload, as cloud.js push writes the guild's own) and back */
export function payloadOf(rec){
  let s = {}; try { s = JSON.parse(rec.run || 'null') || {}; } catch (e) {}
  delete s.baseV; delete s.baseSeed; delete s.guild;
  return Object.assign({seed: null, ticks: 0, ropts: null, site: null, speed: 1, know: {}, growth: {}, guildStart: null}, s, {at: rec.at, guild: JSON.parse(rec.guild), knowAll: rec.know || {}, growthAll: rec.growth || {}, heard: rec.heard || [], putAside: rec.at, summary: rec.summary || null});
}
export function recordOf(p){
  if (!p || !p.guild) return null;
  const {guild, knowAll, growthAll, heard, putAside, summary, v, editedBy, keptAt, from, serverAt, ...snap} = p;
  const at = putAside || p.at || keptAt || Date.now();
  return {guild: JSON.stringify(guild), run: JSON.stringify(snap), know: knowAll || p.know || {}, growth: growthAll || p.growth || {}, heard: heard || [], at, summary: summary || saveSummary(guild, at)};
}
/* of the copies of the previous guild in hand (the device's, the cloud's), the one the guild in play names (g.other.at),
   else the newer */
export function pickOther(want, ...recs){
  const R = recs.filter(r => r && r.guild); if (!R.length) return null;
  return R.find(r => want && r.at === want.at) || R.sort((a, b) => (b.at || 0) - (a.at || 0))[0];
}
/* the swap. kind 'new' or 'switch'; proof {held: seconds} from the start page's hold. io:
     cloudOn        the cloud is in use (a Google account): it must keep both before anything changes
     cloudReady     signed in and the cloud read this session (cloud.confirmed, no card waiting)
     current()      the guild in play as a record (its at: now)
     other()        the device's copy of the previous guild (IndexedDB 'other') or null
     cloudOther()   the cloud's copy (lane run_previous) or null
     keepLocal(map) records into IndexedDB in one transaction (a key to null deletes it); true once committed
     keepCloud(runPayload, prevPayload)  write the guild's lane and the previous lane in one batch; its version, else 0
     writeCurrent(rec, v)  the record into local storage as the guild in play (the rest of the game's local storage
                    cleared, the sign-in and the device kept); v the cloud's version for its base; true when written
   The order: both guilds staged on the device ('pending'), then the cloud's two lanes in one batch, then the device's
   'other' and the guild in play. A swap cut short is finished, or undone, at the next launch (finishSwap): nothing is
   lost at any step.
   Returns {ok, why, id, kept, put}: why says, in plain words, why nothing changed */
/* why the cloud is not ready, in plain words (iq-m5-279; io.cloudState from main.js swapIo) */
export const CLOUD_WHY = {
  offline: 'Nothing was changed: this device is offline. Connect to the internet first, so your account can keep both guilds.',
  signedout: 'Nothing was changed: sign in first, so your account can keep both guilds.',
  reading: 'Nothing was changed: your account is still being read. Try again in a moment.',
  question: 'Nothing was changed: answer the question about your saves first.',
  error: 'Nothing was changed: your account could not be reached just now. Try again in a moment.'};
export async function swapSaves(kind, proof, io){
  const no = why => ({ok: false, why});
  if (kind !== 'new' && kind !== 'switch') return no('Nothing was changed.');
  if (!proof || !(proof.held >= TWO.hold)) return no('Nothing was changed: hold the button for two seconds to confirm.');
  if (io.cloudOn && !io.cloudReady) return no(CLOUD_WHY[io.cloudState] || CLOUD_WHY.reading);      // (iq-m5-279: said as it is; it read "connect to the internet" while online and the account was still being read)
  const now = io.now ? io.now() : Date.now(), cur = io.current(now); if (!cur || !cur.guild) return no('Nothing was changed: the guild in play could not be read.');
  let named = null; try { named = JSON.parse(cur.guild).other || null; } catch (e) {}
  if (kind === 'new' && named && !proof.wipe) return no(`Nothing was changed: ${named.name} would be wiped for good, so it asks a second time.`);      // (the user, 11 Nov: a second confirmation only when a guild is wiped)
  let target;
  if (kind === 'new') target = newRecord(io.newId(), now);
  else {
    let want = null; try { want = JSON.parse(cur.guild).other || null; } catch (e) {}
    const dev = await io.other(), cl = io.cloudOn ? await io.cloudOther() : null, prev = pickOther(want, dev, cl);
    if (!prev) return no('Nothing was changed: the previous guild could not be found on this device or in your account.');
    target = stampIn(prev, io.newId(), cur);
  }
  if (kind === 'new') target = stampIn(target, JSON.parse(target.guild).wipe, cur);
  const id = JSON.parse(target.guild).wipe;
  // both staged on the device first; nothing replaced until the cloud (when in use) has both too
  if (!(await io.keepLocal({pending: {cur, target, id}}))) return no('Nothing was changed: this device could not keep the guild in play aside.');
  let v = 0;
  if (io.cloudOn){ v = await io.keepCloud(payloadOf(target), payloadOf(cur));
    if (!v){ await io.keepLocal({pending: null}); return no('Nothing was changed: your account could not keep the guild in play aside. Try again when online.'); } }
  await io.keepLocal({other: cur, pending: null});      // (if this fails, 'pending' still holds it: finishSwap puts it in place)
  if (!io.writeCurrent(target, v)) return {ok: false, why: io.cloudOn ? 'Your account has both guilds; open the game again to finish the switch.' : 'This device could not write the new guild; open the game again to finish.', id, partial: true};
  return {ok: true, why: null, id, kept: cur.summary, put: target.summary};
}
/* at launch: a swap cut short. pending {cur, target, id}; loadedWipe the wipe id of the guild that loaded. Returns what to
   do: {other: rec to keep as the previous one, drop: true to clear 'pending', restore: the record to put in play} */
export function finishSwap(pending, loadedWipe, hasGuild){
  if (!pending || !pending.target) return null;
  if (loadedWipe === pending.id) return {other: pending.cur, drop: true};      // it went through: the guild put aside is the previous one
  if (!hasGuild) return {restore: pending.target, other: pending.cur, drop: true};      // the device's guild was lost mid-write: the one being swapped in
  return {drop: true};      // it never went through: the guild in play is as it was
}
