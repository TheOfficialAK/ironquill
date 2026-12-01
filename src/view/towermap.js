/* The Unending on the realm map (R10, FN-U2): the modelled spire (view/finalemodels.js) at the map's scale over the
   Ashgate, its cast shadow on the slope, a faint violet breath at its foot where the roots go down, and a label. Drawn
   once open (sim/unending.js towerOnMap). View only. */
import { spireModel } from './finalemodels.js';
import { towerOnMap } from '../sim/unending.js';
let ART = null, G = null;
const art = () => { if (ART) return ART; if (!G) G = spireModel(.24); for (let i = 0; i < 400; i++){ const r = G.next(); if (r.done){ ART = r.value; return ART; } } return null; };      /* (built a slice a frame until ready) */
export function drawTowerOnMap(c, S, g, t, vw, vh, o){ const T = towerOnMap(g); if (!T) return 0; const [x, y] = S(T.at[0], T.at[1]); if (x < -40 || y < -90 || x > vw + 40 || y > vh + 20) return 0;
  const A = art(); c.save(); c.globalAlpha = .35; c.fillStyle = '#1a1424'; for (let k = 0; k < 18; k++) c.fillRect(Math.round(x + 2 + k), Math.round(y - 1 + k*.4), 2, 2); c.restore();      // its shadow, away from the light
  const pulse = .5 + .5*Math.sin(t*1.6); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,90,230,${(.18 + .1*pulse).toFixed(3)})`; c.beginPath(); c.ellipse(x, y, 10, 4, 0, 0, 7); c.fill(); c.restore();
  if (A) c.drawImage(A, Math.round(x - A.width/2), Math.round(y - A.height + 3));
  if (o && o.label) o.label(x, y - (A ? A.height : 40) - 4, 'THE UNENDING'); return 1; }
