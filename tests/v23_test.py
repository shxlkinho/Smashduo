"""v2.3: su telefono in verticale il gioco non parte finché non si gira (blocco rotazione iPhone). Uso: python3 tests/v23_test.py"""
import asyncio, os, json
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
ME = {"name":"Mawu","cls":"forza","b":"normal","skin":"#8a5a3a","beard":0,"hs":"fade","hair":"#151515","shirt":"#ff6f61","trim":"#ffffff","shorts":"#14d1c6","acc":"band","accC":"#ffffff","chest":"none","fit":"none","pose":"cheer"}
PRE = {"me":ME,"v16":1,"nick":"Mawu","nickOk":1,"tut":1,"set":{"lang":"it","music":0,"sfx":0}}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, user_agent=UA, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("localStorage.setItem('smashduo1',%s)" % json.dumps(json.dumps(PRE)))
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        on = await pg.evaluate("()=>document.querySelector('#orientOv').classList.contains('on')")
        check(on, 'iPhone in verticale: compare "Gira il telefono"')
        await pg.screenshot(path=os.path.join(SH, 'v23_gira.png'))
        await pg.mouse.click(195, 700); await pg.wait_for_timeout(400)
        sc = await pg.evaluate("()=>__smash.ev(\"screen\")"); check(sc=='title', f'i tocchi non fanno partire il gioco ({sc})')
        await pg.set_viewport_size({'width': 844, 'height': 390}); await pg.wait_for_timeout(1000)
        check(not await pg.evaluate("()=>document.querySelector('#orientOv').classList.contains('on')"), 'girato in orizzontale: la schermata sparisce')
        await pg.evaluate("()=>__smash.ev('(()=>{__smash.beginMatch([\"me\",\"kossi\",\"zuri\",\"rocco\"],CTM.lido,11,1,2,false)})')()"); await pg.wait_for_timeout(600)
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(1000)
        st = await pg.evaluate("()=>__smash.ev('(()=>[GM.paused,document.querySelector(\"#orientOv\").classList.contains(\"on\")])')()")
        check(st == [True, True], f'in partita offline girato in verticale: pausa automatica {st}')
        await pg.set_viewport_size({'width': 844, 'height': 390}); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=os.path.join(SH, 'v23_pausa.png'))
        await ctx.close()
        # PC: niente schermata anche con finestra stretta
        pg2 = await b.new_page(viewport={'width': 500, 'height': 800}); await pg2.goto(URL); await pg2.wait_for_timeout(800)
        check(not await pg2.evaluate("()=>document.querySelector('#orientOv').classList.contains('on')"), 'PC: nessun blocco')
        check(not errs, 'nessun errore JS ' + str(errs[:3]))
        await b.close()
    print('\nFALLITI: ' + ', '.join(fails) if fails else '\nTutto OK')
asyncio.run(main())
