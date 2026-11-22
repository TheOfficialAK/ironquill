// The Audit & Logic Policing Engine (the user, 28 Oct: "checks every aspect of the game (and its engines) ... verify
// and reports for bug fixing ... its primary role is bug and inconsistency / illogicals catching").
//
// It polices the game in five layers, each a set of checks (tools/police/*.mjs):
//   static   the source as written: text the player reads (plain-English dice, no football, British spelling, no
//            founder named for whoever is there), conversation casting, art the code asks for, the offline shell, the
//            handoff's code map
//   data     the tables agree: events and their outcomes, placeholders, scenes and their beats, story arcs and the
//            places and sites they send the Company to, skills and their icons and animations, monster sprites, every
//            place and site reachable
//   sim      guilds played for weeks as time away plays them, held every hour to what must always be true (numbers,
//            gold, wounds a day at most, rank and renown, relics, the Company and the squads, the journey, the feed's
//            lines and the people they name, the journal, the continuity engine)
//   live     real contracts and road scenes, tick by tick, with parties built to catch mislabelling (no founders; two
//            heroes of one calling), every bubble and chronicle line read as the player reads it
//   world    the World Builder engine (iq-m5-034): the catalogue agrees with the art (every entry drawn, every drawing
//            catalogued, footprints right after a turn); scenes of every map, a sample of every kind of place, the hall
//            at every condition and dungeon floors as built: no overlaps, nothing on the wrong ground, doors and paths
//            clear, nature that fits the country, density within bounds, no landmark side by side, lights where they
//            should be
//   (dungeon puzzles and sprawling floors, iq-m5-057: tools/police/puzzles.mjs in the data, world and live layers)
//   (quest dungeons, iq-m5-058: tools/police/questdungeons.mjs in the data, sim and live layers)
//   (nobody left behind in a dungeon, iq-m5-062: tools/police/straggle.mjs in the live layer)
//   (bodies take up space, iq-m5-065b: tools/police/collide.mjs in the live layer: overlaps, units held up, crowds)
//   (the party walks like people, iq-m5-070: tools/police/walk.mjs in the live layer: bunched, lockstep, paths crossing, starting together)
//   (furniture in use, iq-m5-155: tools/police/furn155.mjs: every catalogue piece a seat, a bed, used (pose, side, reach, users) or exempt; a free side to use it from in towns, the Quarter and a camp, never drawn over the person using it (iq-m5-161); used naturally, coming and going, never forced: most kinds in a played day, a workplace's tools, a share idle, an inn full by dusk, the watch at drill)
//   (a room being raised in the Guild Quarter, iq-m5-198: tools/police/build206.mjs: four stages, each drawn for every room and every tier going on, the plot dressed by stage and never its doorway, the walls rising at the usual zoom, the builders in the stage's poses)
//   (life in the Guild Quarter, iq-m5-168: tools/police/quarter168.mjs: every kind of person's day of sleep, meals, work and their own time; the Quarter played through whole days at the ruin, rank D, rank A with a full household and a stormy day: shares, varied free time, nobody standing about with nothing shown, through walls or jumping, indoors in hard rain, meals together but never all at once, the card's words as seen)
//   (feet never slide, iq-m5-154: tools/police/stride154.mjs in the live layer: a planted foot's drift a step, every mover on every surface, the realm map's too)
//   (the hall's rooms, iq-m5-073: tools/police/hallrooms.mjs: the armoury, every room furnished, wall pieces on the back walls, back walls standing, doorways clear)
//   (seats, iq-m5-068: tools/police/seats.mjs: every seat's spots and facing, one sitter a spot, sat the seat's way, never inside furniture)
//   (town life, iq-m5-083: tools/police/townlife.mjs: every activity has a performance and every pose frames; no flicker in towns (order, facing, pose, jitter);
//   a followed hero's card matches what they are seen doing, nobody idle or wandering with an activity set, townsfolk at their trades)
//   (a fuller world, iq-m5-067: tools/police/world67.mjs in the data and live layers: roads, the newer dungeons, meetings, beyond)
//   (the realm map's placement, iq-m5-067b: tools/police/realm67b.mjs in the world layer: bridges bank to bank on the road's line,
//   every road over water on a deck, landings, the dungeons' pictures, the coach lines; and what to add next)
//   (the fen's and the Reach's working country, iq-m5-209: the realm map's in tools/police/lush191realm.mjs, the towns' and
//   scenes' in tools/police/outskirts209.mjs, both in the world layer)
//   (the realm map's open country filled, iq-m5-195: tools/police/lush191realm.mjs in the world layer: hedges, walls, hurdles,
//   mills, wells, ruins and wild things off roads, water, places and sites; open grass by region; the bake's time; the crowd budget)
//   (the realm map to Cinderhold's standard, iq-m5-087: tools/police/realm87.mjs in the world layer: seasons by the calendar,
//   night and its windows, rock in outcrops not polka dots, banked fog, region names off the towns)
//   (weather without flicker, iq-m5-094: tools/police/weather94.mjs in the world layer: the sky eases, layers lie on the world, a soft
//   lightning, no rain, sleet, snow or puddles indoors, what falls by the calendar; and in the live layer, with PORT, frame by frame)
//   (the realism and World Builder audit's leftovers, iq-m5-116: tools/police/audit116.mjs in the world layer, fire on its
//   source, and the data layer, seasons by the month, a scene's own things, dungeon looks by kind, the Pilgrims' Way)
//   (time away, iq-m5-072: tools/police/away.mjs in the data, static and sim layers; tools/awaycheck.cjs in the tools layer)
//   (save compatibility, iq-m5-131: tools/police/savecompat.mjs: the corpus in the data layer, its saves loaded and played on in
//   the sim layer, booted in the real game in the tools layer; tools/savecompat.mjs)
//   (a Company of six, iq-m5-093: tools/police/swap.mjs in the data, sim and live layers: seats by rank, founders for good, the extra seats changed in every situation, fights with five and six)
//   (the Company's camp, iq-m5-100: tools/police/campnight.mjs in the data, sim and live layers: the camp matches the realm, caps, replay)
//   (people lit as a whole and the whole screen, iq-m5-113: tools/police/unitlight.mjs in the static and live layers, with PORT;
//   the foot and top of every screen on the installed iPhone in the UI audit)
//   (skill and foe effects, iq-m5-098: tools/police/skillfx98.mjs in the data layer: every skill its own look and icon, friend and
//   harm told apart, no white-out, nothing outliving its caster or the fight; every foe move drawn, its warnings red and orange)
//   (small agreed follow-ups, iq-m5-192: tools/police/follow194.mjs in the static, data, world and sim layers: the frost elk, a giant's
//   furniture and doors in the Howe, WATCH AGAIN, the keeper's spot, the ground's plain stand-in, book skills hidden, the Company's
//   rows on one page, squads' quests leaving standing alone)
//   (the equipment spec's G1 and G4, iq-m5-158: tools/police/gearG1.mjs in the data layer: the bases within 5%, the card's
//   damage a second against a real fight, its tips and handbook page, THE HAUL, the loot moment view only)
//   (the equipment spec's G2, iq-m5-170: tools/police/gearG2.mjs in the data and live layers: affix ranges and top rolls, the
//   ten fight affixes acting and seen, the boss match within its cap, the off hand's traits within 5%, the Steward by the
//   card's numbers, old pieces unchanged)
//   (worn gear fit to fight, iq-m5-092: tools/police/wear92.mjs in the data and sim layers: light wear never holds a contract)
//   (the guild's name everywhere and its banner, iq-m5-066e: tools/police/guildname.mjs in the static, data and sim layers)
//   (talk by mood, iq-m5-078: tools/police/talk78.mjs in the data and live layers: every voice in every mood, lines clean, no repeats)
//   (quests with purpose, iq-m5-064: tools/police/quests64.mjs in the data and sim layers: scene closings, the quest log, the wall)
//   (the quest rework, iq-m5-111: tools/police/quests111.mjs in the data and sim layers: givers, terms, choices, limits, PURSUE NOW, the Charter's QUESTS switch, the story's pace)
//   (the Treasury, iq-m5-045: tools/police/treasury.mjs takes a pass in the data, sim and advise layers; relics never
//   running out, round 6: tools/police/relics.mjs in the data, sim and advise layers)
//   advise   the advisor: guilds played for two months, measured for what a player would feel (growth, idle hours,
//            gold, the road to rank S, events never met, permanent losses, supplies and skills that do nothing), each
//            finding a proposal of what to build or change (engines propose, not only react)
//   tools    (with --full) the release checks: determinism, raid replays and pass bands, the life engine's replay,
//            the UI audit (when the local server is up)
//
// Usage: node tools/police.mjs [--quick] [--full] [--only=static,data,...] [--days=30] [--guilds=4]
// Writes docs/police-report.md (newest run) and prints a summary; exits 1 when it finds errors.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ROOT, F, SEV } from './police/lib.mjs';
import { registry } from './police/registry.mjs';
import { withSeed, writeWhole } from './police/honest.mjs';
import { applyKnown } from './police/known.mjs';
import { report } from './police/report.mjs';

const argv = process.argv.slice(2), has = k => argv.includes('--' + k), val = (k, d) => { const a = argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const only = val('only', null), quick = has('quick'), full = has('full');
// (--checks=a|b: only the checks named, as 'layer:name' or 'name'; --json=path: the findings as JSON; --report=path: the
// report somewhere other than docs/police-report.md; tools/enginepass.mjs runs the engines' checks this way, iq-m5-099)
const pick = val('checks', null) ? new Set(argv.find(x => x.startsWith('--checks=')).slice(9).split('|')) : null;
const CHECKS = registry({quick, full, val});

const t0 = Date.now(), all = [], ran = [];
for (const {layer, name, id, fn} of CHECKS){
  if (only && !only.split(',').includes(layer)) continue; if (layer === 'tools' && !full) continue; if (layer === 'preflight' && !(only && only.split(',').includes('preflight'))) continue;      /* the preflight tier's short cases (iq-m5-330): only when asked */ if (pick && !pick.has(id) && !pick.has(name)) continue;
  const t = Date.now(); process.stdout.write(`${layer.padEnd(7)} ${name.padEnd(28)} `);
  let got; try { got = await withSeed(id, fn); } catch (e){ got = [F('error', 'police', `The check itself failed: ${e.message}`, String(e.stack).split('\n')[1] || '')]; }
  const secs = (Date.now() - t)/1000;
  for (const f of got){ f.layer = layer; f.check = id; } all.push(...got); ran.push({check: id, layer, name, n: got.length, secs});
  const c = s => got.filter(f => f.sev === s).length; console.log(`${c('error')} errors, ${c('warn')} warnings, ${c('info')} notes${c('idea') ? `, ${c('idea')} proposals` : ''}  (${secs.toFixed(1)} s)`); }
/* the known failures (tools/police/known.json): any error not in it fails, and any entry past its expiry */
const K = applyKnown(all, new Set(ran.map(r => r.check)));
all.sort((a, b) => SEV[a.sev] - SEV[b.sev] || a.area.localeCompare(b.area));
const md = report(all, ran, K, {secs: (Date.now() - t0)/1000, mode: quick ? 'quick' : full ? 'full' : 'default'});
writeWhole(path.resolve(ROOT, val('report', 'docs/police-report.md')), md);
if (val('json', null)) writeWhole(path.resolve(val('json')), JSON.stringify({ran, findings: all, unknown: K.unknown.length, known: K.known.length, expired: K.expired.length}));
const count = s => all.filter(f => f.sev === s).length;
console.log(`\n${count('error')} errors (${K.known.length} known, ${K.unknown.length} not in the baseline${K.expired.length ? `, ${K.expired.length} past expiry` : ''}), ${count('warn')} warnings, ${count('info')} notes, ${count('idea')} proposals. Report: ${val('report', 'docs/police-report.md')}`);
for (const f of all.filter(f => f.sev !== 'info').slice(0, 60)) console.log(`  ${(f.known ? 'KNOWN' : f.sev.toUpperCase()).padEnd(5)} ${f.area}: ${f.text.split('\n')[0].slice(0, 150)}${f.where ? `  [${f.where.slice(0, 80)}]` : ''}`);
if (K.unknown.length) process.exitCode = 1;
