// temporary (449): laid before tools/sceneframe.cjs by the probe: if its page stands still for HANG seconds, says where
const pw = require('playwright'), lu = pw.chromium.launch.bind(pw.chromium), LIM = +(process.env.HANG || 480)*1000;
pw.chromium.launch = async o => { const b = await lu(o), T0 = Date.now(); let last = Date.now(); const w = console.log.bind(console); console.log = (...a) => { last = Date.now(); w(`[${Math.round((last - T0)/1000)}s]`, ...a); };
  b.on('disconnected', () => w('HW browser gone'));
  const cx = b.newContext.bind(b); b.newContext = async q => { const c = await cx(q); c.on('page', p => { p.on('crash', () => w('HW PAGE CRASHED')); p.on('pageerror', e => w('HW page error', String(e.stack || e).slice(0, 400)));
      const t = setInterval(async () => { if (Date.now() - last < LIM) return; clearInterval(t); w(`HW still for ${LIM/1000} s, at ${Math.round((Date.now() - T0)/1000)} s`);
        try { const s = await c.newCDPSession(p); await s.send('Debugger.enable'); let got = false;
          s.on('Debugger.paused', async e => { got = true; w('HW STACK\n' + e.callFrames.slice(0, 25).map(f => `   ${f.functionName || '(anon)'} ${f.url.split('/src/').pop()}:${f.location.lineNumber + 1}:${f.location.columnNumber + 1}`).join('\n'));
            for (const f of e.callFrames.slice(0, 4)) for (const sc of f.scopeChain.slice(0, 2)) if (sc.type !== 'global' && sc.type !== 'module') try { const r = await s.send('Runtime.getProperties', {objectId: sc.object.objectId, ownProperties: true}); w(`   ${f.functionName}: ` + r.result.slice(0, 40).map(x => x.name + '=' + (x.value ? x.value.value !== undefined ? x.value.value : x.value.description : '')).join(', ').slice(0, 1200)); } catch (x) {}
            await s.send('Debugger.resume').catch(() => {}); });
          for (let i = 0; i < 4; i++){ got = false; await Promise.race([s.send('Debugger.pause'), new Promise(r => setTimeout(r, 5000))]); await new Promise(r => setTimeout(r, 6000)); w('HW paused in script: ' + got); if (!got) break; }
          const live = await Promise.race([p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(`${n} frames in 3 s, vis ${document.visibilityState}, chip ${(globalThis.__IQ_GL || {}).on}, mode ${window.__iq.hud.mode}`); }; requestAnimationFrame(f); setTimeout(() => r('no frames at all in 8 s'), 8000); })), new Promise(r => setTimeout(() => r('page does not answer'), 20000))]); w('HW ' + live); } catch (e) { w('HW ' + String(e).slice(0, 300)); }
        process.exit(3); }, 5000); t.unref(); b.on('disconnected', () => clearInterval(t)); }); return c; };
  return b; };
