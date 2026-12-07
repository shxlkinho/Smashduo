"""Test automatici di Smash Duo (Playwright + Chrome).
Uso: python3 tests/test.py [percorso/dist/index.html]
Controlla: menu in orizzontale e verticale, partita completa, determinismo e replay, errori in console."""
import asyncio, sys, os, random
from playwright.async_api import async_playwright

URL = 'file://' + os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
fails = []
def check(cond, msg):
    print(('  OK   ' if cond else '  FAIL ') + msg)
    if not cond: fails.append(msg)

async def page(b, vp, hash=''):
    pg = await b.new_page(viewport=vp, has_touch=True)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'fonts.g' not in m.text and 'Failed to load resource' not in m.text else None)
    await pg.goto(URL + hash); await pg.wait_for_timeout(700)
    return pg, errs

async def menus(b, vp, name):
    print(f'[menu {name}]')
    pg, errs = await page(b, vp)
    await pg.click('#startBtn', force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()")
    for go, scr in [('team', 'team'), ('friends', 'friends'), ('shop', 'shop'), ('pass', 'pass'), ('me', 'create'), ('profile', 'profile'), ('missions', 'missions'), ('opts', 'opts')]:
        await pg.evaluate("()=>document.querySelector('#menu').classList.contains('on')||document.querySelector('.screen.on [data-back]').click()")
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('.screen.on [data-back]')];if(b[0])b[0].click()}")
        await pg.evaluate("()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));document.querySelector('#menu').classList.add('on')}")
        await pg.click(f'[data-go="{go}"]', force=True); await pg.wait_for_timeout(250)
        on = await pg.evaluate("()=>document.querySelector('.screen.on')?.id")
        check(on == scr, f'{name}: "{go}" apre {scr} (aperto: {on})')
    # lobby: menu modalità dal basso, scelta del formato, PRONTO
    await pg.evaluate("()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));document.querySelector('#menu').classList.add('on')}")
    await pg.click('#lMode', force=True); await pg.wait_for_timeout(200)
    sh = await pg.evaluate("()=>document.querySelector('#lSheet').classList.contains('on')")
    await pg.click('#mpNet [data-net=off]', force=True); await pg.wait_for_timeout(150)
    await pg.click('#modes [data-mode=libera][data-f="3v3"]', force=True); await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(250)
    st = await pg.evaluate("()=>[!document.querySelector('#lSheet').classList.contains('on'),document.querySelector('#lModeSub').textContent,document.querySelectorAll('#lNames .lname').length]")
    check(sh and st[0] and st[1] == '3 VS 3' and st[2] == 3, f'{name}: menu modalità si apre, scelgo 3v3 e torno alla lobby con 3 giocatori {st}')
    await pg.click('#lReady', force=True); await pg.wait_for_timeout(250)
    on = await pg.evaluate("()=>document.querySelector('.screen.on')?.id")
    check(on == 'courts', f'{name}: PRONTO in partita libera porta alla scelta del campo ({on})')
    await pg.close()
    check(not errs, f'{name}: nessun errore nei menu {errs[:2]}')

async def full_match(b):
    print('[partita completa]')
    pg, errs = await page(b, {'width': 844, 'height': 390}, '#autoplay')
    await pg.wait_for_timeout(600)
    res = await pg.evaluate("""()=>{const s=__smash,g=s.gm;g.paused=true;let n=0;while(!g.over&&n<150000){s.step(1);n++}s.step(200);return [g.over,g.teams[0].score,g.teams[1].score,n,g.state]}""")
    check(res[0], f'la partita finisce: {res[1]}-{res[2]} in {res[3]} passi ({res[3]/3600:.1f} min di gioco)')
    check(max(res[1], res[2]) >= 11 and abs(res[1] - res[2]) >= 2, 'punteggio finale valido (almeno 11 e 2 di scarto)')
    m = await pg.evaluate("()=>{const S=__smash.S();return [S.prof.m, S.mis&&S.mis.d, Object.values(S.mis.dp).concat(Object.values(S.mis.wp)).reduce((a,b)=>a+b,0)]}")
    won = res[1] > res[2]
    check(m[0] == 1 and m[1] and (m[2] > 0 or not won), f'missioni: la partita viene contata (progresso totale {m[2]}, {"vinta" if won else "persa: le missioni di oggi possono richiedere vittorie"})')
    r = await pg.evaluate("""()=>{const s=__smash;s.mis.progress({win:true,ranked:true,n:3,cls:'forza',me:11,oppPts:2,pts:200,aces:50,spk:90,sup:30,perf:90,blk:20,dive:20,seed:1});const c0=s.S().coins;const n=s.mis.claimable();document.querySelector('#endOv').classList.remove('on');document.querySelector('[data-go=missions]').click();const bs=[...document.querySelectorAll('#misBody [data-mis]:not([disabled])')];bs.forEach(b=>b.click());const bb=document.querySelector('#misBonus');if(bb&&!bb.disabled)bb.click();return [n,bs.length,s.S().coins-c0,s.mis.claimable(),document.querySelector('#missions').classList.contains('on')]}""")
    check(r[1] >= 3 and r[1] == r[0] and r[2] > 0 and r[3] == 0 and r[4], f'missioni: riscatto premi ({r[1]}/{r[0]} riscattate, +{r[2]} monete, rimaste {r[3]})')
    on = await pg.evaluate("()=>__smash.on().state")
    check(on == 'off', f'online: senza rete il gioco resta offline senza errori (stato {on})')
    await pg.close()
    check(not errs, f'partita: nessun errore {errs[:2]}')

async def determinism(b):
    print('[determinismo e replay]')
    pg, errs = await page(b, {'width': 844, 'height': 390})
    await pg.click('#startBtn', force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()"); await pg.evaluate("()=>__smash.lobby.sel('libera','2v2')"); await pg.click('#lReady', force=True)
    await pg.evaluate("()=>{S_tut=1}")
    await pg.click('#goMatch', force=True); await pg.wait_for_timeout(200)
    await pg.evaluate("()=>{const a=document.querySelector('#askSkip');if(a&&a.offsetParent)a.click()}")
    await pg.wait_for_timeout(100)
    await pg.evaluate("()=>{const o=document.querySelector('#tutOk');if(o&&o.offsetParent)o.click()}")
    await pg.wait_for_timeout(200)
    # input umano casuale ma ripetibile, applicato passo per passo
    rnd = random.Random(7)
    script = []
    for t in range(4000):
        a = {}
        if t % 37 == 0: a['j'] = [round(rnd.uniform(-1, 1), 2), round(rnd.uniform(-1, 1), 2)]
        if t % 23 == 0: a['p'] = 1
        if t % 23 == 9: a['r'] = 1
        script.append(a)
    h1 = await pg.evaluate("""(sc)=>{const s=__smash,g=s.gm;g.paused=true;for(const a of sc){if(a.j){s.inp.jx=a.j[0];s.inp.jy=a.j[1]}if(a.p){s.raw.press++;s.raw.hold={ax:.4,ay:-.2,L:.5}}if(a.r){s.raw.hold=null;s.raw.rel={type:'aim',ax:.4,ay:-.2,L:.5}}s.step(1)}return [s.hash(),g.rec.log.length,g.teams[0].score+g.teams[1].score]}""", script)
    h2 = await pg.evaluate("""()=>{const s=__smash,g=s.gm;const target=g.tick;const rec=JSON.parse(JSON.stringify(s.getRec()));s.inp.jx=s.inp.jy=0;s.replay(rec);g.paused=true;while(g.tick<target)s.step(1);return s.hash()}""")
    check(h1[0] == h2, f'il replay riproduce la partita identica ({h1[1]} eventi di input registrati, {h1[2]} punti giocati)')
    await pg.close()
    check(not errs, f'determinismo: nessun errore {errs[:2]}')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        await menus(b, {'width': 844, 'height': 390}, 'orizzontale')
        # v2.3: in verticale su telefono il gioco non parte, chiede di girare il telefono
        pgv, ev = await page(b, {'width': 390, 'height': 844})
        await pgv.wait_for_timeout(800)
        check(await pgv.evaluate("()=>document.querySelector('#orientOv').classList.contains('on')"), 'verticale: schermata "Gira il telefono", il gioco non parte')
        await pgv.close()
        await full_match(b)
        await determinism(b)
        await b.close()
    print('\nRISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} problemi')
    sys.exit(1 if fails else 0)

asyncio.run(main())
