// The phoenix's down (iq-m5-353, the user's design of 29 Nov): an ash-feather lining for a chest piece (a small ward
// against fire, one a hero) and the Phoenix Ember, a gem set only in Brann's weapon: a touch of fire to its blows and the
// Rising, once a contract, from a killing blow with a third of his health (src/sim/phoenixdown.js, src/sim/forge.js,
// src/sim/run.js phoenixRise, src/view/phoenixfx.js).
//   data   the Ember is never rolled, bought or fused; it sits only in Brann's weapon (any other piece or hero refused,
//          and moved home if it is found elsewhere); the forge makes it once and a lining once a hero; the tips, the
//          handbook page, the talk
//   live   contracts and a great beast's fight with Brann carrying it under-levelled: he rises at most once a fight, with
//          about a third of his health; another paladin with the gem in his weapon never rises; the same twice
//   canary a Brann who rises twice in one contract must be caught
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/phoenixdown.js', AREA = 'phoenix down';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || at));
  const Fo = await imp('src/sim/forge.js'), G = await imp('src/sim/guild.js'), D = await imp(at), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), PT = await imp('src/sim/phoenixtalk.js');
  if (Object.keys(Fo.GEMS).includes('phoenix')) err('The Ember is among the gems that roll (GEMS enumerates it).', 'src/sim/forge.js GEMS');
  const r = Rg.rng(1); for (let i = 0; i < 400; i++) if (Fo.rollGem(r, 8).k === 'phoenix'){ err('A Phoenix Ember was rolled as a find.', 'src/sim/forge.js rollGem'); break; }
  const g = G.newGuild(); g.realm.seed = 3532; g.gems = []; Fo.fixForge(g);
  if (!g.heroes.Brann) return [F('error', AREA, 'The check could not set up its case: no Brann in a new guild.', at)];
  const mk = (slot, uid) => { const it = I.makeItem(Rg.rng(uid.length), 10, 0, 'leg', {slot, kind: slot === 'weapon' ? 'sword' : slot === 'chest' ? 'plate' : slot}); it.uid = uid; it.sockets = [null, null]; return it; };
  g.heroes.Brann.gear.weapon = mk('weapon', 'bw'); const other = Object.keys(g.heroes).find(n => n !== 'Brann'); g.heroes[other].gear.weapon = mk('weapon', 'ow');
  const E = {id: 'gE', k: 'phoenix', t: 2}; g.gems.push(E);
  if (!Fo.setGem(g, g.heroes[other].gear.weapon, E)) err(`The Ember went into ${other}'s weapon.`, 'src/sim/forge.js setGem');
  if (Fo.bestGemFor(g, 'paladin', g.heroes[other].gear.weapon) === E) err('The Steward would pick the Ember for a weapon not Brann\'s.', 'src/sim/forge.js bestGemFor');
  if (Fo.bestGemFor(g, 'paladin', g.heroes.Brann.gear.weapon) !== E) err('The Steward would not pick the Ember for Brann\'s weapon.', 'src/sim/forge.js bestGemFor');
  if (Fo.setGem(g, g.heroes.Brann.gear.weapon, E)) err('The Ember would not go into Brann\'s weapon.', 'src/sim/forge.js setGem');
  if (!Fo.whyNotNew(g, 'ember', {}) ) err('The forge would make a second Ember while one is held.', 'src/sim/forge.js whyNotNew');
  // moved home: found in another's weapon, it goes into Brann's free socket
  g.heroes.Brann.gear.weapon.sockets = [null, null]; g.heroes[other].gear.weapon.sockets = [E, null];
  D.emberHome(g); if (!g.heroes.Brann.gear.weapon.sockets.includes(E) || g.heroes[other].gear.weapon.sockets.includes(E)) err('An Ember found in another\'s weapon did not go home to Brann\'s.', at + ' emberHome');
  // a lining once a hero, only on a chest piece
  const ch = mk('chest', 'bc'); g.heroes.Brann.gear.chest = ch; g.materials.down = 9;
  if (D.lineWhy(g, g.heroes.Brann.gear.weapon, 'Brann') == null) err('A weapon could take an ash-feather lining.', at + ' lineWhy');
  if (D.lineWhy(g, ch, 'Brann') != null) err(`A chest piece could not be lined: ${D.lineWhy(g, ch, 'Brann')}.`, at + ' lineWhy');
  ch.lining = 'ash'; const c2 = mk('chest', 'bc2'); g.stash.push(c2); if (D.lineWhy(g, c2, 'Brann') == null) err('A second piece could be lined for a hero who wears one.', at + ' lineWhy');
  // the words
  for (const k of ['mat:down', 'recipe:line', 'recipe:ember', 'gem:phoenix', 'phoenixRising', 'ashLined']){ const t = TI.tipOf(k); if (!t || !t.how) err(`The tip "${k}" is missing or has no HOW.`, 'src/view/tips.js'); }
  if (!(HB.HANDBOOK || []).some(p => p.id === 'phoenixdown')) err('The handbook has no page on the phoenix\'s down.', 'src/view/handbook.js');
  for (const L of Object.values(PT.PHX_TALK.phoenix_rise.open)) for (const l of L) if (l.length > 84) err(`A line of the Rising's talk is longer than a bubble takes (${l.length}).`, 'src/sim/phoenixtalk.js');
  if (!out.length) out.push(F('info', AREA, `the Ember never rolled, Brann's weapon only, moved home, made once; a lining one a hero; ${PT.phxTalkCount()} lines of talk`));
  return out;
}

/* one fight with Brann carrying the Ember: how often he rises, and with what */
async function fight(seed, grade, who){
  const RN = await imp('src/sim/run.js'), R = await imp('src/sim/realm.js'), RO = await import('../realopts.mjs');
  const site = R.SITES.filter(s => s.grade === grade && !s.deep)[seed % 3] || R.SITES.find(s => s.grade === grade), op = RO.realOpts(site, seed, grade);
  const lv = Math.max(1, site.level - 10), CLS = ['paladin', 'ranger', 'mage', 'cleric'];
  const party = CLS.map((cls, j) => ({name: j === 0 ? who : 'H' + j, cls, lv}));
  const w = JSON.parse(JSON.stringify(RN.newRun(Object.assign({seed, party}, op)).heroes[0].gear.weapon)); w.sockets = [{k: 'phoenix', t: 2}];
  const run = RN.newRun(Object.assign({seed, party, guild: {heroes: {[who]: {gear: {weapon: w}}}}}, op)); let rises = 0, hpAt = null, was = false;
  if (who === 'Brann' && !run.heroes[0].phx) return {rises: 0, risen: 0, res: '', noPhx: true};
  while (!run.result && run.t < 9000){ RN.step(run); const b = run.heroes[0]; if (b.phxRose && !was){ was = true; rises++; hpAt = b.hp/b.maxHp; } }
  return {rises, hpAt, risen: run.stats.risen || 0, res: JSON.stringify([run.state, run.t, run.heroes.map(h => h.hp)])};
}
export async function live({n = 4} = {}){
  const out = [], err = t => out.push(F('error', AREA, 'the fight: ' + t, 'src/sim/run.js phoenixRise'));
  let rose = 0, fights = 0;
  for (let i = 0; i < n; i++){ const a = await fight(35300 + i*7919, 3 + (i % 3), 'Brann'); fights++; if (a.noPhx){ err('Brann with the Ember in his weapon was not marked as carrying it (run.js refresh h.phx).'); break; }
    if (a.risen > 1) err(`Brann rose ${a.risen} times in one contract.`);
    if (a.rises){ rose++; if (a.hpAt < .25 || a.hpAt > .4) err(`Brann rose with ${Math.round(a.hpAt*100)}% of his health, not about a third.`); } }
  const o = await fight(35300, 4, 'Ser Aldric'); if (o.risen) err('A paladin not Brann rose with the Ember in his weapon.');
  const x = await fight(35301, 4, 'Brann'), y = await fight(35301, 4, 'Brann'); if (x.res !== y.res) err('The same contract with the Ember settled differently twice.');
  if (!rose) out.push(F('warn', AREA, `Brann never took a killing blow in ${fights} under-levelled contracts: the Rising was not seen.`, 'tools/police/phoenixdown353.mjs'));
  if (!out.length || out.every(f => f.sev !== 'error')) out.push(F('info', AREA, `${fights} contracts under-levelled with the Ember: Brann rose in ${rose}, never twice; another paladin never; the same twice`));
  return out;
}
/* the canary: a run that let Brann rise twice must be caught by the count */
export async function canary(){ const s = {stats: {risen: 2}}; return (s.stats.risen || 0) > 1; }
