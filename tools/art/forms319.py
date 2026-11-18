# The paths' higher forms (iq-m5-319; the design "Path Second Step", signed off 18 Nov): the look each form adds to the
# hero, front and back, appended last so no older sprite moves. Two layers a form where it needs them:
#   pf_<path>       over the armour (a mantle, a tabard's sash, war paint, a mask, a censer at the belt, a cape's edge)
#   pf_<path>_top   over the helm (a crest, horns, antlers, a crown of embers or rime, a halo, a veil, a cowl)
# each with its back (_bk). Drawn on the hero's 26 x 40 figure (feet at 13, 34; the head about y 3 to 11, the shoulders
# about y 13), lit from the upper left in three planes from hue-shifted ramps of four tones, outlined in the darkest tone
# of what they wrap, never black (the pixel-world-design skill's rules). Every form its own shapes: no two share an
# outline (the Wrathborn's horns curve up in ember, the Fiendbinder's are short and straight and black with a violet tip,
# the Runesinger's sit on a helm's rim).
def _F319():
    from PIL import Image as _I
    W, H, AX, AY = 26, 40, 13, 34
    def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    def canvas(): return _I.new('RGBA', (W, H), (0, 0, 0, 0))
    def shade(im, ramp, mask):
        R = [rgb(c) for c in ramp]; px = im.load(); S = set(mask)
        for (x, y) in S:
            if not (0 <= x < W and 0 <= y < H): continue
            edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if edge:
                lit = (x - 1, y) not in S or (x, y - 1) not in S
                k = 0 if not lit else 2
            else:
                k = 3 if ((x - 1, y - 1) not in S) else 1 if ((x + 1, y + 1) not in S) else 2
            c = R[k]; px[x, y] = (c[0], c[1], c[2], 255)
    def rect(x0, y0, x1, y1): return [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    def oval(cx, cy, rx, ry): return [(x, y) for x in range(int(cx - rx), int(cx + rx) + 1) for y in range(int(cy - ry), int(cy + ry) + 1) if ((x - cx)/max(.5, rx))**2 + ((y - cy)/max(.5, ry))**2 <= 1.05]
    def dot(im, x, y, c):
        if 0 <= x < W and 0 <= y < H: im.load()[x, y] = rgb(c) + (255,)
    def dots(im, pts, c):
        for (x, y) in pts: dot(im, x, y, c)
    def put(name, im):
        b = im.getbbox(); SPR[name] = (im.crop(b), AX - b[0], AY - b[1]) if b else (im, AX, AY)
    STEELR = ['#3a4456', '#6a7890', '#aab8cc', '#e2ecf6']; FUR = ['#3a3028', '#6a5a48', '#9c8a70', '#d0c2a4']; GOLDR = ['#5a3a10', '#a87a24', '#e2b84a', '#fff0a8']
    REDR = ['#3e0a10', '#7a1620', '#b8282e', '#ee6a5a']; EMB = ['#5a1a08', '#b8401a', '#f27a2a', '#ffd070']; GREYW = ['#3a3e48', '#6a7080', '#a8b0be', '#e4e8f0']
    BONER = ['#5a4a34', '#9c8a66', '#d4c49c', '#fff6dc']; GREENR = ['#14241a', '#2a4a30', '#4a7848', '#86b070']; DARK = ['#16141e', '#2a2636', '#443e56', '#6e6688']
    ICE = ['#2a4a70', '#5a8ac0', '#a8d4f4', '#eef8ff']; VIOL = ['#2a1440', '#5a2c8a', '#9a5ed8', '#dcb4ff']; NIGHT = ['#121a34', '#24345e', '#3e5690', '#7890c8']
    IRON = ['#1e1a1c', '#3c3436', '#625658', '#948486']; SONG = ['#1e3a2a', '#3a7050', '#6aae7c', '#c8f0b0']; LEATHR = ['#2e1c10', '#5a3a22', '#8a6038', '#c08a58']
    F = {}
    # ---- Ironwall: a tower-shield crest of grey steel; a fur mantle over the shoulders
    a = canvas(); shade(a, FUR, oval(13, 13.4, 6.6, 1.9) + rect(7, 13, 8, 16) + rect(18, 13, 19, 16)); dots(a, [(9, 12), (12, 12), (15, 12)], FUR[3]); F['ironwall'] = a
    b = canvas(); shade(b, FUR, oval(13, 13.6, 6.8, 2.2) + rect(8, 14, 18, 18) + [(9, 19), (11, 19), (13, 19), (15, 19), (17, 19)]); F['ironwall_bk'] = b
    c = canvas(); shade(c, STEELR, rect(12, 0, 14, 4) + [(11, 1), (15, 1), (11, 2), (15, 2)]); dot(c, 13, 1, STEELR[3]); dot(c, 13, 3, STEELR[0]); F['ironwall_top'] = c; F['ironwall_top_bk'] = c.copy()
    # ---- Warmaster: a second banner on a pole at his back; gold edging on the cape
    a = canvas(); shade(a, WOODR := ['#2e1c10', '#5a3a22', '#8a6038', '#c08a58'], rect(19, 2, 19, 15)); shade(a, REDR, rect(20, 2, 23, 6)); shade(a, GOLDR, [(20, 7), (22, 7), (23, 5)]); shade(a, GOLDR, rect(6, 25, 6, 30) + rect(19, 25, 19, 30)); F['warmaster'] = a
    b = canvas(); shade(b, WOODR, rect(13, 0, 13, 14)); shade(b, REDR, rect(14, 0, 18, 5)); shade(b, GOLDR, [(14, 6), (16, 6), (18, 6), (17, 2)]); shade(b, GOLDR, rect(8, 31, 18, 31) + rect(8, 27, 8, 30) + rect(18, 27, 18, 30)); dots(b, [(10, 30), (13, 30), (16, 30)], GOLDR[3]); F['warmaster_bk'] = b
    # ---- Justicar: a winged crest on the helm
    c = canvas(); shade(c, BONER, [(x, y) for x in range(5, 10) for y in range(2, 7) if y >= 6 - (x - 5) + 1 - 1 and y <= 6] + [(x, y) for x in range(16, 21) for y in range(2, 7) if y >= (x - 16) + 2 - 1 and y <= 6]); dots(c, [(6, 4), (19, 4), (7, 3), (18, 3)], BONER[3]); dot(c, 13, 1, GOLDR[2]); F['justicar_top'] = c; F['justicar_top_bk'] = c.copy()
    # ---- Sunwarden: a sun disc on the breast; a brighter, wider halo
    a = canvas(); shade(a, GOLDR, oval(13, 18.5, 2.2, 2.2)); dots(a, [(13, 15), (13, 22), (10, 18), (16, 18), (11, 16), (15, 16), (11, 21), (15, 21)], GOLDR[3]); F['sunwarden'] = a
    b = canvas(); shade(b, GOLDR, oval(13, 20, 3.2, 3.2)); dots(b, [(13, 15), (13, 25), (8, 20), (18, 20), (10, 17), (16, 17), (10, 23), (16, 23)], GOLDR[3]); F['sunwarden_bk'] = b
    c = canvas(); shade(c, GOLDR, [(x, 0) for x in range(8, 19)] + [(7, 1), (19, 1)]); dots(c, [(10, 0), (13, 0), (16, 0)], GOLDR[3]); F['sunwarden_top'] = c; F['sunwarden_top_bk'] = c.copy()
    # ---- Bloodsworn: red war paint over the face and arms; a darker, tattered cape
    a = canvas(); dots(a, [(10, 7), (11, 8), (15, 7), (14, 8), (12, 9), (13, 9)], REDR[2]); dots(a, [(10, 8), (15, 8)], REDR[1]); dots(a, [(6, 18), (6, 19), (20, 18), (20, 19), (7, 20)], REDR[2]); dots(a, [(6, 26), (8, 28), (19, 27), (19, 29)], REDR[0]); F['bloodsworn'] = a
    b = canvas(); P = rect(8, 13, 18, 29) + [(x, 30) for x in range(8, 19) if x % 3] + [(x, 31) for x in range(8, 19) if x % 3 == 1]; shade(b, ['#200608', '#4a0c12', '#741820', '#a83a3a'], P); dots(b, [(10, 20), (14, 24), (16, 18)], '#200608'); F['bloodsworn_bk'] = b
    # ---- Wrathborn: horns curving up in ember
    c = canvas(); shade(c, ['#3a140a', '#7a2a12', '#c85a24', '#ffb060'], [(8, 6), (7, 5), (6, 4), (6, 3), (7, 2), (8, 1), (18, 6), (19, 5), (20, 4), (20, 3), (19, 2), (18, 1), (7, 6), (19, 6), (7, 4), (19, 4)]); dots(c, [(8, 1), (18, 1)], EMB[3]); F['wrathborn_top'] = c; F['wrathborn_top_bk'] = c.copy()
    # ---- Packlord: a wolf-pelt mantle (the head on the near shoulder); an antler crest
    a = canvas(); shade(a, GREYW, oval(13, 13.4, 6.8, 2) + oval(18.5, 13.6, 2.2, 1.6) + [(20, 14), (21, 14)]); dots(a, [(19, 13), (21, 14)], DARK[0]); dot(a, 18, 12, GREYW[3]); F['packlord'] = a
    b = canvas(); shade(b, GREYW, oval(13, 14, 7, 2.4) + rect(9, 15, 17, 22) + [(12, 23), (13, 23), (14, 23), (13, 24), (13, 25)]); dots(b, [(11, 18), (15, 19), (13, 21)], GREYW[0]); F['packlord_bk'] = b
    c = canvas(); shade(c, BONER, [(9, 5), (8, 4), (7, 3), (6, 2), (8, 2), (7, 1), (5, 1), (17, 5), (18, 4), (19, 3), (20, 2), (18, 2), (19, 1), (21, 1), (9, 4), (17, 4)]); F['packlord_top'] = c; F['packlord_top_bk'] = c.copy()
    # ---- Marksman: a long hooded cloak; a red-fletched quiver on the back
    a = canvas(); shade(a, NIGHT := ['#14241c', '#26402e', '#3e6448', '#6c9476'], rect(6, 14, 7, 31) + rect(19, 14, 20, 31)); dots(a, [(19, 9), (20, 10), (20, 11)], REDR[2]); dots(a, [(20, 9)], REDR[3]); F['marksman'] = a
    b = canvas(); shade(b, NIGHT, rect(7, 12, 19, 32)); shade(b, LEATHR, rect(15, 9, 17, 20)); dots(b, [(15, 8), (17, 8), (16, 7)], REDR[2]); dots(b, [(16, 8)], REDR[3]); F['marksman_bk'] = b
    c = canvas(); P = [(x, y) for (x, y) in oval(13, 6.5, 6, 6) if not (9 <= x <= 16 and 5 <= y <= 11)]; shade(c, NIGHT, P); F['marksman_top'] = c
    d = canvas(); shade(d, NIGHT, oval(13, 6.5, 6, 6) + rect(9, 11, 17, 13)); F['marksman_top_bk'] = d
    # ---- Nightblade: a cloth mask over the face (its knot behind)
    a = canvas(); shade(a, DARK, rect(9, 8, 17, 10)); dots(a, [(10, 9), (16, 9)], DARK[3]); F['nightblade'] = a
    b = canvas(); shade(b, DARK, rect(10, 8, 16, 9) + [(12, 10), (14, 10), (11, 11), (15, 11)]); F['nightblade_bk'] = b
    # ---- Phantom: a violet scarf, its two ends trailing (the afterimage is drawn as she moves, view/formfx.js)
    a = canvas(); shade(a, VIOL, oval(13, 12.8, 5, 1.5) + [(18, 13), (19, 14), (20, 15), (21, 16), (19, 15), (20, 16)]); F['phantom'] = a
    b = canvas(); shade(b, VIOL, oval(13, 12.8, 5.5, 1.6) + [(12, 14), (12, 15), (11, 16), (11, 17), (14, 14), (15, 15), (15, 16), (16, 17)]); F['phantom_bk'] = b
    # ---- Infernalist: a smouldering hem; a crown of embers
    a = canvas(); shade(a, ['#1e1410', '#3a2620', '#5a3a30', '#7a5446'], rect(8, 29, 18, 30)); dots(a, [(9, 31), (11, 31), (13, 31), (15, 31), (17, 31), (10, 30), (14, 30)], EMB[2]); dots(a, [(12, 31), (16, 31)], EMB[3]); F['infernalist'] = a
    b = canvas(); shade(b, ['#1e1410', '#3a2620', '#5a3a30', '#7a5446'], rect(8, 29, 18, 31)); dots(b, [(8, 32), (10, 32), (12, 32), (14, 32), (16, 32), (18, 32), (11, 31), (15, 31)], EMB[2]); F['infernalist_bk'] = b
    c = canvas(); shade(c, EMB, rect(9, 2, 17, 2) + [(9, 1), (11, 0), (13, 0), (15, 0), (17, 1), (11, 1), (13, 1), (15, 1)]); dots(c, [(11, 0), (13, 0), (15, 0)], '#fff6c0'); F['infernalist_top'] = c; F['infernalist_top_bk'] = c.copy()
    # ---- Rimecaller: a frost crown; icicles along the cape's edge
    a = canvas(); dots(a, [(6, 22), (6, 23), (6, 27), (6, 28), (6, 29), (20, 24), (20, 25), (20, 29), (20, 30)], ICE[2]); dots(a, [(6, 24), (6, 30), (20, 26), (20, 31)], ICE[3]); F['rimecaller'] = a
    b = canvas(); shade(b, ICE, rect(8, 31, 18, 31)); dots(b, [(9, 32), (9, 33), (11, 32), (13, 32), (13, 33), (13, 34), (15, 32), (17, 32), (17, 33)], ICE[3]); F['rimecaller_bk'] = b
    c = canvas(); shade(c, ICE, rect(9, 2, 17, 3) + [(9, 1), (10, 0), (12, 1), (13, 0), (14, 1), (16, 0), (17, 1), (13, -1 + 1)]); dots(c, [(10, 0), (13, 0), (16, 0)], ICE[3]); F['rimecaller_top'] = c; F['rimecaller_top_bk'] = c.copy()
    # ---- Starseer: a star-flecked veil from the head over the shoulders
    c = canvas(); P = [(x, y) for (x, y) in oval(13, 7, 6.5, 6.5) if not (9 <= x <= 16 and 4 <= y <= 11)] + rect(6, 11, 7, 17) + rect(19, 11, 20, 17); shade(c, NIGHT := ['#141634', '#262a5e', '#3e4690', '#7a82c8'], P); dots(c, [(7, 6), (19, 8), (6, 14), (20, 12), (8, 2)], '#fff6dc'); F['starseer_top'] = c
    d = canvas(); shade(d, NIGHT, oval(13, 7, 6.5, 6.5) + rect(7, 12, 19, 21)); dots(d, [(10, 4), (16, 6), (9, 15), (17, 13), (13, 18), (12, 9)], '#fff6dc'); F['starseer_top_bk'] = d
    # ---- Purifier: an iron censer smoking at the belt
    a = canvas(); dots(a, [(18, 21), (18, 22), (18, 23)], IRON[2]); shade(a, IRON, oval(18.5, 25.5, 1.8, 1.8)); dots(a, [(18, 24), (19, 26)], '#ffb060'); dot(a, 19, 23, '#c8c0b8'); F['purifier'] = a
    b = canvas(); dots(b, [(7, 21), (7, 22), (7, 23)], IRON[2]); shade(b, IRON, oval(7.5, 25.5, 1.8, 1.8)); F['purifier_bk'] = b
    # ---- Fiendbinder: short black horns with violet tips; violet chains of light at the wrists
    a = canvas(); dots(a, [(5, 20), (6, 21), (7, 20), (19, 20), (20, 21), (21, 20)], VIOL[3]); dots(a, [(6, 20), (20, 20)], VIOL[2]); F['fiendbinder'] = a
    b = canvas(); dots(b, [(5, 20), (6, 21), (7, 20), (19, 20), (20, 21), (21, 20)], VIOL[2]); F['fiendbinder_bk'] = b
    c = canvas(); shade(c, IRON, [(9, 3), (9, 2), (9, 1), (10, 3), (17, 3), (17, 2), (17, 1), (16, 3)]); dots(c, [(9, 0), (17, 0)], VIOL[3]); F['fiendbinder_top'] = c; F['fiendbinder_top_bk'] = c.copy()
    # ---- Blightblade: a ragged dark cowl
    c = canvas(); P = [(x, y) for (x, y) in oval(13, 6.5, 6.4, 6.2) if not (9 <= x <= 16 and 5 <= y <= 11)] + [(6, 12), (8, 13), (18, 13), (20, 12)]; shade(c, ['#101410', '#1e281c', '#32422c', '#566a48'], P); dots(c, [(7, 4), (19, 5)], GREENR[3]); F['blightblade_top'] = c
    d = canvas(); shade(d, ['#101410', '#1e281c', '#32422c', '#566a48'], oval(13, 6.5, 6.4, 6.2) + rect(8, 12, 18, 15) + [(8, 16), (10, 17), (12, 16), (14, 17), (16, 16), (18, 17)]); F['blightblade_top_bk'] = d
    # ---- Runesinger: a horned skald's helm (a rim and two short horns); a rune-cut drum on the back
    c = canvas(); shade(c, STEELR, rect(8, 3, 18, 4)); shade(c, BONER, [(7, 3), (6, 2), (6, 1), (19, 3), (20, 2), (20, 1)]); dots(c, [(10, 3), (13, 3), (16, 3)], GOLDR[2]); F['runesinger_top'] = c; F['runesinger_top_bk'] = c.copy()
    a = canvas(); shade(a, LEATHR, oval(20, 12, 2.2, 2.6)); dot(a, 20, 11, GOLDR[3]); F['runesinger'] = a
    b = canvas(); shade(b, LEATHR, oval(13, 19, 4.6, 4.6)); shade(b, BONER, oval(13, 19, 3, 3)); dots(b, [(12, 18), (14, 20), (13, 17), (12, 21)], '#6a4a20'); F['runesinger_bk'] = b
    # ---- Songweaver: a green-gold sash with a note brooch (the notes and the lute's glow are drawn as she plays, view/formfx.js)
    a = canvas(); shade(a, SONG, [(x, 14 + (x - 8)) for x in range(8, 19)] + [(x, 15 + (x - 8)) for x in range(8, 18)]); shade(a, GOLDR, [(11, 16), (11, 17), (12, 15), (12, 16)]); F['songweaver'] = a
    b = canvas(); shade(b, SONG, [(x, 14 + (18 - x)) for x in range(8, 19)] + [(x, 15 + (18 - x)) for x in range(9, 19)]); F['songweaver_bk'] = b
    for k, im in F.items():
        base = k.replace('_top', '').replace('_bk', '')
        name = 'pf_' + k
        put(name, im)
    globals()['_F319_FORMS'] = sorted(set(k.replace('_top', '').replace('_bk', '') for k in F))
_F319()
