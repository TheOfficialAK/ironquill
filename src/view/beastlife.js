/* The great beasts live in the world before anyone hunts them (iq-m5-450; world-growth/endgame-plan.md A): what one does on
   the realm map by its kind and the hour (feeding, sleeping, grooming, ambling about its haunt, circling on the wing), who is
   left behind when one falls, and what a village within its reach is living through. Pure: read from the save and the clock,
   nothing written, no die of the sim's. Drawn by view/beastmap.js and view/townstage.js, talked of by sim/talkbank.js. */
import { DAY, dayNo } from '../sim/realm.js';
import { beastPt, clearOfTowns, nearestPlace } from '../sim/beasts.js';

export const LIFE = {spell: 15, walk: .4, roam: 9, ring: [26, 15], lift: 22, body: 6, town: 4, mend: 3};
const NIGHT = new Set(['greymaw', 'loom', 'mirecoil', 'skerry']);      // about by night, asleep through the day
const GRAZE = new Set(['thornback', 'rimehorn', 'wealdfather', 'hornfather', 'oldtusk', 'thunderelk', 'behemoth', 'ironshell']);
export const FLIES = new Set(['gryphon', 'dragon', 'phoenix', 'flame', 'drake']);
const FIRE = new Set(['phoenix', 'flame']);      // (these leave ash behind, never a body)
const h2 = (a, b) => { let h = (a*374761393 + b*668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) & 4095)/4096; };
const ease = k => k*k*(3 - 2*k);

/* is it asleep at this hour of the day */
export const asleep = (kind, hour) => NIGHT.has(kind) ? hour >= 8 && hour < 18 : hour >= 21.5 || hour < 5;
/* what it is at for this spell of its day: 'doze', 'graze', 'sniff', 'groom', 'look', 'stamp', or 'circle' on the wing */
export function manner(kind, hour, n, id){ if (asleep(kind, hour)) return 'doze'; const r = h2(n, id*7 + 3);
  if (FLIES.has(kind) && hour >= 6 && hour < 19 && n % 3 === 1 && r < .8) return 'circle';
  const feed = NIGHT.has(kind) || hour < 11 || hour >= 15; if (r < (feed ? .6 : .2)) return GRAZE.has(kind) ? 'graze' : 'sniff';
  return r < .74 ? 'groom' : r < .9 ? 'look' : 'stamp'; }
const spot = (n, id) => [(h2(n, id + 11) - .5)*2*LIFE.roam, (h2(n, id + 23) - .5)*2*LIFE.roam];
/* a beast at its haunt now: {work, dx, dy (off its haunt, map units), vx, vy (the way it goes, 0 standing), up (0 to 1 on the
   wing)}. st: what is kept of it between frames, so a spell begun is seen out */
export function lifeAt(st, kind, id, hour, t){ const T = t/LIFE.spell + h2(id, 5), n = Math.floor(T), k = T - n;
  if (st.n !== n){ const was = st.to || spot(n - 1, id); st.n = n; st.m = manner(kind, hour, n, id); st.from = was; st.to = st.m === 'circle' || st.m === 'doze' ? was : spot(n, id); }
  if (st.m === 'circle'){ const a = ease(k)*Math.PI*4, [rx, ry] = LIFE.ring, up = ease(Math.min(1, k/.16, (1 - k)/.16));
    return {work: 'circle', dx: st.to[0] + (Math.cos(a) - 1)*rx, dy: st.to[1] + Math.sin(a)*ry, vx: -Math.sin(a)*rx, vy: Math.cos(a)*ry, up}; }
  if (asleep(kind, hour)) return {work: 'doze', dx: st.to[0], dy: st.to[1], vx: 0, vy: 0, up: 0};
  const w = Math.min(1, k/LIFE.walk), e = ease(w), vx = st.to[0] - st.from[0], vy = st.to[1] - st.from[1], go = w < 1 && Math.hypot(vx, vy) > 2;
  return {work: go ? null : st.m, dx: st.from[0] + vx*e, dy: st.from[1] + vy*e, vx: go ? vx : 0, vy: go ? vy : 0, up: 0}; }

/* ---------------------------------------------------------------- those that fell, and the places near a live one */
const all = g => (g.realm && g.realm.beasts && g.realm.beasts.list) || [];
const byHand = b => b.gone && !b.gate && !FIRE.has(b.kind) && (b.gone.by === 'you' || b.gone.rival != null);
/* where a beast that was brought down still lies, for a few days: [{id, kind, pt, days, ours, by}] */
export function carcasses(g){ const day = dayNo(g), out = []; for (const b of all(g)) if (byHand(b) && day - b.gone.day <= LIFE.body && day >= b.gone.day){
    const pt = clearOfTowns(beastPt({clock: Math.min(g.clock || 0, b.gone.day*DAY)}, b)); out.push({id: b.id, kind: b.kind, pt, days: day - b.gone.day, ours: b.gone.by === 'you', by: b.gone.by}); } return out; }
/* the live beast haunting a place's country, if one does */
export const beastNear = (g, place) => all(g).find(b => !b.gone && !b.gate && b.phase === 'roam' && b.near === place && (g.clock || 0) >= b.t1) || null;
/* the beast last brought down near a place, for the days its people still speak of nothing else */
export function fallenNear(g, place){ const day = dayNo(g); return all(g).filter(b => byHand(b) && b.near === place && day - b.gone.day <= LIFE.town).sort((a, b) => b.gone.day - a.gone.day)[0] || null; }
/* a place whose beast has only gone on elsewhere: mending what it broke, for the first days of the journey */
export const movedOn = (g, place) => { const day = dayNo(g); return all(g).find(b => !b.gone && b.phase === 'journey' && day <= Math.floor(b.t0/DAY) + LIFE.mend && (nearestPlace(b.from) || {}).id === place) || null; };
