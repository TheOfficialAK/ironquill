// RECENT filled for the shots and the UI audit (iq-m5-334z): a guild given one of each kind of entry through the sim's own
// answer functions (a pact and a request declined and still open, a request whose time ran out, a pact that lapsed, a camp
// set up, a seat taken, the notes), in the browser. fillRecent(q) -> what it made. Not shipped.
export async function fillRecent(q){
  const G = q.guild, R = G.realm, TG = await import('/src/sim/together.js'), RV = await import('/src/sim/rivals.js'), CA = await import('/src/sim/camps.js'), RC = await import('/src/sim/recent.js'), RE = await import('/src/sim/realm.js');
  R.welcomed = true; R.seatAsk = null; R.campAsk = null; if (R.beasts) R.beasts.ask = null; if (R.epics) R.epics.ask = null; R.request = null;
  const live = ((R.rivals || {}).list || []).filter(z => z.alive && !z.cult && z.banner), t = G.clock || 0, H = RE.HOUR, r1 = live[0], r2 = live[1] || live[0], r3 = live[2] || live[0];
  const site = RE.SITES.find(s => R.sites[s.id]) || RE.SITES[0];
  RC.notePassing(G, 'welcome', 'welcome', 'Welcome to the guild', '«G» starts from nothing: four founders camped in a ruined hall, no gold, rank F. The Company fights and travels on its own, and the Steward runs the guild by the Charter while you are away.');
  RC.notePassing(G, 'ladder', 'ladder:3', 'Deeper dungeons: Grade III', 'Grade III dungeons are open to the guild. Auras: some foes carry a power that touches everything near them.');
  // a pact that lapsed unanswered (passed)
  const T = TG.fixTogether(G); T.offer = {id: r3.id, name: r3.name, at: t - 3*RE.DAY, until: t - RE.DAY, stand: 20}; TG.togetherHour(G);
  // a request whose time ran out with the Charter's no (passed)
  R.request = {from: r2.id, name: r2.name, col: r2.banner.cols[0], kind: 'trade', until: t - 1, site: site.id, gold: 900, text: `${r2.name} offers a sealed chest from ${site.name} for 900 gold. Could be anything.`}; RV.answerRequest(G, false);
  // a forward camp set up (answered)
  R.campAsk = {place: 'saltmere', stay: t, at: t, cost: {setup: 120, daily: 12}, hours: 31, answer: null}; CA.answerCamp(G, true);
  RC.notePassing(G, 'scene', 'scene:shots', 'How it ended: Toll at the bridge', 'The toll men stepped aside once the Company paid. Nobody was hurt; the road went on.');
  // a tip declined, still asked for (open)
  R.request = {from: r2.id, name: r2.name, col: r2.banner.cols[0], kind: 'tip', until: t + 6*H, site: site.id, gold: 0, text: `${r2.name} has a tip about a quiet way into ${site.name}, free, as a gesture.`}; RV.answerRequest(G, false);
  // a pact declined, the offer still standing (open)
  T.offer = {id: r1.id, name: r1.name, at: t, until: t + 2*RE.DAY, stand: 30}; TG.answerPact(G, false);
  return {entries: RC.recentList(G).length, rivals: live.length}; }
