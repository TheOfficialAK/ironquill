/* Garden and field hedges (row 12 of the look over: strangers saw "blobby green boulders"): a clipped bank of small leaves
   with its sides leaning in and its shoulders rounded, a softly wavering top, twiggy stems in the shade at its foot, and
   along the run what years do to a hedge: new shoots over the top, may blossom that turns to haws, ivy, a stretch laid by
   the hedger (pleached stems, stakes and binders), a dog rose, a bramble, a thin place that shows the stems. Every length
   meets the next at one and the same height and depth, so a run has no seam; its ends are rounded and its corners closed.
   A look's bits, as a yard's boundary has them (view/bounds.js): 0-1 and 7 which of the eight looks, 2 and 3 the run
   starts or ends here, 4 a gate, 5 and 6 it runs on into a hedge crossing its start or its end. View only. */
export const HEDGE_LOOKS = ['clipped', 'overgrown', 'laid', 'thin', 'may', 'ivied', 'rose', 'bramble'];
export function hedgeProps(MODELS, MAT, P){ const {polyOf, box, rod, ell, R5, hh, K} = P, NL = {noLine: true}, LT = {noLine: true, noShadow: true};
  Object.assign(MAT, {
    hleaf: {r: R5('#98c05e', '#6f9d48', '#50803a', '#396430', '#254624'), tex: 'spray'}, hloose: {r: R5('#a6c464', '#7da04a', '#5a803a', '#416330', '#2a4625'), tex: 'spray'},
    hshoot: {r: R5('#bcd878', '#a0c45c', '#84aa4a', '#648a3c', '#42662c')}, hshade: {r: R5('#4a5a34', '#3b4a2c', '#2e3b26', '#232d20', '#191f19'), tex: 'soil'}, hstem: {r: R5('#a08a6c', '#84705a', '#665444', '#4a3c32', '#302722')},
    hbloom: {r: R5('#ffffff', '#f6f2ea', '#dcd8cc', '#b8b4a8', '#8a867c')}, hberry: {r: R5('#f08a6a', '#d8483a', '#aa2e2c', '#7a2022', '#501618')}, hrose: {r: R5('#ffe4ea', '#f4b0c4', '#d88aa4', '#aa6680', '#74445a')},
    hivy: {r: R5('#8cb070', '#5c8450', '#3e643e', '#2c4a32', '#1c3224'), tex: 'spray'}, hlitter: {r: R5('#a08258', '#846a46', '#685236', '#4e3c28', '#34281c'), tex: 'soil'}});
  const nrm = (n, p) => { const l = Math.hypot(...n), m = n.map(v => v/l); return [m[0], m[1], m[2], m[0]*p[0] + m[1]*p[1] + m[2]*p[2]]; };
  /* a length of the bank between two places a and b along it, each [x, top, half width, foot]: its sides lean in, its shoulders are taken off */
  const bank = (a, b, m, o) => { const dx = (b[0] - a[0])*K, s1 = (b[1] - a[1])/dx, s2 = (b[2] - a[2])*K/dx, s3 = (b[3] - a[3])/dx, B = .07, c = 2.2, X = a[0]*K, Y = .5*K, wa = a[2]*K, pl = [[1, 0, 0, b[0]*K], [-1, 0, 0, -X], nrm([-s1, 0, 1], [X, Y, a[1]]), nrm([s3, 0, -1], [X, Y, a[3]])];
    for (const s of [1, -1]){ pl.push(nrm([-s2, s, B], [X, Y + s*wa, a[3]]), nrm([-s2 - s1, s, 1], [X, Y + s*(wa - B*(a[1] - a[3]) - c), a[1]])); }
    const w = Math.max(a[2], b[2]); return polyOf(pl, [a[0], .5 - w, Math.min(a[3], b[3]), b[0], .5 + w, Math.max(a[1], b[1])], m, o); };
  const hedge = (v, H, W, tall) => { const own = v >= 256, k = own ? (v & 3) | (v >> 5 & 4) : [0, 1, 4, 5][v & 3], look = tall ? [0, 1, 0, 0, 4, 5, 0, 1][k] : k, h = (a, b) => hh(a, b, 700 + k + (tall ? 40 : 0)), s = [];
    const from = own && (v & 36) === 4, to = own && (v & 72) === 8, m = look === 1 || look === 2 || look === 7 ? 'hloose' : 'hleaf', wav = tall ? .5 : look === 1 || look === 7 ? 1.3 : .8, F = 2;
    /* the places its line is set by: the same where it meets the next length, its own between */
    const mid = [.3, .52, .74].map((x, i) => [x + (h(i, 1) - .5)*.06, H + (h(i, 2) - .5)*2*wav, W + (h(i, 3) - .5)*.035, F + (h(i, 4) - .5)*1.2]);
    if (look === 2) for (const q of mid){ q[3] = H*.52; q[1] -= .4; } if (look === 3){ mid[0][1] -= 1; mid[1] = [.5, H - 4.6, W*.7, 6.4]; mid[2][1] -= .4; }
    const end = (x, d) => [[x + d*.03, H*.5, W*.42, F + 2.4], [x + d*.09, H*.86, W*.8, F + .6]];
    const g = from && to ? .03 : .08, L = [...(from ? end(g, 1) : [[v & 32 && own ? -.3 : 0, H, W, F]]), ...mid, ...(to ? end(own && v & 16 ? .87 : 1 - g, -1).reverse() : [[v & 64 && own ? 1.3 : 1, H, W, F]])];
    const dots = look === 4 ? ['hbloom', tall ? .07 : .12] : look === 6 ? ['hrose', .06] : null, at = x => { for (let i = 1; i < L.length; i++) if (x <= L[i][0]){ const a = L[i - 1], b = L[i], t = (x - a[0])/(b[0] - a[0]); return a.map((q, j) => q + (b[j] - q)*t); } return L[L.length - 1]; }, x0 = L[0][0], x1 = L[L.length - 1][0], along = f => x0 + .04 + f*(x1 - x0 - .08);
    for (let i = 1; i < L.length; i++) s.push(bank(L[i - 1], L[i], 'hleaf', {leafy: 1, dots: i > 1 && i < L.length - 1 ? dots : null}));
    /* its foot: the dark under it, stems coming up out of it, dead leaves and a little grass */
    s.push(box(x0 + (from ? .08 : 0), .5 - W*.55, 0, x1 - (to ? .08 : 0), .5 + W*.55, look === 2 ? H*.6 : look === 3 ? 7 : 3.4, 'hshade', {leafy: 1}));
    const ns = look === 3 ? 7 : 5; for (let i = 0; i < ns; i++){ const x = along((i + .2 + h(i, 11)*.6)/ns), up = look === 2 ? .3 : (h(i, 12) - .5)*.1, z = look === 2 ? H*.68 : look === 3 && Math.abs(x - .5) < .2 ? 8 : 3.8; for (const y of [.5 + W*.72, .5 - W*.6]) if (y > .5 || look === 3) s.push(rod([x, y, 0], [Math.min(x1 - .02, x + up), y - .01, z], look === 2 ? .95 : .6, 'hstem', NL)); }
    for (let i = 0; i < 4; i++){ const x = along(h(i, 21)), y = .5 + (h(i, 22) < .7 ? 1 : -1)*(W + .03 + h(i, 23)*.05); if (i < 2) s.push(ell(x, y, 0, .1 + h(i, 24)*.07, .05, .7, 'hlitter', LT)); else s.push(rod([x, y, 0], [x + (h(i, 25) - .5)*.08, y, 1.8 + h(i, 26)*2], .5, 'grass', LT)); }
    /* the clipped face is never flat: sprigs standing a little out of it, along the top and down the side */
    const nt = tall ? 5 : look === 1 || look === 7 ? 9 : 6; for (let i = 0; i < nt; i++){ const x = along((i + h(i, 31))/nt), q = at(x), r = .045 + h(i, 32)*(look === 1 ? .06 : .035); s.push(ell(x, .5 + (h(i, 33) - .5)*q[2]*1.1, q[1] - .1, r, r, .8 + h(i, 34)*(look === 1 ? 1.6 : .7), m, {leafy: 1, dots})); }
    for (let i = 0; i < 5; i++){ const x = along((i + h(i, 41))/5), q = at(x), z = q[3] + 1.5 + h(i, 42)*(q[1] - q[3] - 5); for (const d of [1, -1]) if (d > 0 && i < 4 || i === 4) s.push(ell(x, .5 + d*(q[2] - .012 - .0035*(z - q[3])), z, .07 + h(i, 43)*.04, .035, 1.3 + h(i, 44)*.9, m, {noLine: true, dots})); }
    const nsh = tall ? 2 : [2, 8, 2, 3, 1, 1, 3, 5][look]; for (let i = 0; i < nsh; i++){ const x = along(h(i, 51)), q = at(x), y = .5 + (h(i, 52) - .5)*q[2]*1.3, z = q[1] - .5; s.push(rod([x, y, z], [x + (h(i, 53) - .5)*.09, y + (h(i, 54) - .5)*.05, z + 1.8 + h(i, 55)*(look === 1 ? 3 : 1.7)], .5, 'hshoot', LT)); }
    if (look === 2){ for (const x of [.24, .76]) s.push(rod([x, .5 + W*.66, 0], [x + .01, .5 + W*.5, H + 2.2], .85, 'wood')); for (let i = 0; i < 4; i++){ const a = x0 + (x1 - x0)*i/4, b = x0 + (x1 - x0)*(i + 1)/4, d = i & 1 ? .03 : -.03; s.push(rod([a, .5 + W*.62 - d, H - .3], [b, .5 + W*.62 + d, H - .3], .6, 'osier', NL)); } }
    if (look === 3) s.push(rod([.32, .5 + W*.5, 7], [.7, .5 + W*.7, 4], .7, 'grey', NL), rod([.4, .5 - W*.2, 4], [.46, .5, H - 1.6], .6, 'hstem', NL), rod([.6, .5, 4], [.55, .5 + .06, H - 2.4], .6, 'hstem', NL));
    if (look === 5) for (let i = 0; i < 9; i++){ const f = h(i, 61), x = .3 + (h(i, 62) - .5)*(.16 + f*.42) + .12, q = at(Math.max(x0 + .06, Math.min(x1 - .06, x))), z = 2 + f*(q[1] - 2.5); s.push(ell(q[0], .5 + q[2] - .0035*(z - q[3]), z, .085, .04, 1.7, 'hivy', NL)); }
    if (look === 6 || look === 7) for (let i = 0; i < 3; i++){ const x = along(.15 + i*.3 + h(i, 71)*.12), q = at(x), d = h(i, 72) < .5 ? .16 : -.16, y = .5 + q[2]*.6, a = [x, y, q[1] - .6], b = [x + d*.7, y + .13, q[1] + .8 - i*.4], e = [x + d*1.3, y + .24, look === 7 ? 1.4 + h(i, 73)*3 : 6 + h(i, 73)*2.5], c = look === 7 ? 'hstem' : 'hshoot';
        for (const p of [b, e]) p[0] = Math.max(x0 + .03, Math.min(x1 - .03, p[0])); s.push(rod(a, b, .5, c, LT), rod(b, e, .5, c, LT)); for (const [t, j] of [[.3, 0], [.75, 1]]) s.push(ell(b[0] + (e[0] - b[0])*t, b[1] + (e[1] - b[1])*t, b[2] + (e[2] - b[2])*t, .055, .04, 1.1, m, Object.assign({dots: look === 6 ? ['hrose', .45] : ['cpurple', .3]}, LT))); }
    return {w: 1, h: 1, solids: s}; };
  MODELS.hedge = v => hedge(v, 13, .225, false); MODELS.hedgetall = v => hedge(v, 20, .25, true); }
