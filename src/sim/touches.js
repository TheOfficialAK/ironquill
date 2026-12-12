/* A room's finishing touches past its top tier, each its own and each worth something (iq-m5-341 made them for the look
   only; the owner, 12 Dec: "finishing touches should mean something. it's all the same for every room which is.. lame").
   Every room that takes them (sim/livery.js FINISH_ROOMS) has three of its own, fitting what the room is for, and each
   does one small, stated thing where that thing is worked out in the simulation:
     rest and stress (sim/stress.js stressHour), moods at home (sim/hall.js tickHall), wounds (sim/guild.js, sim/vault.js),
     training XP and acumen (sim/hall.js, sim/squads.js), the tavern's recruits (sim/hall.js), the archive's share of the
     party's lore (src/main.js homeLearning), a famous trainer's time and fee (sim/trainers.js), the forge's pace, salvage
     and prices (sim/forge.js, sim/guild.js), mending and wear (sim/wear.js) and the repairs bill (sim/hall.js armouryBill),
     fears (sim/stress.js), renown (sim/guild.js), the raid's warning and how long what raiders took can be won back
     (sim/vault.js), the Company's pace on foot and horse and its fares (sim/travel.js), seeing through a false tale
     (sim/tales.js).
   The hard rule (the owner): no touch adds a combat stat, a die or a flat bonus to a fight; gear and skills decide fights,
   the same rules both sides. Each effect is a modest share on a system outside the fights.
   The save keeps the three slots it always had: g.livery.rooms = {room: {arras|rose|door: {start, ready, by, told}}}, slot
   one 'arras', two 'rose', three 'door' (the old arras, rose window and carved door). Each room reads its slots as its own
   touches, so a piece bought before is that room's touch in the same slot, nothing lost; the price and the days stay the
   slot's. Read here without the Treasury's imports (the realm's clock: an hour is 75 s, sim/realm.js). No dice. */
const HOUR_S = 75;
export const SLOTS = ['arras', 'rose', 'door'];
/* each slot's price (before the Treasury's scaling) and the days its piece takes to put up */
export const SLOT_COST = {arras: {base: 30000, days: 6}, rose: {base: 26000, days: 5}, door: {base: 22000, days: 4}};
/* {room: {slot: touch}}; a touch: name (its row), piece (its wall piece, view/walldeco.js), what (what it is), fx (the effect's
   key, read by touchK), k (its size), eff (what it does, in plain words, as its row, its tip and the feed say it) */
const t = (name, piece, what, fx, k, eff) => ({name, piece, what, fx, k, eff});
export const TOUCHES = {
  barracks: {
    arras: t('Feather mattresses', 'wd_featherbed', 'Deep feather mattresses and quilts on every bunk, the spares rolled on a shelf.', 'stressHome', .1, 'heroes at home let stress out 10% faster'),
    rose: t('A great hearth', 'wd_hearth', 'A wide stone hearth on the back wall, its embers banked through the night.', 'calmHome', .1, 'moods settle 10% faster at home'),
    door: t('A tall weapon rack', 'wd_armsrack', 'Spears, swords and a shield stood ready by the bunks for whoever takes the watch.', 'guardXp', .25, 'heroes on guard duty earn 25% more XP')},
  tavern: {
    arras: t('A minstrels\' corner', 'wd_minstrel', 'A lute, pipes and a drum on their pegs, and always someone willing to play them.', 'moodLift', .02, 'resting moods settle 2% higher at home'),
    rose: t('A wall of casks', 'wd_casks', 'Casks of the house ale racked along the wall: word of a good cellar travels.', 'recruitSoon', .1, 'new recruits come 10% sooner'),
    door: t('A hiring board', 'wd_hireboard', 'A board where the guild pins up what it looks for in a recruit.', 'recruitSharp', .02, 'recruits arrive a little sharper (+0.02 acumen)')},
  infirmary: {
    arras: t('A herb-drying rack', 'wd_herbrack', 'Bundles of yarrow, comfrey and feverfew drying on a frame above the cots.', 'mend', .1, 'wounds mend 10% faster'),
    rose: t('A garden window', 'wd_sickwindow', 'A wide window onto the herb garden, pots of herbs on its sill.', 'woundStress', .25, 'the wounded at home let stress out 25% faster'),
    door: t('A surgeon\'s cabinet', 'wd_surgeon', 'Salves, tinctures, splints and a surgeon\'s saw, each in its place.', 'raidMend', .15, 'wounds from a raid on the hall mend 15% faster')},
  yard: {
    arras: t('Straw targets', 'wd_pells', 'Straw butts for the archers beside a pell post hacked by a hundred blades.', 'trainXp', .1, 'training earns 10% more XP'),
    rose: t('A rack of practice arms', 'wd_practice', 'Wooden swords, staves and blunted spears, weighted like the real thing.', 'trainSharp', .1, 'training sharpens acumen 10% faster'),
    door: t('A shaded water butt', 'wd_waterbutt', 'A butt of cold water under a little awning, a bench beside it for between bouts.', 'trainCalm', .5, 'heroes in training settle their moods half again as fast')},
  archive: {
    arras: t('Shelves of chronicles', 'wd_chronicles', 'The guild\'s chronicles bound in leather, every master it fought written down.', 'archiveShare', .05, 'heroes at home learn 5% more of the party\'s lore of each boss, up to all of it'),
  rose: t('A reading lectern', 'wd_lectern', 'A lectern under a good lamp, where a trainer\'s lessons are read over.', 'lessonHours', .2, 'a famous trainer\'s lesson takes a fifth less time'),
  door: t('A scholar\'s desk', 'wd_scholardesk', 'A desk for letters, where the clerk writes to teachers across the realm.', 'trainerCost', .1, 'a famous trainer costs 10% less')},
  forge: {
    arras: t('A great bellows', 'wd_bellows', 'A great leather bellows on a chain that keeps the fire white-hot.', 'forgeFast', .1, 'the forge works its orders 10% faster'),
    rose: t('A wall of fine tools', 'wd_finetools', 'Tongs, punches, files and fullers, each on its own nail.', 'salvage', .05, 'salvage yields 5% more materials'),
    door: t('A charcoal bunker', 'wd_coalbin', 'Charcoal bought by the cartload, never by the sack.', 'forgeGold', .05, 'forge orders cost 5% less gold')},
  armoury: {
    arras: t('An oiling bench', 'wd_oilbench', 'A whetstone wheel, oil and rags, where the day\'s nicks are worked out.', 'hallMend', .1, 'gear is mended 10% faster at the hall'),
    rose: t('Pegs of spare straps', 'wd_straps', 'Spare straps, buckles and rings hung ready for any broken fitting.', 'repairBill', .05, 'repairs after a contract cost 5% less'),
    door: t('A fitting board', 'wd_fitboard', 'A board marked with every hero\'s fittings, so each piece goes out true.', 'wearLess', .05, 'gear wears 5% slower on contracts')},
  chapel: {
    arras: t('A carved screen of saints', 'wd_saints', 'An oak screen of carved saints, worn smooth where hands have touched them.', 'fearFade', .2, 'fears fade with time a fifth sooner'),
    rose: t('A stained rose window', 'wd_rose', 'A round window of coloured glass in the guild\'s colours, set in carved stone.', 'chapelStress', .25, 'the chapel eases stress 25% more'),
    door: t('A stand of votive candles', 'wd_votive', 'Candles lit for the fallen and the far away, never all out at once.', 'fearCare', .5, 'a fear is tended at the chapel half again as fast')},
  maproom: {
    arras: t('A great chart of the realm', 'wd_realmchart', 'The whole realm on one chart, roads and fords kept up by every party home.', 'footFast', .05, 'the Company goes 5% quicker on foot and horse'),
    rose: t('A surveyor\'s instruments', 'wd_survey', 'A quadrant, a chain and a sighting staff, for reading the ground before the party goes.', 'taleSpot', .1, 'the charts see through a false tale twice as often'),
    door: t('A rack of road books', 'wd_roadbooks', 'Every coach, barge and ship\'s fares and days, copied and kept.', 'fare', .1, 'coach, boat and ship fares cost 10% less')},
  trophy: {
    arras: t('An arras of the guild\'s deeds', 'wd_arras', 'A great arras three panels wide, the guild\'s arms and the Company on the march.', 'renown', .05, 'contracts bring 5% more renown'),
    rose: t('A watch bell', 'wd_watchbell', 'A bronze bell on an iron bracket, its rope to hand; it carries to the gate.', 'raidWarn', .25, 'a raid is seen coming 6 hours sooner'),
    door: t('An iron-bound door', 'wd_irondoor', 'An oak door bound in iron with a great lock, and a tally of all the hall holds.', 'stolenDays', 1, 'what raiders take can be won back for 4 days, not 3')}};
export const TOUCH_ROOMS = Object.keys(TOUCHES);
export const touchOf = (room, slot) => (TOUCHES[room] || {})[slot] || null;
/* a touch up and ready in a room */
export const touchOn = (g, room, slot) => { const q = ((((g && g.livery) || {}).rooms || {})[room] || {})[slot]; return !!(q && q.ready <= Math.floor(((g && g.clock) || 0)/HOUR_S)); };
/* each effect's room and slot (every effect belongs to one touch) */
export const FX_AT = {}; for (const [room, S] of Object.entries(TOUCHES)) for (const [slot, T] of Object.entries(S)) FX_AT[T.fx] = [room, slot, T.k];
/* an effect's size while its touch is up, else 0 (the readers: 1 + touchK for a rate, 1 - touchK for a cost or a time) */
export const touchK = (g, fx) => { const q = FX_AT[fx]; return q && touchOn(g, q[0], q[1]) ? q[2] : 0; };
/* a touch's row: its name and what it does ("Feather mattresses · heroes at home let stress out 10% faster") */
export const touchLine = (room, slot) => { const T = touchOf(room, slot); return T ? `${T.name} · ${T.eff}` : ''; };
/* the Steward's order (most useful first): wounds and stress, training, mending and repairs, the forge, then the rest */
export const TOUCH_ORDER = [['infirmary', 'arras'], ['barracks', 'arras'], ['yard', 'arras'], ['armoury', 'rose'], ['armoury', 'arras'], ['forge', 'arras'], ['chapel', 'rose'],
  ['trophy', 'rose'], ['barracks', 'rose'], ['tavern', 'arras'], ['infirmary', 'rose'], ['yard', 'rose'], ['forge', 'rose'], ['armoury', 'door'], ['archive', 'arras'], ['trophy', 'arras'],
  ['maproom', 'arras'], ['forge', 'door'], ['tavern', 'rose'], ['chapel', 'door'], ['chapel', 'arras'], ['barracks', 'door'], ['yard', 'door'], ['infirmary', 'door'], ['trophy', 'door'],
  ['archive', 'rose'], ['archive', 'door'], ['tavern', 'door'], ['maproom', 'door'], ['maproom', 'rose']];
