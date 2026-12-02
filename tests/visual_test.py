"""v1.5: controlli visivi e di gioco. Schermata VS online, ping, striscia punti, Star Player a fine partita,
indizi delle super (mirino, cerchi arcobaleno), parate possibili, blocco orizzontale con telefono in verticale.
Uso: python3 tests/visual_test.py  (screenshot in tests/shots)"""
import asyncio, os, random
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
async def E(pg, code, arg=None):
    return await pg.evaluate("([c,a])=>__smash.ev('('+c+')')(a)", [code, arg])
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        # --- fine partita offline: Star Player ---
        print('[fine partita · Star Player]')
        pg = await b.new_page(viewport={'width': 844, 'height': 390}); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500); await pg.click('#startBtn', force=True); await pg.wait_for_timeout(200)
        await E(pg, "()=>{S.tut=1;S.set.pts=5;SEL.n=2;SEL.slots=['kossi','bea','rocco','zuri'];startMatch()}")
        for _ in range(80):
            st = await E(pg, "()=>{__smash.step(600);return GM.state}")
            if st == 'end': break
        await pg.wait_for_timeout(2600)
        info = await E(pg, "()=>[GM.state,document.querySelectorAll('#endStage .ePl').length,document.querySelectorAll('#endStage .ePl.star').length,document.querySelector('#endStage').classList.contains('reveal'),[...document.querySelectorAll('.ePts')].map(e=>+e.textContent),GM.teams.flatMap(t=>t.p.map(p=>p.sc||0))]")
        print('  ', info)
        check(info[0] == 'end' and info[1] == 4 and info[2] == 1 and info[3], 'schermata finale: 4 giocatori, uno è Star Player con riflettore')
        check(sum(info[4]) > 0 and sorted(info[4]) == sorted(info[5]), 'i punti contano fino al totale di ognuno')
        await pg.screenshot(path=os.path.join(SH, 'star_player.png'))
        # --- super: indizi e parate ---
        print('[super]')
        r = await E(pg, """()=>{const out={};for(const cls of ['forza','abilita','velocita','versatile','tattica']){let saved=0,tot=0,tells=0;
          for(let k=0;k<40;k++){S.set.pts=99;newMatch('play',[CHM.kossi,CHM.bea,CHM.rocco,CHM.zuri],[CHM.kossi.skins[0],CHM.bea.skins[0],CHM.rocco.skins[0],CHM.zuri.skins[0]],CTM.lido,99,1,2,false,1000+k);
           GM.state='rally';const A=GM.teams[1].p[0];A.ch=Object.assign({},A.ch,{cls});A.meter=100;GM.ctrl=GM.teams[0].p[0];GM.teams[0].p[0].in=null;const b=GM.ball;b.x=3;b.y=3.2;b.z=0;b.vx=b.vy=b.vz=0;b.lastTeam=1;b.lastP=A;GM.teams[1].touches=2;A.x=5.5;A.y=1;A.jumping=true;b.x=5.1;
           b.held=false;startCine(A,null,1,dOf(A));tot++;let res=null,tl=0;for(let i=0;i<400&&GM.state==='rally';i++){update(1/60);if(b.fx&&b.fx.tg)tl=1;if(GM.ball.lastTeam===0&&res===null)res=!tl?'b':GM.ball.kind==='pass'?'p':'x'}tells+=tl;if(res==='b'){tot--;tells--}if(res==='p')saved++}
          out[cls]=[saved,tot,tells]}return out}""")
        print('  parate CPU su 40 super:', r)
        for cls, (s, t, tl) in r.items():
            check(t >= 20 and 0.12*t <= s <= 0.8*t, f'{cls}: la super si para a volte ma non sempre ({s}/{t})')
            check(tl == t, f'{cls}: ogni super ha il suo indizio (bersaglio noto)')
        # screenshot indizi
        for cls in ['forza', 'versatile']:
            await E(pg, """cls=>{document.querySelector('#endOv').classList.remove('on');show('game');newMatch('play',[CHM.kossi,CHM.bea,CHM.rocco,CHM.zuri],[CHM.kossi.skins[0],CHM.bea.skins[0],CHM.rocco.skins[0],CHM.zuri.skins[0]],CTM.lido,99,1,2,false,77);GM.state='rally';const A=GM.teams[1].p[0];A.ch=Object.assign({},A.ch,{cls});A.meter=100;const b=GM.ball;b.x=3;b.y=3.2;b.z=0;b.lastTeam=1;b.lastP=A;A.x=3.4;A.y=1;A.jumping=true;GM.cineGo=true;doSpike(A,null,1);GM.cineGo=false;b.held=false;startCine(A,null,1,dOf(A));for(let i=0;i<(cls==='forza'?80:130);i++)update(1/60);GM.paused=true;render()}""", cls)
            await pg.wait_for_timeout(150); await pg.screenshot(path=os.path.join(SH, f'super_{cls}.png'))
            await E(pg, "()=>{GM.paused=false}")
        # --- verticale: il gioco resta orizzontale ---
        print('[orientamento]')
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(900)
        o = await E(pg, "()=>[ROT,FLIP,document.querySelector('#app').className,W>H]")
        check(o[0] and o[3], f'telefono in verticale: il gioco ruota e resta orizzontale {o}')
        await E(pg, "()=>{S.set.flip=2;layout()}"); o2 = await E(pg, "()=>[FLIP,document.querySelector('#app').classList.contains('flip')]")
        check(o2 == [True, True], 'opzione Capovolto gira dall\'altra parte')
        tp = await E(pg, "()=>toApp(100,200)"); check(tp == [844 - 200, 100], f'tocchi convertiti giusti col capovolto {tp}')
        await pg.screenshot(path=os.path.join(SH, 'verticale.png'))
        await E(pg, "()=>{S.set.flip=0}")
        await pg.close()
        # --- online: VS + ping ---
        print('[online 1v1: VS e ping]')
        ctxs = [await b.new_context(viewport={'width': 844, 'height': 390}) for _ in range(2)]
        pages = [await c.new_page() for c in ctxs]
        async def relay(src, msg):
            for j, dst in enumerate(pages):
                if j == src: continue
                async def go(dst=dst):
                    await asyncio.sleep(random.uniform(.03, .07))
                    try: await dst.evaluate("m=>__smash.net.rx(m)", msg)
                    except Exception: pass
                asyncio.ensure_future(go())
        for i, q in enumerate(pages):
            q.on('pageerror', lambda e: errs.append(str(e)))
            await q.expose_function('__relay', lambda msg, i=i: asyncio.ensure_future(relay(i, msg)))
            await q.add_init_script("window.__netMock=m=>window.__relay(m);window.__noP2P=1")
            await q.goto(URL); await q.wait_for_timeout(500); await q.click('#startBtn', force=True)
        await pages[0].evaluate("()=>__smash.net.host('vs','', '1v1')"); await pages[1].evaluate("()=>__smash.net.join('vs')")
        await pages[1].wait_for_timeout(1500)
        vs = await pages[1].evaluate("()=>[document.querySelector('#vsOv').classList.contains('on'),document.querySelectorAll('#vsOv .vsP').length,document.querySelectorAll('#vsOv .bot').length,document.querySelectorAll('#vsOv .ping').length]")
        check(vs[0] and vs[1] == 4 and vs[2] == 2 and vs[3] == 2, f'VS: 2 giocatori col ping + 2 bot compagni {vs}')
        await pages[1].screenshot(path=os.path.join(SH, 'vs.png'))
        await pages[1].wait_for_timeout(2600)
        cp = await pages[1].evaluate("()=>{const o=document.querySelector('#cpOv');return !!(o&&o.classList.contains('on'))}")
        check(cp, 'v1.8: dopo il VS parte la scelta del campo con la schiacciata a muro')
        await pages[1].screenshot(path=os.path.join(SH, 'courtpick.png'))
        await pages[1].wait_for_timeout(7200)
        g = await pages[1].evaluate("()=>[document.querySelector('#vsOv').classList.contains('on'),__smash.gm.state,document.querySelectorAll('#netStrip .ping').length]")
        check((not g[0]) and g[1] in ('serve', 'rally', 'point') and g[2] == 2, f'dopo il VS si gioca, ping in alto {g}')
        await pages[1].screenshot(path=os.path.join(SH, 'partita_ping.png'))
        # v1.8: ognuno si vede a sinistra (visuale specchiata per la squadra di destra), comandi coerenti
        for k, q in enumerate(pages):
            v = await E(q, "()=>{const c=GM.ctrl,cam=GM.cam;const me=P(cam,c.x,0,c.z).x,net=P(cam,0,0,0).x;return [GM.meT,VFLIP,me<net,document.querySelector('#scA').textContent===String(GM.teams[GM.meT].score)]}")
            check(v[2] and v[3] and v[1] == (v[0] == 1), f'telefono {k}: mi vedo a sinistra e il mio punteggio è a sinistra {v}')
        vt = await E(pages[1], "()=>VFLIP?1:0")
        await pages[1].screenshot(path=os.path.join(SH, 'partita_specchiata.png'))
        check(not errs, f'nessun errore {errs[:3]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
