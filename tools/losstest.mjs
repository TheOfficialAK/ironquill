// Where at-level real contracts are lost: floor, door call, site
// Usage: node tools/losstest.mjs [n] [grades]  (BOSSF=3:.8 tries other boss strengths); contracts as the game builds them (tools/realopts.mjs)
const R = '../';
const { newRun, step } = await import(R + 'src/sim/run.js');
const { GRADES } = await import(R + 'src/sim/realm.js');
const { realOpts, gradeSites } = await import(R + 'tools/realopts.mjs');
const n = +(process.argv[2] || 24), grades = (process.argv[3] || '3,4').split(',').map(Number);
for (const kv of (process.env.BOSSF || '').split(',').filter(Boolean)){ const [a, b] = kv.split(':'); GRADES[+a].bossF = +b; }
for (const gr of grades){ const pool = gradeSites(gr), by = {}; let won = 0, door = 0, fl = {}, fb = 0; const whys = {};
  for (let s = 1; s <= n; s++){ const site = pool[s % pool.length], seed = s*7919 + gr;
    const o = realOpts(site, seed, s); const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = newRun(Object.assign({seed, party}, o)); while (!run.result && run.t < 12000) step(run); if (!run.result) continue;
    const b = by[site.name] || (by[site.name] = {n: 0, won: 0, k: o.bosses.final ? o.bosses.final.k : 1, fam: o.bosses.final ? o.bosses.final.fam + '/' + o.bosses.final.frame : '-'}); b.n++;
    if (run.result.won){ won++; b.won++; } else { if (run.result.doorBack) door++; if (run.result.fellBack) fb++; fl[run.floorIdx] = (fl[run.floorIdx] || 0) + 1;
      const kit = run.foes.find(f => f.kit && f.alive && f.hp < f.maxHp), ch = run.foes.some(f => f.alive && f.named); const why = (run.log || []).map(l => l.text || l[0] || l).filter(t => typeof t === 'string' && /falls\. The dark|Too many are down|will not go back|falls back|fall back|turns back/i.test(t)).slice(-1)[0] || '?';
      const key = (kit ? 'guardian ' + (kit.boss ? 'final' : 'lt') + ' at ' + Math.round(100*kit.hp/kit.maxHp) + '%' : 'no guardian engaged').replace(/ at \d+%/, m => ' at ' + Math.round(+m.match(/\d+/)[0]/25)*25 + '%') + ' | ' + why.slice(0, 40); whys[key] = (whys[key] || 0) + 1; } }
  console.log(`G${gr}: won ${won}/${n}, lost by floor ${JSON.stringify(fl)}, door turned back ${door}, fell back ${fb}`);
  for (const [k, v] of Object.entries(whys)) console.log('   lost: ' + k + ': ' + v);
  for (const [k, b] of Object.entries(by)) console.log(`   ${k} (${b.fam}, k ${b.k}): ${b.won}/${b.n}`); }
