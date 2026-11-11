// Known failures (iq-m5-213, the history audit's recommendation 1, "main green"): tools/police/known.json lists every
// failure main carries that is owned by a build in flight: the check, the case (words in the finding, or /a regex/), the
// owner build, the date it expires and why. The policing and the engine pass fail on any error not in it and on any entry
// past its expiry; "on main too" excuses nothing. An entry whose check ran and found nothing is reported as fixed, to be
// struck.
import fs from 'fs';
import path from 'path';
import { ROOT, F } from './lib.mjs';

export const KNOWN_FILE = path.join(ROOT, 'tools/police/known.json');
export function loadKnown(file = KNOWN_FILE){ try { return JSON.parse(fs.readFileSync(file, 'utf8')).known || []; } catch (e){ return null; } }
const today = () => new Date().toISOString().slice(0, 10);
export function matches(k, f){ if (f.check !== k.check) return false; const c = k.case || '';
  if (!c) return true; const m = c.match(/^\/(.*)\/([a-z]*)$/); return m ? new RegExp(m[1], m[2]).test(f.text) : f.text.includes(c); }
/* marks each known error (f.known = its entry), adds an error for each entry past its expiry and a note for each fixed;
   returns {unknown: errors not in the baseline, known, expired, fixed} */
export function applyKnown(found, ranIds, o = {}){
  const list = o.known || loadKnown(), day = o.today || today(), out = {unknown: [], known: [], expired: [], fixed: []};
  if (!list){ const f = F('error', 'known', 'tools/police/known.json cannot be read: every failure counts.', 'tools/police/known.json'); found.push(f); out.unknown.push(f); }
  const L = list || [], hit = new Set();
  for (const f of found){ if (f.sev !== 'error' || f.area === 'known') continue; const k = L.find(k => matches(k, f));
    if (k){ f.known = k; hit.add(k); out.known.push(f); } else out.unknown.push(f); }
  for (const k of L){ if (!ranIds || !ranIds.has(k.check)) continue;
    if (k.expires < day){ const f = F('error', 'known', `A known failure is past its expiry (${k.expires}, owner ${k.owner}): ${k.check}${k.case ? ` "${k.case}"` : ''}. Fix it or give it a new owner and date.`, 'tools/police/known.json'); f.check = k.check; found.push(f); out.expired.push(f); out.unknown.push(f); }
    else if (!hit.has(k)){ const f = F('info', 'known', `A known failure was not seen: ${k.check}${k.case ? ` "${k.case}"` : ''} (owner ${k.owner}). If it is fixed, strike it from tools/police/known.json.`, 'tools/police/known.json'); f.check = k.check; found.push(f); out.fixed.push(f); } }
  return out; }
/* the canary: an unknown error fails, a known one passes, an expired entry fails */
export function canary(){ const K = [{check: 'live:x', case: 'left behind', owner: 'work-x', expires: '2099-01-01'}, {check: 'live:y', case: '', owner: 'work-y', expires: '2000-01-01'}];
  const fs1 = [{sev: 'error', area: 'a', text: 'Brann left behind', check: 'live:x'}, {sev: 'error', area: 'a', text: 'new', check: 'live:z'}];
  const r = applyKnown(fs1, new Set(['live:x', 'live:y', 'live:z']), {known: K, today: '2026-11-11'});
  return r.known.length === 1 && r.expired.length === 1 && r.unknown.length === 2 ? [] : [F('error', 'canary', `The known-failures baseline's canary: known ${r.known.length}, expired ${r.expired.length}, unknown ${r.unknown.length} (1, 1, 2 wanted).`, 'tools/police/known.mjs')]; }
