// another guild's hall lived in while our warband raids it (Alastair, 27 Dec: "raids on enemies or rivals also has the same
// realism of me being attacked"; view/rivallife.js), on the game's own code without a browser:
//   life      by day people of theirs sit, work and walk about their hall; at dead of night most lie in their beds; the
//             defenders are found where the raid has them, and nobody is drawn twice
//             (one hall warned, as every raid is now: its line at the gate, two more on the shelter's door; one taken
//             unawares, as in the replays kept from before)
//   alarm     whoever fights is at it, everyone else barred in within a minute, nobody left strolling; opened
//             long after the alarm they are in shelter already
//   after     the shelter empties, and somebody kneels by the fallen who lie near
//   apart     the raid comes out to the last number the same with the hall lived in or not, and what our own guild shares
//             with the whole game (the short-lived sites and places listed, the seat's roads, the founder's name) is untouched
// Its canary (canary()): a hall nobody lives in, one where nobody hears the alarm, one that touches the raid and one that unlists our sites must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'another guild\'s hall lived in while it is raided', DAY = 1800, imp = f => import(ROOT + '/src/' + f);
export async function data(bent = {}, only){ const out = [], say = m => out.push(F('error', A, m, 'src/view/rivallife.js')), had = globalThis.document;
  const ctx = () => new Proxy({}, {get: (t, k) => k === 'createImageData' || k === 'getImageData' ? (a, b, c, d) => { const w = c || a, h = d || b; return {data: new Uint8ClampedArray(w*h*4), width: w, height: h}; } : k === 'measureText' ? () => ({width: 5}) : k in t ? t[k] : () => ({addColorStop(){}}), set: (t, k, v) => { t[k] = v; return true; }});
  globalThis.document = {createElement: () => ({getContext: ctx, width: 0, height: 0, style: {}}), addEventListener(){}};
  try { const RU = await imp('sim/run.js'), IT = await imp('sim/items.js'), RG = await imp('sim/rng.js'), RH = await imp('sim/rivalhall.js'), { HallMap } = await imp('view/hallmap.js'), { HostLife } = await imp('view/rivallife.js'), { SIEGE } = await imp('view/hallsiege.js'), { dressRival } = await imp('view/rivalhall.js');
    const CLS = ['knight', 'cleric', 'ranger', 'mage', 'rogue', 'berserker', 'paladin', 'bard'], ROOM = ['great', 'barracks', 'tavern', 'yard', 'forge', 'chapel'];
    const inputs = i => { const r = RG.rng(3 + i), kit = c => IT.starterKit(r, c, 20), style = ['raider', 'builder'][i], country = ['fells', 'fen'][i], q = {id: 3 + i, name: 'Probe', style, home: 'town', country, banner: {cols: ['#a02020', '#e0c040'], charge: 'none'}, heroes: []};
      return {seed: 971 + i, scouted: !i, level: 20, rank: 'B', rooms: {vault: i ? 2 : 3, barracks: 3, yard: 3, tavern: 3, forge: 3, infirmary: 2, chapel: 2}, vt: i ? 2 : 3, away: true, ours: true, host: {name: 'Probe', cols: q.banner.cols, charge: 'none'}, look: RH.hallLook(q, 4242 + i), wardens: [], rival: {id: 'us', name: 'Us', cols: ['#1e2a5a', '#e8b04a'], ours: true},
        defenders: CLS.map((cls, k) => ({name: `Def${k} Probe`, cls, lv: 20, acumen: .7, post: k ? 'home' : 'guard', room: k ? ROOM[k % ROOM.length] : 'vault', gear: kit(cls), ...(!i && k > 5 ? {res: k - 5} : {})})), raiders: CLS.map((cls, k) => ({name: `Ours${k}`, cls, lv: 21, gear: kit(cls)})), folk: CLS.map((cls, k) => ({name: `Folk${k} Probe`, cls, lv: 18}))}; };
    const people = H => [...H.walkers.values()].filter(w => !w.animal), told = R => JSON.stringify([R.t, R.result && [R.result.won, R.result.loot], R.heroes.map(h => [h.name, h.x, h.y, h.hp]), R.foes.map(f => [f.x, f.y, f.hp])]);
    const { SITES, NODES, ROADS } = await imp('sim/realm.js'), { PLACES } = await imp('sim/world.js'), GN = await imp('sim/guildname.js'), GD = await imp('sim/guild.js');
    const ours = {id: 'probe_site', dyn: 'lair', name: 'Probe site', grade: 2, x: 9, y: 9}, town = {id: 'probe_place', dyn: 'village', name: 'Probe place', x: 9, y: 9}; SITES.push(ours); PLACES.push(town);
    const share = () => JSON.stringify([SITES.map(s => s.id), PLACES.map(p => p.id), NODES.hall, ROADS.length, GN.FOUNDER.v]), had0 = share();
    try {
    let calm = 0, hid = 0, knelt = 0, fell = 0;
    for (const [i, hr] of [[0, 13], [1, 2]]){ if (only != null && i !== only) continue;
      const open = () => { const R = RU.newRaid(inputs(i)); dressRival(R, null); const h = new HallMap(); h.g = null; h.raidDressing(R, true); R.cam = [R.foes[0].x, R.foes[0].y]; return [R, h.raidObjs(R)]; };
      const [R, objs] = open(), at = 20*DAY + hr*75, src = inputs(i); if (bent.empty) src.folk = [];
      const plain = RU.newRaid(inputs(i)), H = new HostLife(R, src, objs, at); H.vw = 402; H.vh = 874; if (bent.empty){ H.g.realm.household.list = []; H.staffOf = () => null; } if (bent.deaf) H.stirred = () => false; if (bent.unlist) GD.newGuild();
      const frame = () => { if (!R.result) RU.raidStep(R); H.step(.05, at + R.t + H.over); const v = H.view(.05); if (bent.meddle && R.tick === 40) R.heroes[0].hp -= 1; return v; };
      const twice = v => { const n = {}; for (const w of v.heroes) if (w.name && !w.animal) n[w.name] = (n[w.name] || 0) + 1; const d = Object.keys(n).filter(k => n[k] > 1); return d.length ? d[0] : null; };
      let v = frame(), dup = twice(v); const P = people(H), rest = P.filter(w => !R.heroes.some(h => h.name === w.name)), abed = P.filter(w => w.job && w.job.act === 'sleep').length; calm += P.length;
      if (rest.length < 8) say(`${rest.length} people of theirs beside the defenders at ${hr}:00: the hall stands empty.`);
      if (hr === 13 && abed > P.length/3) say(`${abed} of ${P.length} lie in bed at ${hr}:00.`); if (hr === 2 && abed < P.length/3) say(`Only ${abed} of ${P.length} are abed at ${hr}:00.`);
      let up = null, checked = false, late = null; for (let n = 0; n < 24000 && H.over < 12; n++){ v = frame(); if (n % 10 === 0) dup = dup || twice(v); if (up == null && R.raid.alarm != null) up = R.t;
        if (up != null && !checked && !R.result && R.t - up > 60){ checked = true; const loose = people(H).filter(w => !R.heroes.some(h => h.name === w.name) && w.barred == null && !w.upstairs); if (loose.length) say(`${loose.length} who do not fight are still about ${Math.round(R.t - up)} s after the alarm (${loose[0].name}).`); hid += people(H).filter(w => w.upstairs).length;
          const out2 = R.heroes.filter(h => !H.sg.in.has(h.name)); if (out2.length) say(`${out2[0].name} fights in the raid and is still on the way in the hall.`); }
        if (up != null && late == null && R.t - up > SIEGE.late*2 + 2){ late = true; const Q = new HostLife(R, src, objs, at + R.t); Q.vw = 402; Q.vh = 874; Q.step(.05, at + R.t); const l = people(Q).filter(w => !R.heroes.some(h => h.name === w.name) && !w.upstairs); if (l.length && !bent.empty) say(`Opened long after the alarm, ${l.length} of theirs still stroll about.`); }
        if (R.result && H.over < .06) while (!plain.result) RU.raidStep(plain); }
      if (!R.result) say('The raid never came to its end.'); else { if (told(R) !== told(plain)) say('The raid comes out otherwise with the hall lived in.');
        const down = R.heroes.filter(h => h.downed || h.dead); fell += down.length; knelt += people(H).filter(w => w.job && w.job.pose === 'bandage').length; if (people(H).some(w => w.barred != null)) say('Somebody is still barred in 12 s after it is over.'); }
      if (dup) say(`${dup} is drawn in two places.`); }
    if (share() !== had0) say('Watching another guild\'s hall changes the sites, places, roads or founder\'s name our own guild goes by.');
    if (fell && !knelt && only == null) say('Nobody sees to the fallen.');
    out.push(F('info', A, `${calm} people at home in two halls (one with a ward that wakes it at the gate, one without), ${hid} in shelter while it lasts, ${knelt} by the ${fell} fallen after.`, 'src/view/rivallife.js'));
    } finally { for (const [L, q] of [[SITES, ours], [PLACES, town]]){ const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); } }
  } finally { if (had === undefined) delete globalThis.document; else globalThis.document = had; } return out; }
export async function canary(){ for (const [k, why] of [['empty', 'a hall nobody lives in'], ['deaf', 'nobody hears the alarm'], ['meddle', 'the view touches the raid'], ['unlist', 'the view unlists our own sites']]) if (!(await data({[k]: true}, 0)).some(f => f.level === 'error' || f.sev === 'error')) return `${why} was not caught`; return null; }
if (process.argv[1] && process.argv[1].endsWith('rivallife.mjs')){ for (const f of await data()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
