/* Alastair takes to his bed (27 Dec, the user: "Alastair lies in bed to recover after falling back. he doesn't get downed the
   same way"): badly hurt in a battle he leaves it on his own feet (sim/run.js emLeave, sim/war.js), is brought home by the
   roads when it was fought away from the hall, and keeps to his own bed for about as long as a hero struck down in a raid
   takes to mend, shorter with a better infirmary (view/hallmap.js famJob). Until he is up again he joins no battle and no
   foe is the stronger for him (sim/emeritus.js emJoins). No dice. State: g.realm.emeritus.bed = {from, until} */
import { DAY, HOUR, dayNo } from './realm.js';
import { pathBetween, legHours } from './company.js';
import { roomT } from './wreck.js';
import { FAMILY, familyHome } from './alastair.js';

export const REST = {days: .75, ward: [1, .8, .65, .5, .45, .4], home: 48};      // in bed with no infirmary (days); what each tier of it leaves of that; the longest way home (hours)
const feed = (g, text, o) => { const F = g.realm.feed || (g.realm.feed = []); F.push(Object.assign({day: dayNo(g), text, emeritus: true}, o)); if (F.length > 80) F.splice(0, F.length - 80); };
export function emToBed(g, place){
  if (!familyHome(g)) return null; const E = g.realm.emeritus || (g.realm.emeritus = {}), t = g.clock || 0;
  const path = place && place !== 'hall' ? pathBetween(place, 'hall', g) : null, way = path ? Math.min(REST.home, legHours(g, path)) : 0;
  E.bed = {from: t + way*HOUR, until: t + way*HOUR + REST.days*DAY*REST.ward[roomT(g, 'infirmary')]};
  feed(g, `${FAMILY.alastair.name} was badly hurt and left the fight on his own feet. ${way ? 'He is brought home to his own bed' : 'He is in his own bed'} and joins no battle until he is up again.`, {bad: true});
  return E.bed; }
/* hourly (sim/vault.js raidHour): up again */
export function emRise(g){ const E = g.realm && g.realm.emeritus; if (!E || !E.bed || E.bed.until > (g.clock || 0)) return; E.bed = null;
  feed(g, `${FAMILY.alastair.name} is up from his bed and about again.`, {good: true}); }
