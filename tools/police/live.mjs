// Live checks: real contracts and road scenes played tick by tick with parties built to catch mislabelling: one with
// no founders (a line that still names Brann names the wrong knight), one with two heroes of the same calling (a
// line that fills {K} with the wrong knight has a hero naming themself), and the founders. Every bubble and chronicle
// line is read as the player reads it.
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

const PARTIES = {
  'no founders': [['Tamsin', 'knight', ['grumpy']], ['Corwin', 'ranger', ['greedy']], ['Ylva', 'mage', ['cautious']], ['Mirela', 'cleric', ['pious']]],
  'two knights': [['Halvard', 'knight', ['brave']], ['Gerrit', 'knight', ['loyal']], ['Bracken', 'ranger', ['lazy']], ['Columba', 'cleric', ['cheerful']]],
  'founders': [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']]};
const FOUNDERS = ['Brann', 'Wren', 'Odrin', 'Brynja'], OTHERS = ['Tamsin', 'Corwin', 'Ylva', 'Mirela', 'Halvard', 'Gerrit', 'Bracken', 'Columba'];

function readLine(add, run, who, text, label, where){
  const names = new Set(run.heroes.map(h => h.name));
  for (const f of lineFaults(text)) add(/placeholder|program/.test(f) ? 'error' : 'warn', 'dialogue', `${label} has ${f}: "${text.slice(0, 100)}"`, where);
  for (const n of [...FOUNDERS, ...OTHERS]) if (!names.has(n) && new RegExp('\\b' + n + '\\b').test(text)) add('error', 'dialogue', `${label} names ${n}, who is not here (the party is ${[...names].join(', ')}): "${text.slice(0, 100)}"`, where, 'A hard-coded name, or a placeholder filled from the wrong hero.');
  if (who && who.name && new RegExp('(^|[.!?] )' + who.name + '[,!?.]|, ' + who.name + '[.!?]').test(text)) add('error', 'dialogue', `${who.name} speaks to themself by name: "${text.slice(0, 100)}"`, where, 'Two heroes share a calling and the line named the wrong one.');
  if (text.length > 80) add('info', 'dialogue', `${label} is ${text.length} letters long for a bubble: "${text.slice(0, 60)}..."`, where); }

export async function runs(opts){
  const out = [], R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), seen = new Map();
  const add = (sev, area, text, where, fix) => { const k = sev + text.replace(/"[^"]*"/g, '').replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where, fix); f.n = 1; seen.set(k, f); out.push(f); };
  const grades = opts.grades || [1, 3, 5];
  for (const [label, P] of Object.entries(PARTIES).slice(0, opts.parties || 9)) for (const gr of grades){
    const site = Re.SITES.filter(s => s.grade === gr)[0], G = Re.GRADES[gr];
    const party = P.map(([name, cls, traits]) => ({name, cls, lv: site.level, traits: traits || []}));
    const run = R.newRun({seed: 811 + gr*13 + label.length, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, party, site: site.id, name: site.name});
    const where = `contract at ${site.name} (grade ${gr}), party: ${label}`, heard = new Set(); let logN = 0;
    try { while (!run.result && run.t < 9000){ R.step(run);
      for (const b of run.bubbles) if (!heard.has(b)){ heard.add(b); const who = run.heroes.find(h => h.id === b.id) || run.foes.find(f => f.id === b.id); readLine(add, run, who, b.text, `A ${who && who.team === 0 ? who.cls + "'s" : 'foe\'s'} line`, where); }
      for (; logN < run.log.length; logN++){ const l = run.log[logN]; for (const f of lineFaults(l.text)) add(/placeholder|program/.test(f) ? 'error' : 'warn', 'chronicle', `A chronicle line has ${f}: "${l.text.slice(0, 100)}"`, where); } } }
    catch (e){ add('error', 'crash', `A contract crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); continue; }
    if (!run.result) add('error', 'combat', `A contract did not end in ${Math.round(run.t)} seconds.`, where);
    else if (run.result.fallen.length && !G.deathmark) add('error', 'combat', `${run.result.fallen.join(', ')} died outside a Deathmark battle.`, where); }
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out; }

export async function scenes(opts = {}){      /* opts.parties, opts.every: a short case for the preflight tier (iq-m5-330) */
  const out = [], R = await imp('src/sim/run.js'), SC = await imp('src/sim/scene.js'), seen = new Map();
  const add = (sev, area, text, where, fix) => { const k = sev + text.replace(/"[^"]*"/g, '').replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where, fix); f.n = 1; seen.set(k, f); out.push(f); };
  for (const [label, P] of Object.entries(PARTIES).slice(0, opts.parties || 9)) for (const [id, S] of Object.entries(SC.SCENES).filter((e, i) => !opts.every || i % opts.every === 0)){
    const branches = S.branches ? S.branches.map(b => [1, b]) : S.beats.ok ? [[1, null], [-1, null]] : S.beats[0] ? [[1, 0], [1, 1]] : [[1, null]];
    for (const [luck, branch] of branches){ const c = {luck, branch, grade: 3};
      const party = P.map(([name, cls, traits]) => ({name, cls, lv: 20, traits: traits || []}));
      const where = `scene ${id}${branch != null ? ' (' + branch + ')' : luck < 0 ? ' (bad)' : ''}, party: ${label}`;
      let run; try { run = R.newScene({seed: 97 + id.length*31 + luck, id, map: S.map, land: S.land || {terrain: 'farm', region: 'vellmarch'}, level: 20, party, luck, branch, grade: 3, foes: S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [],
        vars: Object.assign({hero: party[1].name, dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn'}, S.vars || {})}); } catch (e){ add('error', 'crash', `Scene ${id} failed to start: ${e.message}`, where); continue; }
      const heard = new Set();
      try { while (!run.result && run.tick < Math.max(5400, ((S.cap || 170) + 30)*20)){ R.sceneStep(run);      /* (as long as the scene's own limit: a giant beyond the lair has 420 s, and a hard fight with it ran past the old 270, iq-m5-291) */
        for (const b of run.bubbles) if (!heard.has(b)){ heard.add(b); const who = [...run.heroes, ...run.npcs, ...run.foes].find(e => e.id === b.id); readLine(add, run, who && who.team === 0 ? who : null, b.text, who && who.team === 0 ? `A ${who.cls}'s line` : 'A bystander\'s line', where); } } }
      catch (e){ add('error', 'crash', `Scene ${id} crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); continue; }
      if (!run.result) add('error', 'scenes', `Scene ${id} never ends.`, where);
      else { if (run.result.time >= (S.cap || 170)) add('warn', 'scenes', `Scene ${id} ran to its time limit (${run.result.time} s): something in it is stuck.`, where);
        if (run.heroes.some(h => h.dead)) add('error', 'scenes', `A hero died in scene ${id} (nobody should die on the road).`, where);
        if (S.beats && Object.values(S.beats).flat().some(b => b[0] === 'fight') && run.foes.some(f => f.alive && !f.fled && !f.fleeing && !f.bound && f.sceneKind && !f.hidden) && !run.result.lost) add('warn', 'scenes', `Scene ${id} ended with a foe still standing and not running.`, where); } } }
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out; }
