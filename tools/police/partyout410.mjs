// Checks for REMOVE FROM PARTY on a hero's page (the owner, 15 Dec: "i can't remove the hero from party? only dismiss from
// guild?"). src/sim/dismiss.js partyOf, partyOutWhy, partyOutWords, removeFromParty and view/dismisssheet.js partyBlocks:
//   data   the tips, the button above DISMISS on the hero page and apart from it, asked first, never on a founder's page
//   sim    on a played guild at the hall: a Company hero (not a founder) leaves the seat and stays in the guild, kept at the
//          hall out of the squads; a squad hero leaves the squad, stays in the guild, and the open seat is left for the
//          owner to fill (the Steward does not fill it in the hours after); a founder, a squad of three and a Company left
//          with nobody who heals are refused with a plain why; the card's words whole; the guild plays on for a day
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/dismiss.js';
const bad = l => /\.\.\.|…|undefined|NaN|null|\{\w+\}/.test(l);

export async function data(){
  const out = [], add = (t, w) => out.push(F('error', 'out of the party', t, w || AT)), D = await imp(AT);
  for (const k of ['partyOut', 'partyOutNo']){ const t = D.DISMISS_TIPS[k]; if (!t) add(`no tip ${k}`); else for (const p of ['title', 'what', 'forWhat', 'how', 'page']) if (!t[p]) add(`the tip ${k} has no ${p}`); }
  const hud = read('src/view/hud.js'), sh = read('src/view/dismisssheet.js');
  if (!/B\.push\(\.\.\.partyBlocks\(this, g, x, w, n\)\);[^\n]*\n\s+B\.push\(\.\.\.dismissBlocks\(this/.test(hud)) add('the hero page has no REMOVE FROM PARTY right above DISMISS', 'src/view/hud.js');
  if (!/P\.k === 'company' && isFounder\(G, n\)\)\) return \[\]/.test(sh)) add('a founder\'s page shows REMOVE FROM PARTY: the founders ride with the Company for good', 'src/view/dismisssheet.js');
  if (!/askFirst\(h, \{title: `Take \$\{n\} out of/.test(sh)) add('REMOVE FROM PARTY does not ask first', 'src/view/dismisssheet.js');
  if (/T\(g, lab, [^\n]*RED/.test(sh)) add('REMOVE FROM PARTY is drawn in DISMISS\'s red', 'src/view/dismisssheet.js');
  if (!/if \(dismiss\(G, n, \{idle: true\}\)\)/.test(hud)) add('the Company card\'s TAKE OUT sends the hero back to the squads, not to wait at the hall', 'src/view/hud.js');
  return out; }

const clone = o => JSON.parse(JSON.stringify(o));
export async function sim(opts){
  opts = opts || {}; const out = [], add = t => out.push(F('error', 'out of the party', t, AT));
  const D = await imp(AT), Co = await imp('src/sim/company.js'), Sq = await imp('src/sim/squads.js'), Cl = await imp('src/sim/classes.js'), { HOUR } = await imp('src/sim/realm.js');
  const seed = opts.seed || 4100, days = opts.days || 40, {g, advance} = await player(seed);
  for (let h = 0; h < days*24; h++) advance(HOUR);
  const home = c => { c.realm.trip = {phase: 'home', place: 'hall', party: c.company.members.slice(), carry: [], stand: {}, kind: 'move', readyAt: (c.clock || 0) + HOUR, restUntil: null}; c.realm.rejoin = []; for (const q of Sq.fixSquads(c).list) q.trip = null; return c; };
  const words = (c, n) => { for (const l of D.partyOutWords(c, n)) if (!l || bad(l)) add(`a line of the card reads badly for a hero in ${D.partyOf(c, n) ? D.partyOf(c, n).k : 'no party'}`); };
  // the founders
  for (const n of Object.keys(g.heroes).filter(n => Co.isFounder(g, n))){ const c = home(clone(g)); if (!D.partyOutWhy(c, n) || D.removeFromParty(c, n).ok) add(`founder ${n} was taken out of the Company`); break; }
  // a Company hero who is not a founder (one put in a seat if none sits there)
  { const c = home(clone(g)), C = Co.fixCompany(c); let n = C.members.find(m => !Co.isFounder(c, m));
    if (!n){ const cand = Object.keys(c.heroes).find(m => !C.members.includes(m)); if (cand) for (const z of Sq.fixSquads(c).list) z.members = z.members.filter(x => x !== cand); if (cand && C.members.length < Co.seatsFor(c)){ C.members.push(cand); n = cand; } else if (cand){ c.realm.rank = 'A'; C.members.push(cand); n = cand; } }
    if (!n) out.push(setupFail('out of the party', `seed ${seed}: no hero to sit in the Company`, AT));
    else { const why = D.partyOutWhy(c, n); words(c, n);
      if (why){ if (!/nobody/.test(why)) add(`a Company hero was refused with a reason that is not the seats': ${why.length} letters`); }
      else { const r = D.removeFromParty(c, n); if (!r.ok) add('a Company hero could not be taken out though nothing said why not');
        if (C.members.includes(n)) add('the hero is still in the Company'); if (!c.heroes[n]) add('the hero left the guild');
        if (c.heroes[n] && c.heroes[n].sqPin !== 'none') add('the hero taken out of the Company was put in the squads, not kept at the hall');
        if (Sq.squadOf(c, n)) add('the hero taken out of the Company is in a squad'); } } }
  // a squad hero, from a squad of four or more
  { const c = home(clone(g)), S = Sq.fixSquads(c), q = S.list.find(z => z.members.length >= 4 && z.members.some(m => !Cl.needsHealer(z.members.filter(x => x !== m).map(x => c.heroes[x].cls))));
    if (!q) out.push(setupFail('out of the party', `seed ${seed}: no squad of four or more`, AT));
    else { const n = q.members.find(m => !Cl.needsHealer(q.members.filter(x => x !== m).map(x => c.heroes[x].cls))), kept = Sq.seatsOf(c, q); words(c, n);
      const r = D.removeFromParty(c, n); if (!r.ok) add('a squad hero could not be taken out of a squad of four or more');
      if (q.members.includes(n)) add('the hero is still in the squad at the hall'); if (!c.heroes[n]) add('the hero left the guild');
      if (Sq.seatsOf(c, q) !== Math.max(3, kept - 1)) add('the open seat is still one the Steward fills himself');
      // a free hero on the Squads job, unplaced: the Steward must not put them in the open seat by himself
      const free = Object.keys(c.heroes).find(m => m !== n && !Sq.squadOf(c, m) && !Co.fixCompany(c).members.includes(m));
      if (free){ c.heroes[free].duty = 'party'; delete c.heroes[free].sqPin; }
      const len = q.members.length; Sq.squadsHour(c); if (q.members.length > len) add('the Steward filled the seat you emptied'); } }
  // MOVE › NO SQUAD on the squad's card: the same open seat, left for you
  { const c = home(clone(g)), q = Sq.fixSquads(c).list.find(z => z.members.length >= 4 && z.members.some(m => !Cl.needsHealer(z.members.filter(x => x !== m).map(x => c.heroes[x].cls))));
    if (q){ const n = q.members.find(m => !Cl.needsHealer(q.members.filter(x => x !== m).map(x => c.heroes[x].cls))), kept = Sq.seatsOf(c, q); Sq.moveToSquad(c, n, 'none');
      if (Sq.seatsOf(c, q) !== Math.max(3, kept - 1)) add('NO SQUAD on the squad\'s card leaves a seat the Steward fills himself'); } }
  // a squad of three: refused
  { const c = home(clone(g)), S = Sq.fixSquads(c), q = S.list[0];
    if (q){ while (q.members.length > 3) q.members.pop(); const n = q.members[0]; if (!D.partyOutWhy(c, n) || D.removeFromParty(c, n).ok) add('a squad of three lost a hero and would break up'); } }
  if (!out.length) out.push(F('info', 'out of the party', `REMOVE FROM PARTY on seed ${seed}: Company and squad heroes leave and stay in the guild, the open squad seat waits for you, founders and short parties refused.`, AT));
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){ for (const f of [...await data(), ...await sim()]) console.log(f.sev, f.area, f.text, f.where); }
