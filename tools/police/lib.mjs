// Shared helpers for the Audit & Logic Policing Engine (tools/police.mjs).
import fs from 'fs';
import path from 'path';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const SEV = {error: 0, warn: 1, info: 2, idea: 3};
/* a finding: sev error (a bug the player can meet) | warn (wrong, inconsistent or against a standing rule) | info (worth a look) */
export const F = (sev, area, text, where, fix) => ({sev, area, text, where: where || '', fix: fix || ''});
export function srcFiles(dir = 'src'){
  const out = []; const walk = d => { for (const n of fs.readdirSync(path.join(ROOT, d))){ const p = path.join(d, n), st = fs.statSync(path.join(ROOT, p)); if (st.isDirectory()) walk(p); else if (/\.js$/.test(n)) out.push(p); } };
  walk(dir); return out.sort(); }
export const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
/* every quoted string literal in a source file, with its line: [{s, line, q}] (template literals keep their ${...}) */
export function literals(src){
  const out = []; let i = 0, line = 1; const n = src.length;
  while (i < n){ const c = src[i];
    if (c === '\n'){ line++; i++; continue; }
    if (c === '/' && src[i + 1] === '/'){ while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*'){ i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')){ if (src[i] === '\n') line++; i++; } i += 2; continue; }
    // a regular expression literal (after an operator or bracket): skip it, quotes and all
    if (c === '/'){ let j = i - 1; while (j >= 0 && /\s/.test(src[j])) j--; const pc = src[j];
      if (j < 0 || '(,=:[!&|?{};+-*%<>~^'.includes(pc) || /\breturn$/.test(src.slice(Math.max(0, j - 6), j + 1))){ i++; let cls = false;
        while (i < n && src[i] !== '\n'){ if (src[i] === '\\'){ i += 2; continue; } if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; else if (src[i] === '/' && !cls) break; i++; }
        i++; continue; } }
    if (c === '"' || c === "'" || c === '`'){ const q = c, l0 = line; let s = ''; i++;
      while (i < n && src[i] !== q){ if (src[i] === '\\'){ s += src[i + 1]; i += 2; continue; } if (src[i] === '\n') line++; s += src[i]; i++; }
      i++; out.push({s, line: l0, q}); continue; }
    i++; }
  return out; }
/* does a string look like something a player reads (words with spaces), not a key or a colour? */
export const prose = s => /[a-z]{2,} [a-z]{2,}/i.test(s) && !/^[#.\w-]+$/.test(s) && !/^(rgba?|hsl)\(/.test(s) && !/[{};=]\s*$/.test(s.trim()) && !/^\s*(const|let|return|function|import)\b/.test(s);
