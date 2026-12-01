// R10b, buildings redesigned: the design's mockups are the game's own models now (src/view/rangeart.js); this keeps
// tools/bldmock.cjs drawing them as the design did, registered on the props' ray-caster under their own names.
import { rangeModels } from '../../src/view/rangeart.js';
export { COUNTRIES, KINDS } from '../../src/view/rangeart.js';
export function mockModels(MODELS, P){ const build = rangeModels(P);
  return (kind, land, o, w, d, v = 0) => { const id = `mk_${kind}_${land}_${o}_${w}x${d}_${v}`;
    if (!MODELS[id]) MODELS[id] = () => ({w: Math.ceil(w + 1), h: Math.ceil(d + 3), solids: build(kind, land, o, w, d, {v, st: 2}).solids}); return id; }; }
