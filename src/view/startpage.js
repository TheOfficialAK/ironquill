/* The start page (iq-m5-088; the user, 3 Nov: "A + Guild Shield, and yes, have the background follow the save"). Shown
   on a cold launch and when the app comes back after a while (START_TUNE.resume): a living backdrop drawn as pixel art
   (view/startscenes.js: A dawn over the Guild Quarter, B the Founders' Table at night, C the Lair Door while the Company
   is in a dungeon, D the Realm Vista while it is on the road), the title IRONQUILL struck in its style, the save's card
   (the guild's banner, name, rank and the realm's date, how long you were away and where the Company is) and a bar
   that follows the real loading steps, then CONTINUE (BEGIN for a new guild); SIGN IN WITH GOOGLE where the account is
   needed. It replaces the old title card (hud.js title). Its first frame is painted by src/boot.js before the rest of
   the game has loaded, from the summary kept beside the save (view/startinfo.js); main.js then drives it until the
   player goes in, when everything it holds is let go.
   The UI engine's rules: the card at the foot of the screen sized to what it holds, its words in the game's letters,
   wrapped the way a typesetter would and never cut short; the title and every word below the iOS top fade; the
   frame rate capped at 30 a second; reduce motion (the system setting) shows one still frame and only redraws when the
   bar moves. Cosmetic: nothing here reads the random streams or changes the guild. */
import { topFade, TOP_FADE } from './topfade.js';      // the gentle fade at the top (iq-m5-136)
import { MAKERS, BUILDERS, SCENE_KINDS, sceneOf, SW, SH } from './startscenes.js';
import { TITLE, titleImage, canvasOf, nightSky, hex, mix, css, R } from './startkit.js';
import { text, textWidth, wrap } from '../gfx/font.js';
import { setGuildName, fillGuild } from '../sim/guildname.js';
import { dateWord } from '../sim/calendar.js';
import { cloth } from './bannerart.js';
import { TWO, askWords, summaryShort } from '../sim/twosaves.js';
import { versionPlate, versionWords } from './update.js';      // the version as a button (iq-m5-241)      // two saves, rolling: NEW GAME and SWITCH TO PREVIOUS GUILD (iq-m5-223)

export const START_TUNE = {resume: 600, fps: 30, loadFps: 20, fadeOut: .2, fadeIn: .25, cross: 1, card: .5, cool: 4.4, budget: 8};      // cross: seconds the backdrop takes to come out of the night sky; card: the save's card; cool: the title's own clock at the first frame, struck and cooled already, its shine still to come, as in the picture iOS shows before it (429)      // budget: milliseconds of a scene's building a frame; loadFps: the frame rate while the game loads (leaving it the time)      // resume: seconds away before the start page shows on coming back
const CREAM = '#e8e2f2', DIM = '#c4bed6', FAINT = '#a39cba', GOLD = '#f2c55e', RED = '#ff8a7a';
/* the loading steps, each a share of the bar, in the order the game does them */
export const STEPS = [
  {id: 'books', w: .34, word: 'Opening the guild\'s books'},      // the save read and the game's code loaded (boot.js counts the files)
  {id: 'art', w: .14, word: 'Waking the realm'},                  // the art and the letters
  {id: 'hearths', w: .2, word: 'Lighting the hearths'},           // the contract under way replayed from its seed
  {id: 'chronicle', w: .23, word: 'Reading the chronicle'},       // time away settled
  {id: 'view', w: .04, word: 'Laying out the realm'},             // the game's first frame drawn unseen, so the way in opens at once
  {id: 'cloud', w: .05, word: 'Reaching your save'}];            // the account, where the game asks for one
export const START = globalThis.__IQ_START = {on: false, reason: null, t: 0, info: null, sc: null, prev: null, cross: 0, p: {}, shown: 0, exit: -1, fadeIn: 0, cardIn: 0, next: null, still: false, last: -1, key: '', hits: [], gate: null, test: false, marks: {}, saves: null, ask: null, holding: null};
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const auto = () => { try { return navigator.webdriver && !/[?&]start=1/.test(location.search); } catch (e) { return false; } };      // test tools go straight in (tools that look at the start page pass ?start=1)

/* open the start page: 'cold' (a launch), 'resume' (back after a while), 'gate' (the account is needed) */
export function openStart(reason, info){
  Object.assign(START, {on: true, reason, t: 0, wait: 0, gen: (START.gen || 0) + 1, exit: -1, fadeIn: 0, cardIn: 0, next: null, shown: 0, still: reduced(), last: -1, key: '', hits: [], p: {}});
  if (reason !== 'cold') for (const s of STEPS) if (s.id !== 'chronicle' && s.id !== 'cloud') START.p[s.id] = 1;
  START.leftAt = (info && info.at) || null;      // when the player left: kept while the save's card is brought up to date
  if (info) startInfo(info);
}
/* the save's summary (view/startinfo.js); a new backdrop crossfades in when the save's state calls for another */
export function startInfo(info){
  if (!info) return; if (START.leftAt) info = Object.assign({}, info, {at: START.leftAt}); START.info = info; if (info.name) setGuildName(info.name);
  const want = sceneOf(info), key = sceneKey(info, want);      // (a summary from before iq-m5-400 names the old backdrops)
  if (START.sc && START.sc.key === key) START.next = null; else if (START.next && START.next[1] === key) return;
  if ((START.sc && START.sc.key === key) || (START.pend && START.pend.key === key)) return;
  // a scene is built a few milliseconds a frame (BUILDERS) and kept once built (Cache Storage), so a launch after the
  // first paints it whole at once; the others are built and kept in the idle time after the game is in (warmScenes)
  const P = START.pend = {key, want, info, G: null}; START.looking = (START.looking || 0) + 1; const L0 = {key, t: performance.now()}, gen = START.gen; (START.looks = START.looks || []).push(L0);
  // (start-screen-401) a kept backdrop found after the game asked for another (the save moved on while it was read) still
  // takes the stage when nothing else has, and the new one crossfades in once built: never the plain sky in between
  // (start-screen-403) none kept for this build and this look (a new build, or the guild's look moved on): the last look this
  // scene was kept at takes the stage at once, and this one crossfades in when built
  loadCached(key, want).then(async c => { L0.hit = !!c; if (c) (START.kept = START.kept || {})[key] = 1;
    const old = !c && !START.sc && START.gen === gen ? await loadNewest(key, want) : null; START.looking--; L0.ms = Math.round(performance.now() - L0.t); L0.old = !!old;
    if (c && (START.pend === P || (!START.sc && START.gen === gen))){ if (START.pend === P) START.pend = null; place(MAKERS[want](info, c), key); return; }
    if (!c && START.pend === P) P.G = BUILDERS[want](info);
    if (old && !START.sc && START.gen === gen) try { place(MAKERS[want](info, old), key + '|last'); } catch (e) {} });      // (a look kept by an older build that this one can't lay: the plain sky, as before)
}
/* the built scene takes the stage: crossfading from the one before, or coming up out of the night sky every opening begins on */
function place(sc, key){
  if (START.sc && START.prev && !START.still){ START.next = [sc, key]; return; }      // (one change at a time: another backdrop waits until this one has come up)
  START.next = null; sc.key = key; sc.live = sc.live.bind(sc); sc.canv = sc.layers.map(L => L.live ? canvasOf(SW, SH) : null);
  START.prev = START.still ? null : START.sc || 'sky'; START.cross = 0; START.sc = sc; START.last = -1; }
function buildStep(){ if (START.next && !START.prev) place(...START.next);
  const P = START.pend; if (!P || !P.G) return; const t0 = performance.now();
  while (performance.now() - t0 < START_TUNE.budget){ const r = P.G.next(); if (r.done){ START.pend = null; place(r.value, P.key); saveCached(P.key, P.want, r.value.parts); return; } } }
/* the cache of the built dawn: its five layers as pictures and the places of its live bits, by the version and the save's look */
const CACHE = 'iq-start', ckey = key => encodeURIComponent((globalThis.APP_VERSION || '') + '|' + key), curl = (key, id, n) => `./__start/${id}/${ckey(key)}/${n}`;
async function loadCached(key, id){ if (SCENE_KINDS[id].src) return loadPainted(id); try { if (!globalThis.caches || !globalThis.createImageBitmap) return null; return await loadAt(await caches.open(CACHE), n => curl(key, id, n), id); } catch (e) { return null; } }
/* a scene the owner painted (view/startpaint.js): its picture, an asset kept offline with the game, cut into its panels */
async function loadPainted(id){ try { if (!globalThis.createImageBitmap) return null; const q = await fetch(SCENE_KINDS[id].src); if (!q.ok) return null; const im = await createImageBitmap(await q.blob()), L = {};
    ['sky', 'land', 'bits'].forEach((n, i) => { if (i*SW >= im.width) return; const cv = L[n] = canvasOf(SW, SH); cv.getContext('2d').drawImage(im, -i*SW, 0); }); if (im.close) im.close(); return {L, data: {}}; } catch (e) { return null; } }
/* the last look of a scene kept by any build (start-screen-403): shown while this build's is made, which then crossfades in */
async function loadNewest(key, id){
  try { if (!globalThis.caches || !globalThis.createImageBitmap) return null; const C = await caches.open(CACHE), mark = `/__start/${id}/`;
    const q = (await C.keys()).filter(r => r.url.includes(mark) && r.url.endsWith('/data.json') && !r.url.includes(ckey(key))).pop(); if (!q) return null;
    const base = q.url.slice(0, -'data.json'.length); return await loadAt(C, n => base + n, id); } catch (e) { return null; } }
async function loadAt(C, at, id){
  try { const m = await C.match(at('data.json')); if (!m) return null;
    const data = await m.json(), L = {};
    const got = await Promise.all(SCENE_KINDS[id].layers.map(async n => { const r = await C.match(at(n + '.png')); return r ? [n, await createImageBitmap(await r.blob())] : null; }));      // (the layers decoded together, start-screen-401)
    for (const q of got){ if (!q) return null; const cv = canvasOf(SW, SH); cv.getContext('2d').drawImage(q[1], 0, 0); L[q[0]] = cv; }
    return {L, data}; } catch (e) { return null; } }
async function saveCached(key, id, parts){
  try { if (!globalThis.caches || !parts || SCENE_KINDS[id].src) return; const C = await caches.open(CACHE);
    for (const q of await C.keys()) if (q.url.includes(`/__start/${id}/`) && !q.url.includes(ckey(key))) await C.delete(q);      // only the latest look of each scene is kept
    for (const n of SCENE_KINDS[id].layers){ const b = await new Promise(r => parts.L[n].toBlob(r, 'image/png')); if (b) await C.put(curl(key, id, n + '.png'), new Response(b, {headers: {'Content-Type': 'image/png'}})); }
    await C.put(curl(key, id, 'data.json'), new Response(JSON.stringify(parts.data), {headers: {'Content-Type': 'application/json'}})); (START.kept = START.kept || {})[key] = 1; } catch (e) {} }      // (START.kept: the backdrop now kept for the next launch, read by tools/startcold.cjs)
export const sceneKey = (info, id) => [id, info.stage | 0, (info.cols || []).join(), info.design ? info.design.div + info.design.em : '', SCENE_KINDS[id].src ? (info.company || []).map(m => m.cls + m.name).join() : '', info.tower ? 'U' : ''].join('|');      // (the Unending drawn into the backdrops once risen, iq-m5-400)
/* a step's progress (0 to 1, never back) */
export function startStep(id, p){ START.p[id] = Math.max(START.p[id] || 0, Math.min(1, p)); }
export const startDone = id => startStep(id, 1);
const progress = () => STEPS.reduce((a, s) => a + s.w*(START.p[s.id] || 0), 0);
const allDone = () => STEPS.every(s => (START.p[s.id] || 0) >= 1);
export const startReady = () => START.on && allDone() && !(START.gate && START.gate.on);
/* the player goes in: a short fade to the game (none with reduce motion) */
export function startContinue(){ if (!startReady() || START.exit >= 0) return false; START.exit = 0; START.marks.go = performance.now(); return true; }

/* ---- the layout: the art at a whole number of screen pixels a pixel, the window over the 144 x 320 scene placed so its
   key band (the Quarter, the door, the table, the town) sits above the card; the card at the foot, as tall as it holds */
function layout(dev, uiW, uiH, safeTop, bottom){
  const k = Math.max(2, Math.round(dev.W/130)), vw = Math.ceil(dev.W/k), vh = Math.ceil(dev.H/k), card = cardLayout(uiW, uiH, bottom);
  const cardArt = card.top*dev.us/k, band = START.sc ? START.sc.band : [96, 202];
  const oy = vh > SH ? SH - vh : Math.max(0, Math.min(SH - vh, band[1] + 3 - cardArt)), ox = (SW - vw)/2;      // (a screen taller than the scene: the scene keeps to the foot)
  const ty = Math.ceil(safeTop*dev.us/k) + 2;
  return {k, vw, vh, ox, oy, card, ty};
}
function cardLayout(W, H, bottom){
  const M = 16, I = START.info || {}, tx = M + 36, aw = W - 2*M, away = awayLine(I), lines = away ? wrap(away, aw) : [];
  const gate = START.gate && START.gate.on, gl = gate ? gateLines(W - 2*M) : [];
  const el = gate && START.gate.error && START.gate.mode !== 'error' ? wrap(START.gate.error, aw) : [];
  let slot = gate ? gl.length*10 + 28 + (el.length ? el.length*10 + 4 : 0) : 26;
  // (iq-m5-223) NEW GAME and SWITCH TO PREVIOUS GUILD below CONTINUE, small and quiet; or the card that confirms one
  const sv = !gate && START.saves, ask = !gate && START.ask && sv ? START.ask : null, aw2 = ask ? askWords(ask.kind, sv.cur, sv.other, ask.second) : null;
  const al = aw2 ? aw2.lines.flatMap(l => wrap(l, aw).concat([''])).slice(0, -1) : [], ae = ask && ask.err ? wrap(ask.err, aw) : [];
  const small = sv && !ask && START.ready ? (I.fresh ? 0 : 1) + (sv.other ? 1 : 0) : 0, ol = sv && sv.other && !ask ? wrap(summaryShort(sv.other), aw) : [];
  if (ask) slot = 14 + al.length*10 + 8 + 24 + 6 + (ae.length ? ae.length*10 + 4 : 0) + 20;
  else slot += small ? 4 + small*20 + ol.length*10 : 0;
  const h = 38 + (ask ? 0 : lines.length*10) + 8 + slot + 14;
  const top = H - (bottom || 0) - 6 - h;
  return {M, tx, aw, lines, gate, gl, el, slot, h, top, bottom: bottom || 0, ask, aw2, al, ae, small, ol};
}
/* how long you were away and where the Company is, in plain words */
function awayLine(I){
  if (!I || I.fresh) return 'A new guild: the founders camp in the old seat in ruins, and the realm waits.';
  const s = Math.max(0, (Date.now() - (I.at || Date.now()))/1000), m = Math.round(s/60), h = Math.round(s/3600), d = Math.round(s/86400);
  const away = s < 90 ? '' : m < 60 ? `Away ${m} minutes. ` : h < 36 ? `Away ${h} hour${h === 1 ? '' : 's'}. ` : `Away ${d} days. `;
  return away + (I.where || '');
}
function gateLines(w){ const G = START.gate; if (!G) return [];
  if (G.hold === 'finding') return ['Finding your guild...'];      // (iq-m5-331: a fresh install waits for the cloud's guild, never a new one meanwhile)
  if (G.hold === 'lost') return wrap('Can\'t reach your save. Connect to the internet to load your guild.', w);
  if (G.mode === 'error') return wrap('No connection. Connect to the internet to sign in.', w);
  if (G.busy) return [G.signingIn ? 'Signing in...' : 'Connecting...'];
  return wrap('Your guild is saved to your account and follows you to any device.', w); }

/* ---- drawing. ctx: the screen (device pixels); ug: the UI canvas (dev.us screen pixels a unit). Returns false when the
   frame was skipped (the cap, or a still frame with nothing new) */
const TC = {c: null}, COMP = {c: null, g: null}, PANEL = {c: null}, NIGHT = {c: null};
const ease = v => { v = Math.max(0, Math.min(1, v)); return v*v*(3 - 2*v); };
const tagMix = (to, q) => '#' + mix(hex(DIM), hex(to), q).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
/* the panel behind the card's words: a translucent dark that fades out over its last few units, no edge (made once a size) */
function softPanel(w, h){ const c = canvasOf(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), F = 9;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const d = Math.min(x + .5, w - x - .5, y + .5, h - y - .5), t = Math.min(1, d/F), a = .32*t*t*(3 - 2*t), i = (y*w + x)*4;
    im.data[i] = 12; im.data[i + 1] = 10; im.data[i + 2] = 22; im.data[i + 3] = Math.round(a*255); }
  g.putImageData(im, 0, 0); return c; }
/* the Unending far off on the dawn's horizon: a slender pale spire banded in gold, its star lit, faint with distance */
function towerOn(g, m){ const x = 24*m, base = 118*m; g.save(); g.globalAlpha = .82;
  for (let y = 0; y < 62; y++){ const w = Math.max(1, Math.round((5 - y/16)*m)), yy = base - y*m; g.fillStyle = y % 10 === 9 ? '#d8b864' : y % 2 ? '#d6cede' : '#c4bcd2'; g.fillRect(x - w, yy, w, m); g.fillStyle = '#a49cb8'; g.fillRect(x, yy, w, m); }
  g.fillStyle = '#fff6d8'; g.fillRect(x - m, base - 64*m, 2*m, 2*m); g.restore(); }
export function drawStart(ctx, ug, dev, safeTop, bottom, dt, now){
  const S = START; buildStep(); holdStep(); const sc = S.sc;
  // (429) every opening begins on the night sky and the gold title, the very picture iOS shows while the app opens, painted
  // at once; the backdrop then comes up out of that night behind the title, which never moves, and the card with it
  S.t += S.still ? 0 : dt; if (S.prev) S.cross = Math.min(1, S.cross + dt/START_TUNE.cross); if (S.cross >= 1) S.prev = null; const dawning = S.prev === 'sky';
  S.cardIn = S.bare ? 0 : S.still || S.exit >= 0 ? 1 : Math.min(1, S.cardIn + (sc || S.t > .3 ? dt/START_TUNE.card : 0));      // (the card waits for no backdrop longer than a moment; its buttons take a tap from the first frame)
  if (S.exit >= 0){ S.exit += dt; if (S.still || S.exit >= START_TUNE.fadeOut){ endStart(); { const A = globalThis.__IQ_AUDIT; if (A) A.topFade = TOP_FADE; }      /* (410) the page's last frame, fade and all, stays on screen till the game's first: the UI audit's "fade not drawn" on the frame the start page closed (save-offline-last, the gate) */ return true; } }
  const p = progress(), ready = startReady(), key = [Math.round(p*31), ready, S.gate && JSON.stringify(S.gate), S.exit >= 0, S.saves ? (S.saves.other ? S.saves.other.at : 1) : 0, S.ask ? [S.ask.kind, S.ask.second, Math.round((S.ask.held || 0)*20), S.ask.busy, S.ask.err].join() : '', ug.canvas.width, ug.canvas.height, sc ? sc.key : '-', (START.info || {}).where, versionWords()].join('|');
  const audit = globalThis.__IQ_AUDIT && globalThis.__IQ_AUDIT.on;      // (the UI audit reads every frame it asks for)
  if (!audit && S.still && S.key === key && S.last >= 0) return false;
  if (!audit && !S.still && S.last >= 0 && now - S.last < Math.max(1000/(ready || dawning ? START_TUNE.fps : START_TUNE.loadFps), (S.cost || 0)*(ready ? 1.5 : dawning ? 3 : 12)) - 2 && S.exit < 0) return false;
  S.last = now; S.key = key; const c0 = performance.now();      // (what a frame costs: while the game loads, the start page takes at most about a thirteenth of the time)
  START.ready = ready;
  const L = layout(dev, ug.canvas.width, ug.canvas.height, safeTop, bottom), {k} = L;
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#07060a'; ctx.fillRect(0, 0, dev.W, dev.H);
  // the layers are laid together on one small canvas at a few screen pixels an art pixel (m, a divisor of k), then that is
  // put on the screen in one go: a full-screen draw a frame, not ten. Nothing solid ever moves (the user, 3 Nov: "why does
  // the ground shift"): the land, buildings, trees, roads and banks stand perfectly still; only what truly moves is drawn
  // moving, in the scenes' live layers (clouds, mist, smoke, water's shimmer, birds, flags, the coach, firelight)
  const m = [3, 2, 1].find(d => k % d === 0), CW = SW*m, CH = SH*m;
  if (!COMP.c || COMP.c.width !== CW || COMP.c.height !== CH){ COMP.c = canvasOf(CW, CH); COMP.g = COMP.c.getContext('2d'); COMP.g.imageSmoothingEnabled = false; }
  const cg = COMP.g;
  const paintScene = (scene, a) => { cg.globalAlpha = a;
    scene.layers.forEach((Ly, i) => { const dx = 0;
      if (Ly.c){ cg.drawImage(Ly.c, dx, 0, CW, CH); const ST = globalThis.__IQ_STILL; if (ST) ST.push([scene.key, i, dx, 0, CW, CH]); }      // (tools/startstill.cjs: where each baked layer is laid, frame by frame, iq-m5-192)
      if (Ly.live){ const c = scene.canv[i], g = c.getContext('2d'); g.clearRect(0, 0, SW, SH); g.imageSmoothingEnabled = false; scene.live(Ly.live, g, S.t + 2, Math.min(.05, dt), S.still, START.info); cg.drawImage(c, dx, 0, CW, CH); } });
    cg.globalAlpha = 1; };
  cg.fillStyle = '#07060a'; cg.fillRect(0, 0, CW, CH);
  if (S.prev && !dawning) paintScene(S.prev, 1);
  if (sc) paintScene(sc, S.prev && !dawning ? S.cross : 1);
  if (sc && sc.id === 'dawn' && S.info && S.info.tower) towerOn(cg, m);      // the Unending on the horizon behind the Quarter, once it has risen (R10, FN-U1)
  // out of the night: the backdrop shows first as the night would light it, then its own light comes up, so a bright day
  // breaks over the hall instead of a pale picture laid through the dark
  if (dawning || !sc){ if (!NIGHT.c || NIGHT.c.width !== L.vw || NIGHT.c.height !== L.vh) NIGHT.c = nightSky(L.vw, L.vh); ctx.drawImage(NIGHT.c, 0, 0, L.vw*k, L.vh*k); }
  if (sc){ if (dawning){ const q = ease((S.cross - .25)/.75); cg.globalCompositeOperation = 'multiply'; cg.fillStyle = css(mix(hex('#34386e'), [255, 255, 255], q)); cg.fillRect(0, 0, CW, CH); cg.globalCompositeOperation = 'source-over'; ctx.globalAlpha = ease(S.cross/.6); }
    ctx.drawImage(COMP.c, Math.round(-L.ox*k), Math.round(-L.oy*k), SW*k, SH*k); ctx.globalAlpha = 1; }
  // the title, struck in the scene's own style, below the top fade
  const style = sc ? sc.title : 'forge', B = titleImage(S.t + START_TUNE.cool, style, sc && sc.flick ? sc.flick(S.t) : 1, S.still);
  if (!TC.c || TC.c.width !== B.w){ TC.c = canvasOf(B.w, B.h); } TC.c.getContext('2d').putImageData(new ImageData(B.d, B.w, B.h), 0, 0);
  const tx = Math.round((L.vw - B.w)/2), ty = L.ty; ctx.drawImage(TC.c, tx*k, ty*k, B.w*k, B.h*k);
  // the card's words read over the scene by a soft local scrim, never a black band (the user, 3 Nov: "the bottom also has
  // that black bar, it should be flushed and fill the entire screen"): a gentle shade that never passes half, and a soft
  // panel behind the words alone; the scene shows through both to the screen's very foot
  const cy = L.card.top*dev.us, gr = ctx.createLinearGradient(0, cy - 50*dev.us, 0, dev.H); gr.addColorStop(0, 'rgba(10,8,18,0)'); gr.addColorStop(.35, 'rgba(10,8,18,.34)'); gr.addColorStop(1, 'rgba(10,8,18,.46)');
  const ca = ease(S.cardIn); ctx.globalAlpha = ca; ctx.fillStyle = gr; ctx.fillRect(0, cy - 50*dev.us, dev.W, dev.H - cy + 50*dev.us);
  { const u = dev.us, pw = Math.round(dev.W/u - 2*(L.card.M - 10)), ph = L.card.h + 22; if (!PANEL.c || PANEL.c.width !== pw || PANEL.c.height !== ph) PANEL.c = softPanel(pw, ph);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(PANEL.c, (L.card.M - 10)*u, cy - 10*u, pw*u, ph*u); ctx.restore(); } ctx.globalAlpha = 1;
  // the card and the words, on the UI canvas
  const A = globalThis.__IQ_AUDIT; if (A){ A.texts.length = 0; A.boxes.length = 0; if (A.fills) A.fills.length = 0; if (A.under) A.under.length = 0; }
  ug.clearRect(0, 0, ug.canvas.width, ug.canvas.height); S.hits = [];
  const W = ug.canvas.width, tagY = Math.round((ty + TITLE.h - 2)*k/dev.us) + 3;
  if (!S.bare){ ug.globalAlpha = ca; card(ug, L.card, W, ready, p); ug.globalAlpha = 1; }      // (bare: the launch screen's picture, tools/openshots.mjs: the card's words differ by save)
  text(ug, 'A GUILD THAT RUNS ITSELF', W/2, tagY, sc && sc.tag ? dawning ? tagMix(sc.tag, ease((S.cross - .5)/.25)) : sc.tag : DIM, 'center');
  ctx.drawImage(ug.canvas, 0, 0, ug.canvas.width*dev.us, ug.canvas.height*dev.us);
  topFade(ctx, dev.W, dev.us);      // the scene eased in under iOS's black status bar, never cut hard against it (the user's point 14, iq-m5-136)
  if (S.exit >= 0){ ctx.fillStyle = `rgba(7,6,10,${Math.min(1, S.exit/START_TUNE.fadeOut).toFixed(3)})`; ctx.fillRect(0, 0, dev.W, dev.H); }
  S.cost = S.cost == null ? performance.now() - c0 : S.cost*.8 + (performance.now() - c0)*.2;
  if (!S.shown){ S.shown = now; START.marks.first = START.marks.first || performance.now(); }
  if (ready && START.marks.ready == null){ START.marks.ready = performance.now(); if (globalThis.__IQ_BOOT && globalThis.__IQ_BOOT.ready == null) globalThis.__IQ_BOOT.ready = START.marks.ready; }      // (tools/startperf.cjs reads these)
  if (ready && auto() && !S.test) startContinue();
  return true;
}
function card(g, C, W, ready, p){
  const S = START, I = S.info || {}, x = C.M, y = C.top;
  const A = globalThis.__IQ_AUDIT; if (A && A.on) A.boxes.push({n: 'plate', x: 0, y: y - 4, w: W, h: g.canvas.height - y + 4});      // the card's ground: its words sit on the scrim
  // the guild's banner, hanging; the name at twice the size, the rank and the realm's date
  const ban = cloth(I.design || {div: 'plain', em: 'quill'}, I.cols || ['#1e2a5a', '#e8b04a'], 13, 15, 'hang'); g.imageSmoothingEnabled = false;
  g.fillStyle = R.wood[2]; g.fillRect(x - 1, y, 30, 2); g.drawImage(ban, x, y + 2, ban.width*2, ban.height*2);
  { const nm = fillGuild('«G»').toUpperCase(); if (C.tx + textWidth(nm)*2 <= W - C.M) big(g, nm, C.tx, y + 3, CREAM); else text(g, nm, C.tx, y + 7, CREAM); }      // a long name at the plain size, never past the card's edge
  const rk = `Rank ${I.rank || 'F'}`, rw = text(g, rk, C.tx, y + 22, GOLD); text(g, dateWord(I.day || 1), C.tx + rw + 8, y + 22, DIM);
  let ly = y + 38;
  if (C.ask){ askCard(g, C, W, x, ly); verPlate(g, W, C); return; }
  for (const l of C.lines){ text(g, l, x, ly, DIM); ly += 10; }
  ly += 8;
  if (C.gate){ const G = S.gate; for (const l of C.gl) { text(g, l, W/2, ly, G.mode === 'error' || G.hold === 'lost' ? RED : DIM, 'center'); ly += 10; }
    if (G.hold === 'finding'){}
    else if (G.mode === 'error' || G.hold === 'lost') button(g, W/2, ly + 2, 'TRY AGAIN', () => G.retry && G.retry());
    else if (!G.busy) button(g, W/2, ly + 2, 'SIGN IN WITH GOOGLE', () => G.signIn && G.signIn());
    C.el.forEach((l, i) => text(g, l, W/2, ly + 32 + i*10, RED, 'center')); }
  else if (ready){ button(g, W/2, ly, I.fresh ? 'BEGIN' : 'CONTINUE', () => startContinue(), true);
    // (iq-m5-223) the two saves: small and quiet below CONTINUE, never while loading, NEW GAME never on a new guild's BEGIN
    let sy = ly + 30; const sv = S.saves;
    if (sv && !I.fresh){ quiet(g, W/2, sy, 'NEW GAME', () => openAsk('new')); sy += 20; }
    if (sv && sv.other){ quiet(g, W/2, sy, 'SWITCH TO PREVIOUS GUILD', () => openAsk('switch')); sy += 20; for (const l of C.ol){ text(g, l, W/2, sy - 4, FAINT, 'center'); sy += 10; } } }
  else { const st = STEPS.find(s => (S.p[s.id] || 0) < 1), bw = C.aw; text(g, st ? st.word : 'Ready', x, ly, DIM);
    g.fillStyle = '#1a1624'; g.fillRect(x, ly + 10, bw, 6); g.fillStyle = '#3a3450'; g.fillRect(x, ly + 10, bw, 1);
    const segs = Math.floor((bw - 2)/6), on = Math.floor(p*segs); for (let i = 0; i < on; i++){ g.fillStyle = i === on - 1 ? '#fff2a8' : i % 2 ? '#d8a83a' : '#f2d266'; g.fillRect(x + 1 + i*6, ly + 12, 5, 3); } }
  verPlate(g, W, C);
}
/* the version at the foot, a plate to tap for a newer build (iq-m5-241, view/update.js): only once the game is in charge of taps */
function verPlate(g, W, C){ const y = g.canvas.height - 16 - (C.bottom || 0), th = globalThis.__IQ_THUMB || 40;
  versionPlate(g, W/2, y, th, START.hits, () => START.onVersion && START.onVersion(), text, textWidth); const z = START.hits[START.hits.length - 1]; z.y = Math.min(z.y, g.canvas.height - (C.bottom || 0) - 2 - z.h); delete z.tip; }      // (its tap kept above the home indicator, grown up from there; no tip on the start page, which draws none)
/* (iq-m5-223) the two saves. A quiet button: the plain letters, a thin frame, no gold */
function quiet(g, cx, y, label, fn){ const tw = textWidth(label), w = Math.max(96, tw + 20), h = 16, x = Math.round(cx - w/2); y = Math.round(y);
  g.fillStyle = 'rgba(20,16,32,.55)'; g.fillRect(x, y, w, h); g.fillStyle = '#4a4262'; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h);
  text(g, label, Math.round(cx - tw/2), y + 4, DIM); START.hits.push({x, y: y - 2, w, h: h + 4, fn}); }
export function openAsk(kind){ if (!START.saves || START.exit >= 0) return; if (kind === 'switch' && !START.saves.other) return; START.ask = {kind, held: 0, busy: false, err: null, second: false}; START.holding = null; }
export const closeAsk = () => { if (START.ask && START.ask.busy) return; START.ask = null; START.holding = null; };
/* the hold: a finger down on the hold button (main.js press) fills it over TWO.hold seconds; lifted early, nothing */
export function holdDown(x, y){ const A = START.ask; if (!A || A.busy) return false; const h = START.hits.find(h => h.hold && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h); if (!h) return false; START.holding = {t0: performance.now()}; return true; }
export function holdUp(){ const was = !!START.holding; START.holding = null; if (START.ask && !START.ask.busy) START.ask.held = 0; return was; }
function holdStep(){ const A = START.ask, H = START.holding; if (!A || !H || A.busy) return; A.held = (performance.now() - H.t0)/1000;
  if (A.held < TWO.hold) return; START.holding = null;
  if (A.kind === 'new' && START.saves && START.saves.other && !A.second){ A.second = true; A.held = 0; A.err = null; return; }      // a guild wiped for good: a second hold (the user, 11 Nov)
  A.busy = true; A.err = null; const held = A.held, wipe = !!A.second;
  Promise.resolve(START.saves && START.saves.go ? START.saves.go(A.kind, held, wipe) : {ok: false, why: 'Nothing was changed.'}).then(r => {
    if (START.ask !== A) return; if (!r || !r.ok){ A.busy = !!(r && r.partial); A.err = (r && r.why) || 'Nothing was changed.'; A.held = 0; } }, e => { if (START.ask !== A) return; A.busy = false; A.held = 0; A.err = 'Nothing was changed: ' + (e && e.message || 'it did not go through') + '.'; }); }
function askCard(g, C, W, x, ly){ const A = START.ask, w2 = C.aw2;
  text(g, w2.title, x, ly, GOLD); ly += 14;
  for (const l of C.al){ if (l) text(g, l, x, ly, CREAM); ly += 10; } ly += 8;
  holdButton(g, W/2, ly, A.busy ? 'KEEPING BOTH SAFE...' : w2.hold, A.busy ? 1 : Math.min(1, (A.held || 0)/TWO.hold)); ly += 30;
  for (const l of C.ae){ text(g, l, W/2, ly, RED, 'center'); ly += 10; } if (C.ae.length) ly += 4;
  if (!A.busy) quiet(g, W/2, ly, 'CANCEL', closeAsk); }
/* the button that confirms: dark until held, the gold filling it from the left as the finger stays down */
function holdButton(g, cx, y, label, f){ const w = Math.max(160, textWidth(label)*2 + 24), x = Math.round(cx - w/2), h = 24; y = Math.round(y);
  g.fillStyle = '#2a1e10'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#3e2c14'; g.fillRect(x, y, w, h); g.fillStyle = '#4e3a1c'; g.fillRect(x + 1, y + 1, w - 2, 9);
  if (f > 0){ g.fillStyle = f >= 1 ? '#a87a24' : '#6e4c14'; g.fillRect(x + 1, y + 1, w - 2, h - 3); g.fillStyle = f >= 1 ? '#d8a83a' : '#8a6420'; g.fillRect(x + 1, y + 1, w - 2, 9); }      // (the face warms as it is held)
  const fw = Math.round((w - 4)*f); g.fillStyle = '#1e160a'; g.fillRect(x + 2, y + h - 4, w - 4, 3); if (fw > 0){ g.fillStyle = '#f2d266'; g.fillRect(x + 2, y + h - 4, fw, 2); g.fillStyle = '#d8a83a'; g.fillRect(x + 2, y + h - 2, fw, 1); }      // the gold filling along its foot over the two seconds
  const tw = textWidth(label)*2; big(g, label, Math.round(x + w/2 - tw/2), y + 5, f > .5 ? '#fffbe0' : CREAM);
  START.hits.push({x, y, w, h, hold: true, fn: () => {}}); }
/* the game's letters at twice the size (the guild's name) */
function big(g, s, x, y, col){ const A = globalThis.__IQ_AUDIT; globalThis.__IQ_AUDIT = null; g.save(); g.translate(x, y); g.scale(2, 2); const w = text(g, s, 0, 0, col); g.restore(); globalThis.__IQ_AUDIT = A;
  if (A && A.on) A.texts.push({str: s, x, y, w: w*2, h: 14, c: g.canvas.width, cv: g.canvas, col: col.toLowerCase(), alpha: 1, seq: A.seq = (A.seq || 0) + 1}); return w*2; }
/* a gold button: a lit top, a shaded foot, a deep edge (no black) */
function button(g, cx, y, label, fn, glow){ const w = Math.max(140, textWidth(label)*2 + 24), x = Math.round(cx - w/2), h = 24; y = Math.round(y);
  g.fillStyle = '#2a1e10'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#6e4c14'; g.fillRect(x, y, w, h); g.fillStyle = '#a87a24'; g.fillRect(x + 1, y + 1, w - 2, h - 3);
  g.fillStyle = '#d8a83a'; g.fillRect(x + 1, y + 1, w - 2, 9); g.fillStyle = '#f2d266'; g.fillRect(x + 1, y + 1, w - 2, 2);
  if (glow && !START.still){ const a = .1 + .08*Math.sin(START.t*2.4); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = '#ffbe5a'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.restore(); }
  const tw = textWidth(label)*2; big(g, label, Math.round(x + w/2 - tw/2), y + 5, '#fffbe0');
  START.hits.push({x, y, w, h, fn}); }
/* let go of everything the start page holds; the game fades in from the dark */
function endStart(){ const info = START.info; if (info && !START.test) setTimeout(() => warmScenes(info), 4000);
  START.on = false; START.fadeIn = START.still ? 0 : START_TUNE.fadeIn; START.sc = null; START.prev = null; START.next = null; START.hits = []; START.exit = -1; TC.c = null; COMP.c = null; COMP.g = null; NIGHT.c = null; START.marks.in = performance.now();
  if (globalThis.__IQ_BOOT) globalThis.__IQ_BOOT.game = performance.now(); }
/* after the game is in: every backdrop this save could call for, built in the browser's idle time and kept, so the next
   launch paints whichever it is at once (none is built while the game is busy: a few milliseconds of idle at a time) */
export function warmScenes(info){
  if (!globalThis.caches || START.warming) return; START.warming = true; const ids = Object.keys(SCENE_KINDS).filter(k => !SCENE_KINDS[k].src); let G = null, id = null, key = null;
  const idle = globalThis.requestIdleCallback || (f => setTimeout(() => f({timeRemaining: () => 6}), 200));
  const next = async () => { while (ids.length){ id = ids.shift(); key = sceneKey(Object.assign({}, info, {scene: id}), id); if (!(await loadCached(key, id))){ G = SCENE_KINDS[id].build(Object.assign({}, info, {warm: true})); return true; } } return false; };
  const work = async dl => { if (START.on){ if (G){ ids.unshift(id); G = null; } idle(work); return; }      // (the start page is up again: it builds what it needs itself; this one begins again after)
    if (!G && !(await next())){ START.warming = false; return; }
    const t0 = performance.now(); while (performance.now() - t0 < Math.min(8, dl.timeRemaining())){ const r = G.next(); if (r.done){ await saveCached(key, id, r.value.parts); G = null; break; } }
    idle(work); };
  idle(work); }
/* the dark the game fades in from after the start page (main.js draws it over the game's first frames) */
export function startFadeIn(ctx, dev, dt){ if (!(START.fadeIn > 0)) return; ctx.fillStyle = `rgba(7,6,10,${Math.min(1, START.fadeIn/START_TUNE.fadeIn).toFixed(3)})`; ctx.fillRect(0, 0, dev.W, dev.H); START.fadeIn = Math.max(0, START.fadeIn - dt); }
/* the UI's scale for a screen this wide, as main.js lays it out (the UI engine's 0.8) */
export const uiScaleOf = W => Math.max(2, Math.round(W/293))*.8;
