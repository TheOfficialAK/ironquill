/* The cloud save's form (iq-m5-131). Firestore refused every save the game sent as a nested map: the guild holds arrays
   inside arrays (the Company's road, realm.trip.path, is a list of [x, y] points), which Firestore does not take at all
   ("Nested arrays are not supported", invalid-argument), and a guild of a few months passes its 40,000 index entries
   a document (each field of a map is indexed). So the guild travels as one string: the save's JSON, gzipped where the
   browser can (CompressionStream), in base64; a string is one field and one index entry, whatever is inside it.
   - the head document (lanes/run, run_backup, run_prelaunch) keeps the few plain fields the sync decides by (seed,
     ticks, at, v, editedBy, wipe) and the body in `z`
   - a body over PART characters is cut into parts, each its own document (lanes/<lane>_p1 ...), written in one atomic
     batch with the head; every part carries the head's v, so a half-read save is never adopted (read again later)
   - reading takes both forms: this one (form 2) and the old nested map (a `guild` field), so nothing written before is
     lost
   No change to firestore.rules is needed: every document stays within its 40 fields and under 1 MiB. */
export const FORM = 2, PART = 600000, PART_MIN = 75000;
/* the body cut into parts of at most `cap` bytes as the cloud counts them (UTF-8): gzip's base64 is a byte a character;
   plain JSON (a browser with no CompressionStream) counted by its bytes, never split inside a character's two halves
   (a lone half is not UTF-8, and Firestore refuses the whole write: iq-m5-330c) */
export function cutParts(z, cap, ascii){ const out = [];
  if (ascii){ for (let i = 0; i < z.length; i += cap) out.push(z.slice(i, i + cap)); return out; }
  let i = 0; while (i < z.length){ let j = Math.min(z.length, i + Math.floor(cap/3)), b = 0;
    for (let k = i; k < j; k++){ const c = z.charCodeAt(k); b += c < 0x80 ? 1 : c < 0x800 ? 2 : (c >= 0xd800 && c < 0xe000) ? 2 : 3; }
    while (j < z.length && b < cap - 4){ const c = z.charCodeAt(j); b += c < 0x80 ? 1 : c < 0x800 ? 2 : (c >= 0xd800 && c < 0xe000) ? 2 : 3; j++; }
    if (j < z.length){ const c = z.charCodeAt(j - 1); if (c >= 0xd800 && c < 0xdc00) j--; }
    out.push(z.slice(i, j)); i = j; }
  return out; }
const BODY_KEYS = ['ropts', 'site', 'know', 'growth', 'guildStart', 'guild'];
const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const fromB64 = b => { const s = atob(b), u8 = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); return u8; };
async function through(stream, u8){ const out = new Response(new Blob([u8]).stream().pipeThrough(stream)); return new Uint8Array(await out.arrayBuffer()); }
const canZip = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';

/* a save (the game's snapshot: seed, ticks, ..., guild) to {head, parts: [string]} */
export async function pack(save, extra, o){
  const body = {}; for (const k of BODY_KEYS) body[k] = save[k] === undefined ? null : save[k];
  const json = JSON.stringify(body);
  let enc = 'json', z = json;
  if (canZip()){ try { z = toB64(await through(new CompressionStream('gzip'), new TextEncoder().encode(json))); enc = 'gzip64'; } catch (e) { enc = 'json'; z = json; } }
  const cap = Math.max(PART_MIN, Math.min(PART, (o && o.part) || PART));      /* (o.part: smaller parts after a write the cloud refused as written, net/cloud.js failed) */
  const parts = cutParts(z, cap, enc === 'gzip64');
  const head = {form: FORM, seed: save.seed ?? null, ticks: save.ticks || 0, speed: save.speed ?? 1, at: save.at || 0, v: save.v || 0, editedBy: save.editedBy || null,
    wipe: (save.guild && save.guild.wipe) || null, enc, n: parts.length, bytes: json.length, z: parts.length === 1 ? parts[0] : null};
  for (const k of ['keptAt', 'from']) if (save[k] != null) head[k] = save[k];
  Object.assign(head, extra || {});
  return {head, parts: parts.length > 1 ? parts : []};
}
/* a head document's data back to the game's save; getPart(i) -> the part document's data. Throws 'stale' when a part
   belongs to another version (being written): the caller reads again later */
export async function unpack(data, getPart){
  if (!data) return null;
  if (data.form !== FORM) return data;      // the old nested map (or nothing to unpack)
  let z = data.z;
  if (data.n > 1){ const P = []; for (let i = 1; i <= data.n; i++){ const p = await getPart(i); if (!p || p.v !== data.v || p.i !== i) throw new Error('stale'); P.push(p.z); } z = P.join(''); }
  const json = data.enc === 'gzip64' ? new TextDecoder().decode(await through(new DecompressionStream('gzip'), fromB64(z))) : z;
  const body = JSON.parse(json), out = {};
  for (const k of Object.keys(data)) if (!['z', 'enc', 'n', 'bytes', 'form'].includes(k)) out[k] = data[k];
  return Object.assign(out, body);
}

/* what Firestore would make of a document (for the policing, tools/police/savecompat.mjs): nested arrays (refused
   outright), the depth of maps (20 at most), the index entries (40,000 at most: two a field, two a map, one an array
   and one each distinct value inside it) and its size (1 MiB less a little) */
export function firestoreLimits(data){
  let idx = 0, depth = 0, nested = null, fields = 0;
  const walk = (v, d, path, inArr) => { if (d > depth) depth = d;
    if (Array.isArray(v)){ if (inArr && !nested) nested = path; idx += 1; const seen = new Set();
      for (let i = 0; i < v.length; i++){ const x = v[i]; if (x === null || typeof x !== 'object'){ const k = JSON.stringify(x); if (!seen.has(k)){ seen.add(k); idx++; } } walk(x, d + 1, path + '[' + i + ']', true); } return; }
    if (v && typeof v === 'object'){ idx += 2; for (const k of Object.keys(v)) walk(v[k], d + 1, path + '.' + k, false); return; }
    idx += inArr ? 0 : 2; };
  for (const k of Object.keys(data)){ fields++; walk(data[k], 1, k, false); }
  const bytes = JSON.stringify(data).length;
  const problems = [];
  if (nested) problems.push(`an array inside an array at ${nested} (Firestore refuses it)`);
  if (depth > 20) problems.push(`maps nested ${depth} deep (20 at most)`);
  if (idx > 40000) problems.push(`about ${idx} index entries (40,000 at most)`);
  if (bytes > 1000000) problems.push(`${Math.round(bytes/1024)} KB (1 MiB at most)`);
  if (fields > 40) problems.push(`${fields} fields (the rules allow 40)`);
  return {idx, depth, nested, bytes, fields, problems};
}
/* a cloud error in plain words, for the save light (view/header.js) */
export function plainError(code){
  const c = String(code || '').replace(/^firestore\//, '');
  return ({
    'permission-denied': 'the cloud refused this account; sign in again with the owner\'s Google account',
    'unauthenticated': 'the sign-in has lapsed; sign in again',
    'invalid-argument': 'the cloud refused the save as it was written',
    'resource-exhausted': 'the cloud\'s allowance for today is used up; it tries again later',
    'unavailable': 'the connection dropped; it tries again',
    'deadline-exceeded': 'the cloud took too long to answer; it tries again',
    'aborted': 'the cloud was busy; it tries again',
    'failed-precondition': 'the cloud was busy; it tries again',
  })[c] || 'the cloud did not take it';
}
