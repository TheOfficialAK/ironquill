// Who gets to speak in a Company of five or six (iq-m5-147): node tools/talkshare147.mjs [companies] [n] [secs] [stage] [hours]
// companies: cleric,knightRogue,bardWarlock,clericRogue (comma list); n contracts a grade (grades 2, 4, 6); secs a
// contract at most; stage: the newcomers' place in the Company (welcome, settling, friends, belong; none as before);
// hours of the views' chatter. Each Company is measured in a process of its own (the views' memory is the module's).
// Prints each hero's lines by kind in the dungeon and at the hall, in town and round the fire, and their share.
import { measure, table, shares } from './police/talkshare147.mjs';
import { execFileSync } from 'child_process';
const [cs, n, secs, stage, hours] = process.argv.slice(2), list = cs ? cs.split(',') : ['cleric', 'knightRogue', 'bardWarlock', 'clericRogue'];
if (list.length > 1){ for (const k of list) process.stdout.write(execFileSync(process.execPath, [process.argv[1], k, n || '2', secs || '1500', stage || 'none', hours || '48'], {maxBuffer: 1 << 26}).toString()); process.exit(0); }
const res = await measure({companies: list, n: +(n || 2), secs: +(secs || 1500), stage: stage && stage !== 'none' ? stage : null, views: {hours: +(hours || 48)}});
for (const [k, M] of Object.entries(res)){
  console.log(`\n== ${k}: ${M.names.map(x => `${x} (${M.cls[x]})`).join(', ')}${stage && stage !== 'none' ? ` (the newcomers ${stage})` : ''}`);
  console.log(`-- dungeon (${M.dungeon.length} lines)`); console.log(table(M.dungeon, M.names));
  const conv = M.dungeon.filter(L => L.kind === 'convo' || L.kind === 'newcomer');
  console.log(`-- written conversations only (${conv.length} lines)`); console.log(table(conv, M.names, ['convo', 'newcomer']));
  const talk = M.dungeon.filter(L => L.kind !== 'bark' && L.kind !== 'battle');
  console.log(`-- talk, barks and battle banter left out (${talk.length} lines)`); console.log(table(talk, M.names));
  console.log(`-- views (${M.views.length} lines)`); console.log(table(M.views, M.names));
  for (const w of ['hall', 'town', 'camp']){ const L = M.views.filter(x => x.where === w), S = shares(L, M.names); console.log(`   ${w}: ` + M.names.map(x => `${x} ${(S[x].share*100).toFixed(0)}%`).join(', ')); }
  const big = M.dungeon.filter(L => L.parts >= 5); console.log(`-- exchanges with five or more voices in the dungeon: ${new Set(big.map(L => L.id)).size}; in the views: ${M.views.filter(L => L.kind === 'chorus' && !L.to).length}`);
}
