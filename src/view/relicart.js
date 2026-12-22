/* Relic art: each relic as a small hand-placed pixel icon in its own colours, with a pulsing glow and motes of light
   rising from it. Used on the hall's podiums (world.js) and on the relics sheet (hud.js). Cosmetic only. */
import { glow, blit } from '../gfx/draw.js';
import { META } from '../gfx/atlas-meta.js';
import { RELICS } from '../sim/relics.js';

/* 11 x 11 icons: o outline, a body, b highlight, c the glowing core */
export const RELIC_ICONS = {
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
  mirror:     ['   ooooo   ', '  oaaaaao  ', ' oabbbbbao ', ' oabcccbao ', ' oabcccbao ', ' oabcccbao ', ' oabbbbbao ', '  oaaaaao  ', '   ooaoo   ', '    oao    ', '   ooooo   '],
  // round 6 (31 Oct): the realm's other relics
  veil:       ['    ooo    ', '   obbbo   ', '  obcccbo  ', '  obcccbo  ', ' oabcccbao ', ' oabbcbbao ', 'oaabbbbbaao', 'oabaabaabao', 'oaoabaoabao', 'o  oaooao o', '    o  o   '],
  thimble:    ['           ', '    ooo    ', '   obbbo   ', '  obcbcbo  ', '  obbcbbo  ', '  obcbcbo  ', '  obbcbbo  ', ' oabcbcbao ', ' oaaaaaaao ', '  ooooooo  ', '           '],
  reedcup:    ['  o     o  ', '  ob   bo  ', 'ooobooobooo', 'oacccccccao', 'oabcccccbao', ' oabbbbbao ', '  oaaaaao  ', '   oaaao   ', '    oao    ', '  ooaaaoo  ', '  ooooooo  '],
  scales:     ['     o     ', '    oco    ', 'ooooobooooo', ' o   a   o ', ' o   a   o ', 'oco  a  oco', 'obco a ocbo', 'oaao a oaao', '     a     ', '   ooaoo   ', '  oaaaaao  '],
  purse:      ['           ', '    o o    ', '   oaoao   ', '    ooo    ', '  oabbbao  ', ' oabcccbao ', 'oabcccccbao', 'oabcccccbao', 'oaabcccbaao', ' oaaaaaaao ', '  ooooooo  '],
  ingot:      ['           ', '           ', '   ooooo   ', '  obcccbo  ', ' obcccccbo ', 'oaaaaaaaaao', 'oabbbbbbbao', 'oaaaaaaaaao', ' ooooooooo ', '           ', '           '],
  bellrope:   ['    ooo    ', '    obo    ', '    oao    ', '    obo    ', '    oao    ', '    obo    ', '   ooaoo   ', '  oabcbao  ', '  obcccbo  ', '  oacacao  ', '   o o o   '],
  saltbowl:   ['           ', '    o o    ', '   o o o   ', ' ooooooooo ', 'ocbbcccbbco', 'oabbbbbbbao', ' oabbbbbao ', '  oaaaaao  ', '   ooaoo   ', '  oaaaaao  ', '  ooooooo  '],
  palelamp:   ['    ooo    ', '   obbbo   ', '  ooooooo  ', '  obcccbo  ', '  occccco  ', '  obcccbo  ', '  ooooooo  ', '    oao    ', '    oao    ', '   ooaoo   ', '  ooooooo  '],
  censer:     ['    o      ', '    o   c  ', '    o  c   ', '    o   c  ', '   ooooo   ', '  oabcbao  ', ' oabcccbao ', ' oaaaaaaao ', '  oaaaaao  ', '   ooooo   ', '           '],
  ashkey:     ['   ooooo   ', '  obbbbbo  ', '  obcocbo  ', '  obo obo  ', '  obcocbo  ', '  oobbboo  ', '    oao    ', '    oaooo  ', '    oaaao  ', '    oaoo   ', '    ooo    '],
  oathbook:   ['           ', ' oooo oooo ', 'obbbbobbbbo', 'obcccocccbo', 'obbbbobbbbo', 'obcccocccbo', 'obbbbobbbbo', 'oaaaaoaaaao', ' oooo oooo ', '   c   c   ', '  c c c c  '],
  fang:       ['  ooo      ', ' obbbo     ', ' obcbbo    ', '  obcbo    ', '  obcbbo   ', '   obcbo   ', '   obcbbo  ', '    obcbo  ', '    oabbo  ', '     oaao  ', '      oo   '],
  hide:       [' o       o ', 'oao ooo oao', ' oaobbboao ', '  obcccbo  ', ' obcccccbo ', ' obcccccbo ', ' obcccccbo ', '  obcccbo  ', ' oao b oao ', 'oao  o  oao', ' o       o '],
  antler:     ['      o  o ', '  o  obo ob', ' obo  obob ', '  obo obo  ', '   obobo   ', '    obbo   ', '    obco   ', '    obco   ', '   oabco   ', '   oaao    ', '    oo     '],
  hearth:     ['    o      ', '   oco     ', '   occo    ', '  occbco   ', '  ocbbco   ', ' ooooooooo ', 'oabbbbbbbao', 'oabaabaabao', 'oaaaaaaaaao', ' ooooooooo ', '           '],
  shield:     ['ooooooooooo', 'oabbbbbbbao', 'oabbcccbbao', 'oabcccccbao', 'oabbcccbbao', 'oabbbcbbbao', ' oabbbbbao ', ' oaabbbaao ', '  oaabaao  ', '   oaaao   ', '    ooo    '],
  horncall:   ['           ', ' ooo       ', 'obbbo      ', 'occcbo     ', 'obcccbo    ', ' obbbbbo   ', '  oaabbbo  ', '   oaaabbo ', '    ooaabo ', '      ooco ', '        o  '],
  hourglass:  ['ooooooooooo', ' obcccccbo ', '  obcccbo  ', '   obcbo   ', '    oco    ', '    oco    ', '   ob bo   ', '  ob c bo  ', ' obcccccbo ', ' oaaaaaaao ', 'ooooooooooo'],
  staff:      ['    ooo    ', '   obcbo   ', '   occco   ', '   obcbo   ', '    obo    ', '    oao    ', '    oao    ', '    oao    ', '    oao    ', '    oao    ', '    ooo    '],
  icon:       ['  ooooooo  ', ' oaaaaaaao ', 'oabbbbbbbao', 'oabbcccbbao', 'oabcccccbao', 'oabbcccbbao', 'oabbbcbbbao', 'oabbbbbbbao', 'oabbbbbbbao', 'oaaaaaaaaao', ' ooooooooo '],
  chain:      ['ooo        ', 'obbo       ', 'ob ooo     ', 'oobbbo     ', '  ob ooo   ', '  oobbbo   ', '    ob ooo ', '    oobbbo ', '      ob ob', '      oocco', '        oo '],
  anvil:      ['           ', 'oooooooooo ', 'obbbbbbbbbo', ' ooacccaoo ', '   oaaao   ', '   oaaao   ', '  oaaaaao  ', ' oaaaaaaao ', ' ooooooooo ', '           ', '           '],
  tongs:      ['o         o', 'oo       oo', ' oo     oo ', '  obo obo  ', '   obobo   ', '    oco    ', '   obobo   ', '  obo obo  ', ' obo   obo ', 'obo     obo', 'oo       oo'],
  pennant:    ['oo         ', 'obooooo    ', 'oboccbboo  ', 'obocccbbbo ', 'oboccbbbaao', 'obocbbaaoo ', 'oboaaoo    ', 'obooo      ', 'obo        ', 'obo        ', 'ooo        '],
  drum:       ['  o     o  ', '   o   o   ', '    o o    ', ' ooooooooo ', 'obbbbbbbbbo', 'ocacacacaco', 'oacacacacao', 'ocacacacaco', 'obbbbbbbbbo', ' ooooooooo ', '           '],
  lens:       ['  ooooo    ', ' obbbbbo   ', 'obcccccbo  ', 'obcccccbo  ', 'obcccccbo  ', 'obcccccbo  ', ' obbbbboo  ', '  ooooooao ', '       oaao', '        oao', '         o '],
  dowsing:    ['o       o  ', 'oo     oo  ', ' oo   oo   ', '  ob ob    ', '   obo     ', '   oao     ', '   oao     ', '   oao     ', '   oco     ', '   oco     ', '    o      '],
  // the great beasts' own (CG1): the Rimehorn's heart-ice, the Fell Gryphon's nest-stone with a pinion in it, the Wealdfather's acorn under its leaf
  rimeheart:  ['    o   o  ', '   obo obo ', '  obbbobbo ', ' obbcccbbo ', ' obcccccbo ', 'oabcccccbao', 'oabbcccbbao', ' oabbcbbao ', '  oaabaao  ', '   oaaao   ', '    ooo    '],
  eyrie:      ['      o    ', '     obo   ', '    obbo   ', '  oooobooo ', ' oaabbbbaao', 'oaabbccbbao', 'oabbcccbbao', 'oabbbccbaao', ' oaabbbaao ', '  oaaaaao  ', '   ooooo   '],
  wealdacorn: ['    oo  oo ', '     obobbo', '   ooobbbo ', '  oaaaaaao ', ' oabababao ', ' oaaaaaaao ', '  obcccbo  ', '  occccco  ', '  obcccbo  ', '   obcbo   ', '    ooo    '],
  // the Hollow Rifts' own (CG2): a shard of black glass, a hand-bell from a chapel that never stood, a lamp of violet glass
  starless:   ['     oo    ', '    obco   ', '    obcao  ', '   obcbao  ', '   obcbaao ', '  obccbaao ', '  obcbbaao ', '  obbbaao  ', '   obaaao  ', '    oaao   ', '     oo    '],
  riftbell:   ['     o     ', '    oao    ', '    oao    ', '   ooooo   ', '  oabbbao  ', '  obcccbo  ', ' oabcccbao ', ' obcccccbo ', 'oaaaaaaaaao', 'ooooooooooo', '    oco    '],
  otherlamp:  ['    ooo    ', '    o o    ', '   ooooo   ', '  obcccbo  ', ' obcccccbo ', ' occcbccco ', ' obcccccbo ', '  obcccbo  ', '   oaaao   ', '  oaaaaao  ', '  ooooooo  '],
  // the north's own (CG4): four a region, each its own object from the region's lore
  fellbell:     ['    ooo    ', '    obo    ', '   ooooo   ', '  obbbbao  ', '  obcbbao  ', ' obccbbbao ', ' obcbbbbao ', ' obbbbbbao ', 'ooooooooooo', '    oco    ', '     o     '],
  choughfeather: ['        oo ', '       obo ', '      obao ', '     obaao ', '    obaao  ', '   obaao   ', '  obaao    ', ' obaao     ', ' oaao      ', 'occo       ', 'oo         '],
  cairnstone:   ['    ooo    ', '   obbao   ', '  ooooooo  ', '  obbbaao  ', ' ooooooooo ', ' obbbcbbao ', 'ooooooooooo', 'obbbbbbbbao', 'obcbbbbbbao', 'oaaaaaaaaao', 'ooooooooooo'],
  passlantern:  ['    ooo    ', '   o   o   ', '  ooooooo  ', '  oaaaaao  ', '  obcccao  ', '  obcccao  ', '  obcccao  ', '  obbcbao  ', '  ooooooo  ', '   oaaao   ', '    ooo    '],
  rimecrown:    ['o o     o o', 'obo     obo', ' obo o obo ', '  obobobo  ', 'o  obbbo  o', 'obo obo obo', ' oboobooboo', '  obbbbbo  ', '  obcccbo  ', '   ooooo   ', '           '],
  hearthfelt:   ['           ', '  ooooooo  ', ' obbbbbbbo ', 'obccbcbccbo', 'obbbbbbbbbo', 'oaaaaaaaaao', 'obccbcbccbo', 'obbbbbbbbbo', ' oaaaaaaao ', '  ooooooo  ', '           '],
  sledbells:    ['ooooooooooo', 'obbbbbbbbbo', ' o  o  o  o', 'oco oco oco', 'obco obco o', 'oaaooaaooao', ' oo  oo  oo', '           ', '           ', '           ', '           '],
  frostcoin:    ['   ooooo   ', '  obbbbbo  ', ' obbcccbbo ', 'obbcbbbcbao', 'obcbcbcbcao', 'obcbbcbbcao', 'obbcbbbcbao', ' obbcccbao ', '  oaaaaao  ', '   ooooo   ', '           '],
  amberbee:     ['    ooo    ', '   obbbo   ', '  obcccbo  ', ' obccoccbo ', ' obcoaocbo ', ' obccoccao ', ' obcocobao ', '  obcccao  ', '   obbao   ', '    ooo    ', '           '],
  barkmask:     ['  ooooooo  ', ' obbbabbbo ', 'obabbabbabo', 'obooobooobo', 'obocobocobo', 'obooobooobo', 'obbbbabbbbo', ' obboooobo ', ' obbbbbbbo ', '  oaaaaao  ', '   ooooo   '],
  beetleshell:  ['   o   o   ', '    o o    ', '   ooooo   ', '  obbobbo  ', ' obcbobcbo ', ' obbbobbbo ', ' obcbobcao ', ' obbbobbao ', '  obbobao  ', '   ooooo   ', '           '],
  leafbook:     ['ooooooooooo', 'obbbbobbbbo', 'obcbbobccbo', 'obccbobcbbo', 'obcbbobbcbo', 'obbcbobcbbo', 'obbbbobbbbo', 'oaaaaoaaaao', 'ooooooooooo', '           ', '           '],
  stareye:      ['   ooooo   ', '  obbbbbo  ', ' obbcccbbo ', 'obbccccbbbo', 'obcccocccbo', 'obccoooccao', 'obcccocccao', ' obbcccbao ', '  oaaaaao  ', '   ooooo   ', '           '],
  skyironnail:  ['  ooooooo  ', '  obbbbao  ', '  ooooooo  ', '    obo    ', '    obo    ', '    obo    ', '    oco    ', '    obo    ', '    oao    ', '     o     ', '           '],
  shardcrown:   [' o   o   o ', ' oo obo oo ', ' obooboobo ', 'obcbobobcbo', 'obbcbobcbbo', 'oabbbbbbbao', 'obbcbcbcbbo', 'oaaaaaaaaao', ' ooooooooo ', '           ', '           '],
  startablet:   ['  ooooooo  ', ' obbbbbbbo ', 'obbbbcbbbao', 'obbbcccbbao', 'obbbbcbbbao', 'oboobobooao', 'obbbbbbbbao', 'oboobooboao', 'obbbbbbbbao', 'oaaaaaaaaao', 'ooooooooooo'],
  aurorathread: ['   ooooo   ', '  occccco  ', '  oooooooo ', '    obo    ', '  ocoboco  ', ' occobocco ', '  ocoboco  ', '    obo    ', '  ooooooo  ', '  oaaaaao  ', '   ooooo   '],
  ivoryknife:   ['         oo', '        obo', '       obo ', '      obo  ', '     obo   ', '    obo    ', '  ooooo    ', ' obcbo     ', 'obcbo      ', 'oabo       ', 'ooo        '],
  runeskull:    ['  ooooooo  ', ' obbbbbbbo ', 'obbcbbbcbbo', 'oboooboooao', 'obocobocoao', 'oboooboooao', 'obbbbcbbbao', ' obobobobo ', ' oaoaoaoao ', '  ooooooo  ', '           '],
  gauntcollar:  ['  ooooooo  ', ' oaaaaaaao ', 'oao     oao', 'oo       oo', 'oo       oo', 'oao     oao', ' oaaocoaao ', '  ooobooo  ', '    oco    ', '    ooo    ', '           '],
  netfloat:     ['   ooooo   ', '  obbbbbo  ', ' obccccbbo ', 'oobooboobao', 'obcbbcbbbao', 'oobooboobao', 'obcbbcbbbao', ' obbbbbbao ', '  oaaaaao  ', '   ooooo   ', '           '],
  blackpearl:   ['           ', '  ooooooo  ', ' oaaaaaaao ', 'oaaobbboaao', 'oaobcccboao', 'oaobcccboao', 'oaaobbboaao', ' oaaaaaaao ', '  ooooooo  ', '           ', '           '],
  oarbadge:     ['     o     ', '    obo    ', '   obcbo   ', '  obcccbo  ', ' obbcocbbo ', 'obbbobobbbo', ' obbcocbbo ', '  obcccbo  ', '   obbbo   ', '    obo    ', '     o     '],
  tidebell:     ['    ooo    ', '    oao    ', '   ooooo   ', '  obbbbao  ', '  obcbbao  ', ' obcbbbbao ', ' obbbbbbao ', 'ooooooooooo', 'obcbcbcbcbo', ' oo o o oo ', '           '],
};
/* a lighter and a darker shade of the relic's colour */
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v)*k : v*(1 + k))))); return `rgb(${c.join(',')})`; };
const DOTS = new Map();      /* a relic's dots on its podium, painted once and kept */
/* draw relic id centred on (x, y) at pixel scale s, glowing; t is the time in seconds */
export function drawRelic(g, id, x, y, t, s){
  const R = RELICS[id], I = RELIC_ICONS[id]; if (!R || !I) return; s = s || 1;
  const [body, rgb] = R[5], pulse = .45 + .2*Math.sin(t*2.4 + id.length), bob = Math.round(Math.sin(t*1.6 + id.length)*1.2)*s;
  glow(g, x, y + bob, 16*s, rgb, pulse); glow(g, x, y + bob, 7*s, rgb, pulse*.9);
  const P = {o: '#140f1a', a: shade(body, -.35), b: body, c: shade(body, .6)}, x0 = Math.round(x - 5.5*s), y0 = Math.round(y - 5.5*s + bob);
  if (META['icr_' + id]) blit(g, 'icr_' + id, x0, y0, s);      // drawn from the user's reference sheet (south_20, iq-m5-353)
  else { const dots = (g, x0, y0, s) => { for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++){ const ch = I[r][c]; if (ch === ' ') continue; g.fillStyle = P[ch]; g.fillRect(x0 + c*s, y0 + r*s, s, s); } };
    if (s !== 1) dots(g, x0, y0, s); else { let cv = DOTS.get(id); if (!cv){ cv = document.createElement('canvas'); cv.width = cv.height = 11; dots(cv.getContext('2d'), 0, 0, 1); DOTS.set(id, cv); /* (drawlint: once a relic, kept in DOTS) */ } g.drawImage(cv, x0, y0); } }
  // motes of light drifting up from it
  for (let k = 0; k < 4; k++){ const f = ((t*.5 + k*.27 + id.length*.13) % 1), mx = x + Math.round(Math.sin(k*2.1 + t)*6*s), my = y - Math.round(f*16*s) - 4*s;
    g.globalAlpha = (1 - f)*.85; g.fillStyle = `rgb(${rgb})`; g.fillRect(mx, my, s, s); }
  g.globalAlpha = 1;
}
