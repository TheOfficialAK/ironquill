/* What is on a hero in a fight, for the dungeon's party panel: every buff and debuff the run already keeps on the hero,
   read only (view only, nothing in the sim changes). effectsOf(run, h) -> [{key, side, name, left, whole, from, sid}],
   newest last; FX the kinds with their plain words (a tip each, FX_TIPS); drawFx draws an effect's icon (a skill's own
   icon where a skill gave it, else a small hand-drawn one in the same style) in a gold frame for a buff, red for a debuff,
   the time left a thin bar along its bottom, a pip for one that lasts the whole floor or contract. */
import { skillOf } from '../sim/skills.js';
import { VIRTUES } from '../sim/stress.js';
import { MODS } from '../sim/ladder.js';
import { calledOf } from '../sim/tactics.js';
import { CLASS_TUNE } from '../sim/run.js';
import { drawIcon, hasIcon } from './skillicons.js';

const B = 'buff', D = 'debuff';
/* every kind: side, name, what it does, how it comes or goes (its tip's HOW), the icon's art and ramp */
export const FX = {
  dmg:      [B, 'Strength', 'Hits harder while it lasts.', 'From a skill or a rallying cry; it wears off by itself.', 'sword', 'gold'],
  armour:   [B, 'Armoured', 'Takes less from every blow.', 'From a guarding skill; it wears off by itself.', 'shield', 'steel'],
  dr:       [B, 'Braced', 'Takes less harm from every blow.', 'From a skill that braces the party; it wears off by itself.', 'brace', 'steel'],
  aspd:     [B, 'Quickened', 'Strikes and casts faster.', 'From a skill or a battle song; it wears off by itself.', 'boots', 'sky'],
  cdr:      [B, 'Focused', 'Skills come back sooner.', 'From a skill; it wears off by itself.', 'glass', 'sky'],
  crit:     [B, 'Keen', 'More blows land as critical hits.', 'From a skill; it wears off by itself.', 'target', 'gold'],
  heal:     [B, 'Blessed hands', 'Every heal mends more.', 'From a skill; it wears off by itself.', 'drop', 'green'],
  hp:       [B, 'Hardened', 'More health while it lasts.', 'From a skill; it wears off by itself.', 'heart', 'rose'],
  leech:    [B, 'Life drinking', 'Draws back health from the harm it deals.', 'From a skill; it wears off by itself.', 'fang', 'rose'],
  song:     [B, "A bard's verse", 'A verse lifts the party while it rings.', 'A bard in the party sings one verse after another; stay near.', 'note', 'violet'],
  rush:     [B, 'Battle rush', 'Quicker for a few seconds after a kill.', 'A legendary power on worn gear; it comes with a kill.', 'bolt', 'gold'],
  ward:     [B, 'Ward', 'A shield of light soaks the next harm.', 'From a healer, a power or a skill; it breaks when spent or fades.', 'ward', 'sky'],
  aura:     [B, "Paladin's aura", 'Takes less harm standing near a paladin.', 'Stay within a few paces of a paladin who is on their feet.', 'sun', 'gold'],
  virtue:   [B, 'Courage found', 'A virtue found at the breaking point lifts the hero.', 'Found at a check of nerve; it lasts the rest of the contract.', 'star', 'gold'],
  rally:    [B, 'Rallying', "The Guild Master's voice is steadying a shaken hero.", 'Stay near Brann while shaken; the fear passes.', 'banner', 'gold'],
  mend:     [B, 'Mending', 'Health comes back a little at a time.', 'From a healer\'s skill; it runs its course.', 'cross', 'green'],
  wind:     [B, 'Second wind', 'Health comes back a little at a time after a close call.', 'A piece of gear with Second wind; it comes when badly hurt.', 'lung', 'green'],
  hidden:   [B, 'Unseen', 'Foes lose sight of the hero for a moment.', 'A rogue\'s skill; it ends with the next blow or soon after.', 'eye', 'violet'],
  deathless:[B, 'Deathless', 'Cannot fall while it lasts.', 'From a rare skill; it wears off by itself.', 'skull', 'gold'],
  rampart:  [B, 'Rampart', 'Holds the line against every blow.', "A knight's skill; it wears off by itself.", 'tower', 'steel'],
  fed:      [B, 'Breaking bread', 'Mends at the full pace while the party rests.', 'Bread in the pack, eaten at a breather.', 'loaf', 'gold'],
  burn:     [D, 'Burning', 'Fire eats at the hero for a few seconds.', 'A blow from a fiery foe; it burns out, or a healer puts it out.', 'flame', 'fire'],
  poison:   [D, 'Poisoned', 'Venom does harm a little at a time.', 'A venomous foe\'s blow; it runs its course, or a healer clears it.', 'vial', 'venom'],
  chill:    [D, 'Chilled', 'Slowed by cold or a web: moves and strikes slower.', 'A frost foe\'s blow, a web or a cold gust; it thaws in a moment.', 'flake', 'ice'],
  stun:     [D, 'Stunned', 'Cannot act until it passes.', 'A heavy blow or a foe\'s move; it passes by itself.', 'stars', 'gold'],
  dim:      [D, 'Ash in the eyes', 'Blows may go wide.', 'Caught in ash or smoke; it clears by itself.', 'blind', 'ash'],
  shaken:   [D, 'Shaken', 'Blows a tenth weaker, slower to act and to follow the plan.', 'Stress at the breaking point; it passes at the next camp or with a rallying voice.', 'zig', 'violet'],
  cursed:   [D, 'Cursed halls', 'Every healing on this floor does a fifth less.', 'A curse on the whole floor; it lifts on the next one.', 'sigil', 'violet'],
  sick:     [D, 'Sickness', 'In a rot-cloaked foe\'s fog: healed only half as much.', 'Step out of the green fog round the foe, or bring it down.', 'skullg', 'venom'],
  rot:      [D, 'Grave rot', 'Rots the hero a little at a time and may spread to friends.', 'A master\'s move; it runs its course, or a healer clears it.', 'spot', 'venom'],
  marked:   [D, 'Marked', 'A master has called its servants onto this hero.', 'A master or lieutenant calls it; it ends when the call does.', 'mark', 'fire'],
  bleed:    [D, 'Bleeding', 'Loses health a little at a time.', 'A foe\'s blow; it runs its course.', 'blood', 'fire'],
  hex:      [D, 'Hexed', 'A foe\'s curse does harm a little at a time.', 'A foe\'s curse; it runs its course.', 'sigil', 'violet'],
  hungry:   [D, 'Hungry', 'No bread at this breather: mends slower and grumbles.', 'Carry more bread in the pack.', 'bowl', 'ash'],
};
export const FX_TIPS = Object.fromEntries(Object.entries(FX).map(([k, f]) => ['fx:' + k, {title: f[1], what: f[2], forWhat: f[0] === B ? 'A help on the hero, shown on the party panel in a gold frame.' : 'A harm on the hero, shown on the party panel in a red frame.', how: f[3]}]));

const nameOf = id => { try { return (skillOf(id) || {}).name; } catch (e) { return null; } };
/* a hero's view memory: when each effect was first seen (newest last) and how long it had then (the bar's full width) */
const MEM = new WeakMap();
export function effectsOf(run, h){
  const t = run.t, out = [], add = (key, left, o) => out.push(Object.assign({key, side: FX[key][0], name: FX[key][1], left, whole: left == null}, o || {}));
  const hero = id => { const o = run.heroes.find(q => q.id === id); return o ? o.name.split(' ')[0] : null; };
  if (h.dead || h.grave) return out;
  for (const b of h.buffs || []){ if (!(b.until > t)) continue; const left = b.until - t;
    if (b.pwHaste) add('rush', left, {from: 'a power on worn gear'});
    else if (b.song) add('song', left, {from: (run.heroes.find(q => q.cls === 'bard' && q.alive) || {}).name || 'a bard', tag: b.k});
    else if (FX[b.k]) add(b.k, left, b.sid ? {sid: b.sid, name: nameOf(b.sid) || FX[b.k][1], from: nameOf(b.sid) ? 'the skill ' + nameOf(b.sid) : null} : {from: 'a skill'}); }
  if (h.ward > 0) add('ward', h.wardT > 0 ? h.wardT : null, {from: 'a ward from a friend'});
  { let best = null; for (const p of run.heroes) if (p !== h && p.cls === 'paladin' && p.alive && !p.downed && Math.hypot(p.x - h.x, p.y - h.y) < CLASS_TUNE.aura.r) best = p;
    if (h.cls === 'paladin' && h.alive && !h.downed) best = best || h; if (best) add('aura', null, {from: best.name}); }
  if (h.virtue) add('virtue', null, {name: (VIRTUES[h.virtue] || [])[0] || FX.virtue[1], from: 'the hero\'s own nerve'});
  if (h.shaken && h.rallyT > 0) add('rally', null, {from: 'Brann'});
  for (const d of h.dots || []) if (d.until > t && d.hps) add(d.wind ? 'wind' : 'mend', d.until - t, {from: d.wind ? 'Second wind on worn gear' : hero(d.src) || 'a healer'});
  if (h.hidden > t) add('hidden', h.hidden - t, {from: 'a rogue\'s skill'});
  if (h.deathless > t) add('deathless', h.deathless - t, {from: 'a rare skill'});
  if (h.rampart > t) add('rampart', h.rampart - t, {from: 'a knight\'s skill'});
  if (run.busy && run.busy.kind === 'camp' && !h.downed) add(run.busy.hungry ? 'hungry' : 'fed', null, {from: run.busy.hungry ? 'an empty bread sack' : 'the pack\'s bread'});
  // debuffs
  if (h.burn && h.burn.t > 0) add('burn', h.burn.t, {from: 'a fiery foe'});
  if (h.poison && h.poison.t > 0) add('poison', h.poison.t, {from: 'a venomous foe'});
  if (h.chill > 0) add('chill', h.chill, {from: 'cold or a web'});
  if (h.stunT > t) add('stun', h.stunT - t, {from: 'a heavy blow'});
  if (h.dimT > t) add('dim', h.dimT - t, {from: 'ash on the air'});
  if (h.shaken) add('shaken', null, {from: 'stress at the breaking point'});
  if (run.lad && (run.lad.mods || [run.lad.mod]).includes('cursed') && MODS.cursed) add('cursed', null, {from: 'an old curse on the floor'});
  if ((h.rotAura || 0) > t) add('sick', null, {from: 'a rot-cloaked foe'});
  if (h.rot && h.rot.t > 0) add('rot', h.rot.t, {from: 'a master\'s Grave Rot'});
  for (const f of run.foes || []) if (f.alive && f.team === 1 && calledOf(run, f, [h])){ const c = run.tac.mcalls[f.id]; add('marked', c.until - t, {from: f.name || 'a master'}); break; }
  for (const d of h.dots || []) if (d.until > t && d.dps) add(d.curse ? 'hex' : 'bleed', d.until - t, {from: 'a foe'});
  // newest last, by when the view first saw each; its bar measured against how long it had then
  let M = MEM.get(h); if (!M){ M = {}; MEM.set(h, M); }
  const now = {}; for (const e of out){ const id = e.key + (e.sid || '') + (e.tag || ''); e.id = id; const m = M[id];
    if (!m || (e.left != null && e.left > m.max + .3)) M[id] = {at: t + out.indexOf(e)*1e-6, max: e.left || 0};
    now[id] = 1; e.max = M[id].max; e.at = M[id].at; }
  for (const id of Object.keys(M)) if (!now[id]) delete M[id];
  return out.sort((a, b) => a.at - b.at);
}
export const leftWord = e => e.left == null ? (['virtue', 'shaken'].includes(e.key) ? 'the rest of the contract' : ['cursed'].includes(e.key) ? 'the whole floor' : 'while it holds') : e.left >= 60 ? `${Math.round(e.left/60)} min left` : `${Math.max(1, Math.round(e.left))}s left`;
export const fxTip = e => ({title: e.name, what: FX[e.key][2], forWhat: [e.from ? 'From ' + e.from + '.' : '', leftWord(e)[0].toUpperCase() + leftWord(e).slice(1) + '.'].filter(Boolean).join(' '), how: FX[e.key][3]});
/* the list of all of a hero's effects, on the shared tip card, a line each with its icon */
export const fxListTip = (h, list) => ({title: `${h.name.split(' ')[0].toUpperCase()}: WHAT IS ON THEM`, what: list.length ? 'Gold frames help the hero; red frames harm them.' : 'Nothing at the moment.',
  list: list.map(e => ({ic: (g, x, y) => drawFx(g, e, x, y, 1), name: e.name, text: `${FX[e.key][2]} ${e.from ? 'From ' + e.from + '. ' : ''}${leftWord(e)[0].toUpperCase() + leftWord(e).slice(1)}.`, col: e.side === B ? '#f2c55e' : '#ff9a8a'}))});

/* ------------------------------------------------------------------ the icons: 8 x 8, banded, a coloured outline */
const RAMP = {gold: ['#4a2e10', '#8a5a1c', '#d09a34', '#f6cc58', '#fff0b0'], steel: ['#1e2430', '#4a5468', '#8090a8', '#c0ccdc', '#f0f4fa'],
  sky: ['#122a48', '#2a5a90', '#4a90d8', '#8ac4f6', '#e0f2ff'], green: ['#12301a', '#2a6a30', '#4aaa4a', '#8ae07a', '#e0ffd0'],
  rose: ['#3a1018', '#7a2030', '#c03a48', '#ee6a6a', '#ffd0d0'], violet: ['#24123a', '#4a2a78', '#7a4ab8', '#b088e8', '#f0e0ff'],
  fire: ['#3a1008', '#8a2a10', '#d85a1a', '#f6a03a', '#fff0a0'], venom: ['#1a2a08', '#3a5a12', '#6a9a1a', '#a8d040', '#eaffa0'],
  ice: ['#102a3a', '#2a6080', '#5aa8c8', '#a0e0f0', '#f0ffff'], ash: ['#181818', '#3a3a40', '#686870', '#a0a0a8', '#e0e0e4']};
const ART = {
  sword:  ['......o.', '.....o4o', '....o3o.', '...o3o..', 'oo.o3o..', '.o2o2...', '..o2o...', '.o1oo...'],
  shield: ['.oooooo.', 'o344432o', 'o343332o', 'o333322o', 'o233221o', '.o2221o.', '..o21o..', '...oo...'],
  brace:  ['oo....oo', 'o3o..o3o', '.o3oo3o.', '..o33o..', '..o32o..', '.o2oo2o.', 'o2o..o1o', 'oo....oo'],
  boots:  ['..ooo...', '..o3o...', '..o3o...', '..o3o.oo', '..o33o2o', '.o3332o.', 'o3322o..', 'oooooo..'],
  glass:  ['oooooooo', '.o4443o.', '..o43o..', '...oo...', '...oo...', '..o23o..', '.o2233o.', 'oooooooo'],
  target: ['..oooo..', '.o3333o.', 'o3oooo3o', 'o3o44o3o', 'o3o44o3o', 'o3oooo3o', '.o3333o.', '..oooo..'],
  drop:   ['...oo...', '..o43o..', '..o32o..', '.o3332o.', 'o332221o', 'o322221o', '.o2211o.', '..oooo..'],
  heart:  ['.oo..oo.', 'o43oo32o', 'o333322o', 'o333221o', '.o3221o.', '..o21o..', '...oo...', '........'],
  fang:   ['oooooooo', 'o333333o', '.o3oo3o.', '.o4o.o4o', '..o...o.', '........', '..oo..oo', '..o1..o1'],
  note:   ['...ooooo', '...o433o', '...o3oo3', '...o3..o', '.ooo3...', 'o443o...', 'o333o...', '.ooo....'],
  bolt:   ['....ooo.', '...o43o.', '..o43o..', '.o4333oo', 'oo3334o.', '..o34o..', '.o33o...', '.ooo....'],
  ward:   ['..oooo..', '.o4444o.', 'o4....4o', 'o3....3o', 'o3....3o', '.o2..2o.', '..o22o..', '...oo...'],
  sun:    ['o..oo..o', '.o.44.o.', '..o44o..', 'o4o44o4o', 'o4o44o4o', '..o44o..', '.o.44.o.', 'o..oo..o'],
  star:   ['...oo...', '...44...', 'oo4444oo', '.o3443o.', '..o33o..', '.o3oo3o.', '.o3..3o.', 'oo....oo'],
  banner: ['oooooooo', 'o443333o', 'o433322o', 'o332221o', 'o3o..o1o', 'oo....oo', 'o.......', 'o.......'],
  cross:  ['..oooo..', '..o43o..', 'ooo43ooo', 'o444333o', 'o333222o', 'ooo32ooo', '..o21o..', '..oooo..'],
  lung:   ['..o..o..', '..o..o..', '.o3oo3o.', 'o434o33o', 'o333o32o', 'o332o22o', 'o221o21o', '.oo..oo.'],
  eye:    ['........', '..oooo..', '.o3333o.', 'o33oo33o', 'o3o..o3o', '.o3333o.', '..oooo..', '........'],
  skull:  ['.oooooo.', 'o444443o', 'o4oo3oo3', 'o4oo3oo3', 'o333333o', '.o3o3o3.', '.o3333o.', '..oooo..'],
  tower:  ['o.o.o.o.', 'oooooooo', 'o433332o', 'o4o33o2o', 'o433332o', 'o332o21o', 'o32o.o1o', 'oooooooo'],
  loaf:   ['........', '..oooo..', '.o4443o.', 'o44o4o3o', 'o3o3o32o', 'o333322o', '.o22221o', '..oooo..'],
  flame:  ['...o....', '..o3o...', '..o43o..', '.o343o.o', '.o3443o3', 'o344432o', 'o334332o', '.o2222o.'],
  vial:   ['..oooo..', '...oo...', '..o44o..', '.o3443o.', 'o333332o', 'o322221o', 'o221111o', '.oooooo.'],
  flake:  ['4..4..4.', '.4.4.4..', '..434...', '4433344.', '..434...', '.4.4.4..', '4..4..4.', '........'],
  stars:  ['.o....o.', 'o4o..o3o', '.o.oo.o.', '...44...', '..o44o..', '.o.oo.o.', 'o3o..o4o', '.o....o.'],
  blind:  ['........', '.oooooo.', 'o333333o', 'o3oooo3o', 'oo1111oo', '.o1111o.', '..oooo..', '........'],
  zig:    ['o......o', '.o....o.', 'o.o..o.o', '.o.oo.o.', 'o..44..o', '.oo..oo.', '........', '........'],
  sigil:  ['...oo...', '..o44o..', '.o4oo4o.', 'o4o33o4o', 'o4o33o4o', '.o4oo4o.', '..o44o..', '...oo...'],
  skullg: ['.oooooo.', 'o333332o', 'o3oo2oo2', 'o3oo2oo2', 'o222221o', '.o2o2o2.', '.o2222o.', '..oooo..'],
  spot:   ['.oo..oo.', 'o33oo32o', 'o3oo3o2o', '.o.o32o.', '.oo332o.', 'o32oo2o.', 'o21o.oo.', '.oo.....'],
  mark:   ['...oo...', '..o44o..', 'ooo44ooo', 'o44oo44o', 'o44oo44o', 'ooo44ooo', '..o44o..', '...oo...'],
  blood:  ['...o....', '..o3o...', '..o3o...', '.o343o..', '.o333o.o', 'o33322oo', 'o32221o.', '.oooo...'],
  bowl:   ['........', '........', 'oooooooo', 'o111111o', 'o322223o', '.o3333o.', '..oooo..', '........'],
};
const CV = new Map();
function artCanvas(name, ramp){ const k = name + '|' + ramp; let c = CV.get(k); if (c) return c;
  const A = ART[name], R = RAMP[ramp]; c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d');
  A.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = ch === 'o' ? R[0] : R[+ch]; x.fillRect(i, j, 1, 1); }));
  CV.set(k, c); return c; }
/* an effect's icon at (x, y), 12 x 12: the frame by side, the art, the time left along its bottom (a pip when it holds) */
export const FX_SIZE = 12;
export function drawFx(g, e, x, y, s){ const S = FX_SIZE*(s || 1), f = FX[e.key], buff = e.side === B;
  g.fillStyle = buff ? '#8a6a20' : '#8a2a22'; g.fillRect(x, y, S, S); g.fillStyle = '#121018'; g.fillRect(x + 1, y + 1, S - 2, S - 2);
  g.fillStyle = buff ? '#f2c55e' : '#e8584a'; g.fillRect(x, y, S, 1); g.fillRect(x, y, 1, S); g.fillRect(x + S - 1, y, 1, S);
  if (!(e.sid && hasIcon(e.sid) && drawIcon(g, e.sid, x + 1, y + 1, 2*(S - 2)/24))) g.drawImage(artCanvas(f[4], f[5]), x + 2, y + 2, S - 4, S - 4);
  if (e.left == null || !(e.max > 0)){ g.fillStyle = buff ? '#f6cc58' : '#ff7a6a'; g.fillRect(x + S - 3, y + S - 3, 2, 2); }
  else { g.fillStyle = '#121018'; g.fillRect(x, y + S - 1, S, 1); g.fillStyle = buff ? '#f6cc58' : '#ff7a6a'; g.fillRect(x, y + S - 1, Math.max(1, Math.round(S*Math.min(1, e.left/e.max))), 1); } }
