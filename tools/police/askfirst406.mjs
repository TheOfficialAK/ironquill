// Checks for asking first (iq-m5-406; the user, 12 Dec: "removing anyone from the party 5 or 6 slot has confirmation
// first", then "actually any important changes always request"). src/view/askfirst.js and every button that asks:
//   data   the card itself, drawn with a stand-in canvas at the iPhone 16 Pro's width (402) and a narrow 320: nothing is
//          done when it is drawn; CANCEL and a tap outside it change nothing; the act's button runs the change once; time
//          stands still while it is up; nothing under it takes a tap; its buttons a thumb's height and their words whole;
//          it is let go when the screen changes under it
//          the wiring: the card drawn over everything in hud.drawAll; the Company's EMPTY and CHANGE (any seat but the
//          founders', the fifth and sixth with them) run dismiss and promote only once asked, an open seat filled at once;
//          a fine piece's SELL and SALVAGE, a path, START BUILDING, a finishing touch, the stables' BUY, a maker's BUY, the
//          walls, the ransom, sellswords, leaving or calling off an event or a joint run, calling off a guild raid and a new
//          captain each ask; the Treasury's spends ask through its cards (a greyed button says why at once; ANSWER, TEND and
//          the like never ask); the changes that had their own confirm keep it
//          nothing the game does by itself asks: no sim file and no part of main.js's clock calls the card
import { F, read } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/askfirst.js';

/* the card's behaviour with a stand-in canvas (A: the module, or a broken one for the canary) */
export async function cardFaults(A, FT){
  const out = [], add = t => out.push(t);
  const g = new Proxy({}, {get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true)});
  const tap = (h, x, y) => { const q = h.hits.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (q && q.fn) q.fn(); return q; };
  for (const W of [402, 320]){ const H = 874, modal = {k: 'company'}, h = {mode: 'hall', modal, thumb: () => 30, hits: [{x: 0, y: 0, w: W, h: H, fn: () => { under++; }}]}; let done = 0, under = 0;
    const o = {title: 'Take Wystan Hale out of the Company?', lines: ['The fifth seat stands empty until you fill it.', 'Wystan goes back to the guild\'s other work.'], yes: 'TAKE OUT', danger: true, act: () => done++};
    A.askFirst(h, o); A.askCard(h, g, W, H, 60);
    if (done) add(`at ${W} wide the change was made when the card was only drawn`);
    if (!h.deciding) add(`at ${W} wide time runs on while the card is up`);
    const H0 = h.hits.slice(), card = H0.find(q => q.w < W && q.h > 60), btns = H0.filter(q => q.w < W && q.h <= 40);
    if (btns.length !== 2) add(`at ${W} wide the card has ${btns.length} buttons, not the act's and CANCEL`);
    if (card && (card.x < 0 || card.x + card.w > W || card.y < 60 || card.y + card.h > H)) add(`at ${W} wide the card runs off the screen`);
    for (const b of btns){ if (b.h < 30) add(`at ${W} wide a button is ${b.h} high, under a thumb's 30`); if (card && (b.x < card.x || b.x + b.w > card.x + card.w || b.y + b.h > card.y + card.h)) add(`at ${W} wide a button sits outside its card`); }
    if (FT && btns.length) for (const lb of ['TAKE OUT', 'PUT WYSTAN IN', 'START BUILDING', 'TAKE THE PATH', 'MAKE CAPTAIN', 'CALL IT OFF', 'SEND BY RUNNER', 'CANCEL']) if (FT.textWidth(lb) > btns[0].w - 8) add(`at ${W} wide ${lb} does not fit its button`);
    // nothing under the card answers a tap
    tap(h, 2, 2); if (under) add(`at ${W} wide a tap outside the card reached the page under it`);
    if (done || h.ask) add(`at ${W} wide a tap outside the card did not simply put it away`);
    A.askFirst(h, o); A.askCard(h, g, W, H, 60); const right = h.hits.filter(q => q.w < W && q.h <= 40).sort((a, b) => b.x - a.x)[0]; if (right) tap(h, right.x + 2, right.y + 2);
    if (done || h.ask) add(`at ${W} wide CANCEL made the change or left the card up`);
    A.askFirst(h, o); A.askCard(h, g, W, H, 60); const left = h.hits.filter(q => q.w < W && q.h <= 40).sort((a, b) => a.x - b.x)[0]; if (left) tap(h, left.x + 2, left.y + 2);
    if (done !== 1) add(`at ${W} wide the act's button made the change ${done} times, not once`);
    A.askFirst(h, o); h.modal = {k: 'stash'}; A.askCard(h, g, W, H, 60); if (h.ask) add(`at ${W} wide the card stayed up when the screen changed under it`);
    if (done !== 1) add(`at ${W} wide the change was made when the screen changed under the card`); }
  return out; }

/* each button that asks: [file, a pattern its asking matches, what it is] */
const SITES = [
  ['src/view/hud.js', /askFirst\(this, \{title: `Take \$\{n\} out of the Company\?`/, 'the Company\'s EMPTY'],
  ['src/view/companyswap.js', /askFirst\(h, \{title: `Put \$\{n\} in \$\{out\}'s seat\?`/, 'the Company\'s CHANGE'],
  ['src/view/hud.js', /ask\(\{title: `Sell \$\{the\(it\.name\)\}\?`/, 'a fine piece\'s SELL'],
  ['src/view/hud.js', /ask\(\{title: `Salvage \$\{the\(it\.name\)\}\?`/, 'a fine piece\'s SALVAGE'],
  ['src/view/hud.js', /askFirst\(this, \{title: `\$\{n\}: the path of the/, 'a path'],
  ['src/view/hud.js', /askFirst\(this, \{title: `Start building/, 'START BUILDING'],
  ['src/view/hud.js', /askFirst\(this, \{title: `Order \$\{lowerA\(F\.name\)\}/, 'a finishing touch'],
  ['src/view/hud.js', /askFirst\(this, \{title: `Buy \$\{N\.name\}\?`/, 'the stables\' BUY'],
  ['src/view/makerssheet.js', /askFirst\(h, \{title: `Buy \$\{C\.name\}\?`/, 'a maker\'s BUY'],
  ['src/view/raidsheet.js', /askFirst\(h, \{title: `Raise the walls/, 'the walls'],
  ['src/view/raidsheet.js', /askFirst\(h, \{title: `Pay \$\{R0\.q\.name\}/, 'the ransom'],
  ['src/view/raidsheet.js', /askFirst\(h, \{title: 'Hire a band of sellswords\?'/, 'sellswords'],
  ['src/view/togethersheet.js', /askFirst\(h, \{title: L\.ours \? 'Call it off\?' : 'Leave it\?'/, 'leaving an event or a joint run'],
  ['src/view/togethersheet.js', /askFirst\(h, \{title: 'Call off the guild raid\?'/, 'a guild raid called off from the Waiting Room'],
  ['src/view/graidsheet.js', /askFirst\(h, \{title: 'Call off the guild raid\?'/, 'a guild raid called off from its plan'],
  ['src/view/mustersheet.js', /askFirst\(h, \{title: `Make \$\{n\} captain/, 'a new captain'],
  ['src/view/mustersheet.js', /askFirst\(h, \{title: `Move \$\{r\.n\} to \$\{mid\(q\.name\)\}\?`/, 'a squad\'s open seat filled from another squad'],
  ['src/view/hud.js', /askFirst\(this, \{title: `Hire a \$\{className\(p\.cls\)\} no squad needs\?`/, 'a hire nobody asked for'],
  ['src/view/dismisssheet.js', /askFirst\(h, \{title: `Take \$\{n\} out of \$\{P\.k === 'company'/, 'a hero page\'s REMOVE FROM PARTY'],
  ['src/view/trecards.js', /spendAsk\(h, label, fn, col, lines, o\.back\)/, 'the Treasury\'s spends']];
/* the changes that keep their own confirm */
const KEPT = [['src/view/dismisssheet.js', /holdKey: key/, 'DISMISS\'s hold'], ['src/view/householdsheet.js', /'KEEP THEM'/, 'the household\'s LET GO'], ['src/view/hud.js', /fm\.letMaster = M\.id/, 'a master\'s LET GO'], ['src/view/questsheet.js', /'GIVE IT UP'/, 'a quest\'s GIVE IT UP']];

export async function data(){
  const out = [], add = (t, w) => out.push(F('error', 'asking first', t, w || AT));
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};      /* (before the imports: the view's art makes images when loaded) */
  const A = await imp(AT), FT = await imp('src/gfx/font.js');
  for (const t of await cardFaults(A, FT)) add(`The card: ${t}.`);
  const hud = read('src/view/hud.js'), main = read('src/main.js');
  if (!/if \(this\.ask && !this\.catchUp\) askCard\(this, g, W, H, top\);\s+[^\n]*\n\s+this\.reserve = this\.reserveOf/.test(hud)) add('hud.drawAll no longer draws the card last, over everything', 'src/view/hud.js');
  for (const [f, re, what] of SITES) if (!re.test(read(f))) add(`${what} no longer asks first`, f);
  for (const [f, re, what] of KEPT) if (!re.test(read(f))) add(`${what} lost its own confirm`, f);
  // the Company's seats: dismiss and promote only inside the asked change (an open seat filled at once)
  { const C = hud.slice(hud.indexOf('  companySheet('), hud.indexOf('    const tab = m.tab || \'company\';'));
    const S = hud.slice(hud.indexOf('  companySheet('), hud.indexOf('    } else if (tab === \'pack\')'));
    const W = read('src/view/companyswap.js');      // (the choice itself is drawn there since 429; the sheet hands it over and moves nobody)
    if (!/swapSheet\(this/.test(C) || /promote\(/.test(S) || !/const go = \(\) => \{ if \(promote\(G, n, out\)\)/.test(W) || (W.match(/promote\(/g) || []).length !== 1) add('a seat\'s CHANGE can put someone in without asking', 'src/view/companyswap.js');
    if (!/if \(!out\)\{ go\(\); return; \}/.test(W)) add('filling an open seat asks, though it takes nobody out', 'src/view/companyswap.js');
    if (!/const go = \(\) => \{ if \(dismiss\(G, n(, \{idle: true\})?\)\)/.test(S) || (S.match(/dismiss\(G, n[,)]/g) || []).length !== 1) add('a seat\'s EMPTY can take someone out without asking', 'src/view/hud.js');
    if (!/if \(fixed\)\{ T\(g, 'FOUNDER'[^\n]*return; \}/.test(S)) add('a founder\'s seat shows EMPTY or CHANGE: the founders ride with the Company for good', 'src/view/hud.js'); }
  // a plain piece goes at a tap; a fine one asks
  if (!/const fine = \['rar', 'epi', 'exa', 'leg', 'anc'\]\.includes\(it\.rar\) \|\| !!it\.set \|\| !!it\.unique/.test(hud)) add('the stash no longer tells a fine piece from a plain one', 'src/view/hud.js');
  // the Treasury's spends: a spend asks, a greyed button and any other button do not
  { const TC = await imp('src/view/trecards.js'), h = {mode: 'hall', modal: {k: 'treasury'}}; let ran = 0; const fn = () => ran++;
    TC.spendAsk(h, 'BUY', fn, TC.GOLD, [['A house in Saltmere  ·  4,000 gold', TC.CREAM]])(); if (ran || !h.ask) add('a Treasury BUY spent without asking', 'src/view/trecards.js'); else if (!h.ask.lines.some(l => /4,000 gold/.test(l))) add('a Treasury BUY asks without saying what it costs', 'src/view/trecards.js');
    h.ask = null; TC.spendAsk(h, 'BUY', fn, TC.FAINT, [['A house', TC.CREAM]])(); if (h.ask || ran !== 1) add('a greyed Treasury button asks instead of saying why at once', 'src/view/trecards.js');
    h.ask = null; TC.spendAsk(h, 'ANSWER', fn, TC.GOLD, [['A letter', TC.CREAM]])(); if (h.ask || ran !== 2) add('a Treasury button that spends nothing (ANSWER) asks', 'src/view/trecards.js');
    for (const k of ['BUY', 'BUILD', 'FOUND', 'ENDOW', 'FUND', 'GRANT', 'HIRE', 'HOST', 'ORDER', 'RAISE', 'REBUILD', 'STUDY', 'SURVEY']) if (!TC.SPEND.has(k)) add(`the Treasury's ${k} no longer asks`, 'src/view/trecards.js'); }
  // nothing the game does by itself asks
  const { srcFiles } = await import('./lib.mjs');
  for (const f of srcFiles('src/sim')) if (/askFirst|askfirst\.js/.test(read(f))) add('the game itself asks the player: the card is for the player\'s own taps only', f);
  if (/askFirst/.test(main)) add('main.js puts the card up: the card is for the player\'s own taps only', 'src/main.js');
  // the list said whole
  for (const [k, v] of Object.entries(A.ASK_FIRST)) if (!v || /\.\.\.|undefined/.test(v)) add(`ASK_FIRST.${k} reads badly`);
  if (!out.length) out.push(F('info', 'asking first', `Asking first: the card fits at 402 and 320 wide and changes nothing until confirmed; ${SITES.length} buttons ask, ${KEPT.length} keep their own confirm.`, AT));
  return out; }

/* the canary: a card that makes the change as soon as it is drawn must be caught */
export async function canary(){
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const A = await imp(AT), broken = {askFirst: (h, o) => { A.askFirst(h, o); }, askCard: (h, g, W, H, top) => { const a = h.ask; A.askCard(h, g, W, H, top); if (a && a.act && !a.ran){ a.ran = 1; a.act(); } }};
  const found = (await cardFaults(broken)).some(t => /when the card was only drawn/.test(t));
  return found ? [] : [F('error', 'canary', 'asking first: a card that made the change as soon as it was drawn was not found.', 'tools/police/askfirst406.mjs')]; }

if (import.meta.url === 'file://' + process.argv[1]){ for (const f of [...await data(), ...await canary()]) console.log(f.sev, f.area, f.text, f.where); }
