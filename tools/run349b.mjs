// The iq-m5-349 canaries one by one (a dev aid): node tools/run349b.mjs
const L = await import('./police/left349.mjs');
for (const [k, f] of [['other', () => L.sim('other')], ['early', () => L.sim('early')], ['look', () => L.world({tweak: g => { g.look = {}; }})]]) console.log(k, (await f()).map(x => x.text).join(' | ') || 'clean');
