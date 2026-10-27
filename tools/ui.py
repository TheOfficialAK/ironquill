from playwright.sync_api import sync_playwright
OUT='/tmp/claude-0/-home-claude/b90e531d-981e-5b34-a149-42d3a1b51202/scratchpad/'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':390,'height':844}, device_scale_factor=3)
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('ironquill.m1.run', JSON.stringify({seed: 31676, ticks: 0, speed: 1, at: Date.now()}))")
    pg.goto('http://localhost:8765/index.html'); pg.add_style_tag(content='#safe{height:59px !important} #safeb{height:34px !important}')
    pg.wait_for_function('window.__iq && window.__iq.run'); pg.evaluate("window.dispatchEvent(new Event('resize'))")
    pg.evaluate("window.__iq.setSpeed(0); window.__iq.step(4800)")
    shots = [("hero", "window.__iq.hud.open({k:'hero', id: window.__iq.run.heroes[0].id}); window.__iq.hud.sel='weapon'"),
             ("hero2", "window.__iq.hud.open({k:'hero', id: window.__iq.run.heroes[2].id})"),
             ("log", "window.__iq.hud.open({k:'log'})"), ("map", "window.__iq.hud.open({k:'map'})"),
             ("supply", "window.__iq.hud.open({k:'supply', key:'pot_hp'})")]
    for name, js in shots:
        pg.evaluate(js); pg.wait_for_timeout(300); pg.screenshot(path=OUT+f'ui_{name}.png')
    # boss info: step to the lieutenant
    pg.evaluate("window.__iq.hud.modal=null; (()=>{for(let i=0;i<20000;i++){window.__iq.step(1); if (window.__iq.run.foes.some(f=>f.kit&&f.aware&&f.alive)) break;} const f=window.__iq.run.foes.find(f=>f.kit&&f.aware); window.__iq.hud.open({k:'boss', id:f.id});})()")
    pg.wait_for_timeout(300); pg.screenshot(path=OUT+'ui_boss.png')
    print(errs[:5]); b.close()
