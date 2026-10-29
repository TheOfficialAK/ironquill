/* The World Builder engine's rules (iq-m5-034): the realism every view shares. Where things go and what they may not
   do: trees never on roads and with room for their crowns, wells and fountains in squares and greens, hitching rails
   by inns and stables, graves in churchyards, lights spaced and lit on a schedule, a raided town's stalls and roofs
   burned until rebuilt, one nature table by country for every view (each view picks its own renderer), the districts
   the world names given a place in the city. No DOM: the sim reads them too. */

/* ------------------------------------------------------------------ reasons: the only way past a check */
/* A thing that must stand where the placer would refuse it names one of these; each lifts only the checks it lists
   (ground, taken, kept, road, reserved), never the bounds. An unknown reason is an error (src/world/place.js). */
export const REASONS = {
  gate: {lifts: ['taken'], text: 'a gate is walked through: a lychgate stands over the churchyard path it opens on'},
  structure: {lifts: ['kept'], text: 'part of the building itself (the hall\'s pillars, the high seat, the gate\'s braziers, the vault level\'s fittings), laid before the ways through it are kept'},
  centrepiece: {lifts: ['kept'], text: 'the heart of a room (the key\'s pedestal, the vault\'s chest) stands in its middle, even when the room is so small that its middle is also the way in'},
  loose: {lifts: ['taken', 'kept'], text: 'a small loose thing (a cluster of candles on the floor) set between the cells, on whatever floor is there'},
  dressing: {lifts: [], text: 'a dungeon\'s dressing, placed by its own corner rule'},
  setpiece: {lifts: ['reserved'], text: 'the set piece the clearing was kept for'},
  works: {lifts: ['reserved'], text: 'a work site on the ground kept for it'}
};

/* ------------------------------------------------------------------ countries */
/* the kind of country a place or a piece of road lies in (the scenes' word for it): snow, ash, fen, hills, field, wood */
export function countryOf(region, terrain, map){
  const snowy = region === 'frostspine' || terrain === 'peaks', ashy = region === 'cinder' || terrain === 'ash', fen = region === 'gloamfen' || terrain === 'marsh' || map === 'fen' || terrain === 'stilt';
  return snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : terrain === 'hills' ? 'hills' : region === 'heartland' ? 'field' : 'wood';
}
