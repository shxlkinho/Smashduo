/* ---------- giocatore umano ---------- */
function humanThink(p,dt){const tm=GM.teams[0],b=GM.ball;const jx=GM.cin.jx,jy=GM.cin.jy,mv=Math.hypot(jx,jy)>.12;const press=GM.pressEdge,rel=GM.relEdge;GM.pressEdge=GM.relEdge=false;
 if(GM.state==='serve'&&p===GM.server){steer(p,0,mv?jy*p.spd*.6:0,dt);p.x=tm.side*8.9;
  if(!GM.toss&&press){GM.toss={t:GM.t};setPose(p,'toss',3)}
  if(GM.toss){const tt=GM.t-GM.toss.t;if(rel||tt>1.3){const q=Math.abs(tt-.64)<.09?2:Math.abs(tt-.64)<.22?1:0;const a=GM.pending&&GM.pending.type==='aim'?GM.pending:null;GM.pending=null;doServe(a,tt>1.3?0:q)}}
  else if(GM.timer>10){GM.toss={t:GM.t-.64};doServe(null,0)}return}
 if(p.dive>0)return;
 if(mv)steer(p,jx*p.spd,jy*p.spd*.9,dt);
 else if(S.set.assist>=1&&tm.des===p&&GM.state==='rally'&&(p.react-=dt)<=0)moveTo(p,tm.dp.x+tm.side*(tm.plan==='attack'?.3:.22),tm.dp.z,dt,.95);
 else steer(p,0,0,dt);
 if(GM.state!=='rally')return;
 if(press)GM.pbuf={t:GM.t};if(GM.pbuf&&GM.t-GM.pbuf.t>.5)GM.pbuf=null;
 if(p.cool>0||b.dead||b.held||p.knock>0)return;
 const hd=Math.hypot(b.x-p.x,b.z-p.z);const aim=GM.hold&&GM.hold.L>.2?GM.hold:(GM.lastAim||null);
 // muro
 if(GM.pbuf&&!p.jumping&&Math.abs(p.x)<1.8&&(b.x>0||b.lastTeam===1)&&b.lastTeam!==0){GM.pbuf=null;p.block=true;jumpP(p);setPose(p,'block',.6);return}
 if(!onMySide(p)||(b.lastTeam===0&&tm.touches>=3))return;
 const ttype=b.lastTeam!==0?'receive':tm.touches===1?'set':'attack';
 if(ttype==='attack'){if(GM.pbuf&&!p.jumping){GM.pbuf=null;p.spk=true;jumpP(p)}
  if(p.jumping&&p.spk&&spikeOK(p,b,1.5)){const q=Math.abs(p.vy)<1.8?2:Math.abs(p.vy)<3.8?1:0;p.spk=false;tm.des=p;doSpike(p,aim,q)}
  return}
 if(!GM.pbuf&&!(forzaIn(p)&&GM.t-GM.pressT<.8))return;
 if(!GM.pbuf)GM.pbuf={t:GM.pressT};
 const ideal=ttype==='receive'?.95:2.1,top=ttype==='receive'?2.3:3.2;
 if(b.vy<0&&reachOK(p,b,.05,top,1.6)){if(b.y>ideal+.15)return;const late=ideal-b.y,early=GM.t-GM.pbuf.t;let q=late>.5?0:late>.25?1:early<.2?2:early<.38?1:0;if(hd>p.reach*1.15)q=Math.max(0,q-1);GM.pbuf=null;tm.des=p;
  if(ttype==='receive'&&forzaIn(p)){if(GM.t-GM.pressT<.8){doPass(p,0);floatTxt('PRESA!',p,'#3ddc84')}else knockBack(p);return}
  ttype==='receive'?doPass(p,q):doSet(p,q)}
 else if(ttype==='receive'&&b.vy<0&&b.y<1.1&&hd>p.reach*1.3&&hd<p.reach*2.2&&!(p.diveCD>0)){const early=GM.t-GM.pbuf.t;GM.pbuf=null;tm.des=p;doDive(p,hd>p.reach*1.8?0:1,early<.32)}}
