// Stolen pieces won back (build 413; the owner, 20 Dec, "Both as you suggest": theft stays a real risk, with a way to win
// a stolen legendary back; sim/theft.js):
//   data  a legendary or ancestral taken on the road always gets its lead (word within the days THEFT.lead says, to a
//         fence or to the guild that holds it), bandits' and a guild's alike, and never a lesser piece; the fence: the
//         price fair (the market's less a quarter), bought back only with the Company in his town and the gold there, the
//         Steward buying it himself above his reserve, the meeting noted for the town to play; another guild: the hero
//         who holds it wears it (their kit's worth up, the ambush's foe stronger by it, always in the party ambushed), an
//         ambush laid and fought on the road takes it back, and a raid won on their hall does too; a guild that falls
//         sells it to a fence, a sworn friend hands it back; never two copies of the piece, never none; the quest book's
//         entry (its title, the Steward's line, no counts, no idle quest); a real road fight lost (robbed by the guild the
//         Company ambushed) makes the record; the save round trip keeps the record and the hero's note
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/theft.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'stolen pieces', t, w || AT)), note = [];
  const { player } = await imp('tools/police/sim.mjs');
  const TH = await imp('src/sim/theft.js'), I = await imp('src/sim/items.js'), Rg = await imp('src/sim/rng.js'), Re = await imp('src/sim/realm.js'), QL = await imp('src/sim/questlog.js');
  const RV = await imp('src/sim/rivals.js'), EV = await imp('src/sim/events.js'), SV = await imp('src/sim/save.js'), ST = await imp('src/sim/steward.js'), HP = await imp('src/sim/happen.js'), PK = await imp('src/sim/pack.js');
  const piece = (g, lv, rar, seed, slot) => { const it = I.makeItem(Rg.rng(seed), lv, 0, rar, slot ? {slot} : undefined); it.uid = 'i' + (g.nextItem++); return it; };
  const days = (adv, n) => { for (let i = 0; i < n*24; i++) adv(Re.HOUR); };
  const one = (g, R, w) => { const n = TH.copiesOf(g, R); if (n !== 1) err(`${R.name}: ${n} copies of it in the guild ${w} (one, always).`); };
  const atTown = (g, place) => { g.realm.trip = {phase: 'home', place, kind: 'move', dest: place, party: (g.company.members || []).filter(n => g.heroes[n]), start: g.clock}; };
  const hostile = g => g.realm.rivals.list.find(q => q.alive && !q.cult && (q.heroes || []).length >= 4);

  // 1. every legendary or ancestral taken gets its lead; nothing lesser gets a record
  for (const seed of [4100, 6100, 7300]){ const {g, advance} = await player(seed); days(advance, 2);
    const q = hostile(g), lv = 12, A = piece(g, lv, 'leg', seed + 1), B = piece(g, lv, 'anc', seed + 2), C = piece(g, lv, 'epi', seed + 3), D = piece(g, lv, 'leg', seed + 4);
    const got = TH.piecesStolen(g, [A, B, C], {rival: null, where: 'Greywater', pt: null}).concat(q ? TH.piecesStolen(g, [D], {rival: q.id, where: 'the Kingsroad', pt: null}) : []);
    if (got.some(R => R.name === C.name)) err('An epic piece taken on the road got a record: only legendary and ancestral pieces are won back.');
    if (got.length !== (q ? 3 : 2)) err(`Seed ${seed}: ${got.length} records for the legendary and ancestral pieces taken.`);
    if (q){ const R = got.find(x => x.name === D.name), h = R && TH.holderOf(g, R); if (!R || R.state !== 'rival' || !h) err(`Seed ${seed}: a piece taken by ${q.name} is not held by one of their heroes.`); }
    if (!got.every(R => g.realm.feed.some(f => f.text.includes(R.name.replace(/^The /, ''))))) err(`Seed ${seed}: the realm feed did not tell of a piece taken.`);
    const said = new Set(); for (let d = 0; d <= TH.THEFT.lead[1]; d++){ days(advance, 1); for (const f of g.realm.feed) said.add(f.text); }
    for (const R of got){ if (R.state === 'lost') err(`Seed ${seed}: no word of ${R.name} ${TH.THEFT.lead[1] + 1} days after it was taken.`);
      if (!(R.beats || []).some(b => /^Word reaches the guild/.test(b.text) || /sends? .* back|bought back|buys back|takes .* back/.test(b.text))) err(`Seed ${seed}: the lead for ${R.name} is not in its story.`);
      if (![...said].some(t => /^Word reaches the guild|back to the hall|takes .* back|buys back/.test(t) && t.includes(R.name.replace(/^The /, '')))) err(`Seed ${seed}: the realm feed never told where ${R.name} turned up.`);
      one(g, R, `(seed ${seed}, after its lead)`); }
    note.push(`seed ${seed}: ${got.map(R => R.state).join(', ')}`);
    // the quest book: each in it, the Steward's line on each live one, no counts, no idle quest
    const log = QL.questLog(g);
    for (const R of got){ const e = log.find(x => x.key === 'theft:' + R.id); if (!e){ err(`Seed ${seed}: ${R.name} is not in the quest book.`); continue; }
      if (!/^The Stolen /.test(e.title)) err(`The quest's title reads "${e.title}", not "The Stolen ...".`);
      if (QL.isLive(e) && !e.osric) err(`"${e.title}" has no line from the Steward.`); }
    for (const f of QL.questFaults(g)) if (/^theft:/.test(f.key || '')) err(`The quest book: ${f.text}.`, 'src/sim/questlog.js'); }

  // 2. the fence: fair price, only in his town with the gold, the Steward above the reserve, the meeting played
  { const {g, advance} = await player(4100); days(advance, 2);
    const it = piece(g, 14, 'leg', 91), R = TH.piecesStolen(g, [it], {rival: null, where: 'Greywater', pt: [600, 2500]})[0]; R.plan = null;
    R.lead = Re.dayNo(g); g.theft.day = -1; g.realm.trip = null; TH.theftHour(g);
    if (R.state !== 'fence') err(`A piece the bandits took went to "${R.state}", not a fence, with no buyer planned.`);
    else { const p = TH.fencePrice(g, R), market = I.sellPrice(it)*4;
      if (!(p <= market*.76 && p >= market*.74) && !(p > market*.76 && g.realm.cult && g.realm.cult.threat >= 60)) err(`The fence asks ${p} gold for a piece the market prices at ${market}: a quarter less is fair.`);
      g.realm.trip = null; g.gold = p*10; if (!TH.buyWhyNot(g, R.id)) err('The fence sold it back with the Company at the hall, not in his town.');
      atTown(g, R.fence); g.gold = p - 1; if (!TH.buyWhyNot(g, R.id)) err('The fence sold it back for less gold than he asks.');
      const e0 = QL.questLog(g).find(x => x.key === 'theft:' + R.id); if (!e0 || !e0.target || !e0.target.wait) err('Short of the fence\'s price, the quest does not say it waits on gold.');
      // the Steward buys it himself, above his reserve, once the Company is in the town
      g.gold = p + ST.reserve(g) + 50; const g0 = g.gold; TH.theftHour(g);
      if (R.state !== 'back') err('With the Company in the fence\'s town and gold above the reserve, the Steward did not buy it back.');
      else { if (g0 - g.gold !== p) err(`Buying it back cost ${g0 - g.gold} gold, not the fence's ${p}.`); one(g, R, 'once bought back');
        const pk = ((g.company.pack || {}).items || []).concat(...Object.values(g.heroes).map(h => Object.values(h.gear || {}))); if (!pk.some(x => x && x.wonBack === R.id)) err('Bought back in town, the piece is neither worn nor in the Company\'s pack.');
        if (!((g.life || {}).happen || []).some(q => q.ev === 'fence' && q.place === R.fence)) err('The meeting with the fence is not noted for the town to play.', 'src/sim/happen.js');
        if (!HP.PIECES['street:fence']) err('The fence has no set piece for the town to play.', 'src/sim/happen.js'); }
      // below the reserve he waits for your word; BUY IT BACK then buys it
      const it2 = piece(g, 14, 'leg', 92), R2 = TH.piecesStolen(g, [it2], {rival: null, where: 'Greywater', pt: [600, 2500]})[0]; R2.plan = null; R2.lead = Re.dayNo(g); g.theft.day = -1; g.realm.trip = null; TH.theftHour(g);
      if (R2.state !== 'fence') err('Word of a second stolen piece did not come.'); else { atTown(g, R2.fence); const p2 = TH.fencePrice(g, R2); g.gold = p2 + 1; TH.theftHour(g);
        if (R2.state !== 'fence') err('The Steward paid the fence and took the coffers below his reserve, unasked.');
        const say = TH.buyBack(g, R2.id, 'you'); if (R2.state !== 'back') err(`BUY IT BACK with the gold there did not buy it: ${say}`); else one(g, R2, 'once bought by your hand'); } } }

  // 3. another guild: worn (their strength up), in the party ambushed, won back by the ambush; and by a raid on their hall
  { const {g, advance} = await player(6100); days(advance, 2); const q = hostile(g);
    if (!q) err('No guild with heroes enough to hold a piece, at seed 6100.');
    else { const lv = Math.round(RV.avgLv(q)) + 3, it = piece(g, lv, 'leg', 93, 'amulet'), R = TH.piecesStolen(g, [it], {rival: q.id, where: 'the Kingsroad', pt: null})[0], h = TH.holderOf(g, R);
      if (!h) err('Robbed by another guild, none of its heroes holds the piece.');
      else { const s = h.stolen; delete h.stolen; const base = RV.rivalGear(h); h.stolen = s;
        if (s.worn && !(RV.rivalGear(h) > base)) err('A rival hero wears the stolen piece, but their kit is worth no more with it.', 'src/sim/rivals.js rivalGear');
        if (s.worn && !(RV.stolenK(h) > 1)) err('The ambush\'s foe who wears the stolen piece is no stronger for it.', 'src/sim/rivals.js stolenK');
        for (let k = 0; k < 3; k++){ if (RV.ambushParty(g, q, 10).heroes.includes(h)) continue; err('The hero who holds the stolen piece does not ride in the party ambushed.', 'src/sim/rivals.js ambushParty'); break; }
        const why = RV.layAmbush(g, q); if (why) err(`An ambush could not be laid for the guild that holds it: ${why}`);
        const party = (g.company.members || []).filter(n => g.heroes[n]);
        // the Company strong enough to win, by its gear and levels (no dice): the fight on the combat engine decides
        for (const n of party){ const H = g.heroes[n]; H.lv = Math.max(H.lv || 1, lv + 12); H.gear = I.starterKit(Rg.rng(n.length*31), H.cls, H.lv); }
        const evs = EV.roadEvents(g, {id: 'highmoor', name: 'Highmoor'}, 'out', party, null), w = evs.find(x => x.id === 'waylay');
        if (!w) err('The ambush laid for the guild that holds it was not sprung on the next journey.');
        else { const foe = ((w.scene && w.scene.o.foes) || []).find(f => f.name === h.name); if (!foe) err('The hero who holds the stolen piece is not among the foes in the ambush\'s fight.', 'src/sim/events.js stageScenes');
          if (w.won === false) err(`A Company ${12} levels above them lost the ambush: the piece stays with ${q.name} (no win to check).`);
          else { EV.fireRoad(g, {start: g.clock, kind: 'move', dest: 'highmoor', party, phase: 'out'}, w);
            if (R.state !== 'back') err('The ambush was won, but the stolen piece did not come back.'); else one(g, R, 'once won back in the ambush');
            if (TH.holderOf(g, R) || (q.heroes || []).some(x => x.stolen && x.stolen.uid === R.uid)) err('Won back, the piece is still noted on their hero.'); } } }
      // a raid won on their hall
      const it2 = piece(g, lv, 'leg', 94), R2 = TH.piecesStolen(g, [it2], {rival: q.id, where: 'the Kingsroad', pt: null})[0]; q.trip = null; q.out = [];      /* (everyone home: whoever wears it on the road keeps it) */
      if (R2.state === 'rival'){ const back = TH.raidWonBack(g, q); if (R2.state !== 'back' || !back.length) err('A raid won on the hall of the guild that holds it did not take the piece back.', 'src/sim/warband.js settleWar'); else one(g, R2, 'once taken back in a raid'); }
      // a guild that falls sells it on; a sworn friend hands it back
      const it3 = piece(g, lv, 'leg', 95), R3 = TH.piecesStolen(g, [it3], {rival: q.id, where: 'the Kingsroad', pt: null})[0];
      if (R3.state === 'rival'){ q.alive = false; g.theft.day = -1; TH.theftHour(g); if (R3.state !== 'fence') err(`The guild that held it fell, and the piece went to "${R3.state}", not a fence.`); one(g, R3, 'once its guild fell'); q.alive = true; }
      const q2 = g.realm.rivals.list.find(x => x !== q && x.alive && !x.cult && (x.heroes || []).length >= 4);
      if (q2){ const it4 = piece(g, lv, 'leg', 96), R4 = TH.piecesStolen(g, [it4], {rival: q2.id, where: 'the Kingsroad', pt: null})[0];
        if (R4.state === 'rival'){ const T = g.realm.together || (g.realm.together = {}); (T.pacts || (T.pacts = [])).push({id: q2.id, since: Re.dayNo(g), warm: 50}); g.theft.day = -1; TH.theftHour(g);
          if (R4.state !== 'back') err('A guild sworn to the «G» by a pact kept a piece stolen from it.'); else one(g, R4, 'once handed back'); T.pacts = T.pacts.filter(p => p.id !== q2.id); } } } }

  // 4. a real road fight lost to the guild the Company ambushed: the pack robbed, a legendary in it gets its record
  { const {g, advance} = await player(7300); days(advance, 2); const q = hostile(g);
    if (q){ const party = (g.company.members || []).filter(n => g.heroes[n]);
      atTown(g, 'town'); const P = PK.fixPack(g); P.items = []; const it = piece(g, 10, 'leg', 97); for (let k = 0; k < 2; k++) P.items.push(piece(g, 10, 'rar', 98 + k)); P.items.push(it);
      RV.layAmbush(g, q); const evs = EV.roadEvents(g, {id: 'highmoor', name: 'Highmoor'}, 'out', party, null), w = evs.find(x => x.id === 'waylay');
      if (w) w.won = false;      // (the fight's outcome is the combat engine's; here only what a loss does to the pack is checked)
      if (w){ const n0 = (g.theft && g.theft.list.length) || 0; for (let k = 0; k < 6 && P.items.includes(it); k++){ EV.fireRoad(g, {start: g.clock + k, kind: 'move', dest: 'highmoor', party, phase: 'out'}, Object.assign({}, w, {firedAt: null})); }
        const R = (g.theft ? g.theft.list : []).slice(n0).find(x => x.name === it.name);
        if (!P.items.includes(it) && !R) err('The Company was robbed of a legendary by the guild it ambushed, and no record was made to win it back.', 'src/sim/events.js fireRoad');
        else if (R){ if (R.state !== 'rival' || R.rival !== q.id) err(`Robbed by ${q.name}, the piece went to "${R.state}" rather than to one of their heroes.`); one(g, R, 'once robbed on a real road'); note.push('robbed on a real road by ' + q.name); } }
      else err('The ambush laid was never sprung on the next journey: the real road\'s robbery went unchecked.', 'src/sim/events.js'); } }

  // 5. the save round trip keeps the record, the piece and the hero's note
  { const {g, advance} = await player(4100); days(advance, 2); const q = hostile(g); g.saveVer = SV.SAVE_VER;      /* (a save of today's: an older one's legendaries are lifted, 453) */
    const A = piece(g, 12, 'leg', 101), B = piece(g, 12, 'leg', 102); TH.piecesStolen(g, [A], {rival: null, where: 'Greywater', pt: null}); if (q) TH.piecesStolen(g, [B], {rival: q.id, where: 'the Kingsroad', pt: null});
    const L = SV.loadGuild(JSON.stringify(g)), g2 = L.guild;
    if (L.problem) err(`The save with stolen pieces did not load cleanly: ${L.problem}`, 'src/sim/save.js');
    const a = JSON.stringify(g.theft), b = JSON.stringify(g2.theft); if (a !== b) err('The stolen pieces\' records changed in the save\'s round trip.', 'src/sim/save.js');
    for (const R of g2.theft.list){ one(g2, R, 'after the save\'s round trip'); if (R.state === 'rival' && !TH.holderOf(g2, R)) err('After the save\'s round trip, no rival hero holds the piece.'); }
    const e1 = QL.questLog(g).filter(e => e.src === 'theft').map(e => e.title + e.now).join('|'), e2 = QL.questLog(g2).filter(e => e.src === 'theft').map(e => e.title + e.now).join('|'); if (e1 !== e2) err('The quest book reads the stolen pieces differently after the save\'s round trip.'); }

  if (!out.length) out.push(F('info', 'stolen pieces', `Stolen pieces: every lead came (${note.join('; ')}); bought back from the fence by the Steward and by your hand; won back by an ambush, a raid, a pact; sold on when a guild fell; never two copies; the save keeps them.`, AT));
  return out; }
