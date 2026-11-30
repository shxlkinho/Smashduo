"""Prova il flusso online con un Supabase finto (la rete vera qui è bloccata)."""
import asyncio, sys
from playwright.async_api import async_playwright
FAKE = r"""
window.__calls=[];const db={saves:{data:{coins:9999,gems:42,_t:Date.now()+60000}},profiles:{id:'u1',nickname:'Player1',rating:1000,matches:0}};
function q(t){const o={_t:t,_op:'select',select(){return o},eq(){return o},update(v){o._op='update';o._v=v;return o},single(){return Promise.resolve({data:db[t],error:null})},
 then(r,j){__calls.push([t,o._op]);if(o._op==='update'){if(t==='profiles'&&o._v.nickname==='preso')return Promise.resolve({error:{code:'23505'}}).then(r,j);Object.assign(t==='saves'?db.saves:db.profiles,t==='saves'?{data:o._v.data}:o._v)}
 return Promise.resolve(t==='leaderboard'?{data:[{pos:1,nickname:'<b>x</b>',rating:1200,wins:9,matches:12},{pos:2,nickname:db.profiles.nickname,rating:db.profiles.rating,wins:1,matches:3}],error:null}:{data:null,error:null}).then(r,j)}};return o}
window.supabase={createClient(){return{auth:{getSession:async()=>({data:{session:null}}),signInAnonymously:async()=>{__calls.push(['anon']);return{data:{session:{user:{id:'u1'}}},error:null}},updateUser:async()=>({error:null})},
 from:q,rpc:async(n,a)=>{__calls.push(['rpc',n,a.p_mode,a.p_won]);db.profiles.rating+=a.p_won?37:-18;db.profiles.matches++;return{data:{...db.profiles},error:null}}}}};
"""
fails=[]
def check(c,m):print(('  OK   ' if c else '  FAIL ')+m);c or fails.append(m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':844,'height':390});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/supabase-js@*/**',lambda r:r.fulfill(status=200,content_type='application/javascript',body=FAKE))
    await pg.goto('file:///home/claude/game/dist/index.html#autoplay');await pg.wait_for_timeout(1200)
    st=await pg.evaluate("()=>[__smash.on().state,__smash.S().coins,__smash.S().gems,__calls.map(c=>c.join(':')).join(' ')]")
    check(st[0]=='on',f'collegato come ospite (stato {st[0]})')
    check(st[1]==9999 and st[2]==42,f'salvataggio cloud più recente caricato (monete {st[1]})')
    await pg.evaluate("()=>{const s=__smash,g=s.gm;g.paused=true;let n=0;while(!g.over&&n<150000){s.step(1);n++}s.step(200)}");await pg.wait_for_timeout(2500)
    c=await pg.evaluate("()=>__calls.filter(c=>c[0]==='rpc'||(c[0]==='saves'&&c[1]==='update')).map(c=>c.join(':'))")
    check(any(x.startswith('rpc:submit_match:open2') for x in c),f'partita inviata al server {c[:1]}')
    check(any(x=='saves:update' for x in c),'salvataggio inviato al cloud')
    await pg.evaluate("()=>{document.querySelector('#endOv').classList.remove('on');document.querySelector('[data-go=profile]').click()}");await pg.wait_for_timeout(300)
    t=await pg.inner_text('#pOnline');check('online' in t.lower() and 'player1' in t.lower(),f'profilo mostra lo stato online: {t[:40]!r}')
    await pg.fill('#onNick','preso');await pg.click('#onNickB',force=True);await pg.wait_for_timeout(300)
    check('preso' in (await pg.inner_text('#toast')),'nome già usato: messaggio chiaro')
    await pg.screenshot(path='/home/claude/game/tests/profile.png')
    await pg.click('#onBoard',force=True);await pg.wait_for_timeout(400)
    h=await pg.inner_html('#boardBody');check('&lt;b&gt;x' in h and 'brow' in h,'classifica mostrata, nomi altrui come testo (no HTML)')
    await pg.screenshot(path='/home/claude/game/tests/board.png')
    check(not errs,f'nessun errore {errs[:2]}')
    await b.close()
  print('RISULTATO:','TUTTO OK' if not fails else f'{len(fails)} problemi');sys.exit(1 if fails else 0)
asyncio.run(main())
