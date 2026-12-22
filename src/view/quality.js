/* Battery saver (iq-m5-287; the user, 13 Nov: battles made the phone hot and ate the battery). The picture's own work a
   frame trimmed where the eye barely sees it, on by default; FULL QUALITY on SETTINGS (g.settings.full, view/saver.js)
   for when the phone is plugged in. Measured first (tools/calm287.cjs, a Pro's screen, the CPU slowed four times like a
   phone): most of a frame is filling the world and laying it and the interface on the screen, which no switch can trim
   without changing the picture; the light's pass is an eighth to a sixth of it, and of that the moving lights (the
   party's torch, a fireball, a staff while it casts: their rays cast again whenever they move) and the people lit as a
   whole the most. The saver trims the moving lights' work where the eye barely sees it:
   - casts a moving light's rays again only when it has moved a sixth of a cell, not a twelfth (between casts its pool
     and the shadows it throws move with it as one, so nothing jumps or flickers), from four points over the party's
     flame rather than five and with three rays in four (view/lightcast.js holds what it cast);
   - has each person and thing throw its soft shadow from the strongest light that sees it, not the two strongest;
   - and draws a cast's sparks and motes up to about two thirds as many.
   The sim, the fight and the clocks are never touched, and nothing is drawn differently from one frame to the next for
   it (the anti-flicker probe, tools/flicker215.cjs). View only. */
export const QUALITY = globalThis.__IQ_QUALITY = {saver: true};
/* drawn at 2x on a 3x screen while the saver is on (main.js layout; the user's yes, 13 Nov); ?res=full keeps the screen's own for tools */
export const lowRes = () => QUALITY.saver && !(typeof location !== 'undefined' && /[?&]res=full/.test(location.search));
/* each knob as the saver has it, then FULL QUALITY's (the look before iq-m5-287) */
export const SAVER_Q = {lightStep: 0, quant: 6, partyPts: 4, rayK: .75, dyn: 8, shadows: 1, parts: 26};      // (left as they were: dyn, as with fewer shaped a frame the rest are plain pools that spill through walls; lightStep, a buffer a step coarser, as it cost a town at dusk more than it saved, tools/calm287.cjs)
export const FULL_Q = {lightStep: 0, quant: 12, partyPts: 5, rayK: 1, dyn: 8, shadows: 2, parts: 40};
/* the frame guard's steps (view/frameguard.js, iq-m5-405) shed the casts' sparks and the moving lights' shaping once; never
   again (iq-m5-420; the owner: "never cut or dim effects for speed", "Keep every spark"): the knobs are the player's choice alone.
   Only Classic's sparks still give way a step at a time (sparks below) */
import { SHED } from './frameguard.js';
export const Q = () => QUALITY.saver ? SAVER_Q : FULL_Q;
/* denser casts on the graphics chip (wishlist 1, the fancy skills; Alastair 14 Dec: "skills to be very fancy"): with the chip
   drawing, each spark is one more corner in the same batch, so a cast's sparks and motes run DENSE.gpu times as many as Classic
   draws, on either setting (the saver keeping its share); Classic as before */
export const DENSE = {gpu: 2.5};
export const denseK = () => (globalThis.__IQ_GL && globalThis.__IQ_GL.on) ? DENSE.gpu : 1;
/* a cast's sparks and motes a layer before denseK: on the chip never thinned when a frame runs late (Alastair, 21 Dec: "Keep
   every spark"), the battery saver keeping its own smaller share; in Classic as the frame guard sheds them */
const SPARK_K = [1, .6, .4, .25];
export const sparks = () => { const n = Q().parts, lv = SHED.lv; return !lv || (globalThis.__IQ_GL && globalThis.__IQ_GL.on) ? n : Math.max(6, Math.round(n*SPARK_K[lv])); };
/* the player's choice (main.js each frame through view/saver.js applySettings): full is FULL QUALITY */
export function setQuality(full){ QUALITY.saver = !full; }
