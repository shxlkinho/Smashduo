"""v2.6: menu modalità nuovo + fix del menu che non rispondeva dopo la partita (tocco "fantasma" su Menu).
Uso: python3 tests/v26_test.py"""
import asyncio, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, c): return await pg.evaluate("c=>__smash.ev('('+c+')')()", c)
async def page(b, vw, vh):
    ctx = await b.new_context(viewport={'width': vw, 'height': vh}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(800); await pg.tap('#startBtn'); await pg.wait_for_timeout(300)
    await E(pg, "()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:'Test'});save();document.querySelectorAll('.ov.on').forEach(o=>o.classList.remove('on'));show('menu')}")
    return pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        print('[fine partita -> Menu]')
        for vw, vh in [(844, 390), (667, 375), (932, 430)]:
            for start in ["()=>{lobbySelect('libera','2v2');beginMatch(CH.slice(0,4).map(c=>c.id),CTM.lido,3,1,2,false)}",
                          "()=>{beginMatch(CH.slice(0,4).map(c=>c.id),CTM.lido,3,1,2,true)}"]:
                pg, errs = await page(b, vw, vh)
                await E(pg, start); await pg.wait_for_timeout(300)
                await E(pg, "()=>{GM.paused=false;let n=0;while(!GM.over&&n<200000){update(STEP);n++}}"); await pg.wait_for_timeout(2500)
                await pg.tap('#menuBtn'); await pg.wait_for_timeout(900)
                r = await E(pg, "()=>[screen,LB.sheet,$('#lSheet').classList.contains('on'),$('#endOv').classList.contains('on')]")
                el = await pg.query_selector('#menu [data-go="missions"]'); bb = await el.bounding_box()
                await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(400)
                s = await E(pg, "()=>screen")
                check(r == ['menu', False, False, False] and s == 'missions' and not errs, f'{vw}x{vh} {"ranked" if "true" in start else "libera"}: menu pulito e cliccabile {r} -> {s} {errs[:1]}')
                await pg.context.close()
        print('[menu modalità]')
        pg, errs = await page(b, 1024, 473)
        await E(pg, "()=>lobbySheet(true)"); await pg.wait_for_timeout(700)
        r = await E(pg, "()=>[...document.querySelectorAll('#modes canvas')].map(c=>c.dataset.art+':'+c.height)")
        check(all(x.endswith(':96') for x in r) and len(r) == 4, 'disegni nuovi a 96 px ' + str(r))
        await pg.click('#mpNet button[data-net=off]'); await pg.wait_for_timeout(300)
        r = await E(pg, "()=>$('#lSheet .mp-card.free canvas').dataset.art")
        check(r == 'play', 'Offline: spiaggia al tramonto ' + r)
        r = await E(pg, "()=>{const o=[];document.querySelectorAll('#modes .mp-card').forEach(c=>{const cr=c.getBoundingClientRect();c.querySelectorAll('.mp-t,.mp-fmts button').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>cr.right+1||e.scrollWidth>e.clientWidth+2)o.push(e.textContent)})});return o}")
        check(not r, 'nessun testo esce dalle card ' + str(r))
        await pg.screenshot(path=os.path.join(os.path.dirname(__file__), 'shots', 'v26_modes.png')) if os.path.isdir(os.path.join(os.path.dirname(__file__), 'shots')) else None
        await b.close()
    print('\nTutto OK' if not fails else f'\n{len(fails)} FALLITI')
asyncio.run(main())
