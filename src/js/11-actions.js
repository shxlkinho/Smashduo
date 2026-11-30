/* ---------- tocchi ---------- */
function registerTouch(p){const tm=GM.teams[p.t],b=GM.ball;if(b.lastTeam===p.t){tm.touches++;b.prevP=b.lastP}else{tm.touches=1;GM.teams[1-p.t].touches=0;b.prevP=null}b.lastTeam=p.t;b.lastP=p;b.serve=false;b.fx=null;b.az=0;b.ng=false;if(GM.mode==='play')p.meter=Math.min(100,p.meter+9);p.cool=.32;GM.stuck=0}
function setPose(p,pose,dur=.32){p.pose=pose;p.poseT=0;p.lock=dur}
function afterHit(p,kind,tg,to){const b=GM.ball;b.kind=kind;const my=GM.teams[p.t],op=GM.teams[1-p.t];const crossing=tg.x*my.side<0;
 if(!crossing&&kind==='pass'){my.des=to;my.plan='set';my.dp={x:tg.x,z:tg.z};to.react=.05}
 else if(!crossing&&kind==='set'){my.des=to;my.plan='attack';my.dp={x:tg.x,z:tg.z};to.react=.02}
 else if(!crossing){my.des=null;my.plan='defend'}
 else{my.des=null;my.plan='defend';const pr=simulate(b,1);op.plan='receive';op.dp={x:pr.x,z:pr.z};let best=op.p[0],bt=1e9;for(const q of op.p){if(q.knock>0)continue;const dd=Math.hypot(q.x-pr.x,q.z-pr.z)/q.spd;if(dd<bt){bt=dd;best=q}}op.des=best;best.react=dOf(best).react+(b.fx?.15:0)+(b.serve?.1:0);GM.predT=0}
 }
function puff(x,z,n,col,sp=2){for(let i=0;i<n;i++)GM.parts.push({x,y:.05,z,vx:rnd(-sp,sp),vy:rnd(1,3.5),vz:rnd(-sp,sp),life:rnd(.4,.8),t:0,col,r:rnd(.05,.12)})}
function doServe(aim,q=1){const srv=GM.server,T=GM.teams[srv.t],b=GM.ball,d=dOf(srv);b.held=false;GM.toss=null;b.x=srv.x-T.side*.3;b.y=Math.max(b.y,2.2);b.z=srv.z;setPose(srv,'serve',.35);
 let tg;if(aim)tg=aimTarget(srv,aim.ax,aim.ay);else{tg={x:-T.side*rr(2.6,6.9),z:rr(-3.2,3.2),y:0};if(!isHuman(srv)&&R()<d.serveErr){if(R()<.5)tg.x=-T.side*rr(8.6,9.6);else tg.z=sgn(rr(-1,1))*rr(4.4,5.2)}}
 if(q===0){tg.x+=rr(-1.2,1.2);tg.z+=rr(-1,1)}tg.y=0;let Tt=[1.8,1.45,1.15][q];Tt=clearNet(b,tg,Tt,.45);launch(b,tg,Tt);b.q=q;b.lastTeam=srv.t;b.lastP=srv;b.serve=true;T.touches=3;GM.teams[1-srv.t].touches=0;SFX.serve();qFb(srv,q);GM.state='rally';GM.stuck=0;afterHit(srv,'serve',tg)}
function doPass(p,q=1){const tm=GM.teams[p.t],b=GM.ball,d=dOf(p),spd=Math.hypot(b.vx,b.vy,b.vz),hot=b.fx&&b.lastTeam!==p.t;registerTouch(p);
 const others=tm.p.filter(q=>q!==p&&q.knock<=0);const setter=others.length?nearest(others,tm.side*1.5,0):p;
 let tg={x:tm.side*1.5,z:clamp(setter.z*.45,-2.2,2.2),y:2.2};let e=[1.5,.6,.15][q]+Math.max(0,spd-12)*.03;e*=(1.3-p.ch.st.tec*.09);tg.x+=rr(-e,e)*.7;tg.z+=rr(-e,e);tg.x=tm.side*clamp(Math.abs(tg.x),.5,8);
 if(hot&&R()<.35)tg={x:tm.side*rr(-3,11),z:rr(-6.5,6.5),y:0};
 let T=q?1.3:1.05;if(tg.x*tm.side<0)T=clearNet(b,tg,T,.2);launch(b,tg,T);b.q=q;if(p.pose!=='dive')setPose(p,'bump',.35);SFX.bump();qFb(p,q);afterHit(p,'pass',tg,setter)}
function doSet(p,q=1){const tm=GM.teams[p.t],b=GM.ball,d=dOf(p),passer=b.lastTeam===p.t?b.lastP:null;registerTouch(p);const cand=tm.p.filter(q=>q!==p&&q.knock<=0);const att=cand.length?(cand.filter(q=>q!==passer)[0]||cand[0]):p;const e=[1,.35,.08][q];const tg={x:tm.side*clamp(1.05+rr(-e,e),.4,8),z:clamp(att.z,-2.8,2.8)+rr(-e,e),y:2.95};launch(b,tg,1.05);b.q=q;setPose(p,'set',.35);SFX.set();qFb(p,q);afterHit(p,'set',tg,att)}
function doFree(p){const tm=GM.teams[p.t],b=GM.ball;registerTouch(p);const tg={x:-tm.side*rr(3.5,6.5),z:rr(-2.8,2.8),y:0};let T=clearNet(b,tg,1.45,.35);launch(b,tg,T);setPose(p,'set',.35);SFX.set();afterHit(p,'free',tg)}
function doShot(p,aim,q=1){const tm=GM.teams[p.t],b=GM.ball;registerTouch(p);const tg=aim?aimTarget(p,aim.ax,aim.ay):aiTarget(p);const dist=Math.hypot(tg.x-b.x,tg.y-b.y,tg.z-b.z);let T=clearNet(b,tg,dist/(7+q*3),.3);launch(b,tg,T);b.q=q;setPose(p,'spike',.3);SFX.serve();qFb(p,q);afterHit(p,'shot',tg)}
function doSpike(p,aim,q=1){const tm=GM.teams[p.t],b=GM.ball,d=dOf(p);const sup=GM.mode==='play'&&(GM.cineGo||wantSuper(p));if(sup&&!GM.cineGo){startCine(p,aim,q,d);return}registerTouch(p);
 let tg;if(aim)tg=aimTarget(p,aim.ax,aim.ay);else if(GM.cineTg)tg={...GM.cineTg};else{tg=aiTarget(p);const e=isHuman(p)?p.err*.5:d.err*(1+(6-p.ch.st.tec)*.12);tg.x+=rr(-e,e);tg.z+=rr(-e,e)}tg.y=0;
 let speed=p.pow*[.6,.9,1.25][q]*(isHuman(p)?1:d.pow),fx=null;if(q===0){tg.x+=rr(-1,1);tg.z+=rr(-1,1)}
 if(sup){p.meter=0;if(isHuman(p))GM.armed=false;const ty=p.ch.cls;fx={type:ty,t:0};if(p.t===0&&GM.ms)GM.ms.sup++;if(ty==='forza')speed*=1.35;if(ty==='versatile'){speed*=1.1;fx.sw=.42}GM.shake=.4;bigTxt(CLS[ty].sp.toUpperCase()+'!',CLS[ty].c)}
 const dist=Math.hypot(tg.x-b.x,tg.y-b.y,tg.z-b.z);let T=clearNet(b,tg,dist/speed,.32);launch(b,tg,T);b.fx=fx;b.q=q;qFb(p,q);
 if(fx){fx.T=T;if(fx.sw)fx.alt=clamp(-tg.z+sgn(-tg.z||1)*.6,-3.7,3.7);
  if(fx.type==='velocita'){const wp={x:lerp(b.x,tg.x,.62),z:lerp(b.z,tg.z,.62),y:Math.max(b.y,NET_H+.9)};const v1=speed*1.5,d1=Math.hypot(wp.x-b.x,wp.y-b.y,wp.z-b.z);b.vx=(wp.x-b.x)/d1*v1;b.vy=(wp.y-b.y)/d1*v1;b.vz=(wp.z-b.z)/d1*v1;b.ng=true;fx.t1=d1/v1;fx.tg=tg;fx.T=fx.t1+.35}}
 setPose(p,'spike',.3);SFX.spike();vib(25);GM.shake=Math.max(GM.shake,.14);afterHit(p,'spike',tg)}
/* la super è di ogni personaggio: si carica toccando la palla e facendo punti, e si usa solo se si vuole */
function wantSuper(p){if(p.meter<100)return false;if(isHuman(p))return GM.armed;const my=GM.teams[p.t],op=GM.teams[1-p.t];const late=Math.max(my.score,op.score)>=GM.ptsTo-2;return R()<(late?.8:.45)}
/* super: parte la scena (schermo scuro, primo piano, salto con aura) mentre gli altri si muovono */
function startCine(p,aim,q,d){const tm=GM.teams[p.t],op=GM.teams[1-p.t];let tg;
 if(aim)tg=aimTarget(p,aim.ax,aim.ay);else{tg=aiTarget(p);const e=isHuman(p)?p.err*.5:d.err*(1+(6-p.ch.st.tec)*.12);tg.x+=rr(-e,e);tg.z+=rr(-e,e)}tg.y=0;
 GM.cine={p,aim,q,t:0,dur:p.t===0?1.25:1.8,y1:Math.max(p.y,.9)+.85,tg};
 op.plan='receive';op.dp={x:tg.x,z:tg.z};let best=null,bt=1e9;for(const o of op.p){if(o.knock>0)continue;const dd=Math.hypot(o.x-tg.x,o.z-tg.z)/o.spd;if(dd<bt){bt=dd;best=o}}if(best){op.des=best;best.react=.18}
 for(const o of op.p)o.triedBlock=false;tm.des=p;tm.plan='attack';if(typeof showPop==='function')showPop(null);SFX.super();vib(60);GM.shake=.15}
function jumpP(p){if(p.jumping)return;p.jumping=true;p.vy=Math.sqrt(2*G*p.jump);SFX.jump();if(GM.court.sand)puff(p.x,p.z,5,'#fff1cc',1.2)}
function doDive(p,q,hit=true){const b=GM.ball,hd=Math.max(.1,Math.hypot(b.x-p.x,b.z-p.z));p.dive=.95;p.diveCD=2.4;p.vx=(b.x-p.x)/hd*6.5;p.vz=(b.z-p.z)/hd*6.5;setPose(p,'dive',1);if(GM.court.sand)puff(p.x,p.z,8,'#fff1cc',1.5);
 if(!hit){floatTxt('Mancato!',p,'#ff8a8a');SFX.jump();return}if(isHuman(p)&&GM.mode==='play'&&GM.ms)GM.ms.dive++;floatTxt('Tuffo!',p,'#fff');doPass(p,q)}
function blockHit(p,q){if(isHuman(p)&&GM.mode==='play'&&GM.ms)GM.ms.blk++;const b=GM.ball,tm=GM.teams[p.t],s=tm.side;p.block=false;registerTouch(p);b.prevP=null;
 if(q===2){b.x=-s*.45;b.vx=-s*rr(2.2,7.5);b.vy=rr(-4,1.8);b.vz=rr(-4.2,4.2);b.kind='block';b.q=2;floatTxt('MURO!',p,'#ff3d3d');SFX.spike();GM.shake=.25;afterHit(p,'block',{x:-s*3,z:b.z,y:0})}
 else if(R()<.16){b.x=s*.45;b.vx=s*rr(1,3);b.vy=rr(3.5,5.5);b.vz=sgn(rr(-1,1))*rr(5.5,8);b.q=0;b.lastTeam=p.t;tm.touches=3;floatTxt('Mani fuori!',p,'#ff8a1f');SFX.set();tm.plan='defend';tm.des=null}
 else{b.x=s*.45;b.vx=s*rr(.8,4.4);b.vy=rr(2.6,6);b.vz=rr(-3.2,3.2);b.q=q;tm.touches=0;b.lastTeam=-1;floatTxt('Toccata!',p,'#4a9bff');SFX.set();const pr=simulate(b,1);tm.plan='receive';tm.dp={x:pr.x,z:pr.z};const oth=tm.p.filter(x=>x!==p);tm.des=oth.length?nearest(oth,pr.x,pr.z):p;tm.des.react=.1}}
function knockBack(p){const b=GM.ball,tm=GM.teams[p.t];p.knock=.9;p.vx=sgn(b.vx||tm.side)*7;p.vz=clamp(b.vz*.3,-3,3);setPose(p,'knock',.9);tm.des=null;floatTxt('KO!',p,'#ff3d5a');SFX.net();GM.shake=.3;vib(40)}
function reachOK(p,b,h0,h1,m=1){return Math.hypot(b.x-p.x,b.z-p.z)<p.reach*m&&b.y>=h0+p.y&&b.y<=h1+p.y}
function spikeOK(p,b,m=1){return p.jumping&&Math.hypot(b.x-p.x,b.z-p.z)<p.reach*1.15*m&&b.y>=p.y+1.6&&b.y<=p.y+3.1}
function onMySide(p){return GM.ball.x*GM.teams[p.t].side>-.15}
const forzaIn=(p)=>{const b=GM.ball;return b.fx&&b.fx.type==='forza'&&b.lastTeam!==p.t};
