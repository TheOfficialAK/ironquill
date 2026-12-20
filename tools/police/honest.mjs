// Honest checks (iq-m5-213, the history audit's recommendation 11; kind 13, "checks that lie or wobble"): every check runs
// on its own seeded stream, so a run can be repeated exactly and a flaky check shows itself as a fixed fault; a check that
// cannot set up its case fails (setupFail) instead of warning or passing quietly; reports are written whole or not at all
// (writeWhole), so a run that stops part way never leaves a partial report where a whole one stood.
import fs from 'fs';
import path from 'path';
import { F } from './lib.mjs';

/* a 32-bit hash of a text (FNV-1a) */
export function hash32(s){ let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
/* a seeded stream in place of Math.random (mulberry32) */
export function stream(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }
export const seedFor = id => hash32('iq-check:' + id + (process.env.IQ_SEED_SALT ? ':' + process.env.IQ_SEED_SALT : ''));      // (IQ_SEED_SALT: the explore run's fresh seeds, never the deploying run's, .github/workflows/deploy.yml)
const RANDOM = Math.random;
/* the environment every check starts from: a plain Image, as the policing always had once its language check ran (it
   leaked to every check after it). A module that fails while it loads (src/gfx/draw.js makes an Image) stays failed for
   the whole process, so without this the first check to import it unstubbed would break it for every check after */
if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
/* the global state a check may stub (a fake document or canvas, a pinned clock) put back as it was once the check ends,
   so no check leans on what another left behind: properties added are removed, those changed restored */
export function snapGlobals(){ const own = new Map(Object.getOwnPropertyNames(globalThis).map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)])), now = Date.now, perf = globalThis.performance && globalThis.performance.now;
  return () => { for (const k of Object.getOwnPropertyNames(globalThis)) if (!own.has(k)){ try { delete globalThis[k]; } catch (e) {} }
    for (const [k, d] of own){ const c = Object.getOwnPropertyDescriptor(globalThis, k); if (!c || c.value !== d.value || c.get !== d.get){ try { Object.defineProperty(globalThis, k, d); } catch (e) {} } }
    Date.now = now; if (perf && globalThis.performance) globalThis.performance.now = perf; }; }
/* run fn with Math.random on the check's own stream (the same however the checks are scheduled), isolated from the
   checks before and after it, then put everything back */
export async function withSeed(id, fn){ const back = snapGlobals(), lists = await snapLists(); Math.random = stream(seedFor(id)); Date.now = checkClock(id); try { return await fn(); } finally { Math.random = RANDOM; back(); lists(); } }
/* the world's shared lists a check's guild fills (src/sim/changes.js syncDyn lists the north's places, dyn sites and
   places): put back as they were, so a check that reads PLACES never sees another check's guild's north */
const SRC = new URL('../../src/', import.meta.url).href;
async function snapLists(){ const W = await import(SRC + 'sim/world.js'), R = await import(SRC + 'sim/realm.js'), was = [W.PLACES, R.SITES].map(a => [a, a.slice()]);
  return () => { for (const [a, s] of was) a.splice(0, a.length, ...s); }; }
/* the check's own clock: a fresh guild seeds its realm from Date.now (src/sim/guild.js), so the clock is the check's too.
   It starts at the same moment for the same check and moves a microsecond a reading, never by the wall: a budget
   counted on it (a contract resumed within its milliseconds) runs to its own end, the same every time */
export const checkClock = id => { let k = 0; const base = 1.7e12 + (seedFor(id) % 100000)*1000; return () => base + (k++)*1e-3; };
/* a check that could not set up the case it exists to test: an error, never a warning or a pass */
export const setupFail = (area, text, where) => F('error', area, `The check could not set up its case: ${text}`, where || '');
/* write a report whole: to a file beside it, then moved into place in one step */
export function writeWhole(file, text){ const dir = path.dirname(file); fs.mkdirSync(dir, {recursive: true});
  const tmp = path.join(dir, `.${path.basename(file)}.${process.pid}.tmp`); fs.writeFileSync(tmp, text); fs.renameSync(tmp, file); }
