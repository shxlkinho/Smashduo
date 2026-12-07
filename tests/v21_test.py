"""v2.1: muro = 1 tocco, colonna sonora beach originale, Torneo della Spiaggia, Pass Stagione 2.
Uso: python3 tests/v21_test.py"""
import asyncio, os, json, base64
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
ME = {"name":"Mawu","cls":"forza","b":"normal","skin":"#8a5a3a","beard":0,"hs":"fade","hair":"#151515","shirt":"#ff6f61","trim":"#ffffff","shorts":"#14d1c6","acc":"straw","accC":"#ffffff","chest":"palm","fit":"none","pose":"cheer"}
PRE = {"me":ME,"v16":1,"nick":"Mawu","nickOk":1,"tut":1,"lang":"it","pass":{"xp":2100,"prem":1,"cl":{"1f":1}},"set":{"lang":"it","music":0,"sfx":0}}
async def E(pg, code): return await pg.evaluate("c=>__smash.ev('('+c+')')()", code)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 844, 'height': 390}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script("if(!sessionStorage.getItem('pre')){localStorage.setItem('smashduo1',%s);sessionStorage.setItem('pre','1')}" % json.dumps(json.dumps(PRE)))
        await pg.goto(URL); await pg.wait_for_timeout(600); await pg.click('#startBtn', force=True); await pg.wait_for_timeout(1500)
        # --- Pass Stagione 2 + premi S1 automatici ---
        st = await E(pg, "()=>[S.pass.s,S.pass.xp,PASS.length,!!S.own['acc:crown'],!!S.own['hs:spiky']]")
        check(st[0] == 2 and st[1] == 0 and st[2] == 30, f'Pass Stagione 2 da 30 livelli, azzerato {st}')
        check(st[4] and not st[3], f'premi S1 raggiunti dati in automatico (livello 4 sì, livello 10 no) {st}')
        await E(pg, "()=>{S.pass.xp=PASSXP*5+120;S.pass.prem=1;save();openPass()}"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=os.path.join(SH, 'v21_pass.png'))
        n0 = await E(pg, "()=>S.chests.length")
        await E(pg, "()=>document.querySelector('#passRow .cl[data-k=\"3f\"]').click()")
        check(await E(pg, "()=>S.chests.length") == n0 + 1, 'premio baule del Pass finisce tra i bauli')
        await E(pg, "()=>document.querySelector('#passRow .cl[data-k=\"2p\"]').click()")
        check(await E(pg, "()=>!!S.own['shirt:#ff6f61']"), 'cosmetico Premium S2 sbloccato')
        # --- muro: il tocco a muro vale come primo tocco ---
        await E(pg, "()=>{show('menu')}")
        res = await E(pg, """()=>{let ok=0,tot=0;for(let k=0;k<60;k++){__smash.beginMatch(['me','kossi','zuri','rocco'],CTM.lido,11,1,2,false);
          GM.state='rally';const p=GM.teams[1].p[0],b=GM.ball;b.held=false;b.fx=null;b.lastTeam=0;b.lastP=GM.teams[0].p[0];GM.teams[1].touches=0;blockHit(p,1);
          if(b.lastTeam===1&&GM.teams[1].touches===1){tot++;if(GM.teams[1].plan==='set'&&GM.teams[1].des!==p)ok++}}return[ok,tot]}""")
        check(res[1] > 30 and res[0] == res[1], f'muro toccato: 1 tocco alla squadra, poi alzata del compagno {res}')
        # la squadra può ancora schiacciare: alzata (2) + attacco (3)
        r2 = await E(pg, """()=>{__smash.beginMatch(['me','kossi','zuri','rocco'],CTM.lido,11,1,2,false);GM.state='rally';const p=GM.teams[1].p[0],b=GM.ball;b.held=false;b.fx=null;b.lastTeam=0;
          let t=0;do{GM.teams[1].touches=0;b.lastTeam=0;blockHit(p,1);t++}while(GM.teams[1].touches!==1&&t<50);let hit=0;for(let i=0;i<60*6&&GM.state==='rally';i++){update(1/60);if(b.lastTeam===1&&b.kind==='spike'){hit=1;break}if(b.lastTeam===0)break}return [hit,b.kind,GM.teams[1].touches]}""")
        print('   dopo il muro:', r2)
        # --- musica ---
        mus = await E(pg, """async()=>{const out={};for(const k of ['onda','pan','surf','lome']){const buf=await chipRender(k,4);const d=buf.getChannelData(0);let s=0;for(let i=0;i<d.length;i+=7)s+=d[i]*d[i];out[k]=Math.sqrt(s/(d.length/7))}return out}""")
        check(all(v > 0.01 for v in mus.values()), f'i 4 brani nuovi suonano (RMS) {mus}')
        mt = await E(pg, "()=>{S.set.ost='auto';__smash.beginMatch(['me','kossi','zuri','rocco'],CTM.lido,11,1,2,false);const a=matchTrack();GM.court=CTM.luna;const b2=matchTrack();S.set.ost='pan';const c=matchTrack();S.set.ost='auto';return[a,b2,c]}")
        check(mt == ['onda', 'surf', 'pan'], f'brano per campo e scelta in Opzioni {mt}')
        # --- torneo ---
        await E(pg, "()=>{toMenu();lobbySelect('torneo','2v2');lobbySheet(true)}"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=os.path.join(SH, 'v21_modi.png'))
        await E(pg, "()=>lobbySheet(false)"); await pg.wait_for_timeout(400)
        await pg.click('#lReady', force=True); await pg.wait_for_timeout(500)
        check(await pg.evaluate("()=>document.querySelector('#cupOv').classList.contains('on')"), 'PRONTO in modalità Torneo apre il tabellone')
        await pg.screenshot(path=os.path.join(SH, 'v21_tabellone.png'))
        await pg.click('#cupGo', force=True); await pg.wait_for_timeout(600)
        g = await E(pg, "()=>[screen,GM.ptsTo,GM.diff,GM.cupR]")
        check(g == ['game', 7, 0, 0], f'quarti: a 7 punti, CPU facile {g}')
        await E(pg, "()=>{__smash.step(400)}"); await pg.wait_for_timeout(200); await pg.screenshot(path=os.path.join(SH, 'v21_partita.png'))
        for rnd, want in [(0, 1), (1, 2)]:
            await E(pg, "()=>{GM.teams[0].score=GM.ptsTo;GM.teams[1].score=2;GM.over=true;endMatch()}"); await pg.wait_for_timeout(500)
            t = await E(pg, "()=>[CUP.r,document.querySelector('#againBtn').textContent,document.querySelector('#endTitle').textContent]")
            check(t[0] == want and t[1] == 'Tabellone', f'turno {rnd} vinto: si passa {t}')
            await E(pg, "()=>document.querySelector('#againBtn').click()"); await pg.wait_for_timeout(800)
            check(await pg.evaluate("()=>document.querySelector('#cupOv').classList.contains('on')"), 'torna al tabellone')
            await pg.click('#cupGo', force=True); await pg.wait_for_timeout(500)
        g = await E(pg, "()=>[GM.ptsTo,GM.diff,GM.court.id]")
        check(g == [11, 2, 'olimpia'], f'finale: 11 punti, CPU difficile, Olimpiadi {g}')
        c0 = await E(pg, "()=>[S.coins,S.gems]")
        await E(pg, "()=>{GM.teams[0].score=11;GM.teams[1].score=6;GM.over=true;endMatch()}"); await pg.wait_for_timeout(600)
        c1 = await E(pg, "()=>[S.coins,S.gems,CUP.won,S.cupW,!!S.own['chest:cup']]")
        check(c1[2] and c1[3] == 1 and c1[4] and c1[1] == c0[1] + 30, f'finale vinta: coppa, gemme, petto Coppa {c0} -> {c1}')
        await pg.screenshot(path=os.path.join(SH, 'v21_campioni_fine.png'))
        await E(pg, "()=>document.querySelector('#againBtn').click()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=os.path.join(SH, 'v21_campioni.png'))
        # partita normale dopo il torneo: non conta come torneo
        await E(pg, "()=>{$('#cupOv').classList.remove('on');__smash.beginMatch(['me','kossi','zuri','rocco'],CTM.lido,11,1,2,false);GM.teams[0].score=11;GM.over=true;endMatch()}"); await pg.wait_for_timeout(300)
        check(await E(pg, "()=>document.querySelector('#againBtn').textContent") == 'Rivincita', 'partita libera dopo il torneo: normale')
        # opzioni
        await E(pg, "()=>{$('#endOv').classList.remove('on');openOpts()}"); await pg.wait_for_timeout(300)
        await pg.click('#ostBtn', force=True); await pg.wait_for_timeout(200)
        check(await E(pg, "()=>S.set.ost") == 'onda', 'Opzioni: cambio musica partita')
        await pg.screenshot(path=os.path.join(SH, 'v21_opzioni.png'))
        # creatore con i cosmetici nuovi
        await E(pg, "()=>{S.own['acc:straw']=1;S.own['chest:palm']=1;S.own['fit:hawaii']=1;S.me.fit='hawaii';save();toMenu()}"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=os.path.join(SH, 'v21_lobby.png'))
        check(not errs, 'nessun errore JS ' + str(errs[:3]))
        await b.close()
    print('\nFALLITI: ' + ', '.join(fails) if fails else '\nTutto OK')
asyncio.run(main())
