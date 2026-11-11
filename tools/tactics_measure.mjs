// The battle AI's measures (iq-m5-167, build 1 of 4): plays real contracts headless, built as the game builds them
// (tools/realopts.mjs: a fresh bestiary, Steady, nothing remembered), and counts what the fighters do, the same counts the
// proposal's audit took on 7 Nov, so every build of the battle AI is compared like for like with the one before.
// Reads only: nothing in the game changes.
//   node tools/tactics_measure.mjs [lineup] [--root=<checkout>] [--json=<out>] [--off=a,b]   one line-up (default founders);
//        --off switches parts of the plan off (sim/tactics.js TAC.use: focus, hold, taunt, foes, ranged, brute, pack)
//   node tools/tactics_measure.mjs --sum a.json b.json ...                          the table, before against after
// Line-ups (the audit's four): founders (paladin, ranger, mage, berserker; Grades II, IV, VI, three each), krwc (knight,
// rogue, warlock, cleric; II, IV, VI, three each), krbc (knight, ranger, bard, cleric; III, V, VII, two each), krmc (knight,
// rogue, mage, cleric; III, V, two each): 28 contracts. Or a list of callings and N=, GRADES= in the environment.
// --root points at another checkout (main) so the same counts are taken there.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const argv = process.argv.slice(2), val = (k, d) => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const LINEUPS = {founders: ['paladin,ranger,mage,berserker', [2, 4, 6], 3], krwc: ['knight,rogue,warlock,cleric', [2, 4, 6], 3], krbc: ['knight,ranger,bard,cleric', [3, 5, 7], 2], krmc: ['knight,rogue,mage,cleric', [3, 5], 2],
  marks: ['knight:k_sunder,ranger:r_mark+r_snare,rogue:g_cheap+g_death,bard:v_lull+v_discord', [3, 5, 7], 2]};      // (iq-m5-175: a line-up carrying its stuns and marks, as a player may set them; calling:skill+skill sets the first of its four)

if (argv.includes('--sum')){ sum(argv.filter(a => !a.startsWith('--'))); process.exit(0); }
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.resolve(val('root', HERE)), U = p => pathToFileURL(path.join(ROOT, p)).href;
const { newRun, step } = await import(U('src/sim/run.js'));
const { realOpts, gradeSites } = await import(U('tools/realopts.mjs'));
// --off=focus,taunt...: parts of the plan switched off (sim/tactics.js TAC.use), to see what each does
if (val('off', null)){ const T = await import(U('src/sim/tactics.js')); for (const k of val('off').split(',')) T.TAC.use[k] = false; }
const { isTank, isFront, isRanged, isHealer } = await import(U('src/sim/classes.js'));
const { los } = await import(U('src/sim/path.js'));
const { skillOf } = await import(U('src/sim/skills.js'));
// timing and leaders (iq-m5-175, build 3): read from what is on the floor, so main is counted the same way. A stun's foe
// about to do harm, the big skills (slow to come back, for harm or a rallying cry) and where they go, heavy blows on a foe
// laid open, telegraphed blows met warded or topped up, the servants of a master together on one hero, its guards in the
// tank's way, and how near the back line a summoning rises
const STUNK = new Set(['stun', 'charm', 'tomb']), OFFK = new Set(['strike', 'splash', 'chain', 'whirl', 'blast', 'multi', 'dot', 'line', 'judge', 'shatter', 'form', 'meteors', 'roomshot', 'spirits', 'timestop', 'tomb', 'vortex', 'unmake', 'zone', 'leapin', 'leapshot', 'fiendfury', 'pact', 'frenzy', 'buff', 'avenge', 'tauntall']), HEAVYK = new Set(['strike', 'splash', 'chain', 'blast', 'line', 'unmake', 'meteors', 'roomshot', 'dot']);
const big = q => q && q.cd >= 15 && OFFK.has(q.kind) && !(q.kind === 'zone' && q.holy), heavy = q => q && HEAVYK.has(q.kind) && (q.power || 0) >= 1 && q.cd >= 7;
const backOf = h => isRanged(h) || h.cls === 'cleric';
const danger = (run, f) => { if (!f) return false; const k = f.k || {}, t = f.target, r = f.role, about = f.m ? (f.roleCD == null || f.roleCD < 1.4) : false;
  if ((r === 'healer' || r === 'caster' || r === 'summoner') && about) return true; if (f.cast && !f.cast.cut) return true;
  if (!(k.proj) && t && t.team === 0 && backOf(t) && Math.hypot(f.x - t.x, f.y - t.y) < 2.6) return true; return f.rank === 'champion' && t && t.team === 0; };
// the ground's measures (iq-m5-171, build 2): a friend in a ranged hero's firing lane, the back line in cover from foe
// archers (a wall or the tank between), the healer's distance from the tank, foe archers and casters behind one of their
// own blades, and the passages held, pulls and regroups
const across = (a, b, c) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l < 1.2) return false; const u = ((c.x - a.x)*dx + (c.y - a.y)*dy)/(l*l); if (u <= .1 || u >= .95) return false; return Math.hypot(c.x - (a.x + dx*u), c.y - (a.y + dy*u)) < .6; };
const name = argv.find(a => !a.startsWith('--')) || 'founders', L = LINEUPS[name];
const PARTY = (L ? L[0] : name).split(','), grades = process.env.GRADES ? process.env.GRADES.split(',').map(Number) : L ? L[1] : [2, 4, 6], n = process.env.N ? +process.env.N : L ? L[2] : 2;
const NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ivo', 'Tam'];
const A = {}, add = (k, v = 1) => { A[k] = (A[k] || 0) + v; };
const melee = f => !(f.k && f.k.proj) && f.kind !== 'cage' && !String(f.kind || '').match(/archer|ranger|mage/);
let wins = 0, runs = 0;
for (const gr of grades){ const pool = gradeSites(gr);
  for (let s = 1; s <= n; s++){ const site = pool[s % pool.length], seed = s*7919 + gr*13;
    const o = realOpts(site, seed, s); o.seed = seed; o.party = PARTY.map((c, i) => { const [cls, lo] = c.split(':'); return Object.assign({name: NAMES[i], cls, lv: site.level}, lo ? {loadout: lo.split('+')} : {}); });
    const c0 = process.cpuUsage(), run = newRun(o);
    const hpH = new Map(), hpF = new Map(), tgtOf = new Map(); let lastFight = false, fightStart = 0, lastFocus = null, lastCall = null; const bossSeen = new Set(), pend = [], seenG = new Set(), aid = new Map();
    while (!run.result && run.t < 12000){ step(run);
      // a foe left under 35%: was it left on a sliver (still standing a second on), or handed to the blow that felled it?
      for (let i = pend.length - 1; i >= 0; i--) if (run.t - pend[i].t >= 1){ if (pend[i].f.alive) add('switch.leftLowAlive'); pend.splice(i, 1); }
      const H = run.heroes, F = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage');
      const healIn = {}; let dmgOut = 0;
      for (const e of run.events){
        if (e.type === 'heal' && e.id != null){ healIn[e.id] = (healIn[e.id] || 0) + (e.n || 0); const h = run.heroes.find(q => q.id === e.id); if (h && e.src != null && run.inFight){ add('heal.n', e.n || 0); add('heal.over', Math.max(0, (e.n || 0) - Math.max(0, (hpH.get(h.id) ?? h.hp) < h.maxHp ? h.maxHp - (hpH.get(h.id) ?? h.hp) : 0))); } if (e.potion) add('potions'); }
        if (e.type === 'down') add('downs');
        if (e.type === 'dmg' && e.team === 1) dmgOut += e.n || 0;
        if (e.type === 'dmg' && e.team === 0 && e.n > 0) add('heroDmgKind.' + (e.kind === 'mech' || e.kind === 'rot' ? 'marked' : e.kind === 'shot' ? 'shots' : e.kind === 'melee' ? 'melee' : e.kind || 'other'), e.n);
        if (e.type === 'cast'){ const f = run.foes.find(q => q.id === e.id); if (f && f.cast && f.cast.inter) add('cast.interruptible'); if (f && f.cast) add('cast.any'); }
        if (e.type === 'interrupt') add('cast.cut');
        if (e.type === 'skill'){ add('skill.cast'); const h = H.find(q => q.id === e.id); if (h && h.target && h.target.alive === false) add('skill.onDead');
          const q = skillOf(e.sid), at = run.foes.filter(f => f.team === 1 && f.kind !== 'cage').sort((a, b) => Math.hypot(a.x - e.tx, a.y - e.ty) - Math.hypot(b.x - e.tx, b.y - e.ty))[0], onFoe = at && Math.hypot(at.x - e.tx, at.y - e.ty) < .8 ? at : null;
          if (q && STUNK.has(q.kind) && onFoe){ add('stun.cast'); if (danger(run, onFoe)) add('stun.danger'); }
          if (big(q)){ add('big.cast'); if (run.foes.some(f => f.alive && f.aware && f.kit)) add('big.great'); else if (run.d && run.d.lastFloor) add('big.lastLesser'); }
          if (heavy(q) && onFoe){ add('heavy.cast'); if (onFoe.vuln && onFoe.vuln.until > run.t) add('heavy.onMark'); } }
        if ((e.type === 'ward' || (e.type === 'heal' && e.src != null && !e.potion)) && e.id != null) aid.set(e.id, run.t);
        if ((e.type === 'mechhit' || e.type === 'bolt') && e.id != null){ add('tele.hits'); const h = H.find(q => q.id === e.id); if ((aid.has(e.id) && run.t - aid.get(e.id) < 2.2) || (h && h.ward > 0)) add('tele.aided'); }
        if (e.type === 'rise' || e.type === 'summon'){ const nb = Math.min(99, ...H.filter(h => !h.downed && backOf(h)).map(h => Math.hypot(h.x - e.x, h.y - e.y))); if (e.type === 'rise' && nb < 99){ add('rise.n'); add('rise.d', nb); if (nb < 2.6) add('rise.near'); } }
        if (e.type === 'taunt') add('taunt');
        if (e.type === 'die' && run.foes.find(q => q.id === e.id && q.team === 1)) add('kills');
      }
      if (run.tac && run.tac.callT != null && run.tac.callT !== lastCall){ lastCall = run.tac.callT; add('calls'); }
      for (const h of H){ const p = hpH.get(h.id); if (p != null){ const d = p - h.hp + (healIn[h.id] || 0); if (d > 0) add('taken.' + (isTank(h) ? 'tank' : isRanged(h) || isHealer(h) && !isFront(h) ? 'back' : 'front'), d); } hpH.set(h.id, h.hp); }
      let lost = 0; for (const f of run.foes){ const p = hpF.get(f.id); if (p != null && f.team === 1) lost += Math.max(0, p - Math.max(0, f.hp)); hpF.set(f.id, f.hp); }
      add('dealt.raw', dmgOut); add('dealt.landed', Math.min(dmgOut, lost));
      if (!run.inFight){ if (lastFight){ add('fights'); add('fightSecs', run.t - fightStart); } lastFight = false; continue; }
      if (!lastFight){ fightStart = run.t; lastFight = true; add('fightStart.awake', F.length); }
      add('fightTicks'); { const T = H.find(h => !h.downed && isTank(h)); if (T){ add('tankT'); if (run.d.roomOf[Math.floor(T.y)*run.d.W + Math.floor(T.x)] < 0) add('tankT.corr'); } }
      add('foesEngaged', F.length);
      for (const f of F) if (f.kit && !bossSeen.has(f.id)){ bossSeen.add(f.id); for (const h of H) for (const q of h.skills || []) if (q.kind !== 'passive'){ add('bossStart.skills'); if (q.cdT > 0) add('bossStart.spent'); } }
      // the plan (this build on): its focus never a dead foe, held between rethinks
      const P = run.tac && run.tac.plan;
      if (P && P.held && !seenG.has(P.held)){ seenG.add(P.held); add('ground.held'); if (P.held.kind === 'pull') add('ground.pull'); }
      if (P && P.regroup && !seenG.has(P.regroup)){ seenG.add(P.regroup); add('ground.regroup'); }
      { const Hs = H.filter(h => !h.downed && !h.dead), T0 = Hs.find(h => isTank(h)), arch = F.filter(f => !melee(f));
        for (const h of Hs){ if (isRanged(h) && h.target && h.target.alive && h.target.team === 1){ add('lane.ticks'); if (Hs.some(o => o !== h && Math.hypot(o.x - o.px, o.y - o.py) < .01 && Math.hypot(o.x - h.target.x, o.y - h.target.y) > 1.3 && across(h, h.target, o))) add('lane.blocked'); }
          if ((isRanged(h) || h.cls === 'cleric') && arch.length) for (const f of arch) if (Math.hypot(f.x - h.x, f.y - h.y) < 10){ add('cover.ticks'); if (!los(run.d, f.x, f.y, h.x, h.y) || (T0 && T0 !== h && across(f, h, T0))) add('cover.yes'); }
          if (h.cls === 'cleric' && T0){ add('pocket.ticks'); add('pocket.d', Math.hypot(T0.x - h.x, T0.y - h.y)); } }
        const blades = Hs.filter(h => !isRanged(h) && h.cls !== 'cleric');
        for (const f of arch){ const b = blades.slice().sort((a, c) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(c.x - f.x, c.y - f.y))[0]; if (!b || Math.hypot(b.x - f.x, b.y - f.y) > 5.5) continue; add('fscreen.ticks');
          if (F.some(q => q !== f && melee(q) && across(b, f, q))) add('fscreen.yes'); } }
      if (P){ add('plan.ticks'); const fo = run.foes.find(q => q.id === P.focus); if (!fo || !fo.alive) add('plan.deadFocus'); if (lastFocus != null && P.focus !== lastFocus){ add('plan.switch'); const pf = run.foes.find(q => q.id === lastFocus); if (pf && pf.alive) add('plan.switchLive'); } lastFocus = P.focus; }
      const tgts = new Set(); let attackers = 0, onFocus = 0;
      for (const h of H){ if (h.downed || h.dead) continue;
        const nearMelee = F.some(f => melee(f) && Math.hypot(f.x - h.x, f.y - h.y) < 2);
        const pl = isTank(h) ? 'tank' : isRanged(h) || (isHealer(h) && !isFront(h)) ? 'back' : 'front'; add('ft.' + pl); if (nearMelee) add('inReach.' + pl);
        const tg = h.target && h.target.alive && h.target.team === 1 ? h.target : null;
        if (tg && !(isHealer(h) && !isFront(h))){ attackers++; tgts.add(tg.id); if (P && tg.id === P.focus) onFocus++; }
        const prev = tgtOf.get(h.id); if (tg && prev && prev !== tg && prev.alive && prev.aware && prev.hp > 0){ add('switch'); if (prev.hp < prev.maxHp*.35){ add('switch.leftLow'); pend.push({f: prev, t: run.t}); } }
        if (tg) tgtOf.set(h.id, tg);
        if (h.target && h.target.team === 1 && !h.target.alive) add('tgt.dead');
        if (tg) add('tgt.' + (tg.kit ? 'boss' : tg.lt ? 'lt' : tg.minion || tg.summoned ? 'minion' : (tg.k && tg.k.proj) ? 'archer/caster' : tg.role === 'healer' ? 'foe healer' : 'melee'));
      }
      if (attackers >= 2){ add('focus.ticks'); add('focus.attackers', attackers); add('focus.targets', tgts.size); add('focus.foes', F.length); add('focus.onPlan', onFocus); }
      // a master's servants together on one hero, its guards in the tank's way
      for (const K of F.filter(f => f.kit)){ const serv = F.filter(f => !f.kit && !f.lt && (f.summoned === K.id || (f.room >= 0 && f.room === K.room)) && f.target && f.target.team === 0);
        if (serv.length >= 2){ const on = {}; for (const f of serv) on[f.target.id] = (on[f.target.id] || 0) + 1; const top = Math.max(...Object.values(on)); add('serv.ticks', serv.length); add('serv.same', top); if ((run.grade || 1) >= 5) { add('serv5.ticks', serv.length); add('serv5.same', top); } }
        const Tk = H.find(h => !h.downed && isTank(h)); if (Tk && Math.hypot(Tk.x - K.x, Tk.y - K.y) < 5){ add('kguard.ticks'); if (F.some(f => f !== K && !f.kit && melee(f) && f.room === K.room && across(Tk, K, f))) add('kguard.between'); } }
      for (const f of F){ const t = f.target; if (!t || t.team !== 0) continue; const r = f.kit ? 'master' : f.lt ? 'lieutenant' : f.minion || f.summoned ? 'minion' : (f.k && f.k.proj) ? 'ranged' : 'melee';
        const tc = isTank(t) ? 'tank' : isFront(t) || t.cls === 'rogue' ? 'front' : 'back'; add('frt.' + r + '.' + tc);
        const dd = Math.hypot(t.x - f.x, t.y - f.y), rng = (f.k && f.k.range) || 1.2;
        if (dd < rng + .4 && melee(f)) add('contact.melee.' + tc);
        if (!melee(f)){ const nh = Math.min(9, ...H.filter(h => !h.downed).map(h => Math.hypot(h.x - f.x, h.y - f.y))); add('archerDist', nh); add('archerTicks'); if (nh < 2) add('archerPressed'); }
      }
    }
    const cpu = process.cpuUsage(c0); add('cpu.ms', (cpu.user + cpu.system)/1000); add('sim.s', run.t);
    runs++; if (run.result && run.result.won) wins++;
    process.stderr.write(`g${gr} s${s} ${site.name}: ${run.result && run.result.won ? 'won' : 'lost'} ${(run.t/60).toFixed(1)} min\n`);
  } }
const out = JSON.stringify({lineup: name, party: PARTY, grades, n, runs, wins, root: ROOT, A});
if (val('json', null)) fs.writeFileSync(val('json'), out); else console.log(out);

/* ------------------------------------------------------------------ the table */
function sum(files){
  const J = files.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), groups = {};
  for (const j of J){ const k = path.basename(path.dirname(j.root)) === 'iq' ? j.root : j.root; (groups[k] = groups[k] || []).push(j); }
  const M = (js) => { const A = {}; let runs = 0, wins = 0; for (const j of js){ runs += j.runs; wins += j.wins; for (const k in j.A) A[k] = (A[k] || 0) + j.A[k]; } const g = k => A[k] || 0, pc = (a, b) => b ? 100*a/b : 0;
    const ra = ['tank', 'front', 'back'].map(x => g('frt.ranged.' + x)), rs = ra[0] + ra[1] + ra[2], ma = ['tank', 'front', 'back'].map(x => g('frt.melee.' + x)), ms = ma[0] + ma[1] + ma[2], cm = ['tank', 'front', 'back'].map(x => g('contact.melee.' + x)), cs = cm[0] + cm[1] + cm[2], tk = ['tank', 'front', 'back'].map(x => g('taken.' + x)), ts = tk[0] + tk[1] + tk[2];
    return {runs, wins, rows: [
      ['wins', `${wins} of ${runs}`],
      ['fight length (s)', (g('fightSecs')/g('fights')).toFixed(1)],
      ['the back line within arm\'s reach of a melee foe', pc(g('inReach.back'), g('ft.back')).toFixed(1) + '%'],
      ['melee foes in contact with the back line', pc(cm[2], cs).toFixed(1) + '%'],
      ['foe archers and casters aiming at the tank', pc(ra[0], rs).toFixed(1) + '%'],
      ['foe archers and casters aiming at the back line', pc(ra[2], rs).toFixed(1) + '%'],
      ['melee foes aiming at the back line', pc(ma[2], ms).toFixed(1) + '%'],
      ['heroes on the same foe (attackers per target)', (g('focus.attackers')/Math.max(1, g('focus.targets'))).toFixed(2)],
      ['heroes on the called foe', g('plan.ticks') ? pc(g('focus.onPlan'), g('focus.attackers')).toFixed(1) + '%' : 'no plan'],
      ['target switches per kill', (g('switch')/g('kills')).toFixed(2)],
      ['switches leaving a foe under 35%', pc(g('switch.leftLow'), g('switch')).toFixed(1) + '%'],
      ['  of them, the foe still standing a second on', A['switch.leftLowAlive'] == null ? 'not counted' : pc(g('switch.leftLowAlive'), g('switch.leftLow')).toFixed(1) + '%'],
      ['damage wasted on foes already dead', pc(g('dealt.raw') - g('dealt.landed'), g('dealt.raw')).toFixed(1) + '%'],
      ['damage taken: tank / front / back', tk.map(x => pc(x, ts).toFixed(0) + '%').join(' / ')],
      ['damage taken from marked ground', pc(g('heroDmgKind.marked'), ['marked', 'shots', 'melee', 'other', 'trap', 'fire'].reduce((a, k) => a + g('heroDmgKind.' + k), 0)).toFixed(1) + '%'],
      ['boss casts cut short (of the cuttable)', pc(g('cast.cut'), g('cast.interruptible')).toFixed(1) + '%'],
      ['skills recovering when the boss is met', pc(g('bossStart.spent'), g('bossStart.skills')).toFixed(1) + '%'],
      ['the tank in a passage or doorway', pc(g('tankT.corr'), g('tankT')).toFixed(1) + '%'],
      ['healing wasted on full health', pc(g('heal.over'), g('heal.n')).toFixed(1) + '%'],
      ['taunts per fight', (g('taunt')/g('fights')).toFixed(2)],
      ['heroes downed per contract', (g('downs')/runs).toFixed(2)],
      ['the plan\'s focus a fallen foe', g('plan.ticks') ? pc(g('plan.deadFocus'), g('plan.ticks')).toFixed(2) + '%' : 'no plan'],
      ['a hero\'s target already fallen', pc(g('tgt.dead'), g('fightTicks')).toFixed(2) + '% of ticks'],
      ['the leader\'s calls per fight', (g('calls')/g('fights')).toFixed(2)],
      ['passages held per 10 fights (of them pulls)', A['ground.held'] == null && !g('plan.ticks') ? 'no plan' : `${(10*g('ground.held')/g('fights')).toFixed(2)} (${(10*g('ground.pull')/g('fights')).toFixed(2)})`],
      ['regroups per 10 fights', (10*g('ground.regroup')/g('fights')).toFixed(2)],
      ['a friend standing in a ranged hero\'s firing lane (not at the foe)', pc(g('lane.blocked'), g('lane.ticks')).toFixed(1) + '%'],
      ['the back line in cover from foe archers', pc(g('cover.yes'), g('cover.ticks')).toFixed(1) + '%'],
      ['the cleric\'s distance from the tank (paces)', g('pocket.ticks') ? (g('pocket.d')/g('pocket.ticks')).toFixed(2) : 'no cleric'],
      ['foe archers and casters behind one of their blades', pc(g('fscreen.yes'), g('fscreen.ticks')).toFixed(1) + '%'],
      ['stuns and snares on a foe about to do harm', pc(g('stun.danger'), g('stun.cast')).toFixed(1) + `% of ${g('stun.cast')}`],
      ['big skills spent in a master\'s or lieutenant\'s fight', pc(g('big.great'), g('big.cast')).toFixed(1) + `% of ${g('big.cast')}`],
      ['heavy blows on a foe laid open by a mark', pc(g('heavy.onMark'), g('heavy.cast')).toFixed(1) + `% of ${g('heavy.cast')}`],
      ['telegraphed blows met warded or just healed', pc(g('tele.aided'), g('tele.hits')).toFixed(1) + `% of ${g('tele.hits')}`],
      ['a master\'s servants on the same hero', pc(g('serv.same'), g('serv.ticks')).toFixed(1) + '%' + (g('serv5.ticks') ? ` (Grade V up ${pc(g('serv5.same'), g('serv5.ticks')).toFixed(1)}%)` : '')],
      ['a guard between the tank and its master', pc(g('kguard.between'), g('kguard.ticks')).toFixed(1) + '%'],
      ['summoned risen within reach of the back line', pc(g('rise.near'), g('rise.n')).toFixed(1) + `% (${g('rise.n') ? (g('rise.d')/g('rise.n')).toFixed(1) : '-'} paces)`],
      ['computer time per minute of contract (ms)', (g('cpu.ms')/(g('sim.s')/60)).toFixed(0)]]}; };
  const keys = Object.keys(groups), cols = keys.map(k => M(groups[k]));
  console.log('| measure | ' + keys.map(k => path.basename(k)).join(' | ') + ' |'); console.log('|---|' + keys.map(() => '---').join('|') + '|');
  cols[0].rows.forEach((r, i) => console.log(`| ${r[0]} | ${cols.map(c => c.rows[i][1]).join(' | ')} |`));
}
