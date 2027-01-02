/* Cloud saves on Firebase: a Google account is required to play (an old guest save is linked to it, not lost), and one
   device runs the guild at a time. Offline, a device that has signed in before keeps playing on its local save.
   Rules kept from the sync playbook:
   - nothing is pushed until this session has read the cloud once (a fresh device never overwrites a good save)
   - own write echoes (hasPendingWrites) are never adopted
   - a push that cannot go now is queued or re-armed, never dropped
   - the local base version is adopted only after the write commits
   - every payload is JSON round-tripped
   - when two saves really disagree the player picks, and the other one is kept as a backup, never deleted
   - (iq-m5-131) the save travels as one compressed string (src/net/cloudform.js): as a nested map Firestore refused
     every save (arrays inside arrays; and later its 40,000 index entries); both forms are read; the last error is kept
     (lastErr) and said in plain words on the save light
   - (iq-m5-131) the payload carries the live contract's options and site, so a device that adopts it can replay the
     contract (before, a contract adopted from the cloud could not be picked up and the Company stood in its dungeon);
     a guild started over for the launch (g.wipe, ?newguild=) wins over every older guild on another device, which is
     kept as the cloud's backup; a save near Firestore's 1 MiB cap is noted, never cut
   - (iq-m5-289) the versions are kept exactly: a write the cloud took after our wait for it ran out still moves the base
     on (landed), every version this device sends is new and kept on the device (SYNC: sent), and the base remembers what
     the guild was when it was set (mark); so a device that played on offline, alone, is never asked which save to keep
     on coming back: a cloud save it wrote itself, or one older than its base (a stale read), is its own past, and a
     device that only sat idle while another played on takes the other's silently */
import { TRIAL } from '../view/trial.js';
import { firebaseConfig, OWNER_EMAIL } from './firebase-config.js';
import { pack, unpack, plainError, PART, PART_MIN } from './cloudform.js';      // the save as one string, never a nested map (iq-m5-131)

const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
/* (iq-m5-279) how long the first read may wait for the listener before the server is asked itself (ms) */
export const HEARD_MS = 90000;      /* (iq-m5-331: how long an answer from the cloud keeps the light off OFFLINE) */
export const CONFIRM = {wait: 8000, write: 20000, slow: 20000, pack: 120000};      /* (pack: packing the save on the phone, never counted as the cloud's refusal) */
/* (iq-m5-282) a promise that fails with the code 'deadline-exceeded' when it takes longer than ms */
const inTime = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no({code: 'deadline-exceeded', message: 'no answer in ' + Math.round(ms/1000) + ' s'}), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
const LEASE_MS = 150000, RENEW_MS = 60000;
/* (iq-m5-292) how long one unanswered save holds the next back (ms; after CONFIRM.write it is said and the connection restarted)
   before a new one is sent anyway, and the restart's own limit */
export const STALL = {drop: 120000, kick: 8000, again: [300000, 900000, 1800000], quick: [60000, 120000]};
/* (24 Dec, his 426 photos: a save sent at 08:19 still unanswered at 08:26 with full signal, the light green between) after a
   save that had landed the next one unanswered was taken for a slow upload and left for STALL.again[0], five minutes. Now
   how long this session's last save took tells them apart (took): where it landed inside half of CONFIRM.write the line is
   quick, so a save unanswered for CONFIRM.write hangs, and the connection is reopened at once, then after STALL.quick, then
   the long waits; a line that is slow, or not known yet, is let finish as before. The same write goes again, never a second */
/* (iq-m5-324a, the user, 21 Nov: "The cloud did not take the last save; trying again." for hours) the cloud's writes spaced:
   every one carries the whole guild, so one in GAP ms is plenty while the game plays on (the device keeps every save at
   once); a save asked for sooner waits its turn, and the app being put away sends it at once (push(true)). Before, a save
   on its way that the cloud had not answered in STALL.drop was given up on and a new one sent behind it, and every wait
   that ran out restarted the connection: on a slow or weak connection each restart began every upload again from its
   first byte, the pile behind it grew a whole guild every two minutes, and none ever landed. Now a save on its way is
   never given up on (Firestore keeps it until it lands or is refused), nothing is sent behind it, and the connection is
   restarted once when it seems stalled, then only at the long waits of STALL.again (a stalled stream after the app comes
   back is still woken; a slow upload is let finish) */
export const GAP = {ms: 15000};
/* (12 Dec, the user: "it usually appears if i start the game, minimize then launch the game again shortly after. if cold
   start it goes green without issue") a save sent as the app is put away (main.js pushes at once on hide) is on its way
   when iOS freezes the page, and Firestore's stream freezes with it: back in the app the write sat unanswered, the light
   amber, until the wait ran out, and a restart made while the page was still hidden froze again, so the next try waited
   STALL.again (five minutes). Now a save that was on its way while the app was away is woken as soon as the app is seen
   again (the connection restarted at once, once more after RESUME.again if still unanswered), and no restart is ever made
   while the page is hidden (it is made on the way back instead). The same write goes again: nothing is lost or doubled */
export const RESUME = {again: 12000};
/* (24 Dec, the user's photos of 425: "read: unavailable" for ten minutes, the light red though no save was refused) after the
   cloud's line drops nothing goes up until its copy has been read again, and that read was asked for every 8 s on the same
   dead line, so it could stay stuck until the app was opened afresh. Now a read with no answer in ASK.wait, or refused as out
   of reach, reopens the connection (kick) and is asked again after CONFIRM.wait, then twice as long each time, ASK.most at
   most; one try at a time; with a save on its way the line is reopened once in STALL.drop at most, so a slow upload is
   let finish; never while the app is hidden; at once when the app comes back or the phone is online again (again, askNow) */
export const ASK = {wait: 20000, most: 60000};
const OUT = /unavailable|deadline-exceeded|network|offline/i;
/* a read that shows our own save still on its way, or only this session's copy, is no word from the cloud */
const unsaid = s => !!(s.metadata && (s.metadata.hasPendingWrites || s.metadata.fromCache));
/* a write refused for a passing reason, tried again once at once before the light turns red (cloud.failed) */
const QUIET = /internal|unavailable|aborted|failed-precondition/i, QUIET_MS = 3000;
const wire = o => JSON.parse(JSON.stringify(o));
const DEVICE = (() => { try { let d = localStorage.getItem('ironquill.device'); if (!d){ d = Math.random().toString(36).slice(2, 10); localStorage.setItem('ironquill.device', d); } return d; } catch (e) { return 'nostore'; } })();
const DIAG = 'ironquill.cloud.last';
function note(kind, msg){ try { localStorage.setItem(DIAG, JSON.stringify({kind, msg: String(msg).slice(0, 300), at: Date.now()})); } catch (e) {} }
/* (iq-m5-289) this device's own book of versions, for one account: the highest version it has sent (whether or not the
   cloud has said it took it) and the guild as it stood when the base was last set: {uid, sent, mark: {v, seed, contracts, clock, wipe}} */
const SYNC = 'ironquill.cloud.sync';
const readSync = () => { try { return JSON.parse(localStorage.getItem(SYNC) || 'null') || {}; } catch (e) { return {}; } };
const writeSync = S => { try { localStorage.setItem(SYNC, JSON.stringify(S)); } catch (e) {} };
const markOf = (v, S) => ({v, seed: S ? S.seed ?? null : null, contracts: S && S.guild ? S.guild.contracts || 0 : 0, clock: S && S.guild ? S.guild.clock || 0 : 0, wipe: S && S.guild ? S.guild.wipe || null : null});
const wipeOf = S => (S && S.guild && S.guild.wipe) || null;

/* a local save that has never been synced and is still a new guild's first day or two (no contract settled); never a
   guild started over on purpose for the launch (g.wipe, iq-m5-131's ?newguild=), which must win over the older one */
const freshLocal = L => !(L.baseV > 0) && (!L.guild || (!L.guild.wipe && !(L.guild.contracts > 0) && (L.guild.clock || 0) < 3600));

export class Cloud {
  /* hooks: getLocal() -> save, adopt(save), setBase(v, seed), pause(bool), busy() -> nothing may be uploaded yet (412) */
  /* (iq-m5-282) the save light's words while the cloud has been silent past CONFIRM.slow: since when, and its last error */
  waitWords(who){
    if (this.status !== 'SYNCING' || !this.syncSince || Date.now() - this.syncSince <= CONFIRM.slow) return null;
    const t = new Date(this.syncSince), hm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`, why = this.errorLine;
    return {problem: 'The cloud has not answered yet.', where: `Saved on this device. Waiting for the cloud to answer for ${who} since ${hm}.${why ? ` The cloud said: ${why}.` : ' No error so far.'}`}; }
  /* (iq-m5-282) the status, with the moment it began SYNCING (the save light says how long it has waited) */
  get status(){ return this._status; }
  set status(v){ if (v === 'SYNCING' && this._status !== 'SYNCING') this.syncSince = Date.now(); this._status = v; }
  /* (iq-m5-331, the user's iPhone, 23 Nov: the light said "Offline" for an hour while every save reached the cloud) offline is
     said only when the browser says so AND nothing has come back from the cloud for HEARD_MS: an installed app's
     navigator.onLine is often false with the connection full, and a listener's error is no refused save. Else a save that
     has not landed yet is RETRYING (amber, "on its way") */
  offWord(){ const heard = this.heardAt && Date.now() - this.heardAt < HEARD_MS; return !heard && typeof navigator !== 'undefined' && navigator.onLine === false ? 'OFFLINE' : 'RETRYING'; }
  /* the cloud answered (a save landed, the lease renewed, a read from the server): the light clears the moment it does */
  heard(){ this.heardAt = Date.now(); if (this._status === 'OFFLINE' || (this._status === 'RETRYING' && !this.inflight && !this.queued)) this.status = this.inflight || this.queued ? 'SYNCING' : 'SAVED'; }
  constructor(hooks){
    this.h = hooks; this.mode = firebaseConfig ? 'connecting' : 'off'; this.status = ''; this.overlay = null; this.user = null;
    this.confirmed = false; this.queued = false; this.timer = 0; this.backoff = 5000; this.remote = null; this.leaseHeld = false; this.unsubs = []; this.readSeq = 0;
    this.lastErr = null; try { const d = JSON.parse(localStorage.getItem(DIAG) || 'null'); if (d && (d.kind === 'push' || d.kind === 'read')) this.lastErr = {code: d.msg, at: d.at, kind: d.kind}; } catch (e) {}
  }
  /* the last cloud error, in plain words (view/header.js saveState) */
  get errorLine(){ const E = this.lastErr; if (!E) return null; const t = new Date(E.at), hh = String(t.getHours()).padStart(2, '0'), mm = String(t.getMinutes()).padStart(2, '0');
    return `${plainError(E.code)} (${String(E.code || '').replace(/^firestore\//, '').slice(0, 60)}, ${hh}:${mm})`; }
  lane(name){ return this.F.doc(this.db, 'guilds', this.user.uid, 'lanes', name); }
  /* (iq-m5-289) the base moved to v: the game's own (setBase) and this device's mark of the guild it stands for (S, the
     save the cloud and this device now agree on) */
  base(v, seed, S){ this.h.setBase(v, seed); const B = readSync(); B.mark = markOf(v, S); if (this.user) B.uid = this.user.uid; writeSync(B); }
  /* (iq-m5-289) a version sent: kept on the device before the write goes, so a write that lands after a reload is known as ours
     and the next version is above it */
  sentV(){ const B = readSync(); return this.user && B.uid && B.uid !== this.user.uid ? 0 : B.sent || 0; }
  noteSent(v){ const B = readSync(); if (this.user) B.uid = this.user.uid; B.sent = Math.max(B.sent || 0, v); writeSync(B); }
  /* (iq-m5-289) a write of ours the cloud has taken, however late: the base is never behind what the cloud holds from us */
  landed(v, seed, payload){ const L = this.h.getLocal(), bv = (L && L.baseV) || 0; if (v <= bv) return;
    this.base(v, seed, payload); if (!this.remote || (this.remote.v || 0) < v) this.remote = payload; }
  /* a save into a lane: the head and, for a long one, its parts, in one atomic batch */
  async writeSave(lane, save, stamp, packed){      /* (packed: the save already packed, so the write goes at once, in the order asked, iq-m5-289) */
    const {head, parts} = packed || await pack(save, null, {part: this.partCap}); if (stamp) head.serverAt = this.F.serverTimestamp();
    if (!parts.length){ await this.F.setDoc(lane === 'run' && this.runRef ? this.runRef : this.lane(lane), head); return head; }
    const B = this.F.writeBatch(this.db);
    parts.forEach((z, i) => B.set(this.lane(`${lane}_p${i + 1}`), {v: head.v, i: i + 1, n: parts.length, z}));
    B.set(lane === 'run' && this.runRef ? this.runRef : this.lane(lane), head); await B.commit(); return head;
  }
  /* two saves, rolling (iq-m5-223, src/sim/twosaves.js): the guild swapped in and the guild put aside, the guild's own
     lane and 'run_previous', written in one batch, so the cloud holds both or neither; its version, else 0 */
  async packInto(B, lane, save, stamp){ const {head, parts} = await pack(save, null, {part: this.partCap}); if (stamp) head.serverAt = this.F.serverTimestamp();
    parts.forEach((z, i) => B.set(this.lane(`${lane}_p${i + 1}`), {v: head.v, i: i + 1, n: parts.length, z}));
    B.set(lane === 'run' && this.runRef ? this.runRef : this.lane(lane), head); return head; }
  async swapLanes(runSave, prevSave){
    if (!this.user || !this.F || !this.confirmed || this.overlay) return 0;
    try {
      const v = Math.max(this.remote ? this.remote.v || 0 : 0, (this.h.getLocal() || {}).baseV || 0, this.sentV()) + 1; this.noteSent(v);
      const R = wire({...runSave, v, editedBy: DEVICE}), P = wire({...prevSave, keptAt: Date.now(), from: 'device'});
      const B = this.F.writeBatch(this.db); await this.packInto(B, 'run_previous', P); await this.packInto(B, 'run', R, true); await B.commit();
      this.remote = R; this.queued = false; this.status = 'SAVED'; this.lastErr = null; return v;
    } catch (e){ note('swap', e.code || e.message); this.lastErr = {code: e.code || e.message, at: Date.now(), kind: 'push'}; return 0; }
  }
  /* a lane's save as it is in the cloud now (the previous guild, on a device that has no copy of its own), else null */
  async readLane(name){ if (!this.user || !this.F) return null;
    try { const s = await this.F.getDoc(this.lane(name)); return s.exists() ? await this.readSave(s.data(), name) : null; } catch (e){ note('read', e.code || e.message); return null; } }
  readSave(data, lane){ return unpack(data, async i => { const s = await this.F.getDoc(this.lane(`${lane || 'run'}_p${i}`)); return s.exists() ? s.data() : null; }); }
  get label(){
    if (this.mode === 'off') return 'LOCAL SAVE';
    if (this.mode === 'connecting') return 'CONNECTING...';
    if (this.mode === 'error' || this.mode === 'signedout') return 'OFFLINE  ·  SAVED HERE';
    const who = this.user && !this.user.isAnonymous ? (this.user.email || 'GOOGLE').split('@')[0].toUpperCase() : 'GUEST';
    return who + '  ·  ' + (this.status || 'SAVED');
  }
  get canSignIn(){ return this.mode === 'signedout'; }
  /* the title screen stays up until there is an account; offline, a device that has signed in before may play on */
  get gate(){
    // (iq-m5-331, a fresh install: iOS empties the device's storage when the Home Screen app is deleted and added again) with
    // no save on this device the start page holds until the cloud's run lane has been read and its guild taken: a new guild
    // only when the cloud truly holds none, never one started while signing in and set aside over the real one
    if (this.holding) return true;
    if (this.mode === 'off' || this.mode === 'google') return false;
    // (iq-m5-330c) once signed in this session, a reconnect (the app back from the background, the connection waking) never
    // holds the game: it held the realm's clock still while a contract under way played on, so the header's time stood
    // while the dungeon's ran, and a night inside looked as if only one clock sped up
    if (this.had && (this.mode === 'connecting' || this.mode === 'error')) return false;
    if (this.mode === 'error' || (this.mode === 'connecting' && this.slow)) return !this.knownAccount;
    return true;
  }
  /* (iq-m5-331) no save on this device (set by main.js restore) and the cloud not read yet: the start page waits */
  get holding(){ return !!this.noLocal && !this.firstDone && this.mode !== 'off'; }
  /* what the start page says while it holds: 'finding' (signed in, reading the cloud), 'lost' (offline, an account known
     before: never a silent new guild), else null (connecting or signing in, said as before) */
  get holdWord(){ if (!this.holding) return null; if (this.mode === 'google') return 'finding';
    if ((this.mode === 'error' || (this.mode === 'connecting' && this.slow)) && this.knownAccount) return 'lost'; return null; }
  get knownAccount(){ try { return !!localStorage.getItem('ironquill.account'); } catch (e) { return false; } }

  /* (13 Nov) the cloud could not start (its code not fetched, the connection still waking after the app came back): it
     tries again by itself, sooner when the app returns or the connection does, then at 5 s, 10 s ... a minute apart */
  retryStart(){ clearTimeout(this.startT); if (this.app) return; const n = this.startN = (this.startN || 0) + 1;
    this.startT = setTimeout(() => { if (this.mode === 'error' && !this.app) this.start(); }, Math.min(60000, 5000*2**Math.min(4, n - 1)));
    if (!this._wakeWired && typeof window !== 'undefined'){ this._wakeWired = true; const wake = () => { if (this.mode === 'error' && !this.app){ clearTimeout(this.startT); this.start(); } };
      for (const ev of ['online', 'focus', 'pageshow']) window.addEventListener(ev, wake); if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); }); } }
  async start(){
    if (!firebaseConfig) return;
    if (TRIAL.on){ this.mode = 'off'; return; }      /* the great hall being tried: the cloud is left alone (view/trial.js) */
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]dev=1/.test(location.search)){ this.mode = 'off'; return; }   // local testing only
    this.mode = 'connecting'; this.lastError = '';
    clearTimeout(this.slowT); this.slow = false; this.slowT = setTimeout(() => { this.slow = true; }, 8000);
    try {
      const [{initializeApp}, A, F] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
      this.A = A; this.F = F;
      if (this.app) return;                                     // already running; auth state drives the rest
      const app = this.app = initializeApp(firebaseConfig);
      this.auth = A.initializeAuth(app, {persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], popupRedirectResolver: A.browserPopupRedirectResolver});
      // (iq-m5-282) no copy of the cloud kept by Firestore on the device: the game keeps its own save there, and on the user's
      // iPhone (an app on the Home Screen) the persistent copy never let a read or a write reach the server, so the light stayed
      // amber for ever; with the copy in memory every read and write goes to the server itself
      this.db = F.initializeFirestore(app, {localCache: F.memoryLocalCache()});
      // coming back from Google: a guest linked to an account that already has a guild switches to that account
      try { await A.getRedirectResult(this.auth); }
      catch (e){
        if (e.code === 'auth/credential-already-in-use'){ const cred = A.GoogleAuthProvider.credentialFromError(e); if (cred) await A.signInWithCredential(this.auth, cred); }
        else { note('redirect', e.code || e.message); this.lastError = 'Sign-in did not finish. Try again.'; }
      }
      A.onAuthStateChanged(this.auth, u => this.onUser(u));
      for (const ev of ['online', 'focus', 'pageshow']) window.addEventListener(ev, () => this.resume(true)); this.watchNet();
      document.addEventListener('visibilitychange', () => { if (document.hidden) this.onHide(); else this.resume(true); }); window.addEventListener('pagehide', () => this.onHide());
    } catch (e){ this.mode = 'error'; note('start', e.message); this.retryStart(); }
  }

  async onUser(u){
    this.unsubs.forEach(f => f()); this.unsubs = []; this.confirmed = false; this.leaseHeld = false; this.remote = null;
    // no account yet (or only an old guest one, kept so signing in can link it): the title screen asks for Google
    if (!u || u.isAnonymous){ this.user = u; this.mode = 'signedout'; this.signingIn = false; return; }
    // a private game: any other Google account is signed straight back out
    if ((u.email || '').toLowerCase() !== OWNER_EMAIL || !u.emailVerified){ this.lastError = 'This guild is private. Sign in with the owner account.'; this.signingIn = false;
      try { localStorage.removeItem('ironquill.account'); } catch (e) {} try { await this.A.signOut(this.auth); } catch (e) {} this.user = null; this.mode = 'signedout'; return; }
    try { localStorage.setItem('ironquill.account', u.email || u.uid); } catch (e) {}
    this.signingIn = false; this.lastError = '';
    // a different account than the one this device last synced with: the local save has no base in this cloud
    let last = null; try { last = localStorage.getItem('ironquill.uid'); } catch (e) {}
    if (last && last !== u.uid){ this.h.setBase(0, null); writeSync({uid: u.uid}); }
    try { localStorage.setItem('ironquill.uid', u.uid); } catch (e) {}
    this.user = u; this.mode = 'google'; this.had = true; this.status = 'SYNCING';
    const {doc, onSnapshot} = this.F, sess = this.sess = (this.sess || 0) + 1; this.dropAsk();      /* (sess: listened again on the same account, the round before asks no more) */
    this.runRef = doc(this.db, 'guilds', u.uid, 'lanes', 'run');
    this.leaseRef = doc(this.db, 'guilds', u.uid, 'lanes', 'lease');
    this.backupRef = doc(this.db, 'guilds', u.uid, 'lanes', 'run_backup');
    let first = true;
    // (iq-m5-279) metadata changes too: with the cache on the device, a server answer that matches the cached save is a
    // change of metadata only (fromCache true to false), which the listener is never told of without this, so a device
    // whose cache already held the cloud's save waited for ever: no green light, no pushes, no launch wipe, no NEW GAME
    this.unsubs.push(onSnapshot(this.runRef, {includeMetadataChanges: true}, s => {
      if (s.metadata.hasPendingWrites) return;                    // our own write echo
      if (s.metadata.fromCache && first && navigator.onLine) return; // wait for the server's answer before trusting it
      if (!first && s.metadata.fromCache) return;                   // (iq-m5-279) later cache-only echoes change nothing
      // (the save unpacked first; a read that fails never counts as an empty cloud: read again in a few seconds)
      const seq = ++this.readSeq, data = s.exists() ? s.data() : null;
      if (!s.metadata.fromCache) this.heard();      /* (a read from the server: the cloud is there, iq-m5-331) */
      const take = R => { if (seq !== this.readSeq || this.sess !== sess) return; this.remote = R; if (this.lastErr && (this.lastErr.kind === 'read' || this.lastErr.kind === 'listen')) this.lastErr = null; if (first){ first = false; this.dropAsk(); this.firstRead(); } };
      let tries = 0;
      const retry = e => { if (seq !== this.readSeq || this.sess !== sess) return; note('read', e && e.message); this.lastErr = {code: 'read: ' + (e && e.message), at: Date.now(), kind: 'read'};
        setTimeout(async () => { if (seq !== this.readSeq || this.sess !== sess || !this.user) return; try { const s2 = await this.F.getDoc(this.runRef); take(await this.readSave(s2.exists() ? s2.data() : null)); } catch (e2){ retry(e2); } }, Math.min(ASK.most, 3000*2**Math.min(5, tries++))); };
      this.readSave(data).then(take, retry);
    }, e => { if (this.status !== 'SAVED' || !this.heardAt || Date.now() - this.heardAt > HEARD_MS) this.status = this.offWord(); note('listen', e.code || e.message); if (!(this.lastErr && this.lastErr.kind === 'push')) this.lastErr = {code: 'listen: ' + (e.code || e.message), at: Date.now(), kind: 'listen'};      /* (a save refused stays said until one lands: a listener dropping after it took its place, 447) */ this.listenDead = true; this.relisten(); }));      /* (417, the user's 21 Dec photos: red "did not take the last save" with no reason for ten minutes was the listener reconnecting, not a save refused; kept as its own error so the light says so) */      /* (13 Nov: a listener that errors is gone for good; listen again once back online) */
    // (iq-m5-279) a backup: no first read from the listener within CONFIRM.wait while online, ask the server itself
    // (never the cache), and again every CONFIRM.wait until a read lands; the listener's own answer still counts if it comes
    const waits = () => first && this.user === u && this.sess === sess, ask = async get => { const s = await get(this.runRef); if (unsaid(s)) throw {code: 'unsaid'}; return this.readSave(s.exists() ? s.data() : null); };
    const backup = async () => {
      if (!waits()) return;
      note('read', 'no answer yet: asking the server');
      try {
        let R; try { R = await inTime(ask(this.F.getDocFromServer || this.F.getDoc), ASK.wait); }
        /* (iq-m5-336h, the user's screenshot: Firestore refuses a read from the server while its own listener holds the same
           document, "already-exists", Target ID already exists; not a fault of the save: read it the plain way, said nowhere) */
        catch (e){ if (!waits() || !/already-exists/.test(String(e.code || e.message))) throw e; note('read', 'already-exists'); R = await inTime(ask(this.F.getDoc), ASK.wait); }
        if (!waits()) return;
        ++this.readSeq; this.remote = R; if (this.lastErr && this.lastErr.kind === 'read') this.lastErr = null; this.heard(); first = false; this.dropAsk(); this.firstRead();
      } catch (e){ if (waits()) this.again(backup, e); }
    };
    this.askFn = backup; this.askT = setTimeout(() => this.asked(), CONFIRM.wait);
    this.unsubs.push(onSnapshot(this.leaseRef, s => {
      if (s.metadata.hasPendingWrites || !this.confirmed) return;
      const L = s.data();
      if (L && L.device !== DEVICE && L.until > Date.now() && this.leaseHeld){ this.leaseHeld = false; this.overlay = {kind: 'elsewhere', taken: true}; this.h.pause(true); }
    }));
  }

  /* first confirmed read this session: decide whose save is the truth */
  async firstRead(){
    // someone else holds the guild right now? (the line gone before it could say: asked again, never taken as nobody, 24 Dec)
    const u = this.user, sess = this.sess, here = () => this.user === u && this.sess === sess;
    let lease = null; try { const s = await inTime(this.F.getDoc(this.leaseRef), ASK.wait); lease = s.exists() ? s.data() : null; }
    catch (e){ if (here() && OUT.test(String(e.code || e.message))){ this.again(() => this.firstRead(), e); return; } }
    if (!here()) return;
    const R = this.remote, L = this.h.getLocal();
    if (lease && lease.device !== DEVICE && lease.until > Date.now()){ this.firstDone = true; this.overlay = {kind: 'elsewhere'}; this.h.pause(true); return; }
    this.settle(R, L);
  }
  /* a read of the cloud's copy that got no answer: said, the connection reopened, and asked again later (ASK) */
  again(fn, e){ const code = String((e && (e.code || e.message)) || 'failed'); this.dropAsk(); this.askFn = fn; const n = this.misses = (this.misses || 0) + 1;
    if (code !== 'unsaid'){ note('read', code); this.lastErr = {code: 'read: ' + code, at: Date.now(), kind: 'read'}; this.status = this.offWord(); if (OUT.test(code)) this.reopen(); }
    this.askT = setTimeout(() => this.asked(), Math.min(ASK.most, CONFIRM.wait*2**Math.min(6, n - 1))); }
  /* its turn come: asked now, unless the app is hidden (then as it is seen again, askNow) or the line is just being reopened */
  async asked(){ this.askT = 0; const fn = this.askFn; if (!fn || (typeof document !== 'undefined' && document.hidden)) return;
    if (this.kicking) await this.kicking; if (this.askFn !== fn) return; this.askFn = null; fn(); }
  askNow(){ if (!this.askFn || (!this.misses && this.askT)) return; clearTimeout(this.askT); this.askT = 0; this.misses = 1; if (typeof document === 'undefined' || !document.hidden) this.kick(); this.asked(); }
  dropAsk(){ clearTimeout(this.askT); this.askT = 0; this.askFn = null; }
  reopen(){ if ((typeof document !== 'undefined' && document.hidden) || (this.inflight && Date.now() - (this.kickedAt || 0) < STALL.drop)) return; this.kick(); }
  settle(R, L){
    this.firstDone = true;      /* (iq-m5-331: the cloud has been read; a fresh device's start page may go on) */
    if (!R){ this.confirm(); return; }                               // empty cloud: ours is the only save
    // the guild was started over for the launch on another device: that one is the guild now; this device's is kept
    const rw = R.guild && R.guild.wipe, lw = L && L.guild && L.guild.wipe;
    if (rw && rw !== lw){ if (L && !freshLocal(L)) this.keepAside('run_backup', L, 'device');      /* (a fresh device's new guild is never kept aside beside the real one, iq-m5-331) */
      this.h.adopt(R); this.base(R.v, R.seed, R); this.confirm(); return; }
    // a device that has never synced and holds only a new guild (a second device, a cleared browser) takes the cloud's
    // guild: a fresh device never overwrites a good save (iq-m5-132: with no contract under way on
    // either side, both seeds were null, "the same contract", and the fresh guild was pushed over the real one)
    if (!L || freshLocal(L)){ this.h.adopt(R); this.base(R.v, R.seed, R); this.confirm(); return; }
    if (R.seed != null && R.seed === L.seed){                        // same contract: progress only grows, take the furthest
      if (R.ticks > L.ticks) this.h.adopt(R);
      this.base(R.v, R.seed, R); this.confirm(); return; }
    const why = this.whose(R, L);
    if (why === 'ours'){ this.confirm(); return; }                   // cloud unchanged since we last synced (or a stale read of it): ours is newer
    if (why === 'own'){ note('settle', `the cloud's v${R.v} is this device's own: kept ours`); this.base(R.v, R.seed, R); this.confirm(); return; }
    if (why === 'theirs'){ note('settle', `this device sat idle while another played on to v${R.v}: took it`); if (!freshLocal(L)) this.keepAside('run_backup', L, 'device');
      this.h.adopt(R); this.base(R.v, R.seed, R); this.confirm(); return; }
    this.overlay = {kind: 'conflict', local: L, remote: R}; this.h.pause(true);
  }
  /* (iq-m5-289, 14 Nov, the user: "whenever i load the app from background i get prompted on which save to use.. fairly
     often") whose save the cloud holds, when the contracts differ and it is not this device's base:
     'ours'   its version is the base or below it (a read older than what this device last wrote or took): ours goes up
     'own'    this device wrote it itself after its base (a write that landed when the device was back online, after the
              wait for it ran out or the app was put away) and the guild here is no earlier: ours carries it on, so ours goes up
     'theirs' another device played on from our base while this one only sat (no contract begun or settled here since):
              theirs carries ours on, so it is taken (ours kept aside in run_backup)
     'fork'   both moved the guild on since they last agreed: the player chooses */
  whose(R, L){ const bv = L.baseV || 0, rv = R.v || 0;
    if (rv === bv || (bv > 0 && rv < bv)) return 'ours';
    if (wipeOf(R) !== wipeOf(L)) return 'fork';      /* (another guild altogether: never one carrying the other on) */
    const rg = R.guild || {}, lg = L.guild || {};
    const B = readSync(), sent = this.sentV(), M = B.mark, mine = !this.user || !B.uid || B.uid === this.user.uid;
    if (bv > 0 && R.editedBy === DEVICE && (!sent || rv <= sent) && (rg.clock || 0) <= (lg.clock || 0) && (rg.contracts || 0) <= (lg.contracts || 0)) return 'own';
    if (bv > 0 && mine && M && M.v === bv && R.editedBy !== DEVICE && (M.seed ?? null) === (L.seed ?? null) && (M.contracts || 0) === (lg.contracts || 0)
      && (rg.contracts || 0) >= (lg.contracts || 0) && (rg.clock || 0) >= (lg.clock || 0)) return 'theirs';
    return 'fork'; }
  confirm(){
    this.relistenN = 0; this.misses = 0; this.dropAsk(); this.confirmed = true; this.status = 'SYNCING'; this.claim(true);      /* (never green before the save it asks for has landed: the light read SAVED with one still unanswered, 24 Dec) */
    this.queued = true; this.flush();
  }
  /* (412, an outside review of 411: KEEP CLOUD or KEEP THIS DEVICE went on when the save not chosen could not be written
     as the backup, so that save was gone) the choice is carried out only once the backup has landed: a backup refused
     keeps the card up and the game paused, said on the save light, and the player presses again; a press while one is on
     its way does nothing; a cloud save that moved on meanwhile is put on the card again, never overwritten unseen */
  async resolve(which){
    const o = this.overlay; if (!o || o.kind !== 'conflict' || this.resolving) return false;
    const u = this.user, other = which === 'cloud' ? o.local : o.remote;
    this.resolving = true;
    try { await this.writeSave('run_backup', wire({...other, keptAt: Date.now(), from: which === 'cloud' ? 'device' : 'cloud'})); }
    catch (e){ this.resolving = false; note('backup', e.code || e.message); if (this.user !== u) return false;
      this.lastErr = {code: 'backup: ' + (e.code || e.message), at: Date.now(), kind: 'push'}; this.status = this.offWord(); return false; }
    this.resolving = false;
    if (this.user !== u || this.overlay !== o) return false;      // (the account or the question changed while the backup was written)
    if (this.remote && this.remote !== o.remote && (this.remote.v || 0) > (o.remote.v || 0)){ this.overlay = {kind: 'conflict', local: o.local, remote: this.remote}; return false; }
    if (this.lastErr && /^backup: /.test(String(this.lastErr.code))) this.lastErr = null;
    if (which === 'cloud') this.h.adopt(o.remote);
    this.base(o.remote.v, o.remote.seed, o.remote);
    this.overlay = null; this.h.pause(false); this.confirm(); return true;
  }
  /* (412, the same review: RUN IT HERE went on with the save already in memory when the cloud could not be read, adopting
     an older save, claiming the guild and uploading over the other device's) the takeover goes on only with the cloud's
     save read fresh from the server: a read refused, or served only from the device's own copy, keeps the card up and the
     game paused, said on the save light, and the player presses again; an answer that comes after the account changed or
     the card was replaced is dropped; a press while a read is on its way does nothing */
  async takeOver(){
    const o = this.overlay; if (this.taking || (o && o.kind !== 'elsewhere')) return false;
    const u = this.user; this.taking = true; this.status = 'SYNCING';
    let R = null;
    try { const s = await inTime(this.F.getDoc(this.runRef), ASK.wait);
      if (s && s.metadata && s.metadata.fromCache) throw {code: 'unavailable', message: 'only this device\'s copy could be read'};
      R = await this.readSave(s.exists() ? s.data() : null); }
    catch (e){ this.taking = false; note('read', e.code || e.message); if (this.user !== u) return false;
      this.lastErr = {code: 'read: ' + (e.code || e.message), at: Date.now(), kind: 'read'}; this.status = this.offWord(); if (OUT.test(String(e.code || e.message))) this.reopen(); return false; }
    this.taking = false;
    if (this.user !== u || this.overlay !== o) return false;
    this.remote = R; this.heard(); if (this.lastErr && this.lastErr.kind === 'read') this.lastErr = null;
    this.overlay = null;
    if (R){ this.h.adopt(R); this.base(R.v, R.seed, R); }
    this.h.pause(false); this.confirm(); return true;
  }
  async claim(force){      /* (force: the guild was just settled as this device's, or taken over by the player) */
    if (!this.confirmed || !this.user || (this.claiming && !force)) return;      /* (claiming: one claim on its way at a time) */
    /* (24 Dec) a hold the cloud never answers kept every save waiting: with no save on its way before it, the line is reopened */
    const me = this.claiming = {}, hung = setTimeout(() => { if (this.claiming === me && !this.inflight) this.reopen(); }, ASK.wait);
    try { await this.claim1(force); } finally { clearTimeout(hung); if (this.claiming === me) this.claiming = null; }
  }
  async claim1(force){
    if (!this.leaseHeld && !force){ try { const s = await this.F.getDoc(this.leaseRef), L = s.exists() ? s.data() : null;      /* (a claim tried again after a failure: never over another device that took the guild meanwhile) */
      if (L && L.device !== DEVICE && L.until > Date.now()){ this.overlay = {kind: 'elsewhere'}; this.h.pause(true); return; } } catch (e) {} }
    /* (iq-m5-334d, the user's light "(lease: invalid-argument)": a claim refused as invalid is tried once more with the
       device's own clock in place of the server's stamp, and the cloud's own words are kept, said as a hold, not a save) */
    const put = at => this.F.setDoc(this.leaseRef, {device: DEVICE, until: Date.now() + LEASE_MS, at});
    try { try { await put(this.F.serverTimestamp()); } catch (e0){ if (!/invalid-argument/.test(String(e0 && (e0.code || e0.message)))) throw e0; note('lease', 'invalid-argument: ' + String(e0.message || '').slice(0, 200)); await put(Date.now()); }
      this.leaseHeld = true; this.heard(); if (this.queued) this.flush(); if (this.lastErr && this.lastErr.kind === 'lease') this.lastErr = null; }
    catch (e){ note('lease', (e.code || '') + ' ' + (e.message || '')); this.lastErr = {code: 'lease: ' + (e.code || e.message), msg: String(e.message || '').slice(0, 160), at: Date.now(), kind: 'lease'}; }
    // (13 Nov, the user: offline then online, the game never reconnected: a claim that failed offline left leaseHeld false,
    // and resume, the renewal and flush all waited on it for ever; a failed claim is tried again until it lands)
    clearTimeout(this.leaseTimer); this.leaseTimer = setTimeout(() => { if (!document.hidden && !this.overlay) this.claim(!this.leaseHeld && force); }, this.leaseHeld ? RENEW_MS : 10000);
  }
  /* the app put away (or the page frozen): a save on its way is marked, to be woken when the app is seen again (RESUME) */
  onHide(){ if (this.inflight) this.inflight.hid = true; }
  /* the app seen again: a save that was on its way while it was away is sent again on a fresh connection, at once, and once
     more after RESUME.again if still unanswered; then the long waits (STALL.again) as before */
  onShow(){ const I = this.inflight; if (!I || !I.hid || (typeof document !== 'undefined' && document.hidden)) return; I.hid = false; note('push', 'woken on return');
    this.kick(); clearTimeout(this.stallT); this.stallT = setTimeout(() => { if (this.inflight !== I) return; I.kicks++; this.kick(); this.stalled(I); }, RESUME.again); }
  resume(back){ if (!this.user) return; if (back) this.resumedAt = Date.now();      /* (back: the app came back or online; watchNet's round every 15 s is not) */
    if (back){ this.onShow(); this.askNow(); }
    if (this.status === 'OFFLINE' && this.confirmed && !this.queued) this.queued = true;      /* (said offline with nothing waiting: a save sent proves the way is open again and clears the light) */
    if (this.listenDead){ this.relisten(); return; }
    if (this.F && this.F.enableNetwork && this.db && !this.kicking && (back || this.status === 'OFFLINE' || this.status === 'RETRYING')) this.F.enableNetwork(this.db).catch(() => {});      /* (nudge Firestore's own connection on the way back online; never while kick() has it off, nor from watchNet's round every 15 s while a save simply waits its turn: Firestore's network turned on and off under a write on its way is the likeliest cause of its own INTERNAL fault, the user, 27 Nov) */
    if (this.confirmed && !this.overlay) this.claim();      /* (13 Nov: also when the last claim failed offline, not only when it is held) */
    if (this.queued) this.flush(); }
  /* the run's listener died (an error ends it): start the account's listeners again once online; firstRead settles as at launch */
  relisten(){ clearTimeout(this.relistenT); if (!this.user || this.user.isAnonymous) return;
    const n = this.relistenN = (this.relistenN || 0) + 1, ms = Math.min(60000, 1500*2**Math.min(6, n - 1));      /* (again and again while truly offline: 1.5 s, then longer, a minute at most; a read that lands starts it over) */
    this.relistenT = setTimeout(() => { if (!this.listenDead || !this.user) return; this.listenDead = false; this.onUser(this.user); }, ms); }
  /* a watch in case the browser never says 'online' (an app on the Home Screen often does not): every 15 s, back online
     with a save waiting or no lease, try again (13 Nov) */
  watchNet(){ clearInterval(this.netT); let was = typeof navigator === 'undefined' || navigator.onLine !== false;
    this.netT = setInterval(() => { const on = typeof navigator === 'undefined' || navigator.onLine !== false;
      if (this.askFn && !this.askT) this.asked();      /* (its turn passed while hidden and no event told of the return) */
      if (!was || this.listenDead || this.queued || this.status === 'OFFLINE' || (this.confirmed && !this.leaseHeld && !this.overlay)) this.resume(); was = on; }, 15000); }      /* (tried whatever the browser says of the connection: it is often wrong after the app returns) */

  /* the game saved locally: send it when we can */
  /* (iq-m5-292) a stalled connection restarted: Firestore's stream on an iPhone can hang after the app comes back, every write
     waiting behind it; turning its network off and on again opens a fresh stream and sends what was waiting */
  async kick(){ if (this.kicking || !this.F || !this.db || !this.F.disableNetwork || !this.F.enableNetwork) return this.kicking || undefined; let done; this.kicking = new Promise(r => { done = r; }); this.kickedAt = Date.now(); note('push', 'connection restarted');
    try { await inTime(this.F.disableNetwork(this.db), STALL.kick); } catch (e){}
    try { await inTime(this.F.enableNetwork(this.db), STALL.kick); } catch (e){}
    this.kicking = false; done(); }
  push(now){ this.queued = true; if (now){ clearTimeout(this.timer); this.timer = 0; this.flush(); return; }
    if (!this.timer) this.timer = setTimeout(() => { this.timer = 0; this.flush(); }, Math.max(1500, GAP.ms - (Date.now() - (this.sentAt || 0)))); }      /* (one write in GAP.ms, iq-m5-324a) */
  async flush(){
    if (!this.queued) return;
    if (!this.user || !this.confirmed || !this.leaseHeld || this.overlay || this.holdPush || (this.h.busy && this.h.busy())) return;  /* (busy: a contract still being picked up, main.js restoring, 412) */  // stays queued (holdPush: the two saves being swapped, iq-m5-223); confirm/takeOver/resume call flush again
    // (13 Nov, the user: still "Offline" after the app came back: an app on the Home Screen often says it is offline for a
    // while after it returns, though it is not; the save is tried all the same, and only a save that fails says offline)
    // (iq-m5-289) one save on its way at a time: two at once could reach the cloud out of order (each is packed first),
    // the older last; one asked for meanwhile goes as soon as this one is done
    if (this.flushing) return;
    // (iq-m5-292, iq-m5-324a) a save the cloud has not answered is still on its way in Firestore's own queue, which keeps it
    // until it lands or is refused: never a second sent behind it, however long it takes; the newest goes the moment it settles
    if (this.inflight){ this.queued = true; return; }
    const L = this.h.getLocal(); if (!L) return;
    this.queued = false; this.status = 'SYNCING';
    const v = Math.max(L.baseV || 0, this.remote ? this.remote.v || 0 : 0, this.sentV()) + 1; this.noteSent(v);      /* (iq-m5-289) never a version sent before */
    const payload = wire({seed: L.seed, ticks: L.ticks, ropts: L.ropts || null, site: L.site || null, speed: L.speed, at: L.at, know: L.know || {}, growth: L.growth || {}, guildStart: L.guildStart || null, guild: L.guild || null, v, editedBy: DEVICE});
    this.flushing = true;
    let w = null;
    try {
      const uid = this.user.uid, P = await inTime(pack(payload, null, {part: this.partCap}), CONFIRM.pack); w = this.writeSave('run', payload, true, P); this.sentAt = Date.now();      /* (packed first: handed to Firestore at once, so saves reach the cloud in the order they were made) */
      const I = this.inflight = {w, at: Date.now(), kicks: 0, hid: typeof document !== 'undefined' && !!document.hidden}, mine = () => this.inflight === I;      /* (hid: sent while the app was away, woken on return: RESUME) */
      w.then(() => { this.heard(); if (this.user && this.user.uid === uid) this.landed(v, L.seed, payload);      /* (iq-m5-289) taken late, after the wait ran out: still ours, the base moves on */
          this.landedAt = Date.now(); this.took = this.landedAt - Math.max(I.at, this.kickedAt || 0); this.quietTried = false; if (!mine()) return; this.inflight = null; clearTimeout(this.stallT); this.status = 'SAVED'; this.lastErr = null; this.backoff = 5000; if (this.queued) setTimeout(() => this.flush(), 0); },
        e => { if (!mine()) return; this.inflight = null; clearTimeout(this.stallT); this.failed(e); });
      await inTime(w, CONFIRM.write);      // (iq-m5-282) a save the cloud never answers in time is said; it stays on its way
    } catch (e){
      if (w && e && e.code === 'deadline-exceeded' && this.inflight && this.inflight.w === w){      /* (unanswered, not refused: said, the connection woken once, then again only after the long waits) */
        this.status = this.offWord(); note('push', e.code); this.lastErr = {code: e.code, at: Date.now(), kind: 'push'};
        this.queued = true; const now = Date.now(); if (typeof document !== 'undefined' && document.hidden){ this.inflight.hid = true; this.flushing = false; return; }      /* (never restarted while hidden: the new stream would freeze too; woken on return, RESUME) */ if (!this.landedAt || this.quick || now - (this.resumedAt || 0) < 60000 || now - this.landedAt > STALL.again[0]) this.kick();      /* (woken at once only when nothing has landed for a while or the app has just come back, where an iPhone's stream hangs; a slow upload while saves land is let run) */
        this.stalled(this.inflight); }
      else if (!w && e && e.code === 'deadline-exceeded'){ this.queued = true; clearTimeout(this.retryT); this.retryT = setTimeout(() => this.flush(), this.backoff); }      /* (iq-m5-330c: packing slow on a busy phone is no refusal: tried again, the light amber, waiting) */
      else if (!w) this.failed(e);      /* (the pack failed: tried again after the backoff; a write refused is said by its own handler above) */
      this.flushing = false; return;
    }
    this.flushing = false; if (this.queued) setTimeout(() => this.flush(), 0);
  }
  /* a write refused or a pack that failed: said, and tried again after the backoff (doubling to two minutes) */
  failed(e){ const code = String((e && (e.code || e.message)) || '').replace(/^firestore\//, '');
    /* (the user, 27 Nov: the light red with "(FIRESTORE (11.0.2) INTERNAL)" though the next try landed a minute later) a
       passing fault (the SDK's own internal assertion, a dropped connection, the cloud busy) is tried again once at once,
       quietly, the light amber; only a second in a row since the last save landed turns it red */
    if (QUIET.test(code + ' ' + ((e && e.message) || '')) && !this.quietTried){ this.quietTried = true; this.queued = true; this.status = 'SYNCING'; note('push', 'quiet retry: ' + ((e && (e.code || e.message)) || 'failed'));
      clearTimeout(this.retryT); this.retryT = setTimeout(() => this.flush(), QUIET_MS); return; }
    if (/invalid-argument|too large|exceeds|payload/i.test(code + ' ' + ((e && e.message) || ''))) this.partCap = Math.max(PART_MIN, Math.floor((this.partCap || PART)/2));      /* (iq-m5-330c: refused as written: the next try in smaller parts, so a save always finds a form the cloud takes) */
    this.queued = true; this.status = this.offWord(); note('push', (e && (e.code || e.message)) || 'failed'); this.lastErr = {code: (e && (e.code || e.message)) || 'failed', at: Date.now(), kind: 'push'};
    clearTimeout(this.retryT); this.retryT = setTimeout(() => this.flush(), this.backoff); this.backoff = Math.min(120000, this.backoff*2); }      // (its own name: it once took the place of retry(), the error card's button)
  get quick(){ return this.took > 0 && this.took < CONFIRM.write/2; }      /* (this session's last save landed fast: STALL.quick) */
  /* (iq-m5-324a) a save still on its way after the long waits: the connection restarted again (a stream that hung when the app
     came back), never sooner, so a slow upload is never begun again from its first byte every few seconds */
  stalled(I){ clearTimeout(this.stallT); const W = this.quick ? [...STALL.quick, ...STALL.again] : STALL.again, ms = W[Math.min(I.kicks, W.length - 1)];
    this.stallT = setTimeout(() => { if (this.inflight !== I) return; if (typeof document !== 'undefined' && document.hidden){ I.hid = true; return; } I.kicks++; this.kick(); this.stalled(I); }, ms); }      /* (hidden: woken on return instead, RESUME) */
  /* a save kept aside in the cloud (never deleted): 'run_backup' (the save a choice did not keep) or 'run_prelaunch' */
  async keepAside(lane, save, from){
    if (!this.user || !this.F) return false;
    if (lane === 'run_backup' && save && freshLocal(save)) return true;      /* (a new guild's first hour, never synced: nothing to keep, never written beside a real guild, iq-m5-331) */
    try { await this.writeSave(lane, wire({...save, keptAt: Date.now(), from: from || 'device'})); return true; }
    catch (e){ note('aside', e.code || e.message); return false; }
  }
  async signIn(){
    if (this.mode !== 'signedout') return;
    this.h.flushLocal && this.h.flushLocal();
    const p = new this.A.GoogleAuthProvider(); this.signingIn = true; this.lastError = '';
    try {
      // an old guest guild is linked to the Google account so nothing is lost; otherwise a plain sign-in
      if (this.user && this.user.isAnonymous) await this.A.linkWithRedirect(this.user, p, this.A.browserPopupRedirectResolver);
      else await this.A.signInWithRedirect(this.auth, p, this.A.browserPopupRedirectResolver);
    } catch (e){ this.signingIn = false; this.lastError = 'Sign-in did not start. Try again.'; note('signin', e.code || e.message); }
  }
  retry(){ if (this.mode === 'error' || (this.mode === 'connecting' && this.slow)){ if (this.app) location.reload(); else this.start(); } }
}
