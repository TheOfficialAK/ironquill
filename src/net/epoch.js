/* The launch wipe (iq-m5-132; the standing rule "Before the live launch: wipe everything; the guild starts from absolute
   zero", the user's soft launch of 4 Nov). Every save carries the epoch it was made in. The first time a build of this
   epoch opens on a device, whatever this device kept from before (the guild, the contract under way, what the party
   heard and learned, the start page's summary, the first-time hints) is put away and the guild begins from nothing;
   the cloud's save from before is copied to its own document ('run_prelaunch', never deleted) and replaced by the new
   guild (src/net/cloud.js settle). The account, the device's id and the boot counter stay.
   Never change SAVE_EPOCH unless the user asks for another wipe: changing it wipes every device's guild on its next open. */
export const SAVE_EPOCH = 'launch-1';
const KEY = 'ironquill.epoch';
/* this device's keys of a guild (never the account's, the device's or the boot counter's) */
export const GUILD_KEYS = ['ironquill.guild', 'ironquill.m1.run', 'ironquill.heard', 'ironquill.know', 'ironquill.growth', 'ironquill.start', 'ironquill.tips'];
/* run once at boot, before anything reads the save; returns true when a save from before was put away */
export function launchWipe(store){
  const S = store || (typeof localStorage !== 'undefined' ? localStorage : null); if (!S) return false;
  let ep = null; try { ep = S.getItem(KEY); } catch (e) { return false; }      // storage blocked: nothing is kept anyway
  if (ep === SAVE_EPOCH) return false;
  let had = false; for (const k of GUILD_KEYS){ try { if (S.getItem(k) != null){ had = true; S.removeItem(k); } } catch (e) {} }
  try { S.setItem(KEY, SAVE_EPOCH); } catch (e) {}
  return had;
}
/* a cloud save from an earlier epoch (or from before epochs) is not this guild's */
export const fromBefore = R => !!R && R.epoch !== SAVE_EPOCH;
