/* A guild of its own in each new land (world-growth/bigger-map/plan.md; the White Downs first), founded the day the land
   opens, as the north's are (northrivals.js): made by makeRival on a stream of its own and given its name, ways, home and
   country (rivalhall.js COUNTRY). A young band: about as strong as the least of the guilds already about. */
import { rng, hashSeed } from './rng.js';
import { makeRival } from './rivals.js';
import { landOpen } from './newlands.js';
import { dayNo } from './realm.js';

export const LAND_GUILDS = [
  {key: 'downs', name: 'The Long Ditch', home: 'x_downs', country: 'downs', style: 'glory', leader: 'Hetty Wether', banner: {cols: ['#3e6a3a', '#f2eedc'], charge: 'stag'},
    text: 'The Long Ditch, a young guild of shepherds\' sons and daughters, keep a hall by Chalkminster on the White Downs.'},
  {key: 'sound', name: 'The Lantern Tide', home: 'x_port', country: 'sound', style: 'trader', leader: 'Moll Garboard', banner: {cols: ['#2a4a4e', '#e0b850'], charge: 'moon'},
    text: 'The Lantern Tide, a young guild of pilots\' and lightermen\'s children, keep a hall by the water at Hawsermouth on the Grey Sound.'},
  {key: 'meres', name: 'The Long Oar', home: 'x_mere', country: 'meres', style: 'builder', leader: 'Tobit Alder', banner: {cols: ['#1f4a3c', '#e8d49a'], charge: 'tower'},
    text: 'The Long Oar, a young guild of raftsmen\'s and ferrymen\'s children, keep a hall by the shore across from Alderstand in the Hundred Meres.'}];

export function landRivals(g){
  const R = g.realm; if (!R || !R.rivals) return;
  for (const D of LAND_GUILDS){ if (!landOpen(g, D.key) || (R.rivals.lands || {})[D.key]) continue;
    (R.rivals.lands || (R.rivals.lands = {}))[D.key] = 1;
    const mean = q => q.heroes.reduce((a, h) => a + h.lv, 0)/Math.max(1, q.heroes.length), lv = Math.max(8, Math.round(Math.min(40, ...R.rivals.list.filter(q => q.alive && q.heroes.length).map(mean))));
    const q = makeRival(R, rng(hashSeed('landguild', D.key, R.seed)), lv, dayNo(g));
    Object.assign(q, {name: D.name, leader: D.leader, style: D.style, home: D.home, country: D.country, banner: D.banner, landKey: D.key});
    R.rivals.list.push(q); (R.feed || (R.feed = [])).push({day: dayNo(g), text: D.text, rival: q.id, col: D.banner.cols[0]}); } }
