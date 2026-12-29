/* How the people of the road come to a meeting, and how they go on after it (the user, 28 Dec: "people walk from left to
   right to start the event, always the same movements in a different skin"). A scene that is no fight is seen only on the
   road walked with them (view/roadwalk.js), where its people used to stand at the spot till the Company came, and were gone
   the moment it was over. Here each has a way that suits them: come along the road the other way, overtaken, running up from
   behind, across the fields, sat resting, at their work, run down to fetch somebody, or at heel. After it they go on along
   the road, back to what they were at, or stay. View only: what the scene settled, its words and its time are untouched
   (its people are only somewhere else till it needs them), and nothing is written to the guild. */
import { hashSeed } from '../sim/rng.js';
import { standBack, countryOf } from './standclear.js';

/* cells: how far off somebody comes from, by way; how near the Company is when who sits or works leaves off; the pace of
   somebody on foot, at a run, and the most anyone is given to be there in time */
export const MEET = {on: 9, over: 6, behind: 15, trail: 6, side: [8, 7, 6, 5], rest: [3.2, 2.5, 4], near: 5.5, walk: 1.05, run: 2.5, most: 3.2, slow: .6};
/* a way: {k: how, w: those it is for (all), p: what each is at till then, a: what they do after, hold: they stay there till
   the scene itself calls them}. after: on (along the road the other way), ahead (the same way as the Company, slower), fast
   (the same way, quicker), back (to where they were, and at it again), stay, heel. */
const on = o => Object.assign({k: 'on', a: 'on'}, o), over = o => Object.assign({k: 'over', a: 'ahead'}, o), behind = o => Object.assign({k: 'behind', a: 'on'}, o), side = o => Object.assign({k: 'side', a: 'back'}, o), rest = o => Object.assign({k: 'rest', p: ['sit'], a: 'back'}, o), work = o => Object.assign({k: 'work', a: 'stay'}, o), fetch = o => Object.assign({k: 'fetch', a: 'stay'}, o);
export const WAYS = {
  pedlar: [on(), over(), rest({p: ['eatsit'], a: 'on'}), behind(), side({a: 'on'})],
  lost: [side({hold: 1, up: 1, p: ['look'], a: 'ahead'}), side({hold: 1, up: 0, p: ['look'], a: 'ahead'}), rest({hold: 1, a: 'ahead'})],
  rivals: [on({hold: 1}), behind({hold: 1, a: 'fast', turn: 1, pace: 1.9}), over({hold: 1, turn: 1, pace: .8}), side({hold: 1, x: 23, a: 'on'})],
  book: [side({p: ['readsit']}), work({p: ['readsit'], a: 'back'}), behind({a: 'back'}), on({a: 'back'}), rest({p: ['readsit']})],
  mud: [work({p: ['haul']}), rest({a: 'stay'}), fetch(), side({p: ['hoist'], a: 'stay'})],
  pilgrims: [over({hold: 1}), {k: 'trail', hold: 1, a: 'ahead'}, side({hold: 1, x: 3, up: 1, L: [5, 4], p: ['pray'], a: 'ahead'}), rest({hold: 1, x: 6, p: ['sit', 'eatsit', 'sit', 'sipsit'], a: 'ahead'})],
  wedding: [work({p: ['dance', 'dance', 'play', 'cheer', 'raise']}), on(), side({a: 'on'})],
  players: [work({p: ['bow', 'point', 'cheer']}), on(), over(), rest({p: ['eatsit', 'readsit', 'sipsit']}), side({a: 'on'})],
  courier: [on({pace: .8}), over({a: 'stay'}), rest({w: [0], a: 'stay'}), work({w: [0], p: ['kneel']})],
  hunter: [side({w: [0], a: 'stay'}), work({w: [0], p: ['warmsit']}), on({w: [0], a: 'stay'})],
  seer: [work({p: ['sit'], a: 'back'}), on({pace: .8}), over(), rest()],
  oldsoldier: [work({p: ['pipesit'], a: 'back'}), on({pace: .85}), side({p: ['sack']}), rest({p: ['pipesit']})],
  dog: [side({hold: 1, up: 1, a: 'heel'}), side({hold: 1, up: 0, a: 'heel'}), {k: 'trail', hold: 1, a: 'heel'}],
  shoe: [work({w: [1], p: ['hoist']}), on({w: [1]}), side({w: [1], p: ['chop']})],
  shelter: [work({p: ['eatsit', 'sit', 'sit']}), fetch({w: [0]}), side({w: [0], p: ['sack'], a: 'stay'}), work({p: ['stir', 'warm', 'sit']})],
  master: [work({p: ['warmsit']}), side({p: ['chop'], a: 'stay'}), work({p: ['mallet']}), on({a: 'stay'})],
  rivalcamp: [work({p: ['sipsit', 'dicesit']}), side({w: [1], p: ['chop'], a: 'stay'}), work({p: ['look', 'warmsit']}), fetch({w: [0]})],
  bridgemend: [work({p: ['mallet', 'saw']}), work({p: ['haul', 'mallet']}), fetch({w: [0]}), rest({w: [1], p: ['eatsit']})],
  'arc:v_roots': [side({p: ['chop']}), on({a: 'back'}), fetch(), work({p: ['look']})],
  'arc:f_debt': [work({p: ['mend']}), rest({p: ['sipsit'], a: 'stay'}), fetch()],
  'arc:house_ashcombe': [on({hold: 1}), over({hold: 1}), {k: 'trail', hold: 1, a: 'ahead'}, side({hold: 1, x: 9, up: 1, a: 'on'})],
  'arc:rival_feud': [on({a: 'stay'}), side({a: 'back'}), work({p: ['look', 'eatsit', 'look']}), behind({a: 'stay'})]};
/* a word as they come, by who comes and how; most say nothing till they are there (private, never quoted) */
const HAIL = {
  'pedlar:behind': ['Wait! Wait there a moment!', 'You with the long legs! Slow down for a poor trader!', 'Hold up! This pack was not made for running!', 'Hey! You will be sorry if you miss this!', 'Stop a moment! I have been after you since the bend!'],
  'pedlar:side': ['Stay there! I will come round the wet part!', 'Customers! Do not move, I am coming down!', 'Is that the road? Good. Wait for me!'],
  'book:behind': ['Not so fast. I have something of yours.', 'You walk as if the road were running out.', 'Stop. No, truly, stop. I am old.'],
  'mud:fetch': ['Oh, thank goodness. This way, it is stuck fast!', 'Somebody at last! Have you strong backs?', 'Can you spare a hand? It is just along here!', 'Four of you! Four! Come on, before it sinks!'],
  'mud:side': ['Do not go past! I was only looking for a pole!', 'Over here! I am coming, I am coming!'],
  'shelter:fetch': ['You will catch your deaths! Come in with us!', 'There is a roof, just here! Come on!', 'We saw you from the door. Come in, come in!'],
  'bridgemend:fetch': ['Slowly there! It is not ready for boots yet!', 'Hold on! Let me walk you past the bad end.', 'Mind the edge! Follow me, I know which stones are sound.'],
  'arc:v_roots:fetch': ['You! Come and look at this, will you?', 'Tell me I am not seeing things. Come and look.'],
  'arc:f_debt:fetch': ['There you are. The boat is this way.', 'Mind your feet. The dry bit is where I walk.'],
  'shoe:side': ['I heard her from up there! Hold on, I am coming!', 'That is a loose shoe if ever I heard one!'],
  'shoe:on': ['Do not ride her on that! Let me look!'],
  'oldsoldier:side': ['Company! Good. Wait for an old man.', 'Stand easy! I will be down directly.'],
  'hunter:side': ['There is more meat here than I can eat!', 'Go on, sit down by it! I will be right with you.']};
const LAST = {any: ''}, CHOSEN = new WeakMap();

const free = (d, x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return x > 1 && x < d.W - 1 && y > 2 && y < d.H - 2 && d.tiles[i] === 1 && !d.block[i] && !(d.stream && d.fk[i] === 4); };
/* open ground all the way between two spots, a body's width */
const clear = (d, a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L*3); for (let i = 0; i <= n; i++){ const x = a[0] + (b[0] - a[0])*i/n, y = a[1] + (b[1] - a[1])*i/n; if (!free(d, x, y) || !free(d, x + .35, y) || !free(d, x, y + .35)) return false; } return true; };
/* a spot off the road to come from, across the screen: up to the right or down to the left; null when the ground won't have it */
function offSpot(d, c, up, L, taken){ for (const r of L) for (const t of [0, .5, -.5, 1, -1]){ const s = up ? -1 : 1, p = [c[0] + t*r*.6, c[1] + s*r]; if (clear(d, p, c) && taken.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 1.1)) return p; } return null; }

/* The way this meeting begins: the same however often the road is laid again under it, never the last this kind had, nor the
   last anybody had. sr: the scene as built, S: its stretch, road: the road's middle; only who and where, nothing moved yet */
export function meetWay(e, sr, S, d, road){ const L = WAYS[e.id]; sr.meet = null; if (!L || !sr.npcs.length) return null; const cast = sr.npcs.slice(), h = hashSeed('meet', sr.seed || 0, e.id, Math.round((e.scene.o.seed || 0) % 1e6)); let at = CHOSEN.get(e), tries = at != null ? [at] : L.map((_, i) => (i + h) % L.length);
  if (at == null){ const fresh = i => (LAST[e.id] !== i) + (LAST.any !== L[i].k); tries.sort((a, b) => fresh(b) - fresh(a)); tries = tries.filter(i => LAST[e.id] !== i || L.length < 2); }
  for (const i of tries){ const M = lay(L[i], cast, sr, S, d, road, h); if (!M) continue; if (at == null){ CHOSEN.set(e, i); LAST[e.id] = i; LAST.any = L[i].k; } sr.meet = {id: e.id, way: L[i], i, men: M, h}; standBack(d, M.filter(m => m.home).flatMap(m => [m.home, [m.home[0] + .4, m.home[1] + .4]]), countryOf(e.scene.o.land || {})); sr.scene.poses = true; if (L[i].turn) sr.scene.beats = sr.scene.beats.map(b => b[0] === 'npc' && b[2] === 'start' ? ['npc', b[1], 'end'] : b); wait(sr, 400, 0); return sr.meet; }
  return null; }
function lay(W, cast, sr, S, d, road, h){ const X = S.spots.start[0], out = [], taken = [], up = W.up != null ? W.up : h >> 4 & 1, who = cast.map((w, i) => i).filter(i => !W.w || W.w.includes(i)), c = who.reduce((s, i) => [s[0] + cast[i].x/who.length, s[1] + cast[i].y/who.length], [0, 0]);
  for (const [n, i] of who.entries()){ const w = cast[i], to = [w.x, w.y], p = W.p ? W.p[n % W.p.length] : null, m = {w, to, pose: p, k: W.k, pace: W.pace || 0, at: null}, row = n % 2 ? .75 : -.35, back = n*.95;
    const lane = (x, s) => [x, road(x) + s + row*.8];
    if (W.k === 'on'){ const x0 = Math.max(to[0], X + 16) + MEET.on + back; m.at = g => lane(x0 + g*.9, .3); m.walk = 1; }
    else if (W.k === 'over'){ const x0 = X + MEET.over + 1.5 - back; m.at = g => lane(x0 - g*MEET.slow, .1); m.walk = 1; }
    else if (W.k === 'trail'){ const x0 = X - MEET.trail - back; m.at = g => lane(x0 - g - Math.max(0, g - 16)*.7, .1); m.walk = 1; }      /* (come up from far behind) */
    else if (W.k === 'behind'){ const x0 = X - MEET.behind - back; m.at = () => lane(x0, .2); m.hidden = 1; }
    else if (W.k === 'work' || W.k === 'fetch'){ m.at = () => to; }
    else { const a = W.x ? [X + W.x, road(X + W.x)] : W.hold ? S.spots.mid : c, q = W.k === 'side' ? offSpot(d, a, up, W.L || MEET.side, taken) : offSpot(d, a, h >> 5 & 1, MEET.rest, taken) || offSpot(d, a, !(h >> 5 & 1), MEET.rest, taken); if (!q) return null; taken.push(q); m.at = () => q; m.home = q; }
    if (W.hold) m.hold = 1; out.push(m); }
  return out; }

/* before it begins: gap is how many cells the Company still has to go, s the seconds passed. Set straight where they are, so
   it matters to nobody how often it is asked */
export function wait(sr, gap, s){ const M = sr.meet; if (!M || M.begun) return; for (const m of M.men){ const w = m.w, [x, y] = m.at(gap); w.px = s > 0 ? w.x : x; w.py = s > 0 ? w.y : y; w.x = x; w.y = y; w.hidden = !!m.hidden || x < 2 || x > sr.d.W - 2; if (m.walk) w.facing = m.k === 'on' ? -1 : 1; else { w.anim.work = m.pose || 0; w.facing = gap < 14 && !m.pose ? -1 : m.face || (m.face = hashSeed(M.h, x*10 | 0) % 2 ? 1 : -1); } } }
/* one step of the scene's own time, before the scene takes it (sim/run.js sceneStep walks whoever has somewhere to go) */
export function meetStep(sr){ const M = sr.meet; if (!M) return; const H = sr.heroes.filter(h => !h.downed), lead = H.reduce((a, h) => h.x > a.x ? h : a, H[0] || sr.heroes[0]); aside(sr, H, lead); if (M.over) return;
  if (!M.begun){ wait(sr, 0, 0); M.begun = 1; const b = HAIL[M.id + ':' + M.way.k]; if (b){ const w = M.men[0].w; w.hail = b[M.h % b.length]; } }
  let left = 0; for (const m of M.men){ const w = m.w; if (m.done){ if (m.first){ if (w.goal === m.first) left++; else { m.first = null; w.pace = 0; } } continue; } left++;
    if (w.hidden && (m.hidden || w.x >= 2)) w.hidden = false;
    if (w.goal && w.goal !== m.goal){ m.done = 1; w.pose = null; w.anim.work = 0; const g = m.first = w.goal, was = Math.max(1, Math.hypot(g[0] - m.to[0], g[1] - m.to[1])); w.pace = m.pace || Math.min(MEET.most*.8, Math.max(.7, 1.3*Math.hypot(g[0] - w.x, g[1] - w.y)/was)); continue; }      /* (the scene wants them now: as long on the way as it counted on) */
    const far = Math.hypot(m.to[0] - w.x, m.to[1] - w.y), gap = m.to[0] - lead.x, stand = () => { m.done = 1; w.pace = 0; w.anim.work = 0; w.facing = lead.x - lead.y > w.x - w.y ? 1 : -1; };
    if (w.hail && (m.k !== 'side' || m.goal) && Math.hypot(w.x - lead.x, w.y - lead.y) < 12){ sr.bubbles.push({id: w.id, text: w.hail, t: 2.6}); w.hail = null; }
    if (m.goal){ if (!w.goal){ if (m.k === 'fetch' && !m.led){ m.led = 1; m.goal = w.goal = m.to.slice(); w.pace = MEET.walk; } else stand(); } else if (gap < 1.2 && far < 3 && m.k !== 'fetch' && !m.hold){ w.goal = null; w.path = null; stand(); } continue; }      /* (they are here already: whoever is nearly there stops where they are, and nobody pushes) */
    if (m.hold){ if (m.walk){ const t = [Math.min(sr.d.W - 3, w.x + (m.k === 'on' ? -1.5 : 1.5)), w.y]; m.goal = w.goal = t; w.pace = m.k === 'on' ? MEET.walk : MEET.slow; } else w.anim.work = m.pose || 0; continue; }
    const go = (to, pace) => { w.pose = null; w.anim.work = 0; m.goal = w.goal = to.slice(); w.pace = pace; };
    if (m.k === 'work'){ if (gap < MEET.near - 1) stand(); else w.anim.work = m.pose || 0; }
    else if (m.k === 'fetch') go([Math.min(m.to[0] - 2, lead.x + 5.5), lead.y - .6], MEET.run);
    else if (m.k === 'behind') go(m.to, m.pace || MEET.run);
    else if (m.walk){ const t = Math.max(3, gap - 1.5); go(m.to, m.pace && far/m.pace < t ? m.pace : Math.min(MEET.most, Math.max(MEET.slow, far/t))); }
    else if (gap < Math.max(MEET.near, far/MEET.walk + 4.5)) go(m.to, Math.min(MEET.most, Math.max(MEET.walk, far/Math.max(2, gap - 4))));
    else w.anim.work = m.pose || 0; }
  if (!left) M.over = 1; }
/* somebody of the Company who cannot get past the people round them: whoever stands closest makes room */
function aside(sr, H, lead){ if (sr.tick % 16) return; const b = sr.scene.beats[sr.scene.bi], go = sr.scene.phase === 'leave' || b && b[0] === 'walk'; for (const h of H){ const z = h._at; h._at = [h.x, h.y]; if (!go || !z || lead.x - h.x < 2.5 || Math.hypot(z[0] - h.x, z[1] - h.y) > .12) continue;
    const w = sr.npcs.filter(q => !q.goal && !q.hidden && !q.pose && q.x > h.x - .4 && Math.hypot(q.x - h.x, q.y - h.y) < 1.5).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]; if (!w) continue; const s = w.y >= h.y ? 1 : -1, to = [[.3, s*1.4], [.8, -s*1.4], [1.6, s], [.3, s*2.2]].map(q => [w.x + q[0], w.y + q[1]]).find(q => free(sr.d, q[0], q[1]) && sr.npcs.every(o => o === w || Math.hypot(o.x - q[0], o.y - q[1]) > .8)); if (to){ w.goal = to; w.pace = 1.3; } } }
/* the scene is over: who goes on along the road, {men, dir, sp}, and who is left by it, {w, home, pose, heel} (view/roadwalk.js
   walks them). Anybody a way says nothing of stays where the scene left them */
export function meetAfter(sr){ const M = sr.meet, go = {}, stay = []; for (const w of sr.npcs){ if (!w.alive || w.hidden || w.ghost || w.leaving) continue; const m = M && M.men.find(q => q.w === w), a = m ? M.way.a : 'stay'; w.goal = null; w.path = null; w.pace = 0; if (w.anim) w.anim.work = 0; if (w.pose) w.anim.work = w.pose;
    if (a === 'on' || a === 'ahead' || a === 'fast'){ (go[a] = go[a] || []).push(w); w.greeted = true; w.waveT = go[a].length < 3 && !w.pair ? 1.3 : 0; w.work0 = m.pose === 'sack' ? 'sack' : null; }
    else stay.push({w, home: a === 'back' && m.home ? m.home : [w.x, w.y], pose: m && a !== 'heel' ? m.pose : w.pose, heel: a === 'heel'}); }
  const folk = Object.entries(go).map(([a, men]) => { const dir = a === 'on' ? -1 : 1, x = men[0].x; men.forEach((w, i) => { w.off = (x - w.x)*dir; w.side = i % 2 ? .45 : -.15; }); return {men, dir, sp: a === 'fast' ? 1.5 : a === 'on' ? .95 : .55, k: 'met', x}; });
  return {folk, stay}; }
