/* Scholars and cartographers (Treasury II, K1, iq-m5-046; the spec docs/m5-treasury-spec.md). From rank D.
     a study       scholars of the Highmoor college study one family of monsters for 12 days (8 with the guild's
                   library wing): the Bestiary gains a tenth of what the family's next tier asks, once a family a tier,
                   and never crosses a tier by itself (the kills, the roles and the champions still make a chapter);
     a survey      a cartographer travels to a charted site (the real roads, sim/travel.js) and spends three days
                   mapping it: for 45 days from then, contracts there know the first two traps of each floor
                   (trip.mods.survey, sim/run.js) and the Steward reads the odds at the lair door surer (+8%).
   The overlap rules: the Map Room charts which sites the guild knows of (a survey needs a charted site); the archive
   keeps the boss lore heroes learn in a fight; a fortune-teller's warning and a survey mark the same traps without
   counting twice; the summary model (time away) reads a survey too (round 6, 31 Oct: SURVEY_AWAY in sim/away.js, via
   contractOpts' survey), so a survey bought before you leave still counts. No renown, no levels.
   State: g.realm.tre.studies = {family: {tier, start, until, done, by}}; g.realm.tre.surveys = {site: {start, ready,
   until, by}}. No dice. */
import { whole } from './numfmt.js';
import { HOUR, dayNo, SITES, siteById, roman } from './realm.js';
import { FAMILIES, BEST_TIERS } from './monsters.js';
import { pathBetween, legHours } from './company.js';
import { wingOn, WING_TUNE } from './wings.js';
import { trePrice, trePay, treFeed, treNote, stewardMay, stewardActed, treOpen, fixTreasury, mayBack, letBe, LET_BE } from './treasury.js';

export const SCHOLAR_TUNE = {study: {base: 8000, days: 12, share: .1}, survey: {base: 3000, perGrade: 1000, work: 3, days: 45, door: 1.08, traps: 2}};
const nowHour = g => Math.floor((g.clock || 0) / HOUR);
const money = v => whole(v);
const tierOf = n => BEST_TIERS.filter(t => n >= t.kills).length;
const fixS = g => { const T = fixTreasury(g); if (!T) return {studies: {}, surveys: {}}; if (!T.studies) T.studies = {}; if (!T.surveys) T.surveys = {}; return T; };
/* ---------------------------------------------------------------- studies */
const killsOf = (g, fam) => (((g.bestiary || {}).kills) || {})[fam] || 0;
export const studyCost = (g, fam) => trePrice(g, SCHOLAR_TUNE.study.base*(1 + tierOf(killsOf(g, fam))), wingOn(g, 'library') ? WING_TUNE.study.cost : 1, 500);
export const studyDays = g => Math.round(SCHOLAR_TUNE.study.days*(wingOn(g, 'library') ? WING_TUNE.study.days : 1));
/* what a study of a family would add now (0: nothing to add) */
export function studyGain(g, fam){ const k = killsOf(g, fam), t = tierOf(k); if (t >= BEST_TIERS.length) return 0; const next = BEST_TIERS[t].kills; return Math.max(0, Math.min(Math.round(next*SCHOLAR_TUNE.study.share), next - 1 - k)); }
export const studyNow = (g, fam) => { const S = fixS(g).studies[fam]; return S && S.done == null ? S : null; };
export function whyNotStudy(g, fam){
  if (!treOpen(g, 'scholars')) return 'The scholars work for guilds of rank D and up.'; if (!FAMILIES[fam]) return 'No such family.';
  if (Object.values(fixS(g).studies).some(s => s.done == null)) return 'The scholars are at work on a study already.';
  const S = fixS(g).studies[fam]; if (S && S.tier === tierOf(killsOf(g, fam))) return 'Studied already at this tier: the next tier is the guild\'s to earn.';
  if (!studyGain(g, fam)) return 'Nothing more for scholars to add until the next tier.'; if ((g.gold || 0) < studyCost(g, fam)) return 'Not enough gold.'; return null;
}
export function orderStudy(g, fam, by){
  const why = by === 'steward' && letBe(g, 'study:' + fam) ? LET_BE : whyNotStudy(g, fam); if (why) return why; const cost = studyCost(g, fam), H = nowHour(g), days = studyDays(g);
  trePay(g, cost, 'scholars', `A study of ${FAMILIES[fam].plural}`);
  fixS(g).studies[fam] = {tier: tierOf(killsOf(g, fam)), start: H, until: H + days*24, done: null, by, cost, back: mayBack(g)};
  treFeed(g, `${by === 'steward' ? 'The Steward pays' : 'The guild pays'} the scholars of the Highmoor college ${money(cost)} gold to study the ${FAMILIES[fam].plural}: about ${days} days of reading, dissecting and arguing${wingOn(g, 'library') ? ', in the guild\'s own library' : ''}.`, {good: true});
  return null;
}
/* ---------------------------------------------------------------- surveys */
export const surveyCost = (g, siteId) => { const s = siteById(siteId); return trePrice(g, SCHOLAR_TUNE.survey.base + SCHOLAR_TUNE.survey.perGrade*((s && s.grade) || 1), 1, 300); };
export const surveyOf = (g, siteId) => fixS(g).surveys[siteId] || null;
/* a survey ready and still good: contracts there know the traps and the lair door's odds better */
export const surveyOn = (g, siteId) => { const S = (((g.realm || {}).tre || {}).surveys || {})[siteId]; const H = nowHour(g); return !!(S && H >= S.ready && H < S.until); };
export const surveySites = g => SITES.filter(s => !s.gone && g.realm.sites[s.id] && g.realm.sites[s.id].state === 'charted');
export function whyNotSurvey(g, siteId){
  if (!treOpen(g, 'scholars')) return 'The cartographers work for guilds of rank D and up.'; const s = siteById(siteId);
  if (!s || s.gone) return 'No such site.'; if (!(g.realm.sites[siteId] && g.realm.sites[siteId].state === 'charted')) return 'The Map Room must chart it first.';
  const S = surveyOf(g, siteId); if (S && nowHour(g) < S.until) return S.ready > nowHour(g) ? 'The cartographer is on the way or at work there.' : 'Its survey is still good.';
  if ((g.gold || 0) < surveyCost(g, siteId)) return 'Not enough gold.'; return null;
}
export function orderSurvey(g, siteId, by){
  const why = by === 'steward' && letBe(g, 'survey:' + siteId) ? LET_BE : whyNotSurvey(g, siteId); if (why) return why; const s = siteById(siteId), cost = surveyCost(g, siteId), H = nowHour(g);
  const hours = Math.round(legHours(g, pathBetween('hall', siteId, g))), ready = H + hours + SCHOLAR_TUNE.survey.work*24;
  trePay(g, cost, 'scholars', `A survey of ${s.name}`);
  fixS(g).surveys[siteId] = {start: H, ready, until: ready + SCHOLAR_TUNE.survey.days*24, by, cost, back: mayBack(g)};
  treFeed(g, `${by === 'steward' ? 'The Steward sends' : 'The guild sends'} a cartographer to survey ${s.name} (Grade ${roman(s.grade)}): ${money(cost)} gold; about ${Math.max(1, Math.round(hours/24))} day${Math.round(hours/24) > 1 ? 's' : ''} on the road and three days of work.`, {good: true});
  return null;
}
/* ---------------------------------------------------------------- the clock */
export function scholarsDay(g){
  const H = nowHour(g), T = fixS(g);
  for (const [fam, S] of Object.entries(T.studies)){ if (S.done != null || H < S.until) continue; S.done = H; const add = studyGain(g, fam);
    if (add){ const BZ = g.bestiary || (g.bestiary = {}); BZ.kills = BZ.kills || {}; BZ.kills[fam] = (BZ.kills[fam] || 0) + add; }
    treFeed(g, `The scholars' study of the ${FAMILIES[fam].plural} is finished: the Bestiary's chapter on them grows (worth ${add} of the guild's own kills).`, {good: true}); treNote(g, 'scholars', `A study of ${FAMILIES[fam].plural} finished`); }
  for (const [id, S] of Object.entries(T.surveys)){ const s = siteById(id); if (!s){ delete T.surveys[id]; continue; }
    if (!S.told && H >= S.ready){ S.told = true; treFeed(g, `The cartographer's survey of ${s.name} is in: the first traps of every floor are marked, and the Steward can read the lair better. It holds for ${SCHOLAR_TUNE.survey.days} days.`, {good: true}); treNote(g, 'scholars', `${s.name} surveyed`); }
    if (H >= S.until + 24*30) delete T.surveys[id]; }
}
/* the Steward (Arm): a survey of the Company's next site first; else a study of the family the guild meets most */
export function stewardScholars(g){
  if (!treOpen(g, 'scholars')) return false; const next = g.realm.next, s = next && siteById(next);
  if (s && !whyNotSurvey(g, s.id) && stewardMay(g, 'scholars', surveyCost(g, s.id))){ if (!orderSurvey(g, s.id, 'steward')){ stewardActed(g); return true; } }
  const fam = Object.keys(FAMILIES).filter(f => !FAMILIES[f].epic && !whyNotStudy(g, f)).sort((a, b) => killsOf(g, b) - killsOf(g, a) || (a < b ? -1 : 1))[0]; if (!fam) return false;
  if (!stewardMay(g, 'scholars', studyCost(g, fam))) return false; if (orderStudy(g, fam, 'steward')) return false; stewardActed(g); return true;
}
export { dayNo };
