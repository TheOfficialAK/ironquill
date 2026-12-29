/* The third batch's small effects where other engines read them (iq-m5-189, sim/pursuits1.js): read-only helpers on
   g.realm.pu, kept in a small module of their own so the vault, the changing world, the prices, the roads, the road
   events and the journey can read them without the life engine's chain of imports. Nothing here draws a random number
   but seeded hashes, so a replay is the same.
     beggarWarn   the Beggar King's children: a rival's scouts at the hall seen a day sooner (sim/vault.js scout)
     militiaTurns a steady Greywater militia stands to fight a Cult raid there with the Company away (sim/changes.js
                  cultRaids; the fight itself is real, sim/callsquads.js townNight, iq-m5-411)
     flourK       the flour saved at Millbrook: bread and supplies a tenth cheaper in Greywater and Highmoor (priceK, life)
     cairnK       the ash-road cairns: the Cinder Reach's roads a little quicker (sim/roads.js roadK)
     roadDangerK  the cairns, the pass log, the fell guides' walk and the Wealdkin's word: dangers on those roads a little
                  rarer (sim/events.js weightOf)
     placesDepart the Company sets out: a thread's lead or a knot-cord reading, a fen tonic, a pilgrim's or the hart's blessing (trip.js) */
import { hashSeed } from './rng.js';
import { REGIONS, regionsAt } from './world.js';
import { isNewLand } from './newlands.js';
import { dayNo, NODES } from './realm.js';

export const PU_TUNE = {
  stones: {safe: .7},
  threads: {visits: 3, cold: .14, way: .5, book: .25, lead: 60},
  beggar: {alms: 1, days: 21, wrong: .2},
  trade: {caught: .2, mem: .03, caughtMax: .4, ship: .15, shipDays: 7, book: .05, fight: .12, lamp: .2, seal: .2},
  cut: {marks: [1, 3, 5], crack: [.3, .2, .1], fee: .6},
  furnace: {walk: .6, brave: .1, cautious: -.1},
  ice: {crack: .1, hook: .1},
  holm: {day: .1, rank: .02, win: .5, front: .1, brave: .05, strong: .05, recruit: .35},
  militia: {steady: 6, max: 10, slack: 7, band: 4, lv: 6, per: 2},
  flour: {days: 5, k: .9, swept: .15},
  hedge: {win: .15, strong: .15, cut: .12},
  drove: {guard: .5, rustlers: .3, beat: .65},
  bee: {day: .07, fall: .08},
  herb: {carry: 2, leech: .25},
  burner: {cell: .3, win: .7, hurt: .3},
  cairn: {spell: 3, days: 10, k: .92, safe: .7},
  pass: {days: 6, safe: .7, slide: .1},
  hearth: {night: .25, recruit: .12, bless: .05, stand: 8},
  tide: {curio: .3, bottle: .12, wet: .2},
  eggs: {slip: .12, ranger: .06, egg: .12},
  // the trailhead hamlets (iq-m5-208, sim/pursuits2.js): Cragfoot's guides, mules and fell lamp; Fernhythe's woodcutters,
  // first loaf and the Wealdkin's moot
  bar: {safe: .75}, snare: {safe: .75}, span: {safe: .75}, herd: {safe: .75},      /* the new places (sim/newplaces.js): the bar book read, the snare lines walked, the end lamp lit, the herd brought down */
  fell: {days: 6, safe: .7, slip: .1, staff: .1},
  mule: {kick: .06, bell: .1},
  lamp: {night: .5, climber: .4, light: .12, flint: .2, recruit: .06},
  felling: {branch: .1, wedge: .1},
  hart: {seen: .12, pious: .08, bless: .05, stamp: .4},
  moot: {days: 6, safe: .75, salve: .5, charm: .15},
  renownCap: 1};
const pu = g => (g && g.realm && g.realm.pu) || null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* the region a point lies in (as sim/services.js regionAt) */
const ALL = Object.entries(REGIONS).filter(([, R]) => !R.land);
export function regionAt(x, y){ let best = 'vellmarch', bd = Infinity; for (const [k, R] of isNewLand(x, y) ? regionsAt(x, y) : ALL){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; }
export const regionOfNode = node => { const p = NODES[node]; return p ? regionAt(p[0], p[1]) : null; };
export const siteRegion = s => s && s.x != null ? regionAt(s.x, s.y) : null;

/* the Beggar King's children watching the roads to the hall: one more day's warning while it lasts */
export const beggarWarn = g => { const B = pu(g) && pu(g).beggar; return B && B.until >= dayNo(g) ? 1 : 0; };
/* Barefold's word (sim/newplaces.js, the cold watch): while it stands the Cult's own raids are known of sooner, its assault
   on the hall by COLD_WORD.hours and its raid on a town by a night; nobody else's */
export const COLD_WORD = {hours: 12};
export const coldWord = g => { const W = pu(g) && pu(g).word; return !!(W && W.until >= dayNo(g)); };
/* the militia's level today: what it was drilled to, slackening a step for each week left alone */
export function militiaLv(g){ const M = pu(g) && pu(g).militia; if (!M) return 0; return Math.max(0, M.lv - Math.floor(Math.max(0, dayNo(g) - M.day)/PU_TUNE.militia.slack)); }
export const militiaSteady = g => militiaLv(g) >= PU_TUNE.militia.steady;
export function militiaTurns(g, placeId){ return placeId === 'town' && militiaLv(g) >= PU_TUNE.militia.steady; }
/* the militia's fighters, by how well drilled it is (no dice: a level from the drill) */
export const militiaLevel = g => PU_TUNE.militia.lv + PU_TUNE.militia.per*militiaLv(g);
/* bread and supplies after the flour was saved: what = a service ('market', 'inn', 'tavern', 'general') or a life activity ('meal', 'market', 'marketday') */
const FLOUR = new Set(['market', 'inn', 'tavern', 'general', 'meal', 'marketday']);
export const flourOn = g => { const F = pu(g) && pu(g).flour; return !!(F && F.until >= dayNo(g)); };
export const flourK = (g, placeId, what) => flourOn(g) && (placeId === 'town' || placeId === 'highmoor') && FLOUR.has(what) ? PU_TUNE.flour.k : 1;
/* the ash-road cairns and the pass log */
export const cairnOn = g => { const C = pu(g) && pu(g).cairn; return !!(C && C.until >= dayNo(g)); };
export const cairnK = (g, a, b, mode) => (mode === 'foot' || mode === 'coach') && cairnOn(g) && regionOfNode(a) === 'cinder' && regionOfNode(b) === 'cinder' ? PU_TUNE.cairn.k : 1;
export const passOn = g => { const P = pu(g) && pu(g).pass; return !!(P && P.until >= dayNo(g)); };
/* the fell guides' walk of the Crag Trail (Cragfoot) and the Wealdkin's word of the watched ways (Fernhythe), iq-m5-208 */
export const fellOn = g => { const F = pu(g) && pu(g).fell; return !!(F && F.until >= dayNo(g)); };
export const mootOn = g => { const M = pu(g) && pu(g).moot; return !!(M && M.until >= dayNo(g)); };
const until = (g, k) => { const F = pu(g)[k]; return !!(F && F.until >= dayNo(g)); };
const MERES_SAFE = .7;      /* the landing lamps trimmed at Halfsteeple (sim/meressigs.js MERES_TUNE.lamps) */
const SOUND_SAFE = .7;      /* the way over the sands marked fresh at Curlew's End (sim/soundsigs.js SOUND_TUNE.brobs) */
export function roadDangerK(g, e, region){ if (!pu(g)) return 1;
  if (region === 'heartland' && until(g, 'bar') && e.danger) return PU_TUNE.bar.safe;
  if (region === 'vellmarch' && until(g, 'snare') && e.danger) return PU_TUNE.snare.safe;
  if (region === 'gloamfen' && until(g, 'span') && e.danger) return PU_TUNE.span.safe;
  if (region === 'fells' && fellOn(g) && (e.danger || e.id === 'frost')) return PU_TUNE.fell.safe;
  if (region === 'deepweald' && mootOn(g) && e.danger) return PU_TUNE.moot.safe;
  if (region === 'frostspine' && passOn(g) && (e.danger || e.id === 'frost')) return PU_TUNE.pass.safe;
  if (region === 'frostspine' && until(g, 'herd') && e.danger) return PU_TUNE.herd.safe;
  if (region === 'cinder' && cairnOn(g) && (e.danger || e.id === 'ashsquall')) return PU_TUNE.cairn.safe;
  if (region === 'sound' && until(g, 'brobs') && e.danger) return SOUND_SAFE;
  if (region === 'meres' && until(g, 'merelamps') && e.danger) return MERES_SAFE;
  if (region === 'downs' && until(g, 'stones') && e.danger) return PU_TUNE.stones.safe;
  return 1; }
/* a thread's lead for a site, a knot-cord reading for a site of the Gloamfen */
export const leadFor = (g, siteId) => { const Ld = pu(g) && pu(g).lead; return !!(Ld && Ld.site === siteId && Ld.until >= dayNo(g)); };
export const cordsFor = (g, site) => !!(pu(g) && pu(g).cords && siteRegion(site) === 'gloamfen');
export const tonics = g => (pu(g) || {}).tonic || 0;
/* the Company sets out on a contract (sim/trip.js, as pastimes' setOut): a thread's lead or a knot-cord reading for this
   site marks its first traps and reads its lair surer (the survey's path, mods.survey); a fen tonic goes with it into the
   fog the visit will meet (wx: sim/trip.js visitWeather); a pilgrim's blessing lifts its spirits. Returns the feed's words */
export function placesDepart(g, site, T, wx){ const R = pu(g); if (!R || !site || !T) return []; const out = [], mods = T.mods || (T.mods = {});
  if (leadFor(g, site.id)){ R.lead = null; mods.survey = true; out.push(`What the rolls of Highmoor told of ${site.name} goes with the Company: its master's ways and its first traps.`); }
  else if (cordsFor(g, site)){ R.cords = null; mods.survey = true; out.push(`The elders of Reedmarsh read the cords for ${site.name}: the Company knows where its first traps lie.`); }
  if (R.tonic > 0 && wx && (wx.k === 'fog' || wx.k === 'mist')){ R.tonic--; mods.tonic = true; out.push('The Company carries a fen tonic into the fog: it will clear their eyes.'); }
  if (R.bless){ R.bless = null; for (const n of T.party || []){ const h = g.heroes[n]; if (h) h.mood = clamp((h.mood || 0) + PU_TUNE.hearth.bless, -1, 1); } out.push('The Company carries the blessing of a pilgrim it brought in off the pass at Coldwater.'); }
  if (R.hart){ R.hart = null; for (const n of T.party || []){ const h = g.heroes[n]; if (h) h.mood = clamp((h.mood || 0) + PU_TUNE.hart.bless, -1, 1); } out.push('The Company carries the blessing of the hart of the Greenway, seen at Fernhythe.'); }
  return out; }
