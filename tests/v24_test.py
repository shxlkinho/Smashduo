"""v2.4: rank con stemmi, stemmi dei club 24x24 (modello, disegno, import), Cannonata dritta, Radici schiacciata,
alzata con direzione, scritte ridotte in partita, riquadro rosso al posto dei cerchi delle super.
Uso: python3 tests/v24_test.py"""
import asyncio, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html')) + '#autoplay'
SH = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SH, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def E(pg, code): return await pg.evaluate("c=>__smash.ev('('+c+')')()", code)
SUP = """__smash.beginMatch([ID,'kossi','zuri','rocco'],CTM.lido,99,1,2,false);GM.paused=true;GM.state='rally';
 const p=GM.teams[0].p[0],b=GM.ball;b.held=false;p.x=-1;p.z=0;p.y=1;p.meter=100;b.x=-.9;b.y=3.3;b.z=0;b.lastTeam=0;b.lastP=GM.teams[0].p[1];GM.teams[0].touches=2;"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 844, 'height': 390}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        ids = await E(pg, "()=>{const o={};for(const c of CH)o[c.cls]=o[c.cls]||c.id;return o}")
        print('[rank]')
        r = await E(pg, "()=>[999,1000,1049,1050,1100,1149,1150,1300,1749,1900,2099,2100,2500].map(x=>rankInfo(x).label)")
        check(r == ['Sabbia','Bronzo III','Bronzo III','Bronzo II','Bronzo I','Bronzo I','Argento III','Oro III','Smeraldo I','Campione III','Campione I','Leggenda','Leggenda'], 'rank e divisioni ' + str(r))
        r = await E(pg, "()=>LEAGUES.map((L,i)=>rankEmblemURL(i).length>200)")
        check(all(r) and len(r) == 9, '9 stemmi dei rank disegnati')
        r = await E(pg, "()=>[rankKey(1049)<rankKey(1050),rankKey(1149)<rankKey(1150),rankKey(1100)===rankKey(1120)]")
        check(all(r), 'promozione e retrocessione riconosciute ' + str(r))
        await E(pg, "()=>{S.prof.rating=1342;openProfile()}"); await pg.wait_for_timeout(300)
        r = await E(pg, "()=>[!!document.querySelector('#pKpis .rkcard img.rkimg'),document.querySelectorAll('#pKpis .rkstep').length,rankInfo(1342).label]")
        check(r[0] and r[1] == 9 and r[2] == 'Oro III', 'profilo: scheda del rank e scala dei 9 rank ' + str(r))
        await pg.screenshot(path=os.path.join(SH, 'v24_profile.png'))
        await E(pg, "()=>{show('menu')}"); await pg.wait_for_timeout(200)
        r = await E(pg, "()=>{lobbySelect('online','1v1');const a=$('#lRank').hidden;lobbySelect('ranked','1v1');menuInfo&&menuInfo();return [a,$('#lRank').hidden,!!document.querySelector('#lRank img.rkimg'),!!document.querySelector('#rkTag img.rkimg')]}")
        check(r == [True, False, True, True], 'menu (v2.5): rank a destra solo in Ranked, stemma nella card ' + str(r))
        r = await E(pg, "()=>['dolci','aula','nave','tetto'].map(id=>!!CTM[id]&&!!COURTX[id])")
        check(all(r), 'v2.5: 4 stadi nuovi presenti ' + str(r))
        await E(pg, "()=>{lobbySelect('online','1v1')}")
        # fine partita Ranked con promozione
        await E(pg, "()=>{S.prof.rating=1290;__smash.beginMatch([S.me?myChar().id:CH[0].id,'kossi','zuri','rocco'],CTM.lido,15,1,2,true);GM.teams[GM.meT||0].score=15;GM.teams[1-(GM.meT||0)].score=3;endMatch()}")
        await pg.wait_for_timeout(900)
        r = await E(pg, "()=>[S.prof.rating,!!document.querySelector('#endReward .rkcard'),(document.querySelector('#endReward .rkchg')||{}).textContent||'']")
        check(r[0] > 1290 and r[1] and len(r[2]) > 3, 'fine Ranked: ELO sale, scheda del rank, promozione ' + str(r))
        await pg.screenshot(path=os.path.join(SH, 'v24_end.png'))
        await E(pg, "()=>{toMenu()}")
        print('[stemmi club]')
        r = await E(pg, "()=>{const px=crestPreset({s:0,p:1,i:0,c1:8,c2:5});const c=crestPack(px),u=crestUnpack(c.d);let same=u.length===576;for(let i=0;i<576;i++)if(u[i]!==px[i])same=false;return[same,JSON.stringify(c).length,c.d.length]}")
        check(r[0] and r[1] < 600, 'stemma compresso e decompresso uguale, ' + str(r[1]) + ' byte (limite server 600)')
        r = await E(pg, "()=>{const o=crestOk({s:2,c1:'#e63b2e',c2:'#ffffff',p:2,i:3});return[o.v,!!crestUnpack(o.d),crestOk({v:2,d:'xx'}).v]}")
        check(r == [2, True, 2], 'stemmi vecchi convertiti, dati rotti sostituiti')
        await E(pg, """()=>{let d=document.getElementById('crt');if(!d){d=document.createElement('div');d.id='crt';d.style.cssText='position:fixed;left:0;top:0;width:844px;background:#14141c;z-index:99999;padding:8px';document.body.appendChild(d)}
          TCR=crestState(null,true);d.innerHTML=crestEditor();bindCrest(d)}""")
        await pg.wait_for_timeout(200); await pg.screenshot(path=os.path.join(SH, 'v24_crest_model.png'))
        r = await E(pg, "()=>{const d=document.getElementById('crt');d.querySelector('[data-pk=\"s\"][data-pv=\"4\"]').click();return TCR.pre.s}")
        check(r == 4, 'modello: cambio forma (Esagono)')
        await E(pg, "()=>{const d=document.getElementById('crt');d.querySelector('[data-ctab=\"d\"]').click()}")
        await pg.wait_for_timeout(150)
        box = await pg.evaluate("()=>{const r=document.querySelector('#crt .crCanvas').getBoundingClientRect();return[r.left,r.top,r.width]}")
        await E(pg, "()=>{const d=document.getElementById('crt');d.querySelector('[data-dc=\"3\"]').click();d.querySelector('[data-mir]').click()}")
        await pg.wait_for_timeout(100)
        box = await pg.evaluate("()=>{const r=document.querySelector('#crt .crCanvas').getBoundingClientRect();return[r.left,r.top,r.width]}")
        cx, cy, w = box[0] + box[2] * (1.5 / 24), box[1] + box[2] * (1.5 / 24), box[2]
        await pg.mouse.move(cx, cy); await pg.mouse.down(); await pg.mouse.move(cx + w * 3 / 24, cy, steps=6); await pg.mouse.up()
        r = await E(pg, "()=>[TCR.px[1*24+1],TCR.px[1*24+22],TCR.px[1*24+4]]")
        check(r == [3, 3, 3], 'disegno: matita rossa con specchio ' + str(r))
        await pg.screenshot(path=os.path.join(SH, 'v24_crest_draw.png'))
        r = await E(pg, """()=>new Promise(res=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.fillStyle='#2a5bff';g.fillRect(0,0,64,64);g.fillStyle='#ffd400';g.beginPath();g.arc(32,32,18,0,7);g.fill();
          cv.toBlob(bl=>{const f=new File([bl],'logo.png',{type:'image/png'});crestImport(f,document.getElementById('crt'));setTimeout(()=>res([TCR.px[0],TCR.px[12*24+12],TCR.tab]),600)})})""")
        check(r == [8, 5, 'd'], 'importa: immagine ridotta a 24x24 con i colori della tavolozza ' + str(r))
        await pg.screenshot(path=os.path.join(SH, 'v24_crest_import.png'))
        await E(pg, "()=>document.getElementById('crt').remove()")
        print('[gameplay]')
        r = await E(pg, "()=>{" + SUP.replace('ID', "'" + ids['forza'] + "'") + "GM.cineGo=true;GM.cineTg=superTarget(p);doSpike(p,null,2);GM.cineGo=false;const f=b.fx;const sp=p.pow*1.25*(isHuman(p)?1:dOf(p).pow);return[f.path.r,+(hyp(f.tg.x-(-.9),3.3,f.tg.z)/f.T).toFixed(2),+sp.toFixed(2)]}")
        check(r[0] == 0 and abs(r[1] - r[2]) < 0.05, 'Cannonata dritta alla velocità della schiacciata massima ' + str(r))
        r = await E(pg, "()=>{" + SUP.replace('ID', "'" + ids['tattica'] + "'") + "GM.cineGo=true;GM.cineTg=superTarget(p);doSpike(p,null,2);GM.cineGo=false;const v=hyp(b.vx,b.vy,b.vz);return[b.fx.type,!!b.fx.path,GM.teams[1].p[0].root,+(v/(p.pow*.9*(isHuman(p)?1:dOf(p).pow))).toFixed(2)]}")
        check(r[0] == 'tattica' and not r[1] and r[2] == 0.5 and 0.8 <= r[3] <= 1.05, 'Radici: niente pallonetto, schiacciata Buona, radici mezzo secondo ' + str(r))
        r = await E(pg, """()=>{const out=[];for(const ay of [-1,1,0]){__smash.beginMatch(['ama','kossi','zuri','rocco'],CTM.lido,99,1,2,false);GM.paused=true;GM.state='rally';const tm=GM.teams[0],s=tm.p[0],a=tm.p[1],b=GM.ball;b.held=false;a.z=0;b.x=tm.side*1.5;b.y=2;b.z=0;b.lastTeam=0;b.lastP=a;tm.touches=1;
          doSet(s,2,ay?{ax:0,ay,L:1}:null);out.push(+tm.dp.z.toFixed(1))}return out}""")
        check(r[0] < -2 and r[1] > 2 and abs(r[2]) < 1, 'alzata: flick su = lato lontano, giù = lato vicino, senza flick sull\'attaccante ' + str(r))
        r = await E(pg, "()=>{__smash.beginMatch(['ama','kossi','zuri','rocco'],CTM.lido,99,1,2,false);GM.state='rally';const p=GM.ctrl,n0=GM.texts.length;floatTxt('Tuffo!',p,'#fff');floatTxt('KO!',p,'#fff');floatTxt('Rete!',null,'#fff');const n1=GM.texts.length;floatTxt('Perfetto!',p,'#f00');floatTxt('Buono',p,'#00f');floatTxt('MURO!',p,'#f00');return[n1-n0,GM.texts.length-n1]}")
        check(r == [0, 3], 'in partita solo Perfetto, Buono, Muro ' + str(r))
        # riquadro rosso al posto dei cerchi: foto durante la scena della super e in volo
        await E(pg, "()=>{" + SUP.replace('ID', "'" + ids['velocita'] + "'").replace("GM.paused=true;", "") + "GM.paused=false;startCine(p,null,2,dOf(p))}")
        await pg.wait_for_timeout(500); await pg.screenshot(path=os.path.join(SH, 'v24_quad_cine.png'))
        await pg.wait_for_timeout(1300); await pg.screenshot(path=os.path.join(SH, 'v24_quad_flight.png'))
        r = await E(pg, "()=>{const q=quadOf(6,-3),q2=quadOf(-2,1);return[q.x0,q.x1,q.z0,q.z1,q2.x0,q2.x1,q2.z0,q2.z1]}")
        check(r == [4, 8, -4, 0, -0.2, -4, 0, 4], 'quarti di campo ' + str(r))
        check(not errs, 'nessun errore JS ' + str(errs[:3]))
        await b.close()
    print('\nFALLITI: ' + ', '.join(fails) if fails else '\nTutto OK')
asyncio.run(main())
