/* The recorded instruments (music after 407): real players, not tone generators. Recordings from two public-domain
   (CC0) libraries, VCSL and VSCO 2 Community Edition (docs/audio-credits.md; built by tools/audio/makekit.py into
   assets/audio/: 117 short notes, about 2 MB, mono MP3).
   - A note is the nearest recorded note made higher or lower (playbackRate), so a few notes an octave cover the range.
     Held instruments (recorder, flute, fiddle, viol, cello, shawm, horn, organ) loop a still part of the note for as
     long as the score holds it; plucked and struck ones ring out.
   - Only the instruments the place's score uses are kept in memory (wantKit), decoded at 22 kHz (the score's warmth
     needs no more), and the ones not wanted are let go past a cap, oldest first. A kit is played only once all of it
     is in (kitReady), so a score never mixes a recorded harp with a synthetic flute mid-tune; until then the score plays
     on today's synthesised instruments, and where there is no fetch or AudioContext (Node, the checks) it always does.
   - Files come through the service worker's audio cache (sw.js), kept across builds: fetched once, then offline.
   Nothing here throws to its caller. */
import { A, SOUND, guard, track } from './engine.js';

export const KIT_DIR = 'assets/audio/';
export const AUDIO = {decodeRate: 22050, capMB: 18, wait: 4};      /* decoded at; memory kept at most (MB, decoded); seconds a score waits for its kit before it starts on the synth */
/* the game's instrument names to the recorded ones (a cittern is played on the lute's strings) */
const ALIAS = {cittern: 'lute'};
const R = A.rec = A.rec || {kit: null, asked: false, bufs: new Map(), loading: new Map(), used: new Map(), bytes: 0, failed: 0, delay: null};
export const recName = inst => ALIAS[inst] || inst;
export const recorded = inst => !!(R.kit && R.kit.inst[recName(inst)]);
const can = () => typeof fetch === 'function' && !!(globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext) && !A.offline;

/* the manifest, fetched once */
export function loadKit(){ if (R.kit || R.asked || !can()) return; R.asked = true;
  guard(() => fetch(KIT_DIR + 'kit.json').then(r => r.ok ? r.json() : null).then(k => { if (k && k.inst) R.kit = k; }).catch(() => { R.failed++; })); }

let DEC = null;
function decoder(){ if (DEC) return DEC; const O = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; return DEC = guard(() => new O(1, 1, AUDIO.decodeRate), null); }
function decode(ab){ const d = decoder(); if (!d) return Promise.reject(new Error('no decoder'));
  return new Promise((ok, no) => { const p = d.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); }

/* one instrument's notes fetched and decoded (each file once, however often it is asked for) */
function loadInst(name){ const e = R.kit && R.kit.inst[name]; if (!e) return; R.used.set(name, Date.now());
  for (const n of e.notes){ if (R.bufs.has(n.f) || R.loading.has(n.f)) continue;
    R.loading.set(n.f, fetch(KIT_DIR + n.f).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode).then(b => {
      // the encoder's delay: kept by a decoder that does not trim it, which the decoded length shows
      if (R.delay == null) R.delay = b.length > Math.round(n.n*b.sampleRate/R.kit.rate) + Math.round(n.d*b.sampleRate/R.kit.rate)*.5 ? n.d/R.kit.rate : 0;
      R.bufs.set(n.f, b); R.bytes += b.length*4; }).catch(() => { R.failed++; }).finally(() => R.loading.delete(n.f))); } }
/* the instruments a score uses: loaded now, the rest let go past the cap (the oldest unwanted first) */
export function wantKit(names){ if (!can()) return; loadKit(); if (!R.kit) return; const want = new Set(names.map(recName).filter(n => R.kit.inst[n]));
  guard(() => { for (const n of want) loadInst(n);
    const cap = AUDIO.capMB*1048576; if (R.bytes <= cap) return;
    const old = [...R.used.entries()].filter(([n]) => !want.has(n)).sort((a, b) => a[1] - b[1]);
    for (const [n] of old){ if (R.bytes <= cap) break; for (const q of R.kit.inst[n].notes){ const b = R.bufs.get(q.f); if (b){ R.bytes -= b.length*4; R.bufs.delete(q.f); } } R.used.delete(n); } }); }
/* every note of these instruments decoded and in memory */
export function kitReady(names){ if (!R.kit) return false; return names.every(i => { const e = R.kit.inst[recName(i)]; return !e || e.notes.every(n => R.bufs.has(n.f)); }); }
/* every file asked for once in a quiet moment, so the service worker keeps them all for offline (nothing decoded) */
export function warmAll(){ if (!can() || !R.kit || R.warmed) return; R.warmed = true;
  const files = Object.values(R.kit.inst).flatMap(e => e.notes.map(n => n.f)); let i = 0;
  const next = () => { if (i >= files.length) return; const f = files[i++]; fetch(KIT_DIR + f).then(r => r.arrayBuffer()).catch(() => {}).finally(() => setTimeout(next, 120)); };
  next(); }

/* a recorded note: the nearest recorded note pitched to `midi`; held ones loop to `dur`, then let go. Returns false
   where the note is not in memory (the caller plays the synth instead). */
export function playRec(G, out, inst, t, midi, dur, v, o){ const e = R.kit && R.kit.inst[recName(inst)]; if (!e) return false;
  let n = null;
  if (e.kind === 'hit') n = e.notes[(Math.floor(t*7.3) + (o && o.k || 0)) % e.notes.length];
  else { let best = 1e9; for (const q of e.notes){ const d = Math.abs(q.m - midi) + (q.m < midi ? .1 : 0); if (d < best){ best = d; n = q; } } }      /* (a little prefers a note above: pitched down sounds truer than up) */
  const b = n && R.bufs.get(n.f); if (!b) return false;
  const c = G.ctx, s = c.createBufferSource(), g = c.createGain(), d0 = R.delay || 0, sus = e.kind === 'sus';
  s.buffer = b; s.playbackRate.value = e.kind === 'hit' ? (o && o.rate || 1) : Math.pow(2, (midi - n.m)/12);
  if (sus){ s.loop = true; s.loopStart = n.ls + d0; s.loopEnd = n.le + d0; }
  const rate = s.playbackRate.value, len = sus ? dur : Math.min(dur + (TAIL[inst] ?? 1), (b.duration - d0)/rate), rel = sus ? (inst === 'organ' ? .35 : .28) : .12, end = t + len + rel;
  const att = sus ? (inst === 'horn' || inst === 'viol' || inst === 'cello' ? .06 : .025) : .003, lvl = v*(e.gain || 1)*.9;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + att);
  if (sus){ g.gain.setValueAtTime(lvl, Math.max(t + att, t + len)); g.gain.linearRampToValueAtTime(0, end); }
  else { g.gain.setValueAtTime(lvl, Math.max(t + att, end - rel)); g.gain.linearRampToValueAtTime(0, end); }
  s.connect(g); g.connect(out); s.start(t, d0); s.stop(end + .02); track('music', s, end);
  return true; }
/* how long a plucked or struck note rings past its written length (the rest is let go, so voices are not held for silence) */
const TAIL = {spic: .2, tabor: .3, bodhran: .5, anvil: .8, bell: 2.6, chime: 2, gong: 4.2, timpani: 1.6};
export const recState = () => ({kit: !!R.kit, files: R.bufs.size, loading: R.loading.size, mb: +(R.bytes/1048576).toFixed(1), failed: R.failed, delay: R.delay});
