// The comment lint (iq-m5-213, the history audit's recommendation 2; kind 12, "code hidden by a line comment"): code
// written after a line's // still parses, so nothing else sees it (the realm map, 30 Oct; the debug getters from
// iq-m5-132 to 180; three lines in G3). Every // comment in src/ is read, and one whose text looks like code fails:
// "; const", a call ended "name(...);", an arrow "=>", a closing brace, an assignment. The design rule (CLAUDE.md):
// a trailing note on a long line is written /* like this */, never after //.
import { F, srcFiles, read } from './lib.mjs';

/* every // comment in a source text, outside strings, templates, regular expressions and block comments: [{line, col, text}] */
export function lineComments(src){
  const out = []; let i = 0, line = 1, col0 = 0; const n = src.length, tmpl = [];      /* tmpl: the brace depth of each open ${ */
  let depth = 0, prevSig = '';
  const regexOk = () => { const p = prevSig; return !p || /[(,=:[!&|?{};+\-*%<>~^]$/.test(p) || /\b(return|typeof|case|do|else|in|of|void|yield|await|delete|throw|new)$/.test(p); };
  while (i < n){ const c = src[i];
    if (c === '\n'){ line++; col0 = i + 1; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r'){ i++; continue; }
    if (c === '/' && src[i + 1] === '/'){ const s = i; while (i < n && src[i] !== '\n') i++; out.push({line, col: s - col0, text: src.slice(s + 2, i), code: src.slice(col0, s)}); continue; }
    if (c === '/' && src[i + 1] === '*'){ i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')){ if (src[i] === '\n'){ line++; col0 = i + 1; } i++; } i += 2; continue; }
    if (c === '/' && regexOk()){ i++; let cls = false; while (i < n && src[i] !== '\n'){ if (src[i] === '\\'){ i += 2; continue; } if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; else if (src[i] === '/' && !cls) break; i++; }
      i++; while (/[a-z]/.test(src[i] || '')) i++; prevSig = 'x'; continue; }
    if (c === '"' || c === "'"){ const q = c; i++; while (i < n && src[i] !== q && src[i] !== '\n'){ if (src[i] === '\\') i++; i++; } i++; prevSig = 'x'; continue; }
    if (c === '`' || (c === '}' && tmpl.length && tmpl[tmpl.length - 1] === depth)){
      if (c === '}') tmpl.pop(); i++;
      while (i < n && src[i] !== '`'){ if (src[i] === '\\'){ i += 2; continue; } if (src[i] === '\n'){ line++; col0 = i + 1; } if (src[i] === '$' && src[i + 1] === '{'){ i += 2; tmpl.push(depth); break; } i++; }
      if (src[i] === '`'){ i++; prevSig = 'x'; } continue; }
    if (c === '{') depth++; else if (c === '}') depth--;
    if (/[\w$]/.test(c)){ let j = i; while (j < n && /[\w$]/.test(src[j])) j++; prevSig = src.slice(i, j); i = j; continue; }
    prevSig = c; i++; }
  return out; }

/* does a comment's text look like code? The kinds the audit names, each a pattern */
export const CODEY = [
  ['"; const"', /;\s*(const|let|var|return|if|for|while)\b/],
  ['a call ended "name(...);"', /\b[\w$.]+\([^()]*\)\s*;/],
  ['an arrow "=>"', /[\w$)\]]\s*=>\s*[\w$({[!'"`-]/],
  ['a closing brace', /(^\s*\}|\}\s*[;,)]|\}\s*(else|catch|finally)\b|[;{]\s*\}\s*$)/],
  ['a declaration', /\b(const|let|var)\s+[\w$]+\s*=\s*\S|\bfunction\s*[\w$]*\s*\([^)]*\)\s*\{|\breturn\s+[\w$.]+(\([^()]*\))?\s*;/],
  ['an assignment', /^\s*(this\.|[\w$]+\.)?[\w$]+(\[[^\]]+\])?\s*(\+|-|\*|\/|\|\||&&|\?\?)?=\s*[^=>\s][^;]*;/],
];
export function codey(text){ for (const [kind, re] of CODEY) if (re.test(text)) return kind; return null; }

export function check(files = srcFiles('src')){
  const out = [];
  for (const p of files){ const src = read(p);
    for (const c of lineComments(src)){ const kind = codey(c.text); if (!kind) continue;
      out.push(F('error', 'comments', `Code after a line's // in ${p}:${c.line} (${kind}): "//${c.text.trim().slice(0, 90)}". Whatever follows // never runs; a trailing note goes in /* */, code on a line of its own.`, `${p}:${c.line}`)); } }
  return out; }

/* the canary: a known-bad source the lint must catch, and a clean one it must pass */
export function canary(){
  const bad = 'const a = 1;      // the getter   get x(){ return 1; }, catching: () => C.busy\nlet b = 2; // b.c = d(e);\n';
  const good = 'const a = 1;      /* a note; then = more */\nconst u = "http://x"; // a plain note (with brackets)\nconst r = /\\/\\//g;\n';
  const hits = lineComments(bad).filter(c => codey(c.text)).length, miss = lineComments(good).filter(c => codey(c.text)).length;
  return hits === 2 && miss === 0 ? [] : [F('error', 'canary', `The comment lint's canary: ${hits} of 2 hidden lines caught, ${miss} false hits on clean code.`, 'tools/police/commentlint.mjs')]; }
