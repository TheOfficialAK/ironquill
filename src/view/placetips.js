/* The tips for more to do in every place (iq-m5-042; the standing rule: tooltips everywhere, through addTips): each curio
   and each set, the cabinet, the five steps of a town's standing and what each gives, each place's best reward, each
   signature and its building, the feasts and the Charter's switch for them. Made from the tables themselves, so a new
   curio or signature has its tip the moment it exists. Pure data: nothing here draws or touches the guild. tips.js adds them (addTips) once its own glossary is made. */
import { CURIOS, SETS, setOf, boonText, BOON_CAP } from '../sim/curios.js';
import { SIGS, BUILDINGS, FEASTS, STEPS, STEP_REWARD, TOP, topOf } from '../sim/places.js';
import { ACTIVITIES } from '../sim/life.js';
import { PLACES, REGIONS, placeById } from '../sim/world.js';
import { LEGENDS, TEMPLATES, HOW_WORD } from '../sim/legends.js';
import { PS_TUNE, BEAST_NAME } from '../sim/placescenes.js';

const actTitle = id => ((ACTIVITIES.find(a => a.id === id) || {}).title || id);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1];
const whereOf = c => c.where === 'fair' ? 'a travelling fair' : c.where === '*' ? (REGIONS[c.set] || {name: 'the realm'}).name : (placeById(c.where.replace(/^village:/, '')) || {name: 'a place now gone'}).name;
export function placeTips(){
const T = {};
for (const c of Object.values(CURIOS).filter(c => !SETS[c.set].open)) T['curio:' + c.id] = {title: c.name, what: c.what, forWhat: `A curio of ${SETS[c.set].name.replace(/^The /, 'the ')}, found ${list(c.src.slice(0, 2).map(actTitle))} in ${whereOf(c)}. Never bought, never stolen; it goes to the archive's cabinet.`,
  how: `${c.src.includes('harvesthome') ? `Given at Harvest Home in ${whereOf(c)}` : `Found ${list(c.src.map(actTitle).map(t => t.charAt(0).toLowerCase() + t.slice(1)))} in ${whereOf(c)}`}, while the Company stays there and its heroes take part. It cannot be bought.`};
for (const c of Object.values(CURIOS).filter(c => SETS[c.set].open)) T['curio:' + c.id] = {title: c.name, what: c.what, forWhat: `A keepsake of a local legend of ${whereOf(c)} that turned out true. It stands on the legends' own shelf in the archive's cabinet; never bought, never stolen.`, how: `Found only when a local legend of ${whereOf(c)} turns out true, as the Company looks into it while it stays.`};
for (const [k, S] of Object.entries(SETS).filter(([, S]) => !S.open)) T['curioset:' + k] = {title: S.name, what: `${setOf(k).length} curios ${S.region ? 'from ' + REGIONS[S.region].name.replace(/^The /, 'the ') : 'from the travelling fairs'}, found by the places' own trades and feasts.`, forWhat: `Whole in the cabinet: ${boonText(k)}, for good (all sets together at most +${Math.round(BOON_CAP*100)}% each).`,
  how: `Stay ${S.region ? 'in the places of ' + REGIONS[S.region].name.replace(/^The /, 'the ') : 'at the travelling fairs'} and let the heroes take part in their own trades and feasts; the cabinet shows which are still out there.`};
T.cabinet = {title: 'The Cabinet of Curiosities', what: 'An oak cabinet in the archive where the curios the Company brings home stand on their shelves, each with where it came from.', forWhat: 'Fill a region\'s set for a small lasting boon on contracts there. Curios have no power in a fight and are never stolen.'};
T.curios = {title: 'Curios', what: 'Odd things the places\' own trades turn up: a mermaid\'s comb at the night fish market, a Slag King\'s coin from the mine, a corn dolly at Harvest Home.', forWhat: 'They ride home in the Company\'s pack to the archive\'s cabinet. Full sets give a small boon.'};
// a town's standing, step by step
T.pstanding = {title: 'Standing in town', what: 'How this town thinks of the guild, from Strangers to Heroes of the town. Each town keeps its own.', forWhat: 'It grows with visits and good deeds and slips slowly when the town is left alone or after a brawl, a lost bout or smuggling.'};
STEPS.forEach((nm, i) => { T['pstanding:' + i] = {title: `Standing: ${nm}`, what: i ? `The town counts the guild as ${nm.replace(/ of the town$/, '')}${i === 4 ? ' and has given it the freedom of the town' : ''}.` : 'The town does not know the guild yet.', forWhat: STEP_REWARD[i]}; });
for (const P of PLACES) if (!P.dyn) T['ptop:' + P.id] = {title: `Heroes of ${P.name}`, what: `The best ${P.name} gives the guild, at the top of its standing.`, forWhat: topOf(P)};
// the signatures and their buildings
for (const [id, S] of Object.entries(SIGS)) T['sig:' + id] = {title: S.name, what: S.what, forWhat: S.forWhat};
for (const [k, B] of Object.entries(BUILDINGS)){ T['svc:' + k] = {title: B.name.replace(/^./, c => c.toUpperCase()), what: B.what, forWhat: B.forWhat}; T['bld:' + k] = T['svc:' + k]; }
for (const [k, F] of Object.entries(FEASTS)) T['feast:' + k] = {title: F.name.replace(/^./, c => c.toUpperCase()), what: SIGS[F.sig].what, forWhat: `It comes round on its own: ${F.for}.`};
T.feasts = {title: 'Feasts and festivals', what: 'Whether the Steward may take the Company to a feast in reach: the Eel Run, the Long Hunt, the crowning of the King\'s Lists, a village\'s Harvest Home, the tale night at the Drowned Lantern.', forWhat: 'When it does, the next-stop card and the feed say what the feast is and what it is for.'};
T['feasts:on'] = {title: 'The Steward may go', what: 'Between contracts, the Steward takes the Company to a feast within half a day\'s travel now and then.', forWhat: 'Spirits, a town\'s standing, curios; it never stops the Company going home when the hall needs it.'};
T['feasts:off'] = {title: 'Only if you pick', what: 'The Steward never steers the Company to a feast.', forWhat: 'Pick a feast\'s town as the next stop yourself.'};
// part 2 (iq-m5-043): the three scenes to watch, the hidden ways in and the local legends
T['curioset:legends'] = {title: 'Keepsakes of the legends', what: 'Things the Company brought back from local legends that turned out true: a mermaid\'s scale, a gargoyle\'s stone tear.', forWhat: 'A shelf of its own, never a set: how many legends there are stays unknown.', how: 'Let the Company stay in places and look into their legends; each true one may bring a keepsake.'};
T.seamMeter = {title: 'The seam meter', what: `How far the town\'s miners have driven the deep seam since its last breakthrough. Each shift moves it on; the strong move it further.`, forWhat: 'At the mark the seam breaks through: an ore pocket, a geode, an old tunnel to a site nearby (a hidden way in), or now and then something that bites.'};
T.kingsLists = {title: 'The King\'s Lists', what: `The heralds\' board of ${PS_TUNE.lists.size} champions in Highmoor: rival guilds\' heroes and the city\'s own knights.`, forWhat: 'A hero of the Company may fight the one a place above once a visit. Each festival month the top three are crowned; first place brings the Champion\'s Laurel and a deed of legend.'};
T.champLaurel = {title: 'The Champion\'s Laurel', what: 'The gilt wreath the King\'s Lists give their Champion at the crowning.', forWhat: 'It hangs with the hall\'s trophies; once per hero, being crowned counts as a deed towards a legendary skill.'};
T.longHunt = {title: 'The Long Hunt', what: `Each festival month the jarl of Hrimgard leads a hunt into the Frostspine after a great beast: ${Object.values(BEAST_NAME).join(', ')}.`, forWhat: 'A trophy for the hall, the Bestiary, the hold\'s thanks and House Morrandt\'s regard. A failed hunt costs time and pride, nothing more.'};
T.hiddenWay = {title: 'A hidden way in', what: 'A way into a site that only the guild knows, found by the deep seam\'s miners or by a true legend.', forWhat: 'A side way in, a level gentler than the site; the Steward prefers it, and no rival party ever comes in by it.'};
T.legends = {title: 'Local legends', what: 'Every place has its own legends, told in its inns and on its quays: a white stag, a drowned bell, a king in a well. New places bring new ones.', forWhat: 'The Company looks into one when it stays there. Each turns out true, a hoax or something stranger; the true ones give something small.'};
for (const [k, title, what] of [['heard', 'Heard', 'The guild has heard this legend told.'], ['looking', 'Being looked into', 'The Company is looking into this legend while it stays.'], ['true', 'True', 'The legend turned out true.'], ['hoax', 'A hoax', 'The legend turned out to be a hoax.'], ['stranger', 'Something stranger', 'The legend was neither true nor a hoax; nobody in town will talk about it.'], ['gone', 'Gone', 'The place has gone, and the legend with it.']])
  T['legend:' + k] = {title: `A legend: ${title}`, what, forWhat: k === 'true' ? 'A true legend gives a keepsake, a lead on a relic, a hidden way into a site, or a rare beast to fight.' : k === 'hoax' ? 'A laugh for the Company, and the town likes the guild a little better for taking it well.' : k === 'stranger' ? 'A chill, and a little lore for those who went.' : `Looked into by ${Object.values(HOW_WORD).join(', ')}, as the legend asks.`};
T.fortune = {title: 'A fortune told', what: 'The fortune-teller\'s warning for the next contract, to the hero whose palm she read.', forWhat: 'It comes true more often than not: a trap told of is known before anyone walks into it.'};
return T; }

