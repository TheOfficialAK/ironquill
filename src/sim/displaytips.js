/* The tips for the pick of a shop on show, asking a hero to buy, and the people of the Guild Quarter (iq-m5-143): kept in
   a file of their own with no imports, so the glossary (view/tips.js) reads them without pulling in the services */
export const DISPLAY_TIPS = {
  hallPeople: {title: 'The people of the Quarter', what: 'Everyone at the Guild Quarter has a name: the Steward, the staff, the household, the gate wardens, a trainer or a visiting guild. They live a day there: work, meals together, their own time, sleep. A small tag over someone means they are not of the guild: another guild\'s name in its banner\'s colour, or what a hired hand is (a mason, a trainer).',
    forWhat: 'Seeing who keeps the hall going, what they are about, and who is only visiting.',
    how: 'Tap someone in the Quarter. When they are doing something worth seeing (at their books or a wounded hero, on an order, at a meal or their own time) a card says who they are and what they are doing; otherwise their name shows.'},
  campGuard: {title: 'The camp\'s guards', what: 'Two guards in the guild\'s livery keep the forward camp: one at the gate by the standard, one walking the fence, a lantern at night. By day they change over now and then; at night they keep watch and never sleep.',
    forWhat: 'Seeing the camp kept, and who comes and goes through its gate.',
    how: 'They come with every forward camp. Tap one in the camp\'s scene: a card says who they are and what they are doing.'},
  notable: {title: 'On show', what: 'The best of a shop\'s shelf this week, set out on a plinth, a stand or in a glazed case by the door, and on a table in front of the shop on a market day: anything rare or better, else the shop\'s best piece.',
    forWhat: 'Seeing at a glance what is worth having in a town, and having one of the Company buy it.',
    how: 'Shops that sell gear show theirs: a merchant, an armourer, the great forge, a trading post. Open the shop\'s sheet (SERVICES in the town): the pieces on show are at the top. New stock comes in every few days, and the show changes with it.'},
  askBuy: {title: 'Ask a hero to buy', what: 'One of the Company buys a piece for themselves with the guild\'s gold and puts it on at once, marked chosen by you: it stays on until something better comes in.',
    forWhat: 'Choosing who gets the town\'s best piece yourself, rather than leaving it to whoever it suits most.',
    how: 'In person, while the Company is in that town: tap ASK and the hero\'s name under a piece on show. Only someone who can use it, with the gold, never below the Charter\'s reserve. If they cannot wear it now it rides in the pack, kept for them.'}};
