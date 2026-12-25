// The squads' own names (433; the user, 25 Dec: "can we give squads better names that they do? xxxx's wardens and whatever
// is kinda boring and uncool"), src/sim/squadnames.js.
//   check  (data) the bank: no name twice, none inside another, none the name of a place, a dungeon, a master, a piece of
//          gear, a set, a skill, a hero or another guild, none built on a rival guild's words, short enough for the map's tag,
//          each group big enough; a verb that suits the name after every one; never "the" put before a name
//   saved  (sim) the same guild named the same twice; twenty-five squads at once with no telling word shared; a new
//          captain changes no name; hundreds of squads formed with no name twice; an older save's "Halvard's Wardens" named
//          once, your own names untouched, RENAME and its empty name; a deed's new name once a squad and seldom
// Its canary plants a rival's word, a name twice, a verb that does not suit and names after the captain.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { worldNames } from './gearnames.mjs';
const imp = f => import(path.join(ROOT, f));
const A = 'squad names', at = 'src/sim/squadnames.js', MAX = 19;
const err = (t, w = at) => F('error', A, t, w), flat = s => String(s).toLowerCase().replace(/^the /, '').replace(/[^a-z0-9]+/g, ' ').trim();

export function judge(names, world, rivalWords, banned, does){
  const out = [], K = names.map(flat), W = new Map(world.map(w => [flat(w.name), w]));
  names.forEach((n, i) => {
    if (K.indexOf(K[i]) !== i) out.push(err(`"${n}" is in the bank twice.`));
    const inn = K.findIndex((k, j) => k !== K[i] && ` ${k} `.includes(` ${K[i]} `)); if (inn >= 0) out.push(err(`"${n}" is part of "${names[inn]}": the feed could not tell them apart.`));
    if (W.has(K[i])) out.push(err(`"${n}" is already the name of ${W.get(K[i]).kind}.`));
    const rv = K[i].split(' ').find(w => rivalWords.has(w) || rivalWords.has(w.replace(/s$/, ''))); if (rv) out.push(err(`"${n}" is built on "${rv}", a word the other guilds' names are made of.`));
    const pn = K[i].split(' ').find(w => banned.has(w)); if (pn) out.push(err(`"${n}" holds "${pn}", somebody's name.`));
    if (n.length > MAX) out.push(err(`"${n}" is ${n.length} letters, over the map tag's ${MAX}.`));
    if (/[^A-Za-z' -]/.test(n)) out.push(err(`"${n}" has a mark a name should not carry.`));
    // the verb after it: a plain plural takes "ride", all else "rides"; the marked ones are read by eye
    const v = does(n, 'rides out'); if (v !== 'rides out' && v !== 'ride out') out.push(err(`"${n} ${v}" does not read.`));
  });
  return out; }

async function world(){
  const GN = await imp('src/sim/gearnames.js'), B = await imp('src/sim/beastdata.js'), RL = await imp('src/sim/relics.js'), SD = await imp('src/sim/setdata.js');
  const out = await worldNames(); for (const n of GN.fixedNames()) out.push({kind: `a piece of gear (${n.kind})`, name: n.name});
  for (const b of Object.values(B.KINDS)) out.push({kind: 'a great beast', name: b.name}); for (const r of Object.values(RL.RELICS)) out.push({kind: 'a relic', name: r[0]}); for (const s of Object.values(SD.SETS)) out.push({kind: 'an item set', name: s.name});
  return out; }

export async function check(fake = {}){
  await imp('src/sim/guild.js'); const N = await imp(at), RV = await imp('src/sim/rivals.js'), NM = await imp('src/sim/names.js'), out = [];
  const names = N.NAMES.concat(fake.names || []), W = await world();
  const people = new Set(['alastair', 'jasmine', 'jovane', 'osric', 'brann', 'wren', 'odrin', 'brynja', ...Object.values(NM.NAME_PARTS.FIRST).flat().map(s => s.toLowerCase())]);
  const words = new Set(RV.GUILD_WORDS.map(s => s.toLowerCase()));
  out.push(...judge(names, W, words, people, fake.does || N.does));
  for (const b of N.BANK) if (b.names.length < 9) out.push(err(`The group "${b.k}" holds only ${b.names.length} names.`));
  // the words round a name, by hand
  const G = fake.does || N.does, T = [['No Quarter', 'comes home', 'comes home'], ['Loud Prayers', 'rides', 'ride'], ['The Shut Gate', 'is', 'is'], ['Grave Tidings', 'has', 'have'], ['Bared Teeth', 'goes back', 'go back'], ['No Bandages', 'takes up', 'takes up'], ['Hard Frost', 'was', 'was'], ['Old Habits', 'finishes', 'finish'], ['The Silent Many', 'rides', 'rides'], ['Three Fools', 'carries on', 'carry on']];
  for (const [n, v, w] of T) if (G(n, v) !== w) out.push(err(`"${n} ${G(n, v)}" should read "${n} ${w}".`));
  if (N.mid('The Shut Gate') !== 'the Shut Gate' || N.mid('No Quarter') !== 'No Quarter') out.push(err('A name inside a sentence reads wrong.'));
  // no line in the game puts "the" straight before a squad's name
  { const fs = await import('fs'); for (const d of ['src/sim', 'src/view']) for (const f of fs.readdirSync(path.join(ROOT, d)).filter(x => x.endsWith('.js'))){
      const s = fs.readFileSync(path.join(ROOT, d, f), 'utf8'), m = s.match(/\b[Tt]he \$\{(?:squad|sq|e\.q|W\.q|S)\.name\}/); if (m) out.push(err(`"${m[0]}" puts "the" before a squad's name.`, `${d}/${f}`)); } }
  out.push(F('info', A, `${names.length} squad names in ${N.BANK.length} groups, checked against ${W.length} names of the world and ${words.size} words of the other guilds'.`, at));
  return out; }

const CL = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'berserker', 'bard', 'warlock', 'paladin'], TR = ['brave', 'cautious', 'curious', 'greedy', 'loyal', 'vigilant', 'lazy', 'strong', 'pious', 'bookish', 'grumpy', 'cheerful', 'glory', 'superstitious'];
async function guildOf(n){ const GU = await imp('src/sim/guild.js'), now0 = Date.now; let g; Date.now = () => 1.7e12; try { g = GU.newGuild(); } finally { Date.now = now0; }
  g.clock = 40*1800; g.squads = {nextId: 1, list: []};
  for (let i = 0; i < n*4; i++) g.heroes['Hand' + i] = {cls: CL[(i*7 + (i >> 2)) % 9], lv: 1 + (i*13) % 80, xp: 0, traits: [TR[(i*5) % 14], TR[(i*3 + 1) % 14]], gear: {}, duty: 'party', bonds: {}};
  return g; }
const squad = (g, i, extra) => { const q = Object.assign({id: g.squads.nextId++, name: '', members: [0, 1, 2, 3].map(k => 'Hand' + (i*4 + k)), record: {won: 0, lost: 0, gold: 0, renown: 0}}, extra); q.leader = q.members[0]; g.squads.list.push(q); return q; };
export async function saved(fake = {}){
  const N = await imp(at), SQ = await imp('src/sim/squads.js'), out = [], name = fake.nameSquad || N.nameSquad;
  const run = async () => { const g = await guildOf(25); for (let i = 0; i < 25; i++) name(g, squad(g, i)); return g; };
  const a = await run(), b = await run(), L = a.squads.list;
  if (L.map(q => q.name).join('|') !== b.squads.list.map(q => q.name).join('|')) out.push(err('The same guild named its squads differently the second time.'));
  const seen = new Map(); for (const q of L) for (const w of new Set(N.mainWords(q.name))){ if (seen.has(w)) out.push(err(`${seen.get(w)} and ${q.name} are in play together and share "${w}".`)); seen.set(w, q.name); }
  if (L.some(q => !q.name || /'s (Lance|Band|Blades|Watch|Spears|Lanterns|Wardens|Hounds|Shields|Ravens)$/.test(q.name))) out.push(err('A squad is still named after its captain.'));
  const unfit = L.filter(q => q.why && !N.fitsOf(a, Object.assign({}, q)).some(([k]) => k === q.why)); if (unfit.length) out.push(err(`${unfit[0].name} is named for something that is not true of it (${unfit[0].why}).`));
  if (L.filter(q => q.why).length < 20) out.push(err(`Only ${L.filter(q => q.why).length} of 25 squads carry a name that suits them.`));
  // a new captain, RENAME and its empty name
  { const q = L[0], was = q.name; q.leader = q.members[1]; SQ.fixSquads(a); if (q.name !== was) out.push(err('A new captain renamed the squad.'));
    SQ.renameSquad(a, q.id, 'My Own Lot'); SQ.fixSquads(a); if (q.name !== 'My Own Lot' || !q.ownName) out.push(err('A name given by hand did not hold.', 'src/sim/squads.js renameSquad'));
    if (N.earnName(a, q.id, 'slew', 'Old Gorm') || q.name !== 'My Own Lot') out.push(err('A deed took away a name given by hand.'));
    SQ.renameSquad(a, q.id, ''); if (q.name !== was || q.ownName) out.push(err('An empty name did not bring the squad\'s own name back.', 'src/sim/squads.js renameSquad')); }
  // a very long game: squads form and break up, no name twice
  { const g = await guildOf(25), had = new Set(); let twice = 0; for (let i = 0; i < 300; i++){ if (g.squads.list.length >= 25) g.squads.list.splice((i*7) % 25, 1); const n = name(g, squad(g, i % 25)); if (had.has(n)) twice++; had.add(n); } if (twice) out.push(err(`${twice} of 300 squads formed over a long game took a name already used.`)); }
  // a deed: once a squad, seldom, only with contracts behind it
  { const g = await guildOf(4); for (let i = 0; i < 4; i++) name(g, squad(g, i, {record: {won: i ? 12 : 1, lost: 0, gold: 0, renown: 0}})); const [s0, s1, s2] = g.squads.list, w1 = s1.name;
    if (N.earnName(g, s0.id, 'slew', 'Old Gorm')) out.push(err('A squad new to the work earned a second name at once.'));
    const n1 = N.earnName(g, s1.id, 'slew', 'The Old Gorm'); if (!n1 || s1.name === w1 || s1.deed.was !== w1) out.push(err('A great deed earned nothing.')); else if (!g.realm.feed.some(e => e.text.includes(n1) || e.text.includes(N.mid(n1)))) out.push(err('A new name earned is not told.'));
    if (N.earnName(g, s2.id, 'town', 'Fenwick')) out.push(err('Two squads were renamed within a season.')); g.clock += N.EARN.gap*1800; if (N.earnName(g, s1.id, 'town', 'Fenwick')) out.push(err('A squad earned a second new name.')); if (!N.earnName(g, s2.id, 'town', 'Fenwick')) out.push(err('A deed two seasons on earned nothing.')); }
  // an older save
  { const g = await guildOf(3); squad(g, 0, {name: 'Halvard\'s Wardens', word: 'Wardens'}); squad(g, 1, {name: 'Tilly\'s Terrors'}); squad(g, 2, {name: 'The Good Eggs', ownName: true}); g.realm.runs = {list: [{squadName: 'Halvard\'s Wardens'}]}; const feed0 = g.realm.feed.length;
    SQ.fixSquads(g); const [o, m, e] = g.squads.list, n = o.name; if (/Wardens/.test(n) || !o.given) out.push(err('An older save\'s squad kept its old name.', 'src/sim/squadnames.js freshNames'));
    if (m.name !== 'Tilly\'s Terrors' || !m.ownName || e.name !== 'The Good Eggs') out.push(err('An older save lost a name given by hand.', 'src/sim/squadnames.js freshNames')); if (g.realm.runs.list[0].squadName !== n) out.push(err('An older run\'s card names a squad that is gone.', 'src/sim/squadnames.js freshNames'));
    SQ.fixSquads(g); if (o.name !== n || g.realm.feed.length !== feed0 + 1) out.push(err(`An older save was renamed or told of it ${g.realm.feed.length - feed0} times.`, 'src/sim/squadnames.js freshNames')); }
  if (!out.length) out.push(F('info', A, 'Twenty-five squads named alike twice and none alike, a new captain changing nothing, three hundred squads with no name twice, deeds seldom, an older save renamed once.', at));
  return out; }

export async function canary(){
  const a = await check({names: ['No Quarter', 'The Loud Lanterns', 'Salt and Hounds'], does: (n, v) => v}), b = await saved({nameSquad: (g, q) => (q.name = q.given = `${q.leader}'s Wardens`)}), hit = (L, rx) => L.some(f => f.sev === 'error' && rx.test(f.text));
  return hit(a, /twice/) && hit(a, /lantern/) && hit(a, /hounds/) && hit(a, /should read/) && hit(b, /after its captain/) && hit(b, /share/); }
