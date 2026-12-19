/* The legibility rules (part of the UI engine, src/view/uiengine.js): in plain body text every number stands out in a
   warm tint (counts, levels, gold, percentages, "Grade IV"), so the figures are found at a glance. Coloured text
   (names, warnings, rarities, damage numbers) is left as it is: its colour already says something. */
const BODY = {'#e8e2f2': '#ffd98a', '#cfc6e4': '#ffd98a', '#fff0d6': null, '#c4bed6': '#e6c47e', '#a39cba': '#d8b878', '#6f6888': '#b39a66'};      // (412: the muted lines raised to 4.5 to 1, the user 19 Dec "text colour"; their numbers' tints with them)
export const NUM_TINT = BODY;
const ROMAN = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;
const CACHE = new Map();
/* the joiner of a range: 12-18%, 12–18%, 12% to 18%, 3 – 5 (iq-m5-203) */
export const RANGE = /([0-9][0-9.,]*%?)(\s*(?:-|–|−)\s*|\s+to\s+)(?=[+\-−]?[0-9])/g;
/* the dash before position k ends a code (iq-m5-014, A1-2), not a number (12-18%): the token before it has a letter */
function codeBefore(str, k){ let j = k - 1; while (j >= 0 && /[A-Za-z0-9.,%]/.test(str[j])) j--; return /[A-Za-z]/.test(str.slice(j + 1, k)); }
/* which characters of str are part of a number: digits with their sign, separators and unit (+12%, 1,200, 3/4, x2),
   and roman numerals after "Grade"; never digits inside a word or code (m5, iq-m5-014) */
export function numMask(str){
  let m = CACHE.get(str); if (m !== undefined) return m;
  m = null; const n = str.length, isL = c => /[A-Za-z_]/.test(c), isD = c => c >= '0' && c <= '9';
  for (let i = 0; i < n; i++){
    if (!isD(str[i])) continue;
    const prev = i > 0 ? str[i - 1] : ' ';
    if (isL(prev) && prev !== 'x' && prev !== 'X') { while (i < n && (isD(str[i]) || isL(str[i]))) i++; continue; }      // part of a word: m5, A1
    if (prev === '-' && i > 1 && /[A-Za-z0-9]/.test(str[i - 2]) && codeBefore(str, i - 1)) { while (i < n && /[A-Za-z0-9-]/.test(str[i])) i++; continue; }   // a code: iq-m5-014 (12-18% is a range, iq-m5-203)
    let a = i, b = i;
    if (a > 0 && /[+\-−×x$]/.test(str[a - 1]) && !(a > 1 && isL(str[a - 2]))) a--;
    while (b < n && (isD(str[b]) || ((str[b] === ',' || str[b] === '.' || str[b] === '/' || str[b] === ':') && b + 1 < n && isD(str[b + 1])))) b++;
    if (b < n && (str[b] === '%' || str[b] === '×')) b++;
    else if (b < n && isL(str[b])){ const tail = /^[A-Za-z]+/.exec(str.slice(b))[0];
      if (/^(h|d|m|s|x|st|nd|rd|th)$/.test(tail)) b += tail.length; else { i = b + tail.length - 1; continue; } }     // 12h, 3x, 2nd count; 3D is a name
    m = m || new Uint8Array(n); for (let k = a; k < b; k++) m[k] = 1; i = b - 1;
  }
  // a range is one number (the user, 11 Nov: "+12-18%", "12% to 18%"): the joiner between two numbers takes their tint too
  if (m){ RANGE.lastIndex = 0; let q; while ((q = RANGE.exec(str))){ const a = q.index + q[1].length, b = a + q[2].length;
    if (m[a - 1] && m[b]) for (let k = a; k < b; k++) m[k] = 1; RANGE.lastIndex = b; } }
  // roman numerals after Grade / GRADE / Grades
  const re = /\b(Grades?|GRADES?)\s+([IVX]+)(?:\s*(?:to|-|–)\s*([IVX]+))?\b/g; let r;
  while ((r = re.exec(str))){ for (const [grp, off] of [[r[2], r.index + r[0].indexOf(r[2])], [r[3], r[3] ? r.index + r[0].lastIndexOf(r[3]) : 0]]) if (grp && ROMAN.test(grp)){ m = m || new Uint8Array(n); for (let k = off; k < off + grp.length; k++) m[k] = 1; } }
  if (CACHE.size > 4000) CACHE.clear(); CACHE.set(str, m); return m;
}
/* the tint for numbers in text of colour col, or null to leave it plain */
export function numTint(col){ return typeof col === 'string' ? BODY[col.toLowerCase()] || null : null; }
