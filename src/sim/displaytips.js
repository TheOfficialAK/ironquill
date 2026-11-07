/* The tips for the pick of a shop on show, asking a hero to buy, and the people of the Guild Quarter (iq-m5-143): kept in
   a file of their own with no imports, so the glossary (view/tips.js) reads them without pulling in the services */
export const DISPLAY_TIPS = {
  hallPeople: {title: 'The people of the Quarter', what: 'Everyone who works at the Guild Quarter has a name: the Steward Osric, the smith, the cook, the healers and nurses, the gate wardens, the household\'s helpers, a trainer staying the week, and now and then people of another guild calling.',
    forWhat: 'Seeing who keeps the hall going and what they are about.',
    how: 'Tap someone in the Quarter. When they are doing something worth seeing (the Steward at his books, a nurse tending a wounded hero, the smith on an order, a trainer, a visitor on their errand) a card says who they are, what they do and what they are doing now, with NEXT PERSON; otherwise their name shows over them for a moment.'},
  notable: {title: 'On show', what: 'The best of a shop\'s shelf this week, set out on a plinth, a stand or in a glazed case by the door, and on a table in front of the shop on a market day: anything rare or better, else the shop\'s best piece.',
    forWhat: 'Seeing at a glance what is worth having in a town, and having one of the Company buy it.',
    how: 'Shops that sell gear show theirs: a merchant, an armourer, the great forge, a trading post. Open the shop\'s sheet (SERVICES in the town): the pieces on show are at the top. New stock comes in every few days, and the show changes with it.'},
  askBuy: {title: 'Ask a hero to buy', what: 'One of the Company buys a piece for themselves with the guild\'s gold and puts it on at once, marked chosen by you so the Steward never swaps it.',
    forWhat: 'Choosing who gets the town\'s best piece yourself, rather than leaving it to whoever it suits most.',
    how: 'In person only: while the Company is in that town, tap ASK and the hero\'s name under a piece on show. Only someone who can use it, only with the gold, and never below the reserve the Charter keeps. If the pack\'s hands are full it rides in the pack, kept for them.'}};
