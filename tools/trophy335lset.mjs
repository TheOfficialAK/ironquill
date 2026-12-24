/* A guild's worth of trophies for the trophy hall's checks and shots (iq-m5-335l): n trophies of every kind the game
   writes (masters of every grade from the sites, named monsters, great beasts of each tier, giants, laurels, Rift shards,
   legends, hunts), deterministic. R: sim/realm.js */
const LOOKS = ['gravecaller', 'boss', 'sentinel', 'fam:troll', 'fam:demon', 'fam:fey', 'fam:brood', 'fam:lurker', 'fam:giant', 'fam:crone', 'fam:construct', 'fam:wraith', 'fam:cultist', 'fam:beast', 'fam:undead'];
const BEASTS = [['greymaw', 'Greymaw', 'beast:wolf'], ['thornback', 'the Thornback', 'beast:boar'], ['rimehorn', 'the Rimehorn', 'beast:mammoth'], ['wealdfather', 'the Wealdfather', 'beast:treestag'], ['gryphon', 'the Fell Gryphon', 'beast:gryphon'], ['mirecoil', 'the Mirecoil', 'beast:serpent']];
export function makeTrophies(n, R){
  const out = [], sites = R.SITES.filter(s => s.grade <= 8 && !s.late); /* not the high dungeons: the same trophies as before them */ 
  let day = 20;
  for (let i = 0; out.length < n; i++){ const k = i % 10, look = LOOKS[i % LOOKS.length];
    if (k < 4 && i/10 < sites.length){ const s = sites[(i*7) % sites.length]; if (!out.some(t => t.site === s.id)){ out.push({site: s.id, name: `The head of a master, master of ${s.name}`, grade: s.grade, day: day++, look}); continue; } }
    if (k === 4 || k === 8 || k < 4){ out.push({site: 'named:Grisk ' + i, name: `Grisk the ${['Hungry', 'Pale', 'Cruel', 'Old', 'Red'][i % 5]} ${i}`, grade: 1 + i % 8, day: day++, named: true, fam: look.replace('fam:', '')}); continue; }
    if (k === 5){ const [b, nm, lk] = BEASTS[i % BEASTS.length]; out.push({site: 'beast:b' + i, name: `The head of ${nm}, brought down near Fenwick`, grade: 4 + i % 4, day: day++, look: lk, beast: b}); continue; }
    if (k === 6){ out.push(i % 20 === 6 ? {site: 'giant:x:' + i, name: 'A frost giant\'s head, from beyond the lair of the Howe', grade: 6, day: day++, look: 'fam:giant', giant: true}
      : {site: 'laurel:' + i, name: 'The Champion\'s Laurel, won by Wren', grade: 3 + i % 4, day: day++, look: 'laurel'}); continue; }
    if (k === 7){ out.push(i % 20 === 7 ? {site: 'rift' + i, name: `A shard of the Pale Rift ${i}`, grade: 5 + i % 5, day: day++, look: 'rift:shard'} : {site: 'legend:l' + i, name: `The head of the Barrow Hound, from a legend of Fenwick`, grade: 2 + i % 3, day: day++, named: true, fam: 'beast'}); continue; }
    out.push({site: 'hunt:' + i, name: 'A great boar, from the Long Hunt', grade: 3 + i % 3, day: day++, look: 'hunt:boar'}); }
  return out; }
