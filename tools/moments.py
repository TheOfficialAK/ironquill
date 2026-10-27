# Screenshot interesting moments: step the live page until a condition holds, then capture.
import sys
from playwright.sync_api import sync_playwright
OUT = '/tmp/claude-0/-home-claude/b90e531d-981e-5b34-a149-42d3a1b51202/scratchpad/'
seed = int(sys.argv[1]) if len(sys.argv) > 1 else 7919
conds = {
  'lt_cast': "r.foes.some(f => f.kit && f.lt && f.alive && f.aware && f.cast)",
  'lt_zone': "r.zones.some(z => z.t > 0 && z.t < z.dur*.6) && r.foes.some(f => f.lt && f.alive)",
  'warden_slam': "r.zones.some(z => z.kind === 'slam' && z.t > 0 && z.t < 1.0)",
  'warden_cage': "r.heroes.some(h => h.caged) && r.foes.some(f => f.kit === 'warden' && f.alive)",
  'warden_shell': "r.foes.some(f => f.kit === 'warden' && f.immune)",
  'talk_crypt': "r.bubbles.length && r.heroes.some(h => { const rm = r.d.roomOf[Math.floor(h.y)*r.d.W + Math.floor(h.x)]; return rm >= 0 && r.d.rooms[rm].type === 'crypt'; }) && !r.inFight",
  'search': "r.heroes.some(h => h.act && h.act.phase === 'do' && h.act.t > .3) && !r.inFight",
  'library': "r.heroes.every(h => { const rm = r.d.roomOf[Math.floor(h.y)*r.d.W + Math.floor(h.x)]; return rm >= 0 && r.d.rooms[rm].type === 'library'; }) && r.bubbles.length",
  'guard': "r.heroes.filter(h => { const rm = r.d.roomOf[Math.floor(h.y)*r.d.W + Math.floor(h.x)]; return rm >= 0 && ['guard','armoury','shrine'].includes(r.d.rooms[rm].type); }).length >= 3 && !r.inFight",
}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(f"localStorage.setItem('ironquill.m1.run', JSON.stringify({{seed: {seed}, ticks: 0, speed: 1, at: Date.now()}}))")
    pg.goto('http://localhost:8765/index.html'); pg.add_style_tag(content='#safe{height:59px !important} #safeb{height:34px !important}')
    pg.wait_for_function('window.__iq && window.__iq.run'); pg.evaluate("window.dispatchEvent(new Event('resize'))")
    for name in (sys.argv[2:] or list(conds)):
        found = pg.evaluate(f"(() => {{ for (let i = 0; i < 60000; i++){{ window.__iq.step(1); const r = window.__iq.run; if (r.result) return 'ended'; if ({conds[name]}) return r.t; }} return null; }})()")
        pg.evaluate("window.__iq.setSpeed(0); window.__iq.step(4)"); pg.wait_for_timeout(400); pg.evaluate("window.__iq.setSpeed(1)")
        pg.screenshot(path=OUT + f'mo_{name}.png'); print(name, found)
    print(errs[:5]); b.close()
