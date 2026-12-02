"""v1.6.2: lingua (italiano/inglese), scelta dalla schermata iniziale e dalle opzioni, palla infuocata nella schermata iniziale.
Uso: python3 tests/lang_test.py"""
import asyncio, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, c): return await pg.evaluate("c=>__smash.ev('('+c+')')()", c)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 844, 'height': 390}, locale='en-US'); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        check(await pg.evaluate("()=>document.querySelector('#startBtn').textContent") == 'Tap to start', 'telefono in inglese: gioco in inglese')
        check(await pg.evaluate("()=>{const i=document.querySelector('.tBall');return !!i&&i.naturalWidth>0&&i.getBoundingClientRect().left>innerWidth/2}"), 'palla infuocata a destra nella schermata iniziale')
        await pg.click('#tLang [data-l=it]'); await pg.wait_for_timeout(800)
        check(await pg.evaluate("()=>document.querySelector('#startBtn').textContent") == 'Tocca per iniziare', 'IT dalla schermata iniziale: italiano')
        await pg.reload(); await pg.wait_for_timeout(500)
        check(await pg.evaluate("()=>document.querySelector('#startBtn').textContent") == 'Tocca per iniziare', 'la scelta resta dopo la riapertura')
        await E(pg, "()=>{S.nickOk=1;S.v16=1;S.me=Object.assign({},DEFME,{name:'T'});save()}")
        await pg.click('#startBtn', force=True); await pg.wait_for_timeout(500)
        await E(pg, "()=>{show('opts');renderOpts()}"); await pg.wait_for_timeout(200)
        await pg.click('#segLg button:nth-child(2)', force=True); await pg.wait_for_timeout(900)
        check(await E(pg, "()=>LANG") == 'en' and await pg.evaluate("()=>document.querySelector('#startBtn').textContent") == 'Tap to start', 'cambio lingua dalle opzioni')
        check(await E(pg, "()=>tr('Vittorie 3 · Sconfitte 2')") == 'Wins 3 · Losses 2' and await E(pg, "()=>tr('METEORA!')") == 'METEOR!', 'frasi con numeri e scritte del campo tradotte')
        check(not errs, f'nessun errore {errs[:3]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
