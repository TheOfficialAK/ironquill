/* Cloud saves on Firebase: a Google account is required to play (an old guest save is linked to it, not lost), and one
   device runs the guild at a time. Offline, a device that has signed in before keeps playing on its local save.
   Rules kept from the sync playbook:
   - nothing is pushed until this session has read the cloud once (a fresh device never overwrites a good save)
   - own write echoes (hasPendingWrites) are never adopted
   - a push that cannot go now is queued or re-armed, never dropped
   - the local base version is adopted only after the write commits
   - every payload is JSON round-tripped
   - when two saves really disagree the player picks, and the other one is kept as a backup, never deleted */
import { firebaseConfig, OWNER_EMAIL } from './firebase-config.js';
import { SAVE_EPOCH, fromBefore } from './epoch.js';      // the launch wipe (iq-m5-132)

const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';
const LEASE_MS = 150000, RENEW_MS = 60000;
const wire = o => JSON.parse(JSON.stringify(o));
const DEVICE = (() => { try { let d = localStorage.getItem('ironquill.device'); if (!d){ d = Math.random().toString(36).slice(2, 10); localStorage.setItem('ironquill.device', d); } return d; } catch (e) { return 'nostore'; } })();
const DIAG = 'ironquill.cloud.last';
function note(kind, msg){ try { localStorage.setItem(DIAG, JSON.stringify({kind, msg: String(msg).slice(0, 300), at: Date.now()})); } catch (e) {} }

/* a local save that has never been synced and is still a new guild's first day or two (no contract settled) */
const freshLocal = L => !(L.baseV > 0) && (!L.guild || (!(L.guild.contracts > 0) && (L.guild.clock || 0) < 3600));

export class Cloud {
  /* hooks: getLocal() -> save, adopt(save), setBase(v, seed), pause(bool) */
  constructor(hooks){
    this.h = hooks; this.mode = firebaseConfig ? 'connecting' : 'off'; this.status = ''; this.overlay = null; this.user = null;
    this.confirmed = false; this.queued = false; this.timer = 0; this.backoff = 5000; this.remote = null; this.leaseHeld = false; this.unsubs = [];
  }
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
    if (this.mode === 'off' || this.mode === 'google') return false;
    if (this.mode === 'error' || (this.mode === 'connecting' && this.slow)) return !this.knownAccount;
    return true;
  }
  get knownAccount(){ try { return !!localStorage.getItem('ironquill.account'); } catch (e) { return false; } }

  async start(){
    if (!firebaseConfig) return;
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]dev=1/.test(location.search)){ this.mode = 'off'; return; }   // local testing only
    this.mode = 'connecting'; this.lastError = '';
    clearTimeout(this.slowT); this.slow = false; this.slowT = setTimeout(() => { this.slow = true; }, 8000);
    try {
      const [{initializeApp}, A, F] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
      this.A = A; this.F = F;
      if (this.app) return;                                     // already running; auth state drives the rest
      const app = this.app = initializeApp(firebaseConfig);
      this.auth = A.initializeAuth(app, {persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], popupRedirectResolver: A.browserPopupRedirectResolver});
      this.db = F.initializeFirestore(app, {localCache: F.persistentLocalCache({tabManager: F.persistentMultipleTabManager()})});
      // coming back from Google: a guest linked to an account that already has a guild switches to that account
      try { await A.getRedirectResult(this.auth); }
      catch (e){
        if (e.code === 'auth/credential-already-in-use'){ const cred = A.GoogleAuthProvider.credentialFromError(e); if (cred) await A.signInWithCredential(this.auth, cred); }
        else { note('redirect', e.code || e.message); this.lastError = 'Sign-in did not finish. Try again.'; }
      }
      A.onAuthStateChanged(this.auth, u => this.onUser(u));
      for (const ev of ['online', 'focus']) window.addEventListener(ev, () => this.resume());
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.resume(); });
    } catch (e){ this.mode = 'error'; note('start', e.message); }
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
    if (last && last !== u.uid) this.h.setBase(0, null);
    try { localStorage.setItem('ironquill.uid', u.uid); } catch (e) {}
    this.user = u; this.mode = 'google'; this.status = 'SYNCING';
    const {doc, onSnapshot} = this.F;
    this.runRef = doc(this.db, 'guilds', u.uid, 'lanes', 'run');
    this.leaseRef = doc(this.db, 'guilds', u.uid, 'lanes', 'lease');
    this.backupRef = doc(this.db, 'guilds', u.uid, 'lanes', 'run_backup');
    this.prelaunchRef = doc(this.db, 'guilds', u.uid, 'lanes', 'run_prelaunch');      // the save from before the launch wipe (src/net/epoch.js)
    let first = true;
    this.unsubs.push(onSnapshot(this.runRef, s => {
      if (s.metadata.hasPendingWrites) return;                    // our own write echo
      if (s.metadata.fromCache && first && navigator.onLine) return; // wait for the server's answer before trusting it
      this.remote = s.exists() ? s.data() : null;
      if (first){ first = false; this.firstRead(); }
    }, e => { this.status = 'OFFLINE'; note('listen', e.code || e.message); }));
    this.unsubs.push(onSnapshot(this.leaseRef, s => {
      if (s.metadata.hasPendingWrites || !this.confirmed) return;
      const L = s.data();
      if (L && L.device !== DEVICE && L.until > Date.now() && this.leaseHeld){ this.leaseHeld = false; this.overlay = {kind: 'elsewhere', taken: true}; this.h.pause(true); }
    }));
  }

  /* first confirmed read this session: decide whose save is the truth */
  async firstRead(){
    const R = this.remote, L = this.h.getLocal();
    // someone else holds the guild right now?
    let lease = null; try { const s = await this.F.getDoc(this.leaseRef); lease = s.exists() ? s.data() : null; } catch (e) {}
    if (lease && lease.device !== DEVICE && lease.until > Date.now()){ this.overlay = {kind: 'elsewhere'}; this.h.pause(true); return; }
    await this.settle(R, L);
  }
  async settle(R, L){
    // the launch wipe (src/net/epoch.js): a cloud save from before this epoch is kept in its own document, never deleted,
    // and the new guild takes its place
    if (fromBefore(R)){ await this.prelaunch(R); R = this.remote = null; this.h.setBase(0, null); }
    if (!R){ this.confirm(); return; }                               // empty cloud: ours is the only save
    // a device that has never synced and holds only a new guild (a second device, or any device after the launch wipe)
    // takes the cloud's guild: a fresh device never overwrites a good save (iq-m5-132: with no contract under way on
    // either side, both seeds were null, "the same contract", and the fresh guild was pushed over the real one)
    if (!L || freshLocal(L)){ this.h.adopt(R); this.h.setBase(R.v, R.seed); this.confirm(); return; }
    if (R.seed != null && R.seed === L.seed){                        // same contract: progress only grows, take the furthest
      if (R.ticks > L.ticks) this.h.adopt(R);
      this.h.setBase(R.v, R.seed); this.confirm(); return; }
    if ((L.baseV || 0) === R.v){ this.confirm(); return; }           // cloud unchanged since we last synced: ours is newer
    this.overlay = {kind: 'conflict', local: L, remote: R}; this.h.pause(true);
  }
  async prelaunch(R){
    try { const s = await this.F.getDoc(this.prelaunchRef); if (!s.exists()) await this.F.setDoc(this.prelaunchRef, wire({...R, keptAt: Date.now(), from: 'before ' + SAVE_EPOCH})); }
    catch (e){ note('prelaunch', e.code || e.message); } }
  confirm(){
    this.confirmed = true; this.status = 'SAVED'; this.claim();
    this.queued = true; this.flush();
  }
  async resolve(which){
    const o = this.overlay; if (!o || o.kind !== 'conflict') return;
    const keep = which === 'cloud' ? o.remote : o.local, other = which === 'cloud' ? o.local : o.remote;
    try { await this.F.setDoc(this.backupRef, wire({...other, keptAt: Date.now(), from: which === 'cloud' ? 'device' : 'cloud'})); } catch (e){ note('backup', e.code || e.message); }
    if (which === 'cloud') this.h.adopt(o.remote);
    this.h.setBase(o.remote.v, o.remote.seed);
    this.overlay = null; this.h.pause(false); this.confirm();
  }
  async takeOver(){
    this.overlay = null; this.status = 'SYNCING';
    try { const s = await this.F.getDoc(this.runRef); this.remote = s.exists() ? s.data() : null; } catch (e) {}
    const R = this.remote;
    if (fromBefore(R)) await this.prelaunch(R);
    if (R && !fromBefore(R)){ this.h.adopt(R); this.h.setBase(R.v, R.seed); }      // (never a save from before the launch wipe, src/net/epoch.js)
    this.h.pause(false); this.confirm();
  }
  async claim(){
    if (!this.confirmed || !this.user) return;
    try { await this.F.setDoc(this.leaseRef, {device: DEVICE, until: Date.now() + LEASE_MS, at: this.F.serverTimestamp()}); this.leaseHeld = true; if (this.queued) this.flush(); }
    catch (e){ note('lease', e.code || e.message); }
    clearTimeout(this.leaseTimer); this.leaseTimer = setTimeout(() => { if (this.leaseHeld && !document.hidden) this.claim(); }, RENEW_MS);
  }
  resume(){ if (!this.user) return; if (this.leaseHeld) this.claim(); if (this.queued) this.flush(); }

  /* the game saved locally: send it when we can */
  push(){ this.queued = true; if (!this.timer) this.timer = setTimeout(() => { this.timer = 0; this.flush(); }, 1500); }
  async flush(){
    if (!this.queued) return;
    if (!this.user || !this.confirmed || !this.leaseHeld || this.overlay) return;  // stays queued; confirm/takeOver/resume call flush again
    if (!navigator.onLine){ this.status = 'OFFLINE'; return; }                   // 'online' calls resume
    const L = this.h.getLocal(); if (!L) return;
    this.queued = false; this.status = 'SYNCING';
    const v = Math.max(L.baseV || 0, this.remote ? this.remote.v : 0) + 1;
    const payload = wire({epoch: SAVE_EPOCH, seed: L.seed, ticks: L.ticks, speed: L.speed, at: L.at, know: L.know || {}, growth: L.growth || {}, guildStart: L.guildStart || null, guild: L.guild || null, v, editedBy: DEVICE});
    try {
      await this.F.setDoc(this.runRef, {...payload, serverAt: this.F.serverTimestamp()});
      this.h.setBase(v, L.seed); this.remote = payload; this.status = 'SAVED'; this.backoff = 5000;
    } catch (e){
      this.queued = true; this.status = 'RETRYING'; note('push', e.code || e.message);
      clearTimeout(this.retryT); this.retryT = setTimeout(() => this.flush(), this.backoff);      // (its own name: this.retry is the TRY AGAIN method, iq-m5-132) this.backoff = Math.min(120000, this.backoff*2);
    }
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
  retry(){ if (this.mode === 'error'){ if (this.app) location.reload(); else this.start(); } }
}
