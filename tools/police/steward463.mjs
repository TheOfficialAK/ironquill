/* What the Steward does about every choice in the game (the user, 29 Dec: "based on the new stuff thats being build please
   dont forget to update the steward"). Every act of the sim that a page's button can make has a row below saying whose it is:
     his    he does it himself, within the Charter and the reserve; the player can always do it first or take it back
     asks   he only suggests: a card, a mark or a line; nothing happens until the player says so
     yours  he never touches it, with the reason
   For his and asks, `at` names the code that does it ('file#name', src/sim), which must exist. A new act with no row fails, so
   a feature with a choice in it cannot ship without saying what the Steward does about it. A feature with no choice in it needs
   no row. A row may stand before its act is joined (a build on its way): it is held to its code from the day it is.
     data   the rows against the acts the views call; the handbook's page of it
   Its canary: an act with no row and a row whose code is gone must both be caught. */
import fs from 'fs';
import { F, ROOT } from './lib.mjs';
import { BACK, INSTANT, LATER, acts } from './takeback439.mjs';
const A = 'the Steward and every choice', at = 'tools/police/steward463.mjs';

export const STEWARD = [      /* [whose, the acts, his code ('' for yours), what he does or why he leaves it] */
  /* where the Company goes, and the fights */
  ['his', 'setNext changeDest pickNow', 'company#stewardNext', 'picks the next stop unless the player has; new dungeons, lands and places join the same choosing'],
  ['his', 'sendToSight', 'sightasks#askSteer', 'takes the Company to someone\'s ask when it is close by; further off it waits on the map and in the quest book'],
  ['his', 'pursueQuest acceptQuest declineQuest chooseFork haggle', 'life#stewardTakes', 'takes quests up by the Charter\'s QUESTS switch and answers a choice left open'],
  ['yours', 'dropQuest', '', 'giving a quest up costs goodwill'],
  ['his', 'answer', 'arcs#arcAskHour', 'answers the story\'s cards by the Charter when they are left'],
  ['asks', 'answerEpic answerCard', 'epic#epicHour', 'says when the Company is ready for a long journey; it never begins without a yes'],
  ['asks', 'toggleBring', 'bring#suggestBring', 'names the parties worth asking along to a large dungeon; sends word himself only under THE STEWARD\'S CALL'],
  ['asks', 'toggleLearner', 'learner#learnChoices', 'marks who would learn most by going along'],
  ['his', 'answerBeast sendCompany sendSquads openRoom', 'beasts#stewardCall', 'answers a great beast\'s card by the Charter\'s Care when it is left'],
  ['his', 'answerGiant', 'beasts#beastsHour', 'answers for a giant beyond a cleared dungeon when the card is left'],
  ['yours', 'layAmbush callOffAmbush', '', 'only the player starts a feud'],
  ['yours', 'setHeat barMod', '', 'how hard the Company\'s contracts are is the player\'s dial; he applies it'],
  ['yours', 'hostClimb setTowerLook', '', 'the Company climbs only when the player says so; squads by the Charter\'s THE UNENDING'],
  ['his', 'answerAsh', 'ashfall#ashfallDay', 'marches after a day when the war\'s card is left'], ['his', 'setAshMuster', 'ashfall#ashChoices', 'picks who rides to the war unless the player has'],
  ['his', 'giveWord', 'events#roadEvents', 'settles what the Company does about each thing on the road as it sets out; the player may say otherwise while they walk, and take it back'],
  /* the hall's defence */
  ['asks', 'callForHorde', 'monraid#hordeAsk', 'warns days ahead whether the hall will hold; the Company comes home only on the player\'s word'],
  ['asks', 'answerGate', 'gatebeast#gateAsk', 'asks before the Company is called to a beast at the gate'],
  ['asks', 'sendStir stirLet', 'monraid#stirRead', 'says a dungeon is stirring and how it stands; who clears it is the player\'s'],
  ['his', 'recall', 'raidcall#raidCall', 'calls home just enough squads for a raid, never everyone'],
  ['his', 'payMasons', 'lostraid#masonsHour', 'pays for a wrecked hall out of what is above the reserve'],
  ['his', 'raiseFort takeInsurance stopInsurance payRansom fillChest emptyChest', 'warchest#stewardWarchest', 'keeps the war chest by the Purse'],
  ['his', 'sendScouts launchRaid hireSellswords', 'warband#stewardRaids', 'raids only under the Charter\'s RAIDS, else asks'],
  /* the squads and the other guilds */
  ['his', 'setOrder', 'squads#stewardOrders', 'gives each squad its order every morning; one the player gave is kept'],
  ['asks', 'moveToSquad', 'squads#seatPicks', 'suggests heroes in no squad for a seat a rank opened; nobody leaves a squad for one'],
  ['yours', 'setCaptain', '', 'the best to lead leads; a captain the player chose stays'],
  ['yours', 'renameSquad', '', 'a name the player gave is never touched'],
  ['his', 'sendUrgent sendHelp sendSquad', 'squads#urgentFor', 'answers urgent notices and Cult raids with a squad that can be there in time'],
  ['his', 'answerCall askAlly', 'callboard#stewardWould', 'answers allies by the Charter\'s CALLS when a call is left'],
  ['his', 'answerRequest pickHero', 'rivals#charterAnswer', 'answers another guild\'s ask by the Charter when it runs out'],
  ['his', 'hostJoint joinWithCompany pledgeCompany sendHeroes setOut', 'waitroom#stewardRoomHour', 'joins hunts and joint runs by the Charter\'s CALLS'],
  ['yours', 'invite huntInvite', '', 'whom to invite is always the player\'s to choose; the best are marked'],
  ['his', 'putOnFinder takeOffFinder', 'finder#finderHour', 'puts free heroes on the Party Finder by the Charter\'s switch, never the Company'],
  ['asks', 'launchGraid cancelGraid', 'guildraid#proposeGraid', 'proposes the parties for a guild raid; the player sends it'],
  ['yours', 'answerPact endPact', '', 'he never swears or ends a pact'],
  ['yours', 'answerAsk', '', 'a truce is the player\'s word to give'],
  ['his', 'togglePick setJoust setJouster', 'tourney#ourFour', 'picks the tourney\'s four unless the player has, or stays out'],
  /* people */
  ['his', 'hire letGo hireHelper hireMaster declineMaster dismissMaster setJourneyman', 'steward#stewardDay', 'hires what the guild lacks by the Purse, never a hero nobody asked for; the wages stay above the reserve'],
  ['yours', 'dismissHero', '', 'he never sends a hero away'],
  ['asks', 'answerSeat promote dismiss saveForCompany', 'company#stewardSeat', 'suggests a hero for an open seat in the Company; the player fills it'],
  ['his', 'answerLoyal', 'loyalty#stewardLoyal', 'answers a grumbling hero by the Purse after a day'],
  ['his', 'takeSub', 'subclasses#stewardSub', 'chooses a hero\'s path when it is left'],
  ['his', 'buyCare', 'care#careHour', 'keeps the Company in dressings'],
  ['his', 'beginScarCare', 'town#stewardScar', 'sends the scarred to be cared for under Arm'],
  ['his', 'holdRite', 'ascension#stewardRite', 'keeps a rite when there is gold to spare'],
  /* gear */
  ['his', 'wearPiece equip orderWear sendRider givePiece takeOff', 'guild#stewardEquip', 'fits the better piece, the Company first, by the Charter\'s GEAR; a piece on order rides out'],
  ['yours', 'keepPiece toggleLock cancelWear allowUpgrades', '', 'what is kept or locked is the player\'s word, and he goes by it'],
  ['his', 'sell salvage', 'guild#clearStash', 'sells or breaks down what helps nobody'],
  ['his', 'order setGem unsetGem', 'forge#stewardForge', 'works the forge for the Company first, by the Purse'],
  ['yours', 'rfChoose', '', 'the old bonus stays until the player picks the new one'],
  ['his', 'orderCommission', 'forge#stewardCommission', 'commissions a master\'s piece under Arm'],
  ['his', 'sealPiece renewPiece refitPiece craftPiece', 'sets#setsDay', 'finishes and mends sets for the Company'],
  ['yours', 'buyPiece setRune setFitFor', '', 'one of a kind and dear: these pieces are the player\'s to choose'],
  ['yours', 'toggleShown', '', 'a relic goes up by itself while a podium is free; which stand there is the player\'s'],
  /* the hall and the Treasury */
  ['his', 'startProject queueRoom unqueue moveQueued', 'steward#stewardPlan', 'raises the player\'s queue first, then the next room by the Purse'],
  ['asks', 'beginMove', 'newseat#seatWord', 'says once when the new seat could be begun; he never begins it'],
  ['asks', 'setWay', 'roomways#waySuits', 'marks the way that suits the guild\'s people; a room\'s path is the player\'s'],
  ['his', 'fundWork', 'works#stewardWorks', 'funds towns\' works under Build'], ['his', 'fundRoad', 'roads#stewardRoads', 'paves and bridges under Build'],
  ['his', 'fundMonument fundMemorial', 'monuments#stewardMonuments', 'raises monuments under Build'], ['his', 'buyChapter', 'chapter#stewardChapter', 'buys a chapter house under Build'],
  ['his', 'foundVillage endowVillage', 'villages#stewardVillage', 'founds and endows villages under Build'], ['his', 'buildWing', 'wings#stewardWings', 'raises the wings under Build'],
  ['his', 'buyEstate', 'estates#stewardEstates', 'buys land under Build'], ['his', 'buyDecor buyFinish', 'livery#stewardLivery', 'puts up decor under Build'],
  ['yours', 'setColours setHeraldry setMark renameGuild', '', 'the guild\'s name, banner and colours are never his to pick'],
  ['his', 'hireTrainer', 'trainers#stewardTrainer', 'hires a trainer under Arm'], ['his', 'grantWish', 'wishes#stewardWishes', 'grants wishes under Arm, the small ones under any Purse'],
  ['his', 'takeSquire', 'squires#stewardSquires', 'takes a squire on under Arm'], ['his', 'orderStudy orderSurvey', 'scholars#stewardScholars', 'sets the scholars to work under Arm'],
  ['his', 'setBid', 'auction#stewardBids', 'bids for the Company under Arm, and for one relic a season under Save'], ['his', 'giveCrusade', 'cult#stewardCrusade', 'gives to the crusade under Save'],
  ['his', 'doPatron', 'treasuryhub#stewardPatron', 'courts the noble houses under Save'], ['his', 'backVenture', 'ventures#stewardVentures', 'backs trade under Save'],
  /* buying, and the days between */
  ['his', 'buyHere buyMat buyItem buyDraughts buyStable buyPost sendCourier', 'town#stewardShop', 'restocks and buys what someone needs, by hand or by courier'],
  ['yours', 'askBuy', '', 'he buys by need; asking a hero to buy a thing on show is the player\'s'],
  ['his', 'answerCamp', 'camps#campHour', 'sets a forward camp up far from the hall when one is needed; nearer, he asks'],
  ['his', 'chooseReward', 'commissions#stewardChoice', 'chooses a week\'s reward by the Purse when it is left'], ['yours', 'pinComm', '', 'he leans to a commission that costs little; PIN is the player\'s word'],
  ['yours', 'joinHappen askKeeper sendHaulNow', '', 'a moment to watch or a word with someone; nothing is lost if it is left'],
  ['asks', 'giveNight', 'nightorders#nightPick', 'marks the order he would give tonight and says why; he never gives one himself'],
  ['yours', 'setCallsMode setRiftsMode setRaidsMode setFinderMode setTourneyMode setUnendingMode setSaveForge applyPreset', '', 'the Charter\'s own switches: they tell him how far to go']];

/* acts by name that takeback439 does not hold (it reads another set of verbs), read only where they change the guild */
const MORE = /^(give|choose|set|take|toggle|end|pay|fill|empty|promote|dismiss|rename|hold|do|found|endow|grant|seal|renew|refit|craft|sell|salvage|equip|wear|keep|allow|pin|bar|haggle|decline|let|unset|rf|apply|cancel|stop|change|move|save|back|adopt|pick|begin|spend|train|teach|name|pledge|swear|open|raise)(?=[A-Z])|^(sell|salvage|equip|dismiss|promote|haggle)$/;
/* reads, and what the pages do for themselves */
const READS = /(Why|Words|(?<!^give)Word|Line|Cost|Price|Gold|For|On|Offers?|Choices)$|^(setState|setsWorn|setKnown|setTips|setQuestAt|setTurn|endMarks|pickWait|pickWhen|takeUp|rfWaiting|giveUpCost|dropNote|moveOpen|saveSummary|keepTrue|keeper\w*|openBooks|openRifts|openWishes|openQuest|nameRivals|openStalls|openTale|recallSay)$/;
const views = () => fs.readdirSync(ROOT + '/src/view').filter(f => f.endsWith('.js')).map(f => ['src/view/' + f, fs.readFileSync(ROOT + '/src/view/' + f, 'utf8')]).concat([['src/main.js', fs.readFileSync(ROOT + '/src/main.js', 'utf8')]]);
const SRC = new Map(), sim = f => { if (!SRC.has(f)){ const p = `${ROOT}/src/sim/${f}`; SRC.set(f, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null); } return SRC.get(f); };
const defines = (s, n) => new RegExp(`(function|const|let) ${n}\\b`).test(s || '');
/* every act a page can make: name -> the page */
export function choices(files){ const out = acts(files);
  for (const [f, s] of files) for (const m of s.matchAll(/import\s*\{([^}]*)\}\s*from\s*'[^']*sim\/([^']*)'/g)) for (const n0 of m[1].split(',')){ const [n, l] = n0.trim().split(/\s+as\s+/); if (!n || out.has(n) || !MORE.test(n) || READS.test(n)) continue;
    if (new RegExp('\\b' + (l || n) + '\\(').test(s) && (sim(m[2]) === null || new RegExp(`(function ${n}\\(|const ${n} = \\(?)g\\b`).test(sim(m[2])))) out.set(n, f); }
  for (const n of ['buyFor', 'startsFor', 'callSquadBack', 'takeUp', 'recallSay']) out.delete(n);      /* reads, and a way back */
  return out; }
/* what to write, said whole: whoever adds a button meets this first */
const HOW = n => `${n} is a choice on a page, and nothing says what the Steward does about it. Add ONE of these rows to STEWARD in ${at}, under its heading:
     ['his', '${n}', 'file#function', 'what he does by himself, and by which Charter switch']      he makes the choice when the player leaves it
     ['asks', '${n}', 'file#function', 'what he suggests, and where it shows']      he only says it: a card, a mark or a line
     ['yours', '${n}', '', 'why he leaves it alone']      only the player; always so for a lasting choice
  file#function is his code in src/sim ('bring#suggestBring' is suggestBring in src/sim/bring.js) and must exist. If ${n} only reads and changes nothing in the guild, add its name to READS in the same file. The rule: CLAUDE.md, "The Steward and every new feature".`;
export async function data(extra = [], rows = STEWARD){ const out = [], say = (m, f = at) => out.push(F('error', A, m, f)), files = views().concat(extra), C = choices(files), mine = new Map();
  for (const [who, names, ref, words] of rows) for (const n of names.split(' ')){ if (mine.has(n)) say(`${n} has two rows.`); mine.set(n, who); if (!['his', 'asks', 'yours'].includes(who) || !words) say(`${n}'s row does not say whose it is and why.`);
    if (!C.has(n)) continue; if (who === 'yours') continue; const [f, fn] = ref.split('#'); if (!defines(sim(f + '.js'), fn)) say(`${n}: the Steward's part, ${fn} in src/sim/${f}.js, does not exist. Write it, name the code that does it, or make the row 'yours' with the reason.`); }
  for (const [n, f] of C) if (!mine.has(n)) say(HOW(n), f);
  if (mine.size < 100) say(`Only ${mine.size} acts read: the check reads nothing.`);
  const HB = await import(ROOT + '/src/view/handbook.js'), p = HB.HANDBOOK.find(q => q.id === 'whosecall'); if (!p) say('The handbook has no page on what is his call and what is yours.', 'src/view/handbook.js');
  /* his word on the new seat: once, and only when it could truly be begun */
  { const { newGuild } = await import(ROOT + '/src/sim/guild.js'), N = await import(ROOT + '/src/sim/newseat.js'), g = newGuild(), said = () => (g.realm.feed || []).filter(e => /new seat now/.test(e.text)).length;
    g.gold = 5e6; N.seatWord(g); if (said()) say('He speaks of the new seat before rank A.', 'src/sim/newseat.js');
    g.realm.rank = 'A'; N.fixSeat(g).north = true; g.gold = 0; N.seatWord(g); if (said()) say('He speaks of a new seat the guild cannot pay for.', 'src/sim/newseat.js');
    g.gold = 5e6; N.seatWord(g); N.seatWord(g); if (said() !== 1) say(`He speaks of the new seat ${said()} times, not once.`, 'src/sim/newseat.js'); if (g.realm.seat.site) say('He began the move himself.', 'src/sim/newseat.js'); }
  return out; }
export async function canary(){ const probe = [['src/view/probe.js', "import { chooseProbe } from '../sim/probe.js'; chooseProbe(g);"]], a = await data(probe), miss = await data([], STEWARD.map(r => r[1].startsWith('setNext') ? [r[0], r[1], 'company#noSuchPlan', r[3]] : r));
  return !a.some(f => /chooseProbe/.test(f.text) && /\['yours', 'chooseProbe'/.test(f.text)) ? 'a choice nobody gave the Steward a word on was not caught' : !miss.some(f => /noSuchPlan/.test(f.text)) ? 'a row whose code is gone was not caught' : ''; }
