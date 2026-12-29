/* Nobody walks out past raiders (29 Dec, Alastair: "heroes walking past raiders when leaving lol"). From two hours before a
   raid the guild knows of until the last of it is over the gate is shut to those setting out: they wait inside and leave
   when it is done, their pick, quest or contract kept as it was. Two hours is longer than anyone takes down the drive, so none
   of ours is on it when the raiders come. Whoever is out already carries on; nobody is called home by this. */
export const SHUT = {before: 2*75, why: 'kept inside: raiders at the gate', soon: 'kept inside: raiders are nearly here'};
export const gateShut = g => { const R = g.realm && g.realm.raids; return !!(R && (R.live || R.plan && R.plan.at != null && R.plan.at - (g.clock || 0) < SHUT.before)); };
export const shutWhy = g => !gateShut(g) ? null : g.realm.raids.live ? SHUT.why : SHUT.soon;
