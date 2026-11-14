/* What a save keeps (iq-m5-145, the user's answer of 7 Nov: "saves: ok trim"). A guild's save grew about 40 KB every
   hundred game days, a little of it records nothing reads again. This trims those, and only those, every time the
   game saves (src/main.js saveGuild) and once on loading an older save (src/sim/save.js MIGRATIONS[2]):
   - the dungeons that came and went (src/sim/changes.js: lairs, ruins, caves, opened crypts, a quest's short-lived
     site): once one has left the realm's own list (kept 21 days after it is gone, g.realm.dyn.sites) nothing can
     reach it again, so its record in g.realm.sites and the wall's note that it was seen (g.realm.wallSeen.sites) go;
     a site whose record still says something (cleared, visited, a hidden way found) or that a quest dungeon still
     names keeps its record;
   - the forge's finished commissions (src/sim/forge.js): those under way and those a piece still names (it.cid) stay,
     with the last TRIM.comm finished, which the Treasury's MADE list shows (three of them);
   - the skill books nobody could learn (src/sim/skills.js bookLog, kept to its own 40 like the rest of the log);
   - the run cards past their bound (src/sim/runcards.js pruneRuns, iq-m5-290: the last four a squad or a hero, 48 in all).
   (A disbanded guild's last trip was a candidate too, but the sim still reads it: trimming it changed a long run, so it
   stays.)
   Never trimmed: the ledger's pages, the journal and quest log, the trophies, the Bestiary, the replays of the last
   three raids, the feeds and logs (each already kept to its own length), anything the sim reads. Trimming changes no
   outcome: tools/trimproof.mjs plays a guild for years with and without it and finds the same guild. Pure, no DOM. */
import { SITES } from './realm.js';
import { pruneRuns } from './runcards.js';

export const TRIM = {comm: 12, books: 40};
let STATIC = null;      // the realm's lasting sites (src/sim/realm.js SITES before any dynamic one joins them)
const staticIds = () => STATIC || (STATIC = new Set(SITES.filter(s => !s.dyn).map(s => s.id)));
const said = st => !!(st && (st.clears || st.visits || (st.hidden && st.hidden.length) || st.grown || st.remember));
/* the sites a record may still be kept for: the lasting ones, the dynamic ones the realm still lists, a quest's */
function siteKeep(g){
  const R = g.realm || {}, keep = new Set(staticIds());
  for (const s of (R.dyn && R.dyn.sites) || []) if (s && s.id) keep.add(s.id);
  for (const s of SITES) keep.add(s.id);      // (the realm's live list too: a site just dropped from the dynamic list stays in it until the next sync, and the wall reads it)
  for (const q of (R.qd && R.qd.list) || []) if (q && q.site) keep.add(q.site);
  return keep; }
/* trims g in place; returns what it took out, by kind (for the tools). only: a set of kinds to trim (tools/trimproof.mjs) */
export function trimSave(g, only){
  const out = {sites: 0, seen: 0, comm: 0, books: 0}; if (!g || typeof g !== 'object') return out; const on = k => !only || only.has(k);
  const R = g.realm;
  if (R && R.sites && typeof R.sites === 'object' && R.dyn && Array.isArray(R.dyn.sites)){
    const keep = siteKeep(g);
    if (on('sites')) for (const id of Object.keys(R.sites)) if (!keep.has(id) && !said(R.sites[id])){ delete R.sites[id]; out.sites++; }
    const S0 = R.wallSeen && R.wallSeen.sites; if (S0 && typeof S0 === 'object' && on('seen')) for (const id of Object.keys(S0)) if (!keep.has(id)){ delete S0[id]; out.seen++; } }
  const F = g.forge; if (F && Array.isArray(F.comm) && on('comm')){
    const done = F.comm.filter(c => c && c.done); if (done.length > TRIM.comm){
      const named = new Set(), look = it => { if (it && it.cid) named.add(it.cid); };
      (g.stash || []).forEach(look); for (const h of Object.values(g.heroes || {})) for (const it of Object.values((h && h.gear) || {})) look(it);
      const pk = g.company && g.company.pack; if (pk) for (const k of ['items', 'goods']) if (Array.isArray(pk[k])) pk[k].forEach(look);
      const last = new Set(done.slice(-TRIM.comm)), n0 = F.comm.length;
      F.comm = F.comm.filter(c => !c || !c.done || last.has(c) || named.has(c.id)); out.comm = n0 - F.comm.length; } }
  if (Array.isArray(g.bookLog) && g.bookLog.length > TRIM.books && on('books')){ out.books = g.bookLog.length - TRIM.books; g.bookLog.splice(0, out.books); }
  /* the Annals (iq-m5-266, sim/annals.js ANNALS keep 60, oldLines 3): the newest sixty months whole, older pages down to their first lines */
  const AN = R && R.annals; if (AN && Array.isArray(AN.pages) && on('annals')){ out.annals = 0; for (let i = 0; i < AN.pages.length - 60; i++){ const p = AN.pages[i]; if (p && Array.isArray(p.lines) && p.lines.length > 3){ out.annals += p.lines.length - 3; p.lines = p.lines.slice(0, 3); } } }
  /* the run cards (iq-m5-290, sim/runcards.js RUNCARD): the last few for each squad and each hero, never more than its max in all */
  if (R && R.runs && on('runs')) out.runs = pruneRuns(g);
  return out; }
