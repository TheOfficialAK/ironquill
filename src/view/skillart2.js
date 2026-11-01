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

/* part B: the rogue (shadow and steel), the warlock (green fire and curses), the bard (rose and gold); the subclasses'
   skills take a shape of their calling's (or a kin's) in their own colours (SUB_ICON in view/skillart2.js) */
export const SHAPES = {
  dagger:  ['          oo', '         oco', '        ocbo', '       ocbo ', '      ocbo  ', '     ocbo   ', '  o ocbo    ', '  oeoeo     ', '   oao      ', '  oaooo     ', ' oao        ', 'oo          '],
  vial:    ['    oooo    ', '    obbo    ', '     oo     ', '    obbo    ', '   oeeeeo   ', '  oeewweeo  ', '  oeeeeeeo  ', '  oeeeeeeo  ', '   oeeeeo   ', '    oooo    '],
  smoke:   ['   aa   aa  ', '  abba abba ', ' abccbabccba', ' abcccbcccba', '  abccccbba ', ' abbcccbba  ', 'abccbbccba  ', ' abba abba  ', '  aa   aa   '],
  fan:     ['o    o    o ', 'co   c   oc ', ' co  c  oc  ', '  co c oc   ', '   coccoc   ', '    occo    ', '   oaeeao   ', '    oaao    ', '     oo     '],
  eye:     ['            ', '   oooooo   ', '  obbbbbbo  ', ' obbeeeebbo ', 'obbeeowweebo', 'obbeeooeebbo', ' obbeeeebbo ', '  obbbbbbo  ', '   oooooo   '],
  boot:    ['   oooo     ', '   obbo     ', '   obbo   f ', '   obbo  f  ', '   obbo f   ', '   obbooooo ', '   obcccccbo', '   oooooooo ', ' f    f     '],
  mask:    ['  oooooooo  ', ' obbbbbbbbo ', 'obbbbbbbbbbo', 'obwwobbowwbo', 'obbbbbbbbbbo', ' oaaaaaaaao ', '  oaaaaaao  ', '   oaaaao   ', '    oooo    '],
  skull:   ['   oooooo   ', '  obbbbbbo  ', ' obbbbbbbbo ', ' obooboobbo ', ' boeeobeeob ', ' obooboobbo ', '  obbbbbbo  ', '  obobobo   ', '   oooooo   '],
  imp:     [' o        o ', ' obo    obo ', '  obooooobo ', '  obbbbbbo  ', ' obewbbewbo ', ' obbbbbbbbo ', '  obbaabbo  ', '   obbbbo f ', '  obo  obof ', '  oo    oo  '],
  drop:    ['     oo     ', '    oeeo    ', '   oeeeeo   ', '  oeewweeo  ', '  oeeweeeo  ', ' oeeeeeeeeo ', ' oeeeeeeeeo ', '  oeeeeeeo  ', '   oooooo   '],
  rain:    ['  oooo      ', ' obbbbooo   ', 'obccbbbbbo  ', 'obbbbbbbbbo ', ' ooooooooo  ', '  e   e   e ', ' e   e   e  ', '  e   e   e ', ' f   f   f  ', 'ff  ff  ff  '],
  terror:  ['  oooooooo  ', ' obbbbbbbbo ', 'obbwwbbwwbbo', 'obbwwbbwwbbo', 'obbbbbbbbbbo', 'obbooooooobo', ' obeeeeeeo  ', '  oooooooo  ', ' f  f  f  f '],
  hourglass:['oooooooooo  ', 'obbbbbbbbo  ', ' obeeeebo   ', '  obeebo    ', '   obbo     ', '  obbbbo    ', ' obbeebbo   ', 'obeeeeeebo  ', 'oooooooooo  '],
  lute:    ['        oo  ', '       obo  ', '      obo   ', '     obo    ', '  oooobo    ', ' obbbbbo    ', 'obbcobbbo   ', 'obcoobbbo   ', 'obbbbbbo    ', ' obbbbo     ', '  oooo      '],
  note:    ['      oooo  ', '      obbo  ', '      ob    ', '      ob    ', '      ob    ', '  ooooob    ', ' obbbbbb    ', ' obbbbbo  f ', '  ooooo  f  ', ' f   f f    '],
  moon:    ['    oooo    ', '  oobbbo    ', ' obbbo      ', 'obbbo     f ', 'obbbo   f   ', 'obbbo     f ', ' obbbo      ', '  oobbbo    ', '    oooo    '],
  heart:   ['  oo    oo  ', ' obbo  obbo ', 'obwbboobbbbo', 'obbbbbbbbbbo', ' obbbbbbbbo ', '  obbbbbbo  ', '   obbbbo   ', '    obbo    ', '     oo     '],
  horn:    ['         oo ', '        obo ', '      oobo  ', '   ooobbbo  ', ' oobbbbbo   ', 'obbbcbbo    ', 'obbbbbo  f  ', ' oooooo f f ', '     f   f  '],
  bell:    ['     oo     ', '    obbo    ', '   obccbo   ', '  obccccbo  ', '  obccccbo  ', ' obbbbbbbbo ', 'oooooooooooo', '     oo   f ', '  f  ee  f  '],
  chord:   ['f  oooooo  f', ' foboobobof ', '  obbobobo  ', 'f obbobobo f', '  obbobobo  ', ' foooooooof ', 'f   f  f   f']
};
/* skill id: [shape, body, glow or accent, second colour] */
export const B_ICON = {
  g_backstab: ['dagger', '#c8ccd8', '', '#3a3a4a'], g_poison: ['vial', '#7a6a5a', '#9ae07a', '#5aa040'], g_smoke: ['smoke', '#8a8a9a'], g_fan: ['fan', '#c8ccd8', '', '#6a6a7a'],
  g_eye: ['eye', '#d8d0c0', '', '#c83a3a'], g_cheap: ['boot', '#6a5a4a', '#e8e0d0'], g_step: ['mask', '#3a3a4a', '#c0b0ff'], g_death: ['skull', '#d8d0c0', '', '#c83a3a'],
  g_evade: ['smoke', '#b8b0d8'], g_assass: ['dagger', '#e8e0e8', '', '#c02a2a'], g_blades: ['fan', '#e8ecf0', '#ffffff', '#8a8aa0'], g_ghost: ['mask', '#c8c0e8', '#ffffff'],
  g_lotus: ['vial', '#2a2a34', '#9ae07a', '#3a7a2a'], g_king: ['dagger', '#ffd27a', '', '#8a5a2a'], g_vanish: ['smoke', '#4a4a5a'], g_twins: ['mask', '#5a5a7a', '#c0b0ff'],
  g_reaper: ['skull', '#e8e0e8', '', '#3a3a4a'], g_cuts: ['fan', '#ff8a8a', '#ffffff', '#c02a2a'],
  w_curse: ['skull', '#8ad060', '', '#2a5a26'], w_drain: ['drop', '#5a3a6a', '', '#9ae07a'], w_fury: ['imp', '#c84a3a', '#9ae07a'], w_hex: ['eye', '#3a4a3a', '', '#9ae07a'],
  w_pact: ['drop', '#5a1a1a', '', '#c02a2a'], w_rain: ['rain', '#4a5a3a', '#9ae07a', '#9ae07a'], w_terror: ['terror', '#3a3a2a', '#9ae07a'], w_doom: ['hourglass', '#4a4a3a', '', '#9ae07a'],
  w_siphon: ['drop', '#2a4a2a', '', '#c0ff90'], w_ward: ['mask', '#2a3a2a', '#9ae07a'], w_gate: ['imp', '#8a1a1a', '#ff8a40'], w_harvest: ['skull', '#c0ff90', '', '#2a5a26'],
  w_eclipse: ['moon', '#2a2a24', '#9ae07a'], w_deep: ['drop', '#1a1a2a', '', '#6a5aa8'], w_plague: ['rain', '#3a3a2a', '#c0a040', '#a08a40'], w_bind: ['hourglass', '#3a2a4a', '', '#c0a0ff'],
  w_lord: ['imp', '#5a1a3a', '#ff6a40'], w_void: ['moon', '#141410', '#c0a0ff'],
  v_ballad: ['note', '#e8c860', '#f07ab0'], v_lull: ['moon', '#c0c8f0', '#f07ab0'], v_mend: ['heart', '#70c060', '#ffffff'], v_discord: ['chord', '#a85a8a', '#f0a040'],
  v_tempo: ['hourglass', '#e8c860', '', '#f07ab0'], v_charm: ['heart', '#f07ab0', '#ffffff'], v_anthem: ['horn', '#e8b040', '#f07ab0'], v_requiem: ['bell', '#c8a050', '#f07ab0', '#8a2658'],
  v_inspire: ['note', '#f6f0c0', '#ffe080'], v_chord: ['chord', '#e8c860', '#f07ab0'], v_legend: ['horn', '#ffd27a', '#ffffff'], v_siren: ['moon', '#7ad0e0', '#f07ab0'],
  v_chorus: ['note', '#ffe08a', '#ffffff'], v_epic: ['lute', '#c8803a', '#ffd27a'], v_mirth: ['chord', '#ffb040', '#ffffff'], v_muse: ['lute', '#f07ab0', '#ffe080'],
  v_saga: ['lute', '#ffe08a', '#ffffff'], v_finale: ['bell', '#ffd27a', '#ffffff', '#c8403a']
};
for (const [id, [sh, b0, f, e]] of Object.entries(B_ICON)){ ICON2[id] = SHAPES[sh]; COL2[id] = [b0, f || '', e || '']; }
/* the subclasses' skills (part B): a shape of their calling's family in the subclass's own colours */
export const SUB_REF = {
  s_wall: ['k_bulwark', '#4a6a9a'], s_hold: ['k_guard', '#c8d0dc'], s_bastion: ['k_rampart', '#6a8ab8'], s_banner: ['k_banner', '#a83a2a'], s_press: ['k_rally', '#e8b040'], s_charge: ['k_charge', '#c84a3a'],
  s_brand: ['p_smite', '#ff9a40'], s_judge: ['c_judge', '#f0c060'], s_wrath: ['p_hammers', '#ffd060'], s_mend: ['c_mend', '#fff2c0'], s_bless: ['c_sanct', '#ffe9a8'], s_dawn: ['p_lay', '#ffffff'],
  s_drink: ['b_thirst', '#a01a1a'], s_gash: ['b_gore', '#d02a2a'], s_feast: ['b_bloodfr', '#7a1a1a'], s_crash: ['b_skyfall', '#e8603a'], s_storm: ['b_whirl', '#ff8a50'], s_quake: ['b_quake', '#ff6a30'],
  s_hawk: ['r_falcon', '#a0a8b0'], s_pack: ['r_mark', '#8a6a40'], s_alpha: ['r_wild', '#c8c0b0'], s_aim: ['r_eagle', '#ffe6aa'], s_pierce: ['r_ghost', '#ffe6aa'], s_dead: ['r_heart', '#c83a3a'],
  s_venom: ['g_poison', '#6aa040'], s_mark: ['g_death', '#c0d8a0'], s_exec: ['g_assass', '#6aa040'], s_smoke: ['g_smoke', '#bea0ff'], s_caltrops: ['g_fan', '#9a8ac0'], s_vanish: ['g_vanish', '#5a3a7a'],
  s_burn: ['m_soul', '#ff7828'], s_wave: ['m_storm', '#ff5a20'], s_phoenix: ['m_sky', '#ffb040'], s_chill: ['m_nova', '#a8e0ff'], s_lance: ['r_ghost', '#7ab0ff'], s_winter: ['m_tstop', '#c8e8ff'],
  s_fore: ['c_aegis', '#c8beff'], s_veil: ['c_bless', '#9a8ae0'], s_return: ['c_raise', '#d8d0ff'], s_smite: ['c_smite', '#ffdc78'], s_purge: ['c_judge', '#c84a3a'], s_trial: ['c_ground', '#ff8a40'],
  s_feed: ['w_fury', '#c850ff'], s_imps: ['w_gate', '#a040e0'], s_greater: ['w_lord', '#c850ff'], s_wither: ['w_hex', '#8cf064'], s_rot: ['w_siphon', '#5aa040'], s_ruin: ['w_void', '#8cf064'],
  s_drum: ['v_anthem', '#c84a2a'], s_saga: ['v_legend', '#e8c860'], s_thunder: ['v_chord', '#a0c0ff'], s_hymn: ['v_mend', '#70e0a0'], s_lull: ['v_lull', '#aaf0c8'], s_chorus: ['v_chorus', '#a0f0c0']
};
