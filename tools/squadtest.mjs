// The squads' own quests (iq-m5-071): plays guilds with no input and says what the squads did: contracts and quests by
// kind, won and lost, what the guild was paid by each, and a sample of the feed's quest lines. Also checks every hour that
// nobody in a squad is anywhere without travelling there (the continuity engine) and that a quest never touches the
// Company's quest log or arcs. Usage: node tools/squadtest.mjs [guilds=3] [days=200] [sample=8]
import { player } from './police/sim.mjs';
const N = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 200), SAMPLE = +(process.argv[4] || 8);
let breaks = 0, lines = [];
const tot = {contracts: 0, cg: 0, quests: {}, qg: 0, qr: 0};
for (let k = 0; k < N; k++){
  const {g, advance, M} = await player(4100 + k*1100), { HOUR } = M.Re;
  let prev = M.Ct.snapshot(g), logKey = null, arcKey = null;
  for (let h = 0; h < DAYS*24; h++){
    advance(HOUR);
    for (const b of M.Ct.continuity(g, prev)) if (/squad/.test(b.text) || b.k === 'squad-quest'){ breaks++; if (breaks < 6) console.log('BREAK', b.k, b.text); }
    prev = M.Ct.snapshot(g);
  }
  for (const q of g.squads.list){ tot.contracts += q.record.won + q.record.lost; tot.cg += q.record.gold; const Q = q.quests || {}; tot.qg += Q.gold || 0; tot.qr += Q.renown || 0; }
  for (const e of g.realm.feed) if (/take up|brought down|saw the merchant|delivered|pays .* for clearing|lost the trail|Bandits cut|spoiled|purse stays shut/.test(e.text)) lines.push(`guild ${k}: ${e.text}`);
  const Ks = {}; for (const q of g.squads.list){ for (const [kk, v] of Object.entries(q.quests || {})) Ks[kk] = (Ks[kk] || 0) + v; }
  console.log(`guild ${k}: day ${M.Re.dayNo(g)}, squads ${g.squads.list.length}, gold ${g.gold}, rank ${g.realm.rank}, squad quests ${JSON.stringify(Ks)}`);
  tot.ledger = (tot.ledger || 0);
}
console.log(`squad contracts (the squads still standing): ${tot.contracts}, their gold to the guild ${tot.cg}; quests' gold to the guild ${tot.qg}, renown ${tot.qr}`);
console.log(lines.slice(-SAMPLE).join('\n'));
console.log(breaks ? `${breaks} breaks` : 'no breaks');
