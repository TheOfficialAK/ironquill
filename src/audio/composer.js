/* The score played (iq-m5-283): a spec (audio/scores.js) made into music a bar at a time, scheduled ahead in one small
   batch every few tenths of a second, never every frame.
   - Seeded by the place: the place's own motif (four to six notes) is the tune, and each bar's choices (the chord's
     colour, the motif turned, inverted, moved or thinned, the bed's figure, a bell) come from a hash of the place and
     the bar, so the same place sounds like itself but never loops plainly.
   - In sections of eight bars: everything, the bed alone, the tune alone, or near silence (the drone and a bell), drawn
     by the hash and the score's air, so it breathes and never wears.
   - A fight is played on the same score: a drum by the danger, the bed quicker, louder as it worsens (setDanger).
   - Each score has its own gain, so the next fades in over the last (audio/sound.js cross-fades).
   Music after 407:
   - The tune is written, not drawn: the place's own sixteen bars (audio/tunes.js makeTune), or the guild's theme in the
     Quarter and on the start page; the harmony follows the tune (a chord of the score's progression that holds the
     bar's main note). On its returns it is coloured a little: a grace note, an octave, a fragment in the quieter sections.
   - Played on recorded instruments (audio/samples.js) once the score's whole kit is in, on the synth until then.
   - A fight builds in layers with the danger: kettle drums, then the strings' short bowing driving underneath, then the
     horns and the cellos doubling the tune; and it ends on a fanfare or a lament (sting). */
import { A, SOUND, hashOf, seeded, guard, room, setEcho } from './engine.js';
import { INST, drone } from './voices.js';
import { MODES } from './scores.js';
import { makeTune, themeFor, WIN, LOSS } from './tunes.js';
import { wantKit, kitReady, recorded, playRec } from './samples.js';
const LAYERS = ['timpani', 'spic', 'horn', 'cello'];      /* a fight's layers */
const REC_DRONE = {organ: 'organ', strings: 'cello', deep: 'cello'};      /* the drones a recording can hold */
/* the instruments a score needs (its kit) */
export function kitOf(sp, key){ const k = new Set(); for (const part of [sp.bed, sp.lead, sp.pad, sp.bells, sp.perc]) if (part && part.inst) k.add(part.inst);
  if (sp.drone && REC_DRONE[sp.drone[0]]) k.add(REC_DRONE[sp.drone[0]]); if (sp.fight || /fight|lair:/.test(key || '')) LAYERS.forEach(i => k.add(i)); return [...k]; }

const SECTIONS = [['full', 4], ['bed', 3], ['tune', 2], ['quiet', 1]];
export class Player {
  constructor(G, key, spec, out){ this.G = G; this.key = key; this.sp = spec; this.seed = hashOf(key.replace(/:(day|night|fight)$/, ''));
    this.gain = G.ctx.createGain(); this.gain.gain.value = 0; this.gain.connect(out || G.musicSend); this.bar = 0; this.at = null; this.danger = 0; this.dz = 0;
    this.scale = MODES[spec.mode] || MODES.dorian; this.motif = makeMotif(this.seed, this.scale.length); this.drone = null; this.notes = 0;
    this.rgain = G.ctx.createGain(); this.rgain.gain.value = 0; this.rgain.connect(G.recSend || out || G.musicSend);
    const theme = /^(start|quarter:)/.test(key), tn = theme ? {meter: spec.meter, parts: [themeFor(spec.meter)]} : makeTune(this.seed, this.scale.length, spec.meter);
    this.tune = []; let b = 0; for (const p of tn.parts) for (const q of p){ this.tune.push({st: q.st, len: q.len, at: b}); b += q.len; } this.tuneBeats = b; this.theme = theme;
    this.kit = kitOf(spec, key); this.rec = false; guard(() => wantKit(this.kit)); }
  start(t, fade){ const g = this.gain.gain; g.setValueAtTime(0, t); g.linearRampToValueAtTime(1, t + (fade || SOUND.fade)); guard(() => { const r = this.rgain.gain; r.setValueAtTime(0, t); r.linearRampToValueAtTime(1, t + (fade || SOUND.fade)); }); this.at = t + .05; setEcho(this.G, this.sp.echo, t);
    const D = this.sp.drone; if (D) this.drone = drone(this.G, this.gain, D[0], D[1].map(d => this.pitch(d, -12)), D[2], t); }
  stop(t, fade){ const f = fade || SOUND.fade; for (const gn of [this.gain, this.rgain]) guard(() => { const g = gn.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + f); });
    if (this.drone) this.drone.stop(t); this.done = t + f + .1; setTimeout(() => guard(() => { this.gain.disconnect(); this.rgain.disconnect(); }), (f + 3)*1000); }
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
    // the recordings: taken up at a four-bar line once the whole kit is in (a score never mixes the two mid-phrase)
    if (!this.rec && bar % 4 === 0 && !A.offline && guard(() => kitReady(this.kit), false)){ this.rec = true; if (this.drone && this.drone.g && REC_DRONE[sp.drone[0]]) guard(() => this.drone.g.gain.setTargetAtTime(0, t0, 1.5)); }
    if (this.rec && sp.drone && REC_DRONE[sp.drone[0]] && bar % 4 === 0) for (const d of sp.drone[1]) this.note(REC_DRONE[sp.drone[0]], t0, this.pitch(d, -12), beat*meter*4 + .6, sp.drone[2]*5);
    // the section: by the hash and the score's air (more air, more quiet sections); a fight never goes quiet
    let kind = 'full'; { const w = SECTIONS.map(([k, x]) => [k, k === 'quiet' ? x*(.4 + 1.6*sp.air)*(this.dz > .2 ? 0 : 1) : k === 'full' ? x*(1.3 - sp.air) : x]), tot = w.reduce((a, q) => a + q[1], 0); let u = rs()*tot; for (const [k, x] of w){ if ((u -= x) <= 0){ kind = k; break; } } }
    if (sec === 0){ if (kind === 'quiet') kind = 'full'; if (bar < 2) kind = sp.bed ? 'bed' : 'tune'; }      /* (a score begins softly, and never with its near silence) */
    const prog = sp.prog, idx = Math.floor(bar/sp.half) % prog.length; let deg = prog[idx];
    // the tune's notes in this bar, and the chord that holds its main note (the harmony follows the written tune)
    const tb = ((bar*meter) % this.tuneBeats + this.tuneBeats) % this.tuneBeats, here = this.tune.filter(q => q.at >= tb - 1e-6 && q.at < tb + meter - 1e-6), seven = this.scale.length === 7;
    if (seven && here.length){ const main = here.reduce((a, q) => q.len > a.len ? q : a, here[0]), m7 = ((main.st % 7) + 7) % 7, holds = d => [d, d + 2, d + 4].some(x => x % 7 === m7);
      if (!holds(deg)) deg = [0, 3, 4, 5, 1, 2, 6].find(holds) ?? deg; }
    else if (r() < .18) deg = (deg + (r() < .5 ? 2 : 5)) % 7;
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
    // the tune: the written bars, whole in the full and tune sections, a fragment in the bed's; on a return an
    // ornament now and then (a grace note from above), and in the climbing phrase now and then an octave up
    const turn = Math.floor((bar*meter)/this.tuneBeats), frag = kind === 'bed', play = kind === 'full' || kind === 'tune' || (frag && rs() < .5);
    if (sp.lead && play){ const L = sp.lead, up = !this.theme && turn % 2 === 1 && tb >= this.tuneBeats/2 && tb < this.tuneBeats*.75 && rs() < .35 ? 7 : 0;
      for (const q of here){ const at = t0 + (q.at - tb)*beat, len = q.len*beat; if (frag && q.at - tb >= meter/2) break;
        const m = this.pitch(q.st + up, L.oct || 0), v = L.lvl*(.88 + r()*.2)*(q.at === tb ? 1.08 : 1);
        if (turn > 0 && q.len >= 1 && r() < .14 + .1*sp.air){ this.note(L.inst, at, this.pitch(q.st + up + 1, L.oct || 0), Math.min(.12, len*.2), v*.7); this.note(L.inst, at + Math.min(.12, len*.2), m, len*.9 - .12, v); }
        else this.note(L.inst, at, m, len*.94, v); }
      if (D > .7) for (const q of here) this.layer('cello', t0 + (q.at - tb)*beat, this.pitch(q.st, -12), q.len*beat*.9, .32*D); }
    // the pad: the chord held over bars; bells now and then
    if (sp.pad && kind !== 'quiet' && bar % sp.pad.bars === 0) chord.forEach(c => this.note(sp.pad.inst, t0, this.pitch(c, 0), beat*meter*sp.pad.bars*.96, sp.pad.lvl));
    if (sp.bells && r() < sp.bells.p*(kind === 'quiet' ? 1.5 : 1)) this.note(sp.bells.inst, t0 + beat*Math.floor(r()*meter), this.pitch(chord[Math.floor(r()*3)], sp.bells.inst === 'drip' ? 24 + Math.floor(r()*2)*7 : 12), 2, sp.bells.lvl);
    // the drum: its own pattern, by half beats; under a fight it comes in with the danger and fills as it rises
    const P = sp.perc; if (P && (kind !== 'quiet' || sp.fight)){ const pat = P.pat, step = beat*meter/pat.length, k = sp.fight ? .35 + .9*D : 1;
      if (!sp.fight || D > .08) for (let i = 0; i < pat.length; i++){ const ch = pat[i]; if (ch === '.' && !(sp.fight && D > .6 && i % 2 === 0 && r() < .5)) continue;
        this.note(P.inst, t0 + i*step, this.pitch(0, P.inst === 'anvil' ? 24 : 0), step, P.lvl*k*(ch === 'x' ? 1 : .6)); } }
    // a fight's layers, by the danger: kettle drums, then the strings driving underneath, then the horns
    if (sp.fight || /fight|lair/.test(this.key)){
      if (D > .25){ this.layer('timpani', t0, this.pitch(deg, -24), beat*2, .55*D, 1); if (D > .6) this.layer('timpani', t0 + beat*Math.ceil(meter/2), this.pitch(deg + 4, -24), beat*2, .4*D, 2); }
      if (D > .45){ const steps = meter*2, dt = beat/2; for (let i = 0; i < steps; i++) this.layer('spic', t0 + i*dt, this.pitch(i % 4 === 2 ? deg + 4 : deg, -12), dt*.8, (.22 + .3*D)*(i % 2 ? .75 : 1)); }
      if (D > .7 && bar % 2 === 0) [deg, deg + 4].forEach((c, j) => this.layer('horn', t0 + j*.02, this.pitch(c, -12), beat*meter*2*.95, .3 + .25*D)); }
  }
  /* the end of a fight, over the score that follows: a fanfare (the theme's close on the fiddle, horns under, the harp's
     run, a bell) or a lament (the cellos falling, a gong). Always on the recordings if they are in, else the synth. */
  sting(kind, t){ const win = kind === 'win', ph = win ? WIN : LOSS, beat = win ? .26 : .5, was = this.rec; this.rec = this.rec || guard(() => kitReady(['fiddle', 'horn', 'harp', 'cello', 'gong', 'bell']), false);
    let at = t; for (const q of ph){ this.note(win ? 'fiddle' : 'cello', at, this.pitch(q.st, win ? 0 : -12), q.len*beat*.95, win ? .62 : .55); at += q.len*beat; }
    if (win){ [0, 4].forEach(d => this.note('horn', t, this.pitch(d, -12), at - t, .42)); [0, 2, 4, 7, 9, 11].forEach((d, i) => this.note('harp', t + i*.07, this.pitch(d, 0), 1.6, .4)); this.note('bell', at - 2.5*beat, this.pitch(0, 12), 3, .35); }
    else { this.note('gong', at - 3*beat, 0, 4, .45); this.note('timpani', t, this.pitch(0, -24), 2, .4); }
    this.rec = was || this.rec && kitReady(this.kit); }
  /* a fight's layer: played only with room to spare, so the tune and the drums are never the notes that give way */
  layer(inst, t, midi, dur, v, k){ if (room('music', (this.rec ? SOUND.recMax : SOUND.musicMax) - 8)) this.note(inst, t, midi, dur, v, k); }
  note(inst, t, midi, dur, v, k){ if (v <= 0) return; if (!room('music', this.rec ? SOUND.recMax : 0)){ A.dropped++; return; } const lv = Math.min(1, v);
    if (this.rec && recorded(inst) && guard(() => playRec(this.G, this.rgain, inst, t, midi, dur, lv, {k}), false)){ this.notes++; A.notes++; return; }
    const I = INST[inst]; if (!I) return; this.notes++; A.notes++; I(this.G, this.gain, t, midi, dur, lv); }
}
/* the place's own motif: four to six notes, steps and the odd leap within an octave, lengths that fill two bars */
export function makeMotif(seed, n){ const r = seeded(hashOf(seed, 'motif')), k = 4 + Math.floor(r()*3), out = []; let st = 0;
  for (let i = 0; i < k; i++){ const mv = r(); st += mv < .35 ? 1 : mv < .6 ? -1 : mv < .75 ? 2 : mv < .88 ? -2 : (r() < .5 ? 4 : -3); st = Math.max(-3, Math.min(n + 1, st));
    out.push({st, len: [.5, 1, 1, 1.5, 2][Math.floor(r()*5)]}); }
  return out; }
