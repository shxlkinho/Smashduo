/* --- pausa / fine --- */
function togglePause(on){if(GM.mode==='play')cgGame(!on);GM.paused=on&&!GM.net;$('#restartBtn').hidden=!!GM.net||!!GM.train;$('#pauseOv').classList.toggle('on',on)}
$('#pauseBtn').onclick=()=>{SFX.click();togglePause(true)};$('#resumeBtn').onclick=()=>{SFX.click();togglePause(false)};$('#restartBtn').onclick=()=>{SFX.click();togglePause(false);if(lastStart)beginMatch(...lastStart)};
$('#quitBtn').onclick=()=>{SFX.click();togglePause(false);toMenu()};$('#howBtn2').onclick=()=>{$('#pauseOv').classList.remove('on');showTut(()=>$('#pauseOv').classList.add('on'))};
/* v2.6 FIX "menu che non risponde dopo la partita": il tocco su "Menu" fa comparire il menu sotto il dito e lo stesso tocco
   (il click che il telefono manda subito dopo) finiva sul menu: apriva il pannello modalità o lasciava a metà il trascinamento.
   Ora, per mezzo secondo dopo il ritorno al menu, i tocchi sul menu vengono ignorati; il pannello parte sempre chiuso,
   gli overlay della partita (pausa, fine) vengono chiusi e nessun timer della partita può riaprirli. */
let MENU_GUARD=0;function menuGuard(){return performance.now()<MENU_GUARD}
['click','pointerup','pointerdown','touchend'].forEach(ev=>document.addEventListener(ev,e=>{if(!menuGuard()||screen!=='menu')return;const t=e.target;if(t&&t.closest&&t.closest('#menu,#lSheet')){e.stopPropagation();if(ev==='click')e.preventDefault()}},{capture:true,passive:false}));
function toMenu(){clearTimeout(endMatch.h);try{netQuit()}catch(e){console.error(e)}try{hideVS()}catch(e){}$('#trBar').hidden=true;GM.paused=false;cgGame(false);
 $('#endOv').classList.remove('on');$('#pauseOv').classList.remove('on');showPop(null);
 MENU_GUARD=performance.now()+500;if(LB.touchReset)LB.touchReset();try{startDemo()}catch(e){console.error(e)}show('menu');lobbySheet(false);playMusic('menu')}
function passLv(){return Math.min(PASS.length,1+Math.floor(S.pass.xp/PASSXP))}
function endMatch(){if(GM.net&&GM.net.spec){const [A,B]=GM.teams;toast('Finita '+A.score+' - '+B.score);setTimeout(()=>specEnd('Partita finita: '+A.score+' - '+B.score),2500);return}GM.lastRec=GM.rec;const A=GM.teams[GM.meT||0],B=GM.teams[1-(GM.meT||0)],win=A.score>B.score;cgGame(false);if(win)cgHappy();const _w=win,ms=GM.ms;const mult=[.8,1,1.4][GM.diff];const coins=Math.round(((win?100:30)+A.score*5)*mult);S.coins+=coins;win?S.st.w++:S.st.l++;
 const P=S.prof;P.m++;if(win)P.w++;P.pts+=ms.pts;P.aces+=ms.aces;P.spk+=ms.spk;P.sup+=ms.sup;const lvBefore=passLv();const xp=(win?150:70)+ms.pts*5;S.pass.xp+=xp;
 let rk='',rkHTML='';const oppR=GM.net&&GM.net.oppR,mate=GM.net&&GM.net.mate;if(GM.ranked){const d=oppR?eloDelta(P.rating,oppR,win,A.score-B.score):win?25+Math.max(0,A.score-B.score-2)*2:-18;const k0=rankKey(P.rating),r0=rankInfo(P.rating);P.rating=Math.max(0,P.rating+d);const k1=rankKey(P.rating),r1=rankInfo(P.rating);
  /* v2.4: scheda del rank con l'ELO guadagnato o perso, e promozione/retrocessione */
  const ch=k1>k0?`<div class="rkchg up">${r1.i>r0.i?'NUOVO RANK':'PROMOSSO'}: ${r1.label}</div>`:k1<k0?`<div class="rkchg dn">Retrocesso: ${r1.label}</div>`:'';rkHTML=ch+rankCard(P.rating,{size:48,delta:d,title:'Ranked',cls:'end'+(k1>k0?' promo':'')});if(k1>k0)setTimeout(()=>SFX.coin(),700)}
 const ev={win,online:!!GM.net,duo:!!(GM.net&&GM.net.human&&GM.net.human.filter(Boolean).length>2),oppR,mate,ranked:GM.ranked,n:GM.n,cls:GM.ctrl.ch.cls,me:A.score,oppPts:B.score,pts:ms.pts,aces:ms.aces,spk:ms.spk,sup:ms.sup,perf:ms.perf,blk:ms.blk,dive:ms.dive,seed:GM.seed};const chestTxt=typeof chestAfterMatch==='function'?chestAfterMatch(win,!!GM.net||GM.ranked):'';const mdone=misProgress(ev);save();submitMatch(ev);
 renderEndStage();$('#endTitle').textContent=win?'Vittoria':'Sconfitta';$('#endTitle').style.color=win?'#ffd400':'#ff3d5a';$('#endScore').textContent=A.score+' - '+B.score;
 $('#endReward').innerHTML=`${rkHTML}<span class="rwdl">${COIN}+${coins} · +${xp} XP pass${rk}${chestTxt}${passLv()>lvBefore?' · Pass livello '+passLv()+'!':''}${mdone.length?'<br>Missione completata: '+mdone.join(', '):''}</span>`;$('#againBtn').textContent=GM.net?'Altra online':GM.ranked?'Altra Ranked':'Rivincita';$('#teamBtn').hidden=true;GM.endNet=!!GM.net;clearTimeout(endMatch.h);endMatch.h=setTimeout(()=>{if(screen!=='game')return;$('#endOv').classList.add('on');SFX.coin()},300)}
const endAgain=()=>{cgMidgame(()=>{SFX.click();if(GM.endNet){GM.endNet=false;$('#endOv').classList.remove('on');openOnline();return}if(lastStart&&lastStart[5])startRanked();else if(lastStart)beginMatch(...lastStart)})};const endMenu=()=>{cgMidgame(()=>{SFX.click();toMenu()})};
/* tocco affidabile: parte al rilascio del dito anche se il telefono non manda il click (bordo basso iPhone), mai due volte */
function tapBtn(el,fn){const go=()=>{const n=performance.now();if(n-(el._tt||0)<700)return;el._tt=n;try{fn()}catch(e){console.error(e);el._tt=0}};
 el.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')return;const r=el.getBoundingClientRect();if(e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4)go()});el.onclick=go}
tapBtn($('#againBtn'),()=>{if(!$('#endOv').classList.contains('on'))return;endAgain()});tapBtn($('#menuBtn'),()=>{if(!$('#endOv').classList.contains('on'))return;endMenu()});
$('#teamBtn').onclick=()=>{cgMidgame(()=>{SFX.click();$('#endOv').classList.remove('on');startDemo();openChars('select')})};
