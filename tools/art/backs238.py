# A champion's crown seen from behind (iq-m5-250; the user, 11 Nov: back views for the champions' crowns and the mythic
# masters, so they look right walking away). Exec'd last by sprites.py, so nothing already in the atlas moves.
# The front (monsters80.py crown) is a gold band with three tall points and a short one, a red and a blue stone set in
# it. From behind the stones are hidden (they sit at the front); the points are the front's mirrored about the band's
# middle, so they stand where the front's would be seen from the other side; where the band is joined at the back a
# seam and a rivet catch the one sun. The same ramp (GLD), the same grid and anchor as the front, so view/world.js
# swaps it in for view 'back' without a pixel moving (tools/police/backs238.mjs holds it).
def crown_bk():
    s = S(MW, MH)
    band(s, [(x, y) for x in range(11, 19) for y in (4, 5)], GLD)
    for x in (11, 15, 18): s.p(x, 3, GLD[1]); s.p(x, 2, GLD[0])          # the tall points, mirrored (front 11, 14, 18)
    s.p(13, 3, GLD[1])                                                    # the short one (front 16)
    s.p(14, 4, GLD[3]); s.p(14, 5, GLD[3])                                # the seam where the band is joined
    s.p(15, 5, GLD[0])                                                    # a rivet catching the light
    return s
reg('mx_crown_bk', crown_bk(), MX, MY)
