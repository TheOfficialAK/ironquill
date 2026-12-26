// What is said in a fight fits the speaker's place in it (27 Dec; the user, of a cleric calling the party in: "the cleric
// speaks like a tank"). Only the front line calls the others to them, offers shelter behind them or holds the line; the
// healer asks for cover, tends and warns, the ranged keep their distance and mark, a blade with no shield works the side.
// Whoever is the last one up speaks to nobody. One filter, `inPlace`, for every pool a fight picks its words from: it takes
// out what does not fit and, where that thinned the pool, adds words for the speaker's place. Speech only: the caller
// still draws once from the pool, whatever its size.
import { isFront, isHealer, isRanged, CLASSES } from './classes.js';

/* a line that calls the others to the speaker, stands in front of them or holds the line ("they're behind me!", "stay near
   me", "eyes on me" and "leave it to me" are none of these) */
export const CALLS_IN = /(^|[.!?,:;] *)((back|rally|here|then) )?(to|on|with|behind|through) me\b(?!\?)|\b(stand|fall in|form up|close up|rally|gather|come|blades?|stay|get) (on|to|with|round|behind) me\b(?!,? please)|\bfollow me\b|\bhold the line\b|\bI(?:'ll| will) hold (them|it|the line|here)\b/i;
const TENDS = /\bstay (with|by|near|close to) me\b/i;
/* a line meant for more than the speaker: said by nobody who stands alone */
export const TO_OTHERS = /\b(all of you|you all|together|everyone|everybody|nobody|friends|loves?|cubs|yourselves|shoulder to shoulder|help|close (up|in)|stay (close|near|with|by)|shields up|with you|behind you|at your side|we|us|our)\b/i;
export const callsIn = line => { const t = String(line || ''); return CALLS_IN.test(t.replace(TENDS, '')); };
export const placeOf = h => !h || !CLASSES[h.cls] ? null : isFront(h) ? 'front' : isHealer(h) ? 'healer' : isRanged(h) ? 'ranged' : 'melee';
/* may they say it in a fight? Someone with no calling (a monster) is not held to a place */
export const placeFits = (line, h, alone) => { const p = placeOf(h); if (!p) return true; return !(p !== 'front' && callsIn(line)) && !(alone && (callsIn(line) || TO_OTHERS.test(line))); };
const sideOf = (run, h) => ((h.team === 1 ? run.foes : run.heroes) || []).filter(q => q !== h && q.alive && !q.downed && !q.safe && !q.asleep && (h.team !== 1 || q.cls));
export const isAlone = (run, h) => !!(run && h) && !sideOf(run, h).length;

/* the words put in where a pool ran thin, by kind and place ({f}: whoever holds the front near by, a line kept only when
   somebody does; {b}: as the bank's own). 'any': every other kind. Private: counts only in docs and reports */
export const PLACE_SAY = {
  any: {healer: ['Keep them off me, I\'ll see to the rest of you!', 'You hold them, I\'ll mind the cuts!', 'I can mend you. I can\'t fight them all.', 'Stay where I can reach you!', 'Cover me and I\'ll keep you standing!'],
    ranged: ['Keep them off me and I\'ll thin them out!', 'Keep my line clear!', 'I need room to work!', 'Don\'t let them close on me!', 'I\'m staying well back. Leave me a gap!'],
    melee: ['I\'ll take them from the side!', 'Keep them busy, I\'ll get round!', 'Turn them and I\'ll have their backs!', 'Don\'t look for me. Look for them!', 'I\'m going wide!']},
  urgent: {healer: ['Mind yourselves, I can\'t mend you all at once!', 'Keep them off me a moment!', 'Close up where I can reach you!', 'Hold on, I\'m coming to you!'],
    ranged: ['They\'re getting too close!', 'Get in front of them, somebody!', 'I need space, now!', 'Close the gap before they\'re through!'],
    melee: ['There\'s too many this side!', 'Close that gap!', 'I can\'t stand and trade with these!', 'Keep moving, don\'t let them pin us!']},
  steady: {healer: ['Easy, {b}. I\'m right here.', 'Look at me, {b}. In, and out.', 'You\'re not hurt, {b}. I checked.'],
    ranged: ['Breathe, {b}. I\'m watching your back.', 'Nothing gets near you, {b}. I\'ll see it first.', 'Slow down, {b}. One at a time.'],
    melee: ['Chin up, {b}. We\'ve had worse.', 'Easy, {b}. I\'m beside you.', 'One foot, then the other, {b}.']},
  brave: {healer: ['I\'m not leaving any of you!', 'Fight on. I\'ll keep you on your feet!', 'My hands have stopped shaking. Good.'],
    ranged: ['I\'m not backing up another step!', 'I see it all clearly now.', 'Let them try to reach me!'],
    melee: ['Right. My turn!', 'I\'m done being frightened of these!', 'Let them look for me now!']},
  regroup: {healer: ['Back, all of you, behind {f}!', 'Give ground! Close up round {f}!', 'Back a little! I can\'t reach you all!', 'Pull together, let me see to you!', 'A few steps back, everyone!'],
    ranged: ['Back, get behind {f}!', 'Close up on {f}, a few steps back!', 'Too spread out! Pull together!', 'Give them ground, come back in line!', 'Back a bit, I can\'t cover all of you!'],
    melee: ['Back to {f}, all of you!', 'Fall in round {f}!', 'Too loose! Pull it together!', 'Give ground, then close up!', 'Step back, don\'t get split!']},
  alone: ['Only me left. All right.', 'Still up. Still here.', 'Come on, then. One at a time.', 'Not finished yet.', 'I can do this.', 'Not like this. Not today.']};
/* a pool as this speaker may say it: what does not fit their place taken out, and the pool filled again from their place's
   own words to what it held. Nothing taken out: the pool itself. run null: a talk with no fight to look round in */
export function inPlace(run, h, L, kind){
  const p = L && L.length ? placeOf(h) : null; if (!p) return L;
  const alone = isAlone(run, h), ok = L.filter(t => placeFits(t, h, alone)); if (ok.length === L.length) return L;
  const f = run && sideOf(run, h).filter(isFront).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y) || a.id - b.id)[0], own = (PLACE_SAY[kind] || PLACE_SAY.any)[p] || [];
  const more = alone ? PLACE_SAY.alone : own.filter(t => f || !t.includes('{f}')).map(t => f ? t.replace('{f}', String(f.name).split(' ')[0]) : t);
  return [...ok, ...more]; }
/* the same for a talk that picks by number: from i on, the first line that fits (i itself when none does) */
export const fitAt = (L, i, h) => { for (let k = 0; k < L.length; k++){ const j = (i + k) % L.length; if (placeFits(L[j], h)) return j; } return i; };
