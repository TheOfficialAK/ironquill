// The lasting line under a town's and a camp's card (a dungeon stirring, a raid under way) clear of everything round it (26 Dec,
// 437's phone audit: over Highmoor it lay on a great beast's decision card, on the notice of heroes riding out, and held the
// card's own buttons under a thumb's size). The real HUD drawn on a small canvas in a process of its own, on the iPhone 16 Pro's
// and the Pro Max's sizes, with short and long names: every button keeps its 40 px, the decision card and whatever comes
// after stand below the line. Its canary: the line laid where it first was.
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { F as LF, ROOT } from './lib.mjs';
const ME = fileURLToPath(import.meta.url), A = 'the lasting line clear of cards and buttons', imp = f => import(ROOT + '/src/' + f);
async function child(old){ await import('./canvaslite.mjs'); globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 0); globalThis.localStorage = globalThis.localStorage || {getItem: () => null, setItem(){}, removeItem(){}};
  await imp('sim/run.js'); await imp('sim/guild.js'); const {player} = await import('./sim.mjs'), {Hud} = await imp('view/hud.js'), TS = await imp('view/tapslop.js'), MR = await imp('sim/monraid.js'), RE = await imp('sim/realm.js'), BE = await imp('sim/beasts.js'), VA = await imp('sim/vault.js'), CO = await imp('sim/company.js');
  const {g: G} = await player(4100), out = [], M = (CO.fixCompany && CO.fixCompany(G), G.company = G.company || {members: Object.keys(G.heroes)}).members.slice(0, 4), s = RE.SITES.find(z => !z.dyn && !z.north && z.grade === 2 && z.node), V = VA.fixVault(G), Mo = MR.fixMon(G), B = BE.fixBeasts(G); let n = 0;
  G.realm.rank = 'C'; G.gold = 9000; G.realm.sites[s.id] = {state: 'charted'}; G.realm.trip = {phase: 'home', place: 'highmoor', party: M, carry: [], stand: {}, arrived: G.clock, readyAt: G.clock + 3000, why: '', events: [], mods: {}};
  for (const [phone, W0, H0, us] of [['iPhone 16 Pro', 402, 874, 3.2], ['iPhone 16 Pro Max', 440, 956, 4]]) for (const long of [0, 1]) for (const mode of ['town', 'camp']) for (const what of ['stir', 'card', 'raid']){
    const u = us/3, W = Math.ceil(W0*3/us), H = Math.ceil(H0*3/us), h = new Hud(), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.strokeRect = g.strokeRect || (() => {});
    Object.assign(h, {guild: G, cssPx: u, bottom: Math.round(34/u), mode, tagHits: []}); h.modal = mode === 'town' ? {k: 'town', place: 'highmoor'} : {k: 'camp'}; if (old) h.barUnder = function(g, W){ this.raidNow(g, 4, this.headerB + 4, W - 8); return 0; };
    G.realm.camp = mode === 'camp' ? {id: 'camp:highmoor', place: 'highmoor', at: G.clock, last: G.clock, paidDay: 0, setup: 0, daily: 0, stash: [], by: 'player', pt: [0, 0], msgDay: 0, on: true} : null; V.plan = null; B.ask = null;
    V.live = what === 'raid' ? {name: long ? 'The Company of the Black Lanterns and Sons' : 'Red Hand', by: 'x', cols: ['#a00']} : null; Mo.stir = what === 'raid' ? null : {site: s.id, name: long ? 'The Far Drowned Undercroft of Saint Orrin the Lesser' : s.name, day: 1, from: G.clock, at: G.clock + 95*RE.HOUR};
    if (what === 'card'){ B.ask = {id: 991, hours: 9, def: 'alone', why: 'the Company is fit', at: G.clock, until: G.clock + 9e9}; B.list = [{id: 991, kind: 'mirecoil', tier: 'lesser', born: 1, region: 'gloamfen', since: 1, stay: 14, next: 9, phase: 'roam', near: 'reedmarsh', from: [0, 0], to: [0, 0], t0: 0, t1: 0, trail: [], burned: [], learned: 1, remember: 0, tries: 1, offered: 0, claim: 950}]; }
    h.draw(g, null, W, H, Math.round(62/u), null); n++; const at = `${phone}, a ${mode}, ${what}${long ? ', long names' : ''}`, bar = h.hits.find(q => q.tip === 'monStir' || q.tip === 'raids'), card = h.hits.find(q => q.tip === 'greatBeast');
    if (!bar){ out.push(`${at}: no line is drawn.`); continue; } if (mode === 'town' && what === 'card' && !card) out.push(`${at}: the case has no decision card.`);
    if (card && card.y < bar.y + bar.h + 6) out.push(`${at}: the decision card starts at ${card.y}, the line ends at ${bar.y + bar.h}.`); if (h.headerB < bar.y + bar.h) out.push(`${at}: what comes after the card starts at ${h.headerB}, over the line (to ${bar.y + bar.h}).`);
    for (const z of TS.tapRects(h.hits, W, H, u)){ const q = z.hit, m = Math.round(Math.min(z.w, z.h)*u); if (!q.fig && q.x >= 0 && q.y >= 0 && q.x + q.w <= W && q.y + q.h <= H && m < (q.w >= .6*W ? TS.TAP.row : TS.TAP.fail)) out.push(`${at}: a button (${q.tip}) taps ${m} CSS px.`); } }
  console.log('@@' + JSON.stringify({n, out})); }
const run = old => JSON.parse(execFileSync(process.execPath, [ME, '--child', old ? 'old' : ''], {encoding: 'utf8', timeout: 240000, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26}).split('@@')[1]);
export async function check(){ const R = run(false); return R.out.map(t => LF('error', A, t, 'src/view/hud.js')).concat(LF('info', A, `${R.n} screens drawn.`, 'src/view/hud.js')); }
export async function canary(){ const R = run(true); return R.out.some(t => /a town, card.*no line is drawn/.test(t)) && R.out.some(t => /over the line/.test(t)) ? [] : [LF('error', 'canary', 'The line laid over the decision card was not caught.', 'tools/police/stirline437.mjs')]; }
if (process.argv[1] === ME && process.argv[2] === '--child') await child(process.argv[3] === 'old');
