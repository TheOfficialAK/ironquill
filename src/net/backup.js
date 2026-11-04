/* The backup slot (iq-m5-131): one save kept aside, in IndexedDB (never in local storage, whose few megabytes the live
   save needs). src/main.js keeps the save here as it was before a build of another version (or a migration) changes
   it, before a load that had to mend it, and before the launch's new guild from zero; __iq.restoreBackup() puts it
   back. A failure to keep it never stops the game: it is noted (ironquill.cloud.last) and play goes on */
const DB = 'ironquill', STORE = 'backup', KEY = 'prev';
function open(){
  return new Promise((res, rej) => {
    if (typeof indexedDB === 'undefined') return rej(new Error('no IndexedDB'));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('blocked'));
  });
}
const note = (kind, msg) => { try { localStorage.setItem('ironquill.cloud.last', JSON.stringify({kind, msg: String(msg).slice(0, 300), at: Date.now()})); } catch (e) {} };
/* rec: {build, by, at, why, guild (the stored string), run (the stored contract snapshot string)} */
export async function keepBackup(rec){
  try {
    const db = await open();
    await new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(rec, KEY); t.oncomplete = res; t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
    db.close(); return true;
  } catch (e){ note('backup', e && e.message); return false; }
}
export async function readBackup(){
  try {
    const db = await open();
    const v = await new Promise((res, rej) => { const t = db.transaction(STORE, 'readonly'), q = t.objectStore(STORE).get(KEY); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); });
    db.close(); return v;
  } catch (e){ note('backup-read', e && e.message); return null; }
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
