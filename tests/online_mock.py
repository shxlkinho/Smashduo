"""Prova il flusso online con un Supabase finto (la rete vera qui è bloccata):
ospite, salvataggio cloud, invio partita, nickname, classifica giocatori e team, creazione/uscita/ingresso team,
e il ripiego sul formato vecchio di submit_match se il server non è ancora aggiornato."""
import asyncio, sys, os
from playwright.async_api import async_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'dist', 'index.html'))
SHOTS = os.path.join(os.path.dirname(__file__), 'shots'); os.makedirs(SHOTS, exist_ok=True)
FAKE = r"""
window.__calls=[];window.__oldServer=false;
const db={saves:{data:{coins:9999,gems:42,_t:Date.now()+60000}},profiles:{id:'u1',nickname:'Player1',rating:1000,matches:0,wins:0,team_id:null,friend_code:'ABC123'},
 teams:[{id:7,name:'Lomé Beach',tag:'LOME',crest:{s:0,c1:'#3ddc84',c2:'#ffd400',p:2,i:1},rating:1120,wins:6,matches:9,members:3,pos:1,owner:'u9'},{id:8,name:'Pieni',tag:'FULL',crest:{s:1,c1:'#e63b2e',c2:'#ffffff',p:4,i:5},rating:1010,wins:2,matches:4,members:10,pos:2,owner:'u8'}]};
const mem=()=>[{id:db.profiles.id,nickname:db.profiles.nickname,rating:db.profiles.rating,wins:0,matches:0},{id:'u9',nickname:'Kossi_T',rating:1180,wins:5,matches:8}];
function q(t){const o={_t:t,_op:'select',_eq:{},select(){return o},eq(k,v){o._eq[k]=v;return o},order(){return o},update(v){o._op='update';o._v=v;return o},
 single(){__calls.push([t,'single']);return Promise.resolve({data:t==='teams'?db.teams.find(x=>x.id===o._eq.id):db[t],error:null})},
 then(r,j){__calls.push([t,o._op]);if(o._op==='update'){if(t==='profiles'&&o._v.nickname==='preso')return Promise.resolve({error:{code:'23505'}}).then(r,j);Object.assign(t==='saves'?db.saves:db.profiles,t==='saves'?{data:o._v.data}:o._v)}
  let d=null;if(t==='leaderboard')d=[{pos:1,nickname:'<b>x</b>',rating:1200,wins:9,matches:12,tag:'LOME'},{pos:2,nickname:db.profiles.nickname,rating:db.profiles.rating,wins:1,matches:3,tag:null}];
  if(t==='team_leaderboard')d=db.teams;if(t==='profiles'&&o._eq.team_id)d=mem();
  return Promise.resolve({data:d,error:null}).then(r,j)}};return o}
const rpcs={
 submit_match(a){if(__oldServer&&('p_opp_rating' in a||'p_mate' in a))return{error:{code:'PGRST202',message:'Could not find the function'}};db.profiles.rating+=a.p_won?37:-18;db.profiles.matches++;return{data:{...db.profiles}}},
 team_create(a){if(db.profiles.team_id)return{error:{message:'sei già in un team'}};if(db.teams.some(t=>t.tag===a.p_tag))return{error:{code:'23505',message:'dup'}};const t={id:20,name:a.p_name,tag:a.p_tag,crest:a.p_crest,rating:1000,wins:0,matches:0,members:1,pos:3,owner:'u1'};db.teams.push(t);db.profiles.team_id=20;return{data:t}},
 team_join(a){const t=db.teams.find(x=>x.id===a.p_team);if(t.members>=10)return{error:{message:'team pieno'}};t.members++;db.profiles.team_id=t.id;return{data:t}},
 team_leave(){const t=db.teams.find(x=>x.id===db.profiles.team_id);if(t){t.members--;if(!t.members)db.teams=db.teams.filter(x=>x!==t)}db.profiles.team_id=null;return{data:null}},
 team_crest(a){const t=db.teams.find(x=>x.id===db.profiles.team_id);t.crest=a.p_crest;return{data:t}}};
window.supabase={createClient(){return{auth:{getSession:async()=>({data:{session:null}}),signInAnonymously:async()=>{__calls.push(['anon']);return{data:{session:{user:{id:'u1',is_anonymous:true}}},error:null}},updateUser:async()=>({error:null})},
 from:q,channel(){const c={on(){return c},subscribe(f){if(typeof f==='function')setTimeout(()=>f('SUBSCRIBED'),10);return c},send(){},track(){},presenceState(){return{}},untrack(){}};return c},removeChannel(){},
 rpc:async(n,a)=>{__calls.push(['rpc',n,a&&a.p_mode,a&&a.p_won,a&&('p_opp_rating' in a)]);const f=rpcs[n];const r=f?f(a||{}):{data:null};return{data:r.data===undefined?null:r.data,error:r.error||null}}}}};
"""
fails = []
def check(c, m):
    print(('  OK   ' if c else '  FAIL ') + m)
    if not c: fails.append(m)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(locale='it-IT', viewport={'width': 844, 'height': 390}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/supabase-js@*/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=FAKE))
        await pg.goto(URL + '#autoplay'); await pg.wait_for_timeout(1200)
        st = await pg.evaluate("()=>[__smash.on().state,__smash.S().coins,__smash.S().gems]")
        check(st[0] == 'on', f'collegato come ospite (stato {st[0]})')
        check(st[1] == 9999 and st[2] == 42, f'salvataggio cloud più recente caricato (monete {st[1]})')
        await pg.evaluate("()=>{const s=__smash,g=s.gm;g.paused=true;let n=0;while(!g.over&&n<150000){s.step(1);n++}s.step(200)}"); await pg.wait_for_timeout(2500)
        c = await pg.evaluate("()=>__calls.filter(c=>c[0]==='rpc'||(c[0]==='saves'&&c[1]==='update')).map(c=>c.join(':'))")
        check(any(x.startswith('rpc:submit_match:open2') for x in c), f'partita inviata al server {c[:1]}')
        check(any(x == 'saves:update' for x in c), 'salvataggio inviato al cloud')
        await pg.evaluate("()=>{document.querySelector('#endOv').classList.remove('on');document.querySelector('[data-go=profile]').click()}"); await pg.wait_for_timeout(300)
        t = await pg.inner_text('#pOnline'); check('online' in t.lower() and 'player1' in t.lower(), f'profilo mostra lo stato online: {t[:40]!r}')
        await pg.fill('#onNick', 'preso'); await pg.click('#onNickB', force=True); await pg.wait_for_timeout(300)
        check('preso' in (await pg.inner_text('#toast')), 'nome già usato: messaggio chiaro')
        await pg.click('#onBoard', force=True); await pg.wait_for_timeout(400)
        h = await pg.inner_html('#boardBody'); check('&lt;b&gt;x' in h and 'brow' in h and '[LOME]' in h, 'classifica giocatori con sigla del team, nomi altrui come testo (no HTML)')
        await pg.click('#boardTabs [data-t=team]', force=True); await pg.wait_for_timeout(300)
        h = await pg.inner_html('#boardBody'); check('Lomé Beach' in h and 'class="crest"' in h, 'classifica team con stemmi')
        await pg.screenshot(path=f'{SHOTS}/board_team.png')

        print('[team]')
        await pg.evaluate("()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));document.querySelector('#menu').classList.add('on');document.querySelector('[data-go=team]').click()}"); await pg.wait_for_timeout(500)
        h = await pg.inner_html('#teamBody'); check('Crea il tuo team' in h and 'Lomé Beach' in h, 'senza team: crea o scegli dalla lista')
        check('disabled' in h, 'il team pieno (10/10) non si può scegliere')
        await pg.screenshot(path=f'{SHOTS}/team_create.png')
        await pg.click('[data-pk=s][data-pv="3"]', force=True); await pg.click('[data-pk=c1][data-pc="4"]', force=True); await pg.click('[data-pk=i][data-pv="4"]', force=True)
        await pg.fill('#tName', 'Certaldo Smash'); await pg.fill('#tTag', 'crt'); await pg.click('#tCreate', force=True); await pg.wait_for_timeout(500)
        a = await pg.evaluate("()=>{const c=__calls.find(c=>c[1]==='team_create');return c?1:0}")
        cr = await pg.evaluate("()=>{const t=__smash.ev('TEAM').mine;return t&&t.crest&&t.crest.v===2&&JSON.stringify(t.crest).length<600}")
        check(cr, 'v2.4: stemma salvato nel formato nuovo (pixel 24x24, meno di 600 byte)')
        h = await pg.inner_html('#teamBody')
        check(a and 'Certaldo Smash' in h and '[CRT]' in h and 'Capitano' in h, 'team creato: sei il capitano, sigla in maiuscolo')
        await pg.screenshot(path=f'{SHOTS}/team_mine.png')
        await pg.click('#tEdit', force=True); await pg.wait_for_timeout(200); await pg.click('[data-pk=p][data-pv="3"]', force=True); await pg.click('#tSaveCr', force=True); await pg.wait_for_timeout(400)
        check(await pg.evaluate("()=>__smash.S&&document.querySelector('#teamBody').innerHTML.includes('Modifica stemma')"), 'stemma modificato dal capitano')
        await pg.click('#tLeave', force=True); await pg.click('#tLeave', force=True); await pg.wait_for_timeout(600)
        h = await pg.inner_html('#teamBody'); check('Crea il tuo team' in h, 'uscito dal team (sciolto perché eri da solo)')
        await pg.click('[data-join="7"]', force=True); await pg.wait_for_timeout(600)
        h = await pg.inner_html('#teamBody'); check('Lomé Beach' in h and 'Kossi_T' in h and '4/10' in h, 'entrato in un team esistente: vedi i compagni')

        print('[server non aggiornato]')
        r = await pg.evaluate("""async()=>{window.__oldServer=true;__calls.length=0;const S=__smash.S();await __smash.submit({win:true,online:true,duo:true,ranked:true,n:2,me:9,oppPts:7,aces:0,spk:0,sup:0,seed:1,oppR:1100,mate:'u9'});return __calls.filter(c=>c[1]==='submit_match').map(c=>c.join(':'))}""")
        check(len(r) == 2 and r[1].startswith('rpc:submit_match:online2'), f'se il server è vecchio rimanda la partita nel formato vecchio {r}')
        check(not errs, f'nessun errore {errs[:2]}')
        await b.close()
    print('RISULTATO:', 'TUTTO OK' if not fails else f'{len(fails)} problemi'); sys.exit(1 if fails else 0)
asyncio.run(main())
