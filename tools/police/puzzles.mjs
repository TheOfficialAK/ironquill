// Dungeon puzzles and sprawling floors (iq-m5-057), the policing's pass:
//   data   every puzzle kind is solvable by at least one calling and never a hard block (a fallback for every role), its
//          words plain English (no dice jargon, no "...", British spelling, letters the font has), three variants or
//          more each with what the player reads; every kind of site has puzzles that fit it; a guild meeting dungeon
//          after dungeon never meets the same puzzle (kind and variant) again inside the span
//   world  floors as built across grades, sites and seeds: the way down stays open past the way and bridge barriers,
//          every room reachable with every barrier open, floors past Grade II with a loop and a branch, each secret
//          room's door beside its room, devices and lost keys where the party can reach them
//   live   contracts played across grades with and without the ideal callings: every one finishes (never a dead end),
//          every barrier on the way on ends open, no chronicle line counts rooms
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AMERICAN = /\b(armor|honor|colors?|favor|gray|neighbor|theater|defense|traveler|center)\b/;
const COUNTS = /\b\d+\s*(of|\/)\s*\d+\s*rooms?\b|\brooms? (left|to go|remain)|\bhow many rooms\b/i;

export async function data(){
  const out = [], Z = await imp('src/sim/puzzles.js'), at = 'src/sim/puzzles.js', CLS = (await imp('src/sim/classes.js')).CALLINGS;      // every calling (iq-m5-066)
  const words = (k, s) => { const v = String(s);
    if (/\bnatural (20|1)\b|\bDC ?\d|\bd20\b|saving throw|perception check/i.test(v)) out.push(F('error', 'puzzles', `${k} uses dice jargon: "${v.slice(0, 80)}"`, at));
    if (/\.\.\.|…/.test(v) && !/^"|\.\.\.\s*$/.test(v)) out.push(F('info', 'puzzles', `${k} trails off with "...": fine in speech, never in a label.`, at));
    if (AMERICAN.test(v)) out.push(F('warn', 'puzzles', `${k} uses American spelling: "${v.slice(0, 80)}"`, at));
    if (/[^\x20-\x7e]/.test(v)) out.push(F('error', 'puzzles', `${k} has a letter the font may lack: "${v.slice(0, 60)}"`, at)); };
  for (const [k, P] of Object.entries(Z.PUZZLES)){
    if (!P.best.length || !P.best.every(c => CLS.includes(c))) out.push(F('error', 'puzzles', `The puzzle "${k}" names no calling that is best at it.`, at));
    if (!P.roles.length) out.push(F('error', 'puzzles', `The puzzle "${k}" has nowhere to stand.`, at));
    if (!['study', 'sequence', 'quiet', 'key', 'cross'].includes(P.how)) out.push(F('error', 'puzzles', `The puzzle "${k}" is staged by "${P.how}", which nothing plays.`, at));
    // never a hard block: every way of staging it ends open (solved, forced, crossed, the dead risen) or left with a way round
    if (P.roles.includes('way') && !['study', 'sequence', 'quiet', 'key'].includes(P.how)) out.push(F('error', 'puzzles', `The puzzle "${k}" can bar the only way on but has no way to be forced.`, at));
    if (Object.keys(P.variants).length < 3) out.push(F('warn', 'puzzles', `The puzzle "${k}" has ${Object.keys(P.variants).length} variants: too few to stay fresh.`, at));
    if (!P.words || P.words.length !== 2 || P.words.some(w => w !== w.toUpperCase() || w.length > 22)) out.push(F('error', 'puzzles', `The puzzle "${k}"'s dice words are not two short capitals.`, at));
    for (const w of P.words || []) words(`"${k}" dice words`, w);
    words(`"${k}" name`, P.name); words(`"${k}" what`, P.what);
    for (const [v, V] of Object.entries(P.variants)){
      if (!V.see || !V.win) out.push(F('error', 'puzzles', `The puzzle "${k}:${v}" lacks what the player reads when it is seen or solved.`, at));
      for (const f of ['see', 'win', 'lose', 'test', 'find']) if (V[f]) words(`"${k}:${v}" ${f}`, V[f]);
      for (const l of V.try || []) words(`"${k}:${v}" try`, l);
      if (/\{(?!who|a|wrong)\w+\}/.test(Object.values(V).flat().join(' '))) out.push(F('error', 'puzzles', `The puzzle "${k}:${v}" has a placeholder nothing fills.`, at)); } }
  for (const [q, a, w] of Z.RIDDLES){ words('A riddle', q); if (!a || !w || a === w) out.push(F('error', 'puzzles', `The riddle "${q.slice(0, 40)}" needs an answer and a different wrong guess.`, at)); }
  // every kind of site has three puzzles or more that fit it
  for (const kind of ['crypt', 'barrow', 'tower', 'abbey', 'mine', 'gate', 'den', 'dig', 'cave']){ const n = Object.values(Z.PUZZLES).filter(P => P.fits[kind]).length;
    if (n < 3) out.push(F('warn', 'puzzles', `A ${kind} has only ${n} kinds of puzzle that fit it.`, at)); }
  // no repeats inside the span: a guild meeting contract after contract, by the plan and the guild's memory
  { const g = {realm: {}}, kinds = ['crypt', 'barrow', 'tower', 'abbey', 'mine', 'gate', 'den', 'dig', 'cave']; let rep = 0, met = 0;
    for (let c = 0; c < 80; c++){ const where = {kind: kinds[c % kinds.length], terrain: 'hills'}, grade = 1 + (c % 8), floors = grade <= 1 ? 1 : grade <= 2 ? 2 : grade <= 4 ? 3 : grade <= 6 ? 4 : 5, avoid = Z.recentPuzzles(g).slice(-Z.PZ.span), keys = [];
      for (let f = 0; f < floors; f++){ const plan = Z.planPuzzles({seed: 9001 + c*97, floor: f, grade, floors, where, avoid, taken: keys.slice()}); for (const q of plan.slice(0, Z.perFloor(grade, f, floors))) keys.push(Z.pzKey(q)); }
      for (const k of keys){ met++; if (avoid.includes(k)) rep++; }
      if (new Set(keys).size !== keys.length) out.push(F('error', 'puzzles', `One dungeon sets the same puzzle twice (${keys.join(', ')}).`, at));
      Z.notePuzzles(g, keys); }
    if (rep/Math.max(1, met) > .03) out.push(F('error', 'puzzles', `${rep} of ${met} puzzles planned were met inside the last ${Z.PZ.span}: they repeat too often.`, at)); }
  // the tips: every puzzle kind, a side wing, a secret room
  { const T = await imp('src/view/tips.js'); for (const k of [...Object.keys(Z.PUZZLES).map(k => 'pz_' + k), 'side_wing', 'secret_room', 'pz_stash', 'pz_lead']){ const t = T.tipOf(k); if (!t || !t.how || t.page !== 'puzzles') out.push(F('error', 'puzzles', `The tip "${k}" is missing, has no HOW or no handbook page.`, 'src/view/tips.js')); } }
  return out;
}

export async function world(){
  const out = [], D = await imp('src/sim/dungeon.js'), Z = await imp('src/sim/puzzles.js'), RL = await imp('src/sim/realm.js'), at = 'src/sim/sprawl.js', T = D.T;
  let floors = 0, withPz = 0, secrets = 0, chasms = 0, wings = 0, loopless = 0, branchless = 0;
  for (let gr = 1; gr <= 8; gr++){ const G = RL.GRADES[gr], pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < 6; s++){ const site = pool[s % pool.length], seed = 4400 + gr*131 + s*17;
      for (let f = 0; f < G.floors; f++){ const d = D.generateFloor(seed, f, {floors: G.floors, grade: gr, final: G.final, lts: [], sprawl: true, where: Z.placeWhere(site), avoid: []}); floors++;
        const W = d.W, N = W*d.H, id = (x, y) => y*W + x, reach = lets => { const seen = new Uint8Array(N), s0 = id(Math.floor(d.start[0]), Math.floor(d.start[1])), q = [s0]; seen[s0] = 1;
          while (q.length){ const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = id(x + dx, y + dy); if (seen[j] || d.block[j]) continue; const v = d.tiles[j]; if (v === T.FLOOR || v === T.STAIRS || (v === T.SEAL && lets(j))){ seen[j] = 1; q.push(j); } } } return seen; };
        const role = new Map(); for (const p of d.puzzles) for (const i of p.cells) role.set(i, p.role);
        const ways = reach(j => role.get(j) === 'way' || role.get(j) === 'bridge'), all = reach(() => true), inRoom = (seen, q) => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (seen[id(x, y)]) return true; return false; };
        const where = `${site.name} (grade ${gr}, seed ${seed}, floor ${f + 1})`;
        if (d.stairs && !ways[id(Math.floor(d.stairs[0]), Math.floor(d.stairs[1]))]) out.push(F('error', 'puzzles', `The way down is barred for good on ${where}.`, at));
        const boss = d.rooms.find(q => q.type === 'boss'); if (boss && !inRoom(ways, boss)) out.push(F('error', 'puzzles', `The lair cannot be reached on ${where}.`, at));
        for (const q of d.rooms) if (q.type !== 'vault' && q.type !== 'secret' && !inRoom(all, q)) out.push(F('error', 'puzzles', `A room cannot be reached even with every barrier open on ${where}.`, at));
        for (const sc of d.secrets){ const q = d.rooms[sc.room], from = d.rooms[sc.from], ix = sc.inner % W, iy = (sc.inner / W) | 0;
          if (!(ix >= from.x && ix < from.x + from.w && iy >= from.y && iy < from.y + from.h) || !q || q.type !== 'secret') out.push(F('error', 'puzzles', `A secret room's door is not beside its room on ${where}.`, at)); }
        for (const p of d.puzzles){ const a = id(Math.floor(p.at[0]), Math.floor(p.at[1])), b = id(Math.floor(p.far[0]), Math.floor(p.far[1]));
          if (!all[a] && !all[b]) out.push(F('error', 'puzzles', `The ${p.kind} puzzle cannot be reached from either side on ${where}.`, at));
          if (p.keyAt != null && !d.props[p.keyProp]) out.push(F('error', 'puzzles', `A lost key has no keeper on ${where}.`, at)); }
        if (d.puzzles.length) withPz++; secrets += d.secrets.length; chasms += d.chasms.length; wings += d.wings.length;
        if (gr > 2){ if (!d.edges.some(e => e.loop)) loopless++; if (!d.rooms.some(q => q.links.length >= 3) && !d.wings.length) branchless++; } } } }
  if (loopless) out.push(F('error', 'puzzles', `${loopless} floors past Grade II have no loop.`, 'src/sim/dungeon.js'));
  if (branchless) out.push(F('warn', 'puzzles', `${branchless} floors past Grade II have no branch.`, at));
  if (withPz < floors*.8) out.push(F('warn', 'puzzles', `Only ${withPz} of ${floors} floors got a puzzle.`, at));
  out.push(F('info', 'puzzles', `Floors built: ${floors}; with puzzles ${withPz}; secret rooms ${secrets}; chasms ${chasms}; side wings ${wings}.`, at));
  return out;
}

export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), Z = await imp('src/sim/puzzles.js'), at = 'src/sim/run.js';
  const n = (o && o.n) || 3; let runs = 0, solved = 0, forced = 0, left = 0;
  for (let gr = 1; gr <= 8; gr++){ const G = RL.GRADES[gr], pool = RL.SITES.filter(s => s.grade === gr && !s.dyn);
    for (let s = 0; s < n; s++){ const site = pool[s % pool.length];
      const party = [['Ada', 'knight'], ['Bel', 'ranger'], ['Cor', 'mage'], ['Dun', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
      if (s === 1) party[2] = {name: 'Cor', cls: 'knight', lv: site.level};      // no mage: runes and riddles go to the others
      if (s === 2) party[1] = {name: 'Bel', cls: 'cleric', lv: site.level};      // no ranger: plates and bridges are harder
      const run = R.newRun({seed: 7300 + gr*53 + s, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts: Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), party, where: Z.placeWhere(site)});
      let fl = -1, last = '', still = 0;
      while (!run.result && run.t < 12000){ R.step(run);      /* (a grade VIII crypt's seven bigger floors take longer than 9,000 s: Crypt of Ash seed 7724 ends at 9,783 s, iq-m5-405) */
        if (run.floorIdx !== fl){ fl = run.floorIdx; }
        if (run.tick % 1800 === 0){ const L = run.heroes.find(h => !h.downed), p = L ? `${Math.round(L.x*2)},${Math.round(L.y*2)}` : ''; still = p === last && !run.door && !run.inFight && !(run.busy && (run.busy.kind === 'camp' || run.busy.kind === 'night')) ? still + 1 : 0; last = p; if (still >= 2) break; }      // (not in a fight: a long one with the master, the knight holding his ground three minutes, is no dead end; seed 7618 with iq-m5-405 played on to floor 5)
        if (run.d && run.d.puzzles && run.tick % 200 === 0) for (const l of run.log.slice(-6)) if (COUNTS.test(l.text)) out.push(F('error', 'puzzles', `The chronicle counts rooms: "${l.text}"`, at)); }
      runs++;
      if (!run.result) out.push(F('error', 'puzzles', `A grade ${gr} contract at ${site.name} never finished (seed ${7300 + gr*53 + s}, floor ${run.floorIdx + 1}): a dead end.`, at, `goal ${run.goal && run.goal.why}, puzzles ${(run.d.puzzles || []).map(p => p.kind + '/' + p.role + '/' + p.state).join(' ')}`));
      solved += run.stats.solved || 0; forced += run.stats.forced || 0; left += (run.d.puzzles || []).filter(p => p.state === 'left').length; } }
  out.push(F('info', 'puzzles', `Contracts played: ${runs}; puzzles solved ${solved}, forced ${forced}, left for the long way round ${left} (last floors).`, at));
  return out;
}
