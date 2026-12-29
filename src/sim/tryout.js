/* See a recruit fight before you hire them (the user, 29 Dec, picking "Hire by watching: recruits fight a bout in your yard,
   and you choose from what you saw"). A real bout on the fight engine (sim/run.js newScene, a fair bout as at the lists):
   the recruit in the kit they own, at their level, with the skills they know, against one of ours at home. Nothing is
   settled by it: nobody is hurt, no XP, no gold, and the recruit is who they were. The same two always fight the same bout.
   - foesFor(g): who of ours may meet them, the nearest in level first. - whyNot(g): the reason when nobody can.
   - recruitKit(g, p): what they own, which is what they join in once you have seen them (sim/hall.js hire).
   - yardGrid(d, room): the yard's own open ground, cell for cell the living hall's, everything outside it shut.
   - boutOf(g, p, name, grid): the bout, for sim/run.js newScene; played in the living hall by view/yardbout.js.
   - whatWasSeen(run): what the bout showed, in plain words. */
import { hashSeed } from './rng.js';
import { newScene, sceneStep } from './run.js';
import { awayNames } from './company.js';
import { injured, recruitKit } from './hall.js';
import { stewardSub } from './subclasses.js';
import { isFront, isHealer, trueHealer } from './classes.js';
import { whole } from './numfmt.js';

export const TRY = {max: 40, five: 5, near: 12, blunt: 2};
export { recruitKit };
/* who of ours may meet them: at home and unhurt, the nearest in level first; of a level, a fighter before a healer (two who
   mend themselves only wear out the clock), then by their names, so two recruits do not both meet the same hero */
export function foesFor(g, p){ const out = new Set(awayNames(g)), H = g.heroes || {}, gap = n => Math.abs((H[n].lv || 1) - (p.lv || 1)) + (isHealer(H[n].cls) ? 2.5 : 0);
  return Object.keys(H).filter(n => H[n] && !out.has(n) && !injured(g, H[n])).sort((a, b) => gap(a) - gap(b) || hashSeed(p.name, a) - hashSeed(p.name, b)).slice(0, TRY.five); }
/* a healer or a bard shows little alone: they stand beside one of ours, a front fighter if there is one, against two */
export const wantsMate = cls => trueHealer(cls) || cls === 'bard';
/* who is in it: us (who the recruit meets, first the one you chose) and mate (who stands beside them, or null) */
export function sides(g, p, pick){ const L = foesFor(g, p), A = L.includes(pick) ? pick : L[0]; if (!A) return null;
  const rest = L.filter(n => n !== A); if (!wantsMate(p.cls) || rest.length < 2) return {us: [A], mate: null};
  const mate = rest.find(n => isFront(g.heroes[n].cls)) || rest[0]; return {us: [A, rest.find(n => n !== mate)], mate}; }
export function whyNot(g, p){ const L = g.realm && g.realm.raids && g.realm.raids.live; if (L && !(L.end <= (g.clock || 0))) return 'Not while the hall is under attack.';
  return foesFor(g, p).length ? null : 'Nobody fit is at home to meet them. Ask again when somebody is back.'; }
/* the open ground of the yard: the biggest piece of it that hangs together, so nobody starts behind a rail */
export function yardGrid(d, room){ const W = d.W, H = d.H, open = i => d.tiles[i] === 1 && !d.block[i], seen = new Uint8Array(W*H); let best = [];
  for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++){ const s = y*W + x; if (seen[s] || !open(s)) continue;
    const q = [s]; seen[s] = 1; for (let k = 0; k < q.length; k++){ const cx = q[k] % W, cy = Math.floor(q[k]/W);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = cx + dx, ny = cy + dy, i = ny*W + nx; if (nx < room.x || ny < room.y || nx >= room.x + room.w || ny >= room.y + room.h || seen[i] || !open(i)) continue; seen[i] = 1; q.push(i); } }
    if (q.length > best.length) best = q; }
  if (best.length < TRY.near) return null;
  const block = new Uint8Array(W*H).fill(1); for (const i of best) block[i] = 0;
  /* the ring: the cell with the most open ground round it, and the two marks a few paces either side of it, the way the
     ground runs (never always left and right) */
  const at = i => [i % W + .5, Math.floor(i/W) + .5], room4 = i => { let n = 0; const [x, y] = at(i); for (const j of best){ const [a, b] = at(j); if (Math.hypot(a - x, b - y) < 3.2) n++; } return n; };
  let mid = best[0], m = -1; for (const i of best){ const n = room4(i); if (n > m){ m = n; mid = i; } }
  return {W, H, block, cells: best, mid: at(mid), tiles: d.tiles}; }
const ENDS = [[1, 0], [0, 1], [1, 1], [1, -1]];
export function marks(G, k){ const free = (x, y) => { const i = Math.floor(y)*G.W + Math.floor(x); return x > 0 && y > 0 && !G.block[i]; };
  for (let j = 0; j < 4; j++){ const [ux, uy] = ENDS[(k + j) % 4], L = Math.hypot(ux, uy), s = k & 4 ? -1 : 1;
    for (const r of [2.6, 2]){ const a = [G.mid[0] + s*ux/L*r, G.mid[1] + s*uy/L*r], b = [G.mid[0] - s*ux/L*r, G.mid[1] - s*uy/L*r]; if (free(...a) && free(...b)) return [a, b]; } }
  const c = G.cells, f = i => [i % G.W + .5, Math.floor(i/G.W) + .5]; return [f(c[0]), f(c[c.length - 1])]; }
export const boutSeed = (g, p, S) => hashSeed('tryout', (g.realm && g.realm.seed) || 0, p.name, p.lv || 1, ...S.us, S.mate || '', (g.heroes[S.us[0]] || {}).lv || 1);
const kitOf = h => JSON.parse(JSON.stringify(h.gear || {}));
export function boutOf(g, p, S, G){ const seed = boutSeed(g, p, S), [a, b] = marks(G, seed % 8), lv = p.lv || 1, sub = lv >= 10 ? stewardSub({name: p.name, cls: p.cls, lv, traits: p.traits || []}) : null, M = S.mate && g.heroes[S.mate];
  const own = {W: G.W, H: G.H, tiles: new Uint8Array(G.tiles), block: new Uint8Array(G.block), road: new Uint8Array(G.W*G.H), sky: new Uint8Array(G.W*G.H).fill(1), props: [], decals: [], objs: [], deco: [], traps: [], gates: [], low: [], rooms: [], lastFloor: false, kind: 'scene', map: 'tryout', under: false, region: 'vellmarch', spots: {start: a, end: b, mid: G.mid.slice(), foe: b, cover: [b]}};
  const foe = hero => ({kind: 'tourneyer', n: 1, at: 'foe', hero});
  return {id: 'tryout', seed, luck: 1, level: Math.max(lv, ...S.us.map(n => g.heroes[n].lv || 1)), potions: 0, noMatch: true, land: {own}, vars: {},
    spec: {map: 'road', beats: {any: [['fight', {max: TRY.max}]]}},
    party: S.us.map(name => { const h = g.heroes[name]; return {name, cls: h.cls, sub: h.sub || null, lv: h.lv || 1, xp: 0, perks: (h.perks || []).slice(), traits: (h.traits || []).slice(), acumen: h.acumen, mood: 0, loadout: h.loadout ? h.loadout.slice() : undefined, books: h.books, lessons: h.lessons, rare: h.rare, marks: h.marks, ascR: h.ascR, gear: kitOf(h)}; }),
    foes: [foe({name: p.name, cls: p.cls, lv, gear: recruitKit(g, p), sub}), ...(M ? [foe({name: S.mate, cls: M.cls, lv: M.lv || 1, gear: kitOf(M), sub: M.sub || null, loadout: M.loadout, books: M.books, lessons: M.lessons, rare: M.rare})] : [])]}; }
/* over once one of them is on a knee or time is called: the bout stops there, and what they do next is the yard's
   (view/yardbout.js), never the road scenes' walk away */
export const boutOver = run => !!(run.scene.routed || run.scene.lost || run.result);
/* practice blades: every blow lands at half its weight on either side alike, so there is time to see how they fight */
export const newBout = o => { const R = newScene(o); for (const u of [...R.heroes, ...R.foes]) u.hp = u.maxHp = u.maxHp*TRY.blunt; return R; };
export function playOn(run){ for (let n = 0; n < 4000 && !boutOver(run); n++) sceneStep(run); return run; }
export const recruitIn = run => run.foes.find(f => f.hh) || run.foes[0];
/* what the bout showed: numbers as they rose over the fighters, set against the hero who met them. Never a verdict on who
   to hire, and never a word of luck */
export function whatWasSeen(run){ const f = recruitIn(run), M = run.foes.find(q => q.hh && q !== f), S = run.scene, T = run.tal || {}, n = (k, u) => Math.round(((T[k] || {})[u.id] || 0)*(run.ns || 1)), first = q => q.name.split(' ')[0], and = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0];
  const us = and(run.heroes.map(first)), secs = Math.max(1, Math.round(run.t - ((S.fight && S.fight.start) || 0))), harm = n('d', f), heal = n('h', f), took = n('t', f), down = f.downed || !f.alive;
  const stood = S.judged || !(S.routed || S.lost) ? 'even' : S.lost ? 'won' : 'lost', out = [];
  out.push(stood === 'won' ? `${M ? `With ${first(M)}, brought` : 'Brought'} ${us} to a knee in ${secs} seconds.` : stood === 'lost' ? `Held out against ${us} for ${secs} seconds before kneeling.` : down ? `Down before time was called at ${secs} seconds.` : `Still standing against ${us} when time was called at ${secs} seconds.`);
  out.push(harm > 0 ? `Struck for ${whole(harm)} and took ${whole(took)}.` : `Landed no blow and took ${whole(took)}.`);
  if (heal > 0) out.push(`Mended ${whole(heal)}${M ? `, keeping ${first(M)} up` : ' of their own wounds'}.`);
  const sk = (f.skills || []).map(s => s.name).filter(Boolean); if (sk.length) out.push(`Fights with ${and(sk)}.`);
  return {stood, secs, harm, took, heal, lines: out}; }
export const TRY_TIPS = {
  tryout: {title: 'A bout in the yard', what: 'The recruit fights one of your heroes in your own training yard, in the kit they own and with the skills they know, with practice blades that hit both alike at half weight. A healer or a bard stands beside one of yours against two. Nobody is hurt.', forWhat: 'To see how somebody really fights before you pay their fee: what you see is what joins you.', how: 'WATCH A BOUT stands by each recruit in the hall. The Steward sends out the hero at home nearest their level, and MEET at the close tries another. SKIP TO THE END goes straight to what it showed.'},
};

/* the last bout, for the talk about the hall (sim/talkbank.js 'tryout'): who tried out, who they met, and how it stood */
export const noteBout = (g, p, S, seen) => { g.realm.tryout = {at: g.clock || 0, name: p.name, who: S.us[0], k: seen.stood}; };
/* what the two of them say to each other: a line and its answer. Private: never quoted to the owner */
const X = (...a) => a;
export const BOUT_SAY = {
  open: X(['Do I hold back?', 'Please don\'t. They\'re watching.'], ['Any rules?', 'Stop when somebody kneels.'], ['I didn\'t sleep much.', 'Nobody does before one of these.'], ['Is it always this sunny in here?', 'You\'ll stop noticing the sand.'], ['You\'ve done this before.', 'Eleven times. I still get nervous.'], ['Which end is yours?', 'Whichever you leave me.'], ['Thanks for doing this.', 'Thank me after.'], ['My mother thinks I\'m a baker.', 'Mine too.']),
  won: X(['Are you hurt?', 'Only in front of my friends.'], ['Sorry about the shin.', 'I have another one.'], ['Was that all right?', 'Ask my ribs.'], ['I got lucky with the footing.', 'You got there first. That\'s not luck.'], ['Can I sit down now?', 'You can. I already am.'], ['Again some day?', 'Give me a week.']),
  lost: X(['I had a plan, you know.', 'It was a good one. I saw it coming, that\'s all.'], ['Where did that last one come from?', 'I\'ll show you, if you stay.'], ['Well. That\'s me told.', 'You stood up longer than I did, my first time.'], ['Did they see all of that?', 'They saw you get back up.'], ['My arm\'s gone to sleep.', 'Shake it. It comes back.'], ['You\'re very quick.', 'I\'m very scared. It looks the same.']),
  even: X(['Who won?', 'Whoever gets to the water first.'], ['I could go again.', 'I really couldn\'t.'], ['They called it too soon.', 'They called it just in time.'], ['Is my nose straight?', 'As straight as it was.'], ['You never stop moving.', 'You never let me.'], ['Drink?', 'I thought you\'d never ask.'])};
export const boutSay = (kind, k) => { const L = BOUT_SAY[kind] || BOUT_SAY.even; return L[Math.abs(k | 0) % L.length]; };
