# Resolves conflicts in sw.js: VERSION from ours, SHELL the union of both sides (no duplicates), then reports missing files.
# python3 tools/shellmerge.py [sw.js]
import re, sys, os
f = sys.argv[1] if len(sys.argv) > 1 else 'sw.js'
s = open(f).read()
def side(m, i):
    return s[:m.start()] + m.group(i) + s[m.end():]
pat = re.compile(r"<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", re.S)
while True:
    m = pat.search(s)
    if not m: break
    ours, theirs = side(m, 1), side(m, 2)
    if 'const SHELL' not in m.group(0):
        s = ours; continue
    sh = lambda t: re.findall(r"'([^']*)'", re.search(r"const SHELL = \[(.*?)\];", t, re.S).group(1))
    u = list(dict.fromkeys(sh(ours) + sh(theirs)))
    body = "const SHELL = [" + ", ".join("'%s'" % x for x in u) + "];"
    s = re.sub(r"const SHELL = \[.*?\];", lambda _: body, ours, count=1, flags=re.S)
s0 = re.search(r"const SHELL = \[(.*?)\];", s, re.S).group(1)
u = re.findall(r"'([^']*)'", s0)
assert len(u) == len(set(u)), 'duplicates'
miss = [x for x in u if x != './' and not os.path.exists(x)]
open(f, 'w').write(s)
print(len(u), 'files; missing:', miss)
