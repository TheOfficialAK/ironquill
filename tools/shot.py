import sys
from playwright.sync_api import sync_playwright
steps = [int(x) for x in (sys.argv[1:] or ['600'])]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width':390,'height':844}, device_scale_factor=3)
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.add_init_script("localStorage.setItem('ironquill.m1.run', JSON.stringify({seed: 7919, ticks: 0, speed: 1, at: Date.now()}))")
    pg.goto('http://localhost:8765/index.html')
    pg.add_style_tag(content='#safe{height:59px !important} #safeb{height:34px !important}')
    pg.wait_for_function('window.__iq && window.__iq.run', timeout=15000)
    pg.evaluate("window.dispatchEvent(new Event('resize'))")
    total = 0
    for i, s in enumerate(steps):
        pg.evaluate(f"window.__iq.step({s - total})"); total = s
        pg.wait_for_timeout(700)
        pg.screenshot(path=f'/tmp/claude-0/-home-claude/b90e531d-981e-5b34-a149-42d3a1b51202/scratchpad/m1_{i}.png')
    print(errs[:10])
    print(pg.evaluate("JSON.stringify({t: window.__iq.run.t, floor: window.__iq.run.floorIdx, log: window.__iq.run.log.slice(-3).map(l=>l.text)})"))
    b.close()
