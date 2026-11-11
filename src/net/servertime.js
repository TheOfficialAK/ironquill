/* Time away by the server's clock (iq-m5-216; the 25 Oct design: "Time away: measured with Firebase's server clock, so
   changing devices or the phone clock can't skip or repeat time").
   The server's time is read once when the game loads (and again when it comes back to the front): a HEAD request for
   the page itself, which the offline shell never answers (sw.js serves GET only), so it reaches Firebase Hosting and
   its Date header is the server's clock. The offset from the device's clock is kept for the session; every save is
   stamped in the server's time too (g.atS), and a save adopted from the cloud by its own server stamp (the head's
   serverAt, src/net/cloud.js writeSave). An absence is measured by the server: never more than it says, never
   negative. Offline the device's clock stands in, capped (CLOCK_TUNE.offlineCap), and the save light's line says so. */
export const CLOCK_TUNE = {
  wait: 2500,            // ms the first read may take before the device's clock stands in
  offlineCap: 24*3600,   // s: an absence read from the device's clock alone counts at most a day
  slack: 120,            // s: a device stamp may run this far past the server's before it is doubted
};
export const CLOCK = {offset: null, src: 'none', at: 0, rtt: 0, note: null, capped: false};
let pending = null;

const dateOf = r => { const d = r && r.headers && r.headers.get('date'); const t = d ? Date.parse(d) : NaN; return Number.isFinite(t) ? t : null; };

/* read the server's clock (once a call; overlapping calls share one request). Resolves to the offset in ms, or null */
export function readServerClock(wait = CLOCK_TUNE.wait){
  if (pending) return pending;
  if (typeof fetch !== 'function' || typeof location === 'undefined'){ CLOCK.src = 'device'; return Promise.resolve(null); }
  const ask = (async () => {
    const t0 = Date.now(), ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => ctl && ctl.abort(), wait);
    try {
      const url = new URL(location.href); url.hash = ''; url.searchParams.set('clock', String(t0));
      const r = await fetch(url.href, {method: 'HEAD', cache: 'no-store', signal: ctl ? ctl.signal : undefined});
      const t1 = Date.now(), srv = dateOf(r);
      if (srv == null) throw new Error('no date');
      // the Date header is whole seconds, stamped somewhere inside the round trip: its middle, plus half a second
      CLOCK.offset = srv + 500 - (t0 + t1)/2; CLOCK.rtt = t1 - t0; CLOCK.src = 'server'; CLOCK.at = t1; CLOCK.note = null;
      return CLOCK.offset;
    } catch (e){
      if (CLOCK.offset == null) CLOCK.src = 'device';      // (a later read that fails keeps the offset already known)
      return CLOCK.offset;
    } finally { clearTimeout(timer); pending = null; }
  })();
  pending = ask; return ask;
}

/* the server's time now (ms), or null when it has not been read */
export function serverNow(){ return CLOCK.offset == null ? null : Date.now() + CLOCK.offset; }
/* the stamp a save carries in the server's time (g.atS), or null offline */
export function stampS(){ const n = serverNow(); return n == null ? null : Math.round(n); }

/* seconds away since a save: atS its server stamp (or the cloud head's serverAt), at its device stamp. By the server's
   clock when it is known: never more than it says, never negative. Offline, the device's clock, capped at a day */
export function awayFrom(at, atS){
  const now = Date.now(), dev = at ? (now - at)/1000 : 0, S = serverNow();
  CLOCK.capped = false;
  if (S != null){
    if (atS) return Math.max(0, (S - atS)/1000);
    // an older save stamped by the device only: the server's reading of that stamp, never more than either says
    return Math.max(0, Math.min(dev, (S - at)/1000));
  }
  if (dev > CLOCK_TUNE.offlineCap){ CLOCK.capped = true; CLOCK.note = 'Time away read from this device\'s clock (no connection): counted up to a day.'; return CLOCK_TUNE.offlineCap; }
  if (at && now < at - CLOCK_TUNE.slack*1000) CLOCK.note = 'This device\'s clock is behind the save: no time away was counted.';
  else if (dev > 30) CLOCK.note = 'Time away read from this device\'s clock (no connection).';
  return Math.max(0, dev);
}
/* a cloud head's server stamp (a Firestore Timestamp, or what JSON makes of one), in ms */
export function stampOf(v){
  if (!v) return null; if (typeof v === 'number') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  if (typeof v.seconds === 'number') return v.seconds*1000 + Math.round((v.nanoseconds || 0)/1e6);
  return null;
}
/* for the save light (view/header.js saveState) and the policing */
export function clockLine(){ return CLOCK.src === 'server' ? null : CLOCK.note; }
