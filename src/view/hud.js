/* Slate panels over the live run, drawn on the UI pixel grid. Returns tap targets. */
import { spr, blit, nine, glow, big, tinted, META, atlas } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit } from '../gfx/font.js';
import { T as TILE } from '../sim/dungeon.js';
import { CLASSES } from '../sim/run.js';
import { heroLayers } from './world.js';
import { affixText, UNIQUE, score, sellPrice, salvageYield, MATERIALS, canUse } from '../sim/items.js';
import { sell, salvage, toggleLock, equip as equipFrom, bestFor } from '../sim/guild.js';
import { TRAITS, traitsOf, moodWord, bondWord, pairKey } from '../sim/people.js';
import { ROOMS, ROOM_ORDER, OBJECTIVES, PERKS, projectCost, canAfford, startProject, buildSpeed, clockText, dayOf, rosterCap, stashCap, hire, injured, DAY, maxTier, VAULT_LV, VAULT_DEF } from '../sim/hall.js';
import { vaultTier, safeGold, exposedGold, lockSlots, lockedCount, guardShift, guardWage, defence, fixVault, homeAdvantage } from '../sim/vault.js';
import { hallCondition, CONDITION, CONDITION_HINT } from '../sim/hallgrid.js';
import { standing, nextStanding, STANDING_NAME, draughtPrice, STABLE, mendCost, buyItem, buyDraughts, buyStable, mend, restock, fixTown } from '../sim/town.js';
import { addToStash } from '../sim/guild.js';
import { leaderboard, standWord, charterAnswer } from '../sim/rivals.js';
import { entrances, entState } from '../sim/realm.js';
import { chooseParty, guildLevel } from '../sim/hall.js';
import { pickContract } from '../sim/realm.js';
import { gemShort, fixForge, tierOf as forgeTier, smithSpeed, smiths, journeymanWage, masterWage, master, MASTERS, RECIPES, GEMS, gemName, gemText, costOf, whyNot, whyNotNew, order, setGem, unsetGem, bestGemFor, maxTempers, maxSockets, findItem, hireMaster, declineMaster, setJourneyman } from '../sim/forge.js';
import { FAMILIES, ROLES, familyProgress, fixMonsters, monName, BEST_CHAMPS, BEST_DONE, namedPower } from '../sim/monsters.js';
import { SITES, GRADES, RANKS, rankIndex, siteById, siteLevel, blocked, travelHours, weatherAt, provingSite, xpNeed, HOUR, PERKS as LV_PERKS } from '../sim/realm.js';

const TITLE_ICON = new Image(); TITLE_ICON.src = 'icons/icon-512.png';
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', RED = '#e0605a', GREEN = '#8fd46a';
const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
const RNAME = {com: 'COMMON', anc: 'ANCESTRAL', leg: 'LEGENDARY', epi: 'EPIC', rar: 'RARE', unc: 'UNCOMMON'};

function panel(g, x, y, w, h, title){
  nine(g, 'slate', x, y, w, h);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); }
}
/* an item's full description: name, rarity, slot and power, every affix, and its unique power. Returns the next free line. */
function itemLines(g, it, x, y, w, cmp){
  T(g, it.name, x, y, RCOL[it.rar]); if (it.locked) T(g, 'LOCKED', x + w, y, GOLD, 'right');
  T(g, `${RNAME[it.rar]}  ·  ${SLOTNAME[it.slot]}  ·  POWER ${it.power}`, x, y + 10, DIM); y += 22;
  for (const a of it.affixes || []){ T(g, (a.greater ? '* ' : '· ') + affixText(a), x, y, a.greater ? GOLD : CREAM); y += 10; }
  if (it.unique){ for (const ln of wrap(UNIQUE[it.unique][2], w)){ T(g, ln, x, y, '#f3a85a'); y += 10; } }
  if (cmp) { for (const ln of wrap(cmp.text, w)){ T(g, ln, x, y + 2, cmp.col); y += 10; } y += 2; }
  return y + 2;
}
function frameFor(it){ return it.rar === 'com' ? null : it.rar; }
function slot(g, x, y, ic, count){ blit(g, 'sslot', x, y); if (ic) blit(g, ic, x + 1, y + 1); if (count != null) T(g, String(count), x + 17, y + 11, count ? CREAM : RED, 'right'); }
const SUPPLY = {
  pot_hp: ['Healing draught', 'Restores 45% of a hero\'s health. A hero drinks one on their own when they drop below 30%.'],
  pot_mp: ['Mana draught', 'Carried for spells that cost mana. Nothing uses it yet; it arrives with the full skill system.'],
  bandage: ['Bandages', 'After a fight, heroes below 45% health bind their wounds. If the cleric is down, two bandages haul a fallen hero back up.'],
  bread: ['Bread', 'Eaten when the party stops to rest.'],
  torch: ['Torches', 'Spare light for darker dungeons in later contracts.'],
  scroll: ['Old scrolls', 'Found in libraries and on the dead. Readable scrolls come with the full skill system.'],
  key: ['Vault key', 'Opens the gated vault on this floor. The party uses it as soon as it finds the vault.'],
  bomb: ['Powder bombs', 'Carried for later contracts; nothing uses them yet.']
};
const SUP_KEYS = ['pot_hp', 'pot_mp', 'bandage', 'bread', 'torch', 'scroll', 'key', 'bomb'];
const BOSSINFO = {
  gravecaller: [['Call the Dead', 'Raises servants. While two stand, it takes half damage.'], ['Death Bolt', 'A long cast that hits one hero for 70% of their health. Interrupt it.'], ['Feast', 'Eats one of its servants to heal 10%.'], ['Grasping Dead', 'Below half health: marks the ground under every hero. Move.']],
  sentinel: [['Ash Sweep', 'A quick line toward its target for 55% of health. Step aside.'], ['Ash Charge', 'Charges the farthest hero for 45%. Step out of the line.'], ['Ember Brand', 'Marks a hero; when it bursts, everyone near them takes 65%. Spread out.'], ['Bulwark', 'Each fifth of its health lost: spikes for 6 seconds. Hits reflect 6% back. Hold fire.'], ['Ember Stomp', 'Below half health: a circle for 70% that leaves burning ash.']],
  warden: [['Grave Slam', 'A quick circle around it for 70% of health. Ward up and step out.'], ['Bone Prison', 'Cages a hero. Break the cage within 8 seconds.'], ['Ashen Ward', 'Interrupt it and the Warden staggers. Miss it and it shields itself.'], ['Grave Rot', 'Damage over time that spreads to anyone close unless cleansed.'], ['Bone shell', 'At 70% and 40% it turns immune and calls its guard.']]
};
const SEEN = {cage: 'Bone Prison', rot: 'Grave Rot', shell: 'Bone shell', feast: 'Feast', mode: 'Bulwark'};
const SLOTNAME = {weapon: 'WEAPON', offhand: 'OFF-HAND', helm: 'HEAD', chest: 'CHEST', gloves: 'HANDS', boots: 'FEET', ring: 'RING', ring2: 'RING', amulet: 'AMULET', trinket: 'TRINKET'};
const ABILITIES = {
  knight: [['Taunt', 'cd2', 9, 'Pulls nearby foes onto him.'], ['Shield Bash', 'bashCD', 12, 'Interrupts a cast up close.']],
  ranger: [['Pinning Shot', 'pinCD', 16, 'Interrupts a cast from range.']],
  mage: [['Emberlance', 'burstCD', 14, 'A huge fireball, best saved for a stagger.']],
  cleric: [['Ward', 'wardCD', 18, 'Shields the party before a big hit.'], ['Cleanse', 'cleanseCD', 7, 'Removes rot from one hero.']]
};
const mmss = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; };

export class Hud {
  constructor(){ this.toast = null; this.banner = null; this.hits = []; this.modal = null; this.note = null; this.seen = new Set(); }
  open(m){ this.modal = m; this.sel = null; }
  /* true while the hall map, or a sheet opened from it, is showing */
  get inHall(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'hallmap' || m.back === 'hallmap') return true; return false; }
  /* true while the town, or a sheet opened from it, is showing */
  get inTown(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'town' || m.back === 'town') return true; return false; }
  /* true while the realm map, or a sheet opened from it, is showing */
  get inRealm(){ for (let m = this.modal; m; m = m.prev) if (m.k === 'realm' || m.back === 'realm') return true; return false; }
  ingest(run){
    for (const e of run.events){
      if ((e.type === 'loot' || e.type === 'equip') && (e.drop.rar === 'anc' || e.drop.rar === 'leg' || e.drop.rar === 'epi')){
        const h = run.heroes.find(q => q.id === (e.type === 'equip' ? e.id : e.who)); this.toast = {drop: e.drop, t: 0, who: h ? h.name : '', up: e.type === 'equip' ? e.n : 0}; }
      if (e.type === 'cast') this.seen.add(e.name);
      if (SEEN[e.type]) this.seen.add(SEEN[e.type]);
      if (e.type === 'floor') this.seen.clear();
      if (e.type === 'deathmark') this.banner = {text: 'DEATHMARK BATTLE', sub: 'Anyone who falls here is lost', t: 0};
      if (e.type === 'floor' && e.floor > 0) this.banner = {text: 'FLOOR ' + (e.floor + 1), sub: run.d.lastFloor ? `${run.bossName} waits` : 'Deeper into the dark', t: 0};
      if (e.type === 'levelup'){ const h = run.heroes.find(q => q.id === e.id); if (h) this.banner = {text: 'LEVEL ' + e.lv, sub: e.perk ? `${h.name} takes ${LV_PERKS[e.perk][0]}` : `${h.name} grows stronger`, t: 0}; }
    }
  }
  tick(dt){ if (this.note && (this.note.t += dt) > 3.2) this.note = null; if (this.toast && (this.toast.t += dt) > 6) this.toast = null; if (this.banner && (this.banner.t += dt) > 3.2) this.banner = null; }

  draw(g, run, W, H, top, speed, cloud){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; }   // what was drawn underneath is covered
    this.hits = [];
    if (this.mode === 'town'){
      if (this.modal.k === 'town') return this.townHud(g, W, H, top, cloud);
      const navY = H - 40 - (this.bottom || 0); this.drawNav(g, W, H, navY); this.drawModal(g, run, W, H, top + 4, navY); this.hits.push(...this.navHits);
      this.drawNote(g, W, navY); if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
      return;
    }
    if (this.mode === 'realm'){
      if (!this.modal || this.modal.k === 'realm'){ if (!this.modal) this.modal = {k: 'realm'}; return this.realmHud(g, W, H, top, cloud); }
      const navY = H - 40 - (this.bottom || 0); this.drawNav(g, W, H, navY); this.drawModal(g, run, W, H, top + 4, navY); this.hits.push(...this.navHits);
      this.drawNote(g, W, navY); if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
      return;
    }
    if (this.mode === 'hall'){
      if (this.modal.k === 'hallmap') return this.hallHud(g, run, W, H, top, cloud);
      // a sheet opened from the hall: the hall stays behind it, without the contract's panels
      const navY = H - 40 - (this.bottom || 0); this.drawNav(g, W, H, navY); this.drawModal(g, run, W, H, top + 4, navY); this.hits.push(...this.navHits);
      if (this.note){ const lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), ny = navY - 8 - th;
        g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, x, ny, tw, th); lines.forEach((l, i) => T(g, l, W/2, ny + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
      if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
      return;
    }
    const y0 = top + 4;
    // a boss in the fight takes over the top-left card
    const boss = run.foes.find(f => f.kit && f.alive && f.aware);
    // the left column's cards share the width left over by the map, so nothing runs under it on narrow phones
    const cw = this.cw = Math.min(176, W - 107 - 8);
    if (boss){ this.bossCard(g, run, boss, y0, cw); }
    else {
    // dungeon card
    panel(g, 4, y0 + 8, cw, 50, run.name.toUpperCase());
    const gl = 'GRADE ' + roman(run.grade), fl = textWidth(gl) + textWidth(`  ·  FLOOR ${run.floorIdx + 1} OF ${run.floors}`) <= cw - 16 ? `·  FLOOR ${run.floorIdx + 1} OF ${run.floors}` : `·  F${run.floorIdx + 1}/${run.floors}`;
    T(g, gl, 12, y0 + 18, GOLD); T(g, fl, 12 + textWidth(gl) + 6, y0 + 18, DIM);
    T(g, fit(run.deathmarkOn ? (run.d.lastFloor ? 'Deathmark on this floor' : 'Deathmark below') : `Lv ${run.level}  ·  ${run.bossName.replace(/^The /, '')} waits`, cw - 16), 12, y0 + 29, run.deathmarkOn ? RED : DIM);
    const seen = run.roomSeen.reduce((a, b) => a + b, 0);
    T(g, `${run.slain} slain`, 12, y0 + 41, DIM); T(g, mmss(run.t), 4 + Math.round(cw*.4), y0 + 41, DIM); T(g, `${seen}/${run.d.rooms.length} rooms`, 4 + cw - 8, y0 + 41, DIM, 'right');
    }
    // map
    panel(g, W - 107, y0 + 8, 103, 82, 'MAP');
    this.minimap(g, run, W - 107 + 51, y0 + 18);
    // speed
    panel(g, W - 107, y0 + 98, 103, 20);
    ['II', '1x', '2x', '4x'].forEach((t, i) => { const x = W - 101 + i*24, on = (i === 0 && speed === 0) || (i === 1 && speed === 1) || (i === 2 && speed === 2) || (i === 3 && speed === 4);
      if (on){ g.fillStyle = '#4a4460'; g.fillRect(x - 3, y0 + 102, 20, 12); } T(g, t, x + 7, y0 + 104, on ? GOLD : DIM, 'center');
      this.hits.push({x: x - 4, y: y0 + 99, w: 22, h: 18, act: 'speed', v: [0, 1, 2, 4][i]}); });
    // save state: guest, Google account, or local only
    if (cloud){ panel(g, 4, y0 + 98, cw, 20); const on = cloud.status === 'SAVED' || cloud.mode === 'off';
      g.fillStyle = cloud.mode === 'error' || cloud.status === 'OFFLINE' || cloud.status === 'RETRYING' ? '#e0605a' : on ? GREEN : GOLD; g.fillRect(12, y0 + 106, 3, 3);
      T(g, fit(cloud.label, cw - 24), 20, y0 + 104, DIM);
      }
    // loot toast
    if (this.toast){ const dr = this.toast.drop, a = Math.min(1, (6 - this.toast.t) * 2);
      g.globalAlpha = a; panel(g, 4, y0 + 70, cw, 26); blit(g, 'sslot', 8, y0 + 74); if (dr.rar !== 'com') blit(g, 'sring_' + dr.rar, 8, y0 + 74); blit(g, 'ic_' + dr.ic, 9, y0 + 75);
      T(g, fit(dr.name.split(',')[0], cw - 35), 31, y0 + 75, RCOL[dr.rar]);
      T(g, fit(this.toast.up ? `${this.toast.who.toUpperCase()} EQUIPS  ·  +${this.toast.up}` : `${RNAME[dr.rar]}  ·  POWER ${dr.power}`, cw - 35), 31, y0 + 85, this.toast.up ? GREEN : DIM); g.globalAlpha = 1; }
    // banner
    if (this.banner){ const b = this.banner, a = Math.min(1, b.t * 3, (3.2 - b.t) * 2); g.globalAlpha = Math.max(0, a);
      const w = Math.max(textWidth(b.sub), textWidth(b.text)*2) + 24, x = Math.round((W - w)/2), y = Math.round(H*.30);
      panel(g, x, y, w, 30); big(g, b.text, W/2 - textWidth(b.text), y + 3, b.text.startsWith('DEATH') ? '#ff7a6a' : GOLD, 'left'); T(g, b.sub, W/2, y + 19, DIM, 'center'); g.globalAlpha = 1; }

    // bottom: ticker, party, supplies, nav
    const navY = H - 40 - (this.bottom || 0), beltY = navY - 34, partyY = beltY - 72;
    let last = null; for (let i = run.log.length - 1; i >= 0; i--) if (run.log[i].kind !== 'talk'){ last = run.log[i]; break; }
    if (last){ const col = last.kind === 'bad' ? '#ff9a8a' : last.kind === 'gold' ? GOLD : last.kind === 'warn' ? '#ffb070' : '#cfc6e4'; const ln = wrap(last.text, W - 16)[0]; T(g, ln, 8, partyY - 18, col); }
    panel(g, 4, partyY, W - 8, 66, 'PARTY');
    const colw = Math.floor((W - 20) / 2);
    run.heroes.forEach((h, i) => {
      const x = 10 + (i % 2)*colw, y = partyY + 8 + (i >> 1)*28, bw = colw - 34;
      blit(g, 'sslot', x, y); for (const n of heroLayers(h).slice(0, 2)){ const m = META[n]; g.drawImage(atlas, m[0] + 5, m[1] + 4, 16, 16, x + 1, y + 1, 16, 16); }
      if (h.downed){ g.fillStyle = 'rgba(18,16,24,.65)'; g.fillRect(x + 1, y + 1, 16, 16); }
      T(g, h.name, x + 22, y, h.dead ? RED : h.downed ? FAINT : CREAM); T(g, h.dead ? 'FALLEN' : h.downed ? 'DOWN' : 'Lv ' + h.lv, x + 22 + bw, y, h.dead ? RED : FAINT, 'right');
      g.fillStyle = '#121018'; g.fillRect(x + 22, y + 10, bw, 5); g.fillStyle = '#3a1418'; g.fillRect(x + 23, y + 11, bw - 2, 3);
      const v = Math.max(0, h.hp / h.maxHp); g.fillStyle = '#c83a3a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 3); g.fillStyle = '#ee6a5a'; g.fillRect(x + 23, y + 11, Math.round((bw - 2)*v), 1);
      const rc = {knight: '#e8b04a', ranger: '#7fd06a', mage: '#6aa8f0', cleric: '#6aa8f0'}[h.cls];
      const rv = h.cls === 'mage' || h.cls === 'cleric' ? Math.max(.1, 1 - Math.max(0, h.cd2 || 0) / 2.2) : h.cls === 'knight' ? Math.max(.1, 1 - Math.max(0, h.cd2 || 0) / 9) : Math.max(.1, 1 - Math.max(0, h.cd) / 1.05);
      g.fillStyle = '#121018'; g.fillRect(x + 22, y + 15, bw, 3); g.fillStyle = '#1c2034'; g.fillRect(x + 23, y + 16, bw - 2, 1); g.fillStyle = rc; g.fillRect(x + 23, y + 16, Math.round((bw - 2)*rv), 1);
    });
    panel(g, 4, beltY, W - 8, 28);
    const S = run.supplies, belt = [['c_pot_hp', S.pot_hp], ['c_pot_mp', S.pot_mp], ['c_bandage', S.bandage], ['c_bread', S.bread], ['c_torch', S.torch], ['c_scroll', S.scroll], ['c_key', S.key], ['c_bomb', S.bomb]];
    const step = Math.floor((W - 24) / belt.length);
    belt.forEach(([ic, n], i) => slot(g, 12 + i*step + Math.floor((step - 18)/2), beltY + 5, ic, n));
    this.drawNav(g, W, H, navY);

    // tap targets: party portraits, the supply belt, the cards, the ticker and the map
    run.heroes.forEach((h, i) => { const x = 10 + (i % 2)*colw, y = partyY + 8 + (i >> 1)*28; this.hits.push({x: x - 3, y: y - 3, w: colw - 2, h: 26, fn: () => this.open({k: 'hero', id: h.id})}); });
    belt.forEach((b, i) => { const x = 12 + i*step + Math.floor((step - 18)/2); this.hits.push({x: x - 3, y: beltY + 1, w: 24, h: 26, fn: () => this.open({k: 'supply', key: SUP_KEYS[i]})}); });
    if (this.toast) this.hits.push({x: 4, y: y0 + 70, w: cw, h: 26, fn: () => this.open({k: 'item', it: this.toast.drop})});
    this.hits.push({x: 4, y: y0, w: cw, h: 60, fn: () => this.open(boss ? {k: 'boss', id: boss.id} : {k: 'contract'})});
    this.hits.push({x: W - 107, y: y0, w: 103, h: 90, fn: () => this.open({k: 'map'})});
    this.hits.push({x: 4, y: partyY - 24, w: W - 8, h: 18, fn: () => this.open({k: 'log'})});
    this.hits.push(...this.navHits);

    if (run.result) this.results(g, run, W, H);
    if (this.modal && !run.result){ this.drawModal(g, run, W, H, y0, navY); this.hits.push(...this.navHits); }
    if (this.catchUp) this.catchUpCard(g, W, H);
    // a short note, above whatever is open, wrapped to the screen
    if (this.note){ const lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), ny = navY - 8 - th;
      g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, x, ny, tw, th); lines.forEach((l, i) => T(g, l, W/2, ny + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }

  /* the tab bar along the bottom; also sets the tab tap targets (this.navHits) */
  drawNav(g, W, H, navY){
    nine(g, 'slate', 0, navY, W, H - navY + 6);
    const TABK = {hallmap: 0, guild: 0, room: 0, vault: 0, roster: 1, recruits: 1, stash: 4, realm: 2, site: 2, feed: 2, away: 2, town: 2, board: 2, merchant: 2, temple: 2, stables: 2, ranks: 2, request: 2}, act = this.modal && TABK[this.modal.k] != null ? TABK[this.modal.k] : this.mode === 'realm' ? 2 : 3;
    ['Guild', 'Heroes', 'Realm', 'Delve', 'Stash'].forEach((n, i) => { const cx = Math.round(W/10 + i*W/5), on = i === act, tab = 'tab_' + (n === 'Stash' ? 'market' : n === 'Realm' ? 'quests' : n.toLowerCase());
      const [, , w] = META[tab]; g.drawImage(tinted(tab, on ? GOLD : FAINT), Math.round(cx - w/2), navY + 8);
      T(g, n.toUpperCase(), cx, navY + 24, on ? GOLD : FAINT, 'center'); if (on){ g.fillStyle = GOLD; g.fillRect(cx - 10, navY + 2, 20, 1); } });
    this.navHits = [];
    ['guild', 'roster', 'realm', 'delve', 'stash'].forEach((n, i) => { const cx = Math.round(W/10 + i*W/5);
      const fn = n === 'stash' ? () => this.open({k: 'stash', page: 0}) : n === 'guild' ? () => this.open({k: 'hallmap'}) : n === 'roster' ? () => this.open({k: 'roster'}) : n === 'realm' ? () => this.open({k: 'realm'})
        : () => { if (this.live) this.modal = null; else { this.open({k: 'realm'}); this.note = {text: this.delveNote(), t: 0}; } };
      this.navHits.push({x: cx - W/10, y: navY, w: W/5, h: H - navY, fn}); });
  }
  /* the hall view: the map fills the screen; a slim card on top, room plates to tap, the tabs below */
  hallHud(g, run, W, H, top, cloud){
    const G = this.guild, P = G.project, y0 = top + 4, navY = H - 40 - (this.bottom || 0), w = W - 8;
    const ph = P || this.raidRun ? 60 : 48; panel(g, 4, y0 + 8, w, ph, 'THE HALL');
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, 12, y0 + 18, GOLD); T(g, clockText(G), 4 + w - 8, y0 + 18, DIM, 'right');
    let ly = y0 + 30;
    const RR = this.raidRun;
    if (RR){ const up = RR.foes.filter(f => f.alive).length, def = RR.heroes.filter(hh => hh.alive && !hh.downed).length, last = RR.log[RR.log.length - 1];
      T(g, fit(`RAID  ·  ${up} raider${up === 1 ? '' : 's'} in the hall  ·  ${def} defender${def === 1 ? '' : 's'} standing`, w - 16), 12, ly, '#ff9a8a'); ly += 10;
      T(g, fit(last ? last.text : '', w - 16), 12, ly, CREAM); ly += 8; }
    else if (P){ const R = ROOMS[P.room], left = Math.max(0, (P.days - P.done) / buildSpeed(G));
      T(g, fit(`Building ${R.name}${P.tier > 1 ? ', tier ' + P.tier : ''}`, w - 90), 12, ly, CREAM); T(g, `${left.toFixed(1)} DAYS LEFT`, 4 + w - 8, ly, DIM, 'right'); ly += 10;
      g.fillStyle = '#121018'; g.fillRect(12, ly, w - 16, 4); g.fillStyle = '#c9a24a'; g.fillRect(13, ly + 1, Math.round((w - 18)*Math.min(1, P.done / P.days)), 2); ly += 8; }
    else { const c = hallCondition(G); T(g, fit(`${CONDITION[c]}. ${c < 5 ? CONDITION_HINT[c] : 'Tap a room to build or upgrade it.'}`, w - 16), 12, ly, c < 2 ? '#c8a878' : FAINT); ly += 10; }
    const bw = Math.floor((w - 28) / 4);
    [['ROOMS', () => this.open({k: 'guild', tab: 'hall', back: 'hallmap'})], ['CHARTER', () => this.open({k: 'guild', tab: 'charter', back: 'hallmap'})], ['HEROES', () => this.open({k: 'roster', back: 'hallmap'})],
     [this.hallBelow ? 'HALL' : 'VAULT', () => { this.onBelow && this.onBelow(); }]].forEach(([nm, fn], i) => {
      const bx = 12 + i*(bw + 4); nine(g, 'plate', bx, ly, bw, 16, 4); T(g, nm, bx + bw/2, ly + 5, CREAM, 'center'); this.hits.push({x: bx, y: ly, w: bw, h: 16, fn}); });
    const TP = G.realm.trip, out = TP && TP.phase !== 'home' ? TP.party.filter(n => G.heroes[n]).length : 0, home = Object.keys(G.heroes).length - out;
    const msg = fit(`${home} at home${out ? `  ·  ${out} ${TP.phase === 'delve' ? 'on contract' : 'on the road'}` : ''}  ·  drag to look around`, W - 16);
    T(g, msg, W/2, navY - 12, FAINT, 'center');
    this.threatChip(g, W, navY - 34, 'hallmap');
    for (const t of this.tagHits || []) if (t.y > y0 + ph + 8 && t.y + t.h < navY - 14) this.hits.push({x: t.x, y: t.y, w: t.w, h: t.h, fn: () => this.open(t.id === 'vault' ? {k: 'vault', back: 'hallmap'} : t.id === 'forge' && (this.guild.rooms.forge || 0) ? {k: 'forge', back: 'hallmap'} : {k: 'room', id: t.id, back: 'hallmap'})});
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    if (this.note){ const lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), ny = navY - (this.threat() ? 42 : 24) - th;
      g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, x, ny, tw, th); lines.forEach((l, i) => T(g, l, W/2, ny + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }

  /* ---------------------------------------------------------------- the guild: the Charter and the Edicts the Steward works by */
  guildScreen(g, run, x, y, w, h, closeBtn){
    const G = this.guild, C = G.charter, save = () => { this.onGuild && this.onGuild(); };
    const para = (text, px, py, pw, col) => { const lines = wrap(text, pw); lines.forEach((l, i) => T(g, l, px, py + i*10, col || DIM)); return py + lines.length*10; };
    panel(g, x, y, w, h, 'GUILD'); closeBtn();
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, x + 10, y + 12, GOLD); T(g, clockText(G), x + w - 30, y + 12, DIM, 'right');
    const m = this.modal, tab = m.tab || 'hall', tw = Math.floor((w - 24) / 2);
    [['hall', 'THE HALL'], ['charter', 'THE CHARTER']].forEach(([k, nm], i) => { const bx = x + 10 + i*(tw + 4), on = tab === k;
      nine(g, 'plate', bx, y + 24, tw, 18, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, y + 24.5, tw - 1, 17); }
      T(g, nm, bx + tw/2, y + 30, on ? GOLD : FAINT, 'center'); this.hits.push({x: bx, y: y + 24, w: tw, h: 18, fn: () => { m.tab = k; }}); });
    if (tab === 'hall'){ this.hallTab(g, run, x, y + 48, w, h - 48, para, save); this.hits.push({x, y, w, h, fn: () => {}}); return; }
    let ly = y + 50;
    const DIALS = [
      ['temperament', 'TEMPERAMENT', [['Bold', 'Presses on to the stairs and the boss sooner; rests less.'], ['Steady', 'Explores most of a floor, then moves on.'], ['Careful', 'Clears more of each floor and patches up before big fights.']]],
      ['purse', 'PURSE', [['Arm', 'Gear first. A full stash is salvaged from the bottom up.'], ['Build', 'Materials first: a full stash is salvaged deeper, for the hall.'], ['Save', 'Gold first: a full stash is sold rather than salvaged.']]],
      ['care', 'CARE', [['Push', 'Rests late, drinks late, and only pulls out when one hero is left standing.'], ['Balanced', 'Rests when bruised and pulls out when two are down.'], ['Protect', 'Rests early and drinks early; safety before speed.']]]];
    for (const [key, label, opts] of DIALS){
      T(g, label, x + 10, ly, DIM); ly += 10; const bw = Math.floor((w - 28) / 3);
      opts.forEach(([nm], i) => { const bx = x + 10 + i*(bw + 4), on = C[key] === nm;
        nine(g, 'plate', bx, ly, bw, 18, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, ly + .5, bw - 1, 17); }
        T(g, nm.toUpperCase(), bx + bw/2, ly + 6, on ? GOLD : FAINT, 'center');
        this.hits.push({x: bx, y: ly, w: bw, h: 18, fn: () => { C[key] = nm; save(); }}); });
      ly += 21; ly = para(opts.find(o => o[0] === C[key])[1], x + 10, ly, w - 20, FAINT) + 6;
    }
    ly += 2; T(g, 'EDICTS', x + 10, ly, FAINT); T(g, `${C.edicts.length} OF 3`, x + w - 10, ly, C.edicts.length >= 3 ? GOLD : DIM, 'right'); ly += 11;
    const ED = [['servants', 'Clear servants first', 'Kill a boss\'s summoned servants before the boss.', 'leader'], ['leader', 'Go for the leader', 'Ignore servants and strike the boss.', 'servants'],
      ['cleric', 'Guard the cleric', 'The back line never strays far from the cleric.'], ['interrupts', 'Save interrupts', 'Shield Bash is kept for boss casts, always.'],
      ['search', 'Search everything', 'Stop for every chest, shelf and coffin.', 'nosearch'], ['nosearch', 'No detours', 'Only search what is on the way.', 'search'], ['potions', 'Drink early', 'Heroes drink draughts sooner.']];
    const cw2 = Math.floor((w - 24) / 2);
    ED.forEach(([id, nm, desc, clash], i) => { const bx = x + 10 + (i % 2)*(cw2 + 4), by = ly + Math.floor(i / 2)*21, on = C.edicts.includes(id);
      nine(g, 'plate', bx, by, cw2, 18, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, by + .5, cw2 - 1, 17); }
      T(g, fit(nm.toUpperCase(), cw2 - 8), bx + cw2/2, by + 6, on ? GOLD : FAINT, 'center');
      this.hits.push({x: bx, y: by, w: cw2, h: 18, fn: () => {
        if (on) C.edicts = C.edicts.filter(e => e !== id);
        else { C.edicts = C.edicts.filter(e => e !== clash); if (C.edicts.length >= 3){ this.note = {text: 'Three edicts at most. Drop one first.', t: 0}; return; } C.edicts.push(id); }
        this.edictInfo = `${nm}: ${desc}`; save(); }}); });
    ly += Math.ceil(ED.length / 2)*21 + 2;
    ly = para(this.edictInfo || 'Tap an edict to give it as a standing order. The Steward weighs it in every fight.', x + 10, ly, w - 20, FAINT) + 6;
    ly = para('Changes take effect from the next contract.', x + 10, ly, w - 20, DIM) + 4;
    const notes = G.notes.slice(-2).reverse(); if (notes.length && ly < y + h - 24) for (const n of notes){ if (ly > y + h - 14) break; ly = para(n.text, x + 10, ly, w - 20, FAINT) + 2; }
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* ---------------------------------------------------------------- the hall: the project on the go and the rooms */
  hallTab(g, run, x, y, w, h, para, save){
    const G = this.guild, P = G.project; let ly = y;
    if (P){ const R = ROOMS[P.room], sp = buildSpeed(G), left = Math.max(0, (P.days - P.done) / sp);
      T(g, `BUILDING  ${R.name.toUpperCase()}${P.tier > 1 ? '  ·  TIER ' + P.tier : ''}`, x + 10, ly, GOLD); T(g, `${left.toFixed(1)} DAYS LEFT`, x + w - 10, ly, DIM, 'right'); ly += 11;
      const bw = w - 20; g.fillStyle = '#121018'; g.fillRect(x + 10, ly, bw, 5); g.fillStyle = '#c9a24a'; g.fillRect(x + 11, ly + 1, Math.round((bw - 2)*Math.min(1, P.done / P.days)), 3); ly += 9;
      const workers = Object.values(G.heroes).filter(hh => hh.duty === 'build' && !injured(G, hh)).length;
      T(g, fit(`Speed ${sp.toFixed(1)}x  ·  ${workers} hero${workers === 1 ? '' : 'es'} working${P.craftsmen ? '  ·  craftsmen hired' : ''}`, w - 20), x + 10, ly, FAINT); ly += 13;
      for (const o of P.objectives){ const O = OBJECTIVES[o.id], rw = o.reward === 'rush' ? 'Reward: 40% of the build done at once' : `Reward: ${PERKS[P.room]}`;
        const st = o.done ? 'DONE' : o.accepted ? 'ACCEPTED' : null;
        ly = para(O.text, x + 10, ly, w - 80, o.done ? GREEN : CREAM) ; ly = para(rw, x + 10, ly, w - 80, FAINT);
        if (st) T(g, st, x + w - 10, ly - 18, o.done ? GREEN : GOLD, 'right');
        else { const bx = x + w - 62; this.button(g, bx, ly - 22, 52, 'ACCEPT', null); this.hits[this.hits.length - 1].fn = () => { o.accepted = true; save(); this.note = {text: 'The Steward will work towards it.', t: 0}; }; }
        ly += 4; }
      ly += 2;
    } else { ly = para('Nothing is being built. Tap a room to start work on it.', x + 10, ly, w - 20, FAINT) + 6; }
    // the rooms, three to a row
    const cols = 3, cw = Math.floor((w - 20 - (cols - 1)*4) / cols), ch = 30;
    ROOM_ORDER.forEach((id, i) => { const R = ROOMS[id], t = G.rooms[id] || 0, bx = x + 10 + (i % cols)*(cw + 4), by = ly + Math.floor(i / cols)*(ch + 4), busy = P && P.room === id;
      nine(g, 'slate', bx, by, cw, ch); T(g, fit(R.name, cw - 8), bx + 5, by + 6, t ? CREAM : FAINT);
      for (let k = 0; k < maxTier(id); k++){ g.fillStyle = k < t ? GOLD : '#3a3448'; g.fillRect(bx + 6 + k*7, by + 19, 5, 4); }
      if (busy) T(g, 'BUILDING', bx + cw - 5, by + 18, GOLD, 'right');
      this.hits.push({x: bx, y: by, w: cw, h: ch, fn: () => this.open({k: id === 'vault' ? 'vault' : 'room', id, prev: this.modal})}); });
    ly += Math.ceil(ROOM_ORDER.length / cols)*(ch + 4) + 4;
    T(g, fit(`Scrap ${G.materials.scrap}  ·  dust ${G.materials.dust}  ·  essence ${G.materials.essence}  ·  shards ${G.materials.ember}`, w - 20), x + 10, ly, FAINT); ly += 12;
    const last = (G.notes || []).slice(-1)[0]; if (last && ly < y + h - 24) para(last.text, x + 10, ly, w - 20, DIM);
  }
  /* one room: what it does now, what the next tier brings, and how to pay for it */
  roomSheet(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, m = this.modal, R = ROOMS[m.id], t = G.rooms[m.id] || 0, save = () => { this.onGuild && this.onGuild(); };
    panel(g, x, y, w, h, R.name.toUpperCase()); closeBtn();
    let ly = y + 12; const tl = t ? `${m.id === 'vault' ? 'LEVEL' : 'TIER'} ${t} OF ${maxTier(m.id)}` : 'NOT BUILT'; T(g, fit(R.what, w - 50 - textWidth(tl)), x + 10, ly, DIM); T(g, tl, x + w - 30, ly, t ? GOLD : FAINT, 'right'); ly += 14;
    T(g, 'NOW', x + 10, ly, FAINT); ly = para(R.eff(t), x + 46, ly, w - 56, CREAM) + 4;
    if ((G.perks || {})[m.id]) { T(g, 'PERK', x + 10, ly, FAINT); ly = para(PERKS[m.id], x + 46, ly, w - 56, GREEN) + 4; }
    if (m.id === 'forge' && t){ this.button(g, x + 10, ly, w - 20, 'OPEN THE FORGE', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'forge', prev: m, back: m.back}); ly += 26; }
    if (t >= maxTier(m.id)){ para('Fully built.', x + 10, ly + 4, w - 20, GOLD); this.hits.push({x, y, w, h, fn: () => {}}); return; }
    T(g, 'NEXT', x + 10, ly, FAINT); ly = para(R.eff(t + 1), x + 46, ly, w - 56, GREEN) + 8;
    m.opt = m.opt || {materials: G.charter.purse === 'Build', craftsmen: false};
    const c = projectCost(G, m.id, m.opt), mats = Object.entries(c.mats).filter(([, v]) => v).map(([k, v]) => `${v + (c.extra[k] || 0)} ${k === 'ember' ? 'shards' : k}`);
    T(g, 'COST', x + 10, ly, FAINT); ly = para(`${c.gold.toLocaleString('en')} gold${mats.length ? ', ' + mats.join(', ') : ''}  ·  ${c.days} days of work`, x + 46, ly, w - 56, CREAM) + 8;
    // how to pay: toggles
    T(g, 'HOW THE GUILD PAYS', x + 10, ly, FAINT); ly += 11;
    const tog = (key, label, desc) => { const on = !!m.opt[key]; nine(g, 'plate', x + 10, ly, w - 20, 18, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, ly + .5, w - 21, 17); }
      T(g, (on ? '[x] ' : '[ ] ') + label, x + 18, ly + 6, on ? GOLD : DIM); this.hits.push({x: x + 10, y: ly, w: w - 20, h: 18, fn: () => { m.opt[key] = !m.opt[key]; }}); ly += 20; ly = para(desc, x + 10, ly, w - 20, FAINT) + 4; };
    tog('materials', 'USE SALVAGE MATERIALS', 'Iron scrap, dust, essence and shards cover up to 40% of the gold.');
    tog('craftsmen', 'HIRE TOWN CRAFTSMEN', 'Half again the gold; the work goes 70% faster.');
    const workers = Object.values(G.heroes).filter(hh => hh.duty === 'build').length;
    ly = para(`Hero labour: ${workers} on building duty (+30% speed each; Strong more, Lazy less). Set duties in the Heroes tab.`, x + 10, ly + 2, w - 20, FAINT) + 2;
    ly = para('Each project also offers two optional objectives once work starts.', x + 10, ly, w - 20, FAINT) + 8;
    const busy = !!G.project, ok = !busy && canAfford(G, c), why = busy ? `Busy: the ${ROOMS[G.project.room].name} is being built` : !ok ? 'Not enough gold or materials yet' : null;
    const bw = 150, bx = Math.round(x + w/2 - bw/2);
    this.button(g, bx, ly, bw, ok ? 'START BUILDING' : 'CAN\'T START', null, ok ? GOLD : FAINT);
    this.hits[this.hits.length - 1].fn = () => { if (!ok){ this.note = {text: why, t: 0}; return; } startProject(G, m.id, m.opt); save(); this.open(m.prev || (m.back ? {k: m.back} : {k: 'guild', tab: 'hall'})); };
    if (why) para(why + '.', x + 10, ly + 24, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* the roster: everyone in the guild, their duty at home, and the tavern */
  rosterScreen(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, save = () => { this.onGuild && this.onGuild(); };
    const T0 = G.realm.trip, out = new Set(T0 && T0.phase !== 'home' ? T0.party : []);
    const names = Object.keys(G.heroes);
    panel(g, x, y, w, h, 'HEROES'); closeBtn();
    T(g, `${names.length} OF ${rosterCap(G) + ((G.perks || {}).barracks || 0)} BEDS`, x + 10, y + 12, DIM); T(g, clockText(G), x + w - 30, y + 12, FAINT, 'right');
    const DUTY = ['party', 'train', 'build', 'smith', 'rest', 'guard'], DN = {party: 'CONTRACTS', train: 'TRAIN', build: 'BUILD', smith: 'SMITH', rest: 'REST', guard: 'GUARD'};
    const shift = guardShift(G, Math.floor(((G.clock || 0) % DAY) / (DAY/24)), [...out]);
    let ly = y + 26; const rh = 30;
    names.forEach((n, i) => { const hh = G.heroes[n], ry = ly + i*rh, live = run && run.heroes.find(q => q.name === n);
      g.fillStyle = '#16131e'; g.fillRect(x + 8, ry, 22, 26); for (const L of heroLayers({cls: hh.cls, gear: hh.gear || {}}).slice(0, 2)){ const mm = META[L]; if (mm) g.drawImage(atlas, mm[0] + 5, mm[1] + 4, 16, 16, x + 11, ry + 5, 16, 16); }
      T(g, n, x + 36, ry + 2, CREAM); T(g, `LV ${hh.lv || 1}`, x + 36 + textWidth(n) + 6, ry + 2, GOLD); T(g, fit(`${hh.cls.toUpperCase()}  ·  ${(hh.traits || []).map(t => TRAITS[t] ? TRAITS[t][0] : t).join(', ')}`, w - 36 - 10 - 64 - 30), x + 36, ry + 12, FAINT);
      const status = out.has(n) ? (T0.phase === 'delve' ? 'ON CONTRACT' : 'ON THE ROAD') : injured(G, hh) ? `WOUNDED ${((hh.injuredUntil - G.clock)/DAY).toFixed(1)}D` : hh.duty === 'guard' ? (shift.post.includes(n) ? 'ON POST' : 'OFF SHIFT, ASLEEP') : moodWord(hh.mood || 0).toUpperCase();
      // the duty chip: tap to change what they do at home
      const bw = 64, bx = x + w - 10 - bw; nine(g, 'plate', bx, ry + 1, bw, 14, 4); T(g, DN[hh.duty || 'party'], bx + bw/2, ry + 4, GOLD, 'center');
      T(g, fit(status, bw + 20), x + w - 10, ry + 17, out.has(n) ? DIM : injured(G, hh) ? '#ffb070' : FAINT, 'right');
      this.hits.push({x: bx, y: ry, w: bw, h: 16, fn: () => { const d = DUTY[(DUTY.indexOf(hh.duty || 'party') + 1) % DUTY.length]; hh.duty = d; save();
        this.note = {text: {party: `${n} goes on contracts when picked.`, train: (G.rooms.yard ? `${n} trains at home.` : `${n} trains at home (build a Training yard for it to count).`), build: `${n} works on the building site.`, smith: (G.rooms.forge ? `${n} works the forge.` : `${n} would work the forge (build one first).`), rest: `${n} rests at home.`, guard: `${n} guards the treasure room for ${guardWage(hh)} gold a day.`}[d], t: 0}; }});
      if (live) this.hits.push({x: x + 4, y: ry, w: w - 90, h: rh - 2, fn: () => this.open({k: 'hero', id: live.id, prev: this.modal})}); });
    ly += names.length*rh + 6;
    ly = para('Every party takes one knight and one cleric; two more volunteer by their traits and mood. Heroes on other duties stay home unless the party is short. Guards are paid a hero\'s daily wage; a Loyal guard never leaves the post.', x + 10, ly, w - 20, FAINT) + 8;
    const t = G.rooms.tavern || 0, bw = 170, bx = Math.round(x + w/2 - bw/2);
    this.button(g, bx, ly, bw, t ? `TAVERN  ·  ${(G.recruits || []).length} RECRUITS` : 'NO TAVERN YET', null, t ? GOLD : FAINT);
    this.hits[this.hits.length - 1].fn = () => { if (!t){ this.note = {text: 'Build a Tavern in the hall to find recruits.', t: 0}; return; } this.open({k: 'recruits', prev: this.modal}); };
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  recruitSheet(g, run, x, y, w, h, closeBtn, para){
    const G = this.guild, save = () => { this.onGuild && this.onGuild(); };
    panel(g, x, y, w, h, 'TAVERN'); closeBtn();
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, x + 10, y + 12, GOLD); T(g, `${Object.keys(G.heroes).length} OF ${rosterCap(G) + ((G.perks || {}).barracks || 0)} BEDS`, x + w - 30, y + 12, DIM, 'right');
    let ly = y + 28; const R = G.recruits || [];
    if (!R.length) ly = para('Nobody is looking for work today. New faces come in every few days.', x + 10, ly, w - 20, FAINT) + 6;
    R.forEach((p, i) => { nine(g, 'slate', x + 8, ly, w - 16, 52);
      g.fillStyle = '#16131e'; g.fillRect(x + 14, ly + 6, 22, 40); for (const L of heroLayers({cls: p.cls, gear: {}})){ const mm = META[L]; if (mm) spr(g, L, x + 25, ly + 44, false, 1); }
      T(g, p.name, x + 44, ly + 6, CREAM); T(g, `${p.cls.toUpperCase()}  ·  LV ${p.lv}  ·  ACUMEN ${p.acumen.toFixed(2)}`, x + 44, ly + 16, DIM);
      T(g, fit(p.traits.map(t => TRAITS[t][0]).join(' · '), w - 130), x + 44, ly + 27, GOLD);
      this.button(g, x + w - 84, ly + 26, 70, `${p.fee} GOLD`, null); this.hits[this.hits.length - 1].fn = () => { const r = hire(G, i); save();
        this.note = {text: r === 'ok' ? `${p.name} joins the guild.` : r === 'full' ? 'No free beds. Build up the Barracks.' : r === 'cost' ? 'Not enough gold.' : '...', t: 0}; };
      ly += 56; });
    ly = para('Recruits start in plain gear and know nothing of the bosses. Acumen is how well they read a fight; it grows with training and experience.', x + 10, ly + 2, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* ---------------------------------------------------------------- the stash: everything fits on one screen, 30 items a page */
  stash(g, run, x, y, w, h, closeBtn){
    const G = this.guild, m = this.modal, act = fn => () => { fn(); this.onGuild && this.onGuild(); };
    const para = (text, px, py, pw, col) => { const lines = wrap(text, pw); lines.forEach((l, i) => T(g, l, px, py + i*10, col || DIM)); return py + lines.length*10; };
    panel(g, x, y, w, h, 'STASH'); closeBtn();
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, x + 10, y + 12, GOLD); T(g, `${G.stash.length} / ${stashCap(G) + 10*((G.perks || {}).vault || 0)}  ·  LOCKS ${lockedCount(G)}/${lockSlots(G)}`, x + w - 30, y + 12, DIM, 'right');
    T(g, Object.entries(MATERIALS).map(([k, nm]) => `${nm.split(' ')[1]} ${G.materials[k] || 0}`).join('  ·  '), x + 10, y + 24, FAINT);
    const RANK = {anc: 5, leg: 4, epi: 3, rar: 2, unc: 1, com: 0};
    const items = G.stash.slice().sort((a, b) => (RANK[b.rar] - RANK[a.rar]) || (b.power - a.power));
    const cols = 6, rows = 5, per = cols*rows, pages = Math.max(1, Math.ceil(items.length / per)), page = Math.min(m.page || 0, pages - 1);
    const cw = Math.floor((w - 20) / cols), gy = y + 38;
    for (let i = 0; i < per; i++){
      const it = items[page*per + i], cx = x + 10 + (i % cols)*cw + Math.floor((cw - 26)/2), cy = gy + Math.floor(i / cols)*30;
      blit(g, 'bslot', cx, cy); if (!it) continue;
      if (frameFor(it)) blit(g, 'bring_' + frameFor(it), cx, cy); blit(g, 'ic_' + it.ic, cx + 5, cy + 5);
      if (it.locked){ g.fillStyle = GOLD; g.fillRect(cx + 21, cy + 2, 3, 3); }
      if (this.sel === it.uid){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx - .5, cy - .5, 27, 27); }
      this.hits.push({x: cx - 2, y: cy - 2, w: 30, h: 30, fn: () => { this.sel = this.sel === it.uid ? null : it.uid; }});
    }
    let ly = gy + rows*30 + 2;
    if (pages > 1){
      g.fillStyle = GOLD; for (let i = 0; i < 4; i++){ g.fillRect(x + w/2 - 40 + i, ly + 4 - i, 1, 1 + i*2); g.fillRect(x + w/2 + 43 - i, ly + 4 - i, 1, 1 + i*2); }
      T(g, `PAGE ${page + 1} OF ${pages}`, x + w/2 + 2, ly + 1, DIM, 'center');
      this.hits.push({x: x + w/2 - 52, y: ly - 6, w: 26, h: 20, fn: () => { m.page = (page + pages - 1) % pages; this.sel = null; }});
      this.hits.push({x: x + w/2 + 30, y: ly - 6, w: 26, h: 20, fn: () => { m.page = (page + 1) % pages; this.sel = null; }});
      ly += 14;
    }
    if (!items.length){ ly = para('The stash is empty. Whatever the party carries home that nobody wears ends up here.', x + 10, ly + 4, w - 20, FAINT); }
    const it = G.stash.find(q => q.uid === this.sel);
    if (it){
      const best = bestFor(G, it);
      const cmp = !Object.keys(G.heroes).length ? {text: 'Heroes can be kitted out once they are back from their first contract.', col: FAINT}
        : best && best.up > 0 ? {text: `Best on ${best.name}: +${best.up} over their ${SLOTNAME[best.sl].toLowerCase()}.`, col: GREEN} : {text: 'Nobody would wear it better than what they have.', col: FAINT};
      ly = itemLines(g, it, x + 10, ly + 4, w - 20, cmp);
      // who can wear it, with what it would change; tap a name to put it on them for the next contract
      const who = Object.entries(G.heroes).filter(([, hh]) => canUse(hh.cls, it));
      if (who.length){ const per = Math.min(who.length, 4), bw = Math.floor((w - 20 - (per - 1)*4) / per);   // four to a row, so names stay readable on a big roster
        who.forEach(([name, hh], i) => { const sl = it.slot === 'ring' ? (score(hh.gear.ring, hh.cls) <= score(hh.gear.ring2, hh.cls) ? 'ring' : 'ring2') : it.slot;
          const up = score(it, hh.cls) - score(hh.gear[sl], hh.cls), bx = x + 10 + (i % per)*(bw + 4), ly2 = ly + Math.floor(i / per)*24;
          nine(g, 'plate', bx, ly2, bw, 20, 4); T(g, fit(name.toUpperCase(), bw - 6), bx + bw/2, ly2 + 3, CREAM, 'center'); T(g, (up >= 0 ? '+' : '') + up, bx + bw/2, ly2 + 11, up > 0 ? GREEN : RED, 'center');
          this.hits.push({x: bx, y: ly2, w: bw, h: 20, fn: act(() => { equipFrom(G, it.uid, name); this.sel = null; this.note = {text: `${name} will wear it from the next contract.`, t: 0}; })}); });
        ly += 24*Math.ceil(who.length / per); }
      const bw = Math.floor((w - 28) / 3), y2 = ly;
      const sp = sellPrice(it), sy = Object.entries(salvageYield(it)).map(([k, n]) => `${n} ${MATERIALS[k].split(' ')[1].toLowerCase()}`).join(', ');
      if (!it.locked){
        this.button(g, x + 10, y2, bw, 'SELL', null); this.hits[this.hits.length - 1].fn = act(() => { sell(G, it.uid); this.sel = null; this.note = {text: `Sold for ${sp} gold.`, t: 0}; });
        this.button(g, x + 14 + bw, y2, bw, 'SALVAGE', null); this.hits[this.hits.length - 1].fn = act(() => { salvage(G, it.uid); this.sel = null; this.note = {text: `Salvaged: ${sy}.`, t: 0}; });
      }
      this.button(g, x + 18 + bw*2, y2, bw, it.locked ? 'UNLOCK' : 'LOCK', null); this.hits[this.hits.length - 1].fn = act(() => { if (toggleLock(G, it.uid) === 'full') this.note = {text: `All ${lockSlots(G)} lock slots are taken. Each treasure room level adds two.`, t: 0}; });
      ly = y2 + 24;
      if (!it.locked) para(`Sells for ${sp} gold. Salvaging gives ${sy}.`, x + 10, ly, w - 20, FAINT);
      else para('Locked: raiders never take it, and it is never sold or salvaged.', x + 10, ly, w - 20, FAINT);
    } else if (items.length){
      ly = para('Tap an item to read it, give it to a hero, sell it or salvage it. The Steward fits clear upgrades before each contract and clears out the least valuable pieces when the stash is full.', x + 10, ly + 4, w - 20, FAINT);
    }
    const last = G.notes[G.notes.length - 1]; if (last && ly < y + h - 30) para(last.text, x + 10, y + h - 24, w - 20, DIM);
    this.hits.push({x, y, w, h, fn: () => {}});
  }

  /* ---------------------------------------------------------------- title: the guild needs an account before it runs */
  title(g, W, H, top, cloud){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; }   // what was drawn underneath is covered
    this.hits = [];
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#120f1a'); gr.addColorStop(.55, '#0b0910'); gr.addColorStop(1, '#07060a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    glow(g, W/2, H*.33, 110, '255,190,110', .16);
    const ic = TITLE_ICON, s = 96, iy = Math.round(H*.33 - s/2 - 18);
    if (ic.complete && ic.naturalWidth){ const ix = Math.round(W/2 - s/2); g.save(); g.beginPath(); g.roundRect ? g.roundRect(ix, iy, s, s, 22) : g.rect(ix, iy, s, s); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(ic, ix, iy, s, s); g.imageSmoothingEnabled = false; g.restore(); }
    const tw = big(g, 'IRONQUILL', -999, -999, GOLD); big(g, 'IRONQUILL', Math.round(W/2 - tw/2), iy + s + 10, GOLD);
    T(g, 'A GUILD THAT RUNS ITSELF', W/2, iy + s + 36, DIM, 'center');
    const by = Math.round(H*.68), bw = 168, bx = Math.round(W/2 - bw/2);
    const busy = cloud.mode === 'connecting' || cloud.signingIn;
    if (cloud.mode === 'error') { T(g, 'No connection. Connect to the internet to sign in.', W/2, by + 6, RED, 'center'); this.button(g, bx, by + 20, bw, 'TRY AGAIN', 'retry'); }
    else if (busy) T(g, cloud.signingIn ? 'Signing in...' : 'Connecting...', W/2, by + 6, DIM, 'center');
    else { this.button(g, bx, by, bw, 'SIGN IN WITH GOOGLE', 'signin'); T(g, 'Your guild is saved to your account and', W/2, by + 30, FAINT, 'center'); T(g, 'follows you to any device.', W/2, by + 40, FAINT, 'center'); }
    if (cloud.lastError) T(g, cloud.lastError, W/2, by + 56, RED, 'center');
    T(g, (window.APP_VERSION || '').toUpperCase(), W/2, H - (this.bottom || 0) - 14, FAINT, 'center');
  }

  /* ---------------------------------------------------------------- pop-up panels: everything fits on one screen, nothing scrolls */
  drawModal(g, run, W, H, y0, navY){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; }   // what was drawn underneath is covered
    const m = this.modal, close = () => { this.modal = m.prev ? m.prev : m.back ? {k: m.back} : null; };
    this.hits = [];
    g.fillStyle = 'rgba(7,6,10,.74)'; g.fillRect(0, 0, W, H);
    const x = 8, y = y0 + 14, w = W - 16, h = navY - 10 - y;
    const closeBtn = () => { const bx = x + w - 20, by = y + 4; g.fillStyle = '#2c2839'; g.fillRect(bx, by, 14, 12); T(g, 'X', bx + 7, by + 3, CREAM, 'center'); this.hits.push({x: bx - 6, y: by - 6, w: 26, h: 24, fn: close}); };
    const para = (text, px, py, pw, col) => { const lines = wrap(text, pw); lines.forEach((l, i) => T(g, l, px, py + i*10, col || DIM)); return py + lines.length*10; };
    if (m.k === 'hero'){
      const heroes = run.heroes, idx = Math.max(0, heroes.findIndex(q => q.id === m.id)), hr = heroes[idx], c = CLASSES[hr.cls];
      panel(g, x, y, w, h, hr.name.toUpperCase());
      closeBtn();
      // previous / next hero
      g.fillStyle = GOLD; for (let i = 0; i < 4; i++){ g.fillRect(x + 10 + i, y + 9 - i, 1, 1 + i*2); g.fillRect(x + 27 - i, y + 9 - i, 1, 1 + i*2); }   // previous / next arrows
      this.hits.push({x: x + 2, y: y, w: 14, h: 20, fn: () => this.open({k: 'hero', id: heroes[(idx + heroes.length - 1) % heroes.length].id, prev: m.prev})});
      this.hits.push({x: x + 17, y: y, w: 14, h: 20, fn: () => this.open({k: 'hero', id: heroes[(idx + 1) % heroes.length].id, prev: m.prev})});
      // the hero as they look right now, twice size
      g.fillStyle = '#16131e'; g.fillRect(x + 8, y + 20, 64, 84);
      for (const n of heroLayers(hr)) spr(g, n, x + 40, y + 92, false, 2);
      if (hr.downed){ g.fillStyle = 'rgba(18,16,24,.6)'; g.fillRect(x + 8, y + 20, 64, 84); }
      const cx = x + 80; let ly = y + 22;
      const status = hr.dead ? 'FALLEN' : hr.downed ? 'DOWN' : hr.caged ? 'CAGED' : run.inFight ? 'FIGHTING' : hr.act ? 'SEARCHING' : 'EXPLORING';
      T(g, `${hr.cls.toUpperCase()}  ·  LV ${hr.lv}`, cx, ly, GOLD); T(g, status, x + w - 10, ly, hr.dead || hr.downed ? RED : DIM, 'right'); ly += 12;
      g.fillStyle = '#121018'; g.fillRect(cx, ly, w - 90, 6); g.fillStyle = '#3a1418'; g.fillRect(cx + 1, ly + 1, w - 92, 4);
      g.fillStyle = '#c83a3a'; g.fillRect(cx + 1, ly + 1, Math.round((w - 92)*Math.max(0, hr.hp/hr.maxHp)), 4);
      const ns = run.ns || 1, need = xpNeed(hr.lv || 1);
      T(g, `${Math.max(0, Math.round(hr.hp*ns))} / ${Math.round(hr.maxHp*ns)}`, x + w - 10, ly + 8, DIM, 'right');
      g.fillStyle = '#121018'; g.fillRect(cx, ly + 9, 44, 3); g.fillStyle = '#6a5ac8'; g.fillRect(cx + 1, ly + 10, Math.round(42*Math.min(1, (hr.xp || 0)/need)), 1); T(g, 'XP', cx + 48, ly + 8, FAINT); ly += 18;
      const dmg = c.dmg.map(v => Math.round(v*hr.mult*(hr.lvF || 1)*ns*(1 + ((hr.st && hr.st.dmg) || 0))));
      const learned = hr.acumen - (hr.baseAcumen || hr.acumen);
      [['POWER', String(hr.power)], ['DAMAGE', `${dmg[0]}-${dmg[1]}`], ['ARMOUR', Math.round(Math.min(.6, c.armour + ((hr.st && hr.st.armour) || 0))*100) + '%'], ['ACUMEN', hr.acumen.toFixed(2) + (learned > .004 ? `  (+${learned.toFixed(2)})` : '')], ['KILLS', String(hr.kills || 0)]]
        .forEach(([k, v]) => { T(g, k, cx, ly, FAINT); T(g, v, x + w - 10, ly, CREAM, 'right'); ly += 11; });
      if (hr.rot) { T(g, 'Grave rot', cx, ly, '#8fd46a'); ly += 11; }
      // equipment: tap a slot to read it
      let ey = y + 112; T(g, 'EQUIPMENT', x + 10, ey, FAINT); ey += 10;
      const slots = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'], sw = Math.floor((w - 20) / 5);
      slots.forEach((sl, i) => { const it = hr.gear[sl], sx = x + 10 + (i % 5)*sw + Math.floor((sw - 26)/2), sy = ey + Math.floor(i / 5)*30;
        blit(g, 'bslot', sx, sy); if (it){ if (frameFor(it)) blit(g, 'bring_' + frameFor(it), sx, sy); blit(g, 'ic_' + it.ic, sx + 5, sy + 5); }
        if (this.sel === sl){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(sx - .5, sy - .5, 27, 27); }
        this.hits.push({x: sx - 2, y: sy - 2, w: 30, h: 30, fn: () => { this.sel = this.sel === sl ? null : sl; }}); });
      ey += 62;
      const it = this.sel ? hr.gear[this.sel] : null;
      if (it) ey = itemLines(g, it, x + 10, ey, w - 20);
      else { T(g, 'Tap a slot to see the item.', x + 10, ey, FAINT); ey += 14; }
      // who they are: traits (tap one to read it), mood and bonds
      { let tx = x + 10; T(g, 'TRAITS', tx, ey, FAINT); tx += 42;
        for (const t of traitsOf(hr)){ const nm = TRAITS[t][0], tw = textWidth(nm); T(g, nm, tx, ey, GOLD); const desc = TRAITS[t][1]; this.hits.push({x: tx - 2, y: ey - 3, w: tw + 4, h: 12, fn: () => { this.note = {text: `${nm}: ${desc}`, t: 0}; }}); tx += tw + 10; }
        ey += 11; T(g, 'MOOD', x + 10, ey, FAINT); T(g, moodWord(hr.mood || 0), x + 52, ey, (hr.mood || 0) < -.2 ? '#ffb070' : (hr.mood || 0) > .2 ? GREEN : CREAM); ey += 11;
        const others = run.heroes.filter(o => o !== hr).map(o => [o.name, (run.bonds || {})[pairKey(hr.name, o.name)] || 0]).sort((a, b) => b[1] - a[1]);
        T(g, 'BONDS', x + 10, ey, FAINT); T(g, fit(others.map(([n, v]) => `${n} ${bondWord(v).toLowerCase()}`).join(' · '), w - 62), x + 52, ey, DIM); ey += 15; }
      T(g, 'ABILITIES', x + 10, ey, FAINT); ey += 10;
      for (const [name, key, cd, desc] of ABILITIES[hr.cls]){ const left = Math.max(0, hr[key] || 0);
        T(g, name, x + 10, ey, CREAM); T(g, left > 0 ? `${Math.ceil(left)}s` : 'READY', x + w - 10, ey, left > 0 ? DIM : GREEN, 'right');
        ey = para(desc, x + 10, ey + 10, w - 20, FAINT) + 3; }
      this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'item'){
      const it = m.it, owner = run.heroes.find(q => Object.values(q.gear).includes(it));
      const lines = 2 + (it.affixes || []).length + (it.unique ? wrap(UNIQUE[it.unique][2], w - 20).length : 0);
      const ph = 52 + lines*10, py = Math.round((y + navY - ph)/2);
      panel(g, x, py, w, ph, 'ITEM'); closeBtn.call(this);
      const ly = itemLines(g, it, x + 10, py + 12, w - 20);
      T(g, owner ? `Worn by ${owner.name}.` : 'Carried home for the guild stash.', x + 10, ly + 2, FAINT);
      this.hits.push({x, y: py, w, h: ph, fn: () => {}});
    } else if (m.k === 'guild'){
      this.guildScreen(g, run, x, y, w, h, closeBtn);
    } else if (m.k === 'roster'){
      this.rosterScreen(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'room'){
      this.roomSheet(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'vault'){
      this.vaultSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'forge'){
      this.forgeSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'recruits'){
      this.recruitSheet(g, run, x, y, w, h, closeBtn, para);
    } else if (m.k === 'stash'){
      this.stash(g, run, x, y, w, h, closeBtn);
    } else if (m.k === 'supply' || m.k === 'contract'){
      let title, lines = [], col = CREAM, head = '';
      if (m.k === 'supply'){ const [nm, desc] = SUPPLY[m.key]; title = 'SUPPLIES'; head = `${nm}  ·  ${run.supplies[m.key]}`; lines = [desc]; }
      else { title = 'CONTRACT'; head = run.name; lines = [`Grade ${roman(run.grade)}, level ${run.level}, ${run.floors} floor${run.floors > 1 ? 's' : ''}.${run.floors > 1 ? ' A lieutenant holds the way down on each floor above the last.' : ''}`, run.deathmarkOn ? `The last floor is a Deathmark battle against ${run.bossName.replace(/^The /, 'the ')}: any hero who falls there is lost for good.` : `${run.bossName} waits on the last floor. Heroes who fall here are hurt, not lost.`, `Gold so far: ${run.gold.toLocaleString('en')}. Items for the guild: ${run.items.length}.`]; }
      const ph = 46 + lines.reduce((a, l) => a + wrap(l, w - 20).length*10 + 4, 0), py = Math.round((y + navY - ph)/2);
      panel(g, x, py, w, ph, title); closeBtn.call(this);
      T(g, head, x + 10, py + 12, col); let ly = py + 26; for (const l of lines) ly = para(l, x + 10, ly, w - 20) + 4;
      this.hits.push({x, y: py, w, h: ph, fn: () => {}});
    } else if (m.k === 'boss'){
      const f = run.foes.find(q => q.id === m.id) || run.foes.find(q => q.kit && q.alive); if (!f){ this.modal = null; return; }
      const known = (run.know[f.kit] || 0) > 0, info = BOSSINFO[f.kit];
      panel(g, x, y, w, Math.min(h, 60 + info.length*34), f.lt ? 'LIEUTENANT' : 'DEATHMARK'); closeBtn();
      T(g, f.name.toUpperCase(), x + 10, y + 12, f.lt ? GOLD : '#ff8a6a');
      let ly = para(known ? `Met ${run.know[f.kit]} time${run.know[f.kit] > 1 ? 's' : ''} before: the party knows its moves.` : 'First meeting: moves are learned as they are seen.', x + 10, y + 24, w - 20, FAINT) + 6;
      for (const [nm, desc] of info){ const seen = known || this.seen.has(nm);
        T(g, seen ? nm : '???', x + 10, ly, seen ? CREAM : FAINT); ly = para(seen ? desc : 'Not seen yet.', x + 10, ly + 10, w - 20, seen ? DIM : FAINT) + 6; }
      this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'log'){
      panel(g, x, y, w, h, 'CHRONICLE'); closeBtn();
      const rows = []; for (const l of run.log){ const col = l.kind === 'bad' ? '#ff9a8a' : l.kind === 'gold' ? GOLD : l.kind === 'warn' ? '#ffb070' : l.kind === 'talk' ? FAINT : '#cfc6e4';
        for (const ln of wrap(l.text, w - 20)) rows.push([ln, col]); }
      const fit = Math.floor((h - 26) / 10), show = rows.slice(-fit);
      show.forEach(([ln, col], i) => T(g, ln, x + 10, y + 14 + i*10, col));
      this.hits.push({x, y, w, h, fn: () => {}});
    } else if (m.k === 'map'){
      const mh = Math.min(h, 260); panel(g, x, y, w, mh, 'MAP'); closeBtn();
      this.minimap(g, run, x + w/2, y + 14, w - 20, mh - 50);
      T(g, `Floor ${run.floorIdx + 1} of ${run.floors}  ·  ${run.roomSeen.reduce((a, b) => a + b, 0)}/${run.d.rooms.length} rooms seen`, x + w/2, y + mh - 14, DIM, 'center');
      this.hits.push({x, y, w, h: mh, fn: () => {}});
    } else if (m.k === 'site'){ this.siteSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'request'){ this.requestSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'ranks'){ this.ranksSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'board'){ this.boardSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'merchant'){ this.merchantSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'temple'){ this.templeSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'stables'){ this.stablesSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'feed'){ this.feedSheet(g, x, y, w, h, closeBtn, para);
    } else if (m.k === 'away'){ this.awaySheet(g, x, y, w, h, closeBtn, para); }
    this.hits.push({x: 0, y: 0, w: W, h: H, fn: close});
  }



  /* ---------------------------------------------------------------- Greywater: the square, and the five places in it */
  townHud(g, W, H, top, cloud){
    const G = this.guild, y0 = top + 4, navY = H - 40 - (this.bottom || 0), w = W - 8, st = standing(G), nx = nextStanding(G), wx = weatherAt(G);
    panel(g, 4, y0 + 8, w, 48, 'GREYWATER');
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, 12, y0 + 18, GOLD); T(g, `${clockText(G)}  ·  ${wx.name.toUpperCase()}`, 4 + w - 8, y0 + 18, DIM, 'right');
    T(g, fit(`The town knows the guild: ${STANDING_NAME[st]}${nx != null ? `  ·  ${Math.max(0, nx - G.realm.renown).toLocaleString('en')} renown to ${STANDING_NAME[st + 1]}` : ''}`, w - 16), 12, y0 + 30, CREAM);
    T(g, fit('Tap a building. Drag to look around.', w - 16), 12, y0 + 41, FAINT);
    const open = {tavern: () => { if (!(G.rooms.tavern || 0)){ this.note = {text: 'The Drowned Lantern has rooms, but no one is looking for a guild yet. Build a Tavern at the hall to draw recruits.', t: 0}; return; } this.open({k: 'recruits', back: 'town'}); },
      merchant: () => this.open({k: 'merchant', back: 'town'}), temple: () => this.open({k: 'temple', back: 'town'}), stables: () => this.open({k: 'stables', back: 'town'}), board: () => this.open({k: 'board', back: 'town'})};
    for (const t of this.tagHits || []) if (t.y > y0 + 58 && t.y + t.h < navY - 14 && open[t.id]) this.hits.push({x: t.x, y: t.y, w: t.w, h: t.h, fn: open[t.id]});
    nine(g, 'plate', 12, navY - 22, 88, 16, 4); T(g, 'BACK TO MAP', 56, navY - 17, GOLD, 'center'); this.hits.push({x: 8, y: navY - 26, w: 96, h: 22, fn: () => this.open({k: 'realm'})});
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.drawNote(g, W, navY - 26);
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }


  requestSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, Q = G.realm.request; if (!Q){ this.modal = {k: 'realm'}; return; }
    const ph = 120; panel(g, x, y, w, ph, 'A REQUEST'); closeBtn(); let ly = y + 12;
    g.fillStyle = Q.col; g.fillRect(x + 10, ly, 4, 7); T(g, Q.name, x + 18, ly, GOLD); ly += 13;
    ly = para(Q.text, x + 10, ly, w - 20, CREAM) + 6;
    const left = Math.max(0, (Q.until - G.clock) / HOUR), def = charterAnswer(G) ? 'accept' : 'decline';
    ly = para(`Ignored, the Charter will ${def} it in ${left.toFixed(1)} hours.`, x + 10, ly, w - 20, FAINT) + 6;
    const bw = Math.floor((w - 30) / 2);
    this.button(g, x + 10, ly, bw, 'ACCEPT', null); this.hits[this.hits.length - 1].fn = () => { this.onAnswer && this.onAnswer(true); this.open({k: 'realm'}); };
    this.button(g, x + 20 + bw, ly, bw, 'DECLINE', null, DIM); this.hits[this.hits.length - 1].fn = () => { this.onAnswer && this.onAnswer(false); this.open({k: 'realm'}); };
    this.hits.push({x, y, w, h: ph, fn: () => {}});
  }
  ranksSheet(g, x, y, w, h, closeBtn, para){
    const rows = leaderboard(this.guild), me = rows.findIndex(r => r.you);
    panel(g, x, y, w, h, 'GUILDS OF VELLMARCH'); closeBtn(); let ly = y + 12;
    T(g, fit(`${rows.length} guilds  ·  Ironquill stands ${me + 1}${['st', 'nd', 'rd'][((me + 1) % 10) - 1] && ![11, 12, 13].includes(me + 1) ? ['st', 'nd', 'rd'][((me + 1) % 10) - 1] : 'th'} by renown`, w - 40), x + 10, ly, GOLD); ly += 14;
    T(g, 'GUILD', x + 22, ly, FAINT); T(g, 'RANK', x + w - 120, ly, FAINT, 'right'); T(g, 'LV', x + w - 92, ly, FAINT, 'right'); T(g, 'RENOWN', x + w - 10, ly, FAINT, 'right'); ly += 11;
    const fitRows = Math.floor((y + h - 30 - ly) / 11), show = rows.slice(0, fitRows - 3);
    if (me >= show.length){ show.push(null); show.push(...rows.slice(Math.max(show.length - 1, me - 1), me + 2)); }
    show.forEach((r, i) => { if (!r){ T(g, '...', x + 22, ly, FAINT); ly += 11; return; } const pos = rows.indexOf(r) + 1;
      if (r.you){ g.fillStyle = '#2c2839'; g.fillRect(x + 6, ly - 2, w - 12, 11); }
      T(g, String(pos), x + 18, ly, FAINT, 'right'); if (r.banner){ g.fillStyle = r.banner.cols[0]; g.fillRect(x + 22, ly, 4, 6); g.fillStyle = r.banner.cols[1]; g.fillRect(x + 23, ly + 2, 2, 1); }
      T(g, fit(r.name, w - 170), x + 30, ly, r.you ? GOLD : r.stand <= -20 ? '#ff9a8a' : r.stand >= 20 ? GREEN : CREAM);
      T(g, r.rank, x + w - 120, ly, DIM, 'right'); T(g, String(r.lv), x + w - 92, ly, DIM, 'right'); T(g, r.renown.toLocaleString('en'), x + w - 10, ly, DIM, 'right'); ly += 11; });
    para('Green: friendly to the guild. Red: hostile.', x + 10, y + h - 16, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  boardSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, R = G.realm, TR = R.trip, Tn = fixTown(G);
    panel(g, x, y, w, h, 'GUILD BOARD'); closeBtn(); let ly = y + 10; const m = this.modal, tab = m.tab || 'board', tw = Math.floor((w - 58) / 3);
    [['board', 'NOTICES'], ['wall', 'THE WALL'], ['beasts', 'BESTIARY']].forEach(([k, nm], i) => { const bx = x + 10 + i*(tw + 4), on = tab === k; nine(g, 'plate', bx, ly, tw, 16, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, ly + .5, tw - 1, 15); }
      T(g, nm, bx + tw/2, ly + 5, on ? GOLD : FAINT, 'center'); this.hits.push({x: bx, y: ly, w: tw, h: 16, fn: () => { m.tab = k; }}); });
    ly += 24;
    if (tab === 'wall'){ const W2 = (R.wall || []).slice().reverse();
      if (!W2.length) para('Nobody has posted yet.', x + 10, ly, w - 20, FAINT);
      for (const p of W2){ const lines = wrap(p.text, w - 30); if (ly + 10 + lines.length*10 > y + h - 8) break; g.fillStyle = p.col; g.fillRect(x + 10, ly + 1, 3, 5); T(g, fit(p.who.toLowerCase(), w - 70), x + 17, ly, DIM); T(g, `day ${p.day}`, x + w - 10, ly, FAINT, 'right'); ly += 10;
        lines.forEach(l => { T(g, l, x + 17, ly, CREAM); ly += 10; }); ly += 3; }
      this.hits.push({x, y, w, h, fn: () => {}}); return; }
    if (tab === 'beasts'){ this.bestiary(g, x, y, w, h, ly, para); return; }
    T(g, 'THE STEWARD', x + 10, ly, FAINT); ly += 11;
    const [line] = this.partyLine(); ly = para(line, x + 10, ly, w - 20, CREAM) + 2;
    const core = chooseParty(G), lv = core.length ? Math.round(core.reduce((a, n) => a + (G.heroes[n].lv || 1), 0) / core.length) : 1, next = pickContract(G, lv);
    if (next) ly = para(`Next on the list: ${next.name} (Grade ${roman(next.grade)}, level ${siteLevel(G, next)}), for a party around level ${lv}. The Charter's temperament is ${G.charter.temperament}.`, x + 10, ly, w - 20, DIM) + 8;
    else ly = para('No contract fits the guild yet.', x + 10, ly, w - 20, DIM) + 8;
    T(g, 'URGENT', x + 10, ly, '#ff8a6a'); ly += 11;
    if (Tn.urgent){ const s = siteById(Tn.urgent.site), left = Math.max(0, (Tn.urgent.until - G.clock) / DAY);
      g.fillStyle = '#7a1e1a'; g.fillRect(x + 10, ly, 3, 30); T(g, fit(`${s.name}  ·  Grade ${roman(s.grade)}`, w - 30), x + 18, ly, CREAM); ly = para(`${Tn.urgent.why} Cleared within ${left.toFixed(1)} days: half again the gold and renown.`, x + 18, ly + 10, w - 30, DIM) + 8; }
    else ly = para('Nothing urgent pinned up today. Notices go up every few days.', x + 10, ly, w - 20, FAINT) + 8;
    T(g, 'RUMOURS', x + 10, ly, FAINT); ly += 11;
    const rum = SITES.filter(s => R.sites[s.id] && R.sites[s.id].state === 'rumour');
    const lines = rum.length ? rum.slice(0, 3).map(s => `Travellers talk of a Grade ${roman(s.grade)} site out past ${s.terrain === 'marsh' ? 'the fen' : s.terrain === 'wood' ? 'the woods' : s.terrain === 'hills' ? 'the hills' : s.terrain === 'ash' ? 'the ash fields' : s.terrain === 'peaks' ? 'the peaks' : 'the farms'}. The guild needs rank ${GRADES[s.grade].rank} to be offered it.`) : ['Nothing new on the roads.'];
    for (const l of lines){ if (ly > y + h - 40) break; ly = para(l, x + 10, ly, w - 20, DIM) + 3; }
    ly += 4; T(g, 'NEWS', x + 10, ly, FAINT); ly += 11;
    for (const f of R.feed.slice(-6).reverse()){ if (ly > y + h - 14) break; ly = para(`Day ${f.day}: ${f.text}`, x + 10, ly, w - 20, f.bad ? '#ff9a8a' : f.good ? GREEN : FAINT) + 1; }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  /* the Bestiary: each family's roles beaten and its champion, the bonus for a completed chapter, and the named monsters */
  bestiary(g, x, y, w, h, ly, para){
    const G = this.guild, M = fixMonsters(G), BZ = G.bestiary, kinds = Object.keys(BZ.seen).length, cw = Math.floor((w - 20 - 5*3) / 6);
    const SHORT = {brute: 'BRUTE', skirmisher: 'SKIRM', archer: 'ARCH', caster: 'CAST', healer: 'HEAL', summoner: 'SUMM'};
    ly = para(`${kinds} kind${kinds === 1 ? '' : 's'} met. Kills raise a family's tier (+1% to +4% damage and armour against it). The top tier, every role and ${BEST_CHAMPS} champions complete it: +${Math.round(BEST_DONE*100)}%, and +10% gold and loot.`, x + 10, ly, w - 20, FAINT) + 5;
    for (const fam of Object.keys(FAMILIES)){ const P = familyProgress(G, fam);
      T(g, FAMILIES[fam].name.toUpperCase(), x + 10, ly, P.done ? GOLD : CREAM);
      T(g, P.done ? `COMPLETE  +${Math.round(P.bonus*100)}%` : P.tier ? `${P.name.toUpperCase()}  +${Math.round(P.bonus*100)}%` : 'NO TIER YET', x + w - 10, ly, P.done ? GOLD : P.tier ? GREEN : FAINT, 'right'); ly += 11;
      // kills towards the next tier
      const bw = w - 20, v = P.next ? Math.max(0, Math.min(1, (P.kills - P.prev) / (P.next - P.prev))) : 1;
      g.fillStyle = '#121018'; g.fillRect(x + 10, ly, bw, 4); g.fillStyle = P.done ? '#c9a24a' : '#4a7a3a'; g.fillRect(x + 10, ly, Math.round(bw*v), 4); ly += 7;
      T(g, fit(P.next ? `${P.kills.toLocaleString('en')} / ${P.next.toLocaleString('en')} slain` : `${P.kills.toLocaleString('en')} slain`, w/2), x + 10, ly, DIM);
      T(g, `CHAMPIONS ${Math.min(P.champs, BEST_CHAMPS)}/${BEST_CHAMPS}`, x + w - 10, ly, P.champs >= BEST_CHAMPS ? GREEN : FAINT, 'right'); ly += 11;
      ROLES.forEach((r, i) => { const bx = x + 10 + i*(cw + 3), on = P.roles.includes(r); g.fillStyle = on ? '#2e4a2a' : '#1c1924'; g.fillRect(bx, ly, cw, 11); g.fillStyle = on ? '#5a8a4a' : '#2c2839'; g.fillRect(bx, ly + 10, cw, 1);
        T(g, fit(SHORT[r], cw - 2), bx + cw/2, ly + 3, on ? GREEN : FAINT, 'center'); });
      ly += 17; }
    T(g, 'NAMED MONSTERS', x + 10, ly, FAINT); ly += 11;
    const named = (M.named || []).slice().sort((a, b) => namedPower(b) - namedPower(a));
    if (!named.length) ly = para('None yet. A champion that downs a hero and gets away takes a name and comes back stronger. Killing one never ends it for good.', x + 10, ly, w - 20, FAINT) + 2;
    for (const n of named){ if (ly > y + h - 24) break;
      T(g, fit(`${n.given} ${n.title}`, w - 20), x + 10, ly, '#ff9a8a'); ly += 10;
      T(g, fit(`${monName(Object.assign({}, n.spec, n.deaths ? {el: {undead: 'shadow', cultist: 'fire'}[n.spec.fam] || n.spec.el} : {}))}  ·  met ${n.met || n.returns + 1}×${n.deaths ? `  ·  slain ${n.deaths}×` : ''}`, w - 70), x + 10, ly, DIM); T(g, `×${namedPower(n).toFixed(2)}`, x + w - 10, ly, n.deaths ? GOLD : '#ff9a8a', 'right'); ly += 13; }
    // the kinds met most lately, with how many the guild has put down
    const latest = [...new Set((M.recent || []).slice().reverse())].filter(k => BZ.seen[k]);
    if (latest.length && ly < y + h - 40){ ly += 4; T(g, 'LATELY MET', x + 10, ly, FAINT); T(g, 'SLAIN', x + w - 10, ly, FAINT, 'right'); ly += 11;
      for (const k of latest){ if (ly > y + h - 18) break; const [fam, look, role, el] = k.split('|');
        T(g, fit(monName({fam, look, role, el}), w - 60), x + 10, ly, CREAM); T(g, String(BZ.seen[k].kills || 0), x + w - 10, ly, DIM, 'right'); ly += 10; } }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  merchantSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, Tn = fixTown(G), save = () => this.onGuild && this.onGuild(); restock(G);
    panel(g, x, y, w, h, 'MERCHANT'); closeBtn(); let ly = y + 12;
    T(g, `GOLD  ${G.gold.toLocaleString('en')}`, x + 10, ly, GOLD); T(g, `STOCK FOR ${STANDING_NAME[standing(G)].toUpperCase()} GUILDS`, x + w - 30, ly, DIM, 'right'); ly += 14;
    const p = draughtPrice(G); T(g, fit('Healing draughts', w - 110), x + 10, ly, CREAM); T(g, fit(`${Tn.draughts} packed  ·  ${p} gold each`, w - 110), x + 10, ly + 10, FAINT);
    this.button(g, x + w - 84, ly + 1, 74, `BUY 4  ${p*4}G`, null); this.hits[this.hits.length - 1].fn = () => { const r = buyDraughts(G, 4); save(); this.note = {text: r === 'ok' ? 'Four draughts go with the next party.' : 'Not enough gold.', t: 0}; };
    ly += 28; ly = para(`The Steward buys draughts and clear upgrades here before each contract when the Purse is set to Arm. New stock every two days.`, x + 10, ly, w - 20, FAINT) + 6;
    for (const it of Tn.stock){ if (ly > y + h - 34) break;
      blit(g, 'sslot', x + 10, ly); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 10, ly); blit(g, 'ic_' + it.ic, x + 11, ly + 1);
      const b = bestFor(G, it), up = b && b.up > 0 ? `+${Math.round(b.up)} ${b.name}` : 'no upgrade';
      T(g, fit(it.name.split(',')[0], w - 130), x + 34, ly, RCOL[it.rar]); T(g, fit(`${it.power}  ·  ${up}`, w - 130), x + 34, ly + 10, b && b.up > 0 ? GREEN : FAINT);
      this.button(g, x + w - 84, ly, 74, `${it.price.toLocaleString('en')}G`, null); this.hits[this.hits.length - 1].fn = () => { const r = buyItem(G, it.uid, q => addToStash(G, q)); save(); this.note = {text: r === 'ok' ? `The ${it.name.split(',')[0]} goes to the stash.` : r === 'cost' ? 'Not enough gold.' : 'Already sold.', t: 0}; };
      ly += 24; }
    if (!Tn.stock.length) para('The shelves are bare until the next delivery.', x + 10, ly, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  templeSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, save = () => this.onGuild && this.onGuild();
    panel(g, x, y, w, Math.min(h, 220), 'TEMPLE'); closeBtn(); let ly = y + 12;
    ly = para('Sister Ama mends the wounded for an offering. The Steward brings them here on its own when the Charter\'s Care is set to Protect.', x + 10, ly, w - 20, DIM) + 8;
    const hurt = Object.entries(G.heroes).filter(([, hh]) => injured(G, hh));
    if (!hurt.length) ly = para('Nobody in the guild needs mending.', x + 10, ly, w - 20, FAINT) + 4;
    for (const [n, hh] of hurt){ const c = mendCost(G, hh), d = ((hh.injuredUntil - G.clock)/DAY).toFixed(1);
      T(g, n, x + 10, ly + 3, CREAM); T(g, `${d} days to mend`, x + 10, ly + 13, '#ffb070');
      this.button(g, x + w - 92, ly + 2, 82, `MEND  ${c}G`, null); this.hits[this.hits.length - 1].fn = () => { const r = mend(G, n); save(); this.note = {text: r === 'ok' ? `${n} is back on their feet.` : 'Not enough gold.', t: 0}; };
      ly += 28; }
    this.hits.push({x, y, w, h: 220, fn: () => {}});
  }
  stablesSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, t = G.realm.stable || 0, save = () => this.onGuild && this.onGuild();
    panel(g, x, y, w, Math.min(h, 200), 'STABLES'); closeBtn(); let ly = y + 12;
    T(g, 'NOW', x + 10, ly, FAINT); T(g, `${STABLE[t].name}${t ? `: travel ${Math.round((1 - STABLE[t].speed)*100)}% faster` : ''}`, x + 50, ly, CREAM); ly += 14;
    const N = STABLE[t + 1];
    if (N){ T(g, 'NEXT', x + 10, ly, FAINT); T(g, `${N.name}: travel ${Math.round((1 - N.speed)*100)}% faster`, x + 50, ly, GREEN); ly += 12;
      T(g, 'COST', x + 10, ly, FAINT); T(g, `${N.cost.toLocaleString('en')} gold`, x + 50, ly, CREAM); ly += 16;
      const bw = 150, bx = Math.round(x + w/2 - bw/2), ok = G.gold >= N.cost; this.button(g, bx, ly, bw, ok ? 'BUY' : 'NOT ENOUGH GOLD', null, ok ? GOLD : FAINT);
      this.hits[this.hits.length - 1].fn = () => { if (!ok){ this.note = {text: 'Not enough gold yet.', t: 0}; return; } buyStable(G); save(); this.note = {text: `${N.name} joins the guild.`, t: 0}; }; ly += 28; }
    else { ly = para('The guild travels by coach. Nothing faster can be had.', x + 10, ly, w - 20, GOLD) + 6; }
    ly = para('Faster travel means more contracts a day, and less time on the road for ambushes.', x + 10, ly, w - 20, FAINT);
    this.hits.push({x, y, w, h: 200, fn: () => {}});
  }
  /* ---------------------------------------------------------------- the realm: the map fills the screen, a card on top, the feed below */
  delveNote(){ const T = this.guild.realm.trip, s = T && T.site && siteById(T.site);
    if (!T || T.phase === 'home') return 'No party is in a dungeon right now. The party is resting at the hall.';
    if (T.phase === 'out') return `No party is in a dungeon yet. They are on the road to ${s.name}.`;
    if (T.phase === 'back') return `The party is walking home from ${s.name}.`;
    return 'The party is in a dungeon.'; }
  partyLine(){
    const G = this.guild, T = G.realm.trip, s = T && T.site && siteById(T.site), left = T && T.end ? Math.max(0, (T.end - G.clock) / HOUR) : 0;
    if (!T) return ['The Steward is choosing a contract.', null];
    if (T.phase === 'out') return [`On the road to ${s.name}  ·  ${left.toFixed(1)} h`, (G.clock - T.start) / Math.max(1, T.end - T.start)];
    if (T.phase === 'back') return [`Walking home from ${s.name}  ·  ${left.toFixed(1)} h`, (G.clock - T.start) / Math.max(1, T.end - T.start)];
    if (T.phase === 'delve') return [`In ${s.name}  ·  Grade ${roman(s.grade)}, level ${siteLevel(G, s)}`, null];
    const wait = Math.max(0, ((T.readyAt || 0) - G.clock) / HOUR);
    return [T.why === 'rests at the hall' ? `Resting at the hall  ·  sets out in ${wait.toFixed(1)} h` : `The Steward ${T.why}`, null];
  }
  realmHud(g, W, H, top, cloud){
    const G = this.guild, R = G.realm, TR = R.trip, y0 = top + 4, navY = H - 40 - (this.bottom || 0), w = W - 8, M = this.realmMap, k = this.realmK || 1;
    // the map's labels: the site's grade and level always, its name where there is room
    const banner = this.arrived && this.live && this.arrived.t < 7 && !this.catchUp ? {x: Math.round(W/2 - 100), y: Math.round(H*.36) - 8, w: 200, h: 48} : null;
    if (M){ const placed = banner ? [banner] : [], free = b => !placed.some(q => b.x < q.x + q.w && q.x < b.x + b.w && b.y < q.y + q.h && q.y < b.y + b.h);
      const order = M.labels.slice().sort((a, b) => (b.here ? 2 : 0) + (b.town ? 1 : 0) - (a.here ? 2 : 0) - (a.town ? 1 : 0));
      for (const l of order){ if (l.bubble) continue; const x = Math.round(l.x*k), y = Math.round(l.y*k);
        if (y < y0 + 74 || y > navY - 46 - (R.request ? 20 : 0) - (this.threat() ? 18 : 0)) continue;
        if (l.town){ const tw = textWidth(l.text) + 8, bb = {x: x - tw/2, y, w: tw, h: 10}; if (!free(bb) || bb.x < 2 || bb.x + tw > W - 2) continue; placed.push(bb); g.fillStyle = 'rgba(12,10,18,.7)'; g.fillRect(Math.round(x - tw/2), y, tw, 10); T(g, l.text, x, y + 2, CREAM, 'center'); continue; }
        const stamp = l.rumour ? '?' : `${roman(l.grade)} · ${l.lv}`, sw = textWidth(stamp) + 6, col = l.rumour ? FAINT : l.why ? DIM : l.grown ? '#ff8a6a' : GOLD;
        const sb = {x: x - Math.round(sw/2), y, w: sw, h: 10}; if (sb.x < 2 || sb.x + sw > W - 2 || !free(sb)) continue; placed.push(sb);
        g.fillStyle = 'rgba(12,10,18,.8)'; g.fillRect(x - Math.round(sw/2), y, sw, 10); if (l.here){ g.fillStyle = GOLD; g.fillRect(x - Math.round(sw/2), y + 10, sw, 1); }
        T(g, stamp, x, y + 2, col, 'center');
        const nm = l.text, nw = textWidth(nm) + 6, box = {x: x - nw/2, y: y + 11, w: nw, h: 10};
        if (free(box) && box.x > 2 && box.x + box.w < W - 2){
          placed.push(box); g.fillStyle = 'rgba(12,10,18,.62)'; g.fillRect(Math.round(box.x), box.y, nw, 10); T(g, nm, x, y + 13, l.rumour ? FAINT : l.why ? FAINT : CREAM, 'center'); } }
      // what just happened on the road, over the party
      const b = M.labels.find(l => l.bubble); if (b){ const lines = wrap(b.text, 150), bw = Math.max(...lines.map(l => textWidth(l))) + 10, bh = lines.length*10 + 4, bx = Math.max(4, Math.min(W - bw - 4, Math.round(b.x*k - bw/2))), by = Math.round(b.y*k) - bh;
        if (by > y0 + 74){ g.fillStyle = '#0c0a12'; g.fillRect(bx - 1, by - 1, bw + 2, bh + 2); g.fillStyle = '#211d2c'; g.fillRect(bx, by, bw, bh); lines.forEach((l, i) => T(g, l, bx + 5, by + 3 + i*10, CREAM)); } }
      for (const h of M.hits){ const hx = h.x*k, hy = h.y*k, hw = h.w*k, hh = h.h*k; if (hy < y0 + 74 || hy + hh > navY) continue;
        this.hits.push({x: hx, y: hy, w: hw, h: hh + 12, fn: () => { if (h.id === 'hall') this.open({k: 'hallmap'}); else if (h.id === 'town') this.open({k: 'town'}); else this.open({k: 'site', id: h.id, back: 'realm'}); }}); } }
    // the card: rank and renown, the clock and the weather, where the party is
    panel(g, 4, y0 + 8, w, 62, 'VELLMARCH');
    const ri = rankIndex(R.rank), next = RANKS[ri + 1], wx = weatherAt(G);
    T(g, `RANK ${R.rank}`, 12, y0 + 18, GOLD); this.hits.push({x: 4, y: y0 + 10, w: 120, h: 16, fn: () => this.open({k: 'ranks', back: 'realm'})}); T(g, `${clockText(G)}  ·  ${wx.name.toUpperCase()}`, 4 + w - 8, y0 + 18, DIM, 'right');
    const bx = 12 + textWidth(`RANK ${R.rank}`) + 8, bw2 = Math.max(30, w - 8 - (bx - 4) - textWidth(`${clockText(G)}  ·  ${wx.name.toUpperCase()}`) - 14);
    if (next){ const lo = RANKS[ri][1], v = Math.min(1, (R.renown - lo) / (next[1] - lo)); g.fillStyle = '#121018'; g.fillRect(bx, y0 + 19, bw2, 4); g.fillStyle = '#c9a24a'; g.fillRect(bx + 1, y0 + 20, Math.round((bw2 - 2)*v), 2); }
    const [line, prog] = this.partyLine(); T(g, fit(line, w - 16), 12, y0 + 30, CREAM);
    if (prog != null){ g.fillStyle = '#121018'; g.fillRect(12, y0 + 41, w - 106, 4); g.fillStyle = '#8fd46a'; g.fillRect(13, y0 + 42, Math.round((w - 108)*Math.max(0, Math.min(1, prog))), 2); }
    else if (TR && TR.phase === 'delve' && this.live){ nine(g, 'plate', 12, y0 + 38, 70, 14, 4); T(g, 'WATCH', 47, y0 + 41, GOLD, 'center'); this.hits.push({x: 12, y: y0 + 36, w: 70, h: 18, fn: () => { this.modal = null; this.showResult = null; }}); }
    else if (next){ const ps = provingSite(ri + 1), done = ps && R.sites[ps.id] && R.sites[ps.id].clears;
      T(g, fit(`Rank ${next[0]}: ${Math.max(0, next[1] - R.renown).toLocaleString('en')} renown${done ? '' : ` and a clear of ${ps.name}`}`, w - 106), 12, y0 + 41, FAINT); }
    // speed
    const sp = this.speed; ['II', '1x', '2x', '4x'].forEach((t, i) => { const x = W - 96 + i*22, on = (i === 0 && sp === 0) || (i === 1 && sp === 1) || (i === 2 && sp === 2) || (i === 3 && sp === 4);
      if (on){ g.fillStyle = '#4a4460'; g.fillRect(x - 3, y0 + 38, 19, 12); } T(g, t, x + 6, y0 + 41, on ? GOLD : DIM, 'center'); this.hits.push({x: x - 4, y: y0 + 34, w: 21, h: 20, act: 'speed', v: [0, 1, 2, 4][i]}); });
    T(g, fit(`Gold ${G.gold.toLocaleString('en')}  ·  renown ${R.renown.toLocaleString('en')}  ·  day ${dayOf(G)}`, w - 16), 12, y0 + 55, FAINT);
    // the arrival banner: tap to watch the dungeon
    if (this.arrived && this.live && !this.catchUp){ const a = this.arrived; a.t += 1/60; if (a.t < 7){ const bw = 200, bx2 = Math.round(W/2 - bw/2), by = Math.round(H*.36);
      panel(g, bx2, by, bw, 40); T(g, fit(`THE PARTY REACHES ${a.name.toUpperCase()}`, bw - 16), W/2, by + 8, GOLD, 'center'); nine(g, 'plate', W/2 - 40, by + 20, 80, 14, 4); T(g, 'WATCH', W/2, by + 23, GOLD, 'center');
      this.hits.push({x: bx2, y: by, w: bw, h: 40, fn: () => { this.modal = null; this.arrived = null; }}); } }
    // an open request from another guild
    if (R.request){ const Q = R.request, ry = navY - 40, tw = Math.min(W - 16, textWidth(`REQUEST FROM ${Q.name.toUpperCase()}`) + 20); g.fillStyle = '#0c0a12'; g.fillRect(8, ry - 1, tw + 2, 16); g.fillStyle = '#2c2839'; g.fillRect(9, ry, tw, 14); g.fillStyle = Q.col; g.fillRect(9, ry, 3, 14);
      T(g, fit(`REQUEST FROM ${Q.name.toUpperCase()}`, tw - 12), 16, ry + 4, GOLD); this.hits.push({x: 8, y: ry - 2, w: tw + 4, h: 18, fn: () => this.open({k: 'request', back: 'realm'})}); }
    this.threatChip(g, W, navY - (R.request ? 58 : 40), 'realm');
    // the feed: the latest line; tap for the rest
    const f = R.feed[R.feed.length - 1]; if (f){ const col = f.bad ? '#ff9a8a' : f.good ? GREEN : '#cfc6e4'; g.fillStyle = 'rgba(12,10,18,.75)'; g.fillRect(0, navY - 20, W, 18); T(g, fit(`DAY ${f.day}  ·  ${f.text}`, W - 16), 8, navY - 15, col); this.hits.push({x: 0, y: navY - 22, w: W, h: 20, fn: () => this.open({k: 'feed', back: 'realm'})}); }
    this.drawNav(g, W, H, navY); this.hits.push(...this.navHits);
    this.drawNote(g, W, navY - 22 - (this.threat() ? 18 + (R.request ? 18 : 0) : 0));
    if (this.catchUp) this.catchUpCard(g, W, H);
    if (cloud && cloud.overlay) this.cloudOverlay(g, cloud.overlay, W, H);
  }
  /* raiders about: a chip while scouts watch the hall or a raid is under way (tap: watch it, or open the treasure room) */
  threat(){ const R = this.guild && this.guild.realm && this.guild.realm.raids; return R && (R.live || R.plan) ? R : null; }
  threatChip(g, W, ry, back){
    const R = this.threat(); if (!R) return; const G = this.guild, live = !!R.live, Q = live ? R.live : R.plan;
    const hrs = Math.max(0, ((Q.at || 0) - G.clock) / (DAY/24)), txt = live ? `RAID ON THE HALL  ·  ${Q.name.toUpperCase()}  ·  WATCH` : `SCOUTS SEEN  ·  ${Q.name.toUpperCase()}  ·  ${hrs < 1 ? 'ANY MOMENT' : `IN ${Math.round(hrs)} H`}`;
    const tw = Math.min(W - 16, textWidth(txt) + 20), x = W - 8 - tw - 2;
    g.fillStyle = '#0c0a12'; g.fillRect(x, ry - 1, tw + 2, 16); g.fillStyle = live ? '#3a1418' : '#2c2416'; g.fillRect(x + 1, ry, tw, 14); g.fillStyle = (Q.cols || ['#c42a2a'])[0]; g.fillRect(x + 1, ry, 3, 14);
    T(g, fit(txt, tw - 12), x + 8, ry + 4, live ? '#ff9a8a' : GOLD);
    this.hits.push({x, y: ry - 2, w: tw + 4, h: 18, fn: () => live ? this.open({k: 'hallmap'}) : this.open({k: 'vault', back})});
  }
  /* the treasure room: its level and defences, the guards, what is safe and what is at risk, raids past and to come */
  /* the forge: work on gear, the gem pouch, new pieces, and who is at the anvil (smiths, a hired journeyman, a master) */
  forgeSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, F = fixForge(G), m = this.modal, tab = m.tab || 'items', save = () => this.onGuild && this.onGuild(), t = forgeTier(G);
    const say = why => { this.note = {text: why, t: 0}; };
    panel(g, x, y, w, h, 'FORGE'); closeBtn(); let ly = y + 10; const tw = Math.floor((w - 70) / 4);
    [['items', 'GEAR'], ['gems', 'GEMS'], ['new', 'NEW'], ['smiths', 'SMITHS']].forEach(([k, nm], i) => { const bx = x + 10 + i*(tw + 4), on = tab === k; nine(g, 'plate', bx, ly, tw, 16, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(bx + .5, ly + .5, tw - 1, 15); }
      T(g, nm, bx + tw/2, ly + 5, on ? GOLD : FAINT, 'center'); this.hits.push({x: bx, y: ly, w: tw, h: 16, fn: () => { m.tab = k; this.sel = null; }}); });
    ly += 22;
    const TP = G.realm.trip, away = new Set(TP && TP.phase !== 'home' ? TP.party || [] : []), sp = smithSpeed(G, [...away]);
    T(g, fit(`TIER ${t}  ·  QUEUE ${F.queue.length}/6  ·  ${sp ? `SMITHS X${sp.toFixed(1)}` : 'NO SMITH'}`, w - 20), x + 10, ly, t ? DIM : FAINT); ly += 10;
    T(g, `GOLD ${G.gold.toLocaleString('en')}`, x + 10, ly, GOLD); ly += 10;
    T(g, fit(`scrap ${G.materials.scrap || 0}  ·  dust ${G.materials.dust || 0}  ·  essence ${G.materials.essence || 0}  ·  shards ${G.materials.ember || 0}`, w - 20), x + 10, ly, FAINT); ly += 14;
    const costTxt = c => [c.gold ? `${c.gold.toLocaleString('en')}g` : '', ...Object.entries(c.mats).filter(([, v]) => v).map(([k, v]) => `${v} ${k === 'ember' ? 'shard' : k}`)].filter(Boolean).join(', ');
    if (!t){ para('Build the forge in the hall first (Guild, Hall). Tier 1 tempers gear and fuses gems; tier 2 reforges and cuts sockets; tier 3 forges new pieces.', x + 10, ly, w - 20, FAINT); this.hits.push({x, y, w, h, fn: () => {}}); return; }
    if (tab === 'items'){
      // the heroes' worn gear (those at home first) and the stash's finer pieces
      const list = [];
      for (const [n, hh] of Object.entries(G.heroes)) for (const s of ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket']){ const it = hh.gear[s]; if (it && it.rar !== 'com') list.push({it, who: n, cls: hh.cls}); }
      list.sort((a, b) => (away.has(a.who) - away.has(b.who)) || (b.it.power - a.it.power));
      for (const it of G.stash) if (it.rar !== 'com' && it.rar !== 'unc') list.push({it, who: null});
      const cols = 6, rows = 2, per = cols*rows, pages = Math.max(1, Math.ceil(list.length / per)), page = Math.min(m.page || 0, pages - 1), cw = Math.floor((w - 20) / cols);
      for (let i = 0; i < per; i++){ const e = list[page*per + i], cx = x + 10 + (i % cols)*cw + Math.floor((cw - 26)/2), cy = ly + Math.floor(i / cols)*30;
        blit(g, 'bslot', cx, cy); if (!e) continue; if (frameFor(e.it)) blit(g, 'bring_' + frameFor(e.it), cx, cy); blit(g, 'ic_' + e.it.ic, cx + 5, cy + 5);
        if (e.who){ g.fillStyle = away.has(e.who) ? '#6a6478' : CREAM; g.fillRect(cx + 2, cy + 2, 3, 3); }
        if ((e.it.sockets || []).length){ g.fillStyle = '#9a8ab0'; g.fillRect(cx + 21, cy + 21, 3, 3); }
        const key = e.it.uid || e.it.fid || e.who + e.it.slot + e.it.name; if (this.sel === key){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(cx - .5, cy - .5, 27, 27); }
        this.hits.push({x: cx - 2, y: cy - 2, w: 30, h: 30, fn: () => { this.sel = this.sel === key ? null : key; }}); }
      ly += rows*30 + 2;
      if (pages > 1){ T(g, `PAGE ${page + 1} OF ${pages}`, x + w/2, ly, DIM, 'center'); this.hits.push({x: x + w/2 - 60, y: ly - 6, w: 120, h: 18, fn: () => { m.page = (page + 1) % pages; this.sel = null; }}); ly += 12; }
      if (!list.length){ para('Nothing to work on yet: the forge takes uncommon gear and better that heroes wear, and rare pieces or better from the stash.', x + 10, ly + 2, w - 20, FAINT); this.hits.push({x, y, w, h, fn: () => {}}); return; }
      const e = list.find(q => (q.it.uid || q.it.fid || q.who + q.it.slot + q.it.name) === this.sel);
      if (!e){ para('Tap a piece. A light dot marks gear a hero wears (dim while they are away); a violet one, a socket.', x + 10, ly + 2, w - 20, FAINT); this.hits.push({x, y, w, h, fn: () => {}}); return; }
      const it = e.it; ly = itemLines(g, it, x + 10, ly + 2, w - 20);
      T(g, fit(`${e.who ? e.who : 'Stash'}  ·  temper ${it.temper || 0}/${maxTempers(G, it)}  ·  sockets ${(it.sockets || []).length}/${maxSockets(G, it)}`, w - 20), x + 10, ly, DIM); ly += 11;
      (it.sockets || []).forEach((q, i) => { const sx = x + 10, sy = ly; g.fillStyle = q ? GEMS[q.k].col : '#2c2839'; g.fillRect(sx, sy + 1, 5, 5);
        const canOut = q && !(e.who && away.has(e.who)); T(g, fit(q ? `${gemName(q)}  ${gemShort(q)}` : 'Empty socket', canOut ? w - 90 : w - 30), sx + 9, sy, q ? CREAM : FAINT);
        if (q && !(e.who && away.has(e.who))){ T(g, 'TAKE OUT', x + w - 10, sy, FAINT, 'right'); this.hits.push({x: x + w - 70, y: sy - 4, w: 64, h: 14, fn: () => { unsetGem(G, it, i); save(); }}); }
        ly += 11; });
      ly += 4; const bw = Math.floor((w - 20 - 3*4) / 4);
      [['temper', 'TEMPER'], ['reforge', 'REFORGE'], ['socket', 'SOCKET'], ['gem', 'SET GEM']].forEach(([k, nm], i) => {
        const why = k === 'gem' ? (!(it.sockets || []).includes(null) ? 'No free socket' : !G.gems.length ? 'No gems in the pouch' : e.who && away.has(e.who) ? `${e.who} is away` : null) : whyNot(G, k, it, e.who);
        this.button(g, x + 10 + i*(bw + 4), ly, bw, nm, null, why ? FAINT : GOLD);
        this.hits[this.hits.length - 1].fn = () => { if (why){ say(why); return; }
          if (k === 'gem'){ const q = bestGemFor(G, e.cls || 'knight'); setGem(G, it, q); say(`${gemName(q)} set in the ${it.name}.`); }
          else { order(G, k, it, {who: e.who}); say(`${RECIPES[k].name}: the ${it.name} goes on the queue.`); } save(); }; });
      ly += 24;
      for (const k of ['temper', 'reforge', 'socket']){ if (ly > y + h - 14) break; T(g, fit(`${RECIPES[k].name}: ${costTxt(costOf(G, k, it))}`, w - 20), x + 10, ly, FAINT); ly += 10; }
    }
    if (tab === 'gems'){
      const stacks = []; for (const q of G.gems){ const s = stacks.find(z => z.k === q.k && z.t === q.t && z.fam === q.fam); if (s) s.n++; else stacks.push({k: q.k, t: q.t, fam: q.fam, n: 1, q}); }
      stacks.sort((a, b) => (b.t - a.t) || a.k.localeCompare(b.k));
      ly = para(`Gems drop from Grade III. Set them in socketed gear; fuse ${master(G) && master(G).craft === 'gemcutter' ? 'two' : 'three'} of a kind into one of the next grade.`, x + 10, ly, w - 20, FAINT) + 4;
      if (!stacks.length) para('The pouch is empty.', x + 10, ly, w - 20, FAINT);
      for (const s of stacks){ if (ly > y + h - 26) break; g.fillStyle = GEMS[s.k].col; g.fillRect(x + 10, ly + 2, 6, 6);
        T(g, fit(`${gemName(s)}  x${s.n}`, w - 100), x + 20, ly, CREAM); T(g, fit(gemShort(s), w - 100), x + 20, ly + 10, DIM);
        const why = whyNotNew(G, 'fuse', {gem: s.q});
        if (s.t < 2){ this.button(g, x + w - 78, ly, 68, 'FUSE', null, why ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => { if (why){ say(why); return; } order(G, 'fuse', null, {gem: s.q}); save(); say(`Fusing: ${gemName(s)}.`); }; }
        ly += 24; }
    }
    if (tab === 'new'){
      ly = para('Forge a new piece at the guild\'s level for a chosen slot and hero: rare or better, and a master of that craft makes it finer.', x + 10, ly, w - 20, FAINT) + 6;
      const heroes = Object.entries(G.heroes), SL = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'trinket'];
      m.slot = m.slot || 'weapon'; m.who = m.who && G.heroes[m.who] ? m.who : heroes.length ? heroes[0][0] : null; const bw = Math.floor((w - 24) / 2);
      this.button(g, x + 10, ly, bw, `SLOT: ${SLOTNAME[m.slot]}`, null); this.hits[this.hits.length - 1].fn = () => { m.slot = SL[(SL.indexOf(m.slot) + 1) % SL.length]; };
      this.button(g, x + 14 + bw, ly, bw, fit(`FOR: ${(m.who || '-').toUpperCase()}`, bw - 8), null); this.hits[this.hits.length - 1].fn = () => { const i = heroes.findIndex(([n]) => n === m.who); m.who = heroes[(i + 1) % heroes.length][0]; };
      ly += 26; const c = costOf(G, 'forge'), why = whyNotNew(G, 'forge', {}), M = master(G), up = M && M.slots.includes(m.slot);
      ly = para(`Cost: ${costTxt(c)}. Takes 8 hours.`, x + 10, ly, w - 20, DIM) + 1;
      T(g, fit(up ? `With ${M.name}: epic 73%, legendary 24%, ancestral 3%` : 'Rare 63%, epic 32%, legendary 5%', w - 20), x + 10, ly, up ? GOLD : FAINT); ly += 14;
      const fb = 150, fx = Math.round(x + w/2 - fb/2); this.button(g, fx, ly, fb, why ? 'CAN\'T FORGE' : 'FORGE IT', null, why ? FAINT : GOLD);
      this.hits[this.hits.length - 1].fn = () => { if (why){ say(why); return; } order(G, 'forge', null, {slot: m.slot, cls: G.heroes[m.who].cls}); save(); say(`The forge takes the order: a new ${SLOTNAME[m.slot].toLowerCase()} for ${m.who}.`); };
      if (why) para(why + '.', x + 10, ly + 24, w - 20, FAINT);
    }
    if (tab === 'smiths'){
      const S = smiths(G, [...away]); T(g, 'AT THE ANVIL', x + 10, ly, FAINT); ly += 11;
      if (!S.length) ly = para('Nobody. Put a hero on Smith duty in the Heroes tab, or hire a journeyman.', x + 10, ly, w - 20, '#ffb070') + 2;
      for (const s of S){ T(g, fit(s.name, w - 80), x + 10, ly, s.master ? GOLD : CREAM); T(g, `x${s.speed.toFixed(1)}`, x + w - 10, ly, DIM, 'right'); ly += 10; }
      ly += 4; const jw = journeymanWage(G);
      this.button(g, x + 10, ly, w - 20, F.journeyman ? `LET THE JOURNEYMAN GO (${jw}G A DAY)` : `HIRE A JOURNEYMAN (${jw}G A DAY)`, null); this.hits[this.hits.length - 1].fn = () => { setJourneyman(G, !F.journeyman); save(); };
      ly += 26; const M = master(G), O = F.offer;
      T(g, 'MASTER CRAFTSMEN', x + 10, ly, FAINT); ly += 11;
      if (M){ T(g, fit(M.name, w - 80), x + 10, ly, GOLD); T(g, `${((F.master.until - G.clock)/DAY).toFixed(1)}D LEFT`, x + w - 10, ly, DIM, 'right'); ly = para(`${M.craft}: ${M.what} Works twice as fast. ${masterWage(G)} gold a day.`, x + 10, ly + 10, w - 20, DIM) + 4; }
      else if (O){ const OM = MASTERS[O.id]; T(g, fit(OM.name, w - 20), x + 10, ly, GOLD); ly = para(`A legendary ${OM.craft}, met ${O.where === 'road' ? 'on the road' : 'in Greywater'}: ${OM.what} Twice as fast as any smith. ${masterWage(G)} gold a day for a week. The offer stands ${Math.max(0, (O.until - G.clock)/DAY).toFixed(1)} more days, then the Purse decides.`, x + 10, ly + 10, w - 20, CREAM) + 4;
        const bw = Math.floor((w - 24) / 2); this.button(g, x + 10, ly, bw, 'HIRE FOR A WEEK', null); this.hits[this.hits.length - 1].fn = () => { const r = hireMaster(G); save(); say(r || `${OM.name} takes the forge.`); };
        this.button(g, x + 14 + bw, ly, bw, 'DECLINE', null, DIM); this.hits[this.hits.length - 1].fn = () => { declineMaster(G); save(); }; ly += 26; }
      else ly = para('Now and then a legendary weaponsmith, armourer, gemcutter or runesmith passes through Greywater, or shares a fire with the party on the road. Each will work the forge for a week.', x + 10, ly, w - 20, FAINT) + 4;
      T(g, 'QUEUE', x + 10, ly + 2, FAINT); ly += 13;
      if (!F.queue.length) ly = para('Empty. The Steward fills it by the Purse (Arm: sockets and tempers the party\'s best gear).', x + 10, ly, w - 20, FAINT);
      for (const j of F.queue){ if (ly > y + h - 34) break; const at = j.fid && findItem(G, j.fid), wait = at && away.has(at.where);
        T(g, fit(`${RECIPES[j.kind].name}: ${j.name}`, w - 70), x + 10, ly, CREAM); T(g, wait ? 'AWAY' : `${Math.round((1 - j.left/j.total)*100)}%`, x + w - 10, ly, wait ? FAINT : DIM, 'right');
        g.fillStyle = '#121018'; g.fillRect(x + 10, ly + 10, w - 20, 2); g.fillStyle = '#c9a24a'; g.fillRect(x + 10, ly + 10, Math.round((w - 20)*(1 - j.left/j.total)), 2); ly += 16; }
      if (t < 3 && ly < y + h - 30){ this.button(g, x + 10, y + h - 30, w - 20, 'UPGRADE THE FORGE', null, DIM); this.hits[this.hits.length - 1].fn = () => this.open({k: 'room', id: 'forge', prev: m}); }
    }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  vaultSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, R = fixVault(G), t = vaultTier(G), hour = Math.floor(((G.clock || 0) % DAY) / (DAY/24)), TP = G.realm.trip, away = TP && TP.phase !== 'home' ? TP.party : [];
    panel(g, x, y, w, h, 'TREASURE ROOM'); closeBtn();
    let ly = y + 12; T(g, VAULT_LV[t].toUpperCase(), x + 10, ly, CREAM); T(g, t ? `LEVEL ${t} OF ${maxTier('vault')}` : 'NOT BUILT', x + w - 30, ly, t ? GOLD : FAINT, 'right'); ly += 12;
    ly = para(t ? VAULT_DEF[t] : 'Nothing but a store room: no door, no traps, no safe reserve.', x + 10, ly, w - 20, DIM) + 6;
    // what raiders are up to
    const hrs = q => Math.max(0, (q - G.clock) / (DAY/24));
    if (R.live){ T(g, 'A RAID IS UNDER WAY', x + 10, ly, RED); this.button(g, x + w - 74, ly - 4, 64, 'WATCH', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'hallmap'}); ly += 16; }
    else if (R.plan) ly = para(`Scouts in ${R.plan.name} colours are watching the hall. A raid is likely ${hrs(R.plan.at) < 1 ? 'any moment' : `in about ${Math.round(hrs(R.plan.at))} hours`}. More guards on post would help.`, x + 10, ly, w - 20, GOLD) + 6;
    else if ((R.protectUntil || 0) > G.clock) ly = para(`Protected: no raid can come for ${((R.protectUntil - G.clock)/DAY).toFixed(1)} more days.`, x + 10, ly, w - 20, GREEN) + 6;
    else ly = para("No raiders about. Raider and nemesis guilds near the guild's level scout a hall a day before they strike.", x + 10, ly, w - 20, FAINT) + 6;
    const sh = guardShift(G, hour, away), row = (k, v, col) => { T(g, k, x + 10, ly, FAINT); ly = para(v, x + 70, ly, w - 80, col || CREAM) + 3; };
    row('DEFENCE', `${defence(G, hour, away)}  ·  ${sh.post.length} on post, ${sh.sleep.length} asleep`);
    { const HA = homeAdvantage(G, R.plan ? G.realm.rivals.list.find(z => z.id === R.plan.by) : null, null);
      row('HOME', `+${HA.pct}%: ${HA.parts.map(([k, v]) => `${k} ${v > 0 ? '+' : ''}${v}`).join(', ')}. Guards on post +5%, good spirits +3%, fighting below +${(1.5*t).toFixed(1).replace('.0', '')}%.`, GREEN); }
    row('GOLD', `${safeGold(G).toLocaleString('en')} safe in reserve  ·  ${exposedGold(G).toLocaleString('en')} at risk`);
    row('STASH', `${G.stash.length} of ${stashCap(G) + 10*((G.perks || {}).vault || 0)} items  ·  ${lockedCount(G)} of ${lockSlots(G)} lock slots used`);
    row('TROPHIES', G.trophies.length ? `${G.trophies.length}  ·  latest: ${G.trophies[G.trophies.length - 1].name}` : 'None yet. A first clear of a site hangs its boss\'s trophy here.');
    const guards = Object.entries(G.heroes).filter(([, hh]) => hh.duty === 'guard');
    row('GUARDS', guards.length ? guards.map(([n, hh]) => `${n} (${injured(G, hh) ? 'wounded' : away.includes(n) ? 'out' : sh.post.includes(n) ? 'on post' : 'asleep'})`).join(', ') + `  ·  ${guards.reduce((a, [, hh]) => a + guardWage(hh), 0)} gold a day` : 'Nobody. Set heroes to GUARD in the Heroes tab.', guards.length ? CREAM : FAINT);
    const L = R.last; if (L) row('LAST RAID', L.won ? `Day ${L.day}: ${L.by} beaten off (+${L.renown} renown${L.gear.length ? `, ${L.gear.length} pieces of their gear` : ''}).` : `Day ${L.day}: ${L.by} took ${L.gold.toLocaleString('en')} gold and ${L.items.length} items${L.trophy ? ' and a trophy' : ''}.`, L.won ? GREEN : '#ff9a8a');
    for (const S of R.stolen) row('STOLEN', `${S.name} holds ${S.gold.toLocaleString('en')} gold, ${S.items.length} items${S.trophy ? ' and a trophy' : ''}. ${((S.until - G.clock)/DAY).toFixed(1)} days to take it back (raids on rival halls come in M6).`, GOLD);
    const led = R.ledger.slice(-3).reverse(); if (led.length){ ly += 2; T(g, 'LEDGER', x + 10, ly, FAINT); ly += 11; for (const e of led) ly = para(`Day ${e.day}  ·  ${e.text}${e.gold ? `  ${e.gold > 0 ? '+' : ''}${e.gold.toLocaleString('en')}` : ''}`, x + 10, ly, w - 20, e.bad ? '#ffb070' : DIM) + 1; }
    const bw = Math.floor((w - 28) / 2), by = Math.max(ly + 8, y + h - 30);
    this.button(g, x + 10, by, bw, t >= maxTier('vault') ? 'FULLY BUILT' : t ? 'UPGRADE' : 'BUILD', null, t >= maxTier('vault') ? FAINT : GOLD); this.hits[this.hits.length - 1].fn = () => { if (t < maxTier('vault')) this.open({k: 'room', id: 'vault', prev: this.modal}); };
    this.button(g, x + 18 + bw, by, bw, 'SET GUARDS', null); this.hits[this.hits.length - 1].fn = () => this.open({k: 'roster', prev: this.modal});
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  drawNote(g, W, navY){ if (!this.note) return; const lines = wrap(this.note.text, W - 40), tw = Math.max(...lines.map(l => textWidth(l))) + 16, th = lines.length*10 + 6, x = Math.round((W - tw)/2), ny = navY - 8 - th;
    g.globalAlpha = Math.max(0, Math.min(1, (3.2 - this.note.t)*3)); panel(g, x, ny, tw, th); lines.forEach((l, i) => T(g, l, W/2, ny + 4 + i*10, CREAM, 'center')); g.globalAlpha = 1; }
  catchUpCard(g, W, H){
    const C = this.catchUp, v = 1 - C.left / C.total, bw = Math.min(W - 24, 250), x = Math.round(W/2 - bw/2), y = Math.round(H*.42);
    panel(g, x, y, bw, 44, 'WHILE YOU WERE AWAY');
    T(g, fit(`The guild works through ${((C.total/1.5)/3600).toFixed(1)} hours`, bw - 16), W/2, y + 10, CREAM, 'center');
    g.fillStyle = '#121018'; g.fillRect(x + 12, y + 24, bw - 24, 5); g.fillStyle = GOLD; g.fillRect(x + 13, y + 25, Math.round((bw - 26)*v), 3);
    T(g, `${C.log.length} contract${C.log.length === 1 ? '' : 's'} so far`, W/2, y + 32, DIM, 'center');
  }
  siteSheet(g, x, y, w, h, closeBtn, para){
    const G = this.guild, s = siteById(this.modal.id), st = G.realm.sites[s.id] || {}, Gr = GRADES[s.grade], rum = st.state === 'rumour', T0 = G.realm.trip;
    const LX = 10 + textWidth('BEST DROP') + 8, ph = Math.min(h, rum ? 70 : 92 + wrap(s.blurb, w - 20).length*10 + (st.grown ? 21 : 0) + ((st.quietUntil || 0) > G.clock ? 11 : 0) + 30 + 60);
    panel(g, x, y, w, ph, rum ? 'RUMOURED SITE' : s.name.toUpperCase()); closeBtn();
    let ly = y + 12;
    T(g, `GRADE ${roman(s.grade)}`, x + 10, ly, GOLD); T(g, rum ? 'NOT CHARTED' : `LEVEL ${siteLevel(G, s)}  ·  ${Gr.floors} FLOOR${Gr.floors > 1 ? 'S' : ''}`, x + w - 30, ly, DIM, 'right'); ly += 14;
    if (rum){ ly = para(`Travellers speak of something to the north: a Grade ${roman(s.grade)} site. The Map Room will chart it, and the guild needs rank ${Gr.rank} to take it.`, x + 10, ly, w - 20, FAINT) + 6; this.hits.push({x, y, w, h: ph, fn: () => {}}); return; }
    ly = para(s.blurb, x + 10, ly, w - 20, CREAM) + 6;
    const boss = ({gravecaller: 'The Gravecaller', sentinel: 'The Ashen Sentinel', boss: 'The Bone Warden'})[Gr.final];
    T(g, 'BOSS', x + 10, ly, FAINT); T(g, boss + (Gr.deathmark ? '  ·  DEATHMARK' : ''), x + LX, ly, Gr.deathmark ? '#ff8a6a' : CREAM); ly += 11;
    T(g, 'BEST DROP', x + 10, ly, FAINT); T(g, RNAME[Gr.best], x + LX, ly, RCOL[Gr.best]); ly += 11;
    T(g, 'ROAD', x + 10, ly, FAINT); T(g, `${travelHours(G, s).toFixed(1)} hours from the hall`, x + LX, ly, CREAM); ly += 11;
    T(g, 'RECORD', x + 10, ly, FAINT); T(g, fit(st.clears ? `Cleared ${st.clears} time${st.clears > 1 ? 's' : ''}${st.last ? `, last on day ${st.last}` : ''}` : st.visits ? `${st.visits} attempt${st.visits > 1 ? 's' : ''}, not cleared yet` : 'Never visited', w - LX - 10), x + LX, ly, CREAM); ly += 11;
    if (st.grown) { T(g, 'STIRRING', x + 10, ly, FAINT); ly = para(`Grown ${st.grown} level${st.grown > 1 ? 's' : ''} while left alone: richer, and harder`, x + LX, ly, w - LX - 10, '#ff8a6a') + 1; }
    if ((st.quietUntil || 0) > G.clock){ T(g, 'QUIET', x + 10, ly, FAINT); T(g, `Thin pickings for ${((st.quietUntil - G.clock)/DAY).toFixed(1)} more days`, x + LX, ly, DIM); ly += 11; }
    const ents = entrances(s); T(g, 'WAYS IN', x + 10, ly, FAINT);
    ly = para(ents.map(e => { const es = entState(G, s, e.k) || {}; return e.name + ((es.byUntil || 0) > G.clock ? ` (cleared by ${es.by})` : (es.quietUntil || 0) > G.clock ? ' (quiet)' : es.clears ? ` (cleared ${es.clears}x)` : ''); }).join(' · '), x + LX, ly, w - LX - 10, DIM) + 1;
    ly += 4;
    const why = blocked(G, s), here = T0 && T0.site === s.id && T0.phase !== 'home';
    ly = para(here ? 'The party is on this contract now.' : why ? `The Steward can't take it yet: ${why.toLowerCase()}.` : 'The Steward takes it when it suits the party\'s level and the Charter\'s temperament.', x + 10, ly, w - 20, here ? GREEN : why ? '#ffb070' : DIM);
    this.hits.push({x, y, w, h: ph, fn: () => {}});
  }
  feedSheet(g, x, y, w, h, closeBtn, para){
    const F = this.guild.realm.feed; panel(g, x, y, w, h, 'REALM FEED'); closeBtn();
    let ly = y + 14; const rows = [];
    for (let i = F.length - 1; i >= 0; i--){ const f = F[i], col = f.bad ? '#ff9a8a' : f.good ? GREEN : '#cfc6e4'; const ln = wrap(f.text, w - 60); rows.push([`DAY ${f.day}`, ln, col, f.col]); }
    for (const [d, ln, col, dot] of rows){ if (ly + ln.length*10 > y + h - 8) break; T(g, d, x + 10, ly, FAINT); if (dot){ g.fillStyle = dot; g.fillRect(x + 44, ly + 1, 3, 5); } ln.forEach((l, i) => T(g, l, x + 50, ly + i*10, col)); ly += ln.length*10 + 3; }
    if (!rows.length) para('Nothing has happened yet.', x + 10, ly, w - 20, FAINT);
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  awaySheet(g, x, y, w, h, closeBtn, para){
    const Rp = this.guild.realm.report; if (!Rp){ this.modal = {k: 'realm'}; return; }
    panel(g, x, y, w, h, 'SINCE YOU LEFT'); closeBtn();
    const won = Rp.log.filter(e => e.won).length; let ly = y + 12;
    T(g, fit(`Away ${Rp.hours < 1 ? Math.round(Rp.hours*60) + ' minutes' : Rp.hours.toFixed(1) + ' hours'}  ·  ${Rp.days} in-game day${Rp.days === 1 ? '' : 's'}`, w - 40), x + 10, ly, GOLD); ly += 12;
    ly = para(`${Rp.log.length} contract${Rp.log.length === 1 ? '' : 's'}, ${won} cleared  ·  +${Rp.gold.toLocaleString('en')} gold  ·  +${Rp.renown.toLocaleString('en')} renown${Rp.rank ? `  ·  now rank ${Rp.rank}` : ''}`, x + 10, ly, w - 20, CREAM) + 4;
    if (Rp.levels.length) ly = para(Rp.levels.map(([n, a, b]) => `${n} ${a} > ${b}`).join('  ·  '), x + 10, ly, w - 20, GREEN) + 4;
    const fallen = Rp.log.flatMap(e => e.fallen || []); if (fallen.length) ly = para(`Lost in Deathmark battles: ${fallen.join(', ')}`, x + 10, ly, w - 20, RED) + 4;
    if (Rp.rooms) ly = para('Building work went on at the hall.', x + 10, ly, w - 20, DIM) + 4;
    ly += 2; T(g, 'CONTRACTS', x + 10, ly, FAINT); ly += 11;
    // the first contracts one by one, then the rest grouped into spans of days so it all fits on one screen
    const room = Math.max(2, Math.floor((y + h - 12 - ly) / 10)), L = Rp.log, solo = Math.min(L.length, Math.max(3, Math.floor(room*.45)));
    for (const e of L.slice(0, solo)){ T(g, `D${e.day}`, x + 10, ly, FAINT); T(g, fit(e.name, w - 156), x + 34, ly, e.won ? CREAM : '#ff9a8a');
      T(g, e.won ? 'CLEARED' : `FLOOR ${e.floors}`, x + w - 70, ly, e.won ? GREEN : '#ffb070', 'right'); T(g, `+${e.gold}g`, x + w - 10, ly, GOLD, 'right'); ly += 10; }
    const rest = L.slice(solo), lines = Math.max(1, room - solo - 1);
    if (rest.length){ const d0 = rest[0].day, d1 = rest[rest.length - 1].day, span = Math.max(1, Math.ceil((d1 - d0 + 1) / lines));
      for (let d = d0; d <= d1 && ly <= y + h - 20; d += span){ const q = rest.filter(e => e.day >= d && e.day < d + span); if (!q.length) continue;
        const won = q.filter(e => e.won).length, gold = q.reduce((a2, e) => a2 + e.gold, 0), fine = q.map(e => e.best).filter(b2 => b2 && (b2.rar === 'leg' || b2.rar === 'anc' || b2.rar === 'epi')).length;
        T(g, fit(`${span > 1 ? `Days ${d}-${Math.min(d1, d + span - 1)}` : `Day ${d}`}: ${q.length} contract${q.length > 1 ? 's' : ''}, ${won} cleared, +${gold.toLocaleString('en')} gold${fine ? `, ${fine} fine find${fine > 1 ? 's' : ''}` : ''}`, w - 20), x + 10, ly, DIM); ly += 10; } }
    this.hits.push({x, y, w, h, fn: () => {}});
  }
  button(g, x, y, w, label, act, col){ nine(g, 'plate', x, y, w, 20, 4); T(g, label, x + w/2, y + 7, col || GOLD, 'center'); this.hits.push({x, y, w, h: 20, act}); }
  cloudOverlay(g, o, W, H){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; }   // what was drawn underneath is covered
    this.hits = [];   // nothing else is tappable while a decision is open
    g.fillStyle = 'rgba(7,6,10,.8)'; g.fillRect(0, 0, W, H);
    const w = W - 32, x = 16;
    if (o.kind === 'elsewhere'){
      const h = 92, y = Math.round((H - h)/2); panel(g, x, y, w, h, 'GUILD IN USE');
      big(g, o.taken ? 'Another device took over' : 'Running on another device', x + 12, y + 10, GOLD);
      for (const [i, ln] of wrap('One device runs the guild at a time. Running it here picks up exactly where the other one is.', w - 24).entries()) T(g, ln, x + 12, y + 34 + i*10, DIM);
      this.button(g, Math.round(W/2 - 70), y + h - 28, 140, 'RUN IT HERE', 'takeover');
      return;
    }
    const L = o.local, R = o.remote, ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? m + ' min ago' : m < 2880 ? Math.round(m/60) + ' h ago' : Math.round(m/1440) + ' days ago'; };
    const h = 150, y = Math.round((H - h)/2); panel(g, x, y, w, h, 'TWO SAVES');
    big(g, 'Which guild do you keep?', x + 12, y + 10, GOLD);
    T(g, 'THIS DEVICE', x + 12, y + 36, CREAM); T(g, `Contract ${mmss(L.ticks*.05)} in  ·  ${ago(L.at)}`, x + 12, y + 46, DIM);
    T(g, 'CLOUD', x + 12, y + 62, CREAM); T(g, `Contract ${mmss(R.ticks*.05)} in  ·  ${ago(R.at)}`, x + 12, y + 72, DIM);
    T(g, 'The other one is kept as a backup.', x + 12, y + 90, FAINT);
    const bw = Math.floor((w - 36) / 2);
    this.button(g, x + 12, y + h - 30, bw, 'KEEP THIS DEVICE', 'keep_local');
    this.button(g, x + 24 + bw, y + h - 30, bw, 'KEEP CLOUD', 'keep_cloud');
  }

  bossCard(g, run, f, y0, cw){
    cw = cw || 176;
    panel(g, 4, y0 + 8, cw, 50, f.lt ? 'LIEUTENANT' : 'DEATHMARK');
    const enr = f.ft > ({gravecaller: 110, sentinel: 95, warden: 150})[f.kit] ? Math.floor((f.ft - ({gravecaller: 110, sentinel: 95, warden: 150})[f.kit]) / 20) + 1 : 0;
    const status = f.immune ? 'SHELLED' : f.stagger > 0 ? 'STAGGERED' : f.mode === 'bulwark' ? 'BULWARK' : enr ? 'ENRAGED ' + enr : 'PHASE ' + (f.phase || 1);
    const sw = textWidth(status), wide = textWidth(f.name.toUpperCase()) + sw + 14 <= cw - 16;
    T(g, wide ? f.name.toUpperCase() : fit(f.name.replace(/^The /, '').toUpperCase(), cw - 16), 12, y0 + 17, f.lt ? GOLD : '#ff8a6a');
    if (wide) T(g, status, 4 + cw - 8, y0 + 17, f.stagger > 0 ? GOLD : enr || f.mode ? RED : DIM, 'right');
    const bx = 12, by = y0 + 28, w = cw - 16, v = Math.max(0, f.hp / f.maxHp);
    g.fillStyle = '#121018'; g.fillRect(bx - 1, by - 1, w + 2, 7); g.fillStyle = '#3a1418'; g.fillRect(bx, by, w, 5);
    g.fillStyle = '#c83a3a'; g.fillRect(bx, by, Math.round(w*v), 5); g.fillStyle = '#ee6a5a'; g.fillRect(bx, by, Math.round(w*v), 1);
    if (f.shield > 0){ g.fillStyle = 'rgba(120,200,255,.85)'; g.fillRect(bx, by + 3, Math.round(w*Math.min(1, f.shield / f.maxHp)), 2); }
    if (f.kit === 'warden') for (const t of [.7, .4]){ g.fillStyle = f.gates && f.gates.includes(t) ? '#e8e2f2' : '#6f6888'; g.fillRect(bx + Math.round(w*t), by - 2, 1, 9); }
    if (f.cast){ const cv = 1 - f.cast.t / f.cast.dur; T(g, fit(f.cast.name + (f.cast.inter ? '  (interrupt!)' : ''), cw - 16), 12, y0 + 38, f.cast.inter ? GOLD : '#ff9a8a');
      g.fillStyle = '#121018'; g.fillRect(bx - 1, y0 + 47, w + 2, 4); g.fillStyle = f.cast.inter ? GOLD : RED; g.fillRect(bx, y0 + 48, Math.round(w*cv), 2); }
    else { const adds = run.foes.filter(q => q.alive && q.summoned === f.id).length; T(g, fit(`${Math.round(v*100)}%` + (adds ? `  ·  ${adds} servant${adds > 1 ? 's' : ''}` : ''), cw - 16 - (wide ? 0 : textWidth(status) + 8)), 12, y0 + 38, DIM);
      if (!wide) T(g, status, 4 + cw - 8, y0 + 38, f.stagger > 0 ? GOLD : enr || f.mode ? RED : DIM, 'right'); }
  }
  minimap(g, run, ox, oy, bw, bh){
    const d = run.d, s = 1.7; bw = bw || 92; bh = bh || 58;
    let minS = 1e9, maxS = -1e9, minD = 1e9, maxD = -1e9;
    for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++) if (run.explored[r*d.W + c] && d.tiles[r*d.W + c]){ minS = Math.min(minS, c - r); maxS = Math.max(maxS, c - r); minD = Math.min(minD, c + r); maxD = Math.max(maxD, c + r); }
    if (minS > maxS) return;
    const k = Math.min(bw / ((maxS - minS + 2)*s), bh / ((maxD - minD + 2)*s/2), bw > 100 ? 3 : 1.6);
    const cxs = (minS + maxS)/2, cds = (minD + maxD)/2;
    const P = (c, r) => [Math.round(ox + (c - r - cxs)*s*k), Math.round(oy + bh/2 + 1 + (c + r - cds)*s*k/2)];
    for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ const i = r*d.W + c, t = d.tiles[i]; if (!t || !run.explored[i]) continue;
      const [x, y] = P(c, r); g.fillStyle = t === TILE.WATER ? '#4a7ab0' : t === TILE.STAIRS ? '#f2c55e' : t === TILE.GATE ? '#7a8290' : run.visible[i] ? '#b8b0cc' : '#7a7394'; g.fillRect(x, y, Math.max(2, Math.round(k*1.2)), Math.max(1, Math.round(k*.6))); }
    const dot = (x0, y0, col) => { const [x, y] = P(x0, y0); g.fillStyle = '#121018'; g.fillRect(x - 2, y - 1, 4, 3); g.fillStyle = col; g.fillRect(x - 1, y, 2, 1); };
    for (const f of run.foes) if (f.alive && run.visible[Math.floor(f.y)*d.W + Math.floor(f.x)]) dot(f.x, f.y, f.boss ? '#ff4040' : RED);
    for (const dr of run.drops) if (!dr.taken) dot(dr.x, dr.y, RCOL[dr.rar]);
    for (const h of run.heroes) if (!h.downed) dot(h.x, h.y, GOLD);
  }

  results(g, run, W, H){
    if (globalThis.__IQ_AUDIT){ globalThis.__IQ_AUDIT.texts.length = 0; globalThis.__IQ_AUDIT.boxes.length = 0; }   // what was drawn underneath is covered
    const R = run.result;
    g.fillStyle = 'rgba(7,6,10,.72)'; g.fillRect(0, 0, W, H);
    const RK = {anc: 0, leg: 1, epi: 2, rar: 3, unc: 4, com: 5}, w = W - 32, x = 16, items = R.items.slice().sort((a, b) => (RK[a.rar] - RK[b.rar]) || (b.power - a.power)).slice(0, 6);
    const head = [...wrap(`Floors ${R.floors}  ·  ${R.slain} slain  ·  ${R.upgrades || 0} upgrades  ·  ${mmss(R.time)}`, w - 24).map(t => [t, DIM]),
      ...wrap(`+${R.gold.toLocaleString('en')} gold to the coffers  ·  ${R.items.length} item${R.items.length === 1 ? '' : 's'} to the stash${R.renown ? `  ·  +${R.renown} renown` : ''}`, w - 24).map(t => [t, GOLD]),
      ...(R.stats && R.stats.levels ? wrap(Object.entries(R.grow || {}).filter(([n, q]) => { const p = (run.guildStart && run.guildStart.party || []).find(z => z.name === n); return p && q.lv > p.lv; }).map(([n, q]) => `${n} is now level ${q.lv}`).join('  ·  '), w - 24).map(t => [t, GREEN]) : [])];
    const top = 34 + head.length*11, h = top + 86 + items.length*20, y = Math.round((H - h)/2);
    panel(g, x, y, w, h, R.won ? 'CONTRACT COMPLETE' : 'RETREAT');
    big(g, fit(R.won ? `${run.bossName.replace(/^The /, '')} falls` : 'The party pulls back', w - 24), x + 12, y + 10, R.won ? GOLD : '#ff9a8a');
    head.forEach(([t, c], i) => T(g, t, x + 12, y + 34 + i*11, c));
    T(g, 'BEST OF WHAT CAME HOME', x + 12, y + top + 4, FAINT);
    items.forEach((it, i) => { const yy = y + top + 14 + i*20; blit(g, 'sslot', x + 12, yy); if (it.rar !== 'com') blit(g, 'sring_' + it.rar, x + 12, yy); blit(g, 'ic_' + it.ic, x + 13, yy + 1);
      T(g, it.name.split(',')[0], x + 36, yy + 1, RCOL[it.rar]); T(g, RNAME[it.rar] + '  ·  POWER ' + it.power, x + 36, yy + 10, DIM); });
    let yy = y + top + 18 + items.length*20;
    if (R.fallen.length){ T(g, 'Fallen: ' + R.fallen.join(', '), x + 12, yy, RED); yy += 11; }
    if (R.injured.length){ T(g, 'Recovering: ' + R.injured.join(', '), x + 12, yy, '#ffb070'); yy += 11; }
    const bw = 140, bx = Math.round(W/2 - bw/2), by = y + h - 30;
    nine(g, 'plate', bx, by, bw, 20, 4); T(g, 'CONTINUE', W/2, by + 7, GOLD, 'center');
    this.hits.push({x: bx, y: by, w: bw, h: 20, fn: () => { this.showResult = null; this.open({k: 'realm'}); this.realmMap && (this.realmMap.cam = null); }});
  }
}
function roman(n){ return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n - 1] || String(n); }
