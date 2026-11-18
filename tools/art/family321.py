# The Master Emeritus's family (iq-m5-321; the user, 18 Nov: "fair/white, not tanned"): Jasmine and Jovane drawn as their
# own people on heroes82's figure, pale-skinned, front and back, appended last so nothing in the atlas moves.
#   tf_jasmine[_bk]   Jasmine: pale, long golden hair under a gold circlet, a long gown in the guild's blue with gold trim
#   tf_jovane[_bk]    Jovane: a toddler, pale, golden curls, a rose smock (her red ribbon is drawn over her by the view)
def _F321():
    N = _H82_NPC; make, dress, R = N['make'], N['dress'], N['R']
    make('tf_jasmine', 'pale', 'f', 'long', 'golden', None, lambda s: dress(s, R('#2e4fa8'), None, R('#f2cf62'), True, R('#f2cf62')), ('circlet', R('#f0c050')), None)
    make('tf_jovane', 'pale', 'y', 'curly', 'golden', None, lambda s: dress(s, R('#d886a0')), None, None, True)
_H82e()                                                                 # (the front pass again, so _H82_NPC draws faces: backs191's left its back parts in; re-registers the people unchanged)
_F321()
_BK[0] = True
try:
    _fb = _B191(); _fp = dict(_H82_PEOPLE); _H82_PEOPLE.update(_fb)      # the back of the head and hair, as backs191.py draws the people
    _H82e()                                                             # (re-registers the people's backs unchanged; refreshes _H82_NPC for the back pass)
    _F321()
    _H82_PEOPLE.clear(); _H82_PEOPLE.update(_fp)
finally:
    _BK[0] = False
