/* Skill icons: each of the 40 skills as a small hand-placed 12 x 12 pixel icon in its own colours, drawn once into a
   cached canvas. Used on the hero page's skill tiles (hud.js). Cosmetic only.
   Letters: o outline, a dark, b body, c light, w hot highlight, e second colour, f glow or accent. */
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
  c_dawn:    ['     f      ', '  f  f  f   ', '   f   f    ', '    oooo    ', 'f  occcco  f', '  occwwcco  ', ' occwwwwcco ', 'oooooooooooo', ' eeeeeeeeee ', '  eeeeeeee  ']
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
  c_dawn: ['#ffb040', '#ffd080', '#c8703a']
};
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
