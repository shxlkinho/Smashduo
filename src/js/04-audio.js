/* ============ AUDIO (effetti sintetizzati) ============ */
// Colonna sonora: inserisci qui i file quando pronti, es. {menu:'music/menu.mp3', match:'music/match.mp3'}
const MUSIC={menu:'',match:''};
/* v1.7: colonna sonora delle partite (stessa per tutti i campi). Suona con Web Audio: intro una volta, poi gira senza stacchi
   tra ls e le (secondi, punti trovati confrontando il suono). Per un campo diverso: COURT_OST.id={src,ls,le}. Senza file: musiche 8-bit */
const OST_DEF={src:'music/ost.mp3',ls:13.119,le:116.3596};
/* v1.8: Spiaggia e Neve hanno la loro musica, rifatta in 8-bit con le stesse note (melodia a onda quadra, accordi ad arpeggio, basso a triangolo, batteria a rumore).
   ls/le = parti che si ripetono nel brano; la fine del loop sfuma nell'inizio, così non ci sono stacchi. g = volume pareggiato in LUFS */
const COURT_OST={lido:{src:'music/beach.mp3',ls:94.2472,le:182.857,g:.78},neve:{src:'music/winter.mp3',ls:25.587,le:110.945,g:.78}};
const OST={cache:{},node:null,want:null,src:''};
function ostFor(){const id=typeof GM!=='undefined'&&GM.court&&GM.court.id;return COURT_OST[id]||OST_DEF}
function ostStop(){OST.want=null;if(OST.node){try{OST.node.stop()}catch(e){}OST.node=null;OST.src=''}}
function ostStart(o){if(!AC)return;if(OST.node&&OST.src===o.src)return;if(OST.node){try{OST.node.stop()}catch(e){}OST.node=null}
 const s=AC.createBufferSource();s.buffer=OST.cache[o.src];s.loop=true;s.loopStart=o.ls;s.loopEnd=Math.min(o.le,s.buffer.duration);const g=AC.createGain();g.gain.value=o.g||.6;s.connect(g);g.connect(AC.destination);s.start();OST.node=s;OST.src=o.src}
function ostPlay(){if(location.protocol==='file:')return false;const o=ostFor();OST.want=o;const c=OST.cache[o.src];if(c===false)return false;if(c){ostStart(o);return true}
 if(c===undefined){OST.cache[o.src]=null;fetch(o.src).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko))).then(b=>{OST.cache[o.src]=b;if(OST.want&&OST.want.src===o.src&&S.set.music)ostStart(o)}).catch(()=>{OST.cache[o.src]=false;if(OST.want&&S.set.music&&typeof chipPlay==='function')chipPlay(matchTrack())})}
 return true}
/* v1.8: online la musica del campo parte solo dopo la scelta del campo (così non lo svela prima): intanto si scarica */
function musicPause(){ostStop();if(musicEl){musicEl.pause();musicEl=null}if(typeof chipStop==='function')chipStop()}
function ostPreload(){if(!AC||location.protocol==='file:')return;const o=ostFor();if(OST.cache[o.src]!==undefined)return;OST.cache[o.src]=null;fetch(o.src).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,ko)=>AC.decodeAudioData(a,ok,ko))).then(b=>{OST.cache[o.src]=b;if(OST.want&&OST.want.src===o.src&&S.set.music)ostStart(o)}).catch(()=>{OST.cache[o.src]=false})}
let AC=null,MG=null,NB=null,musicEl=null;
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.6;MG.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,d,type='sine',v=.3,to=0,dl=0){if(!AC||!S.set.sfx)return;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(MG);o.start(t);o.stop(t+d+.03)}
function noise(d,v=.3,ft='lowpass',fq=1000,q=1,dl=0,att=.005){if(!AC||!S.set.sfx)return;const t=AC.currentTime+dl,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;f.type=ft;f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(MG);s.start(t,Math.random()*.4);s.stop(t+d+.05)}
const SFX={
 bump(){tone(190,.13,'sine',.55,80);noise(.06,.25,'highpass',1800)},
 set(){tone(420,.09,'triangle',.35,260);noise(.04,.15,'highpass',2500)},
 spike(){noise(.22,.75,'bandpass',1400,.7);tone(120,.22,'sine',.9,40);noise(.12,.3,'highpass',4000,.5,.0)},
 serve(){tone(240,.12,'sine',.5,90);noise(.08,.3,'bandpass',1800,1)},
 jump(){tone(260,.12,'sine',.15,520)},
 net(){noise(.35,.45,'lowpass',420,1);tone(90,.25,'triangle',.2,60)},
 land(){noise(.25,.5,'lowpass',260,1)},
 whistle(){if(!AC||!S.set.sfx)return;const t=AC.currentTime,o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain();o.type='triangle';o.frequency.value=2950;l.frequency.value=34;lg.gain.value=180;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+.02);g.gain.setValueAtTime(.22,t+.38);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(MG);o.start(t);l.start(t);o.stop(t+.55);l.stop(t+.55)},
 cheer(){noise(1.7,.22,'bandpass',900,.35,0,.25);noise(1.2,.12,'bandpass',2200,.5,.1,.2)},
 click(){tone(880,.05,'square',.12)},
 coin(){tone(988,.08,'square',.16);tone(1480,.16,'square',.16,0,.08)},
 super(){tone(180,.55,'sawtooth',.25,1400);noise(.5,.25,'highpass',3000,.5,.05,.2)},
 win(){[523,659,784,1046].forEach((f,i)=>tone(f,.25,'square',.14,0,i*.12))},
 lose(){[392,330,262].forEach((f,i)=>tone(f,.3,'triangle',.18,0,i*.16))},
 beep(hi){tone(hi?1320:660,hi?.38:.14,'square',.16)},
 dribble(){tone(140,.07,'sine',.35,70);noise(.05,.18,'lowpass',500)},
 split(){tone(700,.18,'square',.14,1400);tone(1050,.18,'square',.1,520,.04);noise(.2,.2,'highpass',3500)},
 tick(){tone(1800,.03,'square',.06)}};
function playMusic(k){try{if(k!=='match'||!S.set.music)ostStop();if(k==='match'&&S.set.music&&AC){if(musicEl){musicEl.pause();musicEl=null}if(typeof chipStop==='function')chipStop();if(ostPlay())return}const src=MUSIC[k];if(musicEl&&(!src||musicEl.dataset.k!==k)){musicEl.pause();musicEl=null}if(!S.set.music){if(typeof chipStop==='function')chipStop();return}
 if(src){if(typeof chipStop==='function')chipStop();if(musicEl)return;musicEl=new Audio(src);musicEl.dataset.k=k;musicEl.loop=true;musicEl.volume=.5;musicEl.play().catch(()=>{});return}
 if(k==='match')k=matchTrack();if(CHIP.k!==k)chipPlay(k)}catch(e){}}
function vib(ms){if(!S.set.vib)return;if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
