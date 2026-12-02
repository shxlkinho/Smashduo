/* ============ DATI ============ */
/* super di ogni classe: cosa fa (how) e come si para (para). Tutte si possono parare, nessuna è facile */
const CLS={
 forza:{n:'Forza',k:'FOR',c:'#ff5a4e',sp:'Meteora',sd:'schiacciata pesante a velocità folle',
  how:'Una schiacciata velocissima e pesante: chi la prende male viene travolto e finisce KO.',
  para:'Prima del colpo sul campo compare un mirino rosso: la palla cade lì. Mettiti sul mirino e fai un bagher buono o perfetto. Anche un muro perfetto può fermarla.'},
 abilita:{n:'Abilità',k:'ABI',c:'#b25cff',sp:'Fantasma',sd:'curva e diventa invisibile',
  how:'Il tiro curva di lato e a metà volo la palla diventa invisibile.',
  para:"L'ombra sulla sabbia resta sempre visibile, con un alone viola: seguila e fai un bagher buono o perfetto quando la palla ricompare."},
 velocita:{n:'Velocità',k:'VEL',c:'#19c3ff',sp:'Picchiata',sd:'vola dritta e poi cade a piombo',
  how:'La palla parte dritta e alta oltre la rete, poi cambia di colpo e scende a piombo.',
  para:"Al momento della picchiata senti un sibilo e compare il punto d'impatto azzurro: corri lì e fai un bagher buono, oppure tuffati con buon tempismo."},
 versatile:{n:'Versatile',k:'VER',c:'#ffd400',sp:'Arcobaleno',sd:'a metà volo può cambiare direzione',
  how:'A metà volo la palla può cambiare direzione all\'improvviso (non sempre!).',
  para:'Appena parte compaiono due cerchi arcobaleno: la palla cadrà su uno dei due. Mettiti in mezzo, guarda se curva e para con un bagher buono o perfetto.'},
 tattica:{n:'Tattica',k:'TAT',c:'#3ddc84',sp:'Gemelli',sd:'si sdoppia: solo una è vera',
  how:'A metà volo la palla si sdoppia: una è vera, l\'altra è un\'illusione che svanisce.',
  para:"Solo la palla vera ha l'ombra a terra: segui l'ombra e prendila con un bagher normale."}};
const sk=(id,n,shirt,shorts,trim,acc,accC,price,cur,r)=>({id,n,shirt,shorts,trim,acc,accC,price,cur,r});
const CH=[
 {id:'rocco',n:'Rocco Mazza',nick:'Il Martello',cls:'forza',ovr:84,st:{pot:5,vel:2,sal:3,tec:2},skin:'#e2a877',hair:'#2a1b12',hs:'buzz',beard:1,b:'big',h:1.95,
  bio:'Ex muratore livornese. Dice che il pallone non lo colpisce: lo demolisce.',
  skins:[sk('base','Classica','#e63b2e','#1b2440','#ffffff','band','#ffffff',0,'c','b'),sk('lava','Lava','#3a0f0a','#ff5a1f','#ffb21f','band','#ff8a1f',600,'c','s'),sk('gladio','Gladiatore','#d4a62a','#7a1010','#fff1b8','crown','#ffd54a',80,'g','g')]},
 {id:'ingrid',n:'Ingrid Holm',nick:'Valanga',cls:'forza',ovr:83,st:{pot:5,vel:2,sal:4,tec:1},skin:'#f6d2b8',hair:'#f2d873',hs:'braid',b:'normal',h:1.9,
  bio:'Arriva dai fiordi norvegesi: salta come una molla e cade come una valanga.',
  skins:[sk('base','Classica','#2a7bff','#ffffff','#ffd21f','band','#ffd21f',0,'c','b'),sk('aurora','Aurora','#13325e','#4ff2c8','#b56bff','shades','#151515',700,'c','s'),sk('vichinga','Vichinga','#8d8d99','#5a3a1f','#e8e0c8','horns','#efe6cf',80,'g','g')]},
 {id:'kenji',n:'Kenji Sato',nick:'Origami',cls:'abilita',ovr:85,st:{pot:2,vel:3,sal:2,tec:5},skin:'#f0c79c',hair:'#151515',hs:'spiky',b:'slim',h:1.78,
  bio:'Ogni tocco è piegato con precisione: la palla va esattamente dove dice lui.',
  skins:[sk('base','Classica','#ffffff','#d61f3a','#d61f3a','none','#000000',0,'c','b'),sk('inchiostro','Inchiostro','#141414','#141414','#ff3b5c','band','#ff3b5c',500,'c','s'),sk('sakura','Sakura','#ffb3cf','#ffffff','#ff5f9e','halo','#ffd54a',80,'g','g')]},
 {id:'lumi',n:'Lumi Vega',nick:'Bussola',cls:'abilita',ovr:84,st:{pot:3,vel:2,sal:2,tec:5},skin:'#c98d5e',hair:'#3b1f12',hs:'pony',b:'normal',h:1.8,
  bio:'Cresciuta a Cadice tra vento e sabbia: legge le traiettorie prima di tutti.',
  skins:[sk('base','Classica','#b25cff','#2b1446','#ffd21f','visor','#ffffff',0,'c','b'),sk('deserto','Deserto','#e8b36a','#6b4a2a','#fff2d4','cap','#6b4a2a',500,'c','s'),sk('astrale','Astrale','#101a4a','#101a4a','#9ad8ff','halo','#9ad8ff',80,'g','g')]},
 {id:'zuri',n:'Zuri Okafor',nick:'Scintilla',cls:'velocita',ovr:85,st:{pot:2,vel:5,sal:3,tec:2},skin:'#7a4a2a',hair:'#120a06',hs:'puffs',b:'slim',h:1.82,
  bio:'Ex velocista dei 100 metri: copre tutto il campo in due falcate.',
  skins:[sk('base','Classica','#19c3ff','#0b1f4d','#ffffff','band','#ffffff',0,'c','b'),sk('corallo','Corallo','#ff5a4e','#ffffff','#ffc21a','shades','#1b1b1b',600,'c','s'),sk('saetta','Saetta','#ffe14a','#141414','#19c3ff','visor','#141414',80,'g','g')]},
 {id:'dash',n:'Dash Moreno',nick:'Turbo',cls:'velocita',ovr:83,st:{pot:3,vel:5,sal:2,tec:2},skin:'#d9a06b',hair:'#1a0f0a',hs:'mohawk',b:'slim',h:1.76,
  bio:'Skater di Valencia, non sta fermo un secondo. Neanche durante il time-out.',
  skins:[sk('base','Classica','#00b3a1','#0b1f4d','#ff5a4e','cap','#ff5a4e',0,'c','b'),sk('street','Street','#2b2b2b','#7a7a7a','#ffc21a','cap','#ffc21a',500,'c','s'),sk('turbo','Turbo','#ff3b2e','#ffffff','#111111','shades','#111111',80,'g','g')]},
 {id:'kossi',n:'Kossi Mensah',nick:'Equilibrio',cls:'versatile',ovr:86,st:{pot:3,vel:3,sal:3,tec:3},skin:'#5e3a22',hair:'#0e0806',hs:'fade',b:'normal',h:1.88,
  bio:'Nato a Lomé, cresciuto sulla sabbia di Aného: fa tutto bene, sempre.',
  skins:[sk('base','Classica','#ffc21a','#0b6b3a','#e63b2e','band','#e63b2e',0,'c','b'),sk('notte','Notte','#111a3a','#111a3a','#ffc21a','shades','#111111',600,'c','s'),sk('leggenda','Leggenda','#ffffff','#ffc21a','#0b6b3a','crown','#ffd54a',80,'g','g')]},
 {id:'bea',n:'Bea Ferri',nick:'Jolly',cls:'versatile',ovr:84,st:{pot:2,vel:3,sal:4,tec:3},skin:'#f1c6a0',hair:'#7a3b1c',hs:'bob',b:'normal',h:1.8,
  bio:'Certaldese doc: gioca col sorriso e trova sempre la soluzione giusta.',
  skins:[sk('base','Classica','#ff7a1a','#ffffff','#0b1f4d','visor','#0b1f4d',0,'c','b'),sk('vigna','Vigna','#7a1a3a','#e8d8b0','#c9a227','cap','#7a1a3a',500,'c','s'),sk('iride','Iride','#ffffff','#2b2b6b','#ff5a4e','halo','#ff9ad5',80,'g','g')]},
 {id:'dario',n:'Dario Conti',nick:'Lo Stratega',cls:'tattica',ovr:84,st:{pot:2,vel:3,sal:3,tec:4},skin:'#e2a877',hair:'#3b1f12',hs:'spiky',beard:1,b:'normal',h:1.84,
  bio:'Senese, ex campione di scacchi della sua contrada: prevede ogni mossa con tre tocchi d\'anticipo.',
  skins:[sk('base','Classica','#0b6b3a','#ffffff','#3ddc84','visor','#3ddc84',0,'c','b'),sk('palio','Palio','#ffffff','#141414','#e63b2e','band','#e63b2e',600,'c','s'),sk('scacco','Scacco Matto','#141414','#ffffff','#ffd400','crown','#ffd54a',80,'g','g')]},
 {id:'ama',n:'Ama Lawson',nick:'Specchio',cls:'tattica',ovr:85,st:{pot:3,vel:3,sal:2,tec:4},skin:'#8a5a36',hair:'#120a06',hs:'braid',b:'slim',h:1.79,
  bio:'Campionessa di dama a Lomé: ti fa vedere due palloni e tu scegli sempre quello sbagliato.',
  skins:[sk('base','Classica','#3ddc84','#0b2a1f','#ffffff','band','#ffffff',0,'c','b'),sk('kente','Kente','#ffc21a','#0b6b3a','#e63b2e','band','#e63b2e',600,'c','s'),sk('riflesso','Riflesso','#d8e2f0','#5b6b86','#3ddc84','visor','#3ddc84',80,'g','g')]}];
const CHM={};CH.forEach(c=>CHM[c.id]=c);
const COURTS=[
 {id:'lido',n:'Lido Tirreno',sub:'Sabbia, mare e ombrelloni',price:0,seed:3,sand:1,g1:'#d9b878',g2:'#d2b070',c1:'#f0d59a',c2:'#e9cd90',line:'#ffffff'},
 {id:'piazza',n:'Piazza delle Torri',sub:'Terra rossa tra le torri',price:0,seed:9,sand:1,g1:'#b5ab9a',g2:'#aba190',c1:'#d8875a',c2:'#cd7d51',line:'#ffffff'},
 {id:'palazzetto',n:'Palazzetto',sub:'Parquet e spalti pieni',price:0,seed:5,sand:0,g1:'#2557ad',g2:'#2251a3',c1:'#e8893a',c2:'#df8235',line:'#ffffff'},
 {id:'neon',n:'Tetto Neon',sub:'Notte sopra la città',price:300,seed:12,sand:0,g1:'#191335',g2:'#1e173f',c1:'#2f2563',c2:'#2a215a',line:'#3cf2ff'},
 {id:'laguna',n:'Laguna Tropicale',sub:'Campo in mezzo all\'acqua',price:600,seed:21,sand:1,g1:'#3fcac6',g2:'#38c0bc',c1:'#fff3d6',c2:'#f7eacb',line:'#ff5a4e'},
 {id:'sakura',n:'Giardino Sakura',sub:'Ciliegi in fiore e monte innevato',price:400,seed:31,sand:1,g1:'#8fbf73',g2:'#86b66b',c1:'#f6e3c6',c2:'#efdabb',line:'#ff5f9e'},
 {id:'oasi',n:'Oasi del Deserto',sub:'Dune, piramidi e una pozza d\'acqua',price:400,seed:37,sand:1,g1:'#e2b86a',g2:'#d9ae60',c1:'#f3d896',c2:'#ecd08c',line:'#ffffff'},
 {id:'giungla',n:'Cascata nella Giungla',sub:'Liane, foglie e acqua che scroscia',price:500,seed:41,sand:1,g1:'#3f8a3a',g2:'#3a8135',c1:'#e8d096',c2:'#e0c88c',line:'#ffffff'},
 {id:'ghiaccio',n:'Ghiacciaio Polare',sub:'Aurora boreale sul ghiaccio',price:500,seed:43,sand:0,g1:'#dce9f5',g2:'#d2e2f1',c1:'#bfe3f5',c2:'#b4dcf0',line:'#2a5bff'},
 {id:'lome',n:'Spiaggia di Lomé',sub:'Piroghe colorate e palme in Togo',price:600,seed:47,sand:1,g1:'#e6c98a',g2:'#dec182',c1:'#f6dfa8',c2:'#efd79e',line:'#ffffff'},
 {id:'vulcano',n:'Vulcano',sub:'Sabbia nera e lava che brilla',price:700,seed:53,sand:1,g1:'#2e2222',g2:'#291e1e',c1:'#4c3c38',c2:'#453632',line:'#ffb21f'},
 {id:'pirati',n:'Isola dei Pirati',sub:'Galeone al tramonto e tesoro',price:700,seed:59,sand:1,g1:'#d9b878',g2:'#d0ae6e',c1:'#f2d79c',c2:'#ead092',line:'#ffffff'},
 {id:'retro',n:'Game Boy',sub:'Quattro verdi e tanta nostalgia',price:800,seed:61,sand:0,g1:'#8bac0f',g2:'#84a40e',c1:'#9bbc0f',c2:'#92b20e',line:'#0f380f'},
 {id:'stadio',n:'Arena Notturna',sub:'Riflettori e stadio pieno',price:1000,seed:67,sand:0,g1:'#1e5f3a',g2:'#1b5835',c1:'#2a5bff',c2:'#2653ef',line:'#ffffff'},
 {id:'luna',n:'Base Lunare',sub:'Con la Terra all\'orizzonte',price:1200,seed:71,sand:0,g1:'#7d808a',g2:'#767983',c1:'#565b6b',c2:'#505565',line:'#7fe7ff'}];
const CTM={};COURTS.forEach(c=>CTM[c.id]=c);
const DIFF=[{n:'Facile',react:.42,spd:.8,err:1.1,pow:.8,serveErr:.12},{n:'Normale',react:.26,spd:.93,err:.6,pow:.92,serveErr:.06},{n:'Difficile',react:.14,spd:1.03,err:.3,pow:1,serveErr:.03}];
const TEAMC=['#2f7bff','#ff3d5a'];
const SIG={rocco:['flex',0],ingrid:['spike',0],kenji:['set',0],lumi:['point',0],zuri:['run',0],dash:['jump',0],kossi:['cheer',0],bea:['bump',0],ama:['point',0],dario:['set',0]};
const BASEST={forza:{pot:5,vel:2,sal:3,tec:2},abilita:{pot:2,vel:3,sal:2,tec:5},velocita:{pot:2,vel:5,sal:3,tec:2},versatile:{pot:3,vel:3,sal:3,tec:3},tattica:{pot:3,vel:3,sal:2,tec:4}};
const SP={};Object.keys(CLS).forEach(k=>SP[k]=CLS[k].sp+': '+CLS[k].sd);
const col=v=>({v});
const CUST={
 cls:{lab:'Classe',opts:Object.keys(CLS).map(k=>({v:k,n:CLS[k].n}))},
 b:{lab:'Fisico',opts:[{v:'normal',n:'Normale'},{v:'slim',n:'Snello'},{v:'big',n:'Robusto'}]},
 skin:{lab:'Pelle',opts:['#f6d2b8','#f1c6a0','#e2a877','#c98d5e','#7a4a2a','#5e3a22'].map(col)},
 beard:{lab:'Barba',opts:[{v:0,n:'No'},{v:1,n:'Sì'}]},
 hs:{lab:'Taglio',opts:[{v:'buzz',n:'Rasati'},{v:'fade',n:'Sfumati'},{v:'bob',n:'Caschetto'},{v:'pony',n:'Coda'},{v:'braid',n:'Treccia'},{v:'spiky',n:'Punte',p:200},{v:'puffs',n:'Puffs',p:200},{v:'mohawk',n:'Cresta',p:300}]},
 hair:{lab:'Colore',opts:[...['#151515','#3b1f12','#7a3b1c','#f2d873','#8d8d99'].map(col),{v:'#ff3fa4',p:150},{v:'#2ff3ff',p:150},{v:'#e8e8e8',p:150},{v:'#ff5a1f',g:40},{v:'#ffd400',pass:1}]},
 shirt:{lab:'Maglia',opts:[...['#e63b2e','#2a7bff','#ffc21a','#00b3a1','#ffffff','#141414','#b25cff','#ff7a1a'].map(col),{v:'#d4a62a',p:400},{v:'#39ff14',p:300},{v:'#ff9ad5',p:300},{v:'#ff2d55',pass:1}]},
 trim:{lab:'Dettagli',opts:['#ffffff','#141414','#ffd400','#e63b2e','#2a7bff'].map(col)},
 shorts:{lab:'Pantaloncini',opts:[...['#1b2440','#ffffff','#141414','#0b6b3a','#d61f3a'].map(col),{v:'#d4a62a',p:200}]},
 acc:{lab:'Accessorio',opts:[{v:'none',n:'Nessuno'},{v:'band',n:'Fascia'},{v:'cap',n:'Cappello'},{v:'visor',n:'Visiera'},{v:'shades',n:'Occhiali',p:300},{v:'halo',n:'Aureola',g:50},{v:'horns',n:'Corna',g:50},{v:'crown',n:'Corona S1',pass:1}]},
 chest:{lab:'Petto',opts:[{v:'none',n:'Nessuno'},{v:'star',n:'Developer Gift',gift:1}]},
 accC:{lab:'Colore accessorio',opts:['#ffffff','#141414','#e63b2e','#2a7bff','#ffd400'].map(col)},
 pose:{lab:'Posa',opts:[{v:'cheer',n:'Esulta'},{v:'point',n:'Indica'},{v:'bump',n:'Bagher'},{v:'set',n:'Alzata'},{v:'flex',n:'Muscoli',p:250},{v:'spike',n:'Schiaccia',p:250},{v:'jump',n:'Salto',p:250},{v:'run',n:'Scatto',p:250}]}};
const CTABS=[['Classe',['cls','b']],['Aspetto',['skin','beard']],['Capelli',['hs','hair']],['Divisa',['shirt','trim','shorts']],['Extra',['acc','accC','chest']],['Posa',['pose']]];
const DEFME={name:'',cls:'versatile',b:'normal',skin:'#c98d5e',beard:0,hs:'fade',hair:'#151515',shirt:'#2a7bff',trim:'#ffffff',shorts:'#1b2440',acc:'band',accC:'#ffffff',chest:'none',pose:'cheer'};
const PASS=[[{c:100},{g:20}],[{c:100},{own:'shirt:#ff2d55',n:'Maglia Rosso S1'}],[{c:150},{c:300}],[{own:'hs:spiky',n:'Capelli a punte'},{g:30}],[{c:150},{own:'hair:#ffd400',n:'Capelli Oro S1'}],[{c:200},{c:400}],[{own:'pose:flex',n:'Posa Muscoli'},{g:40}],[{c:200},{own:'shirt:#d4a62a',n:'Maglia Oro'}],[{c:250},{g:50}],[{g:20},{own:'acc:crown',n:'Corona S1'}],[{c:300},{c:600}],[{own:'acc:shades',n:'Occhiali'},{own:'acc:halo',n:'Aureola'}]];
const PASSXP=400,PASSPRICE=600;
const LEAGUES=[[0,'Sabbia','#c9a46a'],[1100,'Bronzo','#cd7f32'],[1250,'Argento','#c0c8d4'],[1400,'Oro','#ffd400'],[1600,'Diamante','#4fd8ff'],[1800,'Leggenda','#ff3d5a']];
const league=r=>{let l=LEAGUES[0];for(const x of LEAGUES)if(r>=x[0])l=x;return l};
const hashS=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)};
function buildMe(m){return{id:'me'+hashS(JSON.stringify(m)),n:m.name||'Tu',nick:'Il tuo giocatore',cls:m.cls,st:BASEST[m.cls],skin:m.skin,hair:m.hair,hs:m.hs,b:m.b,h:1.85,beard:m.beard,bio:'Il giocatore che hai creato tu: valido in Open Match e Ranked.',pose:m.pose,me:1,skins:[{id:'me',n:'Mia',shirt:m.shirt,shorts:m.shorts,trim:m.trim,acc:m.acc,accC:m.accC,chest:m.chest||'none',price:0,cur:'c',r:'g'}]}}
function myChar(){if(!S.me)return null;const k=JSON.stringify(S.me);if(myChar.k!==k){myChar.k=k;myChar.c=buildMe(S.me)}return myChar.c}
const charOf=id=>id==='me'?myChar():CHM[id];
const sigOf=ch=>ch.me?[ch.pose,0]:SIG[ch.id]||['cheer',0];
/* scheda della super: nome, cosa fa, come si para (usata in Squadra, creatore e lobby) */
function superHTML(cls){const c=CLS[cls];return`<span class="supT" style="--sc:${c.c}">Super · ${c.sp}</span><span class="supD">${c.how}</span><span class="supP"><b>Come pararla:</b> ${c.para}</span>`}
