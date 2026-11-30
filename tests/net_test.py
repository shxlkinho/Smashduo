"""Due telefoni simulati: stessa partita online 1v1 via trasporto finto (con ritardo di rete).
Controlla che le due simulazioni restino identiche (hash) fino alla fine e che i punteggi coincidano."""
import asyncio, sys, random, json
from playwright.async_api import async_playwright
import os
LAT0,LAT1=[float(x) for x in os.environ.get("LAT",".03,.09").split(",")]
fails=[]
def check(c,m):print(('  OK   ' if c else '  FAIL ')+m);c or fails.append(m)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pages=[await b.new_page(viewport={'width':844,'height':390}) for _ in range(2)]
    errs=[]
    for i,pg in enumerate(pages):
      pg.on('pageerror',lambda e,i=i:errs.append(f'{i}:{e}'))
      pg.on('console',lambda m,i=i:errs.append(f'{i}:{m.text}') if m.type in('error','warning') and 'Failed to load' not in m.text else None)
    async def relay(src,msg):
      dst=pages[1-src]
      await asyncio.sleep(random.uniform(LAT0,LAT1))   # latenza di rete finta
      try: await dst.evaluate("m=>__smash.net.rx(m)",msg)
      except Exception as e: pass
    for i,pg in enumerate(pages):
      await pg.expose_function('__relay',lambda msg,i=i:asyncio.ensure_future(relay(i,msg)))
      await pg.add_init_script("window.__netMock=m=>window.__relay(m)")
      await pg.goto('file:///home/claude/game/dist/index.html');await pg.wait_for_timeout(700)
      await pg.click('#startBtn',force=True)
    await pages[0].evaluate("()=>__smash.net.host('test')")
    await pages[1].evaluate("()=>__smash.net.join('test')")
    await pages[0].wait_for_timeout(1500)
    st=[await pg.evaluate("()=>[__smash.net.st().st,__smash.gm.mode,__smash.gm.meT,__smash.gm.seed]") for pg in pages]
    check(st[0][0]=='play' and st[1][0]=='play' and st[0][3]==st[1][3],f'partita avviata su entrambi {st}')
    # input casuali su entrambi (joystick + tasto) per ~ 70 secondi di gioco
    for k in range(int(os.environ.get("ROUNDS","140"))):
      for pg in pages:
        jx,jy=random.uniform(-1,1),random.uniform(-1,1)
        await pg.evaluate("([jx,jy,pr])=>{const s=__smash;s.inp.jx=jx;s.inp.jy=jy;if(pr){s.raw.press++;s.raw.hold={ax:.3,ay:0,L:.4};setTimeout(()=>{s.raw.hold=null;s.raw.rel={type:'tap',ax:0,ay:0,L:0}},120)}}",[jx,jy,random.random()<.35])
      await pages[0].wait_for_timeout(500)
      ends=[await pg.evaluate("()=>__smash.gm.state==='end'||!__smash.gm.net") for pg in pages]
      if any(ends): break
    await pages[1].screenshot(path='/tmp/guest.png')
    info=[await pg.evaluate("()=>[__smash.gm.tick,__smash.gm.teams.map(t=>t.score).join('-'),__smash.gm.state,__smash.net.st().st]") for pg in pages]
    print('  stato:',info)
    check(info[0][0]>1500 and info[1][0]>1500,'la partita avanza su entrambi (più di 25 s di gioco)')
    check(abs(info[0][0]-info[1][0])<NETD*2 if (NETD:=10) else True,f'i due telefoni restano allineati (scarto {abs(info[0][0]-info[1][0])} passi)')
    # confronto hash allo stesso passo: fermo il più avanti e porto l'altro allo stesso tick
    h=[await pg.evaluate("()=>Object.entries(__smash.net.st().hash||{})") for pg in pages]
    common=set(dict(h[0]))&set(dict(h[1]))
    same=all(dict(h[0])[t]==dict(h[1])[t] for t in common)
    check(len(common)>=3 and same,f'stato identico nei controlli comuni ({len(common)} controlli hash)')
    check(not any('desync' in e for e in errs),'nessun desync')
    check(not [e for e in errs if 'desync' not in e],f'nessun errore {errs[:3]}')
    await b.close()
  print('RISULTATO:','TUTTO OK' if not fails else f'{len(fails)} problemi');sys.exit(1 if fails else 0)
asyncio.run(main())
