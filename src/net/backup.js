/* The backup slot (iq-m5-131): one save kept aside, in IndexedDB (never in local storage, whose few megabytes the live
   save needs). src/main.js keeps the save here as it was before a build of another version (or a migration) changes
   it, before a load that had to mend it, and before the launch's new guild from zero; __iq.restoreBackup() puts it
   back. A failure to keep it never stops the game: it is noted (ironquill.cloud.last) and play goes on.
   (iq-m5-145, the user's "saves: ok trim") local storage now keeps the guild once: the contract's snapshot no longer
   carries a second copy of it. In its place the same store keeps two more records, never in local storage:
   - 'last': the guild as it was last saved, at most once a minute and whenever the game is put away (keepLast), the
     copy a save that cannot be read is picked up from (src/main.js restore: the guild, then this, then 'prev', then
     the cloud);
   - 'damaged': a save that could not be read, kept aside as it was (so it never takes 'prev''s place) */
import { TRIAL } from '../view/trial.js';
const DB = 'iq-backup', STORE = 'backup', KEY = 'prev';
function open(){
  return new Promise((res, rej) => {
    if (TRIAL.on) return rej(new Error('nothing is kept while the great hall is tried (view/trial.js)'));
    if (typeof indexedDB === 'undefined') return rej(new Error('no IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
  });
}
const note = (kind, msg) => { try { localStorage.setItem('ironquill.cloud.last', JSON.stringify({kind, msg: String(msg).slice(0, 300), at: Date.now()})); } catch (e) {} };
/* rec: {build, by, at, why, guild (the stored string), run (the stored contract snapshot string)} */
export async function keepBackup(rec, key = KEY){
  try {
    const db = await open();
    await new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(rec, key); t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    db.close(); return true;
  } catch (e){ note('backup', e && e.message); return false; }
}
export async function readBackup(key = KEY){
  try {
    const db = await open();
    const v = await new Promise((res, rej) => { const t = db.transaction(STORE, 'readonly'), q = t.objectStore(STORE).get(key); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); });
    db.close(); return v;
  } catch (e){ note('backup-read', e && e.message); return null; }
}
/* the rolling copy (iq-m5-145): the guild's saved string and the contract's snapshot, kept at most once a minute (and
   at once when force, the game put away); one write at a time, the newest waiting behind it, never dropped */
let lastAt = 0, lastBusy = false, lastNext = null;
export function keepLast(rec, force){
  const now = Date.now(); if (!force && now - lastAt < 60000) return false;
  if (lastBusy){ lastNext = rec; return true; }
  lastAt = now; lastBusy = true;
  keepBackup(rec, 'last').finally(() => { lastBusy = false; const n = lastNext; lastNext = null; if (n) keepLast(n, true); });
  return true;
}
/* the launch's new guild from zero (see docs/launch-wipe.md): asked for by opening the game with ?newguild=<id>; returns
   the id when this device has not yet started over for it, else null. The address is cleaned at once, so a reload
   never asks again */
export function launchWipe(){
  try {
    const u = new URL(location.href), id = u.searchParams.get('newguild'); if (!id) return null;
    u.searchParams.delete('newguild'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    if (!/^[a-z0-9-]{3,24}$/.test(id)) return null;
    return localStorage.getItem('ironquill.wiped') === id ? null : id;
  } catch (e){ return null; }
}
/* the launch wipe done for the user (12 Nov 2026, the user: "the launch wipe, do it for me"): the launch build starts a
   guild that predates it from zero once, by the same path as ?newguild=launch (main.js wipeForLaunch: the old guild kept
   aside on the device and in the cloud's run_prelaunch first, else nothing changes) but without the typed question.
   Never a guild started from zero after LAUNCH.from (a NEW GAME or a new account), never twice (the guild's own wipe id,
   this device's 'ironquill.wiped'), and never after LAUNCH.until */
export const LAUNCH = {id: 'launch', from: 1794496767618, until: Date.UTC(2026, 10, 26)};
export function autoWipe(g, now = Date.now()){
  try {
    if (!g || now > LAUNCH.until) return null;
    if (typeof navigator !== 'undefined' && navigator.webdriver && !globalThis.__IQ_WIPETEST) return null;      // never under the checks' automated browsers
    if (g.wipe === LAUNCH.id || (g.wipedAt || 0) >= LAUNCH.from) return null;
    if (localStorage.getItem('ironquill.wiped') === LAUNCH.id) return null;
    return LAUNCH.id;
  } catch (e){ return null; }
}
/* two saves, rolling (iq-m5-223, src/sim/twosaves.js): several records put (or, given null, deleted) in one
   transaction, so the device holds all of them or none; true once committed. Keys 'other' (the previous guild) and
   'pending' (a swap staged before the cloud has it) */
export async function keepMany(map){
  try {
    const db = await open();
    await new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'), S = t.objectStore(STORE);
      for (const [k, v] of Object.entries(map)){ if (v === undefined) continue; if (v === null) S.delete(k); else S.put(v, k); }
      t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    db.close(); return true;
  } catch (e){ note('backup-many', e && e.message); return false; }
}
