/* The townsfolk's looks (iq-m5-111, the quest rework): moved here from view/citymap.js so a person looks the same in their
   town and on a card. Each role has its looks; a person takes one of their own sex (sim/life.js sexOf: names fit roles
   now, so a serving lass is drawn as a woman), chosen by a hash of who they are, the same every time. view/portrait.js
   draws the head and shoulders of that look for the cards. View only; no drawing here, so the town's tools load it in node. */
import { hashSeed } from '../sim/rng.js';
import { sexOf } from '../sim/life.js';
import { META } from '../gfx/atlas-meta.js';      // (the north's own people, iq-m5-352: only once they are drawn)
export const LOOK = {guard: ['tf_guard', 'tf_guard_b'], priest: ['tf_priest', 'tf_nun'], smith: ['tf_smith'], forgemaster: ['tf_smith'], miner: ['tf_miner'], docker: ['tf_docker', 'tf_sailor'],
  fishwife: ['tf_fishwife'], noble: ['tf_noble_m', 'tf_noble_f'], steward: ['tf_noble_m'], trader: ['tf_merchant', 'tf_woman_b'], jeweller: ['tf_merchant'], crier: ['tf_merchant'],
  'guild clerk': ['tf_merchant', 'tf_scholar'], scholar: ['tf_scholar'], almoner: ['tf_nun'], player: ['tf_bard'], skald: ['tf_bard'], child: ['tf_child_a', 'tf_child_b'],
  beggar: ['tf_beggar'], farmer: ['tf_farmer'], hermit: ['tf_elder'], innkeeper: ['tf_man_c', 'tf_wench'], barkeep: ['tf_wench', 'tf_man_a'], 'bath keeper': ['tf_wench'],
  armourer: ['tf_smith'], 'journeyman armourer': ['tf_smith'], fitter: ['tf_man_b'], 'spa keeper': ['tf_woman_d'], 'bath attendant': ['tf_wench'], masseuse: ['tf_woman_b'], tailor: ['tf_merchant', 'tf_woman_b'],
  seamstress: ['tf_woman_c', 'tf_woman_a'], baker: ['tf_man_c'], 'baker\'s boy': ['tf_child_a'], moneychanger: ['tf_merchant'], 'counting clerk': ['tf_scholar'], 'head gardener': ['tf_farmer'], groundskeeper: ['tf_farmer', 'tf_man_b'],
  gravedigger: ['tf_man_d'], verger: ['tf_priest'], castellan: ['tf_noble_m'], herald: ['tf_noble_m', 'tf_guard_b'], 'knight of the keep': ['tf_guard'], factor: ['tf_merchant'], fisher: ['tf_sailor'], 'relic-keeper': ['tf_priest', 'tf_nun'], 'moot-marshal': ['tf_guard_b'], groom: ['tf_man_b'], shoemaker: ['tf_elder', 'tf_woman_c'], 'altar-baker': ['tf_man_c', 'tf_woman_a'], founder: ['tf_smith'], striker: ['tf_smith'], 'hearth-keeper': ['tf_wench'],
  'arms master': ['tf_guard'], 'pit fighter': ['tf_man_d'], ostler: ['tf_man_b'], apothecary: ['tf_woman_d', 'tf_elder'], washer: ['tf_woman_c', 'tf_woman_a'], porter: ['tf_man_d', 'tf_docker'], carter: ['tf_man_a', 'tf_man_b']};
export const COMMON = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_elder', 'tf_child_a', 'tf_child_b'];
const FEM = new Set(['tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_noble_f', 'tf_fishwife', 'tf_nun', 'tf_wench', 'tf_courtesan', 'tf_courtesan_b']);
const KIDS = new Set(['tf_child_a', 'tf_child_b']);
/* the look of a person of the town (the same pick as before for anyone whose looks fit them) */
export function folkLook(p){ const h = hashSeed(p.id), looks = LOOK[p.role] || COMMON, sex = sexOf(p.name), child = /child|urchin|boy\b|lass\b/.test(p.role);
  const fit = looks.filter(l => (KIDS.has(l) ? child : !child || looks.every(x => !KIDS.has(x))) && (!sex || KIDS.has(l) || FEM.has(l) === (sex === 'f')));
  const pool = fit.length ? fit : (sex ? COMMON.filter(l => !KIDS.has(l) && l !== 'tf_elder' && FEM.has(l) === (sex === 'f')) : looks);
  return (fit.length && fit.length === looks.length ? looks : pool)[(h >>> 3) % (fit.length && fit.length === looks.length ? looks : pool).length]; }
/* the north's own people (M6.7, iq-m5-352, tools/art/north352.py): in a northern place each person's look is the same
   person in the north's dress (wool, felt and fur, hoods and fur caps, sealskin on the coast): a guard the hold's
   guard, a fisher or a sailor the coast's oilskins, a trapper or a herder their own, a smith, a priest; everyone else a
   northern man, woman, elder or child of their own, by a hash of who they are */
const N_MEN = ['tf_n_man_a', 'tf_n_man_b', 'tf_n_man_c', 'tf_n_man_d'], N_WOMEN = ['tf_n_woman_a', 'tf_n_woman_b', 'tf_n_woman_c', 'tf_n_woman_d'];
export function northLook(p, look){ if (!META.tf_n_man_a) return look; const h = hashSeed('n', p.id), role = p.role || '';
  if (/trap|fur/.test(role)) return 'tf_n_trapper'; if (/herd|deer|drover/.test(role)) return 'tf_n_herder';
  if (/^tf_guard/.test(look)) return 'tf_n_guard'; if (/^tf_(sailor|docker)$/.test(look) || /fisher|whaler|boat/.test(role)) return 'tf_n_fisher';
  if (look === 'tf_smith') return 'tf_n_smith'; if (look === 'tf_priest') return 'tf_n_priest'; if (look === 'tf_elder' || look === 'tf_beggar') return 'tf_n_elder';
  if (KIDS.has(look)) return h % 2 ? 'tf_n_child_a' : 'tf_n_child_b';
  return FEM.has(look) ? N_WOMEN[(h >>> 2) % 4] : N_MEN[(h >>> 2) % 4]; }
