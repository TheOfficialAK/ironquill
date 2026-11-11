// What waits for you (iq-m5-184, the UI redesign's build 4, B1; the user signed off the proposal on 7 Nov, "ok, all as
// proposed": a dot on the tab and the chip where something waits, the tab's card leading with one line and its button).
// src/view/waits.js holds the one list; this check (data layer, "what waits for you"):
//   fails  a kind owned by a tab not on the tab bar; a dot that draws a number or any word (a dot is a dot, never a count);
//          a line that breaks a word rule (counts of rooms, floors or quest steps among them); a wait without a button
//          or a sheet the table does not know; a dot that does not come when its thing waits, or does not clear when it
//          is dealt with (a request answered, a room started or out of reach, a path chosen, the haul's card put away, an
//          urgent notice read, an offered quest once the quest book is opened); the tip 'waits' without a HOW
// Run on its own: node tools/police/waits.mjs
import { F, read } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], at = 'src/view/waits.js';
  if (typeof globalThis.localStorage === 'undefined'){ const M = new Map(); globalThis.localStorage = {getItem: k => M.has(k) ? M.get(k) : null, setItem: (k, v) => M.set(k, String(v)), removeItem: k => M.delete(k)}; }
  if (typeof globalThis.Image === 'undefined') globalThis.Image = class {};
  const W = await imp('src/view/waits.js'), S = await imp('src/view/sheets.js'), LG = await imp('tools/police/language.mjs'), T = await imp('src/view/tips.js');
  W.forgetSeen();
  for (const [id, K] of Object.entries(W.KINDS)){ if (!S.TABS.includes(K.tab)) out.push(F('error', 'waits', `The wait '${id}' is owned by '${K.tab}', not a tab on the tab bar.`, at)); }
  // the dot: shapes only
  { const src = read(at), a = src.indexOf('export function drawDot'), b = src.indexOf('\n', src.indexOf('A.dots', a)); const body = src.slice(a, b);
    if (/\bT\(|fillText|String\(|toLocaleString|\.length/.test(body)) out.push(F('error', 'waits', 'The dot draws words or a number: a dot is a dot, never a count.', at + ' drawDot')); }
  { const t = T.tipOf('waits'); if (!t || !t.how) out.push(F('error', 'waits', 'The tip for what waits has no HOW.', 'src/view/tips.js waits')); }
  // a guild, and each kind brought about and dealt with
  const GU = await imp('src/sim/guild.js'), RE = await imp('src/sim/realm.js'), TW = await imp('src/sim/town.js'), SC = await imp('src/sim/subclasses.js');
  const G = GU.newGuild(); G.clock = G.clock || 3*RE.HOUR*24;
  const ids = o => W.waitsOf(G, o).map(w => w.id), check = (what, cond) => { if (!cond) out.push(F('error', 'waits', what, at)); };
  const all = [], keep = o => { const L = W.waitsOf(G, o); all.push(...L); return L; };
  check('With nothing waiting, nothing shows.', !keep({}).some(w => ['request', 'raise', 'haul', 'path', 'urgent'].includes(w.id)));
  // a rival's request: shown, gone when answered
  G.realm.request = {name: 'The Ashen Pact', until: G.clock + 6*RE.HOUR, site: RE.SITES[0].id}; check('A rival\'s request does not show on GUILD.', keep({}).some(w => w.id === 'request' && w.tab === 'guild'));
  G.realm.request = null; check('A rival\'s request answered still shows.', !ids({}).includes('request'));
  // a room to raise: shown while it can be, gone when it cannot
  check('A room that can be raised does not show on HALL.', keep({raise: {id: 'forge', text: 'The Forge can be raised now: the gold is in hand.'}}).some(w => w.id === 'raise' && w.tab === 'hall' && w.chip === 'BUILD'));
  check('A room no longer to be raised still shows.', !ids({raise: null}).includes('raise'));
  // the haul: while its card waits
  check('A contract\'s haul waiting does not show on COMPANY.', keep({haul: {name: 'Hollow Oak Tomb', seed: 7}}).some(w => w.id === 'haul' && w.tab === 'company'));
  check('A haul read still shows.', !ids({}).includes('haul'));
  // a path to choose: gone once chosen
  { const n = Object.keys(G.heroes)[0], h = G.heroes[n], lv = h.lv, sub = h.sub; h.lv = Math.max(10, h.lv || 1); delete h.sub;
    check('A hero able to choose a path does not show on HEROES.', !SC.subReady(h) || keep({}).some(w => w.id === 'path' && w.tab === 'heroes' && w.open && w.open.k === 'ghero'));
    const two = (SC.SUBS_OF[h.cls] || [])[0]; if (two) SC.takeSub(h, two); check('A path chosen still shows.', !ids({}).includes('path'));
    h.lv = lv; if (sub) h.sub = sub; else delete h.sub; }
  // an urgent notice: shown, gone once read, and gone when it comes down
  { const Tn = TW.fixTown(G), site = RE.SITES.find(s => s.grade === 1) || RE.SITES[0]; Tn.urgent = {site: site.id, until: G.clock + 2*RE.DAY, why: 'Hurry.'};
    const L = keep({}), U = L.find(w => w.id === 'urgent'); check('An urgent notice does not show on GUILD with a dot on NOTICES.', U && U.tab === 'guild' && U.chip === 'NOTICES');
    if (U){ W.markSeen([U.key]); check('An urgent notice read still shows.', !ids({}).includes('urgent')); }
    W.forgetSeen(); Tn.urgent = null; check('An urgent notice come down still shows.', !ids({}).includes('urgent')); }
  // an offered quest: in a guild played on, once one is offered; gone once the quest book is opened
  { const { player } = await imp('tools/police/sim.mjs'); let O = null, P = null;
    for (const sd of [5150, 5151, 5153]){ P = await player(sd);      // (a guild that happens to be offered nothing in its first 20 days tries the next: the case is the dot, not how often quests come; iq-m5-252)
      for (let h = 0; h < 24*20 && !O; h++){ P.advance(RE.HOUR); if (h % 6 === 0) O = W.waitsOf(P.g, {}).find(w => w.id === 'offer'); } if (O) break; }
    if (!O) out.push(setupFail('waits', 'No quest was offered in 20 days of play (seeds 5150, 5151, 5153): the offered quest\'s dot was not tried.', at));
    else { all.push(O); check('An offered quest has no QUESTS button.', O.open && O.open.k === 'quests' && O.chip === 'QUESTS');
      W.markSeen(O.keys || [O.key]); check('An offered quest still shows once the quest book was opened.', !W.waitsOf(P.g, {}).some(w => w.id === 'offer' && (O.keys || []).includes(w.key))); } }
  W.forgetSeen();
  // every wait: a button, a known sheet, its words clean
  for (const w of all){ if (!w.btn) out.push(F('error', 'waits', `The wait '${w.id}' has no button.`, at));
    if (w.open && !S.SHEETS[w.open.k]) out.push(F('error', 'waits', `The wait '${w.id}' opens '${w.open.k}', which the table of sheets does not know.`, at));
    if (!w.open && !['haul', 'beyond'].includes(w.act)) out.push(F('error', 'waits', `The wait '${w.id}' neither opens a sheet nor acts.`, at));
    for (const R of LG.wordFaults(w.text)) if (R.sev === 'error') out.push(F('error', 'waits', `The line for '${w.id}' ${R.says}: "${w.text}"`, at)); }
  out.push(F('info', 'waits', `What waits: ${Object.keys(W.KINDS).length} kinds (${Object.entries(W.KINDS).map(([k, K]) => `${k} on ${K.tab}`).join(', ')}); ${all.length} brought about and dealt with; each dot cleared.`, at));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`) data().then(r => { for (const f of r) console.log(f.sev.padEnd(5), f.text); process.exit(r.some(f => f.sev === 'error') ? 1 : 0); });
