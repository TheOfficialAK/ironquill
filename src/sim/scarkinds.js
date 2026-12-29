/* What kind of blow it was, for the mark it leaves (the user, 29 Dec: "this ties into skills being visually detailed yes"):
   fire chars, frost rimes and is gone within the day, lightning splits and leaves a branching burn, a weight craters, shadow
   withers, holy light leaves a pale ring where things grow, poison eats, steel gouges, wind sweeps bare, the arcane cracks a
   floor like glass. Read from what truly landed: a hero's skill by its id (the same element as its look, view/spellbook.js,
   held by tools/police/scars460.mjs), a foe's by its move and its own element. Data only; nothing in a fight reads it. */
export const MARK = ['earth', 'fire', 'frost', 'storm', 'shadow', 'holy', 'poison', 'steel', 'wind', 'arcane'];
/* the heroes' skills that strike hard enough to mark a place */
const BY = {earth: 'k_quake k_titan b_quake b_skyfall em_sky s_charge s_crash', fire: 'm_storm m_sky s_wave s_quake s_burn s_drum s_trial s_press x_heaven cr_skyrend cr_sunfall', frost: 'm_nova m_tomb w_gauntbind s_lance s_chill s_winter x_prison cr_heartfrost', storm: 'm_shatterfall m_arc s_thunder',
  shadow: 'm_unmake m_bsun w_void w_doom w_eclipse w_harvest w_rain w_fury r_hollow g_reaper g_twins s_ruin cr_doom x_fiendpyre', holy: 'c_judge p_storm p_consec p_hammer p_hammers p_verdict p_sunlance p_mythbane s_judge s_wrath s_smite g_king cr_judgement', poison: 'w_plague s_rot s_venom s_exec g_lotus x_lotus',
  steel: 'k_whirl k_wbreak b_whirl b_cleave b_skull b_gore r_rain r_volley s_storm s_caltrops', wind: 'r_falcon s_hawk v_finale', arcane: 'r_starfall m_starbind v_requiem s_imps s_alpha cr_stars'};
export const SKILL_MARK = new Map(); MARK.forEach((m, i) => { for (const s of BY[m].split(' ')) SKILL_MARK.set(s, i); });
/* those that split the ground itself: the floor opens along the blow, in whatever else its kind leaves there. Their mark is SPLIT more than their kind */
export const SPLIT = 10, SPLITS = 'k_quake k_titan b_quake b_skyfall b_cleave em_sky s_charge s_crash s_quake s_drum x_heaven cr_skyrend p_hammer p_hammers p_mythbane s_smite'.split(' ');
for (const s of SPLITS) SKILL_MARK.set(s, SPLIT + SKILL_MARK.get(s));
export const kindOf = m => (m | 0) % SPLIT, faded = (q, days) => { const m = (q || 0) % HOW, w = Math.floor((q || 0)/HOW); return (days < FADE[kindOf(m)] ? m : m >= SPLIT ? SPLIT : 0) + HOW*w; };      /* (the rime melts, the split stays) */
/* how many days each shows on what it marked (a mark on the bare floor is gone with it); what broke is mended in its own time. earth and fire keep the thing's own days */
export const FADE = [Infinity, Infinity, 1, 30, 14, 12, 21, 45, 2, 4];
const EL = {fire: 1, frost: 2, storm: 3, shadow: 4, void: 4, blood: 7, poison: 6, holy: 5, arcane: 9}, MOVES = [[/fire|flame|ember|pyre|hell/, 1], [/^breath$|frost|rime|ice/, 2], [/bolt|storm|arc/, 3], [/spore|venom|poison|rot|web/, 6], [/hands|hex|shadow|void|gloom/, 4], [/lash|sweep|claw/, 7]];
/* a foe's own: its element's, else its move's */
export const foeMark = (f, fx) => { const m = MOVES.find(q => q[0].test(fx || '')); return f && EL[f.el] || (m ? m[1] : 0); };
/* how the blow came, kept with its mark so the mark is that blow's and no other's, the same when they come back (view/blowmarks.js
   makes it): the way it went from whoever struck (none for one that fell or went off round them), how hard it hit, its shape
   (0 round, 1 thrown, 2 a sweep, 3 a bolt) and a seed. One number, saved above the kind: kind + 20 times this */
export const HOW = 20, SWEEPS = new Set('k_whirl b_whirl k_wbreak b_cleave b_skull w_harvest g_reaper g_twins s_exec s_wave'.split(' ')), BOLTS = new Set('m_arc s_thunder m_unmake p_sunlance s_lance r_hollow'.split(' '));
export const shapeOf = (sid, m, way) => sid === 'r_volley' || sid === 'r_rain' ? 0 : SWEEPS.has(sid) ? 2 : BOLTS.has(sid) || way && kindOf(m) === 3 ? 3 : way ? 1 : 0;
export const howOf = (way, pow, shape, seed) => { const a = way && (way[0] || way[1]) ? 1 + (Math.round(Math.atan2(way[1], way[0])/(Math.PI/8)) + 16) % 16 : 0; return a + 17*(Math.max(0, Math.min(7, Math.round(pow*7))) + 8*((a || shape === 2 ? shape : 0) + 4*(1 + seed % 1023))); };
/* read again; one saved before blows kept theirs is given its own by its place */
export const readHow = (w, seed) => w ? {dir: w % 17 ? (w % 17 - 1)*Math.PI/8 : null, pow: Math.floor(w/17) % 8/7, shape: Math.floor(w/136) % 4, seed: Math.floor(w/544)} : {dir: null, pow: .6, shape: 0, seed: 1 + seed % 1023};
