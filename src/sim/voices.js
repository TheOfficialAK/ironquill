/* Voices (the language engine, 28 Oct: "every hero gets their own vocal identity"). Cosmetic only.
   Each hero speaks in one of twelve voices, chosen from their traits (and their calling where their traits say
   nothing), and on top of it has a personal stamp drawn from their name: a catchphrase, an oath, a word they lean on,
   how they address a friend, a laugh. speak() runs any line through both, now and then, so two knights never sound
   alike and the same hero always sounds like themselves. Line tables elsewhere may be keyed by voice id. */
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pickH = (a, h, k) => a[(h >>> (k*3)) % a.length];

/* the twelve voices: how they open, how they close, what they swear by, what they say for yes and no. Seasoning, not
   every line (iq-m5-114, the user, 3 Nov: talk that sounds natural, never scripted): openers are the small words people
   start with ("Hm.", "Well,", "Look,"), closers only the few that sit after almost any statement, oaths the ones people
   say; speak() uses them rarely and never twice running */
export const VOICES = {
  gruff:    {name: 'gruff',    open: ['Hm. ', 'Right. ', 'Listen. ', ''], close: ['', ' Enough said.', ''], oath: ['Hells', 'Damn it', 'Bones'], yes: 'Aye', no: 'No', laugh: 'Heh.'},
  dry:      {name: 'dry',      open: ['Well. ', 'So. ', 'Right, ', ''], close: ['', ' Obviously.', ''], oath: ['Wonderful', 'Of course', 'Lovely'], yes: 'Sure', no: 'Hardly', laugh: 'Ha.'},
  grand:    {name: 'grand',    open: ['Now, ', 'I daresay ', 'Well, ', 'Ah. '], close: ['', ' Mark me.', ''], oath: ['Good heavens', 'Great heavens', 'Heavens'], yes: 'Quite so', no: 'Certainly not', laugh: 'Ho ho.'},
  warm:     {name: 'warm',     open: ['Oh, ', 'Love, ', 'Here, ', ''], close: ['', '', ''], oath: ['Saints keep us', 'Mercy', 'Oh my'], yes: 'Of course', no: 'Oh, no', laugh: 'Hee.'},
  eager:    {name: 'eager',    open: ['Ooh! ', 'Hey! ', 'Oh! ', ''], close: ['', '', ''], oath: ['Stars above', 'Wow', 'Brilliant'], yes: 'Yes!', no: 'Aw, no', laugh: 'Ha ha!'},
  nervous:  {name: 'nervous',  open: ['Um. ', 'I think ', 'Sorry, ', 'Er, '], close: ['', ' I think.', ''], oath: ['Oh gods', 'Oh no', 'Please no'], yes: 'I suppose', no: 'N-no', laugh: 'Heh... heh.'},
  blunt:    {name: 'blunt',    open: ['Look. ', 'Right. ', '', ''], close: ['', '', ''], oath: ['Damn it', 'Rot', 'Ugh'], yes: 'Yes', no: 'No', laugh: 'Hah.'},
  poetic:   {name: 'poetic',   open: ['Ah. ', 'Listen. ', 'You know, ', ''], close: ['', '', ''], oath: ['Gods', 'Stars', 'Oh'], yes: 'Even so', no: 'Never', laugh: 'Ah, ha.'},
  devout:   {name: 'devout',   open: ['Peace. ', 'Ah, ', 'Well, ', ''], close: ['', '', ''], oath: ['Saint Orra', 'Mercy', 'Saints'], yes: 'Amen', no: 'Light forbid', laugh: 'Ha, bless.'},
  sly:      {name: 'sly',      open: ['Psst. ', 'Between us, ', 'Funny thing, ', ''], close: ['', ' Between us.', ''], oath: ['Lucky me', 'Well, well', 'Ooh'], yes: 'For a price', no: 'Not likely', laugh: 'Heh heh.'},
  cheerful: {name: 'cheerful', open: ['Ha! ', 'Oh, ', 'Well! ', ''], close: ['', '', ''], oath: ['Bless me', 'Ha', 'Oh, lovely'], yes: 'Gladly', no: 'Ah, go on', laugh: 'Ha ha ha!'},
  stoic:    {name: 'stoic',    open: ['', 'Hm. ', 'So. ', ''], close: ['', '', ''], oath: ['So', 'Hm'], yes: 'Yes', no: 'No', laugh: '...'},
  // Brynja's own (iq-m5-066c, the user: a voice that suits a female berserker): blunt and fierce, warm under it, hungry
  // for a fight and laughing in it, earthy and northern, and she would go through a wall for any of the Company
  fierce:   {name: 'fierce',   open: ['Ha! ', 'Right, then. ', 'Oi. ', ''], close: ['', '', ' Mark me.'], oath: ['Frost and fire', 'Teeth of the wolf', 'By my mother\'s axe'], yes: 'Aye!', no: 'Not a chance', laugh: 'Ha HA!'}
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
/* a hero's personal stamp, from their name: a catchphrase, a pet word, an oath of their own, how they address a friend.
   A catchphrase is something a person says at a certain kind of moment, so each carries its kind: 'wry' after a grumble
   or a bit of bad luck, 'up' after good news, 'care' after a warning, 'done' after a decision (iq-m5-114) */
const CATCH = [['Typical.', 'wry'], ['Every time.', 'wry'], ['Story of my life.', 'wry'], ['Could be worse.', 'wry'], ['Never again.', 'wry'], ['Ah, well.', 'wry'],
  ['There it is.', 'up'], ['Not bad.', 'up'], ['Lovely.', 'up'], ['That\'ll do.', 'up'], ['Easy does it.', 'care'], ['Steady on.', 'care'], ['Mind how you go.', 'care'],
  ['Keep moving.', 'care'], ['Off we go.', 'done'], ['Right, then.', 'done'], ['Fair enough.', 'done'], ['So it goes.', 'wry'], ['Told you.', 'done'], ['Go on, then.', 'done']];
const PET = ['friend', 'mate', 'love', 'old thing', 'my dear', 'pet', 'chief', 'sunshine', 'you', 'boss', 'champ', 'old son'];
const WORD = ['honestly', 'frankly', 'truly', 'mind you', 'see', 'you know', 'right', 'look', 'aye', 'sort of'];
const OWN_OATH = ['Blast', 'Blimey', 'Rust and rain', 'Cold porridge', 'Hell\'s teeth', 'Good grief', 'Saints and sinners', 'Badgers', 'Gods\' bones', 'Crikey'];
/* a founder's stamp is written for them, not drawn from the name (iq-m5-066c: Brynja's) */
const OWN_STAMP = {Brynja: {catch: 'Bring the next one!', kind: 'up', pet: 'cub', word: 'aye', oath: 'Wolf\'s teeth', rate: .12}};
export function stampOf(name){ if (OWN_STAMP[name]) return OWN_STAMP[name]; const h = hashStr(String(name || 'x')), c = pickH(CATCH, h, 0);
  return {catch: c[0], kind: c[1], pet: pickH(PET, h, 1), word: pickH(WORD, h, 2), oath: pickH(OWN_OATH, h, 3), rate: .05 + ((h >>> 20) % 10)/160}; }

/* ---------------------------------------------------------------- natural English (iq-m5-114)
   People contract: a line written out in full ("I do not", "it is") is said the way people say it ("I don't", "it's").
   A pair that ends its clause stays whole ("Yes, it is.", "What is it?"); the grand and devout voices keep about half
   of theirs, for the weight they like. Decided by the line itself, so no random number is drawn and the same line is
   always said the same way. */
const NEG = [['cannot', 'can\'t'], ['will not', 'won\'t'], ['shall not', 'shan\'t'], ['do not', 'don\'t'], ['does not', 'doesn\'t'], ['did not', 'didn\'t'], ['is not', 'isn\'t'], ['are not', 'aren\'t'],
  ['was not', 'wasn\'t'], ['were not', 'weren\'t'], ['would not', 'wouldn\'t'], ['could not', 'couldn\'t'], ['should not', 'shouldn\'t'], ['have not', 'haven\'t'], ['has not', 'hasn\'t'], ['had not', 'hadn\'t'], ['must not', 'mustn\'t']];
const POS = [['I am', 'I\'m'], ['it is', 'it\'s'], ['that is', 'that\'s'], ['there is', 'there\'s'], ['here is', 'here\'s'], ['what is', 'what\'s'], ['who is', 'who\'s'], ['where is', 'where\'s'], ['how is', 'how\'s'],
  ['he is', 'he\'s'], ['she is', 'she\'s'], ['we are', 'we\'re'], ['you are', 'you\'re'], ['they are', 'they\'re'], ['let us', 'let\'s'], ['I will', 'I\'ll'], ['we will', 'we\'ll'], ['you will', 'you\'ll'],
  ['it will', 'it\'ll'], ['they will', 'they\'ll'], ['that will', 'that\'ll'], ['I would', 'I\'d'], ['we would', 'we\'d'], ['you would', 'you\'d']];
const HAVE = /\b(I|we|you|they) have (been|got|seen|had|done|never|heard|lost|found|told|known|met|read|fought|walked|carried|always|just|already|come|gone|waited|earned|missed|eaten)\b/g;
const PRON_END = /^ (it|that|this|he|she|they|we|you|I|him|her|them|us|me|one)\s*([.!?,;:]|$)/;
const LET_NOT = /^ (in|out|through|pass|past|by|near|alone|down|off|be)\b/i;
const caseAs = (src, rep) => src === src.toUpperCase() && /[A-Z]{2}/.test(src) ? null : /^[A-Z]/.test(src) ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
export function natural(line, voice){
  let t = String(line); if (!/[a-z]/.test(t)) return t;
  const keep = voice === 'grand' || voice === 'devout', half = (i, a) => keep && (hashStr(t + i + a) & 1);
  let i = 0;
  for (const [a, b] of NEG) t = t.replace(new RegExp('\\b' + a + '\\b', 'gi'), m => { i++; if (half(i, a)) return m; const c = caseAs(m, b); return c || m; });
  for (const [a, b] of POS) t = t.replace(new RegExp('\\b' + a + '\\b(?= +[A-Za-z\'"])', 'gi'), (m, off, s) => { i++; const after = s.slice(off + m.length);
    if (PRON_END.test(after) || (a === 'let us' && LET_NOT.test(after)) || (/ will| would/.test(a) && /^ not\b/.test(after)) || half(i, a)) return m; const c = caseAs(m, b); return c || m; });
  t = t.replace(HAVE, (m, who, w, off, s) => { i++; if (half(i, 'have')) return m; return who + '\'ve ' + w; });
  return t; }

/* ---------------------------------------------------------------- talk's memory (iq-m5-114)
   What was said lately, so a voice's stamp stays a seasoning, names are not said in every line and the same line is not
   said again inside a span. A run keeps its own (run.vmem, so a replay says the same); the views share one. */
export const TALK_TUNE = {stampGap: 6, stampSpan: 3, nameShare: .25, nameRun: 3, said: 60};
export const newTalkMem = () => ({st: {}, names: [], said: [], n: 0});
export const VIEW_MEM = newTalkMem();
/* has this been said inside the span? (by anyone; a line of under three words, a shout, may come round again) */
const normL = t => String(t).toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
export const saidLately = (mem, text) => { const k = normL(text); return k.split(' ').length >= 3 && (mem || VIEW_MEM).said.includes(k); };
export function noteSaid(mem, text){ const M = mem || VIEW_MEM, k = normL(text); if (!k) return; M.said.push(k); if (M.said.length > TALK_TUNE.said) M.said.shift(); }
/* one of a list not said lately, or null when every one was (the moment passes in silence): for the views' own tables */
export function freshPick(list, r, mem){ const R = r || Math.random; if (!list || !list.length) return null; const ok = list.filter(t => typeof t !== 'string' || !saidLately(mem, t));
  return ok.length ? ok[Math.floor(R()*ok.length)] : null; }
/* names: a friend called by name now and then, not in every line. A name said to someone at the start or end of a line
   ("Brann, ..." / "..., Brann.") is left out when names were said in the last few lines, or when more than a share of
   lines lately carried one; a name the line is about (its subject) stays. Decided by the line, no random */
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function trimNames(text, names, mem, me){
  const M = mem || VIEW_MEM; let t = String(text); const ns = (names || []).filter(n => n && n !== me);
  const named = () => ns.some(n => new RegExp('\\b' + esc(n) + '\\b').test(t));
  if (ns.length && named()){
    const recent = M.names.slice(-TALK_TUNE.nameRun), share = M.names.length ? M.names.filter(Boolean).length / M.names.length : 0;
    if (recent.some(Boolean) || share > TALK_TUNE.nameShare || (hashStr(t) % 3 === 0)){
      for (const n of ns){ const N = esc(n), was = t;
        t = t.replace(new RegExp('^' + N + '(?:, | ?\\. )(?=[A-Za-z])'), '').replace(new RegExp(', ' + N + '([.!?])', 'g'), '$1').replace(new RegExp(', ' + N + ', ', 'g'), ', ');
        if (t.split(' ').length < 2 || !/[A-Za-z]{2}/.test(t)) t = was; }
      t = t.replace(/^([a-z])/, m => m.toUpperCase()); } }
  M.names.push(named()); if (M.names.length > 12) M.names.shift();
  return t; }

/* say a line in a hero's own voice: now and then their voice's opener or closer, or their own catchphrase or oath, but
   only where it fits the line and never within a few lines of the last; r is a random source (a run's banter stream
   where replays must match), else Math.random. o: {mem, names} the talk's memory and the names around (to trim names);
   with a random source of its own and no memory, the line is said as if fresh (the views' memory never reaches the sim) */
const COMMON = /^(The|A|An|This|That|These|Those|We|You|It|They|There|Here|What|Who|Where|When|Why|How|Not|No|Yes|Just|Stay|Keep|Watch|Hold|Move|Get|Look|Come|Go|Let|Down|Up|Back|Easy|Steady|Careful|Out|On|Over|Still|One|Two|All|Every|Some|Nothing|Something|Someone|Anyone|Everyone|Nobody|My|Our|Your|His|Her|Their|Is|Are|Was|Were|Do|Does|Did|Can|Could|Will|Would|Should|If|And|But|So|Then|Now|Well|Good|More|Never|Always|Again|Too|Mind|Careful|Quiet|Enough|Plenty|Time|Another|Same|Nice|Lovely|Shiny|Fresh|Bread|Steel|Light)\b/;
/* mood (iq-m5-078, sim/mood.js): a grieving, gloomy or tense line is said plainly, never with a laugh or a flourish */
const SOMBRE = new Set(['grieving', 'gloomy', 'tense']);
/* a line that already opens with a little word ("Hm.", "Right,", "Ha!") takes no opener on top of it */
const OPENED = /^(Hm|Hmm|Right|Well|So|Ha|Heh|Oh|Ooh|Hey|Look|Listen|Um|Er|Psst|Peace|Ahem|Ah|Aye|Yes|No|Oi|Now|Sorry|Here|Love|Fine|Good|Bah|Ugh|Whoa|Wait|Steady|Easy|Careful|Quiet|Hush|Oh gods)\b[.!,?]?/;
/* the kind of moment a line is, for a catchphrase that fits it */
const KIND_RE = {wry: /\b(again|always|every|wet|cold|damp|smell|stink|hate|tired|ache|sore|rain|mud|of course|naturally|typical|worse|no luck|lost|broke|stuck)\b/i,
  up: /!$|\b(good|nice|well (done|found|hit|struck)|found|got it|done|down|fits|lovely|better|beauty|rich)\b/i, care: /\b(careful|mind|watch|quiet|step|slow|close|steady|easy|trap|hold)\b/i,
  done: /^(right|fine|good|then|so|we go|let's|let us|on we go|move|onward|lead on)\b|\b(decided|agreed|that's that|settled)\b/i};
const MOOD_KIND = {wry: 'wry', weary: 'wry', gloomy: 'wry', lively: 'up', merry: 'up', triumphant: 'up', awed: 'up', tense: 'care'};
const kindOf = (t, mood) => MOOD_KIND[mood] || Object.keys(KIND_RE).find(k => KIND_RE[k].test(t)) || null;
export function speak(h, line, r, mood, o){
  if (!line || !h) return line; const R = r || Math.random, voice = voiceFor(h), v = VOICES[voice] || VOICES.stoic, s = stampOf(h.name), roll = R();
  const M = (o && o.mem) || (r ? newTalkMem() : VIEW_MEM), S = M.st[h.name] || (M.st[h.name] = {since: 99, last: []}); M.n++;
  if (!r && !(o && o.mem)) noteSaid(M, line);      // (the views' lines are remembered, so they are not said again inside the span)
  let out = natural(String(line), voice);
  if (o && o.names) out = trimNames(out, o.names, M, h.name);
  // nobody calls themself by name: a line written for another part that names its speaker loses the name (iq-m5-114)
  { const N = esc(String(h.name || '')); if (N && new RegExp('\\b' + N + '\\b').test(out)){ const was = out; out = out.replace(new RegExp(', ' + N + '([.!?])', 'g'), '$1').replace(new RegExp('^' + N + ', '), '').replace(/^([a-z])/, m => m.toUpperCase()); if (out.split(' ').length < 2) out = was; } }
  S.since++;
  if (SOMBRE.has(mood) || S.since < TALK_TUNE.stampGap || roll >= s.rate*1.2) return out;
  // one piece of seasoning at most, never one of the last few the hero used, and only where it fits the line
  const kind = kindOf(out, mood), tries = [];
  if (!OPENED.test(out)) tries.push('open');
  if (/\.$/.test(out) && !/\?/.test(out) && (kind === 'done' || kind === 'care')) tries.push('close');
  if (s.catch && kind && kind === (s.kind || 'wry') && /[.!]$/.test(out) && !out.includes(s.catch)) tries.push('catch');
  if (/!$/.test(out) && !OPENED.test(out) && !SOMBRE.has(mood)) tries.push('oath');
  if (!tries.length) return out;
  const which = tries[Math.floor(R()*tries.length)];
  let piece = null, next = out;
  if (which === 'open'){ const ops = v.open.filter(x => x.trim() && !S.last.includes('o:' + x)); const op = ops.length ? ops[Math.floor(R()*ops.length)] : null;
    if (op){ piece = 'o:' + op; if (/[.!?:] $/.test(op)) next = op + out; else if (COMMON.test(out)) next = op + out.charAt(0).toLowerCase() + out.slice(1); else piece = null; } }
  else if (which === 'close'){ const cl = v.close.filter(x => x.trim() && !S.last.includes('c:' + x)); const c = cl.length ? cl[Math.floor(R()*cl.length)] : null; if (c){ piece = 'c:' + c; next = out + c; } }
  else if (which === 'catch'){ if (!S.last.includes('catch')){ piece = 'catch'; next = out + ' ' + s.catch; } }
  else { const oaths = [...v.oath, s.oath].filter(x => x && !S.last.includes('x:' + x)); const x = oaths.length ? oaths[Math.floor(R()*oaths.length)] : null; if (x){ piece = 'x:' + x; next = x + '! ' + out; } }
  if (!piece || next.length > 72) return out;
  S.since = 0; S.last.push(piece); if (S.last.length > TALK_TUNE.stampSpan) S.last.shift();
  return next.replace(/^([a-z])/, m => m.toUpperCase());
}
/* how a hero addresses a friend, now and then by their own pet word */
export const addressOf = (h, friend, r) => ((r || Math.random)() < .25 ? stampOf(h && h.name).pet : friend);
/* what a voice says at a town activity instead of the activity's own line, where that line is not theirs to say
   (iq-m5-066c: Brynja does not pray or bless; at the temple she lights a candle and keeps the door). Cosmetic */
export const ACT_SAY = {fierce: {
  pray: ['A candle for the ones we lost.', 'Not much for kneeling. I will stand.', 'My gran lit candles. I light them for her.', 'Quiet place. I will keep the door.', 'One for every name. Every one.'],
  blessing: ['Just make it shine, old man.', 'Steel needs swinging, not luck.', 'Keep it sharp. That is all I ask.']}};
export const actSay = (h, act, line, r) => { const L = ACT_SAY[voiceFor(h)], a = L && L[act]; return a ? a[Math.floor((r || Math.random)()*a.length)] : line; };
