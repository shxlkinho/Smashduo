"""v1.6.1: pulsanti di fine partita, impostazioni che scorrono, niente aiuto assistito, dono Developer Gift.
Uso: python3 tests/v161_test.py"""
import asyncio, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, c): return await pg.evaluate("c=>__smash.ev('('+c+')')()", c)
async def boot(pg, nick):
    await pg.goto(URL); await pg.wait_for_timeout(400)
    await E(pg, "()=>{S.nickOk=1;S.nick='%s';S.v16=1;S.tut=1;S.me=Object.assign({},DEFME,{name:'%s'});save()}" % (nick, nick))
    await pg.tap('#startBtn'); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(**p.devices['iPhone SE landscape']); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg, 'Tst')
        check(await E(pg, "()=>S.set.assist===0&&!document.querySelector('#segAs')"), 'aiuto assistito tolto')
        # fine partita vera e tocchi
        await E(pg, "()=>{lobbySelect('libera','2v2')}"); await pg.tap('#lReady'); await pg.wait_for_timeout(300); await pg.tap('#goMatch'); await pg.wait_for_timeout(1200)
        for rnd in range(2):
            await E(pg, "()=>{GM.teams[0].score=14;GM.teams[1].score=14}")
            for i in range(90):
                await pg.wait_for_timeout(500)
                if await pg.evaluate("()=>document.querySelector('#endOv').classList.contains('on')"): break
            await pg.wait_for_timeout(1200)
            gap = await pg.evaluate("()=>innerHeight-document.querySelector('#againBtn').getBoundingClientRect().bottom")
            check(gap >= 30, f'pulsanti lontani dal bordo basso ({gap:.0f}px)')
            if rnd == 0:
                await pg.screenshot(path=os.path.join(SH, 'fine_partita.png'))
                await pg.tap('#againBtn'); await pg.wait_for_timeout(800)
                check(await E(pg, "()=>screen==='game'&&!document.querySelector('#endOv').classList.contains('on')&&GM.teams[0].score===0"), 'Rivincita riparte')
            else:
                await pg.tap('#menuBtn'); await pg.wait_for_timeout(800)
                check(await E(pg, "()=>screen==='menu'"), 'Menu torna al menu')
        # impostazioni che scorrono
        await E(pg, "()=>{show('opts');renderOpts()}"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("()=>{const e=document.querySelector('#optsBody').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2]}")
        await pg.mouse.move(*r); await pg.mouse.down()
        for i in range(10): await pg.mouse.move(r[0], r[1] - i * 15)
        await pg.mouse.up(); await pg.wait_for_timeout(300)
        sc = await pg.evaluate("()=>{const e=document.querySelector('#optsBody');return [e.scrollTop,e.scrollHeight-e.clientHeight]}")
        check(sc[1] > 0 and sc[0] >= sc[1] - 2, f'le impostazioni scorrono fino in fondo {sc}')
        await E(pg, "()=>show('menu')")
        # dono: Samuel
        await E(pg, "()=>{ON.state='on';ON.sb=ON.sb||null;ON.user={id:'308b1f52-a4dd-49eb-9030-f8f6d1bcb031'};ON.prof={nickname:'Samuel'}}"); await pg.wait_for_timeout(2000)
        check(await E(pg, "()=>document.querySelector('#giftOv').classList.contains('on')&&!!S.own['chest:star']"), 'il tester vede HAI RICEVUTO UN DONO')
        await pg.screenshot(path=os.path.join(SH, 'dono_pacco.png'))
        await pg.tap('#gOpen'); await pg.wait_for_timeout(2000)
        check(await pg.evaluate("()=>!document.querySelector('#gRow2').hidden&&document.querySelector('#gRow1').hidden&&/Game Tester/.test(document.querySelector('#gMsg').textContent)"), 'aperto: stella, ringraziamento, Equipaggia/Chiudi')
        await pg.screenshot(path=os.path.join(SH, 'dono_stella.png'))
        await pg.tap('#gEquip'); await pg.wait_for_timeout(500)
        check(await E(pg, "()=>S.me.chest==='star'&&myChar().skins[0].chest==='star'"), 'Equipaggia mette la stella sul petto')
        await pg.wait_for_timeout(2000)
        check(await E(pg, "()=>document.querySelector('#giftOv').classList.contains('on')&&GCUR&&GCUR.id==='tux'&&!!S.own['fit:tux']"), 'poi arriva il secondo dono: Tux')
        await pg.tap('#gOpen'); await pg.wait_for_timeout(2000); await pg.tap('#gClose'); await pg.wait_for_timeout(400)
        await pg.reload(); await pg.wait_for_timeout(400); await pg.tap('#startBtn'); await pg.wait_for_timeout(400)
        await E(pg, "()=>{ON.state='on';ON.user={id:'308b1f52-a4dd-49eb-9030-f8f6d1bcb031'};ON.prof={nickname:'Samuel'}}"); await pg.wait_for_timeout(2000)
        check(not await pg.evaluate("()=>document.querySelector('#giftOv').classList.contains('on')"), 'il dono si mostra una volta sola')
        # un altro giocatore: niente
        ctx2 = await b.new_context(**p.devices['iPhone SE landscape']); pg2 = await ctx2.new_page()
        await boot(pg2, 'Altro')
        await E(pg2, "()=>{ON.state='on';ON.user={id:'x'};ON.prof={nickname:'Altro'}}"); await pg2.wait_for_timeout(2000)
        await E(pg2, "()=>{openCreate();CTAB=4;renderCreate()}")
        check(await E(pg2, "()=>!document.querySelector('#giftOv').classList.contains('on')&&!S.own['chest:star']&&!document.querySelector('#cOpts [aria-label*=Developer]')&&!document.querySelector('#cOpts [aria-label*=Tux]')"), 'gli altri non hanno il dono e non vedono la stella nel creatore')
        bad = [e for e in errs if 'reading \'from\'' not in e]
        check(not bad, f'nessun errore {bad[:3]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
