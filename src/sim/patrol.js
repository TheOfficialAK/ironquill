// Monsters on their rounds (iq-m5-353, the user, 29 Nov: "a lot of monsters just stand around waiting, some should patrol
// and encounter the party"). As a floor is laid some of its foes are given a round: out of their own room along the
// corridor into a neighbouring room and back, a pause at each end to look about, the pack walking it together. Guards and
// packs (the brutes and skirmishers) walk; casters, archers, healers and summoners keep their posts; sleepers sleep; the
// masters, lieutenants and the lair's room never stir. Nothing new is noticed by: a patrol sees and hears by the same
// rules as anyone (sim/run.js NOTICE, sightReach), so it walks into the party, or the party into it, on the way.
// Seeded by the contract, the floor and the room on a stream of its own: the floor's own dice are never drawn for the
// choice. Pure planning plus one step function called from foeAct while the foe has not stirred.
import { rng, hashSeed } from './rng.js';
import { findPath, passable } from './path.js';

export const PATROL = {
  on: true,
  share: {1: .3, 2: .34, 3: .38, 4: .42, 5: .44, 6: .46, 7: .48, 8: .5},      // a room's chance to send a patrol, by grade (more ways and wakeful halls deeper)
  roles: ['brute', 'skirmisher'],                                               // who walks (the plain floor's own: skel, skel_elite)
  kinds: ['skel', 'skel_elite'],
  pack: 2,                                                                      // at most this many walk the round together
  pace: .55,                                                                    // of the foe's own speed: a walk, never a run
  wait: [3, 7],                                                                 // seconds a patrol stands at each end, looking about
  stagger: 1.4,                                                                 // a pack's second sets out this far behind the first
  maxLen: 34                                                                    // the round's length in steps at most, one way
};

const OFF = new Set(['boss', 'entrance', 'vault']);
const walker = f => f && f.alive && !f.boss && !f.lt && !f.kit && !f.dormant && f.kind !== 'cage' && !f.minion && !f.summoned
  && (f.m ? PATROL.roles.includes(f.role) : PATROL.kinds.includes(f.kind));

/* the floor's patrols: called once a floor's foes stand (sim/run.js enterFloor). Writes f.patrol {g, way [[x, y], ...],
   i (the next point), lag, waitT}. Never on a road scene, a raid or a test floor with no rooms */
export function planPatrols(run, d, idx){
  if (!PATROL.on || run.scene || run.raid || !d || !d.rooms || d.rooms.length < 3) return 0;
  const r = rng(hashSeed(run.seed >>> 0, 'patrol', idx)), p = PATROL.share[Math.max(1, Math.min(8, run.grade || 1))] || .3;
  let n = 0;
  for (const rm of d.rooms){
    if (OFF.has(rm.type) || !rm.links || !rm.links.length) continue;
    const roll = r(), pick = r();                                               // (two draws a room, whatever happens: the stream never shifts by what stands)
    if (roll >= p) continue;
    const mine = run.foes.filter(f => f.room === rm.id && walker(f)).sort((a, b) => a.id - b.id);
    if (!mine.length) continue;
    const to = rm.links.map(i => d.rooms[i]).filter(q => q && !OFF.has(q.type));
    if (!to.length) continue;
    const dest = to[Math.floor(pick*to.length) % to.length];
    const lead = mine[0], a = spotIn(d, rm, lead.x, lead.y), b = spotIn(d, dest, dest.cx, dest.cy);
    if (!a || !b) continue;
    const path = findPath(d, a[0], a[1], b[0], b[1], {});
    if (!path || !path.length || path.length > PATROL.maxLen) continue;
    const g = rm.id;
    mine.slice(0, PATROL.pack).forEach((f, j) => {
      f.patrol = {g, way: [[b[0] + j*.6, b[1] + j*.4], [f.x, f.y]], i: 0, lag: j*PATROL.stagger, waitT: 0, from: rm.id, to: dest.id};
    });
    n++;
  }
  run.patrols = (run.patrols || 0) + n;
  return n;
}
/* a passable cell near (x, y) inside the room: the centre of a free tile */
function spotIn(d, rm, x, y){
  const tx = Math.floor(x), ty = Math.floor(y);
  for (let rr = 0; rr <= 3; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++){
    const cx = tx + dx, cy = ty + dy; if (cx < 0 || cy < 0 || cx >= d.W || cy >= d.H) continue;
    if (d.roomOf[cy*d.W + cx] !== rm.id || !passable(d, cx, cy)) continue;
    return [cx + .5, cy + .5]; }
  return null;
}
/* a step of the round, from foeAct while the foe has not stirred. move(x, y, speed) is the sim's own moveToward and
   returns true on arrival. Returns true while it walks or stands on its round (it has a reason to stand) */
export function patrolStep(run, f, k, move, DT){
  const P = f.patrol; if (!P) return false;
  if (P.lag > 0){ P.lag -= DT; f.still = 'falling in behind its patrol'; f.stillT = run.t; return true; }
  if (P.waitT > 0){ P.waitT -= DT; f.still = 'on its rounds, looking about'; f.stillT = run.t;
    if (((run.tick + f.id) % 40) === 0) f.facing = -f.facing; return true; }      // (looking one way, then the other)
  const w = P.way[P.i];
  const arrived = move(w[0], w[1], (k.speed || 1.2)*PATROL.pace);
  if (arrived || Math.hypot(w[0] - f.x, w[1] - f.y) < .55){
    P.i = (P.i + 1) % P.way.length; const [a, b] = PATROL.wait, h = (hashSeed(run.seed >>> 0, 'pwait', f.id, run.tick) % 1000) / 1000;
    P.waitT = a + (b - a)*h; P.legs = (P.legs || 0) + 1; }
  return true;
}
/* foes woken by a patrol that saw the party: its own fellows, and anyone near where it stands now (not its far-off room) */
export function patrolAlerts(f, o){
  if (!f.patrol && !o.patrol) return null;
  if (f.patrol && o.patrol && f.patrol.g === o.patrol.g) return true;
  return Math.hypot(f.x - o.x, f.y - o.y) < 6;
}
/* meeting a patrol, said (battle banter, kept private: counts and kinds only). seen: one who saw it coming first; met: it
   walked onto them; each with an answer */
export const PATROL_TALK = {
  patrolSeen: ({gruff: ['Patrol. Coming this way.', 'Hold up. Something\'s walking the halls.', 'Footsteps. Wait for them.'],
    dry: ['Oh good, they do rounds here.', 'A patrol. How organised of them.', 'Someone\'s on watch. Badly.'],
    grand: ['A watch walks these halls. Let it come to us.', 'Hold. Their sentries approach.', 'They patrol. We wait.'],
    warm: ['Shh, someone\'s coming round, loves.', 'Footsteps. Stay close to me.', 'They\'re walking this way. Easy.'],
    eager: ['Ooh, a patrol! Coming our way!', 'They\'re walking right to us!', 'Wait for it, wait for it...'],
    nervous: ['Those are footsteps. Those are definitely footsteps.', 'Something\'s coming. Walking. Towards us.', 'Is that a patrol? It is, isn\'t it.'],
    blunt: ['Patrol. Wait.', 'Coming. Hold.', 'Walkers. Ready.'],
    poetic: ['Steps in the dark, keeping their rounds.', 'Here comes the watch, unknowing.', 'Listen. They walk their old path.'],
    devout: ['Someone walks the halls. Gods hide us a moment.', 'A patrol. Be still and ready.', 'Hush. They come by.'],
    sly: ['Patrol. Let them walk into it.', 'Stand still. They\'ll come to us.', 'Their rounds end here.'],
    cheerful: ['Visitors! Walking right up!', 'Ooh, here comes the night watch!', 'They\'re out for a stroll. Shame.'],
    stoic: ['A patrol.', 'They come this way.', 'Wait for them.'],
    fierce: ['A patrol. They walk to their end.', 'Let them come round. Blades ready.', 'Hunters, on their rounds. Not for long.']}),
  patrolReady: ({gruff: ['Waiting.', 'Let \'em come.', 'Ready.'], dry: ['Lurking. My favourite.', 'Ready. As ever.', 'Waiting politely.'],
    grand: ['Let them come.', 'Ready, at your word.', 'We stand ready.'], warm: ['Right here with you.', 'I\'m ready, love.', 'Close by you.'],
    eager: ['Ready! So ready!', 'Here they come!', 'Can I go first?'], nervous: ['Ready. Ish.', 'I\'m here. Ready.', 'Oh, all right.'],
    blunt: ['Set.', 'Ready.', 'Waiting.'], poetic: ['Let the round end here.', 'Ready, in the quiet.', 'I hear them too.'], devout: ['Ready, gods with us.', 'Steady.', 'Ready.'],
    sly: ['Quiet. Ready.', 'They won\'t see it coming.', 'Set.'], cheerful: ['Ready!', 'All set!', 'Here we go!'], stoic: ['Ready.', 'Set.', 'Waiting.'],
    fierce: ['Ready to break them.', 'Let them come!', 'Blades up.']}),
  patrolMet: ({gruff: ['Patrol! On us!', 'They walked right into us!', 'Watch! Here!'], dry: ['Ah. We\'ve met the night watch.', 'Bumped into someone. Awkward.', 'They do rounds. Lovely.'],
    grand: ['Their watch is upon us! Stand!', 'A patrol! To arms!', 'They come round the corner! Hold!'], warm: ['Careful! They walked right into us!', 'Oh! Here, behind me!', 'Watch yourselves!'],
    eager: ['Whoa! Right round the corner!', 'They walked into us!', 'A patrol! Fight!'], nervous: ['They just walked in! They just walked in!', 'Where did they come from?', 'A patrol! Oh no!'],
    blunt: ['Patrol. Fight.', 'On us.', 'Watch. Up.'], poetic: ['Their rounds have found us.', 'Out of the passage, the watch!', 'They walked into our path.'],
    devout: ['Gods, a patrol!', 'The watch! Stand fast!', 'Saints, here they come!'], sly: ['Unlucky timing. Theirs.', 'Ran into their rounds. Fine.', 'Oh, hello there.'],
    cheerful: ['Oops! Hello!', 'Fancy meeting you here!', 'Surprise for everyone!'], stoic: ['A patrol.', 'On us.', 'Stand.'],
    fierce: ['They walked to us. Good!', 'Their last round!', 'Fight them!']}),
  patrolBraced: ({gruff: ['Got them. Hold.', 'Stand!', 'With you.'], dry: ['Yes, I\'d noticed.', 'Standing. Briskly.', 'On it.'],
    grand: ['Shoulder to shoulder!', 'Stand fast!', 'Hold the line!'], warm: ['I\'ve got you!', 'Close in, all!', 'With you!'],
    eager: ['Here! Coming!', 'Got them!', 'Let\'s go!'], nervous: ['Up! I\'m up!', 'With you!', 'Standing!'],
    blunt: ['Hold.', 'Up.', 'Stand.'], poetic: ['Then let it end here.', 'Steady, all.', 'Stand with me.'], devout: ['Hold fast!', 'Stand!', 'Steady!'],
    sly: ['Fine. Now we hit back.', 'Steady.', 'Up.'], cheerful: ['Here we go!', 'Ready!', 'Up I get!'], stoic: ['Stand.', 'Hold.', 'Ready.'],
    fierce: ['Hit back! Now!', 'Hold, then break them!', 'Up, cubs!']})};
