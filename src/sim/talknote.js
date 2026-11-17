/* A moment of the dungeon announced to the talk hook (TK3, iq-m5-307; sim/talkhook.js): an elite's aura met, a floor's
   condition felt, a happening, a twist, a mythic master, a puzzle, a master's mechanic. It goes on the run's talk
   blackboard (run.bb, sim/talk.js note) as a fact of kind 'hook', for the dungeon's talk to pick up in the speaker's
   voice (sim/talk.js fromFacts). Talk only: nothing in the fight reads it, and nothing is drawn from any random stream */
export function hookNote(run, kind){ if (!run || !run.bb || !kind) return; run.bb = run.bb.filter(f => f.k !== 'hook');
  run.bb.push({k: 'hook', kind, t: run.t || 0, w: .85, who: null}); if (run.bb.length > 24) run.bb.shift(); }
