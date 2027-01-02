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
  road:     {calls: 1200, cv: 30,  what: 'the road with the Company'},
  bivouac:  {calls: 1200, cv: 30,  what: 'the Company\'s camp'},
  hall:     {calls: 500,  cv: 30,  what: 'the Guild Quarter'},
  estate:   {calls: 900,  cv: 40,  work: 42, what: 'the estate seen whole'},
  town:     {calls: 1300, cv: 60,  what: 'a town'},
  lake:     {calls: 1300, cv: 30,  what: 'the Great Bridge'},
  realm:    {calls: 600,  cv: 40,  what: 'the map of the realm'},
  scene:    {calls: 1500, cv: 60,  what: 'a scene on the road'},
  sheet:    {calls: 400,  cv: 30,  what: 'a full-screen page'}};
export const DEFAULT = {calls: 2500, cv: 120, what: 'a scene'};
/* AT HIS SIZE (iq-m5-419; the owner, 21 Dec, after the Quarter at 8 to 10 frames a second on his iPhone 16 Pro with 55 heroes,
   "Yes to all three": the deploy check measures the hall, raids and the map with a guild his size, and a draw budget at it stops a
   deploy). The release check (tools/sceneframe.cjs BIG=1, in the full tier) grows the veteran to 55 heroes, rank A, every room,
   lodging and wing at its top tier, and holds these on the graphics chip, on top of the scene's budget above:
     draws: what the game's own guard counts a frame (view/frameguard.js: every piece, light and glow asked for, batched or
            not), the median over a few seconds; the same on any machine, so it catches a scene grown heavier;
     work:  the processor's own work a frame (ms, GitHub's machine at full speed), the median; it catches each piece grown dearer;
     own:   (raids, 22 Dec, his "Yes to both") the same without the time spent inside the chip's calls, over three whole seconds:
            on GitHub's software chip that time is the machine's waiting, and it threw the same raid between 63 and 122 ms.
            Then set right for the machine's speed (his "Yes, adjust for speed", the same day): a fixed sum is timed beside it and
            the reading scaled to a machine that does it in YARD ms. Raw, 64 good raids on sixteen machines read 35 to 86 ms; so
            scaled 29 to 53, and with about as much work again added a frame 76 to 98: 60 stands between them.
            What is sent to the chip is watched by draws, not by this. */
export const BIG = {
  hall:   {draws: 2100, work: 70,  what: 'the Guild Quarter at his size'},
  estate: {draws: 2200, work: 75,  what: 'the estate at his size'},
  raid:   {draws: 2900, own: 60,   what: 'a raid of 16 on the Quarter at his size'},
  realm:  {draws: 300,  work: 15,  what: 'the map of the realm at his size'}};
export const YARD = 28;
/* Set 22 Dec from iq-m5-419 measured twice on GitHub: draws hall 1,695 to 1,704, estate 1,799 to 1,867, raid 2,260 to 2,398,
   realm 184 to 198 (about a fifth over the most seen); work hall 32 to 35 ms, estate 38 to 48, raid 57 to 109, realm 5 to 6
   (GitHub's machine swings by half from run to run, so work is held loosely and draws tightly). */
/* iq-m5-420 measured twice on GitHub, the same way: draws hall 1,716 to 1,832, estate 1,806 to 1,895, raid 2,138 to 2,410,
   realm 170 to 201; work hall 43 to 52 ms, estate 57 to 64, raid 88 to 144, realm 5 to 6. The map tried at 240 draws, put back to
   300 (it reads 170 to 245 on GitHub's machines), the rest kept. Raids are no slower than 419's (five runs of each in turn, without the chip's waits: 47.5 ms and 47.3). */
/* the scene under a full-screen page: drawn once and left (main.js SCENE_HELD), so at most the frame's own composite */
export const SHEET_SCENE = 40;
export const budgetOf = k => BUDGET[k] || DEFAULT;
