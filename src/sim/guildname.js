/* The guild's name everywhere (iq-m5-066e; the user, 1 Nov: "Make sure any changes to guild names changes across all
   conversations text and dialogue"). Text that names the player's guild never bakes the name in: it carries a mark that
   is filled with the guild's name as it stands when the text is drawn (gfx/font.js text, wrap, textWidth; draw.js big).
   So a feed line, a wall post, a deed, a rival's memory, a trophy, an item or a line of dialogue written under one
   name reads with the new name the moment the guild is renamed, and nothing in the save has to be rewritten.
     «G»   the guild's name as the player wrote it ("the «G»" never doubles an article: "the Silver Hand" for "The
           Silver Hand"; "«G»'s" is "Wolves'" for a name ending in s; all in capitals in a line that is)
           called to after a comma, the bare name ("Road's closed, Silver Hand."); mid-sentence "the Silver Hand"
     «g»   the name in lower case (the wall's chatty voices), «g^» the same with a capital first letter
   What is not the guild keeps its own words: the game's title ("How Ironquill plays"), Oswin Ironquill (the founder, a
   person) and his quill mark. The simulation never reads the name (no random stream, no outcome), so a rename changes
   nothing but words. Saves from before (iq-m5-066e) are swept once by tokenise: the name they baked in becomes the mark. */
export const GT = '«G»', GTL = '«g»', GTC = '«g^»';
export const DEFAULT_NAME = 'Ironquill';
/* the name now (set by main.js on load and on a rename; the tools set it for the guild they play) */
export const GUILD_NAME = {v: DEFAULT_NAME};
export const setGuildName = n => { GUILD_NAME.v = String(n || DEFAULT_NAME); };
const isPlain = o => o && typeof o === 'object' && (Array.isArray(o) || Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
/* a line with the guild's name filled in (strings without a mark come back as they are, the same object) */
export function fillGuild(s, name){
  if (typeof s !== 'string' || s.indexOf('«') < 0) return s;
  const n = String(name || GUILD_NAME.v || DEFAULT_NAME).trim() || DEFAULT_NAME, bare = /^the\s+/i.test(n) ? n.replace(/^the\s+/i, '') : n;
  const caps = !/[a-z]/.test(s.replace(/«[^»]*»/g, '')) && /[A-Z]/.test(s.replace(/«[^»]*»/g, ''));
  const up = v => caps ? v.toUpperCase() : v, poss = v => /s$/i.test(v) ? v + "'" : v + "'s";
  return s.replace(/\b(the|The|THE) «G»('s)?/g, (m, a, p) => a + ' ' + up(p ? poss(bare) : bare))
    .replace(/«G»'s/g, () => up(poss(n)))
    .replace(/(, )«G»/g, (m, c) => c + up(bare))      // called to ("Road's closed, Silver Hand.")
    .replace(/([a-z] )«G»/g, (m, c) => c + up(bare === n ? n : 'the ' + bare))      // mid-sentence: "with the Silver Hand"
    .replace(/«G»/g, () => up(n))
    .replace(/\b(the|The|teh) «g»/g, (m, a) => a + ' ' + bare.toLowerCase())      // (the wall's voice: "the «g» hall" never "the the ...")
    .replace(/«g\^»/g, () => { const l = n.toLowerCase(); return l.charAt(0).toUpperCase() + l.slice(1); })
    .replace(/«g»/g, () => n.toLowerCase());
}
/* the name as a plain word for sim code that must hand one over (a mark, never the name: see above) */
export const guildMark = () => GT;
/* a save from before the mark: every line that baked the guild's name in (the feed, the wall, the journal, deeds, rivals'
   memories, trophies, items' names, auction results...) gets the mark instead. The guild's own name field, people's names
   and Oswin Ironquill are left alone. Returns how many strings changed */
const SKIP_KEYS = new Set(['name']);      // a record's own name (the guild's, a hero's, a rival's) is never a line about the guild
export function tokenise(g, name){
  const nm = String(name || '').trim(); if (!nm || nm.length < 3) return 0; let n = 0;
  const esc = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), low = nm.toLowerCase(), up = nm.toUpperCase();
  const reExact = new RegExp('(?<!Oswin )(?<!OSWIN )\\b' + esc + '\\b', 'g'), reLow = low !== nm ? new RegExp('\\b' + low.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g') : null,
    reUp = up !== nm ? new RegExp('(?<!OSWIN )\\b' + up.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g') : null;
  const str = s => { if (s.indexOf(nm) < 0 && !(reLow && s.indexOf(low) >= 0) && !(reUp && s.indexOf(up) >= 0)) return s; let t = s.replace(reExact, GT);
    if (reUp) t = t.replace(reUp, GT); if (reLow) t = t.replace(reLow, GTL);      // (a lower-case name was the wall's chatty voice: it stays lower case)
    if (t !== s) n++; return t; };
  const walk = (v, key) => { if (typeof v === 'string') return SKIP_KEYS.has(key) && v === nm ? v : str(v); if (!isPlain(v)) return v;
    if (Array.isArray(v)){ for (let i = 0; i < v.length; i++) v[i] = walk(v[i], key); return v; }
    for (const k of Object.keys(v)){ if (v === g && k === 'name') continue; v[k] = walk(v[k], k); }
    return v; };
  walk(g, null); return n;
}
/* the guild renamed: the name and the words drawn from it; a sweep for anything still baked in (an old save) */
export function renameGuild(g, to){
  const v = String(to || '').trim(); if (!v || v === g.name) return false; const from = g.name || DEFAULT_NAME;
  tokenise(g, from); g.name = v; setGuildName(v); return true;
}
