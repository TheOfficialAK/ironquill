/* The tips for the pick of a shop on show, asking a hero to buy, and the people of the Guild Quarter (iq-m5-143): kept in
   a file of their own with no imports, so the glossary (view/tips.js) reads them without pulling in the services */
export const DISPLAY_TIPS = {
  hallPeople: {title: 'The people of the Quarter', what: 'Everyone who works at the Guild Quarter has a name: Osric the Steward, the smith, the cook, the healers, the gate wardens, the household, a trainer staying the week, and now and then people of another guild calling. They live a day there: at work by their trade and hour, at meals together, at their own time as each likes it (a walk, cards, a pipe, fishing at the pond, a chat), asleep at night.',
    forWhat: 'Seeing who keeps the hall going and what they are about.',
    how: 'Tap someone in the Quarter. When they are doing something worth seeing (the Steward at his books, a nurse with a wounded hero, the smith on an order, a visitor, anyone at a meal or at their own time) a card says who they are and what they are doing; otherwise their name shows.'},
  notable: {title: 'On show', what: 'The best of a shop\'s shelf this week, set out on a plinth, a stand or in a glazed case by the door, and on a table in front of the shop on a market day: anything rare or better, else the shop\'s best piece.',
    forWhat: 'Seeing at a glance what is worth having in a town, and having one of the Company buy it.',
    how: 'Shops that sell gear show theirs: a merchant, an armourer, the great forge, a trading post. Open the shop\'s sheet (SERVICES in the town): the pieces on show are at the top. New stock comes in every few days, and the show changes with it.'},
  askBuy: {title: 'Ask a hero to buy', what: 'One of the Company buys a piece for themselves with the guild\'s gold and puts it on at once, marked chosen by you so the Steward never swaps it.',
    forWhat: 'Choosing who gets the town\'s best piece yourself, rather than leaving it to whoever it suits most.',
    how: 'In person, while the Company is in that town: tap ASK and the hero\'s name under a piece on show. Only someone who can use it, with the gold, never below the Charter\'s reserve. If they cannot wear it now it rides in the pack, kept for them.'}};
