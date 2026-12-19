/* The guild and its contract kept on the device as one pair (412, an outside review of 411: src/main.js wrote the guild,
   then the contract under an empty catch, so a contract that could not be written was never said, and a guild that
   could not be written still let its contract be: a new contract beside an old guild, or the reverse).
   - save (src/main.js save) writes the pair: both stamped with one new number (pairGen), the contract first, then the
     guild; the contract as it was is kept a moment aside (PAIR.prev) and put back if the guild cannot be written, so a
     failed save leaves the pair it found, and the caller says it (the save light's red line) and counts no save
   - saveGuild alone (a change to the guild between saves) writes the guild under its own stamp, which still matches its
     contract
   - at launch (src/main.js restore) the contract read is the one whose stamp matches the guild's: should the guild have
     failed and the contract not have been put back, the one kept aside is it; a save from before the stamp (none on
     either) is read as it always was
   Pure: the storage is passed in (localStorage in the game, a fake in tools/savesafe412.mjs). */
export const PAIR = {guild: 'ironquill.guild', run: 'ironquill.m1.run', prev: 'ironquill.m1.run.prev'};
let seq = 0;
/* a new stamp: the time and a count, so two guilds (the two saves, src/sim/twosaves.js) never share one */
export const nextGen = (now = Date.now()) => now*1000 + (seq = (seq + 1) % 1000);
/* the guild alone, under the stamp it has: {ok, guild: its string} or {ok: false, err} */
export function writeGuild(store, guild){
  try { const str = JSON.stringify(guild); store.setItem(PAIR.guild, str); return {ok: true, guild: str}; }
  catch (e){ return {ok: false, err: e, stage: 'guild'}; } }
/* the guild and its contract's snapshot (without the guild) as one pair: {ok, guild: its string} or {ok: false, err, stage};
   on a failure the guild's own stamp is put back as it was */
export function writePair(store, guild, snap){
  const was = guild.pairGen, gen = nextGen(); let old = null, gs, rs;
  try { old = store.getItem(PAIR.run); } catch (e) {}
  try { guild.pairGen = gen; gs = JSON.stringify(guild); rs = JSON.stringify(Object.assign({}, snap, {pairGen: gen})); }
  catch (e){ guild.pairGen = was; return {ok: false, err: e, stage: 'pack'}; }
  try { if (old != null) store.setItem(PAIR.prev, old); else store.removeItem(PAIR.prev); }
  catch (e){ try { store.removeItem(PAIR.prev); } catch (e2) {} }      /* (the copy aside is a help, never a reason not to save) */
  try { store.setItem(PAIR.run, rs); } catch (e){ guild.pairGen = was; return {ok: false, err: e, stage: 'run'}; }
  try { store.setItem(PAIR.guild, gs); }
  catch (e){ guild.pairGen = was; try { if (old != null) store.setItem(PAIR.run, old); else store.removeItem(PAIR.run); } catch (e2) {} return {ok: false, err: e, stage: 'guild'}; }
  return {ok: true, guild: gs};
}
const genOf = raw => { if (raw == null) return undefined; try { const o = JSON.parse(raw); return o && typeof o === 'object' ? o.pairGen : undefined; } catch (e){ return undefined; } };
/* the contract that belongs with a guild stamped gGen: {raw, from: 'run' | 'prev'}; the stored one unless both carry a
   stamp, they differ and the one kept aside carries the guild's */
export function pickRun(gGen, runRaw, prevRaw){
  const rGen = genOf(runRaw);
  if (gGen == null || rGen == null || rGen === gGen) return {raw: runRaw, from: 'run'};
  if (prevRaw != null && genOf(prevRaw) === gGen) return {raw: prevRaw, from: 'prev'};
  return {raw: runRaw, from: 'run'};
}
