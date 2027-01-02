// Time away (iq-m5-072, the user, 2 Nov: "just 3 days and the guild and company has advanced too much ... just skip and
// show the summary"). The data layer holds the rule to its numbers (a day away about an hour of play at most, the first
// half hour in full, never more than four days' worth, never more than the time itself) and its words (the tip, the
// handbook and the sheet say the same; nothing left of the old 8 hours / half / quarter tiers). The static layer holds
// main.js to settling it behind the cover: the frame draws only the cover while time away is settled, the settling runs
// through settleAway, and the scenes in step with the clock are brought to now when it lifts. The sim layer settles time
// away on guilds through settleAway (src/sim/awaytime.js) as the game does: the realm's clock never passes what the
// rule allows, every hourly and daily thing (squads, rivals, the Cult, the Steward, wages, wounds, couriers, works, the
// Treasury) ran on that one clock and no further, and a contract too long for what is left waits at its door.
// The live check is tools/awaycheck.cjs (the real game in a browser), run by the tools layer when the server is up.
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const W = 'src/sim/awaytime.js';

export async function data(){
  const out = [], M = await imp(W), H = 3600, D = 86400, L = M.awayLived;
  let prev = 0; for (let s = 0; s <= 10*D; s += 600){ const v = L(s);
    if (v < prev - 1e-9){ out.push(F('error', 'away', `Time away's worth falls as the absence grows (${(s/H).toFixed(1)} h away).`, W)); break; }
    if (v > s + 1e-9){ out.push(F('error', 'away', `${(s/H).toFixed(1)} h away lives more than the time itself.`, W)); break; }
    if (v > M.AWAY_CAP + 1e-9){ out.push(F('error', 'away', `${(s/H).toFixed(1)} h away passes the cap.`, W)); break; }
    prev = v; }
  if (Math.abs(L(1800) - 1800) > 1) out.push(F('error', 'away', 'The first half hour away does not count in full.', W));
  if (L(D) > 1.02*H) out.push(F('error', 'away', `A day away lives ${(L(D)/H).toFixed(2)} hours: the user's rule is about an hour of play at most.`, W, 'The user, 2 Nov.'));
  if (L(3*D) > 3.06*H) out.push(F('error', 'away', `Three days away live ${(L(3*D)/H).toFixed(2)} hours (about three at most).`, W));
  if (L(30*D) !== M.AWAY_CAP) out.push(F('error', 'away', 'A month away is not held to the cap.', W));
  // the words: the tip, the handbook and the sheet agree, and the old tiers are gone everywhere
  const tips = read('src/view/tips.js'), hb = read('src/view/handbook.js'), hud = read('src/view/hud.js');
  for (const [f, t] of [['src/view/tips.js', tips], ['src/view/handbook.js', hb], ['src/view/hud.js', hud], ['src/main.js', read('src/main.js')]])
    if (/8 hours, then at half|slows after 8 hours|at a quarter, for up to a week|AWAY_TIERS = \[\[8\*3600/.test(t)) out.push(F('error', 'away', `${f} still tells the old time-away tiers (8 hours, then half, then a quarter).`, f));
  if (!/half hour/.test(tips.match(/sinceYouLeft:[^\n]*/)[0])) out.push(F('warn', 'away', 'The Since you left tip does not say how time away slows.', 'src/view/tips.js'));
  if (!/four days/.test(hb)) out.push(F('warn', 'away', 'The handbook\'s time page does not say how far time away counts.', 'src/view/handbook.js'));
  if (!/'sinceYouLeft'/.test(read('src/view/awaypage.js'))) out.push(F('warn', 'away', 'The Since you left sheet does not open the tip that says the rule.', 'src/view/awaypage.js'));
  return out; }

/* main.js: settled behind the cover, never replayed on screen; the scenes brought to now */
export function stat(){
  const out = [], m = read('src/main.js'), f = 'src/main.js';
  const fr = m.slice(m.indexOf('function frame(now){')), cut = fr.indexOf('sceneView()');
  if (!/if \(catchUp\)\{[^\n]*hud\.draw\([^\n]*\n[^\n]*\n\s*requestAnimationFrame\(frame\); return; \}/.test(fr.slice(0, cut))) out.push(F('error', 'away', 'The frame does not stop at the WHILE YOU WERE AWAY cover while time away is settled: the scenes could be seen fast-forwarding.', f, 'The user, 2 Nov: "just skip and show the summary".'));
  if (!/settleAway\(catchUp/.test(m)) out.push(F('error', 'away', 'Time away is not settled through settleAway (src/sim/awaytime.js), so the policing does not test the game\'s own loop.', f));
  if (!/awayLived\(secs\)/.test(m)) out.push(F('error', 'away', 'beginAway does not take the realm\'s time from awayLived.', f));
  if (!/fitsAway\(catchUp/.test(m)) out.push(F('error', 'away', 'A contract settled while away can run past the time away (fitsAway).', f));
  if (!/presentNow\(\)/.test(m)) out.push(F('error', 'away', 'The scenes in step with the clock are not brought to now when time away is settled (presentNow).', f));
  if (!/if \(this\.catchUp\)\{ A\.mode = 0; this\.hits = \[\]/.test(read('src/view/hud.js'))) out.push(F('error', 'away', 'The HUD draws more than the cover while time away is settled.', 'src/view/hud.js'));
  // (iq-m5-216) time away by the server's clock (the 25 Oct design): read once on load, every absence measured through
  // awayFrom (never more than the server says, never negative; offline the device's clock, capped, and said)
  if (!/readServerClock\(\)/.test(m)) out.push(F('error', 'away', 'The game does not read the server\'s clock on load (src/net/servertime.js readServerClock).', f));
  for (const re of [/Date\.now\(\) - \(guild\.at/, /Date\.now\(\) - s\.at\)/, /Date\.now\(\) - \(guild\.leftAt/]) if (re.test(m)) out.push(F('error', 'away', 'An absence is measured by the device\'s clock alone, not through awayFrom (src/net/servertime.js): changing the phone\'s clock or device would skip or repeat time.', f, 'The 25 Oct design.'));
  if ((m.match(/awayFrom\(/g) || []).length < 3) out.push(F('error', 'away', 'Not every absence (the load, the cloud\'s adopted save, coming back to the app) goes through awayFrom.', f));
  { const T = read('src/net/servertime.js'); if (!/method: 'HEAD'/.test(T) || !/offlineCap/.test(T)) out.push(F('error', 'away', 'The server clock is not read past the offline shell (a HEAD request) or offline absences are not capped.', 'src/net/servertime.js')); }
  if (!/clockNote\(\)/.test(read('src/view/header.js'))) out.push(F('error', 'away', 'The save light\'s line does not say when the device\'s clock measured the time away.', 'src/view/header.js'));
  // the debug handle's getters the live checks wait on (iq-m5-180: from iq-m5-132 to 176 they sat inside a line comment, so
  // __iq.catching read undefined, tools/awaycheck.cjs waited 0.4 s and called every slower catch-up "never finished")
  for (const k of ['catching', 'sceneRun', 'raidRun']){ const ln = m.split('\n').find(l => l.includes(`get ${k}(){`));
    if (!ln || /\/\//.test(ln.slice(0, ln.indexOf(`get ${k}(){`)))) out.push(F('error', 'away', `window.__iq has no live ${k} getter (missing or inside a comment): the time-away check and the save checks cannot see time away being settled.`, f)); }
  return out; }

/* guilds sent away again and again through the game's own settling loop */
export async function sim(o = {}){
  const out = [], M = await imp(W), PACE = 1.5, DT = .05, ABS = [1800, 3600, 8*3600, 86400, 3*86400, 7*86400];
  for (let k = 0; k < (o.guilds || 2); k++){
    const P = await player(4100 + k*1100), {g, advance, M: Mo} = P, Re = Mo.Re, HOUR = Re.HOUR, DAY = Re.DAY;
    for (let h = 0; h < 24*(o.warm || 20); h++) advance(HOUR);
    for (const secs of ABS.concat(ABS)){
      // a stretch of play between absences, then the absence
      for (let h = 0; h < 6; h++) advance(HOUR);
      if (g.realm.trip && g.realm.trip.phase === 'delve'){ const T = g.realm.trip, site = Re.siteById(T.site), S = Mo.Aw.resolveContract(Mo.G.startOf(g, site, T.party), Mo.Tr.contractOpts(g, site), T.seed, {}); S.ropts = {}; Mo.H.tickHall(g, S.t, T.party); Mo.G.settle(g, S); Mo.Tr.tripBack(g); }      // (back at the screen: the contract waiting at its door is played)
      const from = g.clock, lived = M.awayLived(secs), C = {end: from + lived*PACE}, hr0 = Math.max(g.realm.lastHour, Math.floor(from/HOUR)), where = `guild ${k}, ${(secs/3600).toFixed(1)} h away, day ${Re.dayNo(g)}`;
      P.hooks.fits = S => M.fitsAway(C, g.clock, S.t);
      let n = 0; while (!M.settleAway(C, {clock: () => g.clock, now: () => 0, live: () => false, stepLive: () => ({n: 0, ended: true}), advance,
        nextIn: () => { const T = g.realm.trip; if (T && (T.phase === 'out' || T.phase === 'back')){ const ev = T.events.find(e => !e.done); const left = (ev ? T.start + ev.at*(T.end - T.start) : T.end) - g.clock; return left > 0 ? left + .01 : Math.max(1, Math.min(HOUR, T.waits > g.clock ? T.waits - g.clock + .01 : HOUR)); }
          if (T && T.phase === 'home') return Math.max(Mo.Tr.readyFor ? Mo.Tr.readyFor(g, T) : T.readyAt, T.readyAt) - g.clock + .01; return 60*PACE; }}, Infinity, DT, DAY) && n++ < 5);
      P.hooks.fits = null;
      if (g.clock > C.end + 1e-6) out.push(F('error', 'away', `The realm lived ${((g.clock - from)/PACE/3600).toFixed(3)} h of an absence worth ${(lived/3600).toFixed(3)} h.`, where));
      if (g.clock < C.end - 1e-6) out.push(F('error', 'away', 'Time away was not all settled.', where));
      if (g.realm.lastHour > Math.floor(C.end/HOUR)) out.push(F('error', 'away', 'The realm\'s hourly round (squads, rivals, the Cult, couriers, the Treasury) ran past the time away.', where));
      if (secs >= 86400 && (g.realm.lastHour - hr0) > Math.ceil(lived*PACE/HOUR) + 1) out.push(F('error', 'away', `The hourly round ran ${g.realm.lastHour - hr0} times for ${(lived*PACE/HOUR).toFixed(1)} hours of the realm.`, where));
      if (secs === 86400 && (g.clock - from)/DAY > 3.05) out.push(F('error', 'away', `A day away moved the realm ${((g.clock - from)/DAY).toFixed(2)} days.`, where));
      // the rivals keep the same clock: none of them is further on than the realm
      for (const q of ((g.realm.rivals || {}).list || [])) if (q.trip && q.trip.start > g.clock + 1e-6) out.push(F('error', 'away', `${q.name} set out after the realm's clock.`, where));
    } }
  return out; }
