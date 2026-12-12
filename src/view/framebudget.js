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
   the measurement that justifies it in the same commit.
     work: where given, the frame's own work (ms, the check's machine at full speed) allowed in place of the check's 24.
   Measured 12 Dec (iq-m5-405, after the still frame's fixes): dungeon 1487 to 1618, tower 911, the tourney 221, the war 403,
   camps 769 to 818, the Company's camp 1031, the Quarter 242 by day, 271 at night, the estate 367 to 422 (work 27 to 37 ms), a raid
   2085 by day and 2917 at night (work 35 ms), towns 446 to 854 (rain, night and snow), the realm 181 to 308, a road scene
   1051. */
export const BUDGET = {
  dungeon:  {calls: 1800, cv: 130, what: 'a dungeon fight'},
  tower:    {calls: 1600, cv: 100, what: 'a warden\'s floor of the Unending'},
  arena:    {calls: 500,  cv: 140, what: 'the Guild Tourney\'s bout'},
  raid:     {calls: 3600, cv: 160, work: 40, what: 'a raid on the Guild Quarter'},
  war:      {calls: 700,  cv: 30,  what: 'the Ashfall War'},
  camp:     {calls: 1200, cv: 30,  what: 'a night\'s camp'},
  bivouac:  {calls: 1200, cv: 30,  what: 'the Company\'s camp'},
  hall:     {calls: 500,  cv: 30,  what: 'the Guild Quarter'},
  estate:   {calls: 900,  cv: 40,  work: 42, what: 'the estate seen whole'},
  town:     {calls: 1300, cv: 60,  what: 'a town'},
  realm:    {calls: 600,  cv: 40,  what: 'the map of the realm'},
  scene:    {calls: 1500, cv: 60,  what: 'a scene on the road'},
  sheet:    {calls: 400,  cv: 30,  what: 'a full-screen page'}};
export const DEFAULT = {calls: 2500, cv: 120, what: 'a scene'};
/* the scene under a full-screen page: drawn once and left (main.js SCENE_HELD), so at most the frame's own composite */
export const SHEET_SCENE = 40;
export const budgetOf = k => BUDGET[k] || DEFAULT;
