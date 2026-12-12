/* FRAME BUDGETS (iq-m5-405; the user, 12 Dec, after FPS 15 and 9,401 drawing calls a frame in a dungeon fight on his
   iPhone 16 Pro: "make it so the game constantly checks that this doesn't happen ever again"). Every scene's stated budget
   at the phone's size (402 x 874 at 3x):
     calls: the drawing calls of a frame (the median over a few seconds), the scene and the interface together;
     cv:    the canvases made each second (a phone has only so much canvas memory; each one made is work and garbage).
   Two things read it:
     - the release check (tools/sceneframe.cjs, in the full tier before every deploy): a scene over its budget fails the
       run, so a deploy cannot go out with it;
     - the game's own guard (view/frameguard.js) while it is played: a scene over its budget for a few seconds is noted
       in the hidden perf log with what made it so, and the frame quietly sheds work until it is back under.
   Measured on work-frame-2 (12 Dec, the check's veteran guild) and given about half again as much room, so a scene
   that only wanders does not fail, and one that doubles does. A scene not listed has DEFAULT. Change a budget only with
   the measurement that justifies it in the same commit. */
export const BUDGET = {
  dungeon:  {calls: 1800, cv: 130, what: 'a dungeon fight'},
  tower:    {calls: 1600, cv: 100, what: 'a warden\'s floor of the Unending'},
  arena:    {calls: 500,  cv: 140, what: 'the Guild Tourney\'s bout'},
  raid:     {calls: 2900, cv: 160, what: 'a raid on the Guild Quarter'},
  war:      {calls: 700,  cv: 30,  what: 'the Ashfall War'},
  camp:     {calls: 1200, cv: 30,  what: 'a night\'s camp'},
  bivouac:  {calls: 1200, cv: 30,  what: 'the Company\'s camp'},
  hall:     {calls: 500,  cv: 30,  what: 'the Guild Quarter'},
  estate:   {calls: 900,  cv: 40,  what: 'the estate seen whole'},
  town:     {calls: 2500, cv: 60,  what: 'a town'},
  realm:    {calls: 1500, cv: 40,  what: 'the map of the realm'},
  scene:    {calls: 1500, cv: 60,  what: 'a scene on the road'},
  sheet:    {calls: 400,  cv: 30,  what: 'a full-screen page'}};
export const DEFAULT = {calls: 2500, cv: 120, what: 'a scene'};
/* the scene under a full-screen page: drawn once and left (main.js SCENE_HELD), so at most the frame's own composite */
export const SHEET_SCENE = 40;
export const budgetOf = k => BUDGET[k] || DEFAULT;
