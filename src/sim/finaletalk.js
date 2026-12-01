/* What the founders say at their table in the finale (R10, FN-U1, beat 6). The lines are private, like all talk (the
   user's rule Natural talk): counts and kinds only in docs, reports and commits. One line each, by who is at the table;
   a seat 5 or 6 by their calling's kin. */
export const TABLE_SAY = {
  Brann: 'To Oswin, who started this. And to all of you, who would not let it end.',
  Wren: 'I counted the roads once. Lost count somewhere past the river. Glad I did.',
  Odrin: 'Every book I own says a guild like this should not exist. I shall have to write a new one.',
  Brynja: 'Drink! Then sleep. Then we find something bigger to hit.'};
export const SEAT_SAY = {front: 'I came for the wage. I stayed for this table.', heal: 'Not one of us left behind. That is the whole of it.', other: 'Whatever comes up out of that gate, I want to be there.'};
export function tableLine(name, cls){ const first = String(name || '').split(' ')[0]; if (TABLE_SAY[first]) return TABLE_SAY[first];
  return cls === 'cleric' || cls === 'paladin' || cls === 'bard' ? SEAT_SAY.heal : cls === 'knight' || cls === 'berserker' ? SEAT_SAY.front : SEAT_SAY.other; }
