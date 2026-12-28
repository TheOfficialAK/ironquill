/* Who is not of the guild (28 Dec, the user: "id like to know who are not of the build. maybe a floating tag above"): a
   small tag over other guilds' people (their guild's name in its banner's colour) and hired hands (what they are), one for
   people of a kind standing close together. It is the name tag the met parties in a dungeon wear (e.nameTag, e.tag,
   e.tagCol, drawn by view/world.js). Its look (28 Dec, the user of the first, boxed ones: "it looks like a sticker on top"):
   words alone, a little see-through, softer by night, coming and going gently. View only. */
import { textWidth } from '../gfx/font.js';
import { tagColOf } from '../sim/parties.js';

export const OUT = {near: 5, part: .6, wide: 84, hired: '#d8cdb4', up: 1, ease: 2.5, soft: [.74, .92], edge: .5, light: 196, hue: 2.4, words: {mason: ['Mason', 'Masons'], trainer: ['Trainer', 'Trainers']}};

/* a guild's name short enough for a tag: whole words only */
export function shortGuild(name, wide = OUT.wide, tw = textWidth){ let s = String(name); if (tw(s) > wide) s = s.replace(/^The /, '');
  while (tw(s) > wide && s.includes(' ')) s = s.replace(/ \S+$/, '').replace(/( (of|the|and))+$/i, ''); return s; }

/* lay the tags on these people: who(w) says 'mason', 'trainer', {guild, cols} or null. A tag stays with whoever carries it
   until another of the same kind is well within reach, so it never hops between two walking abreast */
const OLD = new WeakMap();
export function outTags(map, people, who){ const was = OLD.get(map) || new Set(), now = new Set(), by = new Map(); OLD.set(map, now);
  for (const w of people){ const q = who(w); if (!q) continue; const key = q.guild || q; let G = by.get(key); if (!G) by.set(key, G = {q, ws: []}); G.ws.push(w); }
  for (const [key, {q, ws}] of by){ const L = []; ws.sort((a, b) => (was.has(b.id) ? 1 : 0) - (was.has(a.id) ? 1 : 0));
    for (const w of ws){ const r = was.has(w.id) ? OUT.near*OUT.part : OUT.near, l = L.find(l => Math.hypot(l.w.x - w.x, l.w.y - w.y) < r); if (l){ l.n++; w.nameTag = false; w.tag = null; } else L.push({w, n: 1}); }
    for (const {w, n} of L){ now.add(w.id); w.nameTag = true; w.tag = q.guild ? shortGuild(key) : OUT.words[q][n > 1 ? 1 : 0]; w.tagCol = q.guild ? tagColOf(q.cols) : OUT.hired; } } }

/* a banner's colour lifted towards white until its words read on any ground, its hue brought out */
const LIFTED = new Map();
export function liftCol(c){ let o = LIFTED.get(c); if (o) return o; const u = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), g = (u[0] + u[1] + u[2])/3, v = u.map(x => Math.max(0, Math.min(255, g + (x - g)*OUT.hue))), L = v[0]*.3 + v[1]*.59 + v[2]*.11, m = L < OUT.light ? (OUT.light - L)/(255 - L) : 0;
  LIFTED.set(c, o = '#' + v.map(x => Math.round(x + (255 - x)*m).toString(16).padStart(2, '0')).join('')); return o; }
