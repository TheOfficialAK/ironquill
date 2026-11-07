// iq-m5-143 (build D: the user's points 7, 8, 9, 16 and 20 of 7 Nov), phone-sized shots. Run it against a build before
// and after (each tree served on its own port) for the pairs.
//   jetty     Gullhaven's cove: the jetty on its piles, the boats moored, the nets and the boathouse
//   reed      Reedmarsh: the stilt houses, the boardwalks over the channels, the reed beds and the weirs (two shots)
//   shops     the shops of Greywater, Saltmere, Highmoor and a village opened (one shot each: their size and fitting out)
//   display   the pick of a shop's goods on its stands, and the shop's sheet with ASK ... TO BUY
//   fair      the Harvest Fair in Greywater's square (morning and afternoon), the Guild Ball at night
//   hall      a named person in the guild hall tapped: their card
// Usage: node tools/shots143.cjs <outdir> [port] [views] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots143', PORT = process.argv[3] || process.env.PORT || '19340', VIEWS = (process.argv[4] || 'jetty,reed,shops,display,fair,hall').split(','), PRE = process.argv[5] || '';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async name => { await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log('shot', PRE + name); };
  const town = async (place, hour, here) => p.evaluate(async ([place, hour, here]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: here ? place : 'hall', party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 360 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour, here]);
  const look = (x, y, z, ms) => p.evaluate(async ([x, y, z, ms]) => { const q = window.__iq; q.town.cam = [x, y]; q.town.followId = null; q.zoom(z, 'town'); await new Promise(r => setTimeout(r, ms || 2500)); }, [x, y, z, ms]);
  if (VIEWS.includes('jetty')){
    await town('gullhaven', 10, false);
    const r = await p.evaluate(() => { const t = window.__iq.town, R = t.L.rooms || {}, d = Object.values(R).find(o => o.service === 'docks'); return d ? [d.x + d.w/2, d.y + d.h/2] : [t.L.d.W - 6, t.L.square[1]]; });
    await look(r[0] - 1, r[1], 1.4); await shot('jetty'); await look(r[0] - 4, r[1] + 2, .9); await shot('jetty_wide'); }
  if (VIEWS.includes('reed')){
    await town('reedmarsh', 10, false);
    const r = await p.evaluate(() => { const t = window.__iq.town; return t.L.square.slice(); });
    await look(r[0], r[1], 1.2); await shot('reed_square');
    const w = await p.evaluate(() => { const t = window.__iq.town, B = (t.bySvc.weirs || [])[0]; return B ? [B.x + B.w/2, B.y + B.h/2] : [t.L.square[0] + 10, t.L.square[1] + 10]; });
    await look(w[0], w[1], 1.2); await shot('reed_weirs');
    const l = await p.evaluate(() => { const t = window.__iq.town, d = Object.values(t.L.rooms || {}).find(o => o.service === 'docks'); return d ? [d.x + d.w/2, d.y + d.h/2] : t.L.square.slice(); });
    await look(l[0], l[1], .9); await shot('reed_landing'); }
  if (VIEWS.includes('shops')){
    for (const [place, svcs] of [['town', ['market', 'smithy', 'apothecary', 'bakery']], ['saltmere', ['armoury', 'tailor']], ['highmoor', ['forge', 'jeweller', 'arms']], ['millbrook', ['smithy', 'apothecary']]]){
      await town(place, 11, false);
      for (const s of svcs){
        const info = await p.evaluate(async s => { const q = window.__iq, t = q.town, B = (t.bySvc[s] || [])[0]; if (!B) return null; const idx = t.closed.indexOf(B); t.cam = [B.x + B.w/2, B.y + B.h/2]; t.followId = null; q.zoom(1.6, 'town'); if (idx >= 0) t.openFor = () => new Set([idx]); await new Promise(r => setTimeout(r, 3500)); return `${B.name} ${B.w}x${B.h}`; }, s);
        if (!info) continue; console.log(place, s, info); await shot(`shop_${place}_${s}`); } } }
  if (VIEWS.includes('display')){
    await town('saltmere', 11, true);
    const info = await p.evaluate(async () => { const q = window.__iq, t = q.town, B = (t.bySvc.armoury || t.bySvc.market || [])[0]; const idx = t.closed.indexOf(B); const S0 = (B.shows || [])[1] || (B.shows || [])[0]; t.cam = S0 ? [S0.x + .5, S0.y + .5] : [B.x + B.w/2, B.y + B.h/2]; q.zoom(2.6, 'town'); if (idx >= 0) t.openFor = () => new Set([idx]); await new Promise(r => setTimeout(r, 3500)); return B.svc; });
    await shot('display_stand');
    await p.evaluate(async svc => { const q = window.__iq; q.hud.open({k: 'svc', place: 'saltmere', svc, via: 'person'}); await new Promise(r => setTimeout(r, 1500)); }, info); await shot('display_sheet'); }
  if (VIEWS.includes('fair')){
    for (const [name, hour, kind] of [['fair_morning', 10, 'fair'], ['fair_afternoon', 15.5, 'fair'], ['ball', 21, 'ball']]){
      await town('town', hour, false);
      const at = await p.evaluate(async ([hour, kind]) => { const q = window.__iq, g = q.guild, H = (await import('/src/sim/houses.js')), R = await import('/src/sim/realm.js'), D = Math.floor(g.clock/R.DAY)*R.DAY;
        const Hs = H.fixHouses(g), guests = (g.realm.rivals && g.realm.rivals.list || []).filter(v => v.alive).slice(0, 6).map(v => v.id);
        Hs.fair = kind === 'fair' ? {day: Math.floor(g.clock/R.DAY), from: D + 8*R.HOUR, to: D + 20*R.HOUR, guests} : null;
        Hs.ball = kind === 'ball' ? {host: 'varrow', day: Math.floor(g.clock/R.DAY), from: D + 18*R.HOUR, to: D + 24*R.HOUR - 1, guests} : null;
        await new Promise(r => setTimeout(r, 9000)); const t = q.town, L = t.stage && t.stage.live ? t.stage.live(g) : []; const f = L.find(o => o.q.at === 'gather');
        if (f){ t.stage.focus(f.key); t.cam = (f.at || t.L.square).slice(); } else t.cam = t.L.square.slice(); q.zoom(1.2, 'town'); await new Promise(r => setTimeout(r, 6000)); return L.map(o => o.title).join(', '); }, [hour, kind]);
      console.log(name, at); await shot(name);
      if (name !== 'fair_morning'){ await p.evaluate(async () => { const q = window.__iq; q.zoom(2.2, 'town'); await new Promise(r => setTimeout(r, 3500)); }); await shot(name + '_close'); } } }
  if (VIEWS.includes('hall')){
    // a weekday morning at the hall with the Company at home: someone of the Quarter tapped (the Steward at his books,
    // then the next person worth a card); a visitor from another guild when one calls
    await p.evaluate(async () => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'); const want = Math.floor(g.clock/R.DAY)*R.DAY + 11*75; g.clock = want > g.clock ? want : want + R.DAY;
      g.realm.welcomed = true; q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 4000)); q.zoom(1.6, 'hall'); await new Promise(r => setTimeout(r, 3000)); });
    const who = await p.evaluate(async () => { const q = window.__iq, H = q.hall, w = H.walkers.get('s_steward'); if (!w) return 'no steward'; H.cam = [w.x, w.y + 1]; await new Promise(r => setTimeout(r, 1500)); q.hud.onNpc('s_steward'); await new Promise(r => setTimeout(r, 1200)); return H.personInfo('s_steward', q.guild); });
    console.log('hall card', JSON.stringify(who)); await shot('hall_card');
    const nx = await p.evaluate(async () => { const q = window.__iq; q.hud.onNpc('s_steward', true); await new Promise(r => setTimeout(r, 1500)); return q.hud.npc && q.hall.personInfo(q.hud.npc.id, q.guild); });
    console.log('next', JSON.stringify(nx)); await shot('hall_card_next');
    const vis = await p.evaluate(async () => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'); for (let k = 0; k < 40; k++){ g.clock += R.DAY; q.advance && q.advance(1); await new Promise(r => setTimeout(r, 250)); const v = [...q.hall.walkers.values()].find(w => String(w.id).startsWith('v_')); if (v){ await new Promise(r => setTimeout(r, 9000)); q.hall.cam = [v.x, v.y]; q.hud.onNpc(v.id); await new Promise(r => setTimeout(r, 1500)); return q.hall.personInfo(v.id, g); } } return null; });
    console.log('visitor', JSON.stringify(vis)); if (vis) await shot('hall_visitor'); }
  await b.close();
})();
