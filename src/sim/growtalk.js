/* Talk about the guild growing (iq-m5-201, the user's standing rule of 11 Nov, "Talk for every new feature"): the
   Quarter filling past the old barracks, new hands hired, captains named, squads out on their standing orders or kept
   home to guard the hall and drill, and the Steward holding back a hire until the Company's gear is paid for. Heard in
   the Quarter's chit-chat (sim/chitchat.js heroChat), in the heroes' exchanges by mood (sim/mood.js SETUP and ANSWER,
   the families below), in the staff's own words (view/hallmap.js) and on the wall (sim/wall.js, other guilds' posts).
   Cosmetic: read only, never a random draw from the sim's streams. The lines stay private (counts only in the notes:
   growTalkCounts). */
import { captainsOf } from './muster.js';

/* the old barracks' beds, as sim/hall.js oldBeds reads them (written here so the talk loads without the hall's own
   chain of imports; tools/police/guild173.mjs holds the two together) */
const OLD = [4, 6, 8, 10];
export const oldBedsOf = g => OLD[Math.min(3, ((g && g.rooms) || {}).barracks || 0)] + (((g && g.perks) || {}).barracks || 0);
/* the day as sim/realm.js dayNo counts it (DAY 1800 seconds of the clock), written here: the talk imports nothing but the
   muster, as sim/mood.js imports it and the realm's own chain of imports reaches the mood engine */
const dayOf = g => Math.floor(((g && g.clock) || 0) / 1800) + 1;
/* what is going on with the guild's growth, now: each situation's weight (0 when it is not so) */
export function growNow(g){
  if (!g || !g.heroes) return {};
  const n = Object.keys(g.heroes).length, old = oldBedsOf(g), day = dayOf(g), S = (g.realm && g.realm.steward) || {}, L = ((g.squads && g.squads.list) || []);
  const out = {};
  if (n > old) out.crowd = Math.min(2, .6 + (n - old)/Math.max(8, old));
  const hires = (S.hires || []).filter(d => day - d < 7).length; if (hires && n > old - 2) out.newhands = Math.min(1.6, .7 + .3*hires);
  const caps = captainsOf(g).length; if (caps) out.captains = Math.min(1.4, .5 + .15*caps);
  const away = L.filter(q => q.trip).length; if (away >= 2) out.squadsout = Math.min(1.5, .4 + .2*away);
  if (L.some(q => !q.trip && (q.order || q.steward) === 'guard')) out.guarding = .9;
  if (L.some(q => !q.trip && (q.order || q.steward) === 'train')) out.training = .7;
  if (S.held != null && day - S.held < 5 && n >= old) out.tight = 1.1;
  // a named monster waiting for the guild (iq-m5-209: the squads leave the old scores to the Company); the clock as
  // sim/monsters.js beastClock reads it
  const clock = g.beastClock != null ? g.beastClock : (g.contracts || 0); if (L.length && (((g.monsters || {}).named) || []).some(m => (m.dueAt || 0) <= clock)) out.nemesis = .8;
  return out;
}

/* the heroes' exchanges by mood: opening lines ("mood|text"), joined to sim/mood.js SETUP */
const S = (...l) => l.map(x => { const i = x.indexOf('|'); return [x.slice(0, i), x.slice(i + 1)]; });
export const GROW_SETUP = {
  crowd: S("lively|Can you hear it? The whole Quarter's full of voices now.", "awed|I remember when the four of us had this place to ourselves.", "wry|There's a queue for the well. A queue. At our own well.",
    "merry|Every bunk in the barracks is taken. Who saw that coming?", "weary|I can't find a quiet corner anywhere these days.", "awed|It's a proper guild now, isn't it?", "wry|I don't know half the faces at table any more.",
    "lively|They're raising more beds. The hall keeps on growing."),
  newhands: S("lively|Did you see the new lot come through the gate?", "wry|The new ones still salute the Steward. Give it a week.", "merry|Fresh faces on the training field this morning.",
    "tense|One of the new hands nearly put an arrow in the dog.", "awed|Some of these recruits have come a long way to join us.", "wry|The new ones keep asking me where everything is."),
  captains: S("awed|Captain. Hard to say it without smiling.", "lively|The captains have their own row of houses now.", "wry|Give someone a squad and watch them grow two inches.",
    "merry|The captains were arguing over maps half the night.", "tense|Leading a squad's no small thing. I hope they're ready."),
  squadsout: S("lively|Most of the squads are out on the roads.", "tense|Quiet with the squads out. Too quiet.", "wry|The Muster board's covered in chalk again.",
    "awed|Our banner's on roads we've never walked.", "weary|Somebody's always coming in, somebody's always heading out.", "merry|Word came back from one of the squads. They're doing fine."),
  guarding: S("tense|The squad on guard has been round the wall twice already.", "wry|They've got the guard squad pacing the gate all night.", "lively|Good to have a squad at home. The vault sleeps easier."),
  training: S("lively|One of the squads is drilling on the field all day.", "wry|Hear that? The training squad's at the dummies again.", "weary|They've been at the drill since first light."),
  tight: S("tense|The Steward's holding off on hiring. The gold's tight.", "wry|No new hands this week. The Steward wants our gear paid for first.", "gloomy|Coin's thin. The Steward's counting every coin twice.",
    "weary|More mouths than money, the Steward says."),
  nemesis: S("tense|One of our old scores is out there again. I can feel it.", "wry|The squads won't touch the named ones. They leave them to us.", "lively|That brute's back. Good. I owe it one.",
    "gloomy|It always comes back, doesn't it? Whatever we do.", "awed|Word from the squads: they saw its trail and turned for home.")};
/* answers that follow them (sim/mood.js ANSWER): never food, gold, sleep or the dead unless every line of the family is
   about it (the language engine's answers-follow rule) */
const A = S;
export const GROW_ANSWER = {
  crowd: A("any|It's come a long way from a tent in a ruin.", "merry|More hands, lighter work.", "wry|Elbows everywhere.", "any|Good, though. It feels alive.", "weary|I miss the quiet, a bit.", "awed|Look at it. Our Quarter."),
  newhands: A("any|We were all new once.", "wry|Give them a month and they'll be telling us how it's done.", "merry|Keen, at least.", "tense|Keep an eye on them for a while.", "any|They'll find their feet."),
  captains: A("any|They earned it.", "wry|Don't let it go to their heads.", "merry|Good for them.", "tense|Let's hope the squads follow them.", "awed|A guild with captains. Fancy that."),
  squadsout: A("any|They'll be back.", "tense|As long as they all come home.", "wry|Keeps the Steward busy, anyway.", "lively|Spreads the name, that does.", "awed|We're everywhere now."),
  guarding: A("any|Better safe.", "wry|Somebody has to.", "tense|Can't be too careful with raiders about."),
  training: A("any|Sharp squads come home.", "wry|Rather them than me.", "weary|They'll ache tomorrow."),
  tight: A("any|The Steward's no fool.", "tense|Gold comes back. It always does.", "gloomy|The coin's gone on gear, I suppose.", "wry|Lean weeks, then a fat contract. You'll see.", "any|Better than paying wages we haven't got."),
  nemesis: A("any|Then we finish it this time.", "tense|Keep your guard up on the next one.", "wry|It's got a long memory. So have I.", "lively|Let it come.")};
export const GROW_KIND = Object.fromEntries(Object.keys(GROW_SETUP).map(k => [k, "situation"]));

/* a hero's line on its own at the hall (sim/chitchat.js heroChat), by situation */
export const GROW_SAY = {
  crowd: ["Somebody's sleeping in my old corner of the barracks.", "More boots on the stairs every week.", "The lanes are busy as a market now.", "Half the guild I've barely spoken to.", "Room for one more at table? Always."],
  newhands: ["New faces again. I should learn their names.", "The new hands are keen. I'll give them that.", "Somebody show the new one where the armoury is."],
  captains: ["Captains' Row's lit up tonight.", "The captains want a word with the Steward again.", "Our captains are getting a name for themselves."],
  squadsout: ["A squad's back in. I'll hear the news at supper.", "The Muster board's changed again.", "Somebody's always out on the roads now."],
  guarding: ["Guard squad's on the wall. I'll sleep sound.", "The guard squad never sits down, do they?"],
  training: ["The drilling squad's making more noise than the forge.", "They've worn the dummies thin on the field."],
  tight: ["The Steward says no more hires till the gear's paid for.", "Lean times. We'll make it back."],
  nemesis: ["The squads leave the named ones to us now.", "Somewhere out there, one of the old scores is waiting.", "Next contract, we might meet it again."]};

/* the Quarter's staff, by who they are (view/hallmap.js): the Steward, the cook, the quartermaster, the gate wardens,
   and the household's porters, clerks, novices and cooks */
export const GROW_STAFF = {
  s_steward: ["Another name for the roll.", "The squads' books, then the hall's. Then mine.", "More beds, more wages. That's how it goes.", "The captains want orders. They'll get them.", "Gear first, then hands. That's the rule."],
  s_cook: ["More mouths every week. More onions.", "I need a bigger pot. Two bigger pots.", "Supper in two sittings now, mind."],
  s_qm: ["Squad stores out, squad stores in.", "Every captain wants the best blades.", "Sign for it. Yes, you too."],
  s_ward1: ["Squad coming in on the north road.", "More comings and goings than a market gate.", "New faces again. Names, please."],
  s_ward2: ["That's the third squad through today.", "Captain's banner on the road.", "Who's this? Oh, the new hire."],
  porter: ["Stores for the squads.", "Bedding for the new lot.", "The captains' kit, again."],
  clerk: ["The roll's two pages longer.", "Orders for the squads.", "Another squad's takings to tally."],
  novice: ["So many boots to sweep up after.", "The new heroes don't wipe their feet either."],
  cook: ["Bigger loaves. More of them.", "Feeding a whole guild now."]};
/* a staff line about the growth now and then, else null (the caller's usual line) */
export function staffGrow(g, w, r){
  const R = r || Math.random, now = growNow(g), on = Object.keys(now).length; if (!on || !w) return null;
  const L = GROW_STAFF[w.id] || GROW_STAFF[w.hh]; if (!L || R() >= Math.min(.35, .12*on)) return null;
  return L[Math.floor(R()*L.length)];
}

/* how many lines (for the notes and the policing) */
export function growTalkCounts(){
  const n = T => Object.values(T).reduce((a, b) => a + b.length, 0);
  return {setup: n(GROW_SETUP), answer: n(GROW_ANSWER), say: n(GROW_SAY), staff: n(GROW_STAFF), families: Object.keys(GROW_SETUP).length};
}
