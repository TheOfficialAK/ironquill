/* The same guild every run (430, the user's yes of 24 Dec: "fix both in 430"; his rule: deploy checks use fixed seeds).
   A new guild's realm is seeded by the clock (src/sim/guild.js fixGuild), so each browser check met another guild every
   run and could trip over something new on a build nothing was wrong with. Here globalThis.__IQ_SEED stands in for the
   clock: set in this process for the node tools that make a guild (import './police/fixedguild.cjs'), and in every page
   of a browser launched through the chromium handed on here, before the game loads. The random runs (IQ_SEED_SALT, which
   deploy nothing) keep the clock. IQ_GUILD=<n> plays another guild by hand.
   Held by the static check "deploy checks play one guild" (checks below); view and frame timing stay as they are. */
const SEED = process.env.IQ_SEED_SALT ? null : +(process.env.IQ_GUILD || 0);
if (SEED != null) globalThis.__IQ_SEED = SEED;
const pin = c => SEED == null ? null : c.addInitScript(n => { globalThis.__IQ_SEED = n; }, SEED);
exports.SEED = SEED;
exports.chromium = {launch: async o => { const b = await require('playwright').chromium.launch(o), ctx = b.newContext.bind(b), page = b.newPage.bind(b);
  b.newContext = async q => { const c = await ctx(q); await pin(c); return c; };
  b.newPage = async q => { const p = await page(q); await pin(p); return p; };
  return b; }};
