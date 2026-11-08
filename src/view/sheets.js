/* Every sheet, the tab that owns it and what opens it (iq-m5-162, the UI redesign's first build, "one way out"; the
   user signed off the proposal on 7 Nov, "ok, all as proposed": E1, one bar at the foot of every sheet naming where it
   goes, and the X gone). This table is the one source the later builds and the checks read:
     the HUD   lights the tab that owns what is on screen (tabOf), names the bar at a sheet's foot (barOf) and writes a
               sheet's title as its path (titled);
     the UI audit (tools/uiaudit.cjs, "nav:") fails a sheet without the bar, an X left on a sheet, a bar that goes
               somewhere other than it says, or the wrong tab lit;
     the reach check (tools/police/reach.mjs) fails a sheet the code opens with no entry here, and records how many
               taps each one is from the tab bar today (the tap budgets apply in full after build 3).
   A row: name   how the path and the bar name it (null: the title the sheet drew, a room's or a hero's own name);
          tab    the tab that owns it (one of TABS), or null when it belongs to what opened it (the rankings from the
                 realm card are the realm's, from the Guild screen the guild's);
          from   what opens it: another sheet or scene, 'kind>tab' when it sits on a tab of that sheet (a tap more),
                 'tab:<tab>' for the tab bar itself.
   View only: nothing here touches the guild or the simulation. */

/* the tab bar, left to right (its labels stay as they are until build 2) */
export const TABS = ['guild', 'heroes', 'realm', 'adventure', 'stash'];
export const TAB_WORD = {guild: 'GUILD', heroes: 'HEROES', realm: 'REALM', adventure: 'ADVENTURE', stash: 'STASH'};

/* the scenes a sheet goes back to (closing onto one says CLOSE) */
export const SCENES = {
  hallmap: {name: 'THE GUILD QUARTER', tab: 'guild', from: ['tab:guild', 'realm', 'vault']},
  realm: {name: 'THE REALM', tab: 'realm', from: ['tab:realm', 'tab:adventure']},
  town: {name: 'THE TOWN', tab: 'realm', from: ['realm>find', 'place']},
  camp: {name: 'THE FORWARD CAMP', tab: 'realm', from: ['realm>find', 'town']},
  bivouac: {name: 'THE CAMP', tab: 'realm', from: ['realm', 'group']},
  run: {name: 'THE DUNGEON', tab: 'adventure', from: ['tab:adventure']},
};

export const SHEETS = {
  // the guild as a whole (the GUILD tab's hall card: ROOMS, CHARTER, LEDGER)
  guild: {name: 'THE GUILD', tab: 'guild', from: ['hallmap', 'room']},
  ledger: {name: 'THE LEDGER', tab: 'guild', from: ['hallmap']},
  treasury: {name: 'THE TREASURY', tab: 'guild', from: ['guild']},
  board: {name: 'THE GUILD BOARD', tab: 'guild', from: ['guild']},
  handbook: {name: 'THE HANDBOOK', tab: 'guild', from: ['guild']},
  banner: {name: 'THE BANNER', tab: 'guild', from: ['guild>charter']},
  ranks: {name: 'THE RANKINGS', tab: null, from: ['realm', 'guild']},
  rival: {name: null, tab: null, from: ['ranks', 'group']},
  works: {name: 'THE WORKS', tab: null, from: ['treasury>world', 'town']},
  auction: {name: 'THE AUCTION', tab: null, from: ['treasury>power', 'town']},
  games: {name: 'THE GAMES', tab: null, from: ['treasury>power']},
  commission: {name: 'THE COMMISSIONS', tab: 'guild', from: ['treasury>company']},
  // the hall
  room: {name: null, tab: 'guild', from: ['guild', 'hallmap', 'lodgings']},
  buildq: {name: 'YOUR BUILD QUEUE', tab: 'guild', from: ['guild', 'room']},
  lodgings: {name: 'LODGINGS', tab: 'guild', from: ['guild']},      // the beds and the lodgings (iq-m5-163)
  vault: {name: 'THE TREASURE ROOM', tab: 'guild', from: ['hallmap']},
  forge: {name: 'THE FORGE', tab: 'guild', from: ['room', 'hallmap']},
  curios: {name: 'THE CABINET', tab: 'guild', from: ['room', 'guild>journal', 'guild>household']},
  // heroes
  roster: {name: 'HEROES', tab: 'heroes', from: ['tab:heroes', 'hallmap']},
  ghero: {name: null, tab: 'heroes', from: ['roster']},
  muster: {name: 'THE MUSTER BOARD', tab: 'heroes', from: ['roster', 'guild>charter', 'lodgings']},      // every squad, its captain and its orders (iq-m5-173)
  recruits: {name: 'THE TAVERN', tab: 'heroes', from: ['roster']},
  company: {name: 'THE COMPANY', tab: null, from: ['realm', 'roster']},
  stash: {name: 'THE STASH', tab: 'stash', from: ['tab:stash']},
  relics: {name: 'RELICS', tab: 'stash', from: ['stash']},
  // the realm
  site: {name: null, tab: 'realm', from: ['realm', 'place']},
  place: {name: null, tab: 'realm', from: ['realm']},
  group: {name: null, tab: 'realm', from: ['realm']},
  feed: {name: 'THE REALM FEED', tab: 'realm', from: ['realm']},
  request: {name: 'THE REQUEST', tab: 'realm', from: ['realm']},
  away: {name: 'SINCE YOU LEFT', tab: null, from: ['realm']},
  quests: {name: 'QUESTS', tab: 'realm', from: ['realm', 'life']},
  quest: {name: 'THE QUEST', tab: null, from: ['quests', 'guild>journal', 'talk', 'realm']},
  // a town and a camp
  life: {name: 'THE COMPANY HERE', tab: 'realm', from: ['town']},
  building: {name: null, tab: 'realm', from: ['town']},
  keeper: {name: null, tab: 'realm', from: ['town']},
  talk: {name: null, tab: null, from: ['town', 'svcs']},
  svcs: {name: 'THE SERVICES', tab: null, from: ['town', 'guild>couriers']},
  svc: {name: null, tab: null, from: ['svcs', 'town', 'talk']},
  merchant: {name: 'THE MERCHANT', tab: 'realm', from: ['town']},
  temple: {name: 'THE TEMPLE', tab: 'realm', from: ['town']},
  stables: {name: 'THE STABLES', tab: 'realm', from: ['town']},
  campstash: {name: 'THE CAMP\'S STASH', tab: 'realm', from: ['camp']},
  // a contract under way
  hero: {name: null, tab: 'adventure', from: ['run']},
  item: {name: 'THE ITEM', tab: 'adventure', from: ['run']},
  supply: {name: 'SUPPLIES', tab: 'adventure', from: ['run']},
  contract: {name: 'THE CONTRACT', tab: 'adventure', from: ['run']},
  boss: {name: null, tab: 'adventure', from: ['run']},
  map: {name: 'THE MAP', tab: 'adventure', from: ['run']},
  log: {name: 'THE CHRONICLE', tab: 'adventure', from: ['run']},
};

export const isScene = k => !!SCENES[k];
export const isSheetKind = k => !!SHEETS[k];
const rowOf = k => SHEETS[k] || SCENES[k] || null;

/* the tab that owns what is on screen: the sheet's own, else what opened it (down the sheets under it, then the scene
   it goes back to), else the screen behind it (the realm map's, or the dungeon's) */
export function tabOf(m, mode){
  for (let q = m; q; q = q.prev){ const R = rowOf(q.k); if (R && R.tab) return R.tab; if (q.back){ const B = rowOf(q.back); if (B && B.tab) return B.tab; } }
  return mode === 'realm' ? 'realm' : mode === 'hall' ? 'guild' : 'adventure';
}

/* how a sheet is named in a path or on the bar: the table's name, else the title it drew last (a room, a hero, a site) */
export function nameOf(m){
  const R = m && rowOf(m.k); if (R && R.name) return R.name;
  return (m && m._title) || (R ? 'IT' : String((m && m.k) || '').toUpperCase());
}

/* the bar at a sheet's foot: where it goes and what it says. inner: a choice made inside the sheet (a duty being set, a
   seat being swapped, a popup), which the bar puts away first. dest: the sheet under it, else the scene it was opened
   from, else nothing (the screen behind). Back to a sheet it says BACK TO and the sheet's name; back to a scene, CLOSE. */
export function barOf(m, dest, inner){
  const to = inner ? m : dest;
  if (to && SHEETS[to.k]) return {label: 'BACK TO ' + nameOf(to), to: to.k, inner: !!inner};
  return {label: 'CLOSE', to: to ? to.k : null, inner: !!inner};
}

/* a sheet's title as its path: the sheets under it, then its own title (GUILD › THE TREASURY › COMMISSIONS). drawSheet
   sets PATH.m to the sheet being drawn; the first titled panel takes the path once (decision cards and popups drawn
   after it keep their own titles). A path too wide for its panel drops its first steps, never cutting a word short. */
export const PATH = {m: null, w: 0};
export function pathOf(m){
  const steps = [];
  for (let q = m.prev, n = 0; q && n < 6; q = q.prev, n++){ if (!SHEETS[q.k]) break; steps.unshift(nameOf(q).replace(/^THE /, '')); }
  if (!m.prev && m.back && SHEETS[m.back]) steps.unshift(nameOf({k: m.back}).replace(/^THE /, ''));
  return steps;
}
export function titled(title, w, widthOf){
  const m = PATH.m; if (!m || !title) return title;
  PATH.m = null; m._title = title;
  const steps = pathOf(m); if (!steps.length) return title;
  while (steps.length){ const t = steps.join(' › ') + ' › ' + title; if (!widthOf || widthOf(t) + 24 <= w) return t; steps.shift(); }
  return title;
}

/* reach (the policing reads this): taps from the tab bar to every sheet and scene, counting the tab, by the shortest
   way the table knows; a step onto a sheet's tab ('kind>tab') is a tap more */
export function reach(){
  const D = {}; for (const t of TABS) D['tab:' + t] = 0;
  const all = Object.assign({}, SCENES, SHEETS);
  for (let pass = 0; pass < 12; pass++){ let moved = false;
    for (const [k, R] of Object.entries(all)) for (const f of R.from || []){ const [src, sub] = f.split('>'), d = D[src]; if (d == null) continue;
      const v = d + 1 + (sub ? 1 : 0); if (D[k] == null || v < D[k]){ D[k] = v; moved = true; } }
    if (!moved) break; }
  return D;
}
