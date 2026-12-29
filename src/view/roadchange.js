/* The road changes (29 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to
   place"): what stands by a plain stretch of the road the Company walks (view/roadstrip.js), who is at work there, who
   is met and how the road itself lies, by what is true in the realm that day: the month's work in the fields, the woods,
   the fens and the passes; what the Ashen Cult, the great beasts and the war have done to the country; and what the guild
   has paid for on its roads (sim/roads.js: paving, bridges, waystations, by the player or the Steward). Read only, seeded
   by the stretch, worked out once a journey so nothing changes under their feet; nothing here is in the save. */
import { hashSeed } from '../sim/rng.js';
import { dayNo } from '../sim/realm.js';
import { dateOf } from '../sim/calendar.js';
import { REGIONS, placeById } from '../sim/world.js';
import { placePt } from '../sim/company.js';
import { roadWorks } from '../sim/roads.js';
import { routeLine, lineAt } from '../sim/roadline.js';
import { cultThreat, cultBroken, CULT_AT } from '../sim/cult.js';
import { scorchedPlaces } from '../sim/works.js';
import { warOn } from '../sim/ashfall.js';

/* how near (map pixels) a burned place, a burned farm, a guild's road and its inn or bridge must lie; the days a beast's
   burned farm and a won war are still seen; of the plain stretches (every other one), how many show the season */
export const CHANGE = {near: 95, farm: 45, road: 9, spot: 40, days: 28, joy: 56, season: .78, trouble: .45};
/* the sets: what stands there ('type#v' in one look of its own), and who is about by day [role, work, 'child' or nothing, how far along it when not
   evenly spread] */
export const SETS = {
  plough: {objs: ['ox_plough', 'ox_harrow'], who: [['farmer', 'mend'], ['farmer', 'point']]},
  sow: {objs: ['ox_harrow', 'cx_sackheap'], who: [['farmer', 'scatter'], ['farmer', 'scatter']]},
  hay: {objs: ['ox_haycock', 'ox_haywain', 'ox_haycock'], who: [['farmer', 'stir'], ['farmer', 'haul'], ['farmer', 'stir']]},
  reap: {objs: ['ox_stookrow', 'tx_harvestwain'], who: [['farmer', 'chop'], ['farmer', 'chop'], ['farmer', 'sip']]},
  apples: {objs: ['ox_applecrates', 'ox_ciderpress', 'ox_applecrates'], who: [['farmer', 'sort'], ['farmer', 'crank']]},
  wood: {objs: ['ox_cordwood', 'ox_logstack'], who: [['porter', 'saw'], ['porter', 'chop']]},
  mired: {objs: ['plankpile', 'handcart#3'], who: [['carter', 'haul'], ['farmer', 'point']]},
  flood: {objs: ['fx_peatflood', 'plankpile'], who: [['fisher', 'mend', '', .8], ['fisher', 'look', '', 1.02]]},
  ice: {objs: ['ox_iceblocks', 'tx_sledgerack'], who: [['porter', 'saw'], ['porter', 'haul']]},
  snow: {objs: ['ox_snowfence', 'tx_snowheap', 'tx_sledgerack'], who: [['porter', 'sweep'], ['porter', 'haul']]},
  hedge: {objs: ['ox_laidhedge', 'ox_withybundles'], who: [['farmer', 'chop'], ['farmer', 'mend']]},
  lambs: {objs: ['ox_hurdlepen', 'ox_fodderrack'], who: [['farmer', 'kneel'], ['farmer', 'leanon']]},
  shear: {objs: ['ox_hurdlepen', 'ox_shearingboard', 'ox_woolweigh'], who: [['farmer', 'kneel'], ['farmer', 'sort'], ['farmer', 'haul']]},
  bees: {objs: ['ox_skeps', 'ox_skeps', 'tx_honeystall'], who: [['farmer', 'look'], ['farmer', 'sort']]},
  geese: {objs: ['ox_goosegreen', 'ox_stile'], who: [['farmer', 'scatter', 'child']]},
  clamp: {objs: ['ox_potatoclamp', 'cx_sackheap'], who: [['farmer', 'rummage'], ['farmer', 'stir']]},
  thresh: {objs: ['ox_threshfloor', 'ox_winnowing'], who: [['farmer', 'mallet'], ['farmer', 'sweep']]},
  snowman: {objs: ['tx_snowman', 'tx_snowheap'], who: [['farmer', 'cheer', 'child'], ['farmer', 'scatter', 'child']]},
  reeds: {objs: ['ox_reedstooks', 'ox_reedstooks', 'ox_withysoak'], who: [['fisher', 'chop'], ['fisher', 'sort']]},
  peat: {objs: ['fx_peathag', 'handcart#1'], who: [['farmer', 'stir'], ['farmer', 'haul']]},
  fowl: {objs: ['fx_fowlnet', 'fx_creels'], who: [['fisher', 'mend'], ['fisher', 'look']]},
  char: {objs: ['ox_charstack', 'ox_cordwood', 'ox_charhut'], who: [['porter', 'stir'], ['porter', 'sit']]},
  bark: {objs: ['ox_barkstack', 'ox_logstack', 'ox_barkstack'], who: [['porter', 'scatter'], ['porter', 'haul']]},
  hides: {objs: ['ox_dryrack', 'fx_hide'], who: [['hermit', 'wipe']]},
  sift: {objs: ['tx_ashsieve', 'tx_ashcart'], who: [['miner', 'sort'], ['miner', 'haul']]},
  nets: {objs: ['fx_dryrack', 'fx_creels'], who: [['fisher', 'hang'], ['fisher', 'mend']]},
  burned: {objs: ['fx_burntfarm', 'handcart#1'], who: [['farmer', 'mourn'], ['farmer', 'pry']]},
  rebuild: {objs: ['fx_burntbarn', 'plankpile', 'stonepile'], who: [['porter', 'saw'], ['farmer', 'mallet'], ['porter', 'haul']]},
  flight: {objs: ['leanto', 'handcart#4', 'cx_sackheap'], who: [['farmer', 'sit'], ['farmer', 'huddle', 'child'], ['farmer', 'look']]},
  post: {objs: ['cx_palisade', 'cx_alarm', 'cx_torchstake'], who: [['guard', 'look'], ['guard', 'shift']]},
  muster: {objs: ['cx_haulcart', 'cx_palisade', 'cx_torchstake'], who: [['guard', 'grind'], ['guard', 'sit'], ['smith', 'mallet']]},
  joy: {objs: ['ox_bunting', 'bannerpole'], who: [['farmer', 'wave'], ['farmer', 'cheer', 'child']]},
  menders: {objs: ['tx_roadmending', 'stonepile', 'barrow', 'bannerpole'], who: [['porter', 'mallet'], ['porter', 'haul'], ['smith', 'point']]},
  paved: {objs: ['ox_milestone', 'lanternpost', 'bannerpole'], who: [['porter', 'sweep']]},
  inn: {objs: ['tx_troughrow', 'ox_relayrail', 'bannerpole'], who: [['ostler', 'brush'], ['ostler', 'pump'], ['carter', 'sip']]},
  shut: {objs: ['tx_troughrow', 'ox_relayrail'], who: []}};
const SNOWY = new Set(['peaks', 'fells', 'snow', 'tundra']);
/* the month's work, by the ground (sim/calendar.js: 0 Thawmoot, 3 Highsun, 5 Reaping, 9 Frostmoot, 11 Candlemark); by turns
   along the road, so the same work is never seen twice running where there are two */
const FARM = [['plough', 'hedge', 'lambs'], ['sow', 'lambs', 'geese'], ['shear', 'bees', 'lambs'], ['shear', 'bees', 'geese'], ['hay', 'bees', 'hay', 'shear'], ['reap', 'geese', 'reap', 'bees'], ['apples', 'clamp', 'geese'], ['mired', 'clamp', 'thresh'], ['wood', 'thresh', 'hedge'], ['wood', 'thresh', 'hedge'], ['snowman', 'thresh', 'wood'], ['plough', 'hedge', 'lambs']];
export function seasonSet(ground, month, turn = 0){
  const L = SNOWY.has(ground) ? month >= 8 || month === 0 ? ['snow', 'wood', 'snowman'] : month < 3 ? ['mired'] : ['shear', 'hides'] :
    ground === 'marsh' ? month < 2 || month === 7 ? ['flood', 'fowl'] : month === 9 || month === 10 ? ['ice', 'reeds'] : month >= 3 && month < 7 ? ['reeds', 'peat', 'fowl'] : ['fowl'] :
    ground === 'wood' || ground === 'weald' ? month >= 6 || month === 0 ? ['wood', 'char', 'hides'] : ['char', 'bark'] :
    ground === 'farm' || ground === 'hills' ? FARM[month] : ground === 'ash' ? ['char', 'sift'] : ground === 'skerry' ? ['nets', 'hides'] : [];
  return L.length ? L[turn % L.length] : null; }
/* the soft months: the thaw, and the rains of Mistmoon; never on rock, ash or frozen ground */
export const muddy = (ground, month) => (month === 0 || month === 7) && (ground === 'farm' || ground === 'marsh' || ground === 'wood' || ground === 'weald' || ground === 'hills');

/* the hands in the fields and the woods on a stretch with nothing else on it, by the month (null: as at any time) */
export const fieldWork = (map, month) => map !== 'farm' ? null : month < 2 ? [['farmer', 'scatter']] : month === 4 ? [['farmer', 'stir']] : month === 5 ? [['farmer', 'chop'], ['farmer', 'chop']] : month >= 9 ? [] : [['farmer', 'chop'], ['farmer', 'look']];

const LINES = new Map(), lineOf = s => { let L = LINES.get(s.id); if (!L) LINES.set(s.id, L = routeLine([s.a, s.b])); return L; };
const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((p[0] - a[0])*dx + (p[1] - a[1])*dy)/(dx*dx + dy*dy || 1))); return Math.hypot(p[0] - a[0] - dx*k, p[1] - a[1] - dy*k); };
const offLine = (p, L) => { let d = Infinity; for (let i = 1; i < L.length; i++) d = Math.min(d, segD(p, L[i - 1], L[i])); return d; };
/* the realm as it stands on the day they set out, read once a journey */
export function realmNow(g, day){ const cult = !cultBroken(g) && cultThreat(g) >= CULT_AT.roads, A = g.realm.ashfall || {}, burned = [];
  for (const q of scorchedPlaces(g)){ const p = placePt(g, q.place); if (p) burned.push({pt: p, r: CHANGE.near, k: q.rebuilding ? 'rebuild' : 'burned'}); }
  for (const b of (g.realm.beasts && g.realm.beasts.list) || []) for (const q of b.burned || []) if (day - q.day < CHANGE.days) burned.push({pt: q.pt, r: CHANGE.farm, k: day - q.day < 9 ? 'burned' : 'rebuild'});
  return {month: dateOf(day).month, turn: day % 3, cult, war: !!A.ask || warOn(g), joy: A.last && A.last.won && day - A.last.day < CHANGE.joy, burned, works: roadWorks(g)}; }
/* what is true of one plain stretch. S {seed, pt, region}, n its number, near(p) the distance from this stretch to p when
   no other stretch of the leg lies nearer, else null: {set, going 'mud' 'paved' or null, map or null, ground} */
export function changeOf(N, S, n, near){ const ground = (REGIONS[S.region] || REGIONS.vellmarch).ground || 'farm', out = {set: null, going: muddy(ground, N.month) ? 'mud' : null, map: null, ground}; if (!S.pt) return out;
  const within = (p, r) => { const d = near(p); return d != null && d <= r; };
  for (const w of N.works){ const L = lineOf(w.s); if (offLine(S.pt, L) > CHANGE.road) continue;
    if (w.k === 'pave'){ if (w.done) out.going = 'paved'; if (!out.set && w.building && n % 2) out.set = 'menders'; if (!out.set && w.done && n % 4 === 1) out.set = 'paved'; }
    else if (w.k === 'inn'){ if (within(lineAt(L, .5), CHANGE.spot)) out.set = w.building ? 'menders' : w.shut ? 'shut' : 'inn'; }
    else if (w.k === 'bridge' && w.s.river && within([w.s.river.x, w.s.river.y], CHANGE.spot)) out.map = w.building ? 'bridgemend' : 'newbridge'; }
  if (out.set || out.map) return out;
  for (const b of N.burned) if (within(b.pt, b.r)){ out.set = b.k; return out; }
  const h = hashSeed('roadchange', S.seed) % 1000/1000;
  if (n % 2){ if (h < CHANGE.trouble) out.set = N.war ? 'muster' : N.joy ? 'joy' : N.cult ? h < CHANGE.trouble*.5 || !(N.burned.length) ? 'post' : 'flight' : null; }
  else if (h < CHANGE.season) out.set = seasonSet(ground, N.month, Math.floor(n/2) + N.turn);
  if (out.set === 'mired' && out.going === 'paved') out.set = null;      /* (nothing sinks on a paved road) */
  return out; }

/* who else is on the road for it (added to view/roadwalk.js FOLK), and how much oftener or seldomer the rest are met */
export const MORE = {
  haywain: {role: 'carter', cart: true, load: 0, from: 6, to: 20, w: 4, on: 'farm|hills', when: N => N.month === 4}, harvest: {role: 'carter', cart: true, load: 4, from: 6, to: 20, w: 4, on: 'farm|hills', when: N => N.month === 5}, orchard: {role: 'carter', cart: true, load: 3, from: 6, to: 20, w: 3, on: 'farm|hills|wood', when: N => N.month === 6},
  reapers: {role: 'farmer', n: [3, 4], from: 5, to: 21, w: 3, on: 'farm|hills', when: N => N.month === 4 || N.month === 5}, logs: {role: 'porter', n: [1, 2], hold: 'haul', from: 6, to: 18, w: 2.5, on: 'farm|hills|wood', when: N => N.month >= 8},
  fled: {role: 'farmer', n: [2, 3], hold: 'sack', child: true, from: 5, to: 22, w: 4, when: N => N.burned.length > 0}, levy: {role: 'guard', n: [3, 5], from: 5, to: 22, w: 6, when: N => N.war}};
export const often = (k, N) => k === 'watch' ? N.cult || N.war ? 3 : 1 : k === 'family' || k === 'player' ? N.cult || N.war ? .3 : 1 : k === 'carter' || k === 'pedlar' ? N.month >= 9 || N.month === 0 ? .6 : 1 : 1;

/* what is said of it as they come up to it (a, b by turns): once a journey for each kind, and not every time */
const SAY = {
  plough: [['That one has hit a stone.', 'How do you know?', 'Listen. The stone is being told about its mother.'], ['That furrow bends.', 'It goes round something.', 'Round what?', 'Whatever his grandfather went round.'], ['Smell that. Turned earth.', 'It smells of worms.', 'Yes. Good, is it not?']],
  sow: [['Half of that goes to the crows.', 'And they still sow it?', 'They sow for the crows as well. You have to.'], ['Mind the edge. That is sown.', 'It looks like mud.', 'It is bread. It just takes its time.']],
  hay: [['Want to stop and lend a hand?', 'You want to lie in it.', 'After. I would lend a hand first.'], ['They keep looking up.', 'At us?', 'At that cloud. We are no trouble to hay.'], ['My nose has gone.', 'It is the hay.', 'I know what it is. It is the same every year.']],
  reap: [['Listen. They cut in time.', 'So do we, on a good day.', 'Not that well.'], ['One of them has been at that row since dawn.', 'Which?', 'The one nobody is talking to.'], ['They leave the last corner standing.', 'For whom?', 'For whoever comes after dark. Nobody asks.']],
  apples: [['One. For the road.', 'Ask first.', 'I did ask. With my eyes.', 'That is not asking.'], ['The good ones go in straw.', 'And the bruised?', 'Those are the ones they are smiling about.']],
  wood: [['That is a lot of wood.', 'It is a long winter.', 'Then it is not a lot of wood.'], ['Ash burns green. Did you know that?', 'Everybody knows that.', 'I only learned it last year.'], ['The saw wants two.', 'It has two.', 'It has one and a man who is resting.']],
  mired: [['Do not stand behind it.', 'Why not?', 'That one stood behind it.'], ['That was a road in summer.', 'It will be one again.', 'It has my boot. I should like that back sooner.'], ['We could go round by the field.', 'So did the cart.', '...', 'I see.']],
  flood: [['It is up to the third plank.', 'What is on the fourth?', 'Somebody\'s dinner, by the look of it.'], ['Where does the path go?', 'Down.', 'And then?', 'They say it comes up again.']],
  ice: [['They will sell that in summer.', 'Water?', 'Cold water. That is the clever part.'], ['Is it thick enough to stand on?', 'They are standing on it.', 'They are smaller than you.']],
  snow: [['They clear it and it blows back.', 'They know.', 'Then why do it?', 'Because you and I are walking on it.'], ['The fence is to stop the snow?', 'To tell it where to lie down.', 'And does it listen?', 'Better than sheep.'], ['Keep to where they have dug.', 'What is either side?', 'More of the same. Deeper.']],
  hedge: [['They cut it half through and lay it down.', 'And it lives?', 'It grows thicker for it. I try not to think about that.'], ['My aunt could lay a hedge a pig could not get through.', 'Did a pig try?', 'Every year. The same pig.']],
  lambs: [['That one is an hour old.', 'It is already walking.', 'More or less. Give it till supper.'], ['Do not coo at it.', 'I was not cooing.', 'You were about to.'], ['Two on one side, three on the other.', 'So?', 'So somebody was up all night.']],
  shear: [['It looks so surprised.', 'So would you.', 'I pay a barber for that feeling.'], ['Whole fleece, one piece. See that?', 'Do that to my cloak and I will be cross.']],
  bees: [['Walk slowly.', 'I am walking slowly.', 'You are walking quickly, slowly.'], ['You are meant to tell the bees the news.', 'What news?', 'Births, weddings. That we came by.'], ['Honey, or no honey?', 'You are asking me that?', 'I was being polite.']],
  geese: [['Do not look at the big one.', 'Which?', 'The one looking at you.'], ['I have faced worse.', 'Than a goose?', 'No. I heard myself say it.']],
  clamp: [['What is under there?', 'Next spring, mostly.', 'It looks like a grave.', 'It is roots. Everything looks like a grave to you.'], ['Straw, then earth, then a hole at the top.', 'Why the hole?', 'So it can breathe. So they say.']],
  thresh: [['You can hear that a field off.', 'I like it. It sounds like getting on with things.'], ['The chaff goes where the wind goes.', 'It is going in my eyes.', 'Then that is where the wind goes.']],
  snowman: [['He has a better hat than you.', 'He can keep it. He needs it.'], ['Who is it meant to be?', 'By the belly, somebody they know.']],
  reeds: [['That will be somebody\'s roof.', 'It looks like a wet broom.', 'So does a roof, before.'], ['How do they know where the bottom is?', 'They know where it was yesterday.']],
  peat: [['They burn mud here.', 'Old mud.', 'Does that help?', 'Ask me by the fire tonight.'], ['It is warm work, for a bog.', 'Mind that edge. It goes down further than it looks.']],
  fowl: [['Hush a moment.', 'Why?', 'They have been sat there since dark, and here come we.'], ['Duck, for supper?', 'Not after the noise you made.']],
  char: [['It is not on fire, it is only thinking about it.', 'For how long?', 'Days. Somebody has to sit with it.'], ['He sleeps on a stool with one leg.', 'Why one?', 'If he nods off, he falls off.'], ['Is that smoke all right?', 'White is all right. Blue is not.', 'And that?', 'Whitish. Walk on.']],
  bark: [['What do they want the bark for?', 'Your boots.', 'My boots are leather.', 'They are now.']],
  hides: [['That was a big one.', 'It was. Do not say so to him or we shall be here till dark.'], ['Breathe through your mouth.', 'Now I can taste it.']],
  sift: [['They are looking for something in the ash.', 'Iron. Glass. Whatever did not mind the heat.'], ['Does it ever get out of their clothes?', 'They have stopped asking it to.']],
  nets: [['Every knot by hand.', 'And the sea undoes them.', 'And back they sit.'], ['You mended a net once.', 'I mended it to my sleeve.']],
  burned: [['Do we stop?', 'And say what?', '...', 'Take your hat off, at least.'], ['The hearth is still standing.', 'It always is.'], ['Somebody planted those beans in rows.', 'I saw.', 'They will still come up. That is what gets me.']],
  rebuild: [['New timber. Smell it.', 'They have kept the old doorstep.', 'I would have, too.'], ['That was quick work.', 'It was not quick for them.']],
  flight: [['Have we bread to spare?', 'Some.', 'Then we have bread to spare.'], ['The little one has a cat in that sack.', 'It moved. I thought it was a goose.', 'Say nothing. The mother does not know yet.'], ['They will not want to talk.', 'No.', 'Nod, then. Slowly.']],
  post: [['They are very young.', 'So were you.', 'I was never that clean.'], ['They looked at our boots, not our faces.', 'Boots say where we have been.', 'And where was that?', 'They let us by, so nowhere bad.'], ['Is that bell for us?', 'It is for whoever comes after dark.', 'Then we should be gone by dark.']],
  muster: [['Count them.', 'I did.', 'And?', 'Walk on. I will tell you tonight.'], ['He is sharpening that for the third time.', 'It is not for the edge. It is for his hands.'], ['One of them knew us.', 'Did he wave?', 'No. He stood up straighter.']],
  joy: [['What is it all for?', 'You were there.', 'Oh. That.', 'Yes. That.'], ['The child is waving at you.', 'At all of us.', 'No. I moved, and the hand followed.', 'Wave back, then!']],
  menders: [['That is our coin they are hammering in.', 'It looks better there than in the chest.'], ['Go round, he says.', 'It is our road.', 'It is his until the stones are set.'], ['He sets each one twice.', 'Why?', 'He says once is for show.']],
  paved: [['My feet like this.', 'Your feet should thank the guild.', 'My feet are the guild.'], ['Our colours. Out here.', 'The wind has been at them.', 'Good. It means they stayed up.'], ['It sounds different.', 'What does?', 'Us. We sound as if we are going somewhere.']],
  inn: [['Water, at least. Let me fill this.', 'You filled it an hour ago.', 'This is ours, though. It tastes better.'], ['He knows every horse by name.', 'And the riders?', 'He says riders all look alike.']],
  shut: [['Nobody home.', 'It wants keeping, a place like that.', 'It wanted paying.']]};
const SAID = new Set();      /* (never the same one twice while the game is open) */
export function saySet(k, seed){ const L = SAY[k] || []; for (let i = 0; i < L.length; i++){ const q = L[((seed >>> 0) + i) % L.length]; if (!SAID.has(q)){ SAID.add(q); return q; } } return null; }
export const sayCounts = () => Object.fromEntries(Object.entries(SAY).map(([k, L]) => [k, L.length]));
export const sayAll = () => Object.values(SAY).flat(2);
