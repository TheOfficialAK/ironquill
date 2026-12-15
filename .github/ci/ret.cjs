// retaining paths of canvases in a heap snapshot: for every HTMLCanvasElement, its shortest path from the roots (as DevTools
// shows it), the last hops grouped and counted; argv: snapshot file
const fs = require('fs'), B = fs.readFileSync(process.argv[2]), at = k => B.indexOf(k);
const nums = k => { let i = at(k) + k.length; const out = []; let v = 0, inn = false; for (; ; i++){ const c = B[i]; if (c >= 48 && c <= 57){ v = v*10 + c - 48; inn = true; } else { if (inn) out.push(v); v = 0; inn = false; if (c === 93) break; } } return Uint32Array.from(out); };
const meta = JSON.parse(B.slice(at('"meta":') + 7, at('"node_count"')).toString().trim().replace(/,$/, ''));
const N = nums('"nodes":['), E = nums('"edges":['), iS0 = at('"strings":[');
const str = JSON.parse(B.slice(iS0 + 10, B.lastIndexOf(']') + 1).toString());
const NF = meta.node_fields.length, EF = meta.edge_fields.length, NT = meta.node_types[0], ET = meta.edge_types[0];
const iT = meta.node_fields.indexOf('type'), iN = meta.node_fields.indexOf('name'), iE = meta.node_fields.indexOf('edge_count'), iSz = meta.node_fields.indexOf('self_size');
const eT = meta.edge_fields.indexOf('type'), eN = meta.edge_fields.indexOf('name_or_index'), eTo = meta.edge_fields.indexOf('to_node');
const n = N.length/NF, first = new Uint32Array(n + 1); for (let i = 0, e = 0; i < n; i++){ first[i] = e; e += N[i*NF + iE]*EF; } first[n] = E.length;
const nm = i => { const t = NT[N[i*NF + iT]]; return t === 'object' || t === 'native' || t === 'closure' || t === 'string' ? (t === 'closure' ? 'fn ' : '') + String(str[N[i*NF + iN]]).slice(0, 40) : '(' + t + ')'; };
const en = e => { const t = ET[E[e + eT]], x = E[e + eN]; return t === 'element' || t === 'hidden' ? '[' + x + ']' : String(str[x]).slice(0, 30); };
// distances from the root over strong edges
const dist = new Int32Array(n).fill(-1), par = new Int32Array(n).fill(-1), pe = new Int32Array(n).fill(-1); let q = [0]; dist[0] = 0;
while (q.length){ const nq = []; for (const a of q) for (let e = first[a]; e < first[a + 1]; e += EF){ const t = ET[E[e + eT]]; if (t === 'weak' || t === 'shortcut') continue; const b = E[e + eTo]/NF; if (dist[b] < 0){ dist[b] = dist[a] + 1; par[b] = a; pe[b] = e; nq.push(b); } } q = nq; }
const by = new Map(); let cvs = 0, unreached = 0;
for (let i = 0; i < n; i++){ if (!/^<canvas/.test(str[N[i*NF + iN]])) continue; cvs++;
  if (dist[i] < 0){ unreached++; continue; }
  const hops = []; let x = i; for (let k = 0; k < 9 && par[x] >= 0; k++){ hops.push(nm(par[x]) + '.' + en(pe[x])); x = par[x]; }
  const sig = (/width="0"/.test(str[N[i*NF + iN]]) ? '[emptied] ' : '') + hops.join(' < '); by.set(sig, (by.get(sig) || 0) + 1); }
console.log(`canvases ${cvs}, not reached ${unreached}`); { const k = new Map(); for (let i = 0; i < n; i++){ const s0 = String(str[N[i*NF + iN]]); if (/anvas/.test(s0)) k.set(NT[N[i*NF + iT]] + ' ' + s0.slice(0, 50), (k.get(NT[N[i*NF + iT]] + ' ' + s0.slice(0, 50)) || 0) + 1); } console.log([...k].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([a, b]) => a + ' ' + b).join(' | ')); }
for (const [k, v] of [...by].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(String(v).padStart(6) + '  ' + k);
// grouped by the 3 hops nearest the canvas only
const norm = k => k.replace(/\[\d+\]/g, '[n]').replace(/@\d+/g, '@').replace(/\(array\)\.\d+/g, '(array).n');
const by3 = new Map(); for (const [k, v] of by){ const s = norm(k.split(' < ').slice(0, 5).join(' < ')); by3.set(s, (by3.get(s) || 0) + v); }
const by2 = new Map(); for (const [k, v] of by){ const s = norm(k.split(' < ').slice(0, 3).join(' < ')); by2.set(s, (by2.get(s) || 0) + v); }
console.log('--- nearest 2 hops, indices merged'); for (const [k, v] of [...by2].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(String(v).padStart(6) + '  ' + k);
console.log('--- nearest 4 hops, indices merged'); for (const [k, v] of [...by3].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(String(v).padStart(6) + '  ' + k);
// the heap by kind: self sizes summed per node name (native and object), the 30 largest, and the total
{ const S = new Map(); let tot = 0; for (let i = 0; i < n; i++){ const t = NT[N[i*NF + iT]], k = t === 'native' || t === 'object' ? t[0] + ' ' + String(str[N[i*NF + iN]]).replace(/width="\d+" height="\d+"/, '').slice(0, 50) : '(' + t + ')', z = N[i*NF + iSz]; tot += z; const v = S.get(k) || [0, 0]; v[0] += z; v[1]++; S.set(k, v); }
  console.log('--- heap by kind, total ' + (tot/1048576).toFixed(1) + ' MB'); for (const [k, v] of [...S].sort((a, b) => b[1][0] - a[1][0]).slice(0, 30)) console.log((v[0]/1048576).toFixed(2).padStart(8) + ' MB ' + String(v[1]).padStart(7) + '  ' + k); }
// who holds the small lists and numbers: self sizes of arrays, numbers, Array objects and buffer data summed by their 6 nearest holders
{ const nrm = k => k.replace(/\[\d+\]/g, '[n]').replace(/@\d+/g, '@').replace(/\(array\)\.\d+/g, '(array).n').replace(/\.\d+(?= <|$)/g, '.n');
  const S = new Map(); let tot = 0;
  for (let i = 0; i < n; i++){ const t = NT[N[i*NF + iT]], nmS = String(str[N[i*NF + iN]]); if (!(t === 'array' || t === 'number' || (t === 'object' && (nmS === 'Array' || nmS === 'Object')) || (t === 'native' && /ArrayBufferData/.test(nmS)))) continue; if (dist[i] < 0) continue;
    const z = N[i*NF + iSz]; tot += z; const hops = []; let x = i, skip = 0;
    while (hops.length < 6 && par[x] >= 0){ const p = par[x], pt = NT[N[p*NF + iT]], pn = String(str[N[p*NF + iN]]); if ((pt === 'array' || (pt === 'object' && pn === 'Array') || pt === 'number') && skip < 40){ skip++; x = p; continue; } hops.push(nm(p) + '.' + en(pe[x])); x = p; }
    const key = nrm(hops.join(' < ')); const v = S.get(key) || [0, 0]; v[0] += z; v[1]++; S.set(key, v); }
  console.log('--- small lists and numbers, ' + (tot/1048576).toFixed(1) + ' MB, by holder (array links skipped)');
  for (const [k, v] of [...S].sort((a, b) => b[1][0] - a[1][0]).slice(0, 40)) console.log((v[0]/1048576).toFixed(2).padStart(8) + ' MB ' + String(v[1]).padStart(8) + '  ' + k.slice(0, 260)); }
// what holds the frames' old scopes: for the lists held by a scope, the path past the scope chain to the first thing that is not a scope
{ const S = new Map();
  for (let i = 0; i < n; i++){ const t = NT[N[i*NF + iT]], nmS = String(str[N[i*NF + iN]]); if (!(t === 'array' || (t === 'object' && nmS === 'Array'))) continue; if (dist[i] < 0) continue;
    let x = i, k = 0; while (par[x] >= 0 && k < 60){ const p = par[x], pn = String(str[N[p*NF + iN]]); if (/Context/.test(pn)) break; x = p; k++; } if (par[x] < 0 || !/Context/.test(String(str[N[par[x]*NF + iN]]))) continue;
    const vname = en(pe[x]); let y = par[x], m = 0; while (par[y] >= 0 && /Context/.test(String(str[N[par[y]*NF + iN]])) && m < 80){ y = par[y]; m++; }
    const hops = []; let z = y; for (let h = 0; h < 7 && par[z] >= 0; h++){ hops.push(nm(par[z]) + '.' + en(pe[z])); z = par[z]; }
    const key = 'var ' + vname + ' | ' + m + ' scopes up | ' + hops.join(' < ').replace(/\[\d+\]/g, '[n]').replace(/@\d+/g, '@');
    const v = S.get(key) || [0, 0]; v[0] += N[i*NF + iSz]; v[1]++; S.set(key, v); }
  console.log('--- lists held by scopes, by what holds the scope'); for (const [k, v] of [...S].sort((a, b) => b[1][0] - a[1][0]).slice(0, 25)) console.log((v[0]/1048576).toFixed(2).padStart(8) + ' MB ' + String(v[1]).padStart(8) + '  ' + k.slice(0, 300)); }
// the whole path from the town walkers' scope (var streets / this) and from the run scope to the root, scopes folded
{ const want = new Set(['streets', 'run']); const seen = new Set();
  for (let i = 0; i < n && seen.size < 4; i++){ const t = NT[N[i*NF + iT]]; if (!(t === 'array' || t === 'object')) continue; if (dist[i] < 0 || par[i] < 0) continue;
    const pn = String(str[N[par[i]*NF + iN]]); if (!/Context/.test(pn)) continue; const vname = en(pe[i]); if (!want.has(vname) || seen.has(vname + pe[i])) continue; seen.add(vname + pe[i]);
    const hops = []; let z = i, lastCtx = false; for (let h = 0; h < 60 && par[z] >= 0; h++){ const p = par[z], ppn = String(str[N[p*NF + iN]]), isC = /Context/.test(ppn) && !/Native/.test(ppn);
      if (isC && lastCtx){ z = p; continue; } lastCtx = isC; hops.push(nm(p) + '.' + en(pe[z])); z = p; }
    console.log('--- full path of var ' + vname + ': ' + hops.join(' < ').slice(0, 2400)); } }
