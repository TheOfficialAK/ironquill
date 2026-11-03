/* A person's portrait (iq-m5-111, the quest rework): the head and shoulders of their town look (view/folklook.js),
   enlarged, framed, for the quest card and the keeper's card. View only. */
import { atlas } from '../gfx/draw.js';
import { META } from '../gfx/atlas-meta.js';
import { folkLook } from './folklook.js';
/* the head and shoulders of a person's look, enlarged (s times), in a framed box at (x, y); returns its width */
export function portrait(g, p, x, y, s, look){ const n = look || (p ? folkLook(p) : 'tf_man_a'), m = META[n]; s = s || 2; const W = 16*s, H = 17*s;
  g.fillStyle = '#0c0a12'; g.fillRect(x - 1, y - 1, W + 2, H + 2); g.fillStyle = '#2c2839'; g.fillRect(x, y, W, H);
  g.fillStyle = '#3a3448'; g.fillRect(x, y + H - 6*s, W, 6*s);
  if (m){ const [sx, sy, w] = m, cw = Math.min(16, w), ox = Math.floor((16 - cw)/2); g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(atlas, sx, sy + 1, cw, 17, x + ox*s, y + 1, cw*s, 17*s); g.restore(); }
  g.strokeStyle = '#6a5a3a'; g.lineWidth = 1; g.strokeRect(x - .5, y - .5, W + 1, H + 1); return W; }
