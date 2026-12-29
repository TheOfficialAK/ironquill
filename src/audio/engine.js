/* The audio engine (iq-m5-283; the M6 design's item 24, B, signed off 13 Nov: "sound made in the browser with no files,
   so it works offline"; built early at the user's word). Everything is made on the Web Audio API from oscillators,
   noise and small buffers worked out once: no sound files, nothing fetched.
   - The context is made only on the first touch (the iPhone plays nothing until a tap) and silently: a buffer of
     silence is played inside that touch, then the score fades in.
   - Three buses under one master: the score (MUSIC), the effects and the ambience (EFFECTS), each with its own switch.
   - Nothing here ever throws to its caller and nothing waits: where there is no AudioContext (Node, the checks, an old
     browser) every call does nothing. View only: nothing here reads or writes the guild or a contract's state. */
export const SOUND = {
  ahead: 1.2,          /* seconds of the score scheduled ahead, in one small batch */
  every: .3,           /* how often the scheduler runs, in seconds (never every frame) */
  fxMax: 10,           /* effects sounding at once */
  musicMax: 16,        /* the score's notes sounding at once (on the synth) */
  recMax: 40,          /* the same on the recordings: a recorded note is one buffer and a gain, far lighter than a synth voice, so a fight's layers all fit (music after 407) */
  fade: 3.2,           /* a score's cross-fade into the next, in seconds */
  levels: {music: .4, fx: .5, amb: .45},      /* (softer, 14 Nov: the effects most of all) */
  lift: 1.41,          /* the score brought up by 3 dB, its echo and its room with it (the user, 22 Dec: "a touch loud as well") */
  saverDuck: 0,        /* the score under the screensaver: silent, as its effects are (the user, 13 Nov) */
  rate: 22050,         /* the plucked strings' buffers are worked out at this rate */
};
/* the volumes the player picks on SETTINGS, the score's and the effects' each its own (view/saver.js settingsOf .mvol and .fvol) */
export const VOLUME = [[1, 'QUIET', .4], [2, 'MEDIUM', .7], [3, 'LOUD', 1]];
export const volOf = v => (VOLUME.find(q => q[0] === v) || VOLUME[1])[2];

const AC = () => globalThis.AudioContext || globalThis.webkitAudioContext || null;
/* the engine's state (globalThis.__IQ_SOUND for the tools): ctx, the graph, what the player wants, the voices sounding */
export const A = globalThis.__IQ_SOUND = globalThis.__IQ_SOUND || {ctx: null, g: null, unlocked: false, failed: false, want: {music: true, fx: true, mv: .7, fv: .7}, duck: 1, hidden: false,
  voices: {music: 0, fx: 0}, peak: {music: 0, fx: 0}, played: {}, dropped: 0, notes: 0, key: null, errors: 0};
export const audioAvailable = () => !!AC();
export const live = () => !!(A.ctx && A.g && A.ctx.state === 'running');
export const now = () => (A.ctx ? A.ctx.currentTime : 0);
export function guard(fn, d){ try { return fn(); } catch (e) { A.errors++; A.lastError = String(e && e.message || e); return d; } }

/* the graph for a context (the live one, or an OfflineAudioContext for the samples): master, then a gentle limiter, out;
   the score and the ambience send to one shared echo (a room's air: a delay with a darkened feedback, much lighter on
   the phone than a convolution reverb); its time and tone follow the score (setEcho) */
export function buildGraph(ctx, dest){
  const G = {ctx}, gain = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
  G.master = gain(1); G.limit = ctx.createDynamicsCompressor();
  guard(() => { G.limit.threshold.value = -10; G.limit.knee.value = 8; G.limit.ratio.value = 6; G.limit.attack.value = .004; G.limit.release.value = .25; });
  G.master.connect(G.limit); G.limit.connect(dest || ctx.destination);
  G.music = gain(SOUND.levels.music); G.fx = gain(SOUND.levels.fx); G.amb = gain(SOUND.levels.amb);
  /* a warm top on the score and the effects (the user, 14 Nov: "sounds too machinery or robot"): the harsh highs rolled off */
  const warm = f => { const q = ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = f; q.Q.value = .5; q.connect(G.master); return q; };
  G.music.connect(warm(3000)); G.fx.connect(warm(3600)); G.amb.connect(warm(4200));
  G.echoIn = gain(1); G.delay = ctx.createDelay(2); G.delay.delayTime.value = .32; G.fb = gain(.28); G.tone = ctx.createBiquadFilter(); G.tone.type = 'lowpass'; G.tone.frequency.value = 2400;
  G.wet = gain(.26); G.echoIn.connect(G.delay); G.delay.connect(G.tone); G.tone.connect(G.fb); G.fb.connect(G.delay); G.tone.connect(G.wet); G.wet.connect(G.master);
  G.musicSend = gain(SOUND.lift); G.musicSend.connect(G.music); G.musicSend.connect(G.echoIn);
  G.fxSend = gain(.35); G.fxSend.connect(G.echoIn); G.fx.connect(G.fxSend);
  /* the recorded instruments' own way out (music after 407, audio/samples.js): at the score's level, but past a much
     lighter warmth (real players need no taming), with the echo lighter and a room's reverb (a convolver, its impulse
     worked out once a context: two seconds of darkening noise) for the air a real hall or crypt gives them */
  G.rec = gain(SOUND.levels.music); const rt = ctx.createBiquadFilter(); rt.type = 'lowpass'; rt.frequency.value = 8000; rt.Q.value = .5; G.rec.connect(rt); rt.connect(G.master);
  G.recSend = gain(SOUND.lift); G.recSend.connect(G.rec); G.recEcho = gain(.45); G.recSend.connect(G.recEcho); G.recEcho.connect(G.echoIn);
  G.verbWet = gain(.22); guard(() => { if (!ctx.createConvolver) return; G.verb = ctx.createConvolver(); G.verb.buffer = roomImpulse(ctx); G.recSend.connect(G.verb); G.verb.connect(G.verbWet); G.verbWet.connect(G.rec); });
  /* one slow vibrato shared by every flute and fiddle note (a single oscillator, not one a note) */
  G.lfo = ctx.createOscillator(); G.lfo.frequency.value = 5.2; G.vib = gain(9); G.lfo.connect(G.vib); G.lfo.start();
  return G; }
/* a room's impulse: stereo noise falling away over two seconds, its highs dying first (a stone room, not a cathedral) */
const IMP = new WeakMap();
function roomImpulse(ctx){ if (IMP.has(ctx)) return IMP.get(ctx); const sr = ctx.sampleRate, n = Math.floor(sr*2), b = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++){ const d = b.getChannelData(ch); let lp = 0, x = 12345 + ch*777;
    for (let i = 0; i < n; i++){ x = (Math.imul(x, 1103515245) + 12345) >>> 0; const w = (x/4294967296)*2 - 1, k = i/n, a = .12 + .8*k; lp += (w - lp)*(1 - a); d[i] = lp*Math.pow(1 - k, 2.6)*(i < sr*.012 ? i/(sr*.012) : 1); } }
  IMP.set(ctx, b); return b; }
/* the echo eased to a score's air: [time, feedback, wet, tone] */
export function setEcho(G, e, t){ if (!G || !e) return; guard(() => { const at = t || G.ctx.currentTime, k = 1.2;
  G.delay.delayTime.setTargetAtTime(e[0], at, k); G.fb.gain.setTargetAtTime(Math.min(.62, e[1]), at, k); G.wet.gain.setTargetAtTime(e[2], at, k); G.tone.frequency.setTargetAtTime(e[3], at, k);
  if (G.verbWet) G.verbWet.gain.setTargetAtTime(Math.min(.5, .12 + e[2]*.9 + e[1]*.2), at, k); }); }

/* the first touch: the context made and resumed inside it, a buffer of silence played (iOS unlocks on that), no sound */
export function unlock(){ if (A.failed) return false; return guard(() => {
  const C = AC(); if (!C) { A.failed = true; return false; }
  if (!A.ctx){ A.ctx = new C({latencyHint: 'playback'}); A.g = buildGraph(A.ctx); A.g.master.gain.value = 0;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}      /* (Safari: mixes with the phone's own audio and keeps to its silent switch) */
    A.ctx.onstatechange = () => { A.state = A.ctx.state; }; }
  if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {});
  const b = A.ctx.createBuffer(1, 1, A.ctx.sampleRate), s = A.ctx.createBufferSource(); s.buffer = b; s.connect(A.ctx.destination); s.start(0);
  A.unlocked = true; return true; }, false); }

/* the levels from the switches, the two volumes, a hidden page and the screensaver, eased (never a click); the score's
   volume sits on its sends, before the echo, so its echo and its room go up and down with it; the ambience follows the effects' */
export function applyLevels(){ if (!A.ctx || !A.g) return; guard(() => { const t = A.ctx.currentTime, W = A.want, G = A.g, on = !A.hidden;
  G.master.gain.setTargetAtTime(on ? 1 : 0, t, .25);
  for (const s of [G.musicSend, G.recSend]) if (s) s.gain.setTargetAtTime(SOUND.lift*W.mv, t, .25);
  const hu = A.hush ?? 1; G.music.gain.setTargetAtTime(W.music ? SOUND.levels.music*A.duck*hu : 0, t, .4);
  if (G.rec) G.rec.gain.setTargetAtTime(W.music ? SOUND.levels.music*A.duck*hu : 0, t, .4);
  const fxk = W.fx ? (A.duck < 1 ? 0 : W.fv) : 0; G.fx.gain.setTargetAtTime(SOUND.levels.fx*fxk, t, .2); G.amb.gain.setTargetAtTime(SOUND.levels.amb*fxk*hu, t, .5); }); }
/* a hidden page: the context suspended (no battery spent), resumed when the page is seen again */
export function setHidden(h){ A.hidden = !!h; if (!A.ctx) return; applyLevels();
  guard(() => { if (h) setTimeout(() => { if (A.hidden && A.ctx.state === 'running') A.ctx.suspend().catch(() => {}); }, 400); else if (A.ctx.state !== 'running') A.ctx.resume().catch(() => {}); }); }

/* voices: what sounds on each bus, kept as the time each one ends (never a callback that might not come), so neither
   bus runs past its cap and a count can never leak */
const ENDS = {music: [], fx: []};
const live_ = bus => { const t = A.ctx ? A.ctx.currentTime : 0, L = ENDS[bus]; let i = 0; while (i < L.length) if (L[i] <= t) L.splice(i, 1); else i++; A.voices[bus] = L.length; return L.length; };
export function room(bus, max){ if (A.offline) return true; return live_(bus) < (max || (bus === 'music' ? SOUND.musicMax : SOUND.fxMax)); }
export function track(bus, src, end){ if (A.offline) return; const t = A.ctx ? A.ctx.currentTime : 0; ENDS[bus].push(end != null ? end : t + 2); const n = live_(bus); if (n > A.peak[bus]) A.peak[bus] = n; }
export const sounding = bus => live_(bus);

/* noise worked out once a context: white (a second) and brown (two seconds, for wind, rain and crowds) */
const NOISE = new WeakMap();
export function noise(ctx, kind){ let N = NOISE.get(ctx); if (!N){ N = {}; NOISE.set(ctx, N); }
  if (N[kind]) return N[kind]; const sr = ctx.sampleRate, n = Math.floor(sr*(kind === 'white' ? 1 : 2)), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  let s = 12345, last = 0; const r = () => { s = (s*1664525 + 1013904223) >>> 0; return s/4294967296*2 - 1; };
  for (let i = 0; i < n; i++){ if (kind === 'white') d[i] = r(); else { last = (last + .02*r())/1.02; d[i] = last*3.5; } }
  if (kind !== 'white'){ const f = 2048; for (let i = 0; i < f; i++){ const k = i/f; d[i] = d[i]*k + d[n - f + i]*(1 - k); } }      /* (the loop's seam crossed over, so a bed never ticks) */
  return (N[kind] = b); }

/* plucked strings (Karplus-Strong), worked out once a note and kept (at most PLUCK_KEEP): a lute, a harp, a dulcimer */
const PLUCK = new WeakMap(), PLUCK_KEEP = 72;
export function pluckBuf(ctx, midi, bright, decay, secs){ let M = PLUCK.get(ctx); if (!M){ M = new Map(); PLUCK.set(ctx, M); }
  const key = midi + '|' + bright + '|' + decay; let b = M.get(key); if (b){ M.delete(key); M.set(key, b); return b; }
  const sr = SOUND.rate, f = 440*Math.pow(2, (midi - 69)/12), N = Math.max(2, Math.round(sr/f)), L = Math.floor(sr*(secs || 1.4)), ring = new Float32Array(N);
  let s = midi*7919 + 17; const r = () => { s = (s*1103515245 + 12345) >>> 0; return s/4294967296*2 - 1; };
  let p = 0; for (let i = 0; i < N; i++){ const w = r(); p = p + bright*(w - p); ring[i] = p; }
  b = ctx.createBuffer(1, L, sr); const d = b.getChannelData(0); let i0 = 0;
  for (let i = 0; i < L; i++){ const a = ring[i0], c = ring[(i0 + 1) % N]; d[i] = a; ring[i0] = decay*.5*(a + c); i0 = (i0 + 1) % N; }
  M.set(key, b); if (M.size > PLUCK_KEEP) M.delete(M.keys().next().value); return b; }

export const hz = m => 440*Math.pow(2, (m - 69)/12);
/* a seeded stream (mulberry32), and a string's hash, for the score's own choices: never Math.random, never the sim's */
export function seeded(n){ let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
export function hashOf(...xs){ let h = 2166136261; for (const x of xs){ const s = String(x); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= 0x9e37; h = Math.imul(h, 16777619); } return h >>> 0; }
A.sounding = sounding;
