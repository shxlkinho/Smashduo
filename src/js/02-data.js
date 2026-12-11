/* ============ DATI ============ */
/* super di ogni classe: cosa fa (how) e come si para (para). Tutte si possono parare, nessuna è facile */
const CLS={
 forza:{n:'Forza',k:'FOR',c:'#ff5a4e',sp:'Cannonata',sd:'dritta e velocissima addosso a un avversario',
  how:'Una schiacciata dritta come un fuso, alla velocità della schiacciata più forte, avvolta dal fuoco e addosso a un difensore.',
  para:'Il riquadro rosso mostra il quarto di campo dove arriva. Bagher perfetto = parata; bagher buono = la palla schizza in alto e un compagno può salvarla; tardi o niente = KO.'},
 abilita:{n:'Abilità',k:'ABI',c:'#b25cff',sp:'Boomerang',sd:'esce dal campo e torna indietro sulla riga',
  how:'La palla esce davvero dal campo, larga oltre la riga laterale, poi torna indietro come un boomerang e cade sulla riga.',
  para:'Il riquadro rosso mostra il quarto di campo dove torna: non inseguire la palla fuori, aspettala nel riquadro e fai un bagher buono o perfetto (vale anche un tuffo puntuale).'},
 velocita:{n:'Velocità',k:'VEL',c:'#19c3ff',sp:'Zig-Zag',sd:'quattro scarti secchi a destra e sinistra',
  how:'Un tiro rapidissimo che in volo scarta quattro volte, a destra e a sinistra, con angoli netti prima di cadere.',
  para:'Il riquadro rosso mostra il quarto di campo dove cade: segui gli scarti, corri lì e fai un bagher buono, oppure tuffati con buon tempismo.'},
 versatile:{n:'Versatile',k:'VER',c:'#ffd400',sp:'Arcobaleno',sd:'a metà volo può cambiare direzione',
  how:'A metà volo la palla può cambiare direzione all\'improvviso (non sempre!).',
  para:'Appena parte compaiono uno o due riquadri rossi: la palla cadrà in uno dei due. Mettiti in mezzo, guarda se curva e para con un bagher buono o perfetto.'},
 tattica:{n:'Tattica',k:'TAT',c:'#3ddc84',sp:'Radici',sd:'blocca gli avversari sul posto',
  how:'Al momento del colpo spuntano radici sotto gli avversari: restano fermi mezzo secondo mentre una schiacciata potente va nel punto più scoperto.',
  para:'Le radici durano mezzo secondo: guarda il riquadro rosso, stai vicino al centro di quel quarto e appena sei libero tuffati verso la palla.'}};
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
 {id:'lido',n:'Spiaggia',sub:'Sole, mare e ombrelloni',price:0,seed:3,sand:1,g1:'#e2c287',g2:'#d9b97c',c1:'#f3d9a0',c2:'#ecd196',line:'#ffffff'},
 {id:'olimpia',n:'Olimpiadi',sub:'Stadio pieno e cori dagli spalti',price:0,seed:19,sand:1,g1:'#c4483a',g2:'#b94236',c1:'#f0d59a',c2:'#e8cc8e',line:'#ffffff'},
 {id:'giungla',n:'Giungla',sub:'Cascata, rovine e liane',price:300,seed:41,sand:1,g1:'#3f8a3a',g2:'#3a8135',c1:'#e8d096',c2:'#e0c88c',line:'#ffffff'},
 {id:'neon',n:'Neon',sub:'Città di notte e sole al tramonto',price:400,seed:12,sand:0,g1:'#170733',g2:'#1d0a3f',c1:'#2f1563',c2:'#29125a',line:'#3cf2ff'},
 {id:'luna',n:'Spazio',sub:'Stazione spaziale tra i pianeti',price:600,seed:71,sand:0,g1:'#4a5068',g2:'#454b62',c1:'#2a3050',c2:'#262c4a',line:'#7fe7ff'},
 {id:'cielo',n:'Paradiso',sub:'Nuvole, porte d\'oro e tifo angelico',price:800,seed:23,sand:0,g1:'#dfe6ff',g2:'#d4ddfb',c1:'#ffe7a6',c2:'#fbdd92',line:'#b98512'},
 {id:'neve',n:'Neve',sub:'Stadio innevato, nevicata e luci della sera',price:0,seed:88,sand:0,g1:'#eef4fb',g2:'#e5eef8',c1:'#dce9f6',c2:'#d3e3f3',line:'#d62a46'},
 {id:'inferno',n:'Inferno',sub:'Lava, fuoco e tifo demoniaco',price:800,seed:66,sand:0,g1:'#24090a',g2:'#2c0b0c',c1:'#3d1515',c2:'#361212',line:'#ff6a1a'},
 /* v2.5: stadi nuovi */
 {id:'dolci',n:'Dolci',sub:'Lecca-lecca, caramelle e arcobaleno',price:500,seed:31,sand:0,g1:'#f7c6d6',g2:'#f3bccd',c1:'#f6cfdc',c2:'#f2c7d5',line:'#ffffff'},
 {id:'aula',n:'Aula',sub:'Banchi, lavagna e parquet della scuola',price:300,seed:52,sand:0,g1:'#c98d52',g2:'#c2864c',c1:'#d39a5c',c2:'#cc9356',line:'#ffffff'},
 {id:'nave',n:'Nave pirata',sub:'Il ponte di un galeone, di notte',price:700,seed:77,sand:0,g1:'#d3ae7a',g2:'#cba571',c1:'#dfbd8a',c2:'#d9b682',line:'#4a2c16'},
 {id:'tetto',n:'Tetto',sub:'Campo sul tetto, grattacieli di notte',price:400,seed:94,sand:0,g1:'#7d8597',g2:'#77808f',c1:'#8a93a6',c2:'#858ea0',line:'#ffffff'}];
/* campi tolti in v1.7: chi li aveva comprati riceve indietro le monete */
const OLDCOURTS={laguna:600,sakura:400,oasi:400,ghiaccio:500,lome:600,vulcano:700,pirati:700,retro:800,stadio:1000,piazza:0,palazzetto:0};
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
 hs:{lab:'Taglio',opts:[{v:'buzz',n:'Rasati'},{v:'fade',n:'Sfumati'},{v:'bob',n:'Caschetto'},{v:'pony',n:'Coda'},{v:'braid',n:'Treccia'},{v:'spiky',n:'Punte',g:20},{v:'puffs',n:'Puffs',g:20},{v:'mohawk',n:'Cresta',g:30}]},
 hair:{lab:'Colore',opts:[...['#151515','#3b1f12','#7a3b1c','#f2d873','#8d8d99'].map(col),{v:'#ff3fa4',g:15},{v:'#2ff3ff',g:15},{v:'#e8e8e8',g:15},{v:'#ff5a1f',g:40},{v:'#ffd400',pass:1}]},
 shirt:{lab:'Maglia',opts:[...['#e63b2e','#2a7bff','#ffc21a','#00b3a1','#ffffff','#141414','#b25cff','#ff7a1a'].map(col),{v:'#d4a62a',g:40},{v:'#39ff14',g:30},{v:'#ff9ad5',g:30},{v:'#ff2d55',pass:1}]},
 trim:{lab:'Dettagli',opts:['#ffffff','#141414','#ffd400','#e63b2e','#2a7bff'].map(col)},
 shorts:{lab:'Pantaloncini',opts:[...['#1b2440','#ffffff','#141414','#0b6b3a','#d61f3a'].map(col),{v:'#d4a62a',g:20}]},
 acc:{lab:'Accessorio',opts:[{v:'none',n:'Nessuno'},{v:'band',n:'Fascia'},{v:'cap',n:'Cappello'},{v:'visor',n:'Visiera'},{v:'shades',n:'Occhiali',g:30},{v:'halo',n:'Aureola',g:50},{v:'horns',n:'Corna',g:50},{v:'crown',n:'Corona S1',pass:1},{v:'phones',n:'Cuffie',g:40},{v:'bandana',n:'Bandana',g:30},{v:'goggles',n:'Occhialini',g:40},{v:'wings',n:'Ali',g:200},{v:'tail',n:'Coda da diavolo',g:120}]},
 chest:{lab:'Petto',opts:[{v:'none',n:'Nessuno'},{v:'heart',n:'Cuore',g:30},{v:'bolt',n:'Fulmine',g:40},{v:'medal',n:'Medaglia',g:80},{v:'star',n:'Developer Gift',gift:1}]},
 fit:{lab:'Completo',opts:[{v:'none',n:'Nessuno'},{v:'hawaii',n:'Hawaiana',g:60},{v:'track',n:'Tuta',g:80},{v:'ninja',n:'Ninja',g:120},{v:'astro',n:'Astronauta',g:150},{v:'robe',n:'Tunica',g:150},{v:'devil',n:'Diavolo',g:150},{v:'tux',n:'Tux',gift:1}]},
 accC:{lab:'Colore accessorio',opts:['#ffffff','#141414','#e63b2e','#2a7bff','#ffd400'].map(col)},
 pose:{lab:'Posa',opts:[{v:'cheer',n:'Esulta'},{v:'point',n:'Indica'},{v:'bump',n:'Bagher'},{v:'set',n:'Alzata'},{v:'flex',n:'Muscoli',g:25},{v:'spike',n:'Schiaccia',g:25},{v:'jump',n:'Salto',g:25},{v:'run',n:'Scatto',g:25}]}};
const CTABS=[['Classe',['cls','b']],['Aspetto',['skin','beard']],['Capelli',['hs','hair']],['Divisa',['fit','shirt','trim','shorts']],['Extra',['acc','accC','chest']],['Posa',['pose']]];
const DEFME={name:'',cls:'versatile',b:'normal',skin:'#c98d5e',beard:0,hs:'fade',hair:'#151515',shirt:'#2a7bff',trim:'#ffffff',shorts:'#1b2440',acc:'band',accC:'#ffffff',chest:'none',fit:'none',pose:'cheer'};
const PASS=[[{c:100},{g:20}],[{c:100},{own:'shirt:#ff2d55',n:'Maglia Rosso S1'}],[{c:150},{c:300}],[{own:'hs:spiky',n:'Capelli a punte'},{g:30}],[{c:150},{own:'hair:#ffd400',n:'Capelli Oro S1'}],[{c:200},{c:400}],[{own:'pose:flex',n:'Posa Muscoli'},{g:40}],[{c:200},{own:'shirt:#d4a62a',n:'Maglia Oro'}],[{c:250},{g:50}],[{g:20},{own:'acc:crown',n:'Corona S1'}],[{c:300},{c:600}],[{own:'acc:shades',n:'Occhiali'},{own:'acc:halo',n:'Aureola'}]];
const PASSXP=400,PASSPRICE=600;
/* v2.4: 9 rank, dal Bronzo al Campione divisi in III, II, I (vedi 02d-ranks.js per stemmi e divisioni) */
const LEAGUES=[[0,'Sabbia','#d9b878'],[1000,'Bronzo','#cd7f32'],[1150,'Argento','#c9d2e0'],[1300,'Oro','#ffd400'],[1450,'Platino','#8fe6df'],[1600,'Smeraldo','#2fe08a'],[1750,'Diamante','#5ad8ff'],[1900,'Campione','#ff4d6a'],[2100,'Leggenda','#ffb21f']];
const league=r=>{let l=LEAGUES[0];for(const x of LEAGUES)if(r>=x[0])l=x;return l};
const hashS=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return(h>>>0).toString(36)};
function buildMe(m){return{id:'me'+hashS(JSON.stringify(m)),n:m.name||'Tu',nick:'Il tuo giocatore',cls:m.cls,st:BASEST[m.cls],skin:m.skin,hair:m.hair,hs:m.hs,b:m.b,h:1.85,beard:m.beard,bio:'Il giocatore che hai creato tu: valido in Open Match e Ranked.',pose:m.pose,me:1,skins:[{id:'me',n:'Mia',shirt:m.shirt,shorts:m.shorts,trim:m.trim,acc:m.acc,accC:m.accC,chest:m.chest||'none',fit:m.fit||'none',price:0,cur:'c',r:'g'}]}}
function myChar(){if(!S.me)return null;const k=JSON.stringify(S.me);if(myChar.k!==k){myChar.k=k;myChar.c=buildMe(S.me)}return myChar.c}
const charOf=id=>id==='me'?myChar():CHM[id];
const sigOf=ch=>ch.me?[ch.pose,0]:SIG[ch.id]||['cheer',0];
/* scheda della super: nome, cosa fa, come si para (usata in Squadra, creatore e lobby) */
function superHTML(cls){const c=CLS[cls];return`<span class="supT" style="--sc:${c.c}">Super · ${c.sp}</span><span class="supD">${c.how}</span><span class="supP"><b>Come pararla:</b> ${c.para}</span>`}
