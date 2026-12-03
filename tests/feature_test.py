"""Test delle novità v1.3: conto alla rovescia, palleggio, partite a 3 minuti con punto d'oro,
super Gemelli (palla sdoppiata), tutorial e allenamento libero. Salva screenshot in tests/shots/."""
import asyncio, sys, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SHOTS = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 844, 'height': 390}, has_touch=True)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load' not in m.text and 'fonts.g' not in m.text else None)
        await pg.goto(URL); await pg.wait_for_timeout(800)
        await pg.click('#startBtn', force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{SHOTS}/menu.png')

        print('[conto alla rovescia e palleggio]')
        await pg.evaluate("()=>{const S=__smash.S();S.tut=1;S.set.pts=0;SEL_=0}")
        await pg.evaluate("()=>__smash.lobby.sel('libera','2v2')"); await pg.click('#lReady', force=True); await pg.click('#goMatch', force=True)
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'{SHOTS}/countdown.png')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;g.paused=true;const st0=g.state;let seen={};let ys=[];
          for(let i=0;i<400;i++){s.step(1);seen[g.state]=1;if(g.state==='serve'&&g.timer<1.2)ys.push(g.ball.y)}
          return [st0,Object.keys(seen),Math.min(...ys),Math.max(...ys),g.timed,g.clock]}""")
        check(r[0] == 'count', f'la partita parte col conto alla rovescia (stato iniziale {r[0]})')
        check('serve' in r[1], f'dopo il VIA si batte {r[1]}')
        check(r[2] < .3 and r[3] > 1, f'il battitore palleggia: la palla tocca terra e torna in mano (min {r[2]:.2f}, max {r[3]:.2f})')
        check(r[4] and r[5] < 180, f'partita a tempo: cronometro attivo ({r[5]:.1f} s)')

        print('[3 minuti + punto d\'oro]')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;g.teams[0].p[0].in=null;const ctrl=g.ctrl;let n=0,golden=false;while(!g.over&&n<40000){s.step(1);n++;if(g.golden)golden=true}
          s.step(200);return [g.over,g.teams[0].score,g.teams[1].score,g.clock,golden,n,g.state]}""")
        check(r[0] and r[1] != r[2], f'finisce a tempo con un vincitore: {r[1]}-{r[2]} (cronometro {r[3]:.1f}, punto d\'oro {r[4]}, stato {r[6]})')
        check(r[3] == 0 or r[4], 'il cronometro arriva a zero')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;document.querySelector('#endOv').classList.remove('on');
          __smash.beginMatch(['kossi','bea','rocco','zuri'],__smash.CTM.lido,0,1,2,false);g.paused=true;for(let i=0;i<300;i++)s.step(1);
          g.teams[0].score=4;g.teams[1].score=4;g.clock=.05;let n=0;while(g.state!=='serve'&&n<2000){s.step(1);n++}let k=0;while(!g.golden&&k<600){s.step(1);k++}
          const gold=g.golden;let m=0;while(!g.over&&m<20000){s.step(1);m++}return [gold,g.over,g.teams[0].score,g.teams[1].score]}""")
        check(r[0], 'parità allo scadere: si va al punto d\'oro')
        check(r[1] and abs(r[2] - r[3]) == 1, f'il punto d\'oro chiude la partita ({r[2]}-{r[3]})')

        print('[super Gemelli]')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;document.querySelector('#endOv').classList.remove('on');
          __smash.beginMatch(['ama','bea','rocco','zuri'],__smash.CTM.lido,11,1,2,false);g.paused=true;g.teams[0].p[0].in=null;for(const p of g.teams[0].p)p.meter=100;
          let split=0,land=0,n=0,maxD=0;while(n<30000&&!(split&&land)){s.step(1);n++;const r=g.teams[1].p.filter(p=>p.root>0).length;if(r){split=1;maxD=Math.max(maxD,r*1.6)}if(split&&g.ball.fx&&g.ball.fx.type==='tattica')land=1;for(const p of g.teams[0].p)if(p.meter<100&&!g.cine)p.meter=100}
          return [split,land,maxD.toFixed(2),n]}""")
        check(r[0], f'la super di Ama (Radici) blocca gli avversari (dopo {r[3]} passi)')
        check(float(r[2]) > 1.5, f'radici su entrambi gli avversari')
        check(r[1], 'la palla della super Radici è in volo')
        await pg.evaluate("""()=>{const s=__smash,g=s.gm;document.querySelector('#endOv').classList.remove('on');s.beginMatch(['ama','bea','rocco','zuri'],s.CTM.lido,11,1,2,false);g.paused=true;g.teams[0].p[0].in=null;for(let i=0;i<260;i++)s.step(1);for(const p of g.teams[0].p)p.meter=100;let n=0;while(n<30000){s.step(1);n++;if(g.decoy&&g.decoy.fx.t>.12)break;for(const p of g.teams[0].p)if(p.meter<100&&!g.cine)p.meter=100}}""")
        await pg.wait_for_timeout(120)
        await pg.screenshot(path=f'{SHOTS}/gemelli.png')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;let n=0;while(n<30000){s.step(1);n++;if(g.spkFx&&g.t-g.spkFx.t>.15&&g.t-g.spkFx.t<.2)break}return !!g.spkFx}""")
        await pg.wait_for_timeout(120)
        await pg.screenshot(path=f'{SHOTS}/spike_zoom.png')
        check(r, 'schiacciata a segno: effetto e zoom')

        print('[tutorial]')
        r = await pg.evaluate("""()=>{const s=__smash,g=s.gm;__smash.startTraining('tut');g.paused=false;return [!!g.train,document.querySelector('#trBar').hidden,document.querySelector('#trTxt').textContent.slice(0,30),g.state]}""")
        check(r[0] and not r[1], f'il tutorial parte con il banner ("{r[2]}…", stato {r[3]})')
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'{SHOTS}/tutorial.png')
        steps = await pg.evaluate("()=>__smash.TSTEPS.map(x=>x.k)")
        done = []
        for k in steps:
            st = await pg.evaluate("()=>__smash.gm.train.step")
            if k == 'move':
                await pg.evaluate("()=>{__smash.inp.jx=1}"); await pg.wait_for_timeout(1700); await pg.evaluate("()=>{__smash.inp.jx=0}")
            else:
                if k == 'serve':
                    srv = await pg.evaluate("()=>{const g=__smash.gm;__smash.resetRally();return g.server===g.ctrl}")
                    check(srv, 'al passo battuta batti tu')
                await pg.evaluate(f"()=>__smash.trEv('{k}',2)")
            await pg.wait_for_timeout(1600)
            st2 = await pg.evaluate("()=>__smash.gm.train?__smash.gm.train.step:-1")
            done.append(st2 > st)
        end = await pg.evaluate("()=>document.querySelector('#trEnd').classList.contains('on')")
        check(all(done) and end, f'tutti i {len(steps)} passi si completano e compare la fine del tutorial')
        await pg.screenshot(path=f'{SHOTS}/tutorial_end.png')
        r = await pg.evaluate("""()=>{document.querySelector('#trEndFree').click();const g=__smash.gm;g.paused=true;let opp=0,mine=0;for(let i=0;i<4;i++){__smash.resetRally();(g.server.t===1?opp++:mine++)}return [g.train.kind,opp,mine,__smash.S().tutDone]}""")
        check(r[0] == 'free' and r[1] == 4 and r[3] == 1, f'allenamento libero: batte sempre la CPU ({r[1]}/4), tutorial segnato come fatto')
        await pg.screenshot(path=f'{SHOTS}/free.png')
        check(not errs, f'nessun errore in console {errs[:3]}')
        await b.close()
    print('\nRISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} problemi')
    sys.exit(1 if fails else 0)
asyncio.run(main())
