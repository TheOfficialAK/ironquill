/* Skill icons for the new callings (iq-m5-066), in the same hand-placed 12 x 12 letters as view/skillart.js (which merges
   these in): o outline, a dark, b body, c light, w hot highlight, e second colour, f glow or accent. The paladin's in gold
   and white light (hammers, shields, wings, the sun), the berserker's in blood-red and ember (axes, fangs, fire, cracks). */
export const ICON2 = {
  // the paladin
  p_smite:   ['    oooo    ', '   obccbo   ', '  obcwwcbo  ', '  obccccbo  ', '   oooooo   ', '     ab     ', '  f  ab  f  ', '     ab     ', ' f   ab   f ', '     ab     ', '   f oo f   ', '  ff    ff  '],
  p_aura:    ['  ffffffff  ', ' f        f ', 'f   oooo   f', 'f  obccbo  f', 'f obcwwcbo f', 'f obccccbo f', 'f  obbbbo  f', 'f   oooo   f', ' f        f ', '  ffffffff  '],
  p_light:   ['f    w    f ', ' f   c   f  ', '  f  c  f   ', '    ccc     ', 'f cccwccc  f', '    ccc     ', '   obbbo    ', '  obcccbo   ', '  obbbbbo   ', '   ooooo    '],
  p_shield:  ['  oooooooo  ', ' obbbbbbbbo ', ' obcceccbbo ', ' obceeeecbo ', ' obcceccbbo ', ' obbbebbbbo ', '  obbebbbo  ', '   obbbbo   ', '    obbo    ', '     oo     '],
  p_consec:  ['            ', '     cc     ', '   c cc c   ', '    cwwc    ', '  ccwwwwcc  ', '    cwwc    ', '   c cc c   ', 'ffffccccffff', 'fooooooooof ', ' eeeeeeeeee ', '  eeeeeeee  '],
  p_hammer:  ['  oooooooo  ', '  obcccwbo  ', '  obbbbbbo  ', '  oooooooo  ', '     ae   f ', '    ae   f  ', '   ae   f   ', '  ae  ff    ', ' ae         ', 'oo          '],
  p_storm:   ['    cccc    ', '  cc    cc  ', ' c  oooo  c ', 'c  obccbo  c', 'c ob    bo c', 'c obc  cbo c', ' c obbbbo c ', '  cc oo cc  ', '    cccc    ', '  f      f  '],
  p_lay:     ['     ww     ', '    wccw    ', '     cc     ', ' oo  cc  oo ', 'obbo cc obbo', 'obcbocc obco', 'obccbccbcbo ', ' obcccccbo  ', '  obbbbbo   ', '   ooooo    '],
  p_oath:    ['f          f', 'ff  oooo  ff', 'fff obbo fff', 'ffffobbbofff', ' fffobebff  ', '  fobeebf   ', '   obeebo   ', '   oabbao   ', '    oaao    ', '     oo     '],
  p_avenger: ['  oooooo    ', ' obbbbbbo   ', ' obceecbo  f', ' obeeeebo ff', ' obceecbo f ', '  obbbbo  f ', '   obbo  f  ', '    oo  f   ', '  f    f    ', ' f  ff      '],
  p_wings:   ['ff        ff', 'fff  oo  fff', 'fff obo  fff', 'fffobcbofff ', '  ffobcbof  ', '   fobcbo   ', '    obco    ', '    obbo    ', '   ooooo    '],
  p_bulwark: ['f oooooooo f', ' obbbbbbbbo ', 'fobcccccbof ', ' obcwwwcbo  ', 'fobcwwwcbof ', ' obccccbo   ', 'f obccbo  f ', '   obbo     ', 'f   oo    f '],
  p_hammers: ['oooo  oooo  ', 'obbo  obbo  ', 'oooo  oooo  ', ' a  f  a    ', ' a   f a  f ', '    oooo  f ', '    obbo    ', '    oooo    ', '     a   f  ', '  f  a      ', ' fff  f     '],
  p_sacred:  ['   oo  oo   ', '  obbooebo  ', '  obbbbbbo  ', '   obcwbo   ', '    obbo    ', '  f  oo  f  ', ' f   ee   f ', '  ooooooooo ', '  obbbbbbbo ', '   ooooooo  '],
  p_verdict: ['     ww     ', '     cc     ', '  oooccooo  ', '  obbccbbo  ', '  oooccooo  ', '     cc     ', '     cc     ', '     cc     ', '    occo    ', '   occcco   ', '  ff    ff  '],
  p_sunlance:['        www ', '       wcc  ', '      wcc   ', '     wcc    ', '    wcc     ', '   wcc      ', '  occ  f    ', ' oco   f f  ', 'oco   f     ', 'oo  f       '],
  p_avatar:  ['  f  ww  f  ', ' f  wccw  f ', 'f  wccccw  f', '  wccwwccw  ', 'ff ccwwcc ff', '  wccccccw  ', 'f  wccccw  f', ' f  wccw  f ', '  f  ww  f  '],
  p_interv:  ['     f      ', '  f  w  f   ', '   f c f    ', '  oooooooo  ', '  obbccbbo  ', '  obcwwcbo  ', '  obbccbbo  ', '  oooooooo  ', '   f c f    ', '  f  w  f   ', '     f      '],
  // the berserker
  b_cleave:  ['ooooo       ', 'obccbo      ', 'obcwcbo     ', 'obccbbao    ', ' obbbaoo    ', '  oaoeo  f  ', '    oeeo f  ', '     oeeo   ', '   f  oeeo  ', '  f    oeeo ', '        ooo '],
  b_roar:    ['  oooooo    ', ' obbbbbbo   ', 'obcbbbbbbo f', 'oboowwoobo f', 'obbbbbbbo f ', 'oeeeeeeo  f ', 'oweweweo f  ', ' oeeeeo   f ', '  oooo   f  '],
  b_quake:   ['     oo     ', '    obbo    ', '   obccbo   ', '    obbo    ', '     oo     ', 'e  e    e  e', ' ee e  e ee ', 'oo ooeeoo oo', 'aoaooaaooaoa', 'aaaaaaaaaaaa'],
  b_frenzy:  [' f  oo  f   ', '  foeeo f   ', ' oeewweeo   ', 'oeewwwweeo  ', 'oeewbbweeo  ', ' oeebbeeo   ', '  oeeeeo    ', ' f oooo  f  ', 'f        f  '],
  b_hide:    ['  oooooooo  ', ' obbbbbbbbo ', 'obcbbcbbcbbo', 'obbbbbbbbbbo', 'obcbbcbbcbbo', ' obbbbbbbbo ', '  obbbbbbo  ', '  oaabbaao  ', '   oooooo   '],
  b_whirl:   ['  oo    oo  ', ' obco  ocbo ', 'obcco  occbo', ' obboaaobbo ', '   oaeeao   ', '   oaeeao   ', ' obboaaobbo ', 'obcco  occbo', ' obco  ocbo ', '  oo    oo  '],
  b_gore:    ['        ooo ', '       occo ', '      occo  ', '     occo   ', '  oo occo   ', '  oaoco     ', '   oao      ', '  oaoeo     ', ' eoo  e   e ', 'eee  eee eee', ' e    e   e '],
  b_undying: ['   ee  ee   ', '  eeeeeeee  ', '  eewwwwee  ', '   eewwee   ', '    eeee    ', '     ee     ', '  f  oo  f  ', ' f  obbo  f ', 'f  obccbo  f', '  oooooooo  '],
  b_hurl:    ['oo      oo  ', 'obo    obo  ', ' obo  obo   ', '  oboobo    ', '   oaao     ', '   oaao     ', '  oboobo    ', ' obo  obo   ', 'obo    obo  ', 'oo   f  oo  ', '   f   f    '],
  b_thirst:  ['     ee     ', '    eeee    ', '   eewwee   ', '   eewwee   ', '    eeee    ', '  oo    oo  ', ' obbo  obbo ', ' obccooccbo ', '  obbbbbbo  ', '   oooooo   '],
  b_rampage: ['f oo    oo f', ' obbo  obbo ', ' obcbooocbo ', '  obbbbbbo  ', ' oeweeeewo  ', ' obbbbbbbo  ', '  obboobbo  ', ' obo    obo ', 'oo        oo'],
  b_bloodfr: ['  ee    ee  ', ' eeee  eeee ', ' eewweewwee ', '  eeeeeeee  ', '   eeeeee   ', '    eeee    ', '     ee     ', '  oo    oo  ', ' obbo  obbo ', '  oo    oo  '],
  b_skyfall: ['    oooo    ', '   obccbo   ', '    obbo    ', '     ff     ', '     ff     ', '    f  f    ', ' ee e  e ee ', 'oooooeeooooo', 'aoaaoaaoaaoa', 'aaaaaaaaaaaa'],
  b_deathless:['   oooooo   ', '  obbbbbbo  ', ' obwobbowbo ', ' obbbbbbbbo ', ' obbbooobbo ', '  obbobbbo  ', '  obobobo   ', '   ooooo    ', ' f e  e f   ', 'f eee eee f '],
  b_wolf:    ['o        o  ', 'obo     obo ', 'obbo   obbo ', 'obbboooobbbo', 'obwbbbbbbwbo', 'obbbbbbbbbbo', ' obbboobbbo ', '  obeeeebo  ', '   oeeeeo   ', '    oooo    '],
  b_skull:   ['   oooooo   ', '  obbbbbbo  ', ' obboeobbbo ', ' obooeoobbo ', ' obbbebbbbo ', '  obbebbbo  ', '  oboeobo   ', '   oooooo   ', ' f   e   f  ', 'f   eee   f '],
  b_wrath:   ['  f eeee f  ', ' f eewwee f ', 'f eewwwwee f', ' eewwbbwwee ', ' eewbbbbwee ', ' eewwbbwwee ', '  eewwwwee  ', ' f eewwee f ', '  f eeee f  '],
  b_vengeance:['oooo  oooo  ', 'obbbo obbbo ', 'obcbbobbcbo ', ' obbbbbbbo  ', '  oeeeeeo   ', '  oewwweo   ', '   oeeeo    ', '  f ooo f   ', ' f       f  ']
};
/* [body, glow or accent, second colour] */
export const COL2 = {
  p_smite: ['#f6cc58', '#fff2b0', '#8e6c3a'], p_aura: ['#f0d27a', '#ffe9a8'], p_light: ['#e8d8a8', '#ffe9a8'], p_shield: ['#e8d8a8', '', '#f6cc58'],
  p_consec: ['#f6cc58', '#ffe08a', '#c8803a'], p_hammer: ['#f6cc58', '#fff2b0', '#8e6c3a'], p_storm: ['#f6dc90', '#ffe9a8'], p_lay: ['#e8c8a0', '#fff6dc'],
  p_oath: ['#e8d8a8', '#ffe08a', '#f6cc58'], p_avenger: ['#c8d0dc', '#ffe08a', '#f6cc58'], p_wings: ['#fff2d0', '#ffe08a'], p_bulwark: ['#e8d8a8', '#ffe08a'],
  p_hammers: ['#f6cc58', '#fff2b0', '#8e6c3a'], p_sacred: ['#e8d8a8', '#ffe08a', '#d04050'], p_verdict: ['#f6cc58', '#fff2b0'], p_sunlance: ['#ffe08a', '#fff6c8'],
  p_avatar: ['#f6cc58', '#fff2b0'], p_interv: ['#f6dc90', '#ffffff'],
  b_cleave: ['#c8d0dc', '#ff8a50', '#8a5a34'], b_roar: ['#c8a070', '#ff6a40', '#d03a32'], b_quake: ['#a07850', '#ff8a40', '#d0602a'], b_frenzy: ['#e05040', '#ff8a50', '#d03a32'],
  b_hide: ['#a87448', '', '#6e4e2e'], b_whirl: ['#c8d0dc', '#ff8a50', '#8a5a34'], b_gore: ['#c8d0dc', '', '#c02a2a'], b_undying: ['#a87448', '#ff8a50', '#d03a32'],
  b_hurl: ['#c8d0dc', '#ff8a50', '#8a5a34'], b_thirst: ['#c8a070', '', '#c02a2a'], b_rampage: ['#a87448', '#ff6a40', '#d03a32'], b_bloodfr: ['#c8a070', '', '#c02a2a'],
  b_skyfall: ['#c8a070', '#ff8a40', '#d0602a'], b_deathless: ['#e8dcc4', '#ff8a50', '#c02a2a'], b_wolf: ['#c86040', '', '#f0d0b0'], b_skull: ['#e8dcc4', '#ff8a50', '#c02a2a'],
  b_wrath: ['#ff6a40', '#ffb070', '#d03a32'], b_vengeance: ['#c8a070', '#ff6a40', '#d03a32']
};
