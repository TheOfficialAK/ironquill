// The Guild Tourney's entry band, your own queue and the live bout (iq-m5-404; the user, 12 Dec: "for the arena, i want to
// also be able to queue my heroes of choice, not online if they are idling in the hall"):
//   data  the band and the reserves are set; THE GUILD TOURNEY shows the band, every hero to queue (not only those free),
//         the queue's cards with where each stands, and the bout live on the tourney ground with WATCH; the tips say how
//   sim   a tourney played through, hour by hour, four ways: picks away when the four ride follow when freed and take
//         their places back; a pick never freed is held out and the stand-in fights; a pick outside the lists cannot
//         ride; every four in the field within the band; never more than four fight; nobody left on the road; the bout
//         live in the lists while it is fought; too few guilds in the band, the nearest in level called to fill the field
//         (the coordinator's go-ahead to the suggestion, 12 Dec); a hero's own page shows their place in the queue
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the Guild Tourney: the band, your queue, the live bout (iq-m5-404)', AT = 'src/sim/tourney.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const T = await imp(AT), TIP = await imp('src/view/tips.js');
  if (!(T.TOURNEY.band >= 2 && T.TOURNEY.band <= 8)) err(`The lists' band is ${T.TOURNEY.band} levels (2 to 8 keeps bouts close).`);
  if (!(T.TOURNEY.reserves >= 1)) err('The tourney has no reserves to stand in.');
  if (!T.inBand(40, 40 + T.TOURNEY.band) || T.inBand(40, 41 + T.TOURNEY.band) || !T.inBand(40, null)) err('inBand does not keep riders within the band (or bars them when no band is set).');
  const SH = fs.readFileSync(new URL('../../src/view/tourneysheet.js', import.meta.url), 'utf8'), ART = fs.readFileSync(new URL('../../src/view/tourneyart.js', import.meta.url), 'utf8');
  if (!/V\.lv/.test(SH) || !/V\.band/.test(SH)) err('THE GUILD TOURNEY does not show the lists\' band.', 'src/view/tourneysheet.js');
  if (!/Object\.keys\(G\.heroes/.test(SH)) err('THE GUILD TOURNEY lists only the heroes free at the hall to choose from.', 'src/view/tourneysheet.js');
  if (!/V\.queue/.test(SH) || !/tags/.test(SH)) err('THE GUILD TOURNEY does not draw the queue with where each hero stands.', 'src/view/tourneysheet.js');
  if (!/groundPic\([^)]*\bL\b/.test(SH) || !/onWatchBout/.test(SH)) err('THE GUILD TOURNEY does not show our bout live on the tourney ground, or offers no WATCH.', 'src/view/tourneysheet.js');      /* (15 Dec: the ground itself, drawn by the world view, main.js groundPic) */
  { const MN = fs.readFileSync(new URL('../../src/main.js', import.meta.url), 'utf8'), TG = fs.readFileSync(new URL('../../src/view/tourneyground.js', import.meta.url), 'utf8');
    if (!/function groundPic\(w, h, live/.test(MN) || !/liveClipOf\(guild, live\.id\)/.test(MN)) err('The tourney ground\'s picture does not play our bout live as it is fought.', 'src/main.js');
    if (!/export function joustAt/.test(TG) || !/STATE_TAG/.test(ART)) err('The ground has no joust ridden down the tilt, or the cards no words for where a hero stands.', 'src/view/tourneyground.js'); }
  if (!/field\.length < n/.test(fs.readFileSync(new URL('../../src/sim/tourney.js', import.meta.url), 'utf8'))) err('The heralds never call the nearest guilds in level when too few have four in the band.');
  const HUD = fs.readFileSync(new URL('../../src/view/hud.js', import.meta.url), 'utf8'); if (!/queuePlace\(G, n\)/.test(HUD)) err('A hero\'s own page does not show their place in the tourney queue.', 'src/view/hud.js');
  { const g = {heroes: {A: {lv: 30}, B: {lv: 30}, C: {lv: 30}}, realm: {tourney: {mode: 'you', pick: ['A'], reserve: ['B'], log: [], banners: []}, loans: [], rivals: {list: []}}, clock: 0};
    try { const a = T.queuePlace(g, 'A'), b = T.queuePlace(g, 'B'), c = T.queuePlace(g, 'C');
      if (!a || !/pick 1/.test(a.line) || !b || !/reserve 1/.test(b.line) || c) err(`A hero's queue place reads wrong: ${JSON.stringify([a, b, c])}.`); } catch (e) { err(`queuePlace failed on a small guild: ${e.message}`); } }
  const t = TIP.tipOf ? TIP.tipOf('tourneyFour') : null; if (!t || !/reserve/i.test(t.how) || !/away/i.test(t.how) || !/five levels/i.test(t.how)) err('The four\'s tip does not say how to queue, the reserves, or the band.', 'src/sim/tourney.js');
  return out; }

async function guild(){ const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js'), {starterKit} = await imp('src/sim/items.js'), {rng} = await imp('src/sim/rng.js');
  const g = newGuild(); g.realm.rank = 'B'; g.realm.seed = 344; freshRivals(g.realm); g.gold = 500000; for (const q of g.realm.rivals.list) q.trip = null;
  const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'], r = rng(404);
  for (let i = 0; i < 10; i++) g.heroes[`Tester ${i} Ash${i}`] = {cls: CLS[i % 6], lv: 39 + i % 3, xp: 0, perks: [], acumen: .6, traits: [], gear: starterKit(r, CLS[i % 6], 40), mood: 0, duty: 'party'};
  return g; }
const N = i => `Tester ${i} Ash${i}`;

export async function sim(o){ o = o || {}; const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const T = await imp(AT), {DAY, HOUR} = await imp('src/sim/realm.js'), {loansHour} = await imp('src/sim/loans.js');
  const play = async (g, hook) => { g.clock = (T.TOURNEY.herald - 1)*DAY; let live = 0;
    for (let hr = 0; hr < 14*24; hr++){ g.clock += HOUR; if (hook) hook(g, hr); if (hr % 24 === 0) T.tourneyDay(g); loansHour(g); T.tourneyHour(g);
      for (const f of T.tourneyFaults(g)) err(f);
      const C = g.realm.tourney.cur; if (C && C.show) for (const s of C.show){ const c0 = g.clock; g.clock = s.start + Math.min(5, s.time/2); const V = T.tourneyView(g); if (V.live && V.live.id === s.id && V.live.foe === s.foe) live++; g.clock = c0; } }
    const C = g.realm.tourney.cur; if (!C || !C.done) err('A tourney was never fought.');
    if ((g.realm.loans || []).some(q => q.kind === 'tourney')) err('A hero of the tourney never came home.');
    if (C && C.lv != null){ const eligible = g.realm.rivals.list.filter(q => q.alive && !q.cult && (q.heroes || []).length >= T.TOURNEY.four).length, want = Math.min(T.TOURNEY.field - (C.ours ? 1 : 0), eligible);
      if (C.field.length < want) err(`The field had ${C.field.length} guilds where ${want} could have ridden: the nearest in level were not called to fill it.`);
      const firstNear = C.field.findIndex(f => f.near); if (firstNear >= 0 && C.field.slice(firstNear).some(f => !f.near)) err('A guild called to fill the field came before a guild within the band.');
      for (const f of C.field.filter(z => z.near)) if (f.four.some(h => h.lv == null) || f.four.length !== T.TOURNEY.four) err(`${f.name}, called to fill the field, does not send a full four.`); }
    if (C && C.lv != null) for (const f of C.field.filter(z => !z.near)) for (const h of f.four) if (!T.inBand(h.lv, C.lv)) { err(`${f.name} sent a level ${h.lv} rider to lists of level ${C.lv} (band ${T.TOURNEY.band}).`); break; }
    if (C && C.ours && (C.ours.fought || []).some(n => !T.inBand(g.heroes[n].lv, C.lv))) err('One of our four fought outside the lists\' band.');
    if (C && C.ours && C.rounds.some(x => x.us) && !live) err('Our bout was never shown live on THE GUILD TOURNEY while it was fought.');
    return C; };
  const pick = (g, list) => { for (const i of list){ const why = T.togglePick(g, N(i)); if (why) err(`Queuing ${N(i)} was refused: ${why}`); } };
  // 1. two picks away when the four ride, freed two days before the bouts: they follow, and fight in place of the stand-ins
  { const g = await guild(); pick(g, [0, 1, 2, 3, 4, 5]); g.heroes[N(0)].duty = 'guard'; g.heroes[N(1)].duty = 'guard';
    if (g.realm.tourney.reserve.join() !== [N(4), N(5)].join()) err('The fifth and sixth heroes queued did not become the reserves.');
    const C = await play(g, (g, hr) => { if (hr === 24*6){ g.heroes[N(0)].duty = 'party'; g.heroes[N(1)].duty = 'party'; } });
    if (C && C.ours){ const f = C.ours.fought || []; if (!f.includes(N(0)) || !f.includes(N(1))) err(`Two picks freed in time did not fight (fought: ${f.join(', ')}).`);
      if (f.length !== 4) err(`${f.length} fought for the guild, not four.`); if (C.ours.names.includes(N(0))) err('A pick away when the four rode set out with them.'); } }
  // 2. a pick never freed: held out, a reserve stands in and fights
  { const g = await guild(); pick(g, [0, 1, 2, 3, 4]); g.heroes[N(0)].duty = 'guard';
    const C = await play(g); if (C && C.ours){ const f = C.ours.fought || []; if (f.includes(N(0))) err('A pick who never came free fought in the tourney.'); if (!f.includes(N(4))) err('The reserve did not stand in for a pick who never came free.'); }
    if (!g.realm.feed.some(l => /cannot reach Highmoor before the bouts/.test(l.text))) err('Nobody was told that the queued pick could not make it in time.'); }
  // 3. a pick far above the lists: cannot ride, told when the tourney is cried
  { const g = await guild(); g.heroes[N(9)].lv = 70; pick(g, [9, 1, 2, 3]);
    const C = await play(g); if (C && C.ours && (C.ours.fought || []).includes(N(9))) err('A pick outside the lists\' band rode.');
    if (!g.realm.feed.some(l => /outside the lists' levels/.test(l.text))) err('Nobody was told that a pick was outside the lists\' levels.'); }
  // 4. the Steward's four: as before, with the band
  { const g = await guild(); const C = await play(g); if (C && !C.ours) err('The Steward sent nobody though ten heroes were free in the band.'); }
  return out; }
