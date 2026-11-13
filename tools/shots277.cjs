// iq-m5-277, phone-sized (the iPhone 17 Pro Max): the great beasts. A battlefield of each kind with its beast and a party
// at a moment into the fight (and the same kind of field laid twice, to show no two hunts share a layout), the giants
// beyond the lair in their own forms, the beast on the realm map (its trail, the burned farms, the roads it shuts), the
// card that offers the hunt, a hunt under way from the realm, and the great mounts in the trophy room.
// Usage: node tools/shots277.cjs <outdir> [port] [prefix] [list] [what]
//   list: kind:map:region:n:wx:seed,...   what: fields,giants,map,card,hall (default all)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots277', PORT = process.argv[3] || process.env.PORT || '8794', PRE = process.argv[4] || '';
const LIST = (process.argv[5] || 'thornback:bf_clearing:heartland:4:clear:11,thornback:bf_clearing:heartland:4:rain:12,greymaw:bf_ravine:frostspine:6:clear:13,mirecoil:bf_mere:gloamfen:4:fog:14,behemoth:bf_vents:cinder:8:clear:15,rimehorn:bf_lake:rimefields:6:clear:16,dragon:bf_vents:cinder:12:clear:17,gryphon:bf_cliff:fells:6:storm:18,wealdfather:bf_fort:deepweald:6:clear:19').split(',').map(s => s.split(':'));
const WHAT = new Set((process.argv[6] || 'fields,giants,map,card,hall').split(','));
require('fs').mkdirSync(OUT, {recursive: true});
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await wait(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await wait(3000);
  await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await wait(2500);
  await p.evaluate(() => { const q = window.__iq; if (q.startTest) q.startTest(); });      // past the start page
  const field = async (kind, map, region, n, wx, seed, name, giant) => {
    const t = await p.evaluate(async ([kind, map, region, n, wx, seed, giant]) => { const q = window.__iq; q.setSpeed(1); return giant ? q.testGiant(kind, +n) : q.testBeast(kind, map, region, +n, wx, +seed); }, [kind, map, region, n, wx, seed, giant]);
    if (t == null){ console.log('no scene', kind); return; }
    await p.evaluate(async ([t, at]) => { const q = window.__iq; q.guild.clock += Math.min(60, t*at); await new Promise(r => setTimeout(r, 2400)); }, [t, +(process.env.AT || .35)]);
    await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log(name, Math.round(t), 's');
    await p.evaluate(async t => { window.__iq.guild.clock += t + 4; await new Promise(r => setTimeout(r, 1200)); }, t); };
  if (WHAT.has('fields')) for (const [kind, map, region, n, wx, seed] of LIST) await field(kind, map, region, n, wx || 'clear', seed || 0, `field_${kind}_${map}_${wx || 'clear'}_${seed || 0}`);
  if (WHAT.has('giants')) for (const fam of ['undead', 'cultist', 'giant', 'sylvan', 'construct', 'brood']) await field(fam, 'bf_arena', 'vellmarch', 6, 'clear', 0, `giant_${fam}`, true);
  // the beast on the realm map, and its card
  if (WHAT.has('map') || WHAT.has('card')){
    const where = await p.evaluate(async () => { const q = window.__iq, g = q.guild, B = await import('/src/sim/beasts.js'), R = await import('/src/sim/realm.js');
      g.realm.rank = 'D'; const S = B.fixBeasts(g); S.next = 0; for (let k = 0; k < 40 && !B.liveBeasts(g).length; k++){ g.clock += R.DAY; B.beastsDay(g); }
      const b = B.liveBeasts(g)[0]; if (!b) return null; for (let k = 0; k < 9; k++){ g.clock += R.DAY; B.beastsDay(g); }
      q.hud.modal = null; q.hud.sceneToast = null; q.hud.open({k: 'realm'}); q.zoom(2.6, 'realm'); q.hud.arrived = null; const pt = B.beastPt(g, b); const M = q.realmMap; if (M) M.cam = pt.slice();
      await new Promise(r => setTimeout(r, 2800)); return {kind: b.kind, near: b.near, pt, trail: b.trail.length, burned: b.burned.length}; });
    console.log('map', JSON.stringify(where)); await p.screenshot({path: `${OUT}/${PRE}realm_beast.png`});
    if (WHAT.has('card')){ await p.evaluate(async () => { const q = window.__iq, g = q.guild, B = await import('/src/sim/beasts.js'), b = B.liveBeasts(g)[0]; if (!b) return; const S = B.fixBeasts(g);
        S.ask = {id: b.id, at: g.clock, until: g.clock + 1e9, hours: 14, def: 'squads', why: 'with squads beside it the Company can bring it down (level 34 against about 36)', from: 'hall'}; await new Promise(r => setTimeout(r, 1500)); });
      await p.screenshot({path: `${OUT}/${PRE}card_hunt.png`});
      await p.evaluate(async () => { const g = window.__iq.guild; g.realm.beasts.ask = null; await new Promise(r => setTimeout(r, 400)); }); } }
  // the trophy room with great mounts: three beasts' heads and a giant's on its back wall
  if (WHAT.has('hall')){
    const ok = await p.evaluate(async () => { const q = window.__iq, g = q.guild; g.rooms = g.rooms || {}; g.trophies = g.trophies || [];
      for (const id of ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard']) g.rooms[id] = Math.max(3, g.rooms[id] || 0); g.realm.rank = 'A';
      for (const [k, look] of [['dragon', 'beast:dragon'], ['rimehorn', 'beast:mammoth'], ['greymaw', 'beast:wolf']]) g.trophies.push({site: 'beast:9' + k.length, name: 'The head of ' + k, grade: 6, day: 90, look, beast: k});
      g.trophies.push({site: 'giant:x:91', name: 'The Ossuary Colossus', grade: 7, day: 91, look: 'giant:ossuary', giant: true});
      for (const f of ['troll', 'undead', 'demon', 'fey']) g.trophies.push({site: 'x' + f, name: 'The head of a ' + f, grade: 4, day: 20, fam: f, look: 'fam:' + f});
      const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); g.realm.rank = 'A'; q.run = null;
      q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 1200));
      const H = q.hall, room = H && H.L && (H.L.rooms.trophy || H.L.rooms.great); if (!room) return 'no room';
      g.realm.welcomed = true; H.cam = [room.x + room.w/2, room.y + 1]; q.zoom(2.4, 'hall'); q.setSpeed(1); await new Promise(r => setTimeout(r, 3000)); q.setSpeed(0);
      return 'room ' + JSON.stringify([room.x, room.y, room.w, room.h]); });
    console.log('hall', ok); await p.screenshot({path: `${OUT}/${PRE}hall_greatmounts.png`}); }
  await b.close();
})();
