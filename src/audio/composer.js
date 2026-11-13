/* The score played (iq-m5-283): a spec (audio/scores.js) made into music a bar at a time, scheduled ahead in one small
   batch every few tenths of a second, never every frame.
   - Seeded by the place: the place's own motif (four to six notes) is the tune, and each bar's choices (the chord's
     colour, the motif turned, inverted, moved or thinned, the bed's figure, a bell) come from a hash of the place and
     the bar, so the same place sounds like itself but never loops plainly.
   - In sections of eight bars: everything, the bed alone, the tune alone, or near silence (the drone and a bell), drawn
     by the hash and the score's air, so it breathes and never wears.
   - A fight is played on the same score: a drum by the danger, the bed quicker, louder as it worsens (setDanger).
   - Each score has its own gain, so the next fades in over the last (audio/sound.js cross-fades). */
import { A, SOUND, hashOf, seeded, guard, room, setEcho } from './engine.js';
import { INST, drone } from './voices.js';
import { MODES } from './scores.js';

const SECTIONS = [['full', 4], ['bed', 3], ['tune', 2], ['quiet', 1]];
export class Player {
  constructor(G, key, spec, out){ this.G = G; this.key = key; this.sp = spec; this.seed = hashOf(key.replace(/:(day|night|fight)$/, ''));
    this.gain = G.ctx.createGain(); this.gain.gain.value = 0; this.gain.connect(out || G.musicSend); this.bar = 0; this.at = null; this.danger = 0; this.dz = 0;
    this.scale = MODES[spec.mode] || MODES.dorian; this.motif = makeMotif(this.seed, this.scale.length); this.drone = null; this.notes = 0; }
  start(t, fade){ const g = this.gain.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + (fade || SOUND.fade)); this.at = t + .05; setEcho(this.G, this.sp.echo, t);
    const D = this.sp.drone; if (D) this.drone = drone(this.G, this.gain, D[0], D[1].map(d => this.pitch(d, -12)), D[2], t); }
  stop(t, fade){ const g = this.gain.gain, f = fade || SOUND.fade; guard(() => { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + f); });
    if (this.drone) this.drone.stop(t); this.done = t + f + .1; setTimeout(() => guard(() => this.gain.disconnect()), (f + 3)*1000); }
  setDanger(d){ this.danger = Math.max(0, Math.min(1, d || 0)); }
  /* a scale degree (0 the root; past the scale's length an octave up) to MIDI */
  pitch(deg, oct){ const n = this.scale.length, o = Math.floor(deg/n), i = ((deg % n) + n) % n; return this.sp.root + (oct || 0) + 12*o + this.scale[i]; }
  beatLen(){ return 60/(this.sp.bpm*(1 + .18*this.dz)); }
  /* the bars up to `until`, from where the last batch left off */
  schedule(until){ if (this.done || this.at == null) return; this.dz += (this.danger - this.dz)*.35;
    let n = 0; while (this.at < until && n < 8){ const len = this.beatLen()*this.sp.meter; guard(() => this.playBar(this.bar, this.at, this.beatLen())); this.at += len; this.bar++; n++; } }
  /* the bars up to `until` let pass unplayed (under the screensaver), so the score picks up where the clock is */
  skip(until){ if (this.done || this.at == null) return; let n = 0; while (this.at < until && n < 4000){ this.at += this.beatLen()*this.sp.meter; this.bar++; n++; } }
  playBar(bar, t0, beat){ const sp = this.sp, r = seeded(hashOf(this.seed, bar)), sec = Math.floor(bar/8), rs = seeded(hashOf(this.seed, 's', sec)), meter = sp.meter;
    // the section: by the hash and the score's air (more air, more quiet sections); a fight never goes quiet
    let kind = 'full'; { const w = SECTIONS.map(([k, x]) => [k, k === 'quiet' ? x*(.4 + 1.6*sp.air)*(this.dz > .2 ? 0 : 1) : k === 'full' ? x*(1.3 - sp.air) : x]), tot = w.reduce((a, q) => a + q[1], 0); let u = rs()*tot; for (const [k, x] of w){ if ((u -= x) <= 0){ kind = k; break; } } }
    if (sec === 0){ if (kind === 'quiet') kind = 'full'; if (bar < 2) kind = sp.bed ? 'bed' : 'tune'; }      /* (a score begins softly, and never with its near silence) */
    const prog = sp.prog, idx = Math.floor(bar/sp.half) % prog.length; let deg = prog[idx]; if (r() < .18) deg = (deg + (r() < .5 ? 2 : 5)) % 7;
    const chord = [deg, deg + 2, deg + 4], D = this.dz;
    // the bed: its figure by its kind, notes a beat by its rate (a fight's quicker)
    if (sp.bed && kind === 'quiet' && r() < .7){ const B = sp.bed; this.note(B.inst, t0, this.pitch(deg, (B.oct || 0)), beat*meter, B.lvl*.6); }      /* (near silence keeps one soft note a bar) */
    if (sp.bed && kind !== 'tune' && kind !== 'quiet'){ const B = sp.bed, rate = B.rate*(1 + (D > .35 ? 1 : 0)), steps = Math.max(1, Math.round(meter*rate)), dt = beat*meter/steps, oct = B.oct || 0, fig = Math.floor(rs()*4);
      for (let i = 0; i < steps; i++){ const tt = t0 + i*dt;
        if (B.kind === 'strum'){ if (i % Math.max(1, Math.round(steps/(meter > 3 ? 2 : 1))) === 0) chord.forEach((c, j) => this.note(B.inst, tt + j*.028, this.pitch(c, oct), beat*1.6, B.lvl*(i ? .75 : 1))); continue; }
        if (B.kind === 'pulse'){ this.note(B.inst, tt, this.pitch(i % 2 ? deg + 4 : deg, oct - (i % 2 ? 0 : 12)), dt*1.2, B.lvl*(i ? .7 : 1)); continue; }
        if (B.kind === 'broken' && r() < .18 + sp.air*.25 && i) continue;
        const order = [[0, 1, 2, 1], [0, 2, 1, 2], [2, 1, 0, 1], [0, 1, 2, 3]][fig], c = order[i % 4], p = c === 3 ? deg + 7 : chord[c];
        this.note(B.inst, tt, this.pitch(p, oct), dt*2, B.lvl*(i ? .78 : 1)); } }
    // the tune: the motif turned to the chord, now and then inverted, run backwards, moved up or thinned
    if (sp.lead && (kind === 'full' || kind === 'tune' || (kind === 'bed' && r() < .4)) && !(bar % 2 && r() < .2)){ const L = sp.lead, inv = rs() < .25, back = rs() < .2, lift = rs() < .3 ? 2 : 0;
      let at = t0, room = beat*meter*2, m = back ? this.motif.slice().reverse() : this.motif;
      for (const q of m){ if (room <= .01) break; const len = Math.min(room, q.len*beat); if (r() > L.rest*(1 - .4*D)){ const st = (inv ? -q.st : q.st) + (r() < L.leap ? (r() < .5 ? 4 : -3) : 0);
          this.note(L.inst, at, this.pitch(deg + lift + st, L.oct || 0), len*.92, L.lvl*(.85 + r()*.3)); }
        at += len; room -= len; } }
    // the pad: the chord held over bars; bells now and then
    if (sp.pad && kind !== 'quiet' && bar % sp.pad.bars === 0) chord.forEach(c => this.note(sp.pad.inst, t0, this.pitch(c, 0), beat*meter*sp.pad.bars*.96, sp.pad.lvl));
    if (sp.bells && r() < sp.bells.p*(kind === 'quiet' ? 1.5 : 1)) this.note(sp.bells.inst, t0 + beat*Math.floor(r()*meter), this.pitch(chord[Math.floor(r()*3)], sp.bells.inst === 'drip' ? 24 + Math.floor(r()*2)*7 : 12), 2, sp.bells.lvl);
    // the drum: its own pattern, by half beats; under a fight it comes in with the danger and fills as it rises
    const P = sp.perc; if (P && (kind !== 'quiet' || sp.fight)){ const pat = P.pat, step = beat*meter/pat.length, k = sp.fight ? .35 + .9*D : 1;
      if (!sp.fight || D > .08) for (let i = 0; i < pat.length; i++){ const ch = pat[i]; if (ch === '.' && !(sp.fight && D > .6 && i % 2 === 0 && r() < .5)) continue;
        this.note(P.inst, t0 + i*step, this.pitch(0, P.inst === 'anvil' ? 24 : 0), step, P.lvl*k*(ch === 'x' ? 1 : .6)); } }
  }
  note(inst, t, midi, dur, v){ const I = INST[inst]; if (!I || v <= 0) return; if (!room('music')){ A.dropped++; return; } this.notes++; A.notes++; I(this.G, this.gain, t, midi, dur, Math.min(1, v)); }
}
/* the place's own motif: four to six notes, steps and the odd leap within an octave, lengths that fill two bars */
export function makeMotif(seed, n){ const r = seeded(hashOf(seed, 'motif')), k = 4 + Math.floor(r()*3), out = []; let st = 0;
  for (let i = 0; i < k; i++){ const mv = r(); st += mv < .35 ? 1 : mv < .6 ? -1 : mv < .75 ? 2 : mv < .88 ? -2 : (r() < .5 ? 4 : -3); st = Math.max(-3, Math.min(n + 1, st));
    out.push({st, len: [.5, 1, 1, 1.5, 2][Math.floor(r()*5)]}); }
  return out; }
