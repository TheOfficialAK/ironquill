/* How a fight ends outside a dungeon floor (iq-m5-330c; the user, 23 Nov: "we need some rework for any end scene, like
   when we failed to take on one of the bosses on map, when we all got wiped the boss just stood at a corner while
   everyone revived then stood around"). Played inside a scene (sim/run.js afterStep) once its fight is settled, over the
   outcome the fight already decided: nothing here changes who won, who was hurt or what was found.
   - The foe that won finishes its moment over the fallen (ENDING.linger) and leaves by a way it can really walk off the
     field (sim/run.js exitFor: the edge it can reach farthest from the party), never left standing in a corner; one that
     cannot get clear for a while (ENDING.stuck) gives it up and goes into the cover at the field's edge.
   - The Company waits till it is gone (ENDING.wait at most), then the fallen come to one by one: with nobody standing,
     the first comes round on their own (ENDING.come), then each is helped up by the nearest friend on their feet, who
     walks to them and lifts them (ENDING.lift); anyone still down after ENDING.most gets up on their own.
   - Then the scene's own closing beats, and the Company leaves together, the ones helped up limping and the rest at
     their pace (sim/run.js sceneWalk, carryK).
   The words are said through the run's banter stream (run.br), so the sim's dice are never touched. The lines are
   private (counts only in docs and reports). Held by tools/police/end330c.mjs. */
export const ENDING = {linger: 1.8, wait: 9, come: 1.6, gap: .9, lift: 1.4, most: 30, stuck: 3, giveUp: 14, endIdle: 4, endDown: 45};

/* what is said, by moment: the foe over the fallen (the chronicle), coming round, being helped up, the helper's word */
export const END_SAY = {
  over: ['{f} stands over the fallen a moment, then turns away.', '{f} looks over the field it has won, and goes.', '{f} lets out a long cry over them and turns its back.', '{f} noses at the still bodies, loses interest and moves off.'],
  overGiant: ['{f} stands over them a long moment, then lumbers back into the dark.', '{f} turns from the fallen and goes back the way it came.'],
  fellBack: ['{f} watches them go and does not follow.', '{f} stands its ground and lets them go.'],
  gone: ['{f} is gone from the field.', '{f} is lost to sight beyond the field.', 'Quiet. {f} has gone.'],
  come: ['{h} comes to first, slowly.', '{h} stirs, then gets to a knee.', '{h} wakes to a quiet field.'],
  help: ['{a} helps {h} to their feet.', '{a} gets an arm under {h} and lifts.', '{a} hauls {h} up.'],
  self: ['{h} gets up on their own, slowly.', '{h} drags themself up.'],
  helperSay: ['Up. Slowly now.', 'Easy. I have you.', 'Can you stand? Lean on me.', 'Breathe. You are all right.', 'Come on, up with you.', 'Here, take my arm.'],
  upSay: ['Where did it go?', 'Is everyone breathing?', 'My head...', 'Did we... no. We did not.', 'Still here. Just.', 'I can walk. Mostly.'],
  winSay: ['Up you get. It is over.', 'We won. Stay with me.', 'Easy. It is done.', 'You are not finished yet. Up.']
};
export const sayCounts = () => Object.fromEntries(Object.entries(END_SAY).map(([k, v]) => [k, v.length]));
export const fillEnd = (s, o) => s.replace(/\{f\}/g, o.f || 'It').replace(/\{h\}/g, o.h || '').replace(/\{a\}/g, o.a || '');
