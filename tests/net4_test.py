"""Multiplayer simulato con più telefoni (pagine) e rete finta con latenza.
Uso: python3 tests/net4_test.py [1v1|2v2]
2v2: 4 telefoni nella lobby, partita, poi un giocatore sparisce senza salutare: l'host lo fa sostituire dalla CPU
e la partita continua identica sugli altri tre. Controlla hash, allineamento ed errori."""
import asyncio, sys, random, os, json
from playwright.async_api import async_playwright
FMT = sys.argv[1] if len(sys.argv) > 1 else '2v2'
N = 4 if FMT == '2v2' else 2
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
LAT0, LAT1 = .03, .09
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctxs = [await b.new_context(viewport={'width': 844, 'height': 390}) for _ in range(N)]
        pages = [await c.new_page() for c in ctxs]
        alive = [True] * N
        errs = []
        for i, pg in enumerate(pages):
            pg.on('pageerror', lambda e, i=i: errs.append(f'{i}:{e}'))
            pg.on('console', lambda m, i=i: errs.append(f'{i}:{m.text}') if m.type in ('error', 'warning') and 'Failed to load' not in m.text else None)
        async def relay(src, msg):
            if not alive[src]: return
            for j, dst in enumerate(pages):
                if j == src or not alive[j]: continue
                async def go(dst=dst, j=j):
                    await asyncio.sleep(random.uniform(LAT0, LAT1))
                    if not alive[j]: return
                    try: await dst.evaluate("m=>__smash.net.rx(m)", msg)
                    except Exception: pass
                asyncio.ensure_future(go())
        for i, pg in enumerate(pages):
            await pg.expose_function('__relay', lambda msg, i=i: asyncio.ensure_future(relay(i, msg)))
            await pg.add_init_script("window.__netMock=m=>window.__relay(m);window.__noP2P=1")
            await pg.goto(URL); await pg.wait_for_timeout(600)
            await pg.click('#startBtn', force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()")
            await pg.wait_for_timeout(200); await pg.evaluate("f=>{__smash.lobby.sel('online',f);__smash.lobby.ready()}", FMT)
        print(f'[lobby {FMT}]')
        await pages[0].evaluate(f"()=>__smash.net.host('test','', '{FMT}')")
        for pg in pages[1:]:
            await pg.evaluate("()=>__smash.net.join('test')"); await pg.wait_for_timeout(300)
        await pages[0].wait_for_timeout(2000)
        if FMT == '2v2':
            lob = [await pg.evaluate("()=>[__smash.net.st().st,(__smash.net.st().slots||[]).filter(Boolean).length,!document.querySelector('#lobby').hidden]") for pg in pages]
            check(all(l[1] == 4 for l in lob) and all(l[2] for l in lob), f'tutti e 4 vedono la lobby piena {lob}')
            await pages[0].screenshot(path=os.path.join(os.path.dirname(__file__), 'shots', 'lobby.png'))
            await pages[0].evaluate("()=>document.querySelector('#lbStart').click()")
        await pages[0].wait_for_timeout(2500)
        st = [await pg.evaluate("()=>[__smash.net.st().st,__smash.gm.seed,__smash.net.st().meS,__smash.gm.timed,__smash.gm.ranked]") for pg in pages]
        check(all(s[0] == 'play' for s in st) and len({s[1] for s in st}) == 1, f'partita avviata su tutti, stesso seed {st}')
        check(len({s[2] for s in st}) == N, 'ognuno ha il suo posto')
        check(all(s[3] and s[4] for s in st), 'partita a tempo e valida per la classifica')
        humans = await pages[0].evaluate("()=>__smash.gm.teams.map(t=>t.p.map(p=>!!p.in))")
        check(sum(sum(x) for x in humans) == N, f'giocatori veri in campo: {humans}')

        async def play(rounds):
            for k in range(rounds):
                for i, pg in enumerate(pages):
                    if not alive[i]: continue
                    jx, jy = random.uniform(-1, 1), random.uniform(-1, 1)
                    await pg.evaluate("([jx,jy,pr])=>{const s=__smash;s.inp.jx=jx;s.inp.jy=jy;if(pr){s.raw.press++;s.raw.hold={ax:.3,ay:0,L:.4};setTimeout(()=>{s.raw.hold=null;s.raw.rel={type:'tap',ax:0,ay:0,L:0}},120)}}", [jx, jy, random.random() < .35])
                await pages[0].wait_for_timeout(500)
        await play(int(os.environ.get('ROUNDS', '50')))
        info = [await pg.evaluate("()=>[__smash.gm.tick,__smash.gm.teams.map(t=>t.score).join('-'),__smash.net.st().st]") for pg in pages]
        print('  stato:', info)
        check(min(x[0] for x in info) > 900, 'la partita avanza su tutti')
        check(max(x[0] for x in info) - min(x[0] for x in info) < 40, 'i telefoni restano allineati')
        async def hashes(idx):
            hs = [dict(await pages[i].evaluate("()=>Object.entries(__smash.net.st().hash||{})")) for i in idx]
            common = set(hs[0])
            for h in hs[1:]: common &= set(h)
            return len(common), all(len({h[t] for h in hs}) == 1 for t in common)
        n, same = await hashes(range(N))
        check(n >= 3 and same, f'stato identico su tutti ({n} controlli hash comuni)')

        if FMT == '2v2':
            print('[un giocatore sparisce]')
            alive[3] = False
            await pages[0].wait_for_timeout(500)
            t_drop = await pages[0].evaluate("()=>__smash.gm.tick")
            await play(26)
            d = [await pages[i].evaluate("()=>[__smash.net.st().st,JSON.stringify(__smash.net.st().dropAt),__smash.gm.tick,!!__smash.gm.teams[1].p[1].in]") for i in range(3)]
            print('  dopo:', d)
            check(all(x[0] == 'play' for x in d), 'la partita continua sugli altri tre')
            check(all(x[1] == d[0][1] and x[1] != '{}' for x in d), f'tutti sostituiscono lo stesso giocatore dallo stesso passo {d[0][1]}')
            check(all(not x[3] for x in d), 'al suo posto gioca la CPU')
            check(min(x[2] for x in d) > t_drop + 300, 'dopo l\'uscita il gioco va avanti')
            n2, same2 = await hashes(range(3))
            check(same2 and n2 >= 3, f'ancora identici dopo la sostituzione ({n2} controlli)')
            print('[uscita volontaria]')
            q = await pages[2].evaluate("()=>__smash.net.st().meS")
            await pages[2].evaluate("()=>document.querySelector('#quitBtn').click()")
            await play(8)
            d = [await pages[i].evaluate("()=>[__smash.net.st().st,JSON.stringify(__smash.net.st().dropAt)]") for i in range(2)]
            check(all(x[0] == 'play' for x in d) and d[0][1] == d[1][1] and f'"{q}"' in d[0][1], f'chi esce dal menu viene sostituito subito {d}')
            alive[2] = False
            n3, same3 = await hashes(range(2))
            check(same3, f'host e ultimo giocatore ancora identici ({n3} controlli)')
        check(not any('desync' in e for e in errs), 'nessun desync')
        check(not [e for e in errs if 'desync' not in e], f'nessun errore {errs[:3]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} problemi'); sys.exit(1 if fails else 0)
asyncio.run(main())
