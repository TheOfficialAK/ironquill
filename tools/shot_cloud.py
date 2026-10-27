from playwright.sync_api import sync_playwright
OUT='/tmp/claude-0/-home-claude/b90e531d-981e-5b34-a149-42d3a1b51202/scratchpad/'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':390,'height':844}, device_scale_factor=3)
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('ironquill.m1.run', JSON.stringify({seed: 7919, ticks: 2000, speed: 1, at: Date.now()}))")
    pg.goto('http://localhost:8765/index.html'); pg.add_style_tag(content='#safe{height:47px !important}')
    pg.wait_for_function('window.__iq && window.__iq.run'); pg.evaluate("window.dispatchEvent(new Event('resize'))")
    pg.evaluate("Object.assign(window.__iq.cloud, {mode:'guest', status:'SAVED', user:{isAnonymous:true}})"); pg.wait_for_timeout(500)
    pg.screenshot(path=OUT+'cloud_0.png')
    pg.evaluate("window.__iq.cloud.overlay = {kind:'conflict', local:{ticks:12000,at:Date.now()-600000}, remote:{ticks:30000,at:Date.now()-7200000}}"); pg.wait_for_timeout(400)
    pg.screenshot(path=OUT+'cloud_1.png')
    pg.evaluate("window.__iq.cloud.overlay = {kind:'elsewhere'}"); pg.wait_for_timeout(400)
    pg.screenshot(path=OUT+'cloud_2.png')
    print(errs); b.close()
