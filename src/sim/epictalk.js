/* Talk for the epics of E6 to E8 (iq-m5-219, the standing rule "Talk for every new feature", 11 Nov): what heroes say at
   the hall, in town and at camp about the journeys and what they leave behind: a journey heard of and waiting (out of
   season, or a chapter of the story waiting for the player's yes), a trailhead town with its journey still to walk, each
   journey done (for a few days after), Larkspire reached, a maker's piece or a leaf-rune worn, a skyiron piece made, the
   Underway walked, the Wealdkin runner come in, someone met on the way waiting for a bed. The scenes' own words are in
   sim/epic.js (TREK_EV and each stage's lines); a maker's enchantment going off is said by sim/powertalk.js's
   power_fired, as any power. Picked by sim/chitchat.js heroChat and said in the speaker's voice. Words only: nothing
   here touches the game. The lines are kept private (counts only in the records). */
export const EPIC_SAY = {
  waits_season: ["Osric says the high country won't have us till the season turns.", "Not the weather for it yet. The mountain keeps its own calendar.",
    "We'll go when the snow says we can, not before.", "Too early in the year for that climb. Or too late. I forget which."],
  waits_story: ["The story won't move on till we walk that road ourselves.", "It's waiting for us. You can feel it.",
    "Osric's got the next chapter on his desk. It's a long one.", "Whenever we're ready, they say. I'm not sure I am."],
  trailhead: ["Everyone here talks about the road up from this place.", "They've been watching us since we arrived. Hoping, I think.",
    "Somebody here is waiting for someone brave enough. Or daft enough.", "The folk here say the way starts just past the last house."],
  done_karrow: ["I still dream of the lamps. All those lamps.", "Walked under a mountain. Who says that?", "The stone-eater. I hear it when the cellar door creaks."],
  done_bell: ["Three valleys heard that bell. Three!", "My ears are still ringing, and I'm glad.", "Maud said we climbed well for lowlanders. I'll take it."],
  done_greenway: ["Larkspire at dusk. I'll never see the like again.", "The Wealdkin bowed to us. To us.", "Green shoots, where the grey was. I watched them come."],
  done_caravan: ["My toes have only just come back.", "We found them. Every one of them, breathing.", "The northern lights. I'd go back just for those."],
  done_ninth: ["Rock as warm as skin. I don't want to think about it.", "Hask said nobody'd been that deep in fifty years.", "The Hollow is growing. We saw it with our own eyes."],
  done_causeway: ["The white causeway. Mist all the way, and the truth at the end of it.", "Sorrel's face when she told us. I won't forget it.", "Oswin's pact. Now it's ours to carry."],
  done_ashgate: ["Three guilds marched with us. Three.", "The frozen garrison. Still at their posts. I keep seeing them.", "The allies held the door. Now it's our turn."],
  larkspire: ["Larkspire's on the map now. Our doing.", "I want to go back to Larkspire. Just to look.", "The Wealdkin call us by name now. Strange, and nice."],
  maker: ["That {item} from Larkspire. Never seen work like it.", "The makers knew what they were doing with that {item}.", "There's only one {item} in the whole realm, and we've got it."],
  rune: ["The leaf-rune on that piece glows at dusk. Did you notice?", "The Glass-singer cut a rune for one of ours. Sang while she did it."],
  skyiron: ["That skyiron piece is lighter than it looks.", "Blue-grey, like a winter sky. Skyiron.", "Old kings dug that iron out of the dark. Now one of us wears it."],
  underway: ["We could go under the mountains now. The lamps are lit.", "The Underway's quicker than the pass. And drier.", "Our lamps, still burning down there. I like knowing that."],
  runner: ["A Wealdkin runner came in at dawn and left before breakfast.", "The runner from Larkspire was here. Didn't stop for a drink."],
  joining: ["{name} said they'd join us if we had a bed. We should find one.", "I hope {name} comes. We could use someone like that."]};
export const epicTalkCount = () => Object.values(EPIC_SAY).reduce((a, L) => a + L.length, 0);
const DAY = 1800;
/* which situations hold now, for one hero and place: [lines, weight, vars] for chitchat's pool */
export function epicTalk(g, name, where, o){
  const E = (g.realm || {}).epics; if (!E) return []; const out = [], day = Math.floor((g.clock || 0)/DAY), add = (k, w, v) => { if (EPIC_SAY[k]) out.push([EPIC_SAY[k], w, v || {}]); };
  for (const [id, d] of Object.entries(E.done || {})) if (day - d <= 4 && EPIC_SAY['done_' + id]) add('done_' + id, 2.5);
  for (const id of Object.keys(E.said || {})) if (!E.done[id] && !E.on && E.said[id] && !E.said[id].no){ if (id === 'bell' || id === 'caravan') add('waits_season', .5); if (['ninth', 'causeway', 'ashgate'].includes(id)) add('waits_story', .7); }
  if (where === 'town' && o && o.place && Object.keys(E.said || {}).some(id => !E.done[id] && ({bell: 'cragfoot', greenway: 'fernhythe', caravan: 'hrimgard', karrow: 'hrimgard', ninth: 'cinderhold', causeway: 'reedmarsh', ashgate: 'hrimgard'})[id] === o.place)) add('trailhead', 1.4);
  if ((E.reached || {}).larkspire && day - E.reached.larkspire <= 10) add('larkspire', 1);
  const h = g.heroes[name]; if (h){ const G = Object.values(h.gear || {}).filter(Boolean), mk = G.find(it => it.maker), sky = G.find(it => it.sky), ru = G.find(it => it.rune);
    if (mk) add('maker', .9, {item: mk.name}); if (sky) add('skyiron', .9); if (ru) add('rune', .6); }
  if ((E.walked || {}).karrow && where !== 'camp') add('underway', .4);
  const C = ((g.realm || {}).couriers || {}).list || []; if (C.some(c => c.kind === 'runner' && c.state === 'done')) add('runner', 1.2);
  const J = (((g.realm || {}).qd || {}).join || []).find(j => /^epic:/.test(j.q || '')); if (J && where === 'hall') add('joining', 1, {name: J.name});
  return out; }
