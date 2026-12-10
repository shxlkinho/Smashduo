"""v2.2: super rifatte. Misura quanto la palla si allontana dalla linea dritta e quanto spesso vengono parate.
Uso: python3 tests/v22_test.py"""
import asyncio, os, json
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html')) + '#autoplay'
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, code): return await pg.evaluate("c=>__smash.ev('('+c+')')()", code)
CH = {'forza':'rocco','abilita':'bea','velocita':'zuri','versatile':'kossi','tattica':'ama'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 844, 'height': 390}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        ids = await E(pg, "()=>{const o={};for(const c of CH)o[c.cls]=o[c.cls]||c.id;return o}")
        for cls, cid in ids.items():
            r = await E(pg, """()=>{let dev=0,dz=0,saved=0,pts=0,n=24,ok=0;for(let k=0;k<n;k++){__smash.beginMatch(['%s','kossi','zuri','rocco'],CTM.lido,99,1,2,false);GM.paused=true;GM.state='rally';
              const p=GM.teams[0].p[0],b=GM.ball;b.held=false;p.x=-1;p.z=0;p.y=1;p.meter=100;b.x=-.9;b.y=3.3;b.z=0;b.lastTeam=0;b.lastP=GM.teams[0].p[1];GM.teams[0].touches=2;GM.cineGo=true;GM.cineTg=superTarget(p);doSpike(p,null,2);GM.cineGo=false;GM.cineTg=null;
              const a={x:b.x,z:b.z},tg=b.fx&&b.fx.tg,s0=GM.teams[1].score;if(!b.fx)continue;ok++;let md=0,mz=0;
              for(let i=0;i<60*4&&GM.state==='rally';i++){update(1/60);if(b.fx&&b.fx.path!==undefined&&b.lastTeam===0){const L=hyp(tg.x-a.x,tg.z-a.z),d=Math.abs((tg.x-a.x)*(a.z-b.z)-(a.x-b.x)*(tg.z-a.z))/Math.max(.1,L);md=Math.max(md,d);mz=Math.max(mz,Math.abs(b.z))}if(b.lastTeam===1){saved++;break}}
              dev+=md;dz=Math.max(dz,mz);if(GM.teams[0].score>0)pts++}return{dev:dev/Math.max(1,ok),maxz:dz,saved,pts,ok}}""" % cid)
            print(f'   {cls:9s} {r}')
            if cls in ('abilita','velocita'): check(r['dev'] > 0.8, f'{cls}: la palla non va dritta (scarto medio {r["dev"]:.2f} m)')
            if cls == 'forza': check(r['dev'] < 0.15, f'forza (v2.4): la Cannonata va dritta (scarto medio {r["dev"]:.2f} m)')
            if cls == 'abilita': check(r['maxz'] > 4.6, f'Boomerang esce dal campo (|z| max {r["maxz"]:.1f}, riga a 4)')
            if cls != 'versatile': check(r['saved'] >= 1 and r['pts'] >= 1, f'{cls}: parabile ma pericolosa (parate {r["saved"]}, punti {r["pts"]} su {r["ok"]})')
        rt = await E(pg, "()=>{__smash.beginMatch(['ama','kossi','zuri','rocco'],CTM.lido,99,1,2,false);rootOpp(0,.5);return GM.teams[1].p[0].root}")
        check(rt == .5, 'Radici (v2.4) durano mezzo secondo')
        # foto della traiettoria: sovrappongo i fotogrammi
        for cls in ['forza','abilita','velocita','tattica']:
            await E(pg, """()=>{__smash.beginMatch(['%s','kossi','zuri','rocco'],CTM.lido,99,1,2,false);GM.paused=true;GM.state='rally';const p=GM.teams[0].p[0],b=GM.ball;b.held=false;p.x=-1;p.z=0;p.y=1;p.meter=100;b.x=-.9;b.y=3.3;b.z=0;b.lastTeam=0;b.lastP=GM.teams[0].p[1];GM.teams[0].touches=2;GM.cineGo=true;GM.cineTg=superTarget(p);doSpike(p,null,2);GM.cineGo=false;GM.cineTg=null;for(const o of GM.teams[1].p)o.spd=0.01}""" % ids[cls])
            for i in range(5):
                await E(pg, "()=>{for(let i=0;i<9;i++)update(1/60)}"); await pg.wait_for_timeout(60)
                await pg.screenshot(path=os.path.join(SH, f'v22_{cls}_{i}.png'))
        check(not errs, 'nessun errore JS ' + str(errs[:3]))
        await b.close()
    print('\nFALLITI: ' + ', '.join(fails) if fails else '\nTutto OK')
asyncio.run(main())
