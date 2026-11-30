// R3 (CQ4b, CQ4c, CQ5): heroes in no squad given jobs by the Steward, the player's pick kept; SAVE FOR THE COMPANY; the
// chapter houses in the Quarter's stone growing in three stages by rank, their rooms, yard and people.
//   data  the Charter's job orders, the tips, the talk, the handbook's key point
//   sim   a guild of spare heroes: the Steward sets jobs by the Purse, a picked job stays; a saved hero is never lent
//         or put on the Finder by the Steward, only by you, and is named first for a seat
//   world a chapter house laid out in each of the four cities at stages I and III: its rooms, its yard
// The canaries: a Steward who overrides a job you picked (canary()); a chapter house raised before its rank (canaryStage()).
// Run on its own: node tools/police/r3.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

function spare(G){ const g = G.newGuild(), f = g.heroes.Brann; let i = 0;
  for (const c of ['knight','rogue','cleric','mage','ranger','bard','warlock','paladin','knight','cleric','rogue','mage','ranger','bard'])
    { const k = 'H' + (i++); g.heroes[k] = Object.assign(JSON.parse(JSON.stringify(f)), {name: k, cls: c, lv: 5 + i, duty: 'party'}); }
  g.rooms.forge = 1; g.rooms.yard = 1; g.rooms.vault = 1; g.project = {room: 'x'}; g.charter.purse = 'Build'; g.forge = {queue: [1]}; return g; }

export function jobFaults(jobs, G){ const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/squads.js'));
  const g = spare(G); g.heroes.H13.duty = 'rest'; g.heroes.H13.dutyYou = true; jobs(g);
  if (g.heroes.H13.duty !== 'rest') bad('the Steward changed a job you picked.');
  const set = Object.values(g.heroes).filter(h => h.dutyBy === 'steward');
  if (!set.length) bad('the Steward set no jobs for heroes in no squad.');
  if (set.some(h => !['party','train','build','smith','rest','guard'].includes(h.duty))) bad('the Steward set a job that is not one.');
  return out; }

export async function data(){ await imp('src/sim/guild.js'); const SQ = await imp('src/sim/squads.js'), TP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), TB = await imp('src/sim/talkbank.js');
  const out = [], bad = (what, where) => out.push(F('error', 'logic', what, where));
  for (const p of ['Build','Arm','Save']) if (!(SQ.FREE_JOBS[p] || []).length) bad(`no job order for the ${p} Purse.`, 'src/sim/squads.js');
  for (const k of ['saveFor','jobs']){ const t = TP.tipOf ? TP.tipOf(k) : null; if (!t || !t.how) bad(`the tip ${k} has no HOW.`, 'src/view/tips.js'); }
  if (!/Steward/.test((TP.tipOf('jobs') || {}).how || '')) bad('the jobs tip does not say the Steward sets them.', 'src/view/tips.js');
  if (!JSON.stringify(HB.HANDBOOK || []).includes('saveFor')) bad('no handbook key point for SAVE FOR THE COMPANY.', 'src/view/handbook.js');
  const CH = await imp('src/sim/chapter.js'); if (CH.CHAPTER_STAGE.rank.filter(Boolean).length !== 2 || !CH.CHAPTER_PEOPLE.length) bad('the chapter house has not its stages or people.', 'src/sim/chapter.js');
  if (!/stage/.test(((await imp('src/sim/treasury.js')).TREASURY_TIPS || {})['tre:chapter']?.how || '')) bad('the chapter house\'s tip does not say how it grows.', 'src/sim/treasury.js');
  if (!TB.TOPICS.some(t => t.id === 'chapter_here')) bad('no talk for the guild\'s chapter house in a town.', 'src/sim/talkbank.js');
  if (!TB.TOPICS.some(t => t.id === 'free_hands')) bad('no talk for spare hands or a saved hero.', 'src/sim/talkbank.js');
  return out; }

export async function sim(){ await imp('src/sim/guild.js'); const G = await imp('src/sim/guild.js'), SQ = await imp('src/sim/squads.js'), CO = await imp('src/sim/company.js'), LO = await imp('src/sim/loans.js'), FI = await imp('src/sim/finder.js');
  const out = jobFaults(SQ.stewardJobs, G), bad = (what, where) => out.push(F('error', 'logic', what, where));
  const g = spare(G); CO.saveForCompany(g, 'H3', true);
  if (!g.heroes.H3.saveFor) bad('SAVE FOR THE COMPANY did not mark the hero.', 'src/sim/company.js');
  if (CO.saveForCompany(g, 'Brann', true)) bad('a Company member could be saved for the Company.', 'src/sim/company.js');
  if (LO.lendable(g).includes('H3')) bad('the Steward may lend a saved hero.', 'src/sim/loans.js');
  if (!LO.lendable(g, true).includes('H3')) bad('you cannot send a saved hero yourself.', 'src/sim/loans.js');
  if (!FI.finderWhy(g, 'H3', false)) bad('the Steward may put a saved hero on the Finder.', 'src/sim/finder.js');
  const s = CO.stewardSeat(g); if (!s || s.n !== 'H3') bad('a saved hero is not named first for a seat.', 'src/sim/company.js');
  const CH = await imp('src/sim/chapter.js'); out.push(...stageFaults(CH, G));
  CO.saveForCompany(g, 'H3', false); if (g.heroes.H3.saveFor) bad('STOP SAVING did not let the hero go.', 'src/sim/company.js');
  return out; }

export function stageFaults(CH, G){ const out = [], bad = what => out.push(F('error', 'logic', what, 'src/sim/chapter.js'));
  const g = G.newGuild(); g.realm.rank = 'C'; g.realm.chapters = {highmoor: {place: 'highmoor', opened: 1, ready: 0, paidDay: -1, unpaid: 0}}; g.gold = 1e9;
  const day = () => { g.clock = (g.clock || 0) + 20*60*60; CH.chapterDay(g); };
  for (let i = 0; i < 12; i++) day(); if (CH.chapterStage(g, 'highmoor') !== 1) bad('a chapter house grew before rank B.');
  g.realm.rank = 'B'; for (let i = 0; i < 12; i++) day(); if (CH.chapterStage(g, 'highmoor') !== 2) bad('a chapter house did not grow to stage II at rank B.');
  g.realm.rank = 'A'; for (let i = 0; i < 14; i++) day(); if (CH.chapterStage(g, 'highmoor') !== 3) bad('a chapter house did not grow to stage III at rank A.');
  if (!(CH.chapterMend(g, 'highmoor') < CH.CHAPTER_STAGE.mend[1])) bad('the wounded mend no faster at stage III.');
  if (CH.chapterPeople(g, 'highmoor').length !== CH.CHAPTER_PEOPLE.length) bad('stage III has not all its people.');
  return out; }

export async function world(){ await imp('src/sim/guild.js'); const CM = await imp('src/view/citymap.js'), out = [], bad = (what, where) => out.push(F('error', 'world', what, where || 'src/view/citymap.js'));
  for (const pl of ['highmoor', 'saltmere', 'cinderhold', 'hrimgard']) for (const st of [1, 3]){
    const L = CM.buildCity(pl, [{id: 'chapter', kind: 'chapterhouse', start: 0, done: true, at: 1, stage: st, raise: 0}]), b = L.bld.find(q => q.chapter);
    if (!b){ bad(`no chapter house laid out in ${pl}.`, 'src/world/works.js'); continue; } if (b.cstage !== st) bad(`the chapter house in ${pl} is not at stage ${st}.`);
    const inB = o => o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h, has = new Set(L.objs.concat(L.r3 || []).filter(inB).map(o => o.type).concat(L.d.props.filter(p => inB({x: Math.floor(p.x), y: Math.floor(p.y)})).map(p => p.type)));
    for (const [what, any] of [['a hall table', ['longtable', 'clothtable', 'f_table']], ['bunks', ['bunkbed', 'f_bunk']], ['the strongroom', ['strongbox', 'ichest']], ['the steward\'s desk', ['f_desk', 'f_table']]].concat(st >= 2 ? [['a chapel nook', ['f_altar', 'f_candles']]] : []))
      if (!any.some(t => has.has(t))) bad(`the chapter house in ${pl} at stage ${st} has no ${what}.`);
    if (!L.objs.some(o => o.type === 'hitchrail' && o.x >= b.x + b.w && o.x < b.x + b.w + 3)) bad(`the chapter house in ${pl} has no stable yard.`, 'src/world/works.js'); }
  return out; }

export async function canaryStage(){ await imp('src/sim/guild.js'); const G = await imp('src/sim/guild.js'), CH = await imp('src/sim/chapter.js'); return stageFaults(Object.assign({}, CH, {chapterStage: () => 3}), G).length > 0; }
export async function canary(){ await imp('src/sim/guild.js'); const G = await imp('src/sim/guild.js'); return jobFaults(g => { for (const h of Object.values(g.heroes)) { h.duty = 'train'; h.dutyBy = 'steward'; } }, G).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), sim(), world(), canary(), canaryStage()]).then(([a, b, w, c, c2]) => { const f = a.concat(b, w); c = c && c2; for (const x of f) console.log(x.sev, x.text); console.log(f.length, 'faults; canary caught:', c); });
