/* The fight affixes, seen (iq-m5-170, the equipment spec's 4A: "ten new affixes that act in the fight and show when
   they do"). The fight leaves an 'afx' event when one acts (sim/run.js cue: at most one of a kind a hero about a
   second): a finisher's killing blow lands with a sharper spark; a bleeding blow leaves red drips on the foe, a
   searing one small flames, a chilling one frost and a pale ring at its feet, for as long as each lasts on the foe
   (f.bleedT, f.searT, f.chillT); shoulder to shoulder draws a faint link between the two heroes; a second wind a green
   breath rising round the hero; a skill-tied skill a small gold ring as it is cast. View only: nothing here touches the
   fight, and the drawing's own flicker comes from the clock. Small pixel marks in the game's look: hue-shifted ramps,
   no black, lit sides up. */
export const AFX_LIFE = {fin: .42, bleed: .5, sear: .5, chill: .6, link: .9, wind: 1.5, skill: .7};
/* an 'afx' event into the view's effects (view/world.js ingest) */
export function affixIngest(e, fx){ if (e.type !== 'afx') return false;
  if (fx.filter(f => f.k === 'afx').length > 24) return true;      // (a busy fight: never a pile of cues)
  fx.push({k: 'afx', a: e.k, id: e.id, fid: e.fid, to: e.to, x: e.x, y: e.y, t: 0, life: AFX_LIFE[e.k] || .6, seed: (e.id || 1)*7.31 + (e.fid || 0)*3.17}); return true; }
const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
/* one cue, drawn where it happened or on whoever it is on (LPOS: a unit's drawn place) */
export function drawAffixFx(g, f, S, run, LPOS){
  const k = f.t / f.life, unit = id => run.heroes.find(h => h.id === id) || run.foes.find(o => o.id === id), at = id => { const u = unit(id); return u ? S(...LPOS(u)) : null; };
  if (f.a === 'fin'){ const p = at(f.fid) || S(f.x, f.y), x = p[0], y = p[1] - 12, r = 3 + Math.round(9*Math.min(1, k*2.5)), a = 1 - k;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    for (let i = -r; i <= r; i++){ const w = Math.abs(i) < 2 ? 2 : 1, c = Math.abs(i) < r*.4 ? '#fffbe8' : Math.abs(i) < r*.75 ? '#ffe08a' : '#c8962a'; px(g, c, x + i, y, 1, w); px(g, c, x, y + i*.6, w, 1); }
    for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let i = 2; i < r*.55; i++) px(g, '#f2c55e', x + dx*i, y + dy*i*.6);
    g.restore(); return; }
  if (f.a === 'link'){ const a = at(f.id), b = at(f.to); if (!a || !b) return; const al = .42*Math.sin(Math.PI*k);
    g.save(); g.globalAlpha = al; const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])/3));
    for (let i = 1; i < n; i++){ const t = i/n, x = a[0] + (b[0] - a[0])*t, y = a[1] - 9 + (b[1] - a[1])*t - Math.sin(Math.PI*t)*3; px(g, i % 2 ? '#a8d0ff' : '#e0f0ff', x, y); }
    g.restore(); return; }
  if (f.a === 'wind'){ const p = at(f.id); if (!p) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++){ const ph = (k + i/7) % 1, ang = f.seed + i*.9, rx = Math.cos(ang)*(6 + 3*ph), y = p[1] - 4 - ph*24; g.globalAlpha = (1 - ph)*(1 - k*.6)*.9;
      px(g, ph < .4 ? '#d8ffc0' : '#8fd46a', p[0] + rx, y, 1, 2); if (i % 3 === 0) px(g, '#4aa84a', p[0] + rx + (rx > 0 ? 1 : -1), y + 2); }
    g.globalAlpha = .28*(1 - k); g.strokeStyle = '#8fd46a'; g.lineWidth = 1; g.beginPath(); g.ellipse(p[0], p[1] - 2, 9 + 4*k, 4 + 2*k, 0, 0, 7); g.stroke(); g.restore(); return; }
  if (f.a === 'skill'){ const p = at(f.id); if (!p) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6*(1 - k);
    const r = 7 + 9*k; for (let i = 0; i < 16; i++){ const a = i/16*6.283 + f.seed; px(g, i % 4 ? '#f2c55e' : '#fff2bc', p[0] + Math.cos(a)*r, p[1] - 2 + Math.sin(a)*r*.5); } g.restore(); return; }
  // a proc's first flash on the foe: a few pixels of its kind
  const p = at(f.fid) || S(f.x, f.y), C = f.a === 'bleed' ? ['#ff9a8a', '#c83a3a', '#6a1e22'] : f.a === 'sear' ? ['#ffe08a', '#f39a48', '#b0582a'] : ['#e0f0ff', '#a8d0ff', '#4a7ad0'];
  g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 6; i++){ const a = f.seed + i*1.05, d = 3 + k*8; px(g, C[i % 3], p[0] + Math.cos(a)*d, p[1] - 12 + Math.sin(a)*d*.6, 1, 1); } g.restore();
}
/* what lasts on a foe while it lasts: red drips, small flames, frost and a pale ring (drawn each frame over the units) */
export function drawAffixMarks(g, run, S, LPOS, now){
  for (const f of run.foes){ if (!f.alive) continue; const b = f.bleedT > run.t, s = f.searT > run.t, c = f.chillT > run.t; if (!b && !s && !c) continue;
    const [x, y] = S(...LPOS(f)), big = f.kit || f.boss ? 1.6 : 1, top = y - 22*big, sd = (f.id || 1)*1.37;
    if (c){ g.save(); g.globalAlpha = .32; g.strokeStyle = '#a8d0ff'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 8*big, 4*big, 0, 0, 7); g.stroke(); g.globalAlpha = .9;
      for (let i = 0; i < 4; i++){ const tw = Math.sin(now*3 + i*1.7 + sd) > .2; if (tw) px(g, i % 2 ? '#e0f0ff' : '#a8d0ff', x - 6*big + i*4*big, top + 6 + (i % 2)*5); } g.restore(); }
    if (b){ for (let i = 0; i < 3; i++){ const ph = (now*.9 + i/3 + sd) % 1, dx = (i - 1)*3*big; px(g, ph < .15 ? '#ff9a8a' : '#c83a3a', x + dx, top + 8 + ph*16*big, 1, 2); } }
    if (s){ g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++){ const ph = (now*1.6 + i/4 + sd) % 1, dx = (i - 1.5)*3*big;
      g.globalAlpha = 1 - ph; px(g, ph < .3 ? '#ffe08a' : '#f39a48', x + dx + Math.sin(now*9 + i)*.6, y - 6*big - ph*14*big); } g.restore(); }
  }
}
