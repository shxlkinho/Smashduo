/* ============ v2.6 DISEGNI DEL MENU MODALITÀ ============
   Scene in pixel art più ricche per le card "Scegli come giocare":
   - online:  spiaggia di giorno con palme, mare, rete e una schiacciata
   - play:    la stessa spiaggia al tramonto (Free Match offline contro i bot)
   - ranked:  coppa d'oro con targhetta S2, coriandoli e raggi su fondo viola
   - cup:     torneo al tramonto: coppa sul podio, tifosi e bandiere
   - train:   campo d'allenamento di notte con fari, coni e ostacolo
   Tutto è disegnato in un buffer basso (96 px di altezza) e ingrandito "a pixel" dal CSS. */
(function(){
const MA_H=96;
const chOf=(id,i)=>CHM[id]||CH[i%CH.length];
function px(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function spr(c,id,i,pose,f,flip,x,y){const ch=chOf(id,i);if(!ch)return;try{c.drawImage(sprite(ch,ch.skins[0],pose,f,flip),Math.round(x),Math.round(y))}catch(e){}}
function ball(c,x,y){px(c,x-2,y-3,5,7,'#14141c');px(c,x-3,y-2,7,5,'#14141c');px(c,x-2,y-2,5,5,'#fff');px(c,x-1,y-2,1,5,'#ffd23a');px(c,x+1,y-1,1,3,'#3a8de0')}
function palm(c,x,base,hgt,flip){const d=flip?-1:1;for(let i=0;i<hgt;i++){const xx=x+Math.round(Math.sin(i/hgt*1.6)*5)*d;px(c,xx-1,base-i,4,1,i%3?'#8a5a2b':'#6e4520');px(c,xx-1,base-i,1,1,'#4a2e14')}
 const tx=x+Math.round(Math.sin(1.6)*5)*d,ty=base-hgt;const leaf=(dx,dy,len,droop)=>{for(let k=0;k<len;k++){const lx=tx+dx*k,ly=ty+dy*k+Math.round(k*k*droop);px(c,lx,ly,2,2,k%2?'#2f9e44':'#3fc35a');px(c,lx,ly+2,2,1,'#1e6e2e')}};
 leaf(1,-.2,11,.06);leaf(-1,-.2,11,.06);leaf(1,.3,8,.08);leaf(-1,.3,8,.08);leaf(.4,-.9,6,.15);leaf(-.4,-.9,6,.15);px(c,tx-1,ty,4,3,'#6e4520')}
function cloud(c,x,y,s){px(c,x,y+2,14*s,3,'#fff');px(c,x+3*s,y,7*s,3,'#fff');px(c,x+1,y+5,14*s-2,1,'#d6eefb')}
function net(c,cx,top,bot){px(c,cx-1,top-2,3,bot-top+2,'#20232e');for(let y=top+3;y<top+16;y+=3)for(let x=-10;x<=10;x+=3)px(c,cx+x,y,1,1,'rgba(255,255,255,.75)');px(c,cx-11,top,23,2,'#fff');px(c,cx-11,top+16,23,1,'rgba(255,255,255,.6)');px(c,cx-12,top-2,2,bot-top+2,'#20232e');px(c,cx+11,top-2,2,bot-top+2,'#20232e')}
function beach(c,w,h,sunset){const R=mulberry(11);
 const g=c.createLinearGradient(0,0,0,h*.5);if(sunset){g.addColorStop(0,'#3b1e6e');g.addColorStop(.55,'#d8476e');g.addColorStop(1,'#ffb35c')}else{g.addColorStop(0,'#59b8f5');g.addColorStop(1,'#bfe9ff')}c.fillStyle=g;c.fillRect(0,0,w,Math.round(h*.5));
 if(sunset){px(c,w*.72-9,h*.5-9,18,9,'#ffe08a');px(c,w*.72-7,h*.5-11,14,2,'#ffe08a');for(let i=0;i<10;i++)px(c,R()*w,R()*h*.25,1,1,'rgba(255,240,210,.8)')}
 else{cloud(c,w*.12,8,1);cloud(c,w*.62,4,1);cloud(c,w*.86,14,.7)}
 const sy=Math.round(h*.5);px(c,0,sy,w,9,sunset?'#7a4fa8':'#2e9ad6');for(let i=0;i<w/6;i++)px(c,R()*w,sy+1+R()*7,3,1,sunset?'rgba(255,190,140,.6)':'rgba(255,255,255,.55)');px(c,0,sy+9,w,2,'#f4f1e6');
 c.fillStyle=sunset?'#e2b277':'#f2d391';c.fillRect(0,sy+11,w,h-sy-11);for(let i=0;i<w*.6;i++)px(c,R()*w,sy+12+R()*(h-sy-12),1,1,sunset?'#c99a62':'#dcbb76');
 px(c,w*.08,h-14,w*.84,1,'rgba(255,255,255,.7)')}
function trophy(c,x,y,s,plate){const P=(a,b,ww,hh,col)=>px(c,x+a*s,y+b*s,ww*s,hh*s,col);
 P(-1,-1,22,2,'#14141c');P(-4,1,4,8,'#14141c');P(20,1,4,8,'#14141c');P(-3,2,3,5,'#e0a800');P(20,2,3,5,'#e0a800');P(-2,3,2,3,'#14141c');P(21,3,1,3,'#14141c');
 P(0,0,20,1,'#fff3a0');P(0,1,20,10,'#ffcf3a');P(1,11,18,2,'#f5b51e');P(3,13,14,2,'#e0a800');P(7,15,6,4,'#c98a00');P(4,19,12,2,'#ffcf3a');P(2,21,16,6,'#6b3d14');P(3,22,14,4,'#8a5222');
 P(2,1,3,8,'#fff6c4');P(6,2,1,6,'#ffe27a');P(16,1,2,10,'#e0a800');if(plate){P(6,22,8,4,'#ffd400');pixText(c,plate,Math.round(x+7.2*s),Math.round(y+22.6*s),'#5a3a00')}}
function confetti(c,w,h,n,seed){const R=mulberry(seed),cols=['#ffd400','#ff4fa0','#4fd8ff','#3ddc84','#ff8a1f','#fff'];for(let i=0;i<n;i++)px(c,R()*w,R()*h,1+Math.round(R()),1+Math.round(R()*2),cols[i%cols.length])}
function rays(c,cx,cy,r,n,col){c.save();c.fillStyle=col;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a-.08)*r,cy+Math.sin(a-.08)*r);c.lineTo(cx+Math.cos(a+.08)*r,cy+Math.sin(a+.08)*r);c.fill()}c.restore()}
function crowd(c,w,y,seed,dark){const R=mulberry(seed),skins=['#6b3f22','#8d5a34','#c58b5a','#3e2414'],shirts=['#e63b2e','#2f7de1','#ffd400','#3ddc84','#c27bff','#ff8a1f'];
 for(let row=0;row<2;row++)for(let x=-2+row*3;x<w;x+=6){const yy=y+row*7+Math.round(R()*2);px(c,x,yy+5,6,10,dark?'#2a1630':shirts[Math.floor(R()*shirts.length)]);px(c,x+1,yy,4,5,skins[Math.floor(R()*skins.length)]);if(R()<.3)px(c,x+(R()<.5?-1:5),yy-3,1,6,skins[0])}}
function flag(c,x,y,col,flip){px(c,x,y,1,24,'#d8d8d8');const d=flip?-1:1;for(let i=0;i<10;i++)px(c,flip?x-i-1:x+1+i,y+1+Math.round(Math.sin(i*.7)*1.2),1,7,i%4<2?col:shade(col))}
function shade(col){return col==='#2f7de1'?'#1f5cb0':col==='#ff8a1f'?'#d66a0a':'#a11'}
function draw(cvs){const kind=cvs.dataset.art,W=cvs.offsetWidth,Hh=cvs.offsetHeight;const h=MA_H,w=Math.max(80,Math.round(h*(W/Math.max(1,Hh))));cvs.width=w;cvs.height=h;const c=cvs.getContext('2d');c.imageSmoothingEnabled=false;const cx=Math.round(w/2);
 if(kind==='online'||kind==='play'){const ss=kind==='play';beach(c,w,h,ss);palm(c,Math.round(w*.07),h-8,38,false);palm(c,Math.round(w*.93),h-6,34,true);
  net(c,cx,h-46,h-12);
  spr(c,'zuri',1,'run',0,false,cx-62,h-SH-10);spr(c,'kossi',0,'spike',1,false,cx-32,h-SH-26);spr(c,'rocco',2,'jump',0,true,cx+14,h-SH-22);spr(c,'ama',3,'idle',0,true,cx+42,h-SH-9);
  ball(c,cx-14,h-SH-30);if(ss){pixText(c,'BOT',cx+16,h-SH-30,'#ff8a1f');pixText(c,'BOT',cx+44,h-SH-17,'#ff8a1f')}}
 else if(kind==='ranked'){const g=c.createRadialGradient(cx,h*.45,4,cx,h*.45,w*.7);g.addColorStop(0,'#6a3cc8');g.addColorStop(.5,'#3a1f7a');g.addColorStop(1,'#170c34');c.fillStyle=g;c.fillRect(0,0,w,h);
  rays(c,cx,h*.6,w,14,'rgba(255,220,120,.10)');confetti(c,w,h,70,5);const s=2;trophy(c,cx-10*s,h-27*s-8,s,'S2');
  for(let i=0;i<6;i++){const a=i*1.05;px(c,cx+Math.cos(a)*30-1,h*.6+Math.sin(a)*22,3,1,'#fff6b0');px(c,cx+Math.cos(a)*30,h*.6+Math.sin(a)*22-1,1,3,'#fff6b0')}}
 else if(kind==='cup'){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3a1e6e');g.addColorStop(.45,'#e04f6a');g.addColorStop(.7,'#ffae4a');g.addColorStop(1,'#ffcf6a');c.fillStyle=g;c.fillRect(0,0,w,h);
  px(c,cx-16,h*.62-12,32,12,'#ffe7a0');px(c,cx-12,h*.62-15,24,3,'#ffe7a0');rays(c,cx,h*.5,w,12,'rgba(255,240,190,.12)');
  crowd(c,w,h-30,9,false);flag(c,Math.round(w*.18),h-50,'#2f7de1',false);flag(c,Math.round(w*.82),h-50,'#ff8a1f',true);
  px(c,cx-17,h-14,34,14,'#4a2a12');px(c,cx-15,h-12,30,2,'#7a4a1a');const s=2;trophy(c,cx-10*s,h-14-27*s,s,'');
  spr(c,'kossi',0,'cheer',0,false,Math.round(w*.05),h-SH-2);spr(c,'zuri',1,'cheer',1,true,Math.round(w*.95)-SW,h-SH-2)}
 else if(kind==='train'){c.fillStyle='#0d1a2e';c.fillRect(0,0,w,h);px(c,0,22,w,8,'#18243c');for(let x=2;x<w;x+=5)px(c,x,24,3,4,'#24324f');
  for(const fx of [Math.round(w*.15),Math.round(w*.85)]){px(c,fx,4,2,22,'#5a6478');px(c,fx-6,2,14,6,'#2a3142');for(let i=0;i<3;i++)px(c,fx-5+i*4,3,3,4,'#fffbe0');c.fillStyle='rgba(255,250,220,.07)';c.beginPath();c.moveTo(fx-6,8);c.lineTo(fx+8,8);c.lineTo(fx+30*(fx<w/2?1:-1)+(fx<w/2?20:-20),h);c.lineTo(fx-(fx<w/2?10:-10),h);c.fill()}
  for(let y=30;y<h;y+=1){const band=Math.floor((y-30)/9)%2;px(c,0,y,w,1,band?'#2f8f3e':'#38a548')}
  px(c,0,h-14,w,1,'#e8ffe8');px(c,w*.1,34,1,h-48,'rgba(255,255,255,.7)');px(c,w*.9,34,1,h-48,'rgba(255,255,255,.7)');px(c,w*.1,34,w*.8,1,'rgba(255,255,255,.7)');
  for(let i=0;i<5;i++){const x=Math.round(w*.12+i*w*.18),y=h-16-(i%2)*14;px(c,x-3,y+5,7,2,'#b85a10');px(c,x-2,y,5,5,'#ff8a1f');px(c,x-1,y-2,3,2,'#ff8a1f');px(c,x-2,y+2,5,1,'#fff')}
  const hx=Math.round(w*.3);px(c,hx,h-38,2,16,'#e6e6e6');px(c,hx+16,h-38,2,16,'#e6e6e6');px(c,hx,h-40,18,3,'#ff4d4d');px(c,hx+5,h-40,4,3,'#fff');
  spr(c,'ama',3,'bump',0,false,cx+2,h-SH-16);ball(c,cx+12,h-SH-24)}
 else return false;return true}
const _prev=modeArt;
modeArt=function(cvs){try{if(draw(cvs))return}catch(e){console.warn('modeArt',e)}return _prev(cvs)};
/* la card Free Match mostra la spiaggia di giorno quando è Online e al tramonto quando è Offline */
const _mpRender=mpRender;
mpRender=function(){_mpRender.apply(this,arguments);const cv=$('#lSheet .mp-card.free canvas');if(cv){const k=MPNET==='on'?'online':'play';if(cv.dataset.art!==k){cv.dataset.art=k;if(LB.sheet)modeArt(cv)}}};
})();
