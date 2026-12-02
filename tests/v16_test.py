"""v1.6: benvenuto con video della super, si gioca solo col proprio giocatore, Partita libera senza selezione personaggi
(il bug: tornando indietro dal campo si rompeva la selezione). Uso: python3 tests/v16_test.py"""
import asyncio, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, code): return await pg.evaluate("c=>__smash.ev('('+c+')')()", code)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 844, 'height': 390}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500); await pg.click('#startBtn', force=True); await pg.wait_for_timeout(1500)
        n0 = await pg.evaluate("()=>[document.querySelector('#nickOv').classList.contains('on'),document.querySelector('#welOv').classList.contains('on')]")
        check(n0 == [True, False], f'al primo avvio va scelto il nome utente, prima di tutto {n0}')
        await pg.screenshot(path=os.path.join(SH, 'nome.png'))
        await pg.fill('#ngIn', 'a!'); await pg.click('#ngGo', force=True); await pg.wait_for_timeout(200)
        check(await pg.evaluate("()=>document.querySelector('#ngMsg').className==='err'&&document.querySelector('#nickOv').classList.contains('on')"), 'nome non valido: errore e non si va avanti')
        await pg.fill('#ngIn', 'Mawu_99'); await pg.click('#ngGo', force=True); await pg.wait_for_timeout(500)
        check(await E(pg, "()=>S.nick==='Mawu_99'&&S.nickOk===1&&!document.querySelector('#nickOv').classList.contains('on')"), 'nome valido: salvato')
        check(await pg.evaluate("()=>document.querySelector('#welOv').classList.contains('on')"), 'dopo il nome compare il messaggio di benvenuto')
        for k in ['forza', 'abilita', 'velocita', 'versatile', 'tattica']:
            await pg.click(f'#welCls [data-k="{k}"]', force=True); await pg.wait_for_timeout(900 if k == 'forza' else 300)
            if k in ('forza', 'tattica'): await pg.screenshot(path=os.path.join(SH, f'benvenuto_{k}.png'))
        moving = await pg.evaluate("async()=>{const c=document.querySelector('#welVid'),s=new Set();for(let i=0;i<6;i++){s.add(c.toDataURL());await new Promise(r=>setTimeout(r,250))}return s.size>1}")
        check(moving, 'il video della super si muove')
        await pg.click('#welGo', force=True); await pg.wait_for_timeout(300)
        cr = await E(pg, "()=>[document.querySelector('#create').classList.contains('on'),CR.cls]")
        check(cr == [True, 'tattica'], f'"Crea il mio giocatore" apre il creatore col tipo scelto {cr}')
        await pg.wait_for_timeout(400); await pg.screenshot(path=os.path.join(SH, 'creatore.png'))
        await pg.fill('#cName', 'Mawu'); await pg.click('#cSave', force=True); await pg.wait_for_timeout(300)
        # partita libera: campo, indietro, di nuovo
        await E(pg, "()=>{lobbySelect('libera','2v2')}")
        await pg.click('#lReady', force=True); await pg.wait_for_timeout(300)
        a = await E(pg, "()=>[document.querySelector('#courts').classList.contains('on'),SEL.slots[0]]")
        check(a == [True, 'me'], f'PRONTO va diretto al campo col tuo giocatore {a}')
        await pg.click('#courts [data-back]', force=True); await pg.wait_for_timeout(300)
        bk = await E(pg, "()=>[document.querySelector('#menu').classList.contains('on'),LB.slots.map(s=>s.kind)]")
        check(bk[0] and bk[1] == ['me', 'cpu'], f'indietro dal campo torna alla lobby sana {bk}')
        await E(pg, "()=>{S.tut=1}"); await pg.click('#lReady', force=True); await pg.wait_for_timeout(300); await pg.click('#goMatch', force=True); await pg.wait_for_timeout(800)
        m = await E(pg, "()=>[GM.mode,GM.teams[0].p[0].ch.me===1]")
        check(m == ['play', True], f'la partita parte col tuo giocatore {m}')
        await E(pg, "()=>toMenu()")
        # al riavvio non ricompare
        await pg.reload(); await pg.wait_for_timeout(500); await pg.click('#startBtn', force=True); await pg.wait_for_timeout(500)
        check(not await pg.evaluate("()=>document.querySelector('#welOv').classList.contains('on')||document.querySelector('#nickOv').classList.contains('on')"), 'nome e benvenuto compaiono una volta sola')
        check(await pg.evaluate("()=>!document.querySelector('#shopTabs [data-t=skin]')"), 'nel negozio niente più skin dei personaggi')
        check(not errs, f'nessun errore {errs[:3]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
