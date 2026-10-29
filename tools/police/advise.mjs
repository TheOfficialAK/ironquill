// The advisor (the user, 28 Oct: "all the engines should not be reactive but always propose additions or improvements
// where possible"). It plays guilds for two months as time away plays them and measures what a player would feel:
// how much the guild grows on its own, where the hours go, what is never seen, what repeats, what is lost for good,
// how far the end game is. Each finding is a proposal ('idea'): what was measured, and what to build or change.
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const I = (area, text, where, fix) => F('idea', area, text, where, fix);

export async function measure(opts){
  const out = [], N = opts.guilds || 3, DAYS = opts.days || 60, Re = await imp('src/sim/realm.js'), E = await imp('src/sim/events.js'), SC = await imp('src/sim/scene.js'), A = await imp('src/sim/arcs.js');
  const agg = {rooms: [], heroes: [], gold: [], renown: [], slope: [], rescues: 0, deaths: 0, contracts: 0, lost: 0, why: {}, hours: 0, idle: 0, seen: new Set(), places: new Set(), arcsDone: 0, arcsOn: 0, stolen: 0, recovered: 0, squads: 0, xpCap: 0, routs: 0};
  for (let k = 0; k < N; k++){
    const {g, advance, hooks} = await player(4100 + k*6011); let r30 = 0;
    hooks.settled.push(S => { agg.contracts++; const R = S.result; if (!R.won) agg.lost++; if (R.rescue) agg.rescues++; agg.deaths += (R.fallen || []).length; });
    for (let h = 0; h < DAYS*24; h++){ advance(Re.HOUR); agg.hours++;
      const T = g.realm.trip; if (T){ const w = T.phase === 'home' ? `home: ${String(T.why || 'rests').replace(/[A-Z][\w']+( [A-Z][\w']+)*/g, 'X')}` : T.phase; agg.why[w] = (agg.why[w] || 0) + 1; if (T.phase === 'home' && /no contract|waits|nothing/.test(T.why || '')) agg.idle++; if (T.place) agg.places.add(T.place); }
      if (Re.dayNo(g) === 30 && !r30) r30 = g.realm.renown || 1; }
    agg.rooms.push(Object.values(g.rooms || {}).reduce((a, v) => a + (v || 0), 0)); agg.heroes.push(Object.keys(g.heroes).length); agg.gold.push(g.gold); agg.renown.push(g.realm.renown || 0);
    agg.slope.push(((g.realm.renown || 0) - r30)/Math.max(1, DAYS - 30));
    for (const [id, n] of Object.entries((g.ev || {}).count || {})) if (n) agg.seen.add(id);
    const AR = g.arcs || {}; agg.arcsDone += Object.keys(AR.done || {}).length; agg.arcsOn += Object.keys(AR.on || {}).length;
    const RV = (g.realm.raids || {}); agg.stolen += (RV.stolen || []).length + (RV.history || []).filter(x => !x.won).length;
    agg.squads += ((g.squads || {}).list || []).length;
    agg.xpCap += Object.values(g.heroes).filter(h => h.lv >= Re.MAX_LV).length; }
  const avg = a => a.reduce((x, y) => x + y, 0)/Math.max(1, a.length), where = `${N} fresh guilds, ${DAYS} days, no player input`;
  // growth the guild makes on its own
  if (avg(agg.rooms) < 1) out.push(I('steward', `After ${DAYS} days the guild has built ${avg(agg.rooms).toFixed(1)} room tiers on its own; gold sits at ${Math.round(avg(agg.gold)).toLocaleString('en')}.`, where, 'Let the Steward build by the Charter\'s Purse (Build: rooms first; Arm: the forge and the armoury; Save: only what pays for itself), and tell it in the feed. The hall is half the game and it stays a ruin unless the player taps.'));
  if (avg(agg.heroes) <= 4) out.push(I('steward', `After ${DAYS} days the guild still has ${avg(agg.heroes).toFixed(1)} heroes: the Steward never recruits, so there are no squads, guards or smiths.`, where, 'Let the Steward hire a recruit when the barracks has room and the purse allows (one a week at most), choosing callings the guild lacks.'));
  if (avg(agg.gold) > 8000) out.push(I('economy', `Gold piles up: ${Math.round(avg(agg.gold)).toLocaleString('en')} on average at day ${DAYS} with little to spend it on.`, where, 'Add steady sinks that make sense: hero wages by level, hall upkeep by size, gear repairs after contracts, a tithe to the temple for mending, tolls on the roads. Each should be visible on the Guild screen.'));
  const days = (600000 - avg(agg.renown))/Math.max(1, avg(agg.slope));
  if (days > END_TARGET*1.4) out.push(I('end game', `At the current pace rank S (600,000 renown) is about ${Math.round(days).toLocaleString('en')} in-game days away (${(days/CASUAL_DAYS_PER_REAL_DAY).toFixed(0)} real days for a casual player); renown is ${Math.round(avg(agg.renown))} at day ${DAYS}, rising ${Math.round(avg(agg.slope))} a day.`, where, 'The user\'s rule: the end game must be reachable by a casual player with time. Either renown should grow with the grade more steeply, or rank S should need less, or later contracts and world bosses should pay renown in proportion; measure again with the Steward building and recruiting.'));
  // where the Company's hours go
  const idle = agg.idle/Math.max(1, agg.hours); if (idle > .1) out.push(I('pace', `${(idle*100).toFixed(0)}% of the Company's hours are spent waiting with nothing to do.`, where, 'Give waiting time something to show: training at camp, hunting, helping the nearest village (a scene), scouting the next dungeon (better intel).'));
  // what happens and what never does
  const road = E.EVENTS.filter(e => e.at === 'road').map(e => e.id), street = E.EVENTS.filter(e => e.at === 'street').map(e => e.id), town = E.EVENTS.filter(e => e.at === 'town').map(e => e.id);
  const never = [...road, ...street].filter(id => !agg.seen.has(id));
  if (never.length) out.push(I('events', `${never.length} of ${road.length + street.length} road and street events never happened in ${N*DAYS} guild-days: ${never.slice(0, 12).join(', ')}${never.length > 12 ? '…' : ''}.`, where, 'Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.'));
  const textOnly = road.filter(id => !SC.SCENES[id]); if (textOnly.length) out.push(I('scenes', `${textOnly.length} road events stay a line in the feed: ${textOnly.join(', ')}.`, 'src/sim/scene.js', 'Small finds and weather can stay text; anything with a person in it should be a scene.'));
  out.push(I('scenes', `Street events (${street.length}) and town events (${town.length}) are still lines in the feed, not played in the town scenes.`, 'src/sim/events.js', 'Play them inside the town (a brawl in the tavern, a thief running across the square, a fire with a bucket line), as the road events are on the road.'));
  if (agg.arcsDone/N < 1) out.push(I('story', `Story arcs finished in ${DAYS} days: ${(agg.arcsDone/N).toFixed(1)} per guild (${(agg.arcsOn/N).toFixed(1)} open).`, where, 'Quest dungeons (the Events engine\'s step 4) would let arcs end in something worth watching.'));
  // what is lost for good
  if (agg.deaths) out.push(F('error', 'difficulty', `${agg.deaths} heroes died for good in ${agg.contracts} contracts. Nobody is lost for good in a fight (the user, 28 Oct: a Deathmark fall is a grave wound and a scar).`, where));
  if (agg.rescues) out.push(I('difficulty', `The whole party went down ${agg.rescues} times in ${agg.contracts} contracts; each time they were carried out (a fee, loot left behind, hours lost).`, where, 'Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.'));
  // facts from the code
  const run = read('src/sim/run.js'); for (const [k, word] of [['torch', 'torches'], ['scroll', 'scrolls'], ['bomb', 'powder bombs'], ['pot_mp', 'mana draughts']]) if (!new RegExp(`supplies\\.${k}\\s*(--|-=)`).test(run)) out.push(I('supplies', `The party packs and finds ${word}, but nothing uses them.`, 'src/sim/run.js', ({torch: 'Light: deep floors are dark; a torch widens sight (the fog of war) and holds off a shade.', scroll: 'A scroll: read once to reveal a floor\'s map, or to break a ward.', bomb: 'A bomb: thrown at a pack of adds or to blast a cracked wall open (a secret room).', pot_mp: 'A mana draught: a caster drinks one to cast a skill again at once.'})[k] + ' Or stop packing them, and drop the line that says they come later.'));
  if (!/\.rite\s*=|rite:\s*true/.test(read('src/sim/skills.js') + read('src/sim/arcs.js') + read('src/sim/guild.js'))) out.push(I('skills', 'Ascended rare skills need the rite at the Ashgate, which nothing ever grants: they can never be learned.', 'src/sim/skills.js', 'Grant the rite at the end of the main story (Act V), or as the reward of a world boss.'));
  if (!/revenge|retake|takeBack/i.test(read('src/sim/vault.js'))) out.push(I('raids', 'Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.', 'src/sim/vault.js', 'The revenge raid (M6): within 3 days, send the Company or a squad against the raiders\' hall to recover what they took.'));
  let endSrc = ''; try { endSrc = read('src/sim/endgame.js'); } catch (e) {}
  if (!/export function endDay/.test(endSrc)) out.push(I('end game', 'Nothing tracks the end game\'s five requirements (rank S, the Crypt of Ash cleared, top guild by renown 7 days running, the world boss, the random requirement).', 'src/sim', 'Track them, show them on the Guild screen without counts that give away the road (each one ticks when met), and end the realm when all five are met.'));
  return out; }

/* the long road (the user, 28 Oct: a casual player, about an hour a day plus time away, reaches the end game in about
   three months; renown paced to that, rank thresholds unchanged). One guild, played with no input for years of game
   time; measured against the casual clock: about 50 in-game days a real day (an hour of play, then time away that
   slows after 8 hours), so three months is about 4,500 in-game days. */
export const CASUAL_DAYS_PER_REAL_DAY = 50, END_TARGET = 4500;
export async function longRoad(opts){
  const out = [], DAYS = opts.days || 1500, {g, advance, M} = await player(opts.seed || 4100), Re = M.Re, G8 = Re.GRADES[8].lv[0];
  const at = {}; let lastRank = g.realm.rank;
  // count real game days (contracts move the clock on as well as the hours stepped through)
  while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); const d = Re.dayNo(g);
    if (g.realm.rank !== lastRank){ lastRank = g.realm.rank; at['rank ' + lastRank] = d; }
    const top = Math.max(...Object.values(g.heroes).map(h => h.lv)); for (const L of [20, 40, 60, G8]) if (top >= L && !at['lv' + L]) at['lv' + L] = d; }
  const real = d => (d/CASUAL_DAYS_PER_REAL_DAY).toFixed(0) + ' real days', lv = Math.max(...Object.values(g.heroes).map(h => h.lv));
  const line = Object.entries(at).map(([k, d]) => `${k} on day ${d} (${real(d)})`).join(', '), where = `seed ${opts.seed || 4100}, ${DAYS} days, no player input`;
  out.push(F('info', 'long road', `${line || 'nothing reached'}; at day ${DAYS}: rank ${g.realm.rank}, renown ${Math.round(g.realm.renown).toLocaleString('en')}, top level ${lv}, gold ${Math.round(g.gold).toLocaleString('en')}.`, where));
  const sDay = at['rank S'], gDay = at['lv' + G8];
  if (sDay && sDay < END_TARGET*.6) out.push(I('end game', `Rank S comes on day ${sDay} (${real(sDay)} for a casual player): well before the three months agreed (about ${END_TARGET} in-game days).`, where, 'Slow renown (its pay per contract, squads\' share, quests) so that rank S lands in the last third of the road; the thresholds stay as signed off.'));
  if (gDay && gDay < END_TARGET*.6) out.push(I('end game', `A hero reaches level ${G8} (Grade VIII, the Crypt of Ash) on day ${gDay} (${real(gDay)}): well before the three months agreed.`, where, 'Slow the XP curve past level 40 so that Grade VIII opens near the end of the road.'));
  if (!sDay && DAYS >= END_TARGET) out.push(I('end game', `No rank S in ${DAYS} days: the end game is out of reach for a casual player.`, where, 'Renown or the Map Room\'s reach is holding the guild back; see the long-road line above.'));
  return out; }
