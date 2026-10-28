/* Relic art: each relic as a small hand-placed pixel icon in its own colours, with a pulsing glow and motes of light
   rising from it. Used on the hall's podiums (world.js) and on the relics sheet (hud.js). Cosmetic only. */
import { glow } from '../gfx/draw.js';
import { RELICS } from '../sim/relics.js';

/* 11 x 11 icons: o outline, a body, b highlight, c the glowing core */
const ICON = {
  lantern:    ['    ooo    ', '   o   o   ', '   ooooo   ', '  oabbbao  ', '  obcccbo  ', '  obcccbo  ', '  obcccbo  ', '  oabbbao  ', '  ooooooo  ', '   oaaao   ', '    ooo    '],
  crown:      ['           ', ' o   o   o ', 'obo obo obo', 'oaboaaaobao', 'oaaacacaaao', 'oaaaaaaaaao', 'obbbbbbbbbo', 'oaaaaaaaaao', ' ooooooooo ', '           ', '           '],
  seal:       ['   ooooo   ', '  oaaaaao  ', ' oabbbbbao ', 'oabcoooabao', 'oabocccoabo', 'oaboccaoabo', 'oabcoooabao', ' oabbbbbao ', '  oaaaaao  ', '   ooooo   ', '           '],
  phylactery: ['    ooo    ', '    obo    ', '   ooooo   ', '   oacao   ', '  oacccao  ', ' oaccccca o', ' obccccccbo', ' oaccccca o', '  oacccao  ', '   ooooo   ', '           '],
  ember:      ['     o     ', '    oco    ', '   ocbco   ', '   ocbco o ', '  ocbbbcoco', '  ocbcbbcco', ' ocbcccbcco', ' oaccccccao', '  oaaaaaao ', '   ooooooo ', '           '],
  horn:       ['        oo ', '       obo ', '      obao ', '     obao  ', '    obao   ', ' oooobao   ', 'ocbbbaao   ', 'occbaao    ', 'oaaaoo     ', ' ooo       ', '           '],
  bell:       ['    ooo    ', '    obo    ', '   ooooo   ', '  oabbbao  ', '  oabbbao  ', ' oabbbbbao ', ' oaabbbaao ', 'oaaaaaaaaao', 'ooooooooooo', '    oco    ', '     o     '],
  sundial:    ['     o     ', '    oco    ', '  ooocooo  ', ' oaabcbaao ', 'oaabbcbbaao', 'oabbbcbbbao', 'oaabbbbbaao', ' oaaaaaaao ', '  ooooooo  ', '           ', '           '],
  brand:      ['  ooooooo  ', ' occcccccco', ' ocbbbbbco ', '  ooobooo  ', '    oao    ', '    oao    ', '    oao    ', '    oao    ', '   ooaoo   ', '   oaaao   ', '    ooo    '],
  chalice:    ['ooooooooooo', 'oabbbbbbbao', 'oacccccccao', ' oabbbbbao ', '  oaaaaao  ', '   oaaao   ', '    oao    ', '    oao    ', '   oaaao   ', '  ooooooo  ', '           '],
  banner:     ['oo         ', 'oboooooooo ', 'oboaaaaaao ', 'oboaccccao ', 'oboaacaaao ', 'oboaccccao ', 'oboaaaaaao ', 'obooooaaao ', 'obo   oaao ', 'obo    oo  ', 'ooo        '],
  mirror:     ['   ooooo   ', '  oaaaaao  ', ' oabbbbbao ', ' oabcccbao ', ' oabcccbao ', ' oabcccbao ', ' oabbbbbao ', '  oaaaaao  ', '   ooaoo   ', '    oao    ', '   ooooo   ']
};
/* a lighter and a darker shade of the relic's colour */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v)*k : v*(1 + k))))); return `rgb(${c.join(',')})`; };
/* draw relic id centred on (x, y) at pixel scale s, glowing; t is the time in seconds */
export function drawRelic(g, id, x, y, t, s){
  const R = RELICS[id], I = ICON[id]; if (!R || !I) return; s = s || 1;
  const [body, rgb] = R[5], pulse = .45 + .2*Math.sin(t*2.4 + id.length), bob = Math.round(Math.sin(t*1.6 + id.length)*1.2)*s;
  glow(g, x, y + bob, 16*s, rgb, pulse); glow(g, x, y + bob, 7*s, rgb, pulse*.9);
  const P = {o: '#140f1a', a: shade(body, -.35), b: body, c: shade(body, .6)}, x0 = Math.round(x - 5.5*s), y0 = Math.round(y - 5.5*s + bob);
  for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++){ const ch = I[r][c]; if (ch === ' ') continue; g.fillStyle = P[ch]; g.fillRect(x0 + c*s, y0 + r*s, s, s); }
  // motes of light drifting up from it
  for (let k = 0; k < 4; k++){ const f = ((t*.5 + k*.27 + id.length*.13) % 1), mx = x + Math.round(Math.sin(k*2.1 + t)*6*s), my = y - Math.round(f*16*s) - 4*s;
    g.globalAlpha = (1 - f)*.85; g.fillStyle = `rgb(${rgb})`; g.fillRect(mx, my, s, s); }
  g.globalAlpha = 1;
}
