/* What waits for you (iq-m5-184, the UI redesign's fourth build, B1; the user signed off the navigation proposal on
   7 Nov, "ok, all as proposed": "a dot on the tab and chip where something waits, and that tab's card opens with one
   line saying what, with its button"). One list of the things that wait for the player, read once and drawn three
   ways: a dot on the tab that owns it (hud.js drawNav), a dot on the chip, plate or tile that leads to it, and the
   tab's card leading with one line and a button (the Company's card, the map's, the hall's, the Guild screen, HEROES).
   A wait:  id      what it is (one of KINDS)
            key     this one in particular (a quest's key, a hero's name, a happening's id), for what has been seen
            tab     the tab that owns it (view/sheets.js TABS)
            chip    the chip, plate or tile on that tab's card that leads to it (DOT_ON), or null
            text    the card's line, in full
            btn     the button's word, and open: the sheet it opens ({k, ...}), or act: what the HUD does
   A dot clears when what it marks is dealt with: most read the guild as it is now (a request answered or lapsed, a room
   started, a path chosen, the haul's card put away); a few clear once looked at (an offered quest once the quest book
   has been opened, an urgent notice once NOTICES has been read, a lent hero's day once watched), kept on this device
   only (localStorage 'ironquill.seen', never in the guild). A dot is a dot: never a number, never a count of anything,
   least of all of what the game keeps hidden (quest steps, rooms, floors). View only: nothing here changes the guild. */
import { fixTown } from '../sim/town.js';
import { questLog } from '../sim/questlog.js';
import { subReady } from '../sim/subclasses.js';
import { siteById, HOUR, SITES } from '../sim/realm.js';
import { The } from '../sim/words.js';
import { hordeAsk } from '../sim/monraid.js';
import { stirNow } from '../sim/stirsquad.js';
import { beyondNow } from '../sim/beyond.js';
import { rfWaiting } from '../sim/forge.js';
import { formWaiting, formOf, FORMS } from '../sim/pathforms.js';

/* each kind, in the order a card leads with them (the first waiting on a tab is its card's line); its tab, the chip it
   marks, and the HOW its tip gives (view/tips.js 'waits') */
export const KINDS = {
  haul: {tab: 'company', chip: null, seen: false, what: 'A contract ended while you were elsewhere: its card with THE HAUL waits under COMPANY.'},
  offer: {tab: 'company', chip: 'QUESTS', seen: true, what: 'A quest is offered and nobody has answered it yet.'},
  lend: {tab: 'map', chip: 'WATCH', seen: true, what: 'A hero lent to another guild has had a day worth watching.'},
  raise: {tab: 'hall', chip: 'BUILD', seen: false, what: 'A room can be raised now, the gold and materials in hand.'},
  reforge: {tab: 'hall', chip: 'FORGE', seen: false, what: 'A reforge is done: the old bonus and the new one wait at the forge for your choice.'},      // (442)
  request: {tab: 'guild', chip: null, seen: false, what: 'Another guild asks a favour, with a deadline.'},
  finder: {tab: 'heroes', chip: 'FINDER', seen: false, what: 'Another guild asks for a hand on its run, or takes up one of ours offered on the Party Finder, with a deadline.'},      // (iq-m5-211: the FINDER tab of HEROES)
  urgent: {tab: 'guild', chip: 'NOTICES', seen: true, what: 'An urgent notice is posted, for a while only.'},
  path: {tab: 'heroes', chip: null, seen: false, what: 'A hero has reached level 10 and can choose a path.'},
  form: {tab: 'heroes', chip: null, seen: true, what: 'A hero has grown into their path\'s higher form at level 40: their page shows its two new skills.'},      // (iq-m5-319, clears once their page is opened)
  rift: {tab: 'map', chip: null, seen: true, what: 'A Hollow Rift has torn open somewhere in the realm, for a few days only.'},      // (M6.5, 3A: the card when watching)
  stir: {tab: 'map', chip: null, seen: false, what: 'A dungeon near the hall has stood uncleared too long and is stirring: send a squad or the Company to clear it, or its monsters march on the hall. It stays until it is seen to.'},      // (sim/monraid.js)
  season: {tab: 'guild', chip: 'CALENDAR', seen: true, what: 'A season of the year has begun and changes a little of the play.'},      // (M6.4, the turning year)
  pact: {tab: 'guild', chip: 'ALLIES', seen: false, what: 'A friendly guild offers a pact, or an ally calls for help, with a deadline.'},      // (iq-m5-291)
};
/* where a dot may sit beside its tab: the chip's word on the tab's card, or the Guild screen's tile */
export const DOT_ON = Object.fromEntries(Object.entries(KINDS).filter(([, K]) => K.chip).map(([id, K]) => [id, K.chip]));

/* what has been looked at, on this device only */
const SEEN = {set: null};
function seenSet(){ if (SEEN.set) return SEEN.set; let a = []; try { a = JSON.parse(localStorage.getItem('ironquill.seen') || '[]'); } catch (e) { a = []; }
  return (SEEN.set = new Set(Array.isArray(a) ? a.slice(-200) : [])); }
export function markSeen(keys){ const S = seenSet(); let n = 0; for (const k of keys) if (k && !S.has(k)){ S.add(k); n++; }
  if (n){ try { localStorage.setItem('ironquill.seen', JSON.stringify([...S].slice(-200))); } catch (e) {} } return n; }
export const isSeen = k => seenSet().has(k);
export function forgetSeen(){ SEEN.set = new Set(); try { localStorage.removeItem('ironquill.seen'); } catch (e) {} }      // (the tools)

/* everything waiting now. o: what only the HUD knows: raise (hud.js raiseNow's {id, text}), haul ({name} of a contract
   whose result card waits), beyondSeen (the happenings watched this session), inDungeon (a contract under way) */
export function waitsOf(G, o = {}){
  const out = []; if (!G || !G.realm) return out; const R = G.realm;
  { const Z = stirNow(G);      // a dungeon stirring: ahead of anything else, and there until a squad or the Company sees to it, or he lets them come (iq-m5-437: it cleared as any dungeon's page was opened, and he never saw it)
    if (Z && !Z.dealt) out.push({id: 'stir', key: 'stir:' + Z.s.id + ':' + Z.S.day, text: `${The(Z.s.name)} is stirring. ${hordeAsk(G) ? 'The Steward warns the hall may not hold: clear it in time, or call the Company home.' : 'Clear it in time, or its monsters march on the hall.'}`, btn: 'SEE TO IT', open: {k: 'stirsquad'}}); }
  if (o.haul) out.push({id: 'haul', key: 'haul:' + (o.haul.seed || ''), text: `The contract at ${o.haul.name || 'the dungeon'} is over: its haul waits to be read.`, btn: 'THE HAUL', act: 'haul'});
  { let L = []; try { L = questLog(G); } catch (e) { L = []; }
    const off = L.filter(e => e.group === 'offered' && !isSeen('offer:' + e.key));
    if (off.length) out.push({id: 'offer', key: 'offer:' + off[0].key, keys: off.map(e => 'offer:' + e.key), text: off[0].giver ? `${off[0].giver.name} in ${off[0].giver.placeName} offers the Company a quest: ${off[0].title}.` : `A quest is offered: ${off[0].title}.`, btn: 'QUESTS', open: {k: 'quests'}}); }
  { const BE = beyondNow(G, o.beyondSeen);
    if (BE && (BE.kind === 'lend' || BE.kind === 'finder') && !isSeen('lend:' + BE.id)) out.push({id: 'lend', key: 'lend:' + BE.id, text: `${BE.line || BE.sub || (BE.kind === 'finder' ? 'A run with another guild' : 'A lent hero\'s day')}: it can be watched for a while.`, btn: 'WATCH', act: 'beyond', be: BE}); }
  if (o.raise) out.push({id: 'raise', key: 'raise:' + o.raise.id, text: o.raise.text, btn: 'RAISE IT', open: {k: 'room', id: o.raise.id, back: 'hallmap'}});
  { const q = rfWaiting(G).find(z => !z.why); if (q) out.push({id: 'reforge', key: 'reforge:' + (q.it.uid || q.it.fid), text: `The forge has a new bonus for ${q.who ? `${q.who.split(' ')[0]}'s ` : ''}${q.it.name}: keep the old one, or take the new.`, btn: 'CHOOSE', open: {k: 'forge', back: 'hallmap'}}); }
  if (R.request && R.request.kind === 'finder'){ const Q = R.request, s = siteById(Q.site), n = Math.max(1, Math.ceil((Q.until - (G.clock || 0))/HOUR)), hrs = n === 1 ? 'an' : String(n);
    out.push({id: 'finder', key: 'finder:' + (Q.until || 0), text: Q.by === 'offer' ? `${Q.name} will take ${Q.hero} on a run at ${s ? s.name : 'a dungeon'}. Answer within ${hrs} hour${n === 1 ? '' : 's'}.` : `${Q.name} asks for a hand on a run at ${s ? s.name : 'a dungeon'}. Answer within ${hrs} hour${n === 1 ? '' : 's'}.`, btn: 'ANSWER', open: {k: 'request'}}); }
  else if (R.request){ const Q = R.request; out.push({id: 'request', key: 'request:' + (Q.until || 0), text: `${Q.name} asks a favour of the guild. Answer within ${Math.max(1, Math.ceil((Q.until - (G.clock || 0))/HOUR))} hours.`, btn: 'ANSWER', open: {k: 'request'}}); }
  { let Tn = null; try { Tn = fixTown(G); } catch (e) { Tn = null; } const U = Tn && Tn.urgent ? siteById(Tn.urgent.site) : null, uk = U ? 'urgent:' + U.id + ':' + (Tn.urgent.until || Tn.urgent.day || 0) : null;
    if (U && !isSeen(uk)) out.push({id: 'urgent', key: uk, text: `An urgent notice: ${U.name}, while it lasts.`, btn: 'NOTICES', open: {k: 'notices'}}); }
  { const RF = SITES.find(s => s.dyn === 'rift' && s.rift && !s.gone && !isSeen('rift:' + s.id));      // a Hollow Rift open (sim/rifts.js, M6.5 3A)
    if (RF) out.push({id: 'rift', key: 'rift:' + RF.id, text: `A Hollow Rift has torn open: ${RF.name}, grade ${RF.grade}, for a few days only.`, btn: 'SEE IT', open: {k: 'site', id: RF.id}}); }
  { const Q = hordeAsk(G), k = Q && Q.P && 'horde:' + Q.P.site + ':' + Math.floor(Q.P.seen);      // on the road, and the hall short
    if (k) out.push({id: 'stir', key: k, text: `${Q.P.name} is on the road and the hall may not hold. The Company can still be called home.`, btn: 'SEE IT', open: {k: 'group', unit: {k: 'raiders'}}}); }
  { const YC = R.year && R.year.card; if (YC && !isSeen('season:' + YC.key)) out.push({id: 'season', key: 'season:' + YC.key, text: YC.text, btn: 'CALENDAR', open: {k: 'calendar'}}); }      // a season of the year begun (sim/year.js, M6.4)
  { const TG = R.together, O = TG && TG.offer, C = TG && (TG.calls || []).find(c => !c.answer && !c.back);      // a pact offered, an ally's call (iq-m5-291)
    if (O) out.push({id: 'pact', key: 'pact:' + O.id + ':' + (O.until || 0), text: `${O.name} offer the guild a pact. Answer within ${Math.max(1, Math.ceil((O.until - (G.clock || 0))/HOUR))} hours.`, btn: 'ALLIES', open: {k: 'allies'}});
    else if (C) out.push({id: 'pact', key: 'call:' + C.n, text: `${C.name} call on the guild for help. Answer within ${Math.max(1, Math.ceil((C.until - (G.clock || 0))/HOUR))} hours.`, btn: 'ALLIES', open: {k: 'allies'}}); }
  { const n = Object.keys(G.heroes || {}).find(n => subReady(G.heroes[n]));
    if (n) out.push({id: 'path', key: 'path:' + n, who: n, text: `${n} has reached level 10 and can choose a path. Left a day, the Steward chooses by their nature.`, btn: 'CHOOSE', open: {k: 'ghero', name: n}}); }
  { const F = formWaiting(G, isSeen)[0];      // a hero grown into their path's higher form (sim/pathforms.js, iq-m5-319)
    if (F){ const p = formOf(G.heroes[F]); out.push({id: 'form', key: 'form:' + F + ':' + p, who: F, text: `${F} has become a ${FORMS[p][0]}, their path's higher form: two new skills on their page.`, btn: 'SEE THEM', open: {k: 'ghero', name: F}}); } }
  // (in a dungeon the COMPANY tab is the dungeon itself, with no card to lead with: an offered quest waits on the map's
  // card and its QUESTS chip then)
  for (const w of out){ const K = KINDS[w.id]; w.tab = w.id === 'offer' && o.inDungeon ? 'map' : K.tab; w.chip = K.chip; }
  return out;
}
/* the tabs with something waiting (a dot on each), the first wait of a tab (its card's line), and a chip's dot */
export const tabsWaiting = W => new Set(W.map(w => w.tab));
export const firstOn = (W, tab) => W.find(w => w.tab === tab) || null;
export const chipWaits = (W, tab, word) => W.some(w => (tab === '*' || w.tab === tab) && w.chip === word);      // ('*': on whichever tab the chip stands)

/* the dot itself: three pixels across with a dark rim, in the warning orange the mock-ups drew; the same on every tab,
   chip and tile, and never a number */
export const DOT = {col: '#f39a48', rim: '#1a1420', r: 2};
export function drawDot(g, x, y){ x = Math.round(x); y = Math.round(y);
  g.fillStyle = DOT.rim; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
  g.fillStyle = DOT.col; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#ffd0a0'; g.fillRect(x - 1, y - 1, 1, 1);
  const A = globalThis.__IQ_AUDIT; if (A && A.on) (A.dots = A.dots || []).push({x, y}); }
