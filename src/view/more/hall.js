/* Twice the art: the hall zone's new 3D pieces (their data in src/world/more/hall.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut. */
export function hallModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, gore, R5, hh, K} = P;
  // the grand hearth: three cells of chimney breast against the wall (+y is its front), the fire in a deep arched mouth
  MODELS.grandhearth = () => { const s = [];
    s.push(box(.05, .0, 0, 2.95, .95, 1, 'dark'));                                                     // (heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm) the hearthstone, out into the room
    s.push(box(.1, .55, 1, .7, .95, 16, 'stone'), box(2.3, .55, 1, 2.9, .95, 16, 'stone'));               // the jambs
    s.push(box(.7, .62, 1, 2.3, .95, 14, 'soot', {noLine: true}));                                      // the mouth's back
    s.push(box(.0, .5, 16, 3, .98, 19, 'pale'), box(.15, .58, 19, 2.85, .98, 34, 'stone'), box(.35, .66, 34, 2.65, .98, 41, 'stone'));   // the hood and the breast to the beams
    s.push(box(1.25, .5, 22, 1.75, .58, 30, 'gold', {noLine: true}));                                      // the guild's shield on the hood
    for (const x of [.95, 2.05]) s.push(box(x - .05, .66, 1, x + .05, .78, 4, 'dark'));                  // firedogs
    s.push(rod([.95, .7, 3.5], [2.05, .74, 3.5], .07, 'wood'), rod([1, .78, 5], [2, .7, 5.5], .07, 'wood'));  // logs
    s.push(box(1.0, .66, 3, 2.0, .86, 9, 'fire', {noLine: true, noShadow: true}));                      // the fire
    s.push(box(.05, .0, 1, .35, .5, 7, 'stone'), box(2.65, .0, 1, 2.95, .5, 7, 'stone'));                 // the kerb's seats at each side
    return {w: 3, h: 1, solids: s}; };
}
