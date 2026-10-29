# The household of the Guild Quarter (iq-m5-041): helpers who are not heroes, in the guild's livery (a navy sash or
# collar with the gold quill badge) over the working clothes of their trade, so they read as the guild's own people and
# not as townsfolk or adventurers: novices in grey with a broom, porters with a sack, cooks in white with a ladle, clerks
# in navy with a ledger, couriers with a satchel, scouts hooded with a short bow, healers' aides in an apron with the red
# cross, apprentices in a leather apron with a hammer, grooms with a curry brush, gardeners in straw hats with a hoe, and
# chapter stewards in a gold-trimmed coat. Two colourways each. Built on townsfolk.py's person() (same frame, ramps,
# outline and light), exec'd inside sprites.py last of all, so every existing sprite keeps its place in the atlas.
NAVY = ['#6a7cb8', '#3e4e8a', '#26325e', '#161d3c']

def badge(s, x=14, y=14):
    # the guild's badge: a gold quill on navy, over the heart
    R(s, x, y, 2, 2, NAVY[2]); P(s, x + 1, y, GOLD[1]); P(s, x, y + 1, GOLD[2])

def livery_sash(s):
    for k in range(8): P(s, 9 + k, 12 + k, NAVY[1]); P(s, 10 + k, 12 + k, NAVY[2])

def tool(s, kind):
    if kind == 'broom':
        for y in range(4, 27): P(s, 20, y, WOOD[1] if y % 6 else WOOD[2])
        for k, x in enumerate(range(18, 23)): R(s, x, 27, 1, 3, STRAWP[1] if k % 2 else STRAWP[2])
        R(s, 18, 26, 5, 1, STRAWP[3])
    elif kind == 'ladle':
        for y in range(12, 22): P(s, 20, y, IRON[1])
        E(s, 20, 22, 1.6, 1.2, IRON[2]); P(s, 20, 11, IRON[0])
    elif kind == 'satchel':
        for k in range(7): P(s, 9 + k, 12 + k, LEATH[2])
        R(s, 15, 18, 4, 4, LEATH[1]); R(s, 15, 18, 4, 1, LEATH[0]); P(s, 17, 20, GOLD[1])
    elif kind == 'bow':
        for k in range(15): P(s, 21 - (1 if 3 < k < 11 else 0), 9 + k, WOOD[1])
        for y in range(10, 23): P(s, 19, y, '#d8d0c0')
    elif kind == 'brush':
        R(s, 18, 18, 4, 2, WOOD[1]); R(s, 18, 20, 4, 1, '#5a4030'); P(s, 19, 17, WOOD[2]); P(s, 20, 17, WOOD[2])
    elif kind == 'hoe':
        for y in range(4, 29): P(s, 20, y, WOOD[1] if y % 5 else WOOD[2])
        R(s, 18, 3, 4, 2, IRON[1]); R(s, 18, 3, 4, 1, IRON[0])
    elif kind == 'cross':
        for (x, y) in ((12, 15), (11, 16), (12, 16), (13, 16), (12, 17)): P(s, x, y, RED[1])

HH_ART = {
  'hs_novice':     (dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['grey'], robe=True), ['sash', 'broom']),
  'hs_novice_b':   (dict(skin=SKINS[2], hair=HAIRS['blond'], top=T_['cream'], robe=True, hair_style='top', longhair=True), ['sash', 'broom']),
  'hs_porter':     (dict(skin=SKINS[1], hair=HAIRS['black'], top=T_['brown'], legsC=T_['grey'], bare=True, item='sack'), ['sash']),
  'hs_porter_b':   (dict(skin=SKINS[3], hair=HAIRS['brown'], top=T_['ochre'], legsC=T_['brown'], bare=True, beard_=True, item='sack', hatk='cap', hatC=NAVY), []),
  'hs_cook':       (dict(skin=SKINS[0], hair=HAIRS['red'], top=T_['white'], legsC=T_['grey'], apron=CLOTH, hatk='cap', hatC=T_['white']), ['badge', 'ladle']),
  'hs_cook_b':     (dict(skin=SKINS[1], hair=HAIRS['auburn'], top=T_['cream'], legs='skirt', legsC=T_['grey'], apron=CLOTH, hatk='scarf', hatC=T_['white'], hair_style='top'), ['badge', 'ladle']),
  'hs_clerk':      (dict(skin=SKINS[0], hair=HAIRS['black'], top=NAVY, robe=True, trim=GOLD, item='book'), []),
  'hs_clerk_b':    (dict(skin=SKINS[2], hair=HAIRS['grey'], top=NAVY, robe=True, trim=GOLD, item='book', hair_style='bald'), []),
  'hs_courier':    (dict(skin=SKINS[1], hair=HAIRS['brown'], top=NAVY, legsC=T_['brown'], hatk='feather', hatC=NAVY), ['satchel']),
  'hs_courier_b':  (dict(skin=SKINS[3], hair=HAIRS['black'], top=NAVY, legsC=T_['black'], hatk='cap', hatC=T_['brown']), ['satchel']),
  'hs_scout':      (dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['green'], legsC=T_['brown'], hatk='hood', hatC=NAVY), ['bow']),
  'hs_scout_b':    (dict(skin=SKINS[2], hair=HAIRS['red'], top=T_['grey'], legsC=T_['brown'], hatk='hood', hatC=T_['green']), ['badge', 'bow']),
  'hs_aide':       (dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['teal'], legs='skirt', apron=CLOTH, hatk='scarf', hatC=T_['white'], hair_style='top'), ['cross', 'badge']),
  'hs_aide_b':     (dict(skin=SKINS[3], hair=HAIRS['black'], top=T_['blue'], legsC=T_['grey'], apron=CLOTH), ['cross', 'badge']),
  'hs_apprentice': (dict(skin=SKINS[1], hair=HAIRS['blond'], top=T_['grey'], legsC=T_['brown'], apron=LEATH, bare=True, item='hammer'), ['badge']),
  'hs_apprentice_b': (dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['red'], legsC=T_['black'], apron=LEATH, bare=True, item='hammer', hatk='bandana', hatC=NAVY), []),
  'hs_groom':      (dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['brown'], legsC=T_['grey'], hatk='cap', hatC=NAVY), ['sash', 'brush']),
  'hs_groom_b':    (dict(skin=SKINS[1], hair=HAIRS['auburn'], top=T_['ochre'], legs='skirt', legsC=T_['brown'], hair_style='bun'), ['sash', 'brush']),
  'hs_gardener':   (dict(skin=SKINS[1], hair=HAIRS['grey'], top=T_['green'], legsC=T_['brown'], hatk='straw', beard_=True), ['badge', 'hoe']),
  'hs_gardener_b': (dict(skin=SKINS[0], hair=HAIRS['blond'], top=T_['cream'], legs='skirt', legsC=T_['green'], hatk='straw', item='basket'), ['badge']),
  'hs_steward':    (dict(skin=SKINS[0], hair=HAIRS['grey'], top=NAVY, legsC=T_['black'], trim=GOLD, item='staff', beard_=True), []),
  'hs_steward_b':  (dict(skin=SKINS[2], hair=HAIRS['black'], top=NAVY, legs='skirt', legsC=NAVY, trim=GOLD, hair_style='bun', item='book'), [])}
for nm, (kw, extra) in HH_ART.items():
    s = person(**kw)
    for e in extra:
        if e == 'sash': livery_sash(s)
        elif e == 'badge': badge(s)
        else: tool(s, e)
    if 'sash' not in extra and 'badge' not in extra and not kw.get('trim'): badge(s)
    reg(nm, s, AX3, AY3)
