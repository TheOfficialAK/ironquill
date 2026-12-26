// A dungeon's page with everything on it (27 Dec, 438's phone audit: on the Pro Max's size a stirring dungeon's buttons
// with WHO COMES WITH YOU ran down onto the page's foot, under a thumb's size). The real HUD drawn on a small canvas in a
// process of its own, on the iPhone 16 Pro's and the Pro Max's sizes, every southern dungeon up to Grade IV stirring, with its set
// known, grown and quiet: no button lies on another or on the foot, every one a thumb's size, its words whole. Its canary: the
// buttons never laid two abreast.
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { F as LF, ROOT } from './lib.mjs';
const ME = fileURLToPath(import.meta.url), A = 'a crowded dungeon page', imp = f => import(ROOT + '/src/' + f), TIPS = new Set(['bringAlong', 'guildRaid', 'setShow', 'stirSquad', 'hordeCall', 'showOnMap']);
async function child(old){ await import('./canvaslite.mjs'); globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0); globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}, removeItem(){}};
  const proto = Object.getPrototypeOf(document.createElement('canvas').getContext('2d')); proto.setLineDash = proto.setLineDash || (() => {}); proto.strokeRect = proto.strokeRect || (() => {});
  await imp('sim/run.js'); await imp('sim/guild.js'); const {player} = await import('./sim.mjs'), {Hud} = await imp('view/hud.js'), TS = await imp('view/tapslop.js'), MR = await imp('sim/monraid.js'), RE = await imp('sim/realm.js'), CO = await imp('sim/company.js'), SQ = await imp('sim/sets.js'), {SETS} = await imp('sim/setdata.js'), {textWidth, wrap} = await imp('gfx/font.js'), TB = await imp('sim/takeback.js'), VB = await imp('view/takeback.js');
  const TR = await imp('sim/trip.js'); const {g: G} = await player(4100), out = []; CO.fixCompany(G); G.realm.rank = 'S'; const S = SQ.fixSets(G), Mo = MR.fixMon(G), day = RE.dayNo(G); let n = 0, most = 0;
  for (const id of Object.keys(SETS)){ S.seals[id] = 1; SQ.openQuest(G, id, 'found'); }
  { const C = new Set(G.company.members); let i = 0; for (const [k, z] of Object.entries(G.heroes)) if (!C.has(k) && i++ % 4) z.injuredUntil = G.clock + 9*RE.DAY; }
  G.realm.trip = {phase: 'home', place: 'highmoor', party: G.company.members.slice(0, 4), carry: [], stand: {}, arrived: G.clock, readyAt: G.clock + 3000, why: '', events: [], mods: {}};
  for (const home of [false, true]) for (const s of RE.SITES.filter(z => !z.dyn && !z.north && z.node && z.grade <= 4)) for (const [phone, W0, H0, us] of [['iPhone 16 Pro', 402, 874, 3.2], ['iPhone 16 Pro Max', 440, 956, 4]]){
    G.realm.sites[s.id] = {state: 'charted', cleared: day - 90, grown: 3, quietUntil: G.clock + 3*RE.DAY}; Mo.stir = {site: s.id, name: s.name, day: 1, from: G.clock, at: G.clock + 3*RE.DAY}; delete G.realm.coCall; if (home){ Mo.stir.co = true; TR.callCompanyHome(G, G.clock + 3*RE.DAY); }      /* (the Company called home for it: THE COMPANY IS CALLED HOME and its words under the buttons, 439) */
    const u = us/3, W = Math.ceil(W0*3/us), H = Math.ceil(H0*3/us), h = new Hud(), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    Object.assign(h, {guild: G, cssPx: u, bottom: Math.round(34/u), mode: 'realm', tagHits: []}); h.modal = {k: 'site', id: s.id}; if (old) Object.defineProperty(h, 'sheetFull', {get: () => 1e9, set(){}});
    h.draw(g, null, W, H, Math.round(62/u), null); n++; const B = h.hits.filter(q => TIPS.has(q.tip) && q.h === 20), foot = Math.min(...h.hits.filter(q => q.w > .8*W && q.h > 20 && q.h < 34 && q.y > H/2).map(q => q.y)), at = `${phone}, ${s.id}${home ? ', called home' : ''}`; if (home && !h.hits.some(q => q.tip === 'hordeCall' && q.w > .8*W - 40)) out.push(`${at}: no way back from the call drawn.`); if (home){ const q = h.hits.find(z => z.tip === 'hordeCall'), U = TB.companyBack(G), low = q && U ? q.y + 26 + wrap(VB.backWords(U), q.w - 8).length*10 : 0; if (low > foot) out.push(`${at}: the way back's words run onto the page's foot (${low}, the foot at ${foot}).`); } most = Math.max(most, B.length);
    if (!B.length){ out.push(`${at}: no buttons drawn.`); continue; }
    for (const q of B) if (q.y + q.h > foot) out.push(`${at}: ${q.tip} lies on the page's foot (${q.y + q.h}, the foot at ${foot}).`);
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) if (B[i].x < B[j].x + B[j].w && B[j].x < B[i].x + B[i].w && B[i].y < B[j].y + 20 && B[j].y < B[i].y + 20) out.push(`${at}: ${B[i].tip} lies on ${B[j].tip}.`);
    for (const z of TS.tapRects(h.hits, W, H, u)) if (TIPS.has(z.hit.tip) && z.hit.h === 20){ const m = Math.round(Math.min(z.w, z.h)*u); if (m < TS.TAP.fail) out.push(`${at}: ${z.hit.tip} taps ${m} CSS px.`); }
    for (const t of ['KEEP THE COMPANY HOME', 'COMPANY: GO HERE NEXT', 'WITH YOU: TWO PARTIES']) if (textWidth(t) > Math.min(...B.map(q => q.w)) - 6) out.push(`${at}: "${t}" does not fit its button.`); }
  if (most < 5) out.push(`The fullest page has ${most} of the buttons: the case is not a crowded one.`);
  console.log('@@' + JSON.stringify({n, most, out})); }
const run = old => JSON.parse(execFileSync(process.execPath, [ME, '--child', old ? 'old' : ''], {encoding: 'utf8', timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26}).split('@@')[1]);
export async function check(){ const R = run(false); return R.out.map(t => LF('error', A, t, 'src/view/hud.js')).concat(LF('info', A, `${R.n} pages drawn, the fullest with ${R.most} buttons.`, 'src/view/hud.js')); }
export async function canary(){ const R = run(true); return R.out.some(t => /foot|taps/.test(t)) ? [] : [LF('error', 'canary', 'Buttons run onto the page\'s foot were not caught.', 'tools/police/dunpage438.mjs')]; }
if (process.argv[1] === ME && process.argv[2] === '--child') await child(process.argv[3] === 'old');
