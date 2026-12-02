"""Tre telefoni simulati: due giocano online, il terzo entra a metà partita come spettatore.
Controlla che lo spettatore ricostruisca la stessa identica partita (hash uguali)."""
import asyncio, sys, random
from playwright.async_api import async_playwright
fails=[]
def check(c,m):print(('  OK   ' if c else '  FAIL ')+m);c or fails.append(m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pages=[await b.new_page(viewport={'width':844,'height':390}) for _ in range(3)];errs=[]
    for i,pg in enumerate(pages): pg.on('pageerror',lambda e,i=i:errs.append(f'{i}:{e}'))
    async def relay(src,msg):
      await asyncio.sleep(random.uniform(.03,.08))
      for j,dst in enumerate(pages):
        if j!=src:
          try: await dst.evaluate("m=>__smash.net.rx(m)",msg)
          except Exception: pass
    for i,pg in enumerate(pages):
      await pg.expose_function('__relay',lambda msg,i=i:asyncio.ensure_future(relay(i,msg)))
      await pg.add_init_script("window.__netMock=m=>window.__relay(m)")
      await pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','dist','index.html')));await pg.wait_for_timeout(600);await pg.click('#startBtn',force=True); await pg.wait_for_timeout(150); await pg.evaluate("()=>__smash.ev('(()=>{S.v16=1;S.nickOk=1;if(!S.me)S.me=Object.assign({},DEFME,{name:\\'Test\\'});save();document.querySelector(\\'#welOv\\').classList.remove(\\'on\\');document.querySelector(\\'#nickOv\\').classList.remove(\\'on\\')})')()")
    await pages[0].evaluate("()=>__smash.net.host('room')");await pages[1].evaluate("()=>__smash.net.join('room')")
    for k in range(30):
      for pg in pages[:2]:
        await pg.evaluate("([jx,jy,pr])=>{const s=__smash;s.inp.jx=jx;s.inp.jy=jy;if(pr){s.raw.press++;s.raw.hold={ax:.3,ay:0,L:.4};setTimeout(()=>{s.raw.hold=null;s.raw.rel={type:'tap',ax:0,ay:0,L:0}},120)}}",[random.uniform(-1,1),random.uniform(-1,1),random.random()<.35])
      await pages[0].wait_for_timeout(400)
    t_join=await pages[0].evaluate("()=>__smash.gm.tick")
    await pages[2].evaluate("()=>__smash.net.spec('room')")
    for k in range(30):
      for pg in pages[:2]:
        await pg.evaluate("([jx,jy,pr])=>{const s=__smash;s.inp.jx=jx;s.inp.jy=jy;if(pr){s.raw.press++}}",[random.uniform(-1,1),random.uniform(-1,1),random.random()<.3])
      await pages[0].wait_for_timeout(400)
    st=await pages[2].evaluate("()=>[__smash.net.st().st,__smash.gm.tick,!!__smash.gm.net&&__smash.gm.net.spec]")
    host=dict(await pages[0].evaluate("()=>Object.entries(__smash.net.st().hash||{})"))
    spec=dict(await pages[2].evaluate("()=>Object.entries(__smash.net.st().shash||{})"))
    common=set(host)&set(spec);same=all(host[t]==spec[t] for t in common)
    print('  spettatore entrato al passo',t_join,'stato',st)
    check(st[0]=='watch' and st[2],'lo spettatore guarda la partita')
    check(len(common)>=5 and same,f'partita identica per lo spettatore ({len(common)} controlli, anche prima del suo ingresso)')
    check(min(int(t) for t in common)<t_join if common else False,'ha ricostruito anche la parte giocata prima che entrasse')
    pl=[await pg.evaluate("()=>__smash.net.st().st") for pg in pages[:2]]
    check(pl==['play','play'],f'i giocatori non sono disturbati {pl}')
    check(not errs,f'nessun errore {errs[:2]}')
    await b.close()
  print('RISULTATO:','TUTTO OK' if not fails else f'{len(fails)} problemi');sys.exit(1 if fails else 0)
asyncio.run(main())
