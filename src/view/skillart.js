/* Skill icons: each of the skills (the class skills and the rare; the new callings' in view/skillart2.js) as a small hand-placed 12 x 12 pixel icon in its own colours, drawn once into a
   cached canvas. Used on the hero page's skill tiles (hud.js). Cosmetic only.
   Letters: o outline, a dark, b body, c light, w hot highlight, e second colour, f glow or accent. */
import { ICON2, COL2, SUB_REF } from './skillart2.js';
const ICON = {
  // the knight
  k_cleave:  ['          oo', '   ff    oco', '  f     ocbo', ' f     ocbo ', ' f    ocbo  ', 'f    ocbo   ', 'f   ocbo    ', 'f oocbo     ', ' oeeoo      ', 'oeo eo      ', 'oo  o       '],
  k_rally:   ['            ', '         f  ', '  oo    f  f', ' obbo  f  f ', ' obcbooo f  ', ' oabcccbo  f', ' oabbbbbo f ', '  oaaabbo  f', '   oooaao f ', '      oo    '],
  k_bulwark: [' f  f  f  f ', '  oooooooo  ', 'f obbbbbbo f', '  obccccbo  ', 'f obcwwcbo f', '  obccccbo  ', 'f oabccbao f', '   oabbao   ', 'f   oaao   f', '     oo     ', '  f  f  f   '],
  k_charge:  ['            ', '      ooooo ', 'ff   obbbbo ', '    obccccbo', ' fff obcwcbo', '    obccccbo', 'ff  oabccbo ', '     oabbao ', ' fff  oaao  ', '       oo   '],
  k_guard:   ['     oo     ', '    oeeo    ', '   oobboo   ', '  obcccbbo  ', '  obcbbbbo  ', '  oooooooo  ', '  ob oo bo  ', '  ob oo bo  ', '  obbbbbbo  ', '   oabbao   ', '    oooo    '],
  k_whirl:   ['    oooo    ', '  oocccco   ', ' oc     oo  ', ' oc  oo  co ', 'oc  ocbo  co', 'oc  obo   co', ' oc  o   oc ', ' oco    oc  ', '  oocccoo   ', '    oooo    ', '  f     f   '],
  k_sunder:  ['            ', '  oooooooo  ', '  obbbobbo  ', '  obccocbo  ', '  obcoccbo  ', '  obccocbo  ', '  oabocbao  ', '   oaobao   ', '    oaoo    ', '     oo     ', ' f       f  ', '  f     f   '],
  k_last:    ['     oo     ', '    ocbo    ', '    ocbo    ', '    ocbo    ', '    ocbo    ', '  ooocbooo  ', '  oeeeeeeo  ', '    oeeo    ', '    oeeo    ', '  f oaao f  ', ' ffoooooooff', 'ffffffffffff'],
  k_oath:    ['            ', '   o o o    ', '  ocococo   ', '  obobobooo ', '  obbbbbbcbo', '  obcccbbbbo', '  obbbbbbbo ', '   oabbbbo  ', '   oeeeeo   ', '   oaaaao   ', '   oaaaao   ', '    oooo    '],
  k_kingfall:['o  o  o  o  ', 'oo oooooo oo', 'obobbcbbobo ', 'obbbbbbbbbo ', 'oooooooooooo', '     ww     ', '    ocbo    ', '    ocbo    ', '    ocbo    ', '  oooebooo  ', '  oeeeeeeo  ', '     oo     '],
  // the ranger
  r_double:  ['            ', '       oc   ', 'e e aaaaacco', ' ee     oc  ', 'e e         ', '            ', '       oc   ', 'e e aaaaacco', ' ee     oc  ', 'e e         '],
  r_mark:    ['     oo     ', '   oobboo   ', '  ob oo bo  ', ' ob  ee  bo ', ' o  eeee  o ', 'oboeewweeobo', 'oboeewweeobo', ' o  eeee  o ', ' ob  ee  bo ', '  ob oo bo  ', '   oobboo   ', '     oo     '],
  r_volley:  ['o    o    o ', 'co  oco  oc ', ' a   a   a  ', '  a  a  a   ', '  a  a  a   ', '   a a a    ', '   a a a    ', '    aaa     ', '    eee     ', '   e e e    '],
  r_snare:   ['            ', '   oooooo   ', '  obbbbbbo  ', ' ob oooo bo ', ' bo o  o ob ', ' bo o  o ob ', ' ob oooo bo ', '  obbbbbbo  ', '   oobbo    ', '     obo    ', '      obo   ', '       obo  '],
  r_eagle:   ['            ', '            ', '   oooooo   ', '  obbbbbbo  ', ' obbeeeebbo ', 'obbeeowweebo', 'obbeeooeebbo', ' obbeeeebbo ', '  obbbbbbo  ', '   oooooo   '],
  r_barbs:   ['         ooo', '        occo', '     o occo ', '    oaooco  ', '   o oao o  ', '  o oao     ', '   oao o    ', '  oao       ', ' eoo    e   ', 'eeo     e  e', 'ee     eee e', '        e   '],
  r_tumble:  ['            ', '    oooo    ', '  oobbbboo  ', ' obo    obo ', ' bo      oo ', 'ob        o ', 'ob     o    ', 'ob    obo   ', ' bo  obbbo  ', ' obbbbo     ', '  oooo      '],
  r_rain:    ['  oooo      ', ' obbbbooo   ', 'obccbbbbbo  ', 'obbbbbbbbbo ', ' ooooooooo  ', '  a   a   a ', ' a   a   a  ', ' a   a   a  ', 'oco oco oco ', ' o   o   o  '],
  r_wind:    ['            ', '  oooooo    ', ' obbbbbbo   ', '        bo  ', ' oooooo bo  ', 'obbbbbbbo   ', '            ', '   ooooooo  ', '  obbbbbbbo ', '         bo ', '     oo bo  ', '      oo    '],
  r_heart:   ['            ', ' oo oo      ', 'obbobbo   o ', 'obcbbbbo occ', 'obbbbbbooco ', ' obbbbboco  ', '  obbbocoo  ', '   obocbo   ', '   eoco     ', '  eeoo      ', ' eee        '],
  // the mage
  m_arc:     ['      oooo  ', '     occo   ', '    occo    ', '   occo     ', '  occoooo   ', '  occcccco  ', '   ooocco   ', '     occo   ', '    occo    ', '   occo     ', '   oco      ', '   oo       '],
  m_nova:    ['            ', '     c      ', '  c  c  c   ', '   c c c    ', '    ccc     ', 'cccccwccccc ', '    ccc     ', '   c c c    ', '  c  c  c   ', '     c      '],
  m_shield:  ['    oooo    ', '  oobbbboo  ', ' ob cc   bo ', ' obc     bo ', 'ob c      bo', 'ob        bo', 'ob        bo', 'ob        bo', ' ob      bo ', ' ob      bo ', '  oobbbboo  ', '    oooo    '],
  m_meteor:  ['        ooo ', '       owwco', '      owwcco', '     occccbo', '    ffcccbo ', '   ff obbo  ', '  ff  ooo   ', ' ff  f      ', 'ff  f       ', 'f  f        ', '  f         '],
  m_focus:   ['            ', '    oooo    ', '   obbbbo   ', '  obwcbbbo  ', '  obccbbbo  ', '  obbbbbbo  ', '   obbbbo   ', '    oooo    ', '   oeeeeo   ', '  oeeeeeeo  ', '  oooooooo  '],
  m_blink:   ['     c      ', '     c      ', '    ccc     ', '  f ccc f   ', 'cccccwccccc ', '  f ccc f   ', '    ccc     ', '     c      ', '     c   f  ', '  f      ff ', ' ff     ff  '],
  m_hex:     ['            ', '   oooooo   ', '  obbbbbbo  ', ' obbbbbbbbo ', ' obooboobbo ', ' boffobffob ', ' obooboobbo ', ' obbbooobbo ', '  obbbbbbo  ', '   obobobo  ', '   oooooo   '],
  m_storm:   ['  f     f   ', ' ofo   ofo  ', ' ofco  ofco ', 'ofccof ofccf', 'ofcwcfofcwcf', 'ofcwcfofcwcf', ' offf   fff ', '   f  f     ', '     ofo    ', '    ofcfo   ', '    ofwfo   ', '     fff    '],
  m_haste:   [' oooooooooo ', '  obbbbbbo  ', '   obccbo   ', '    occo    ', '     oo     ', '    oc o    ', '   ocbbbo   ', '  obbbbbbo  ', ' oooooooooo '],
  m_soul:    ['     f      ', '    ofo     ', '   ofcfo f  ', '  ofcccfo   ', ' ofcccccfo  ', ' fcoocoocf  ', ' fcoocoocf  ', ' fccccccf   ', '  fcoooc f  ', '   fcccf    ', '    fff     '],
  // the cleric
  c_mend:    ['f    oo    f', '    obco    ', '    obco    ', ' oooobcoooo ', ' obbbbccccbo', ' occcccwccco', ' oooobcoooo ', '    obco    ', '    obco    ', '    obco    ', 'f    oo    f'],
  c_smite:   ['  oooooooo  ', '  obbbbbbo  ', '  obccccbo  ', '  oooeeooo  ', '     ae     ', '     ae     ', '     ae     ', '     ae     ', '  f  ae  f  ', '   f oo f   ', ' fff    fff '],
  c_bless:   ['            ', '  oooooooo  ', ' offffffffo ', '  oooooooo  ', '            ', '    c  c    ', ' oo      oo ', 'obbo    obbo', 'obbbo  obbbo', ' obbbooobbo ', '  obbbbbbo  ', '   oooooo   '],
  c_renew:   ['      oo    ', '     obbo   ', '    obccbo  ', '   obccbbo  ', '  obccbbbo  ', '  obcbbbbo  ', '  obbbbbbo  ', '   obbbbo   ', '  o oooo    ', ' o          ', 'o           '],
  c_grace:   ['         oo ', '        obo ', '       obco ', '      obcbo ', '     obcbo  ', '    obcbo   ', '   obcbo    ', '  obcbo     ', '  obbo      ', ' oo         ', 'o           '],
  c_sanct:   ['    ffff    ', '  ff    ff  ', ' f   oo   f ', ' f  obbo  f ', 'f  oobboo  f', 'f  obbbbo  f', 'f  oobboo  f', 'f   obbo   f', 'f   obbo   f', 'oooooooooooo'],
  c_judge:   ['     oo     ', '     cc     ', ' occcccccco ', ' o   cc   o ', ' o   cc   o ', 'ooo  cc  ooo', 'obbo cc obbo', ' oo  cc  oo ', '     cc     ', '   occcco   ', '   oooooo   '],
  c_beacon:  ['f    f    f ', ' f   f   f  ', '   oooooo   ', '   owwwco   ', '   occcco   ', '  oooooooo  ', '   obbbbo   ', '   obeebo   ', '   obbbbo   ', '  oobbbboo  ', '  oooooooo  '],
  c_aegis:   ['            ', 'f   oooo   f', 'ff obbbbo ff', 'fffobccbofff', ' ffobccbbff ', '  fobccbof  ', '   oabbao   ', '    oaao    ', '     oo     '],
  c_dawn:    ['     f      ', '  f  f  f   ', '   f   f    ', '    oooo    ', 'f  occcco  f', '  occwwcco  ', ' occwwwwcco ', 'oooooooooooo', ' eeeeeeeeee ', '  eeeeeeee  '],
  // rare skills (round 2): mastery, legendary, ascended
  k_banner:  ['oo          ', 'oboooooooo  ', 'obobbbbbbbo ', 'obobcccccbo ', 'obobceeecbo ', 'obobcceccbo ', 'obobbbbbbbo ', 'obooooobbbo ', 'obo    obo  ', 'obo     o   ', 'obo         ', 'ooo         '],
  k_unbroken:[' oooooooooo ', ' obbbbbbbbo ', ' obeebbeebo ', ' obeeeeeebo ', ' obeeeeeebo ', ' obbeeeebbo ', '  obbeebbo  ', '   obbbbo   ', '    obbo    ', '     oo     '],
  k_quake:   ['   a    a   ', '  aba  aba  ', '   a    a   ', '            ', 'oooooooooooo', 'bbbboobbbbbb', 'bbbbbobbbbbb', 'bbbbboobbbbb', 'bbbbbbobbbbb', 'bbbbbooobbbb', 'bbbbobbbobbb', 'aaaaaaaaaaaa'],
  k_wbreak:  ['    o  o    ', '  oo bb oo  ', ' obb    bbo ', ' obc ff cbo ', ' obc f  cbo ', '  ob  f bo  ', '  ob ff bo  ', '   ob  bo   ', '    o  o    ', '  f      f  ', ' f        f '],
  k_lion:    ['  f  ff  f  ', ' fffffffff  ', 'ffobbbbbbof ', 'fobobbbobbof', 'fobbbbbbbbof', 'fobbbaabbbof', 'ffobbeebbof ', ' ffobbbbof  ', '  ffoooof   ', '   ffffff   '],
  k_crown:   [' o   o   o  ', 'obo obo obo ', 'obboobboobbo', 'obcbbcbbcbbo', 'oooooooooooo', '            ', ' e        e ', '  e      e  ', '   e    e   ', '    e  e    ', '     ee     ', '    e  e    '],
  k_titan:   ['f  oooooo  f', ' f obbbbo f ', '  obbbbbbo  ', '  oooooooo  ', '  owwoowwo  ', '  obbbbbbo  ', ' oobbbbbboo ', 'obbbbbbbbbbo', 'obboobboobbo', 'obo obbo obo', ' o  obbo  o ', '    oooo    '],
  k_rampart: ['o o o o o o ', 'obobobobobo ', 'obbbbbbbbbo ', 'obcbbbcbbbo ', 'obbbbbbbbbo ', 'obbbcbbbbco ', 'obbbbbbbbbo ', 'obcbbbbcbbo ', 'obbbooobbbo ', 'obbbo obbbo ', 'ooooo ooooo '],
  r_ghost:   ['            ', '   o    o   ', '  oeo  oeo  ', '   o    o   ', '          o ', 'fffcccccccco', '          o ', '   o    o   ', '  oeo  oeo  ', '   o    o   '],
  r_rite:    ['f    f    f ', ' f  ooo  f  ', '   obbbo    ', '  obeeebo   ', 'f obewebo  f', '  obeeebo   ', '   obbbo    ', ' f  ooo  f  ', 'f    f    f '],
  r_falcon:  ['            ', 'o          o', 'bo   oo   ob', 'bbo obbo obb', ' bbobccbobb ', '  bbbccbbb  ', '   obbbbo   ', '    obbo    ', '    obbo    ', '   ob  bo   '],
  r_starfall:['  c     c   ', ' cwc   cwc  ', '  c  f  c   ', '    fwf     ', '  f  f  f   ', ' fwf   fwf  ', '  f     f   ', '     c      ', '    cwc     ', '     c      '],
  r_wild:    [' o      o   ', ' bo    ob   ', ' bbo  obb   ', ' bbbbbbbbo  ', 'obbwbbbwbbo ', 'obbbbbbbbbo ', ' obbbbbbbo  ', '  obbaabbo  ', '   obaabo   ', '    obbo    ', '     oo     '],
  r_moon:    ['    oooo    ', '  oobbbo    ', ' obbbo      ', ' obbo       ', 'obbo        ', 'obbo        ', 'obbo        ', 'obbbo       ', ' obbbo    o ', '  oobbbbbo  ', '    oooo    '],
  r_tree:    ['   oooooo   ', '  obbccbbo  ', ' obbbbbbbbo ', ' obcbbbbcbo ', '  obbbbbbo  ', '   ooeeoo   ', '     ee     ', '     ee     ', '    eeee    ', '   ee  ee   '],
  r_eternal: ['            ', '  oo    oo  ', ' obbo  obbo ', 'ob  bobb  bo', 'ob   bb   bo', 'ob  bobb  bo', ' obbo  obbo ', '  oo    oo  '],
  m_tstop:   ['   oooooo   ', '  obbbbbbo  ', ' obbbcbbbbo ', 'obbbbcbbbbbo', 'obbbbcbbbbbo', 'obbbbcccbbbo', 'obbbbbbbbbbo', 'obbbbbbbbbbo', ' obbbbbbbbo ', '  obbbbbbo  ', '   oooooo   '],
  m_bsun:    [' f  ffff  f ', '  ffooooff  ', ' ffoaaaaoff ', 'ffoaaaaaaoff', 'foaaaaaaaaof', 'foaaaaaaaaof', 'foaaaaaaaaof', 'ffoaaaaaaoff', ' ffoaaaaoff ', '  ffooooff  ', ' f  ffff  f '],
  m_images:  ['  o   o   o ', ' ofo obo ofo', '  o   o   o ', ' off obb off', 'offf obbo ff', ' ff  bb  ff ', ' f f b b f f'],
  m_echo:    ['            ', '   oo  f  f ', '  obbo  f  f', ' obccbo f  f', ' obccbo f  f', '  obbo  f  f', '   oo  f  f '],
  m_tomb:    [' cccccccccc ', ' cwccccccwc ', ' cc oooo cc ', ' cc oeeo cc ', ' cc oeeo cc ', ' cco ee occ ', ' cc oeeo cc ', ' cc o  o cc ', ' cccccccccc '],
  m_sky:     ['        oo  ', '   f   owwo ', '    f owcco ', ' f   fwccbo ', '  f ff obbo ', '   ff   oo  ', '  ff  oo    ', ' ff  owwo   ', 'ff  fwcco   ', 'f  ff obo   ', '   f   o    '],
  m_archon:  ['    cccc    ', '   c    c   ', '    oooo    ', '    obbo    ', '   oobboo   ', '  obbbbbbo  ', '  ob bb bo  ', '    obbo    ', '   ob  bo   ', '            ', '  f f  f f  ', '   f    f   '],
  m_unmake:  ['oooooooo  o ', 'obbbbbbo    ', 'obbbbbo  o  ', 'obbbbo  o   ', 'obbbo  o  o ', 'obbo  o     ', 'obo  o   o  ', 'oo  o  o    '],
  c_rise:    ['  f  ff  f  ', '     cc     ', '    occo    ', '    obbo    ', '   oobboo   ', '  obobbobo  ', '    obbo    ', '    obbo    ', '   ob  bo   ', '  eeeeeeee  ', ' eaaaaaaaae ', '  eeeeeeee  '],      // Raise the Fallen (iq-m5-063): one rising from the bier, light above
  c_raise:   ['     cc     ', '    cccc    ', '   cc cc    ', '     cc     ', '    oooo    ', '    obbo    ', '   oobboo   ', '  obbbbbbo  ', '  oobbbboo  ', '   obbbbo   ', '  ffffffff  ', ' ffffffffff '],
  c_choir:   ['  f      f  ', '    cccccc  ', '    cccccc  ', '    c    c  ', '    c    c  ', '    c    c  ', '  bbc  bbc  ', ' bbbc bbbc  ', ' bbb  bbb   ', '  f      f  '],
  c_ground:  ['     oo     ', '     cc     ', '   occcco   ', '     cc     ', '     cc     ', '  ffffffff  ', ' ffbbbbbbff ', 'ffbbbbbbbbff', ' ffbbbbbbff ', '  ffffffff  '],
  c_mercy:   ['  o o o     ', ' obobobo    ', ' obobobo oo ', ' obbbbbbobo ', ' obbbbbbbbo ', ' obbbbbbbo  ', '  obbbbbo   ', '   obbbo    ', '   obbbo    ', ' f       f  '],
  c_martyr:  ['            ', ' ooo  ooo   ', 'obbbooobbbo ', 'obcbbobbbbo ', 'obbbbobbbbo ', ' obbbobbbo  ', '  obbobbo   ', '   oboboo   ', '    ooo     ', '     f      ', '    fff     '],
  c_lantern: ['     oo     ', '    o  o    ', '   oooooo   ', '   obbbbo   ', '  oowwwwoo  ', '  ofwccwfo  ', '  ofccccfo  ', '  oowwwwoo  ', '   obbbbo   ', '   oooooo   '],
  c_avatar:  ['     cc     ', 'ff  oooo  ff', 'fff obbo fff', 'ffffoooofff ', ' fffobbofff ', '  fobbbbof  ', '   obbbbo   ', '   obbbbo   ', '  obbbbbbo  ', '  oooooooo  '],
  c_miracle: ['     w      ', '  w  c  w   ', '   c c c    ', '    ccc     ', 'wcccwwwcccw ', '    ccc     ', '   c c c    ', '  w  c  w   ', '     w      ']
};
/* [body, glow or accent, second colour] */
const COL = {
  k_cleave: ['#b8c0cc', '#e8e4d0', '#7a5a3a'], k_rally: ['#c89848', '#f0e0a0'], k_bulwark: ['#7890b8', '#9ad0ff'], k_charge: ['#a07840', '#e8d8a8'],
  k_guard: ['#9aa4b0', '', '#c83030'], k_whirl: ['#c8d0dc', '#e8e4d0'], k_sunder: ['#8a7a68', '#ffb060'], k_last: ['#b8c0cc', '#ff7a4a', '#7a5a3a'],
  k_oath: ['#7c8494', '', '#5a4a3a'], k_kingfall: ['#e8b840', '', '#6a4a2a'],
  r_double: ['#b89060', '', '#c84040'], r_mark: ['#d8d0c0', '', '#c83a3a'], r_volley: ['#c0a070', '', '#c84040'], r_snare: ['#a08050'],
  r_eagle: ['#e8e4d8', '', '#c89838'], r_barbs: ['#a08060', '', '#c03030'], r_tumble: ['#7ac070'], r_rain: ['#9aa4b4'], r_wind: ['#a8d8e0'],
  r_heart: ['#d04050', '', '#8a6a40'],
  m_arc: ['#f0d850'], m_nova: ['#a8e0ff'], m_shield: ['#7ab0ff'], m_meteor: ['#ff8a30', '#ffb040'], m_focus: ['#9a70e0', '', '#6a5040'],
  m_blink: ['#c0a0ff', '#8070d0'], m_hex: ['#a060c0', '#80ff90'], m_storm: ['#ff8a30', '#ff5a20'], m_haste: ['#d8b860'], m_soul: ['#60b0ff', '#3a70d0'],
  c_mend: ['#f0e8c0', '#ffe080'], c_smite: ['#e0c060', '#fff0a0', '#7a5a3a'], c_bless: ['#e8c8a0', '#f0d070'], c_renew: ['#70c060'], c_grace: ['#e8e8f0'],
  c_sanct: ['#f0e0a0', '#9ad0ff'], c_judge: ['#e0c060'], c_beacon: ['#a08060', '#ffe080', '#ffd060'], c_aegis: ['#7090c0', '#f0f0ff'],
  c_dawn: ['#ffb040', '#ffd080', '#c8703a'], c_rise: ['#e8dcb4', '#ffe080', '#8a6a48'],
  k_banner: ['#c83a3a', '', '#f0d070'], k_unbroken: ['#9aa4b0', '', '#d04050'], k_quake: ['#8a6a48'], k_wbreak: ['#7890b8', '#ffd27a'], k_lion: ['#e0b060', '#a05a20', '#5a3a20'],
  k_crown: ['#e8b840', '', '#b8c0cc'], k_titan: ['#9aa4b0', '#ffb040'], k_rampart: ['#a89a88'],
  r_ghost: ['#a8e0ff', '#80c0ff', '#7a3a3a'], r_rite: ['#e8e4d8', '#ffd27a', '#c83a3a'], r_falcon: ['#a07850'], r_starfall: ['#fff0b0', '#c0d0ff'], r_wild: ['#9aa8c0'],
  r_moon: ['#e0e8ff'], r_tree: ['#58a050', '', '#8a6a40'], r_eternal: ['#7ac070'],
  m_tstop: ['#d8c890'], m_bsun: ['#3a2a4a', '#d890ff'], m_images: ['#e0d0ff', '#b8a0ff'], m_echo: ['#9a70e0', '#c0a0ff'], m_tomb: ['#a8e0ff', '', '#7a6a9a'],
  m_sky: ['#ff8a30', '#ff5a20'], m_archon: ['#9a70e0', '#c0a0ff'], m_unmake: ['#6a4a8a'],
  c_raise: ['#f0e8c0', '#ffe080'], c_choir: ['#e0c060'], c_ground: ['#f0e0a0', '#ffe080'], c_mercy: ['#e8c8a0', '#ffe080'], c_martyr: ['#d04050', '#ffe080'],
  c_lantern: ['#a08060', '#ffd060'], c_avatar: ['#f0e8c0', '#ffe080'], c_miracle: ['#fff0b0']
};
/* the new callings' icons (iq-m5-066, view/skillart2.js) */
Object.assign(ICON, ICON2); Object.assign(COL, COL2);
for (const [id, [base, c]] of Object.entries(SUB_REF)) if (ICON[base]){ ICON[id] = ICON[base]; COL[id] = [c, (COL[base] || [])[1] || '', (COL[base] || [])[2] || '']; }
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v)*k : v*(1 + k))))); return `rgb(${c.join(',')})`; };
const cache = new Map();
export const hasSkillIcon = id => !!ICON[id];
/* draw skill id's icon with its top-left at (x, y), each icon pixel s screen pixels (12·s square) */
export function drawSkill(g, id, x, y, s){
  const I = ICON[id]; if (!I) return false; s = s || 2;
  const key = id + '|' + s; let cv = cache.get(key);
  if (!cv){ cv = document.createElement('canvas'); cv.width = cv.height = 12*s; const c = cv.getContext('2d'), [b, f, e] = COL[id] || ['#c0c0c0'];
    const P = {o: '#140f1a', a: shade(b, -.4), b, c: shade(b, .45), w: shade(b, .85), e: e || shade(b, -.55), f: f || shade(b, .3)};
    const y0 = Math.floor((12 - I.length)/2);
    I.forEach((row, r) => { for (let k = 0; k < Math.min(12, row.length); k++){ const ch = row[k]; if (ch === ' ') continue; c.fillStyle = P[ch]; c.fillRect(k*s, (r + y0)*s, s, s); } });
    cache.set(key, cv); }
  g.drawImage(cv, Math.round(x), Math.round(y)); return true;
}
