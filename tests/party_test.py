"""v1.5: gruppo di amici (invito, entra nella lobby, solo il capo avvia), chat temporanea, ricerca partita in gruppo.
Uso: python3 tests/party_test.py"""
import asyncio, os, json, random
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SHOTS = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
FAKE = """([uid,nick,friend,fnick,rpcMode])=>{ON.user={id:uid};ON.prof={nickname:nick,friend_code:'X'};ON.state='on';
 ON.sb={rpc:async(n,a)=>{if(n==='mm2_find_party'){if(rpcMode==='none')return{error:{code:'PGRST202',message:'Could not find'}};return{data:{room:'qparty',host:true,n:2}}}if(n==='friend_list')return{data:[{id:friend,nickname:fnick,status:'accepted',rating:1000,wins:0,matches:0}]};return{data:null}},channel:()=>({on(){return this},subscribe(){},send(){}}),removeChannel(){},from:()=>{const q={select:()=>q,eq:()=>q,order:()=>q,limit:()=>q,update:()=>q,single:async()=>({data:null}),maybeSingle:async()=>({data:null}),upsert:async()=>({}),insert:async()=>({}),then:r=>r({data:[]})};return q}};
 FR.list=[{id:friend,nickname:fnick,status:'accepted',rating:1000,wins:0,matches:0}];FR.pres[friend]=[{s:'menu',n:fnick}];}"""

async def run(rpcMode):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = [await b.new_context(locale='it-IT', viewport={'width': 844, 'height': 390}) for _ in range(2)]
        pg = [await c.new_page() for c in ctx]; errs = []
        uids = ['uA', 'uB']
        async def deliver(dst, fn, msg):
            await asyncio.sleep(random.uniform(.02, .06))
            try: await pg[dst].evaluate(fn, msg)
            except Exception: pass
        for i, page in enumerate(pg):
            page.on('pageerror', lambda e, i=i: errs.append(f'{i}:{e}'))
            await page.expose_function('__fr', lambda uid, msg, i=i: asyncio.ensure_future(deliver(uids.index(uid), "m=>frRx(m)", msg)))
            await page.expose_function('__pt', lambda msg, i=i: asyncio.ensure_future(deliver(1 - i, "m=>ptRx(m)", msg)))
            await page.expose_function('__nt', lambda msg, i=i: asyncio.ensure_future(deliver(1 - i, "m=>__smash.net.rx(m)", msg)))
            await page.add_init_script("window.__frMock=(u,m)=>window.__fr(u,m);window.__ptMock=m=>window.__pt(m);window.__netMock=m=>window.__nt(m);window.__noP2P=1")
            await page.goto(URL); await page.wait_for_timeout(500); await page.click('#startBtn', force=True); await page.wait_for_timeout(150); await page.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()"); await page.wait_for_timeout(200)
            await page.evaluate(FAKE, [uids[i], ['Mawu', 'Luca'][i], uids[1 - i], ['Luca', 'Mawu'][i], rpcMode])
        A, B = pg
        print(f'[gruppo · server {"con" if rpcMode=="ok" else "senza"} ricerca a gruppi]')
        await A.evaluate("()=>{__smash.lobby.sel('online','2v2')}")
        await A.click('#lParty', force=True); await A.wait_for_timeout(300)
        if rpcMode == 'ok': await A.screenshot(path=os.path.join(SHOTS, 'invita.png'))
        await A.click('#ptInvList [data-pi]', force=True); await A.wait_for_timeout(600)
        inv = await B.evaluate("()=>[document.querySelector('#invOv').classList.contains('on'),document.querySelector('#invTitle').textContent,document.querySelector('#invName').textContent]")
        check(inv[0] and 'gruppo' in inv[1] and inv[2] == 'Mawu', f'arriva l\'invito nel gruppo {inv}')
        await A.click('#ptInvClose', force=True)
        await B.click('#invYes', force=True); await B.wait_for_timeout(1200)
        a = await A.evaluate("()=>[PT.lead,PT.members.length,LB.slots.map(s=>s.kind)]")
        bb = await B.evaluate("()=>[PT.lead,PT.members.length,LB.slots.map(s=>s.kind),document.querySelector('#lReady').textContent,lobbyMode().f]")
        check(a[0] and a[1] == 2 and 'mate' in a[2], f'l\'amico appare nella lobby del capogruppo {a}')
        check((not bb[0]) and bb[1] == 2 and 'mate' in bb[2], f'nella lobby dell\'amico c\'è il capogruppo {bb[:3]}')
        check(bb[3] == 'ASPETTA IL CAPO' and bb[4] == '2v2', f'l\'amico non può avviare e vede la modalità del capo ({bb[3]}, {bb[4]})')
        await B.click('#lReady', force=True); await B.wait_for_timeout(200)
        check(await B.evaluate("()=>document.querySelector('#toast').textContent.includes('capogruppo')"), 'se l\'amico preme PRONTO: "solo il capogruppo può avviare"')
        if rpcMode == 'ok': await A.screenshot(path=os.path.join(SHOTS, 'lobby_gruppo.png'))
        # chat
        await A.click('#lChat', force=True); await A.wait_for_timeout(200)
        await A.fill('#chatIn', 'ciao! pronti?'); await A.click('#chatSend', force=True); await A.wait_for_timeout(500)
        bl = await B.evaluate("()=>(CHAT.log.party||[]).map(m=>m.txt)")
        check(bl == ['ciao! pronti?'], f'chat di gruppo arriva all\'amico {bl}')
        await B.evaluate("()=>openChat('uA')"); await B.fill('#chatIn', 'sì <b>vai</b>'); await B.click('#chatSend', force=True); await A.wait_for_timeout(500)
        al = await A.evaluate("()=>[(CHAT.log.uB||[]).map(m=>m.txt),document.querySelector('#chatMsgs')?1:0]")
        check(al[0] == ['sì <b>vai</b>'], f'messaggio privato arriva {al[0]}')
        if rpcMode == 'ok':
            await A.evaluate("()=>openChat('uB')"); await A.wait_for_timeout(200)
            check(await A.evaluate("()=>!document.querySelector('#chatMsgs b+span b')"), 'il testo dei messaggi è mostrato come testo, non come HTML')
            await A.screenshot(path=os.path.join(SHOTS, 'chat.png'))
        saved = await A.evaluate("()=>JSON.stringify(localStorage).includes('pronti')")
        check(not saved, 'i messaggi non vengono salvati sul telefono')
        await A.click('#chatClose', force=True); await B.click('#chatClose', force=True)
        # avvio
        await A.click('#lReady', force=True); await A.wait_for_timeout(1800)
        if rpcMode == 'ok':
            ma = await A.evaluate("()=>[MM.on,NET.st,NET.host,(NET.slots||[]).map(c=>c&&c.nick)]")
            mb = await B.evaluate("()=>[MM.on,NET.st]")
            check(ma[0] and mb[0], f'schermata di ricerca partita su entrambi ({ma[0]}, {mb[0]})')
            check(ma[1] == 'wait' and ma[3][0] == 'Mawu' and ma[3][1] == 'Luca', f'i due amici nella stessa squadra {ma}')
            await A.screenshot(path=os.path.join(SHOTS, 'ricerca.png'))
            await B.click('#mmCancel', force=True); await A.wait_for_timeout(800)
            st = await B.evaluate("()=>[MM.on,PT.id,NET.st]")
            check(st == [False, None, 'idle'], f'l\'amico esce dal gruppo dalla ricerca {st}')
        else:
            la = await A.evaluate("()=>[document.querySelector('#online').classList.contains('on')?'online':'?',NET.st,NET.fmt,!document.querySelector('#lobby').hidden]")
            await A.wait_for_timeout(1500)
            lb = await A.evaluate("()=>(NET.slots||[]).map(c=>c&&c.nick)")
            check(la[0] == 'online' and la[2] == '2v2' and la[3], f'senza il server nuovo: lobby privata del gruppo {la}')
            check(lb[:2] == ['Mawu', 'Luca'], f'l\'amico entra da solo nella lobby, stessa squadra {lb}')
        check(not errs, f'nessun errore {errs[:3]}')
        await b.close()

async def main():
    await run('ok'); await run('none')
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} ERRORI')
asyncio.run(main())
