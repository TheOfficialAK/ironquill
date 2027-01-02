/* A sight's own blocks on its card and in the quest book (sim/sightasks.js): who asks for the guild there, and SEND THE
   COMPANY, green and taken back until it is there (sim/takeback.js). View only. */
import { sendToSight, sightBack } from '../sim/takeback.js';
import { bound, sendWhy, leftBehind } from '../sim/sightasks.js';
import { backBlock } from './takeback.js';

const GREEN = '#8fd46a', AMBER = '#ffb070', FAINT = '#a2a8b4';
export function sendBlocks(h, g, x, w, S){ const G = h.guild, U = sightBack(G, S), at = bound(G, S);
  if (U) return [backBlock(h, g, x, w, 'THE COMPANY IS SENT', U, 'The Company goes on as it was.', 'sights')];
  if (at) return [h.tb(g, at === 'there' ? 'The Company is here now.' : 'The Company is on its way here, by the Steward\'s word.', x + 10, w - 20, GREEN, 4, 'sights')];
  const why = sendWhy(G, S), out = [{h: 28, draw: by => { h.button(g, x + 10, by, w - 20, 'SEND THE COMPANY', null, why ? FAINT : null); const z = h.hits[h.hits.length - 1]; z.tip = 'sights';
    z.fn = () => { const r = sendToSight(G, S); h.note = {text: r || `The Company goes to ${S.name.replace(/^The /, 'the ')}.`, t: 0}; if (!r && h.onGuild) h.onGuild(); }; }}];
  const left = why || leftBehind(G); if (left) out.push(h.tb(g, left, x + 10, w - 20, AMBER, 4, 'sights')); return out; }
