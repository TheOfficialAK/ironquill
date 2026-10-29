/* Offline shell. Bump VERSION with APP_VERSION in index.html on every deploy; never reuse a token. */
const VERSION = 'iq-m5-036';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'assets/atlas.png', 'assets/fonts/jersey10.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'src/main.js', 'src/gfx/draw.js', 'src/gfx/font.js', 'src/gfx/atlas-meta.js', 'src/gfx/depth.js', 'src/gfx/shade.js', 'src/gfx/lru.js', 'src/world/catalogue.js', 'src/world/place.js', 'src/world/rules.js', 'src/world/towns.js', 'src/world/works.js',
  'src/sim/rng.js', 'src/sim/endgame.js', 'src/sim/dungeon.js', 'src/sim/path.js', 'src/sim/run.js', 'src/sim/banter.js', 'src/sim/items.js', 'src/sim/guild.js', 'src/sim/people.js', 'src/sim/talk.js', 'src/sim/hall.js', 'src/sim/realm.js', 'src/sim/trip.js', 'src/sim/away.js', 'src/sim/town.js', 'src/sim/rivals.js', 'src/sim/vault.js', 'src/sim/hallgrid.js', 'src/sim/monsters.js', 'src/sim/forge.js', 'src/sim/steward.js', 'src/sim/names.js', 'src/sim/houses.js', 'src/sim/cult.js', 'src/sim/company.js', 'src/sim/squads.js', 'src/sim/relics.js', 'src/view/relicart.js', 'src/view/skillart.js', 'src/view/skillfx.js', 'src/view/trophyart.js', 'src/view/weather.js', 'src/sim/skills.js', 'src/view/uiengine.js', 'src/gfx/legible.js', 'src/view/lightcast.js', 'src/sim/world.js', 'src/sim/life.js', 'src/sim/events.js', 'src/sim/happen.js', 'src/sim/arcs.js', 'src/sim/voices.js', 'src/sim/scene.js', 'src/sim/words.js', 'src/sim/travel.js', 'src/view/citymap.js', 'src/view/townstage.js', 'src/view/buildart.js', 'src/view/propart.js', 'src/sim/changes.js', 'src/sim/continuity.js', 'src/view/lifesheet.js', 'src/sim/ledger.js', 'src/sim/services.js', 'src/sim/couriers.js', 'src/sim/camps.js', 'src/sim/rejoin.js', 'src/view/gearart.js', 'src/view/gearfx.js', 'src/view/header.js', 'src/view/servicesheet.js', 'src/view/campmap.js', 'src/view/realmart.js', 'src/view/ground.js', 'icons/icon-maskable-512.png',
  'src/view/world.js', 'src/view/hallmap.js', 'src/view/realmmap.js', 'src/view/hud.js', 'src/net/cloud.js', 'src/net/firebase-config.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/__/')) return; // Firebase auth helpers and APIs go to the network
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request)));
});
