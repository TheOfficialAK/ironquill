/* The instruments of the score and the recipes of the effects (iq-m5-283), every one made from oscillators, noise and
   the plucked strings' buffers (audio/engine.js). Medieval and folk in character: a lute, a harp and a dulcimer
   plucked; a flute, a recorder, a shawm and a fiddle; a choir, an organ and a hum held; bells, chimes, a gong and an
   anvil struck; a tabor and a frame drum. Each call schedules its nodes at time t and lets them go when they end. */
import { A, hz, noise, pluckBuf, track, room } from './engine.js';

const gainAt = (c, v) => { const g = c.createGain(); g.gain.value = v; return g; };
const filt = (c, type, f, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; return n; };
/* an envelope on a gain: rise to peak over a, fall to sus by a + d, hold to end, release over r */
function env(p, t, a, peak, d, sus, end, r){ p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a); if (d) p.setTargetAtTime(sus, t + a, d/3); p.setValueAtTime(sus, Math.max(t + a + (d || 0), end));
  p.linearRampToValueAtTime(0, end + r); }
const SOFT = {square: 'triangle'};      /* (the user, 14 Nov: "too machinery or robot": no square waves, they buzz) */
function osc(c, type, f, t, end){ const o = c.createOscillator(); o.type = SOFT[type] || type; o.frequency.value = f; o.start(t); o.stop(end); return o; }

/* ---- the score's instruments: (G, out, t, midi, dur, vel) ---- */
const pluck = (bright, decay, tone, len) => (G, out, t, m, dur, v) => { const c = G.ctx, s = c.createBufferSource(); s.buffer = pluckBuf(c, m, bright, decay, len);
  const g = gainAt(c, v*.55), lp = filt(c, 'lowpass', tone); s.connect(lp); lp.connect(g); g.connect(out); s.start(t); s.stop(t + Math.min(len, dur + 1.2)); track('music', s, t + Math.min(len, dur + 1.2)); };
const blown = (main, mix, breath, att) => (G, out, t, m, dur, v) => { const c = G.ctx, f = hz(m), end = t + dur, g = gainAt(c, 0);
  const a = osc(c, main, f, t, end + .4), b = osc(c, 'sine', f*2, t, end + .4), bg = gainAt(c, mix); G.vib.connect(a.detune); a.connect(g); b.connect(bg); bg.connect(g);
  env(g.gain, t, att, v*.32, .2, v*.26, end, .25); g.connect(out); track('music', a, end + .4);
  if (breath){ const n = c.createBufferSource(); n.buffer = noise(c, 'white'); const bp = filt(c, 'bandpass', f*2, 4), ng = gainAt(c, 0); n.connect(bp); bp.connect(ng); ng.connect(out);
    env(ng.gain, t, .02, v*breath, .06, 0, t + .08, .05); n.start(t); n.stop(t + .2); } };
const bowed = (tone, att) => (G, out, t, m, dur, v) => { const c = G.ctx, f = hz(m), end = t + dur, o = osc(c, 'sawtooth', f, t, end + .5), lp = filt(c, 'lowpass', tone, .7), g = gainAt(c, 0);
  G.vib.connect(o.detune); o.connect(lp); lp.connect(g); env(g.gain, t, att, v*.2, .3, v*.16, end, .3); g.connect(out); track('music', o, end + .5); };
const reed = (G, out, t, m, dur, v) => { const c = G.ctx, f = hz(m), end = t + dur, o = osc(c, 'sawtooth', f, t, end + .3), bp = filt(c, 'bandpass', f*2.5, 1.4), lp = filt(c, 'lowpass', 2600), g = gainAt(c, 0);
  o.connect(bp); bp.connect(lp); lp.connect(g); env(g.gain, t, .05, v*.42, .2, v*.34, end, .18); g.connect(out); track('music', o, end + .3); };
const held = (type, det, tone, att, rel, k) => (G, out, t, m, dur, v) => { const c = G.ctx, f = hz(m), end = t + dur, lp = filt(c, 'lowpass', tone, .6), g = gainAt(c, 0);
  let first = null; for (const d of det){ const o = osc(c, type, f, t, end + rel + .1); o.detune.value = d; o.connect(lp); first = first || o; }
  if (type === 'sawtooth'){ const pk = filt(c, 'peaking', 820, 2); pk.gain.value = 6; lp.connect(pk); pk.connect(g); } else lp.connect(g);
  env(g.gain, t, att, v*k, .5, v*k*.85, end, rel); g.connect(out); track('music', first, end + rel + .1); };
const struck = (parts, gains, decay, k) => (G, out, t, m, dur, v) => { const c = G.ctx, f = hz(m), g = gainAt(c, v*k); g.connect(out); let first = null;
  parts.forEach((p, i) => { const o = osc(c, 'sine', f*p, t, t + decay*1.2), og = gainAt(c, 0); og.gain.setValueAtTime(gains[i], t); og.gain.setTargetAtTime(0, t + .002, decay*(1 - i*.18)/4); o.connect(og); og.connect(g); first = first || o; });
  track('music', first, t + decay*1.2); };
const drum = (f0, f1, len, nf, nk, k) => (G, out, t, m, dur, v) => { const c = G.ctx, o = osc(c, 'sine', f0, t, t + len + .05), g = gainAt(c, 0);
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len*.8); o.connect(g); g.gain.setValueAtTime(v*k, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); g.connect(out);
  const n = c.createBufferSource(); n.buffer = noise(c, 'white'); const nf2 = filt(c, nf > 1500 ? 'highpass' : 'lowpass', nf), ng = gainAt(c, v*nk); ng.gain.setTargetAtTime(0, t, .02);
  n.connect(nf2); nf2.connect(ng); ng.connect(out); n.start(t); n.stop(t + .12); track('music', o, t + len + .05); };

export const INST = {
  lute: pluck(.55, .996, 3000, 1.4), harp: pluck(.8, .9975, 4200, 1.8), dulcimer: pluck(.95, .994, 5200, 1.1), cittern: pluck(.7, .993, 3600, 1),
  flute: blown('sine', .12, .05, .09), recorder: blown('triangle', .06, .07, .05), shawm: reed, fiddle: bowed(2000, .1), viol: bowed(1100, .25),
  choir: held('triangle', [-8, 0, 7], 1300, .9, 1.6, .11), organ: held('triangle', [0, 1200], 1800, .3, .8, .2), hum: held('triangle', [-5, 5], 520, 1.2, 2, .14),
  horn: held('triangle', [0, 4], 900, .18, .6, .22),
  bell: struck([1, 2.76, 5.4, 8.93], [1, .55, .28, .14], 2.6, .22), chime: struck([1, 3.01, 4.17], [1, .4, .2], 1.4, .16), gong: struck([1, 1.004, 2.1, 3.3], [1, .9, .3, .12], 5, .2),
  anvil: struck([1, 2.41, 3.93, 5.3], [1, .7, .45, .3], .6, .14), drip: struck([1, 2.2], [1, .3], .25, .12),
  tabor: drum(190, 95, .14, 2400, .25, .5), bodhran: drum(120, 48, .32, 700, .12, .8), heart: drum(70, 40, .22, 300, .05, .9),
  /* (music after 407: the cello, the strings' short bowing and the kettle drum, recorded in audio/samples.js; these are
     their stand-ins until the recordings are in) */
  cello: bowed(800, .22), spic: (G, out, t, m, dur, v) => bowed(1400, .01)(G, out, t, m, Math.min(dur, .16), v*1.1), timpani: drum(95, 62, .9, 300, .08, 1),
};
export const INST_KINDS = Object.keys(INST);

/* ---- the drone under a score: one or two notes held, a slow breath in its filter; started and let go with the score ---- */
const DRONES = {reed: ['triangle', 1.6, 1300], organ: ['triangle', 0, 1100], hum: ['sine', 0, 480], deep: ['triangle', 0, 260], pipes: ['triangle', 1.2, 900], strings: ['triangle', 0, 800]};      /* (warmer, 14 Nov: no buzzing saws under the score) */
export const DRONE_KINDS = Object.keys(DRONES);
export function drone(G, out, kind, notes, lvl, t){ const c = G.ctx, D = DRONES[kind] || DRONES.hum, g = gainAt(c, 0), lp = filt(c, 'lowpass', D[2], .5), lfo = osc(c, 'sine', .07, t, t + 3600), lg = gainAt(c, D[2]*.35), oscs = [];
  lfo.connect(lg); lg.connect(lp.frequency); lp.connect(g); g.connect(out);
  for (const m of notes){ const o = osc(c, D[0], hz(m), t, t + 3600); o.detune.value = (oscs.length % 2 ? 6 : -4); if (D[1]){ const bp = filt(c, 'bandpass', hz(m)*D[1]*2, 1.2); o.connect(bp); bp.connect(lp); } else o.connect(lp); oscs.push(o); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 4);
  return {g, stop(at){ g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(g.gain.value, at); g.gain.linearRampToValueAtTime(0, at + 2.5); for (const o of oscs.concat(lfo)) try { o.stop(at + 2.7); } catch (e) {} }}; }

/* ---- the effects: (G, out, t, v, o), each sounding once; o carries what it needs (an element, a ground, a rarity) ---- */
function burst(G, out, t, v, type, f, q, len, sweepTo){ const c = G.ctx, n = c.createBufferSource(); n.buffer = noise(c, 'white'); n.playbackRate.value = .8 + (hashT(t) % 40)/100;
  const bf = filt(c, type, f, q), g = gainAt(c, 0); n.connect(bf); bf.connect(g); g.connect(out);
  if (sweepTo) bf.frequency.exponentialRampToValueAtTime(sweepTo, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  n.start(t, (hashT(t) % 90)/100); n.stop(t + len + .02); return n; }
const hashT = t => Math.floor(t*997) >>> 0;
function tone(G, out, t, v, type, f, len, to){ const c = G.ctx, o = osc(c, type, f, t, t + len + .02), g = gainAt(c, 0); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g); g.connect(out); return o; }      /* (a softer onset: no click, 14 Nov) */
function ring(G, out, t, v, f, parts, len){ let first = null; parts.forEach((p, i) => { const o = tone(G, out, t + i*.001, v/(1 + i*1.4), 'sine', f*p, len*(1 - i*.15)); first = first || o; }); return first; }
const ELEM_FX = {
  fire: (G, out, t, v) => { burst(G, out, t, v*.9, 'lowpass', 400, .8, .55, 2200); return burst(G, out, t + .05, v*.5, 'bandpass', 1800, .7, .4); },
  frost: (G, out, t, v) => { burst(G, out, t, v*.4, 'highpass', 5000, .7, .35); return ring(G, out, t, v*.5, 1760 + hashT(t) % 300, [1, 2.3, 3.9], .7); },
  storm: (G, out, t, v) => { burst(G, out, t, v*1.1, 'highpass', 1200, .5, .18); return tone(G, out, t, v*.7, 'triangle', 70, .35, 40); },
  holy: (G, out, t, v) => { [0, 4, 7].forEach((s, i) => ring(G, out, t + i*.05, v*.32, hz(79 + s), [1, 2.76], 1.1)); return tone(G, out, t, v*.05, 'sine', hz(67), .9); },
  arcane: (G, out, t, v) => { const o = tone(G, out, t, v*.45, 'sine', 600, .45, 1500); tone(G, out, t, v*.25, 'triangle', 900, .4, 380); return o; },
  shadow: (G, out, t, v) => { burst(G, out, t, v*.6, 'lowpass', 900, 1, .5, 180); return tone(G, out, t, v*.4, 'triangle', 110, .55, 55); },
  fel: (G, out, t, v) => { for (let i = 0; i < 4; i++) tone(G, out, t + i*.06, v*.3, 'sine', 300 + (hashT(t + i) % 400), .08, 180); return burst(G, out, t, v*.4, 'bandpass', 700, 2, .4); },
  nature: (G, out, t, v) => { burst(G, out, t, v*.5, 'bandpass', 2200, 1.5, .4, 900); return ring(G, out, t + .04, v*.25, 990, [1, 1.5], .5); },
  earth: (G, out, t, v) => { tone(G, out, t, v*.9, 'sine', 80, .4, 38); return burst(G, out, t, v*.6, 'lowpass', 500, .7, .45); },
  wind: (G, out, t, v) => burst(G, out, t, v*.7, 'bandpass', 600, 1.2, .5, 2400),
  steel: (G, out, t, v) => { burst(G, out, t, v*.5, 'highpass', 3000, .7, .1); return ring(G, out, t, v*.4, 2300, [1, 2.71, 4.1], .35); },
  blood: (G, out, t, v) => { tone(G, out, t, v*.6, 'sine', 90, .2, 50); return tone(G, out, t + .22, v*.5, 'sine', 85, .2, 48); },
  poison: (G, out, t, v) => burst(G, out, t, v*.6, 'bandpass', 3000, 3, .5, 1200),
  song: (G, out, t, v) => { [0, 3, 7, 12].forEach((s, i) => tone(G, out, t + i*.07, v*.2, 'triangle', hz(72 + s), .35)); return null; },
  void: (G, out, t, v) => { tone(G, out, t, v*.5, 'sine', 55, .7, 110); return burst(G, out, t, v*.4, 'bandpass', 300, 4, .6, 90); },
  moon: (G, out, t, v) => ring(G, out, t, v*.4, 1320, [1, 1.5, 2.01], 1),
  spirit: (G, out, t, v) => { burst(G, out, t, v*.35, 'bandpass', 1400, 6, .7, 700); return tone(G, out, t, v*.25, 'sine', 880, .7, 660); },
  soul: (G, out, t, v) => { burst(G, out, t, v*.4, 'bandpass', 500, 5, .6, 1300); return tone(G, out, t, v*.25, 'sine', 330, .6, 495); },
  dawn: (G, out, t, v) => { [0, 7, 12].forEach((s, i) => ring(G, out, t + i*.06, v*.28, hz(76 + s), [1, 2.01], .9)); return null; },
};
export const ELEMENTS = Object.keys(ELEM_FX);
const STEP = {stone: ['bandpass', 1900, 2.5, .05, .5], cobble: ['bandpass', 1300, 2, .06, .55], wood: ['lowpass', 700, 1, .07, .7], grass: ['highpass', 2600, .7, .09, .28],
  dirt: ['bandpass', 900, 1.2, .07, .45], snow: ['bandpass', 2800, 1.4, .12, .4], mud: ['lowpass', 420, 2, .11, .6], wet: ['bandpass', 1500, 3, .08, .45], sand: ['highpass', 1800, .8, .1, .3]};
export const GROUNDS = Object.keys(STEP);
const BLADE = {slash: [3600, 900, .14, 1], stab: [4200, 1800, .08, .8], over: [2400, 500, .2, 1.2], dual: [4000, 1400, .09, .8], smash: [900, 160, .22, 1.3], bash: [1400, 400, .1, 1.1], bite: [1800, 700, .1, .9], claw: [2600, 1000, .1, .8], roar: [500, 220, .5, 1.1]};
export const BLOWS = Object.keys(BLADE);
const RAR = {rar: [[0, 7], .5], epi: [[0, 4, 7], .6], exa: [[0, 5, 9, 12], .68], leg: [[0, 4, 7, 12], .75], anc: [[0, 3, 7, 10, 14], .8]};

export const FX = {
  blow: (G, out, t, v, o) => { const B = BLADE[o.style] || BLADE.slash; const n = burst(G, out, t, v*.6*B[3], 'bandpass', B[0], 1.1, B[2], B[1]);
    if (o.hit && (o.style === 'slash' || o.style === 'stab' || o.style === 'over' || o.style === 'dual')) ring(G, out, t + .03, v*.18, 2600 + hashT(t) % 900, [1, 2.4], .18);
    if (o.style === 'smash' || o.style === 'over' || o.style === 'bash') tone(G, out, t + .02, v*.5, 'sine', 110, .16, 50); return n; },
  hit: (G, out, t, v, o) => { const n = burst(G, out, t, v*(o.crit ? .8 : .5), 'lowpass', o.blocked ? 2400 : 900, .8, o.crit ? .16 : .1); if (o.blocked) ring(G, out, t, v*.3, 1900, [1, 2.6], .25); return n; },
  bow: (G, out, t, v) => { const c = G.ctx, s = c.createBufferSource(); s.buffer = pluckBuf(c, 52, .9, .985, .4); const g = gainAt(c, v*.6); s.connect(g); g.connect(out); s.start(t); s.stop(t + .4);
    burst(G, out, t + .04, v*.25, 'highpass', 3500, .7, .18, 6000); return s; },
  arrow: (G, out, t, v) => burst(G, out, t, v*.4, 'bandpass', 2600, 2, .06),
  spell: (G, out, t, v, o) => { if (o.big >= 3){ const w = o.big >= 4 ? .46 : .34; tone(G, out, t + w, v*.7, 'sine', 70, .6, 34); burst(G, out, t + w, v*.6, 'lowpass', 180, .6, o.big >= 4 ? 1.4 : .9, 50); }      // a great cast's boom as its first strike lands (view/grandfx.js GRAND.windup)
    return (ELEM_FX[o.el] || ELEM_FX.arcane)(G, out, t, v, o); },
  heal: (G, out, t, v) => { [0, 4, 7, 12].forEach((s, i) => ring(G, out, t + i*.08, v*.2, hz(76 + s), [1, 2.01], .8)); return null; },
  step: (G, out, t, v, o) => { const S = STEP[o.ground] || STEP.stone; const n = burst(G, out, t, v*S[4], S[0], S[1], S[2], S[3]); if (o.ground === 'wood') tone(G, out, t, v*.25, 'sine', 160, .06, 90); return n; },
  thud: (G, out, t, v) => { tone(G, out, t, v*.8, 'sine', 90, .25, 40); return burst(G, out, t, v*.4, 'lowpass', 400, .8, .2); },
  trap: (G, out, t, v) => { burst(G, out, t, v*.6, 'highpass', 3000, 1, .04); return tone(G, out, t + .03, v*.5, 'square', 700, .08, 200); },
  coins: (G, out, t, v) => { let f = null; for (let i = 0; i < 6; i++){ const k = (hashT(t + i*.37) % 1000)/1000; f = ring(G, out, t + i*.045 + k*.03, v*.22, 3200 + k*2400, [1, 1.52], .12); } return f; },
  levelup: (G, out, t, v) => { [0, 4, 7, 12, 16].forEach((s, i) => ring(G, out, t + i*.09, v*.3, hz(72 + s), [1, 2.76, 5.4], 1.2)); return null; },
  loot: (G, out, t, v, o) => { const R = RAR[o.rar] || RAR.rar; R[0].forEach((s, i) => ring(G, out, t + i*.11, v*R[1]*.4, hz(79 + s), [1, 2.76, 5.4], 1.4));
    if (o.rar === 'leg' || o.rar === 'anc') burst(G, out, t, v*.25, 'highpass', 6000, .7, 1.2); return null; },
  door: (G, out, t, v) => { const c = G.ctx, o = osc(c, 'sawtooth', 95, t, t + .5), bp = filt(c, 'bandpass', 600, 6), g = gainAt(c, 0); o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(130, t + .2); o.frequency.linearRampToValueAtTime(80, t + .45);
    o.connect(bp); bp.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v*.25, t + .05); g.gain.linearRampToValueAtTime(0, t + .45); g.connect(out); tone(G, out, t + .48, v*.5, 'sine', 80, .18, 45); return o; },
  horn: (G, out, t, v, o) => { const f = o && o.side ? 165 : 196; tone(G, out, t, v*.34, 'triangle', f, .4); tone(G, out, t, v*.1, 'sawtooth', f*1.003, .36); tone(G, out, t + .34, v*.12, 'sawtooth', f*1.5, .8); return tone(G, out, t + .34, v*.4, 'triangle', f*1.498, .9); },
  anvil: (G, out, t, v) => ring(G, out, t, v*.45, 820 + hashT(t) % 120, [1, 2.41, 3.93, 5.3], .8),
  thunder: (G, out, t, v) => { burst(G, out, t, v*.9, 'lowpass', 220, .6, 2.4, 60); return burst(G, out, t + .05, v*.5, 'lowpass', 900, .5, .5, 120); },
  bell: (G, out, t, v) => ring(G, out, t, v*.4, 523 + hashT(t) % 60, [1, 2.76, 5.4, 8.93], 2.4),
  /* a horn on the road: a low call and the same again a fifth up, breath in it, long enough to be listened to; near, their own answer to it */
  horn: (G, out, t, v, o) => { const c = G.ctx, near = o && o.near, L = near ? [[0, .5, 196], [.55, 1.1, 294]] : [[0, 1.1, 147], [1.25, 1.9, 220]]; let last = null; for (const [at, len, f] of L) for (const k of [1, 2.003]){ const s = osc(c, 'sawtooth', f*k*.94, t + at, t + at + len + .3), lp = filt(c, 'lowpass', near ? 1300 : 720, .8), g = gainAt(c, 0);
      s.frequency.linearRampToValueAtTime(f*k, t + at + .12); s.connect(lp); lp.connect(g); g.connect(out); g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(v*(k > 1 ? .1 : .26), t + at + .14); g.gain.setValueAtTime(v*(k > 1 ? .08 : .22), t + at + len*.7); g.gain.linearRampToValueAtTime(0, t + at + len + .25); last = s; } return last; },
  chirp: (G, out, t, v) => { const f = 2600 + hashT(t) % 1600; tone(G, out, t, v*.12, 'sine', f, .07, f*1.4); return tone(G, out, t + .1, v*.1, 'sine', f*1.1, .06, f*.8); },
  crackle: (G, out, t, v) => burst(G, out, t, v*.35, 'highpass', 2500 + hashT(t) % 2500, 1, .02),
  voice: (G, out, t, v) => { const c = G.ctx, f = 140 + hashT(t) % 140, o = osc(c, 'sawtooth', f, t, t + .4), bp = filt(c, 'bandpass', 600 + hashT(t*3) % 900, 5), g = gainAt(c, 0); o.frequency.linearRampToValueAtTime(f*(.85 + (hashT(t*7) % 30)/100), t + .3);
    o.connect(bp); bp.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v*.12, t + .04); g.gain.linearRampToValueAtTime(0, t + .32); g.connect(out); return o; },
  tap: (G, out, t, v) => tone(G, out, t, v*.12, 'sine', 1250, .035, 900),
  page: (G, out, t, v) => burst(G, out, t, v*.12, 'highpass', 3500, .7, .07, 6000),
  /* the interface's own small sounds (the owner, 14 Dec: "what happens when i tap something, it's all just not polished"):
     soft and short, under the effects' switch and volume like every other (audio/sound.js soundUi) */
  coin: (G, out, t, v) => { const f = 2900 + hashT(t) % 700; return ring(G, out, t, v*.2, f, [1, 1.52], .16); },      // one coin landing in the purse or the basket
  open: (G, out, t, v) => { burst(G, out, t, v*.08, 'bandpass', 1400, 1.2, .12, 3200); return tone(G, out, t + .01, v*.07, 'sine', 520, .11, 760); },      // a card or sheet coming up: a soft rising slide
  close: (G, out, t, v) => { burst(G, out, t, v*.07, 'bandpass', 2600, 1.2, .1, 1100); return tone(G, out, t, v*.06, 'sine', 700, .1, 470); },      // and going down
  denied: (G, out, t, v) => { tone(G, out, t, v*.16, 'triangle', 190, .09, 150); return tone(G, out, t + .11, v*.14, 'triangle', 160, .12, 120); },      // two low soft knocks: it cannot be done
};
export const FX_KINDS = Object.keys(FX);
/* an effect sounded where it is: a little quieter by distance, panned left or right, under the bus's cap */
export function sound(G, kind, t, v, o, at){ const R = FX[kind]; if (!R || !G) return false; if (!room('fx')){ A.dropped++; return false; }
  const c = G.ctx; let out = G.fx; if (at && c.createStereoPanner && at.pan){ const p = c.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, at.pan)); p.connect(G.fx); out = p; }
  const src = R(G, out, t, v, o || {}); A.played[kind] = (A.played[kind] || 0) + 1;
  track('fx', src, t + (kind === 'horn' ? 3.4 : kind === 'thunder' ? 2.6 : kind === 'levelup' || kind === 'loot' || kind === 'bell' ? 1.6 : .8));
  return true; }
