// Runs the iq-m5-349 policing by hand: node tools/run349.mjs [data|world|ways|sim|canary|waysCanary]
const L = await import('./police/left349.mjs'); const k = process.argv[2] || 'data';
const r = await L[k](); console.log(k, Array.isArray(r) ? (r.length ? r.map(f => f.text).join('\n') : 'clean') : r);
