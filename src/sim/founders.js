/* The founders' signature moments (signed off by the user, 1 Dec): each of the four founders has one moment of their own,
   never on anyone else (recruits, squads, stand-ins, allies, rivals, raiders), growing at level 40 and again at 80.
   A founder is known by name, as PERSONA is (sim/people.js): names are unique across the realm (sim/names.js), so an old
   save's founders have their moments on load with nothing stored. Small and capped, deterministic (no dice drawn: every
   moment fires on what the fight shows), the fight's own kinds (a ward, a stun, a buff, deathless, vuln).
   The hooks are called from sim/run.js (fmTick, fmSave, fmDealt, fmCrit, fmDowned, fmRead) and sim/puzzles.js (fmWord);
   the view is view/founderfx.js (the casts and icons) and view/mira.js (Wren's hawk). The words for the talk are private. */
import { mechRows } from './bossmech.js';

export const FM_ON = {on: true};      /* off only for a tool's before and after (FMOFF=1 in tools/gradetest.mjs) */
/* each founder's moment: its key (icons, effects, tips), name, the line for each tier (I from the start, II at 40, III at 80) */
export const MOMENTS = {
  Wren: {key: 'hawk', name: 'The Hawk\'s Eye', tiers: [
    'Mira, her hawk, scouts ahead: the next room\'s foes show on the floor map before the party goes in. In a fight Mira stoops on the party\'s chosen target, which takes 4% more harm from everyone for 6 seconds. The Saving Shot, once a fight: when a blow would down a friend within 10 paces and in her sight, her arrow pins the attacker for 1 second (0.4 for a master or great beast) and the blow never lands.',
    'The Saving Shot twice a fight.',
    'Last Light: while Wren is the last of the Company standing, every arrow she looses is a critical, until a friend gets up.']},
  Odrin: {key: 'lore', name: 'Old Lore', tiers: [
    'Reading the Master: at a master\'s lair door, one of its ways shows on the door\'s card before you choose. The Word that Opens: once a floor, a rune door, a warded seal or a riddle opens to his word with no roll.',
    'The party deals 5% more harm to any family whose Bestiary chapter is complete.',
    'Once a fight, when a master within 14 paces begins its great rite, he breaks it off before it lands.']},
  Brynja: {key: 'unbroken', name: 'Unbroken', tiers: [
    'Once a floor, a blow that would down her leaves her on 5% of her health instead, and she cannot be downed for 1.5 seconds; a shockwave stuns foes within 2.5 paces for 0.8 seconds (0.2 for a master or great beast) and throws them back a pace. War-Song: while she rages, friends within 4 paces deal 3% more harm.',
    'Unbroken once a fight instead of once a floor.',
    'If she is downed all the same, every friend within 8 paces who sees it deals 6% more harm for 6 seconds.']},
  Brann: {key: 'call', name: 'The Guild Master\'s Call', tiers: [
    'Once a fight, when two of the party fall below a third of their health (or one, if a friend is shaken, down or the line is falling back), he raises his sword and calls: every friend within 7 paces is steadied if shaken and gets a ward, a shield that soaks harm worth 4% of their health, for 4 seconds. His Rallying Voice works alongside it as before.',
    'The Call also reaches allied parties fighting beside the Company, and the ward soaks 6% of their health.',
    'None Fall Today: for 3 seconds after the Call, no friend within 6 paces can be downed. A golden banner of light rises behind him.']}};
export const FOUNDER_NAMES = Object.keys(MOMENTS);
export const FM_LV = [40, 80];
/* the numbers, all small (the user: every effect small and capped) */
export const FM = {
  hawk: {reach: 10, mark: .04, markSecs: 6, again: 6, pin: 1, pinGreat: .4, saves: [1, 2, 2]},
  lore: {fam: .05, kinds: ['runes', 'seal', 'riddle']},
  unbroken: {sliver: .05, hold: 1.5, wave: 2.5, push: 1.1, stun: .8, stunGreat: .2, song: .03, songR: 4, fury: .06, furySecs: 6, furyR: 8},
  call: {ward: [.04, .06, .06], reach: 7, hurt: .35, none: 3, noneR: 6},
  away: [.01, .015, .02]};

/* a founder of ours: by name, never an ally, a rival's or another guild's hero, a raider of another guild, a townsperson */
export const isFounder = h => !!(h && MOMENTS[h.name] && !h.ally && !h.rival && !h.guild && !h.raider && !h.npc && h.team !== 1);
export const tierOf = h => (h.lv || 1) >= FM_LV[1] ? 3 : (h.lv || 1) >= FM_LV[0] ? 2 : 1;
/* the moment a hero has: {who, key, name, tier, lines} or null */
export function momentOf(h){ if (!FM_ON.on || !isFounder(h)) return null; const M = MOMENTS[h.name], t = tierOf(h); return {who: h.name, key: M.key, name: M.name, tier: t, lines: M.tiers.slice(0, t)}; }
/* the summary model (sim/away.js strength): lightly */
export const fmAwayK = h => { const m = momentOf(h); return m ? FM.away[m.tier - 1] : 0; };

const up = h => h && h.alive && !h.downed && !h.safe && !h.asleep;
const founder = (run, name) => run.heroes.find(h => h.name === name && isFounder(h) && up(h));
const D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const great = f => !!(f.kit || f.boss || f.great || f.beast);
const S = run => run.fm || (run.fm = {log: [], saves: {}, unb: {}});
/* one moment fired: the event the view draws, the chronicle, the run's record (run.result.fm) */
function fire(run, A, m, h, o, text){ const F = S(run); run.events.push(Object.assign({type: 'founder', m, id: h.id, x: h.x, y: h.y}, o || {})); if (text) A.log(text, 'gold');
  if (F.log.length < 200) F.log.push({m, who: h.name, t: Math.round(run.t)}); A.say && A.say(h, m); }

/* every tick of a fight (sim/run.js, after the fight plan): Mira's stoop, Odrin's unravelling, Brann's Call */
export function fmTick(run, heroes, near, A){
  if (!FM_ON.on || !near.length) return; const F = S(run), no = run.fightNo || 0, t = run.t;
  const W = founder(run, 'Wren');
  if (W && F.dive !== no && run.tac && run.tac.plan){ const f = run.foes.find(q => q.id === run.tac.plan.focus && q.alive) || null;
    if (f){ F.dive = no; const v = f.vuln && f.vuln.until > t ? f.vuln.v : 0; f.vuln = Object.assign({}, f.vuln, {v: Math.max(v, FM.hawk.mark), until: Math.max((f.vuln && f.vuln.until) || 0, t + FM.hawk.markSecs)});
      /* a fight that broke off for a moment and closed again (a foe at the edge of reach or sight): the same stoop on the same foe (by name: two whelps read as one line) a breath after the last
         is not cried out again, so the chronicle is not filled with it and the line before (a level gained) stays put; the mark is renewed as ever (iq-m5-400) */
      const DV = F.dives || (F.dives = {}), who = A.the(f), again = DV[who] != null && t - DV[who] < FM.hawk.again; DV[who] = t;
      if (again){ if (F.log.length < 200) F.log.push({m: 'dive', who: W.name, t: Math.round(t)}); }
      else fire(run, A, 'dive', W, {fid: f.id, tx: f.x, ty: f.y}, `Mira stoops on ${who} with a cry, and the party sees where to strike.`); } }
  const O = founder(run, 'Odrin');
  if (O && tierOf(O) >= 3 && F.unr !== no){ const f = run.foes.find(q => q.alive && q.cast && q.cast.rite && !q.cast.cut && D(q, O) < 14);
    if (f){ F.unr = no; f.stunT = Math.max(f.stunT || 0, t + .3);      /* the rite is broken off by sim/bossmech.js mechHold, as a stun would */
      fire(run, A, 'unravel', O, {fid: f.id, tx: f.x, ty: f.y}, `${O.name} speaks the rite backwards, and it comes apart in ${A.the(f)}'s hands.`); } }
  const B = founder(run, 'Brann');
  if (B && F.call !== no){ const st = heroes.filter(up), hurt = st.filter(h => h.hp < h.maxHp*FM.call.hurt).length, shaken = st.some(h => h.shaken), rg = run.tac && run.tac.plan && run.tac.plan.regroup;
    if (hurt >= 2 || (hurt >= 1 && (shaken || rg || (run.fmDowns || 0) > 0))){ F.call = no; const tr = tierOf(B), w = FM.call.ward[tr - 1];
      for (const h of run.heroes){ if (!up(h) || D(h, B) > FM.call.reach || (h.ally && tr < 2)) continue;
        if (h.shaken){ h.shaken = false; h.rallyT = 0; run.events.push({type: 'nerve_end', id: h.id}); }
        h.ward = Math.round((h.ward || 0) + h.maxHp*w); h.wardT = 4; run.events.push({type: 'ward', id: h.id});
        if (tr >= 3 && D(h, B) <= FM.call.noneR) h.deathless = Math.max(h.deathless || 0, t + FM.call.none); }
      if (B.anim) B.anim.work = 'raise';      /* his sword held high (cosmetic: view/rigdata.js) */
      fire(run, A, tr >= 3 ? 'none' : 'call', B, {r: FM.call.reach}, tr >= 3 ? `${B.name} raises his sword and calls the line back together. None fall today.` : `${B.name} raises his sword and calls the line back together.`); } }
}
/* a blow that would down a hero (sim/run.js saveFall): Wren's Saving Shot for a friend, Brynja's Unbroken for herself */
export function fmSave(run, tgt, dmg, src, A){
  if (!FM_ON.on) return false; const F = S(run), no = run.fightNo || 0, t = run.t;
  const W = founder(run, 'Wren');
  /* the attacker: the blow's own, else (a burn, a poison, a curse that would finish them) the foe that is on them; a trap with no foe on them is no shot */
  const at = W && W !== tgt && tgt.team === 0 ? (src && src.alive && src.team === 1 ? src : run.foes.find(f => f.alive && f.team === 1 && f.kind !== 'cage' && f.target === tgt)) : null;
  if (at){ src = at; } if (W && at && D(W, src) <= FM.hawk.reach && A.los(W, src)){
    const k = 'w' + no, n = F.saves[k] || 0, cap = FM.hawk.saves[tierOf(W) - 1];
    if (n < cap){ F.saves[k] = n + 1; tgt.hp = Math.max(1, Math.round(tgt.hp + dmg));      /* the blow never lands: back to what it was */
      src.stunT = Math.max(src.stunT || 0, t + (great(src) ? FM.hawk.pinGreat : FM.hawk.pin)); src.cast = src.kit ? src.cast : null;
      if (!great(src)){ const l = D(src, tgt) || 1, nx = src.x + (src.x - tgt.x)/l*.5, ny = src.y + (src.y - tgt.y)/l*.5; if (A.open(nx, ny)){ src.x = nx; src.y = ny; src.path = null; } }      /* jolted back by the shaft */
      fire(run, A, 'saving', W, {fid: src.id, to: tgt.id, tx: src.x, ty: src.y}, `The Saving Shot! ${W.name}'s arrow pins ${A.the(src)} before the blow falls on ${tgt.name}.`); return true; } }
  if (tgt.name === 'Brynja' && isFounder(tgt)){ const tr = tierOf(tgt), k = tr >= 2 ? 'f' + no : 'l' + run.floorIdx;
    if (!F.unb[k]){ F.unb[k] = true; tgt.hp = Math.max(1, Math.round(tgt.maxHp*FM.unbroken.sliver)); tgt.deathless = Math.max(tgt.deathless || 0, t + FM.unbroken.hold);
      for (const f of run.foes){ if (!f.alive || f.kind === 'cage' || D(f, tgt) > FM.unbroken.wave) continue; const g = great(f);
        f.stunT = Math.max(f.stunT || 0, t + (g ? FM.unbroken.stunGreat : FM.unbroken.stun));
        if (!g){ const l = D(f, tgt) || 1, nx = f.x + (f.x - tgt.x)/l*FM.unbroken.push, ny = f.y + (f.y - tgt.y)/l*FM.unbroken.push; if (A.open(nx, ny)){ f.x = nx; f.y = ny; f.path = null; } } }
      fire(run, A, 'unbroken', tgt, {r: FM.unbroken.wave}, `${tgt.name} will not fall! She rises with a roar, and the shockwave throws them back.`); return true; } }
  return false; }
/* what a hero's blow gains (added to the damage sum in sim/run.js hurt): War-Song, and Odrin's lore of a finished chapter */
export function fmDealt(run, hero, tgt){ if (!FM_ON.on || !hero || hero.team !== 0) return 0; let k = 0;
  const B = run.heroes.find(h => h.name === 'Brynja' && isFounder(h));
  if (B && B !== hero && B.rage > 0 && up(B) && D(B, hero) <= FM.unbroken.songR) k += FM.unbroken.song;
  if (tgt && tgt.k && tgt.k.fam){ const fb = run.famB && run.famB[tgt.k.fam]; if (fb && fb.loot >= .1){ const O = run.heroes.find(h => h.name === 'Odrin' && isFounder(h)); if (O && tierOf(O) >= 2 && up(O)) k += FM.lore.fam; } }
  return k; }
/* Last Light: Wren the last one standing, every arrow a critical */
export function fmCrit(run, hero, kind){ if (!FM_ON.on || kind !== 'shot' || hero.name !== 'Wren' || !isFounder(hero) || tierOf(hero) < 3) return false;
  const st = run.heroes.filter(h => up(h) && !h.ally); if (st.length !== 1 || st[0] !== hero) return false;
  if (!hero.lastLight){ hero.lastLight = true; run.events.push({type: 'founder', m: 'lastlight', id: hero.id, x: hero.x, y: hero.y}); } return true; }
/* a hero down (sim/run.js hurt): Brynja downed all the same, at 80 her friends surge */
export function fmDowned(run, tgt, A){ if (!FM_ON.on) return; run.fmDowns = (run.fmDowns || 0) + 1; for (const h of run.heroes) h.lastLight = false;
  if (tgt.name !== 'Brynja' || !isFounder(tgt) || tierOf(tgt) < 3) return; const t = run.t; let n = 0;
  for (const h of run.heroes){ if (!up(h) || h === tgt || D(h, tgt) > FM.unbroken.furyR || !A.los(h, tgt)) continue; n++;
    h.buffs = (h.buffs || []).filter(b => !(b.fury && b.until > t)); h.buffs.push({k: 'dmg', v: FM.unbroken.fury, until: t + FM.unbroken.furySecs, fury: true}); }
  if (n) fire(run, A, 'fury', tgt, {r: FM.unbroken.furyR}, `${tgt.name} goes down, and the sight of it puts fire in every one of them.`); }
/* the Word that Opens (sim/puzzles.js, before the dice): Odrin, once a floor, a rune door, a ward or a riddle */
export function fmWord(run, p){ if (!FM_ON.on || !FM.lore.kinds.includes(p.kind)) return null; const F = S(run); if (F.word === run.floorIdx) return null;
  const O = founder(run, 'Odrin'); if (!O) return null; F.word = run.floorIdx; return O; }
/* Reading the Master (sim/run.js startDoor): one of the master's ways, unseen, read and shown on the lair door's card */
export function fmRead(run){ if (!FM_ON.on) return null; const O = founder(run, 'Odrin'); if (!O) return null;
  const f = run.foes.find(q => q.alive && q.mech && q.mech.keys && q.mech.keys.length); if (!f) return null; const M = f.mech, key = M.keys.find(k => !M.seen.includes(k)); if (!key) return null;
  M.seen.push(key); run.events.push({type: 'mechseen', id: f.id, key}); const sk = M.keys.filter(k => M.seen.includes(k)), row = mechRows(f, [])[sk.indexOf(key)];
  run.events.push({type: 'founder', m: 'read', id: O.id, x: O.x, y: O.y, fid: f.id, tx: f.x, ty: f.y}); S(run).log.push({m: 'read', who: O.name, t: Math.round(run.t)});
  return row ? {who: O.name, name: row[0], line: row[1]} : null; }

/* the talk (private: never named in docs, reports or commits). Each founder's own lines by moment, in their own voice, and
   a friend's answer by voice. Said by sim/run.js fmSay through the cosmetic stream. */
export const FM_SAY = {
  dive: ['Mira! Take it!', 'There. She has seen it.', 'Go on, girl.', 'Watch where she dives. Hit there.'],
  saving: ['Not today.', 'Mine.', 'Down you go.', 'Keep your head, I have you.', 'Missed me? You were not aiming at me.'],
  lastlight: ['Just me, then. Fine.', 'Get up. I will hold them.', 'One more. And one more.'],
  read: ['I know this one. Listen.', 'I have read of it. Mark me.', 'Its ways are old. Older than it knows.'],
  word: ['Open.', 'An old word. Still works.', 'Patience is for those who do not know the word.'],
  unravel: ['No. Not that.', 'You will not finish that.', 'Undone. As it should be.'],
  unbroken: ['NOT YET!', 'Is that all?', 'I said I would see the end of this!', 'Come on, then!'],
  fury: ['Brynja!', 'For her!'],
  call: ['To me! Hold together!', 'On your feet. We hold here.', 'With me! Steady!'],
  none: ['None fall today!', 'Not one of you. Not today.', 'Stand! I have you all!']};
export const FM_ANSWER = {
  saving: {gruff: ['Owe you one.', 'Good shot.'], dry: ['Took your time.', 'I had it. Mostly.'], grand: ['Well loosed!', 'A fine shot, truly.'], warm: ['Thank you, love!', 'Oh, thank you.'],
    eager: ['Ha! Saved!', 'What a shot!'], nervous: ['That was close. Too close.', 'Thank you. Thank you.'], blunt: ['Thanks.', 'Good.'], poetic: ['An arrow like a prayer answered.'],
    devout: ['The gods guide your hand.', 'Bless you.'], sly: ['Remind me to buy you a drink.'], cheerful: ['Lovely shot!', 'My hero!'], stoic: ['Thanks.'], fierce: ['I had him!', 'Fine. Thanks.']},
  call: {gruff: ['With you.', 'Holding.'], dry: ['If you insist.', 'Fine. Holding.'], grand: ['To the Guild Master!', 'We stand with you!'], warm: ['We\'re with you!'], eager: ['Yes! Together!'],
    nervous: ['Right. Right. Holding.'], blunt: ['Holding.'], poetic: ['Shoulder to shoulder, then.'], devout: ['With the gods and with you.'], sly: ['Alright, alright.'], cheerful: ['Here we go!'], stoic: ['Holding.'], fierce: ['Aye! Together!']}};
/* tips (view/tips.js adds them): one a moment, the HOW from the code */
export const FM_TIPS = Object.fromEntries(Object.entries(MOMENTS).map(([who, M]) => ['moment:' + M.key, {title: M.name,
  what: `${who}'s own signature, a founder's alone. ${M.tiers[0]}`,
  forWhat: `It grows at level 40 (${M.tiers[1].replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}) and at 80 (${M.tiers[2].replace(/\.$/, '').replace(/^./, c => c.toLowerCase())}).`,
  how: `${who} carries it from the start; nobody else ever can. It takes no skill slot and fires on its own in a fight. A chronicle line and an icon show when it does.`, page: 'founders'}]));
/* Mira scouting ahead (the floor map, view/hud.js minimap): the rooms one step past those the party has seen, never a
   secret room not yet found nor the lair; null with no Wren standing, outside a dungeon */
export function fmSpied(run){ const d = run.d; if (!FM_ON.on || !d || !d.edges || !run.roomSeen || run.raid || run.scene || !founder(run, 'Wren')) return null;
  const hid = new Set((d.secrets || []).filter(s => !s.found).map(s => s.room)), out = new Set(), seen = run.roomSeen;
  for (const e of d.edges){ for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) if (seen[a] && !seen[b] && !hid.has(b) && d.rooms[b] && d.rooms[b].type !== 'boss') out.add(b); }
  return out; }
/* the foes matched to the moments (as the skill slots do, sim/run.js SLOT_FOE): a master's and a lieutenant's health and
   blows a touch up by how far the founders in the party have grown (x: their tiers over the four at the top, 0 to 1), so
   at-level wins stay in their band (measured with MON=1 tools/gradetest.mjs, FMOFF=1 for without) */
export const FM_FOE = {hp: .16, dmg: .08};
export function fmFoeX(run, own){ if (!FM_ON.on) return 0; if (run._fmX != null) return run._fmX; if (own) return (run._fmX = tierOf({lv: run.level})/3);      /* (by the dungeon's level, not by who comes: 453) */ let s = 0; for (const h of run.heroes || []){ const m = momentOf(h); if (m) s += m.tier; } return (run._fmX = Math.min(1, s/12)); }
