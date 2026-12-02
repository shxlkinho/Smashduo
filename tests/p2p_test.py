"""Online v1.5: collegamento diretto WebRTC, traffico su Supabase, host che esce (passaggio di host), pacchetti persi.
Uso: python3 tests/p2p_test.py"""
import asyncio, random, os, json, collections
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)

async def scenario(b, p2p, loss=0.0, kill_host=False, label=''):
    print(f'[{label}]')
    N = 4
    ctxs = [await b.new_context(viewport={'width': 844, 'height': 390}) for _ in range(N)]
    pages = [await c.new_page() for c in ctxs]
    alive = [True] * N
    errs = []; count = collections.Counter(); counting = [False]
    for i, pg in enumerate(pages):
        pg.on('pageerror', lambda e, i=i: errs.append(f'{i}:{e}'))
        pg.on('console', lambda m, i=i: errs.append(f'{i}:{m.text}') if m.type == 'error' and 'Failed to load' not in m.text else None)
    async def relay(src, msg):
        if not alive[src]: return
        m = json.loads(msg)
        if counting[0]: count[m.get('k')] += 1 + sum(1 for j in range(N) if j != src and alive[j])
        if loss and m.get('k') == 'in' and random.random() < loss: return
        for j, dst in enumerate(pages):
            if j == src or not alive[j]: continue
            async def go(dst=dst, j=j):
                await asyncio.sleep(random.uniform(.03, .08))
                if not alive[j]: return
                try: await dst.evaluate("m=>__smash.net.rx(m)", msg)
                except Exception: pass
            asyncio.ensure_future(go())
    for i, pg in enumerate(pages):
        await pg.expose_function('__relay', lambda msg, i=i: asyncio.ensure_future(relay(i, msg)))
        await pg.add_init_script("window.__netMock=m=>window.__relay(m)" + ("" if p2p else ";window.__noP2P=1"))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.click('#startBtn', force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()"); await pg.wait_for_timeout(150)
        await pg.evaluate("()=>{__smash.lobby.sel('online','2v2');__smash.lobby.ready()}")
    await pages[0].evaluate("()=>__smash.net.host('t5','', '2v2')")
    for pg in pages[1:]:
        await pg.evaluate("()=>__smash.net.join('t5')"); await pg.wait_for_timeout(250)
    await pages[0].wait_for_timeout(3500)
    await pages[0].evaluate("()=>netStartGame()")
    await pages[0].wait_for_timeout(9000)
    st = [await pg.evaluate("()=>[__smash.net.st().st,__smash.gm.tick]") for pg in pages]
    check(all(s[0] == 'play' and s[1] > 100 for s in st), f'partita in corso su tutti {st}')
    vs = await pages[1].evaluate("()=>document.querySelectorAll('#vsOv .vsP').length")
    if p2p:
        pc = [await pg.evaluate("()=>__smash.net.p2p()") for pg in pages]
        check(all(n == 3 for n in pc), f'ognuno collegato in diretta agli altri 3 {pc}')
    counting[0] = True; await pages[0].wait_for_timeout(5000); counting[0] = False
    per_s = sum(count.values()) / 5
    print('  messaggi Supabase/s:', round(per_s, 1), dict(count))
    if p2p: check(per_s < 15, f'traffico su Supabase quasi a zero in partita ({per_s:.1f} msg/s, limite gratuito 100)')
    else: check(per_s < 260, f'traffico senza diretta ({per_s:.1f} msg/s)')
    if loss:
        t0 = [await pg.evaluate("()=>__smash.gm.tick") for pg in pages]
        await pages[0].wait_for_timeout(4000)
        t1 = [await pg.evaluate("()=>__smash.gm.tick") for pg in pages]
        check(all(b2 - a > 150 for a, b2 in zip(t0, t1)), f'con il {int(loss*100)}% di pacchetti persi la partita non si blocca {[b2-a for a,b2 in zip(t0,t1)]}')
    pings = [await pg.evaluate("()=>(__smash.net.st().pings||[]).map(v=>v==null?null:Math.round(v))") for pg in pages]
    check(all(sum(1 for v in p if v is not None) >= 3 for p in pings), f'ping di ogni giocatore noto {pings}')
    strip = await pages[2].evaluate("()=>document.querySelectorAll('#netStrip .ns .ping').length")
    check(strip == 4, f'striscia ping in partita con 4 giocatori ({strip})')
    if kill_host:
        alive[0] = False; await ctxs[0].close()
        await pages[1].wait_for_timeout(9000)
        st = [await pg.evaluate("()=>[__smash.net.st().st,__smash.net.st().hostS,JSON.stringify(__smash.net.st().dropAt),__smash.gm.tick]") for pg in pages[1:]]
        print('  dopo uscita host:', st)
        check(all(s[0] == 'play' for s in st), 'l\'host esce ma la partita continua sugli altri tre')
        check(all(s[1] == 1 for s in st), 'il nuovo host è il posto 1 per tutti')
        check(len(set(s[2] for s in st)) == 1 and '"0"' in st[0][2], 'tutti sostituiscono l\'host con la CPU dallo stesso passo')
        await pages[1].wait_for_timeout(3000)
    live = [pg for i, pg in enumerate(pages) if alive[i]]
    hs = [await pg.evaluate("()=>{const N=__smash.net.st();return N.hash||{}}") for pg in live]
    common = set.intersection(*[set(h.keys()) for h in hs])
    same = all(len(set(h[k] for h in hs)) == 1 for k in common)
    check(len(common) >= 2 and same, f'stato identico su tutti ({len(common)} controlli)')
    bad = [e for e in errs if 'desync' in e or 'Error' in e]
    check(not bad, f'nessun errore {bad[:3]}')
    for i, c in enumerate(ctxs):
        if alive[i]: await c.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'])
        await scenario(b, p2p=True, kill_host=True, label='diretta WebRTC + host che esce')
        await scenario(b, p2p=False, loss=0.06, label='senza diretta, 6% di pacchetti persi')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
