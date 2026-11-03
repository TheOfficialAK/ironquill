/* The person in charge of a place, tapped (iq-m5-115, the user, 3 Nov: "the NPC in charge of a visitable place
   (barkeep, trader, smith, priest...): tap them to see a conversation, rumours or a quest to start").

   Every building heroes can visit has someone who runs it: the head of its trade in the life engine's people (sim/life.js
   population, `head`), else the senior hand who works there, else (a signature building the people do not staff: the
   tale room, the weirs, the parlour) a keeper of the view's own (view/citymap.js keeperOf), who talks and passes on a
   rumour but has no work to give. Tapped in the town, a card (view/keepercard.js) says who they are, a few lines of
   talk in their own words by the kind of place, its mood, the weather, the hour and what is going on in the town (a feast,
   a raid, the Cult, how the town thinks of the guild), a rumour (a local legend, a dungeon near by, a rival guild's
   doings, the Cult), and, if they have it, work: a town quest of their own (sim/life.js keeperQuest), offered to the
   player, TAKE IT UP or NOT NOW, through the quest log (sim/questlog.js acceptQuest).

   In person only: the talk and the work only while the Company is in that town (else the card says who they are and why
   it waits). The talk and the rumour are words only (their own random stream, never the sim's; nothing heard is charted
   or written in the journal); the work is the only thing that moves the guild, and only when the player takes it up.

   How it joins the quest rework (branch work-quests111, iq-m5-111, not on main when this was built): that branch has the
   keepers' card as sim/keepers.js and view/talkcard.js, opened by hud.openTalk(pid) with the marks over heads. Both key
   a keeper by the same person id (`place:n`, sim/life.js personById); when it lands, hud.openKeeper (this card) hands a
   population keeper to openTalk, this module's talk table feeds its greeting, and keeperWork gives way to its WORK. The
   tap on the keeper in the town and the walls lowered to peek in stay as built here. Keeper dialogue lives in this file's
   own tables (the hero talk of work-talk114 is left alone). */
import { personById, fixLife, keeperQuest, QUESTS } from './life.js';
import { placeById } from './world.js';
import { SITES, NODES, weatherAt, HOUR, rankIndex } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { standingAt, feastAt } from './places.js';
import { raidedNow } from './changes.js';
import { legendsOf } from './legends.js';
import { companyPlace } from './company.js';
import { seasonAt, today } from './calendar.js';
import { questEntry } from './questlog.js';
import { the } from './words.js';

/* work: the share of keepers with a quest of their own on a given stay; every: hours a keeper's talk stays the same */
export const KEEPER_TUNE = {work: .45, every: 2, offered: 4};      // offered: no keeper offers more while so many town quests wait offered
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const placeOf = pid => String(pid).slice(0, String(pid).lastIndexOf(':'));
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* the kinds of place, for what is said in them */
const GROUP = {tavern: 'drink', inn: 'drink', longhouse: 'drink', taleroom: 'drink', parlour: 'drink', sagahouse: 'drink', meadhall: 'drink',
  market: 'trade', tradepost: 'trade', apothecary: 'trade', jeweller: 'trade', tailor: 'trade', bakery: 'trade', fishhall: 'trade', markethall: 'trade', glassworks: 'trade', chandlery: 'trade', tannery: 'trade', mcompanies: 'trade', bank: 'trade', assayhouse: 'trade', weirs: 'trade', stiltloft: 'trade', boathouse: 'trade', shipwrights: 'trade', lifeboathouse: 'trade',
  smithy: 'smith', forge: 'smith', armoury: 'smith', anvilhall: 'smith', crafthall: 'smith', bellfoundry: 'smith', pithead: 'smith',
  temple: 'faith', shrine: 'faith', churchhouse: 'faith', chapel: 'faith', poorhouse: 'faith',
  stables: 'horse', coltbarn: 'horse', fold: 'horse', barn: 'horse',
  library: 'learned', courthall: 'learned', guild: 'learned', castle: 'learned', manor: 'learned',
  barracks: 'watch', arms: 'watch', watchhut: 'watch', lodge: 'watch', wisphouse: 'watch', bothy: 'watch',
  bathhouse: 'bath', spa: 'bath'};
export const groupOf = svc => GROUP[svc] || 'other';

/* who runs a building the life engine's people do not staff (a signature building, a work): what they are called, and the
   trade they work at in the view (view/perform.js TRADES), so they keep its hours at its furniture */
export const KEEPER_ROLE = {taleroom: ['keeper of the tale room', 'innkeeper'], parlour: ['keeper of the parlour', 'innkeeper'], sagahouse: ['skald', 'innkeeper'], meadhall: ['mead-hall keeper', 'innkeeper'],
  weirs: ['weir-keeper', 'trader'], stiltloft: ['net-loft keeper', 'trader'], boathouse: ['boatwright', 'trader'], shipwrights: ['master shipwright', 'trader'], lifeboathouse: ['lifeboat coxswain', 'trader'], fishhall: ['warden of the fish hall', 'trader'],
  barn: ['farmer', 'farmer'], fold: ['shepherd', 'farmer'], coltbarn: ['horse-breaker', 'ostler'], watchhut: ['barrow-watcher', 'watchman'], wisphouse: ['causeway-keeper', 'watchman'], bothy: ['charcoal-burner', 'woodcutter'],
  churchhouse: ['churchwarden', 'priest'], courthall: ['clerk of the court', 'scholar'], pithead: ['pit captain', 'smith'], anvilhall: ['master of the Anvil Hall', 'smith'], lodge: ['master of the hunt', 'watchman'],
  fortune: ['fortune-teller', 'trader'], prizebooth: ['ringmaster', 'trader'], markethall: ['warden of the market hall', 'trader'], crafthall: ['master of the craft hall', 'smith'],
  glassworks: ['master glassmaker', 'trader'], chandlery: ['ship chandler', 'trader'], tannery: ['master tanner', 'trader'], assayhouse: ['assay master', 'scholar'], bellfoundry: ['bellfounder', 'smith'], mcompanies: ['warden of the merchant companies', 'scholar']};
const FIRST = ['Aldo', 'Bertil', 'Cora', 'Dunstan', 'Edda', 'Fenn', 'Greta', 'Hob', 'Ilsa', 'Jory', 'Katrin', 'Lowe', 'Mabel', 'Nell', 'Osgar', 'Petra', 'Quill', 'Rowan', 'Sabine', 'Tobin', 'Ulla', 'Wat', 'Yolanda', 'Elric'];
const FAMILY = ['Ashdown', 'Brightwater', 'Coppersmith', 'Dunmore', 'Fallow', 'Gorse', 'Hartwell', 'Kettle', 'Larkin', 'Marsh', 'Oakes', 'Pell', 'Reed', 'Sallow', 'Thatcher', 'Underhill', 'Wren', 'Yarrow'];
/* a view keeper's name: the same for the building every time */
export const keeperName = (place, key) => { const h = hashSeed('keepername', place, key); return `${FIRST[h % FIRST.length]} ${FAMILY[(h >>> 7) % FAMILY.length]}`; };

/* the talk: a few lines in their own words. Openers by the kind of place (s: Strangers, k: the guild known here, f:
   friends of the town and better); the weather; the hour; what is going on. {h}: a hero of the Company, «G»: the guild */
const OPEN = {
  drink: {s: ['Sit where you like. The ale is honest, the stew less so.', 'New faces. You\'ll want the corner table; the regulars bite.', 'Coin first, songs after. House rule.', 'We get your sort through now and then. Keep your blades sheathed and we\'ll get on.'],
    k: ['Back again? Your usual table\'s free.', 'Ah, «G». The cellar\'s been waiting for you.', 'There\'s a barrel just tapped, if {h} is buying.', 'Wipe your boots and pull up a stool.'],
    f: ['{h}! The first one\'s on the house, and don\'t tell the others.', 'Look who it is. I\'ll put the good cups out.', 'Half the room\'s been telling your stories wrong. Put them right, would you?']},
  trade: {s: ['Looking or buying? Looking is free, mind, but only just.', 'Fair prices, fair weights. Ask anyone. Well, ask most.', 'Mind the stock. You break it, it\'s yours.'],
    k: ['«G» again. I put a few things by that might suit.', 'Good to see you. Trade\'s been slow without adventurers about.', 'I remember your purse. Come in.'],
    f: ['For «G», I\'ll knock a bit off. Don\'t spread it about.', '{h}, there you are. I\'ve kept the best of the new stock under the counter.', 'Friends pay less here. Not much less. But less.']},
  smith: {s: ['Mind the sparks. And the tongs. And me.', 'Steel needs mending? Put it on the bench.', 'If it\'s bent, I can straighten it. If it\'s snapped, you\'ve had a bad week.'],
    k: ['Your blades come back to me notched every time. What do you hit, rocks?', 'Back from the dark? Let\'s see what it did to your edges.', 'I\'ve the fire hot, if «G» has the coin.'],
    f: ['{h}, I put a new edge on your sword in my head all week. Hand it over.', 'For you, I\'ll work through supper.', 'Best customers I\'ve had in years. Worst-treated steel, too.']},
  faith: {s: ['Peace on you. Sit, if you need to.', 'All are welcome here, even those with mud on their boots.', 'The candles are for the dead. The bench is for the living.'],
    k: ['I prayed for «G» while you were away. It seems to have worked.', 'Back safe. Light a candle for those who weren\'t.', 'You carry the dark in with you. Leave some of it here.'],
    f: ['{h}, the town prays for «G» by name now. I thought you should know.', 'Bless you, all of you. The door is always open.', 'Rest here as long as you like. You\'ve earned it.']},
  horse: {s: ['Mind the grey, she kicks.', 'Need a horse looked at, or just passing through?', 'Hay\'s dear this year. Everything\'s dear this year.'],
    k: ['Your horses ate well last time. So did you, I hear.', 'Back on the road soon? I\'ll see to the shoes.'],
    f: ['{h}! Come and see the new foal.', 'For «G», the best stalls and the sweetest hay.']},
  learned: {s: ['Quietly, please. People are thinking.', 'State your business and we\'ll see if it\'s ours.', 'Write your name in the book, if you can write.'],
    k: ['«G». Your name keeps turning up in the reports.', 'Back again. I suppose you\'ll want the old maps.', 'We\'ve been reading about you. Some of it may even be true.'],
    f: ['{h}, the door is open to «G», always.', 'A pleasure, truly. Sit, sit.', 'Half my clerks want to join you. I won\'t let them.']},
  watch: {s: ['State your business.', 'Swords stay sheathed inside the walls. That\'s the law.', 'Adventurers. Grand. More paperwork.'],
    k: ['«G». The roads have been quieter since you came through.', 'Back? Good. We could use the extra blades about.'],
    f: ['{h}! The lads still talk about the last time.', 'If «G» needs anything from the watch, ask.']},
  bath: {s: ['Hot water, cold plunge, and no blades in the pool.', 'Leave your boots and your worries at the door.'],
    k: ['Back for a soak? You look like you need it.', 'The steam\'s good today. Sore backs welcome.'],
    f: ['{h}, the best room\'s free. On the house.', 'For «G», as hot as you can stand it.']},
  other: {s: ['Good day to you.', 'Can I help you with something?', 'Strangers are rare enough. Welcome.'],
    k: ['Good to see «G» back.', 'Back again? Welcome.'],
    f: ['{h}! Always a pleasure.', 'For «G», anything within reason.']}};
/* the weather and the season, as said indoors */
const WX = {rain: ['Come in out of the wet. Shake off by the door, not on the floor.', 'Raining stair-rods again. Good for trade, bad for the roof.', 'Wet out? Course it is. It\'s been wet since the thaw.'],
  storm: ['Hear that wind? The shutters won\'t last the night.', 'Nobody sensible\'s on the roads in this.', 'Lightning struck the mill last storm. Mind how you go.'],
  fog: ['Fog thick as porridge out there. Lost a cart in it this morning.', 'Can\'t see your hand in front of your face out there. Stay a while.'],
  clear: ['Fine day for it. Whatever it is you do.', 'Sun\'s out, so everyone\'s out. Busy day.'], cloud: ['Grey old day. Might rain, might not.', 'Dull out. Still, dry is dry.'],
  winter: ['Cold enough to freeze the ink. Stand by the fire.', 'Snow on the roads soon, mark me.'], summer: ['Warm one. Mind you drink water as well as ale.'], autumn: ['Leaves down already. Winter\'s coming early.'], spring: ['Lambs in the fields and mud on every boot.']};
const HOUR_SAY = {morning: ['Early for it. I\'ve barely got the shutters up.', 'Morning. The bread\'s still warm, if you\'re quick.'], day: [], evening: ['Evening crowd\'s starting to come in.', 'Long day? It shows.'],
  night: ['Late, isn\'t it? Most folk are abed.', 'Night owls, the lot of you.'], closing: ['I\'m shutting up soon, mind. Don\'t get comfortable.', 'Nearly closing. Make it quick.']};
/* what is going on in the town, in their words */
const ON = {raided: ['The Cult came through here. You can still smell the smoke.', 'We lost good people when the Cult came. Don\'t let it happen again.', 'Half the street\'s still black from the fires.'],
  feast: ['It\'s {f} today. Everyone\'s in a good mood, for once.', 'You\'ve picked a good time: it\'s {f}.', 'Mind the crowds, it\'s {f}.'],
  cultHigh: ['People whisper about the Ashen Cult on every corner now.', 'Folk lock their doors at dusk these days. The Cult, you know.'],
  cultLow: ['Quiet times, touch wood.', 'Nothing much happens here, and we like it that way.'],
  rankLow: ['«G»? Can\'t say I\'ve heard of you. Yet.', 'Your guild\'s new, isn\'t it? Everyone starts somewhere.'],
  rankHigh: ['«G», here! Wait till I tell my sister.', 'Everyone knows «G» now. You\'re in the songs.']};

/* the rumour: a local legend, a dungeon near by, a rival guild's doings, the Cult. Words only */
function rumour(g, place, r){
  const R = g.realm || {}, P = placeById(place), out = [];
  for (const q of legendsOf(P, R.seed || 0)) out.push(() => `They say ${q.rumour}.`);
  const at = P && NODES[P.node];
  if (at){ const near = SITES.filter(s => !s.gone && s.x != null).map(s => [s, Math.hypot(s.x - at[0], s.y - at[1])]).sort((a, b) => a[1] - b[1]).slice(0, 4);
    for (const [s] of near){ const dx = s.x - at[0], dy = s.y - at[1], dir = Math.abs(dx) > Math.abs(dy) * 2 ? (dx > 0 ? 'east' : 'west') : Math.abs(dy) > Math.abs(dx) * 2 ? (dy > 0 ? 'south' : 'north') : `${dy > 0 ? 'south' : 'north'}-${dx > 0 ? 'east' : 'west'}`;
      const known = R.sites && R.sites[s.id] && R.sites[s.id].state === 'charted', fear = s.grade >= rankIndex(R.rank || 'F') + 3 ? 'Nobody who went in last year came out.' : s.grade >= 4 ? 'Dangerous, they say.' : 'Not so bad, if you keep your wits.';
      out.push(() => known ? `You'll know ${the(s.name)}, ${dir} of here. ${fear}` : `Have you heard of ${the(s.name)}, ${dir} of here? ${fear}`); } }
  const rv = ((R.rivals && R.rivals.list) || []).filter(q => q.alive && q.name);
  for (const q of rv.slice(0, 12)){ const d = (q.deeds || []).slice(-1)[0];
    if (d && d.text) out.push(() => `Word is: ${d.text.replace(/\.$/, '')}.`); else out.push(() => `${q.name} came through last month, ${q.leader ? `${q.leader} at their head` : 'loud as anything'}. Watch your purse around them.`); }
  const th = (R.cult && R.cult.threat) || 0;
  out.push(() => th > 60 ? 'The Ashen Cult are bold as brass now. Ash on the doorsteps, and folk going missing on the roads.' : th > 30 ? 'There\'s talk of the Ashen Cult on the roads east. Hooded folk, buying lamp oil by the barrel.' : 'The Ashen Cult? Old wives\' tales, mostly. Mostly.');
  return out.length ? out[Math.floor(r()*out.length)]() : 'Nothing worth repeating, I\'m afraid.';
}

/* who runs it, by person id (a population keeper) or a view keeper's own record ({name, role, svc, place}) */
export function keeperWho(pid, view){ if (view) return view; const p = personById(pid); return p ? {name: p.name, role: p.role, svc: p.work, place: placeOf(pid), pid, head: !!p.head} : null; }
/* in person: the Company is in that town (the user's buildings rule, 4: services in person only while the Company is
   there); else why, in words */
export function keeperCan(g, place){ const here = companyPlace(g) === place; return {ok: here, why: here ? null : `Only in person: the Company is not in ${(placeById(place) || {name: 'this town'}).name}.`}; }
/* the card's words: talk (a few lines), a rumour; cosmetic, the same for a couple of hours */
export function keeperTalk(g, K, o = {}){
  const place = K.place, P = placeById(place), H = hourOf(g), r = rng(hashSeed('keepertalk', (g.realm && g.realm.seed) || 0, K.pid || K.name, Math.floor(H/KEEPER_TUNE.every)));
  const pick = a => a && a.length ? a[Math.floor(r()*a.length)] : null;
  const st = standingAt(g, place), grp = groupOf(K.svc), OP = OPEN[grp] || OPEN.other, tier = st.step >= 2 ? 'f' : st.step >= 1 ? 'k' : 's';
  const T = g.realm && g.realm.trip, hero = (((T && T.party) || (g.company && g.company.members) || []).filter(n => g.heroes && g.heroes[n]))[Math.floor(r()*3)] || ((g.company && g.company.members) || [])[0] || 'friend';
  const fill = s => String(s).replace(/\{h\}/g, hero);
  const lines = [fill(pick(OP[tier]) || pick(OP.s))];
  // what is going on: a raid, a feast, the Cult, the guild's name
  const hr = (H % 24 + 24) % 24, f = feastAt((g.realm && g.realm.seed) || 0, place, H), th = (g.realm && g.realm.cult && g.realm.cult.threat) || 0, ri = rankIndex((g.realm && g.realm.rank) || 'F');
  const on = raidedNow(g, place) ? pick(ON.raided) : f ? pick(ON.feast).replace('{f}', f.name) : th > 55 ? pick(ON.cultHigh) : ri >= 4 && st.step < 2 ? pick(ON.rankHigh) : ri <= 0 && tier === 's' && r() < .35 ? pick(ON.rankLow) : r() < .5 ? pick(ON.cultLow) : null;
  if (on) lines.push(fill(on));
  // the weather and the hour, said indoors
  const wx = weatherAt(g).k, sea = seasonAt(today(g)).season, closing = o.closesIn != null && o.closesIn <= 1;
  const w = r() < .6 ? pick(WX[wx]) : pick(WX[sea]); if (w) lines.push(w);
  const hs = closing ? pick(HOUR_SAY.closing) : hr < 9 ? pick(HOUR_SAY.morning) : hr >= 22 || hr < 5 ? pick(HOUR_SAY.night) : hr >= 18 ? pick(HOUR_SAY.evening) : null; if (hs && r() < .7) lines.push(hs);
  return {lines: lines.map(cap), rumour: rumour(g, place, r), mood: raidedNow(g, place) ? 'grim' : f ? 'merry' : wx === 'storm' || wx === 'rain' ? 'cosy' : 'easy'};
}

/* their work: a quest of their own on this stay (sim/life.js keeperQuest), offered once a stay; null when none. Only a
   keeper of the life engine's people (a view keeper has none), and only in person */
export function keeperWork(g, pid){
  if (!pid || !personById(pid)) return null; const place = placeOf(pid); if (!keeperCan(g, place).ok) return null;
  const L = fixLife(g), A = L.keeperAsk || (L.keeperAsk = {}), K = A[pid];
  if (K && K.stay === L.since) return K.q ? {key: 'life:' + K.q, ...entryOf(g, K.q)} : null;
  const r = rng(hashSeed('keeperwork', (g.realm && g.realm.seed) || 0, pid, L.since)); A[pid] = {stay: L.since, q: null};
  // the quest a keeper already gave, still offered, comes first
  const old = L.quests.find(q => q.giver === pid && (q.state === 'offered' || q.state === 'open')); if (old){ A[pid].q = old.id; return {key: 'life:' + old.id, ...entryOf(g, old.id)}; }
  if (r() > KEEPER_TUNE.work || L.quests.filter(q => q.state === 'offered').length >= KEEPER_TUNE.offered) return null;
  const q = keeperQuest(g, pid, r); if (!q) return null; A[pid].q = q.id; return {key: 'life:' + q.id, ...entryOf(g, q.id)};
}
function entryOf(g, id){ const L = fixLife(g), q = L.quests.find(x => x.id === id), e = questEntry(g, 'life:' + id);
  return q ? {name: q.name, text: q.text || '', state: q.state, kind: q.kind, reward: (QUESTS[q.kind] || {}).reward || {}, entry: e} : {name: '', text: '', state: 'gone'}; }
/* the keepers' own words for what the card can do, for the tips and the handbook */
export const KEEPER_TIPS = {
  keeper: {title: 'The person in charge', what: 'Whoever runs a place heroes can visit: the barkeep, the innkeeper, the trader, the smith, the priest and the like. They talk about their town, pass on a rumour, and sometimes have work for the guild.', forWhat: 'News of the town and the roads, leads to dungeons and legends, and work of their own for the guild.',
    how: 'Tap them in a town: behind the bar or the counter, at the anvil or the altar (pan over a building to see inside). Talk and work only while the Company is in that town; their work is taken up with TAKE IT UP and waits in the QUESTS log.'},
  keeperWork: {title: 'A keeper\'s work', what: 'A town quest from the person who runs a place: a letter, a debt, a lost thing, a beast. Their trade decides what they ask.', forWhat: 'Gold, regard in their town and the keeper\'s goodwill.',
    how: 'TAKE IT UP on their card while the Company is in town, or NOT NOW to leave it offered in the QUESTS log until it lapses. One a stay, and not every keeper has work.'},
  peek: {title: 'Peeking in', what: 'Pan over a building heroes can visit and its roof and front walls come down, so you can see who is inside and what they are doing. Homes stay shut.', forWhat: 'Seeing who is in an inn, a shop or a temple and what they are doing, and finding the person in charge to talk to.',
    how: 'Drag the town so the building is in the middle of the screen. It closes again when you pan away.'}};
