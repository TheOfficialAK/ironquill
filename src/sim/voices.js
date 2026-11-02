/* Voices (the language engine, 28 Oct: "every hero gets their own vocal identity"). Cosmetic only.
   Each hero speaks in one of twelve voices, chosen from their traits (and their calling where their traits say
   nothing), and on top of it has a personal stamp drawn from their name: a catchphrase, an oath, a word they lean on,
   how they address a friend, a laugh. speak() runs any line through both, now and then, so two knights never sound
   alike and the same hero always sounds like themselves. Line tables elsewhere may be keyed by voice id. */
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickH = (a, h, k) => a[(h >>> (k*3)) % a.length];

/* the twelve voices: how they open, how they close, what they swear by, what they say for yes and no */
export const VOICES = {
  gruff:    {name: 'gruff',    open: ['Hm. ', 'Right. ', 'Listen. ', ''], close: ['', ' That is all.', ' Enough said.'], oath: ['Steel and stone', 'Blood and iron', 'Hells'], yes: 'Aye', no: 'No', laugh: 'Heh.'},
  dry:      {name: 'dry',      open: ['Well. ', 'So. ', 'Naturally, ', ''], close: ['', ' Obviously.', ' Shocking, I know.'], oath: ['Wonderful', 'Of course', 'Lovely'], yes: 'Sure', no: 'Hardly', laugh: 'Ha.'},
  grand:    {name: 'grand',    open: ['Behold: ', 'I daresay ', 'Indeed, ', ''], close: ['', ' Mark my words.', ' As history will record.'], oath: ['By the Archive', 'By all the old kings', 'Upon my learning'], yes: 'Quite so', no: 'Certainly not', laugh: 'Ho ho.'},
  warm:     {name: 'warm',     open: ['Oh, ', 'Love, ', 'Here, ', ''], close: ['', ' Bless you.', ' We are all right.'], oath: ['Saints keep us', 'Light above', 'Mercy'], yes: 'Of course', no: 'Oh, no', laugh: 'Hee.'},
  eager:    {name: 'eager',    open: ['Ooh! ', 'Hey! ', 'Look! ', ''], close: ['', ' Brilliant!', ' Again, again!'], oath: ['Brilliant', 'Stars above', 'Yes'], yes: 'Yes!', no: 'Aw, no', laugh: 'Ha ha!'},
  nervous:  {name: 'nervous',  open: ['Um. ', 'I think ', 'Sorry, ', ''], close: ['', ' Right?', ' I hope.'], oath: ['Oh gods', 'Oh no', 'Please no'], yes: 'I suppose', no: 'N-no', laugh: 'Heh... heh.'},
  blunt:    {name: 'blunt',    open: ['Look. ', 'Fact: ', '', ''], close: ['', ' Done.', ' Move.'], oath: ['Damn it', 'Rot', 'Ugh'], yes: 'Yes', no: 'No', laugh: 'Hah.'},
  poetic:   {name: 'poetic',   open: ['Ah, ', 'Hear it: ', 'See how ', ''], close: ['', ' like a song half-sung.', ' and the dark listens.'], oath: ['Moon and marrow', 'By the old songs', 'Ash and roses'], yes: 'Even so', no: 'Never', laugh: 'Ah, ha.'},
  devout:   {name: 'devout',   open: ['Peace. ', 'Grace be, ', 'Truly, ', ''], close: ['', ' Light willing.', ' So it is written.'], oath: ['By Saint Orra', 'Light preserve us', 'By the candle'], yes: 'Amen', no: 'Light forbid', laugh: 'Ha, bless.'},
  sly:      {name: 'sly',      open: ['Psst. ', 'Between us, ', 'Funny thing, ', ''], close: ['', ' No charge.', ' You owe me.'], oath: ['Lucky me', 'Coin and dice', 'Well, well'], yes: 'For a price', no: 'Not likely', laugh: 'Heh heh.'},
  cheerful: {name: 'cheerful', open: ['Ha! ', 'Cheer up, ', 'Good news: ', ''], close: ['', ' What a day!', ' Lovely stuff.'], oath: ['Bless my boots', 'Sunshine', 'Ha'], yes: 'Gladly', no: 'Ah, go on', laugh: 'Ha ha ha!'},
  stoic:    {name: 'stoic',    open: ['', 'Noted. ', 'So. ', ''], close: ['', ' It is what it is.', ' We endure.'], oath: ['So be it', 'As it comes', 'Hm'], yes: 'Yes', no: 'No', laugh: '...'},
  // Brynja's own (iq-m5-066c, the user: a voice that suits a female berserker): blunt and fierce, warm under it, hungry
  // for a fight and laughing in it, earthy and northern, and she would go through a wall for any of the Company
  fierce:   {name: 'fierce',   open: ['Ha! ', 'Right, then. ', 'Hear me. ', ''], close: ['', ' Ha!', ' Come on, then!', ' Mark me.'], oath: ['Frost and fire', 'Teeth of the wolf', 'By my mother\'s axe'], yes: 'Aye!', no: 'Not a chance', laugh: 'Ha HA!'}
};
const BY_TRAIT = [['grumpy', 'gruff'], ['glory', 'grand'], ['bookish', 'poetic'], ['pious', 'devout'], ['cheerful', 'cheerful'], ['loyal', 'warm'], ['brave', 'eager'],
  ['cautious', 'nervous'], ['superstitious', 'nervous'], ['greedy', 'sly'], ['vigilant', 'blunt'], ['strong', 'blunt'], ['curious', 'poetic'], ['lazy', 'dry']];
const BY_CLASS = {knight: ['gruff', 'stoic', 'blunt'], ranger: ['dry', 'eager', 'sly'], mage: ['grand', 'poetic', 'nervous'], cleric: ['warm', 'devout', 'cheerful'],
  paladin: ['stoic', 'devout', 'warm'], berserker: ['blunt', 'eager', 'gruff'], rogue: ['sly', 'dry', 'nervous'], warlock: ['grand', 'sly', 'poetic'], bard: ['cheerful', 'poetic', 'eager']};      // (iq-m5-066)
/* the founders keep the voices they have always had */
const FIXED = {Brann: 'gruff', Wren: 'dry', Odrin: 'grand', Brynja: 'fierce'};
/* a hero's voice: { name, cls, traits } in; a voice id out */
export function voiceFor(h){
  if (!h) return 'stoic'; const n = h.name || '', tr = h.traits || [];
  if (FIXED[n]) return FIXED[n];
  for (const [t, v] of BY_TRAIT) if (tr.includes(t)) return v;
  const list = BY_CLASS[h.cls] || ['stoic']; return list[hashStr(n) % list.length];
}
/* a hero's personal stamp, from their name: a catchphrase, a pet word, an oath of their own, how they address a friend */
const CATCH = ['As my mother used to say.', 'Mark it.', 'Every time.', 'Told you so.', 'Easy does it.', 'There it is.', 'Typical.', 'Not today.', 'One more.', 'Steady on.',
  'Ah, well.', 'Like I said.', 'Off we go.', 'Keep moving.', 'Could be worse.', 'Never again.', 'Lovely.', 'Hold fast.', 'So it goes.', 'Ha. Right.'];
const PET = ['friend', 'lad', 'lass', 'mate', 'love', 'old thing', 'my dear', 'comrade', 'boss', 'chief', 'sunshine', 'partner'];
const WORD = ['honestly', 'frankly', 'truly', 'mind you', 'see', 'you know', 'right', 'look', 'aye', 'sort of'];
const OWN_OATH = ['Rust and rain', 'By my grandmother\'s teeth', 'Cold porridge', 'By the river', 'Thunder', 'Sweet hay', 'Saints and sinners', 'By the long road', 'Badgers', 'Smoke and mirrors'];
/* a founder's stamp is written for them, not drawn from the name (iq-m5-066c: Brynja's) */
const OWN_STAMP = {Brynja: {catch: 'Bring the next one!', pet: 'cub', word: 'aye', oath: 'Wolf\'s teeth', rate: .2}};
export function stampOf(name){ if (OWN_STAMP[name]) return OWN_STAMP[name]; const h = hashStr(String(name || 'x'));
  return {catch: pickH(CATCH, h, 0), pet: pickH(PET, h, 1), word: pickH(WORD, h, 2), oath: pickH(OWN_OATH, h, 3), rate: .14 + ((h >>> 20) % 10)/70}; }
/* say a line in a hero's own voice: sometimes their voice's opener or closer, sometimes their own word, catchphrase or
   oath; r is a random source (a run's banter stream where replays must match), else Math.random */
const COMMON = /^(The|A|An|This|That|These|Those|We|You|It|They|There|Here|What|Who|Where|When|Why|How|Not|No|Yes|Just|Stay|Keep|Watch|Hold|Move|Get|Look|Come|Go|Let|Down|Up|Back|Easy|Steady|Careful|Out|On|Over|Still|One|Two|All|Every|Some|Nothing|Something|Someone|Anyone|Everyone|Nobody|My|Our|Your|His|Her|Their|Is|Are|Was|Were|Do|Does|Did|Can|Could|Will|Would|Should|If|And|But|So|Then|Now|Well|Good|More|Never|Always|Again|Too|Mind|Careful|Quiet|Enough|Plenty|Time|Another|Same|Nice|Lovely|Shiny|Fresh|Bread|Steel|Light)\b/;
/* mood (iq-m5-078, sim/mood.js): a grieving, gloomy or tense line is said plainly, never with a laugh or a flourish */
const SOMBRE = new Set(['grieving', 'gloomy', 'tense']);
export function speak(h, line, r, mood){
  if (!line || !h) return line; const R = r || Math.random, v = VOICES[voiceFor(h)] || VOICES.stoic, s = stampOf(h.name), roll = R();
  if (SOMBRE.has(mood)) return String(line);
  let out = String(line);
  if (roll < s.rate*.45 && !/^[A-Z][a-z]+[,.!]/.test(out)){ const o = v.open[Math.floor(R()*v.open.length)];
    // an opener that ends a sentence ("Hm. ") leaves the line as it is; one that runs into it ("Between us, ") takes
    // its first word in lower case, unless that word is "I" or a name
    if (!o || /[.!?:] $/.test(o)) out = o + out; else if (COMMON.test(out)) out = o + out.charAt(0).toLowerCase() + out.slice(1); }
  else if (roll < s.rate*.85 && /[.!?]$/.test(out)) out = out + v.close[Math.floor(R()*v.close.length)];
  else if (roll < s.rate) out = out + ' ' + s.catch;
  else if (roll < s.rate + .05 && /!$/.test(out)) out = (R() < .5 ? v.oath[Math.floor(R()*v.oath.length)] : s.oath) + '! ' + out;
  return out.replace(/^([a-z])/, m => m.toUpperCase());
}
/* how a hero addresses a friend, now and then by their own pet word */
export const addressOf = (h, friend, r) => ((r || Math.random)() < .25 ? stampOf(h && h.name).pet : friend);
/* what a voice says at a town activity instead of the activity's own line, where that line is not theirs to say
   (iq-m5-066c: Brynja does not pray or bless; at the temple she lights a candle and keeps the door). Cosmetic */
export const ACT_SAY = {fierce: {
  pray: ['A candle for the ones we lost.', 'Not much for kneeling. I will stand.', 'My gran lit candles. I light them for her.', 'Quiet place. I will keep the door.', 'One for every name. Every one.'],
  blessing: ['Just make it shine, old man.', 'Steel needs swinging, not luck.', 'Keep it sharp. That is all I ask.']}};
export const actSay = (h, act, line, r) => { const L = ACT_SAY[voiceFor(h)], a = L && L[act]; return a ? a[Math.floor((r || Math.random)()*a.length)] : line; };
