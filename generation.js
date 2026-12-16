function reset(){gs=(Math.random()*4294967296)>>>0;newGems(gs);sp={x:720,y:-620,met:false};ti=-1;ch=false;ani=null;cl=0;mons=[];shots=[];bl=[];dg=null;mspawn=0;$('dlg').hidden=true;p={x:W/2,y:W/2,r:13,hp:100,fd:100,vp:100,a:0,cd:0,sw:0,pc:0,form:0,has:{},arm:{},chg:-1};inv=Array(8).fill(null);bag=Array(16).fill(null);sel=0;realm='void';worlds={void:[],isle:[],forest:[]};made={};objs=worlds.void;regrow=[];trail=[];fx=[];t=0;$('panel').hidden=true;
grow();island();
port={x:1450,y:950,fixed:false};runes=[{k:'dash',n:'Rune of the Dash',x:2050,y:350,realm:'void'},{k:'blast',n:'Rune of the Blast',x:-1750,y:1750,realm:'forest'}];
hot();say('Break void twig trees with your fists. Six pieces of wood make a workbench.')}
function grow(){const S=600,a=Math.floor(p.x/S),b=Math.floor(p.y/S),f=realm=='forest',L=worlds[realm],z=f?EX:{x:1450,y:950};for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){const key=realm+i+','+j;if(made[key])continue;made[key]=1;
for(const[k,n]of f?[['tree',32],['iron',3],['copper',3],['coal',3],['berry',3]]:[['wood',5],['metal',3],['ghost',2]])for(let q=Math.floor(R()*n*2);q>0;q--){const o=obj(k,(i+R())*S,(j+R())*S);if(D(o,p)>90&&D(o,z)>(f?150:90)&&!(f&&(D(o,sp)<100||D(o,runes[1])<90))&&!L.some(q=>OCC.includes(q.k)&&D(q,o)<50))L.push(o)}
if(f&&R()<.13){const o=obj('dng',(i+R())*S,(j+R())*S);{const q=R();o.t=q<.15?'r':q<.45?'u':'c'}if(D(o,EX)>400&&D(o,p)>200)L.push(o)}}}
const coast=a=>1000+waves.reduce((s,[k,m,h])=>s+Math.sin(a*k+h)*m,0),edge=a=>coast(a)-300+Math.sin(a*13)*22;
function island(){waves=[[2,110],[3,80],[5,55],[9,28],[17,14]].map(([k,m])=>[k,m,R()*7]);HOME.y=edge(Math.PI/2)+140;GATE.y=-(edge(-Math.PI/2)-150);
const put=(k,a,r)=>{const o=obj(k,Math.cos(a)*r,Math.sin(a)*r);if(D(o,HOME)>130&&D(o,{x:0,y:GATE.y-150})>170)worlds.isle.push(o)};
for(let i=0;i<22;i++){const a=i/22*6.283+R()*.2,r=edge(a)+40+R()*60;for(let j=Math.floor(R()*3);j>=0;j--)put('palm',a+j*.055,r+R()*40);if(i%3<2)put('coco',a-.045,r+50)}
for(let i=0;i<24;i++){const a=R()*6.283;put('rock',a,coast(a)-50-R()*50)}}
function walls(){const a=Math.atan2(p.y,p.x),d=Math.hypot(p.x,p.y),max=coast(a)-6;let min=edge(a)+12;if(p.y<0&&Math.abs(p.x)<70&&d<min){p.x=Math.max(-36,Math.min(36,p.x));min=edge(-Math.PI/2)-170}const r=Math.hypot(p.x,p.y),n=Math.max(min,Math.min(max,r));if(n!=r){p.x*=n/r;p.y*=n/r}}
function beach(w,h){const seen=(X,Y)=>Math.abs(X-p.x)<w/2+60&&Math.abs(Y-p.y)<h/2+60;x.fillStyle='#1b6590';x.fillRect(p.x-w/2,p.y-h/2,w,h);
const ring=(f,off,col,wob=0)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<360;i++){const a=i*Math.PI/180,r=f(a)+off+wob*(Math.sin(a*60+t*2)+Math.sin(t*1.5));x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()};
ring(coast,110,'#2581a8');ring(coast,55,'#45aebc');ring(coast,14,'#eafaf6',4);ring(coast,0,'#c4a56c');ring(coast,-38,'#efdca6');
for(let i=0;i<700;i++){const a=i*2.4,r=edge(a)+10+i*97%270,X=Math.cos(a)*r,Y=Math.sin(a)*r;if(seen(X,Y))circ(X,Y,i%17?1.5:4,i%17?'#cfb477':'#fff3e0')}
ring(edge,0,'#3c7a3f');ring(edge,-55,'#1d4a2a');
const top=edge(-Math.PI/2);x.strokeStyle='#b9955f';x.lineWidth=72;x.lineCap='round';x.beginPath();x.moveTo(0,-top-10);x.lineTo(0,-top+180);x.stroke();
for(let i=0;i<200;i++){const a=i/200*6.283,r=edge(a)-20-i%3*34,X=Math.cos(a)*r,Y=Math.sin(a)*r;if((Y<0&&Math.abs(X)<75)||!seen(X,Y))continue;circ(X,Y,30+i%4*4,['#2f6b3a','#3f8a47','#27592f'][i%3]);circ(X-8,Y-8,10,'#57a356')}
x.fillStyle='#6e4526';for(const s of[-48,38])x.fillRect(s,-top-22,10,42);x.fillStyle='#fff';x.font='13px serif';x.textAlign='center';x.fillText('Forest',0,GATE.y-8);
circ(HOME.x,HOME.y,38,'#6b607f');circ(HOME.x,HOME.y,28,'#7ef0e0')}
function travel(){realm=realm=='void'?'isle':'void';objs=worlds[realm];fx=[];trail=[];mons=[];shots=[];p.dt=0;$('panel').hidden=true;
if(realm=='isle'){p.x=HOME.x;p.y=HOME.y-70;say('The human realm. A warm island.')}else{p.x=port.x;p.y=port.y+100;say('Back in the Voidlands.')}join()}

const pw=k=>{const g=GEM[p&&p.gem];return g&&g.ps==k?g.pv:0};
function genGems(seed){let a=seed|0;const r=()=>{a=a+0x6D2B79F5|0;let z=Math.imul(a^a>>>15,1|a);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296},sh=L=>{L=L.slice();for(let i=L.length;i>1;){const j=Math.floor(r()*i--);[L[i],L[j]]=[L[j],L[i]]}return L};
const pk=Object.keys(PASS),pl=sh(pk).concat(sh(pk)).slice(0,26),tiers=Array(14).fill(1).concat(Array(8).fill(2),Array(4).fill(3)),used={},out={};
for(let i=0;i<26;i++){const T=tiers[i],m=[0,1,1.7,2.6][T],ps=pl[i],g={tier:T,ps,pv:PASS[ps].v(m),sh:Math.floor(r()*3)};
for(const b of sh(Object.keys(BUFF)).slice(0,T+1))g[b]=BUFF[b](m,r);
let st,nm,tr=0;do{st=T==3?RARE[Math.floor(r()*RARE.length)]:STONES[Math.floor(r()*STONES.length)];nm=PASS[ps].pre[Math.floor(r()*2)]+' '+st[0]}while(used[nm]&&++tr<30);used[nm]=1;
const h=st[1]+Math.round((r()-.5)*10),sa=st[2]||68,li=st[3]||48;g.c1='hsl('+h+','+sa+'%,'+li+'%)';g.c2='hsl('+h+','+Math.min(95,sa+15)+'%,'+Math.min(88,li+28)+'%)';g.nm=nm;out['g'+i]=g}return out}
function newGems(seed){GEM=genGems(seed);GEMS=Object.keys(GEM);for(const id of GEMS){NAME[id]=GEM[id].nm;gemIcon(id)}}
function gemIcon(id){const G0=GEM[id],k=document.createElement('canvas');k.width=k.height=40;const g=k.getContext('2d'),poly=(q,f,st)=>{g.beginPath();q.forEach(([X,Y],i)=>i?g.lineTo(X,Y):g.moveTo(X,Y));g.closePath();if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=2;g.stroke()}};
if(G0.sh==0){poly([[20,4],[34,14],[28,35],[12,35],[6,14]],G0.c1,'rgba(0,0,0,.45)');poly([[20,4],[34,14],[20,17],[6,14]],G0.c2);poly([[20,17],[28,35],[12,35]],'rgba(0,0,0,.18)')}
else if(G0.sh==1){g.beginPath();g.arc(20,21,13,0,7);g.fillStyle=G0.c1;g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=2;g.stroke();g.beginPath();g.arc(15,16,5,0,7);g.fillStyle=G0.c2;g.fill()}
else{poly([[20,5],[33,12],[33,28],[20,35],[7,28],[7,12]],G0.c1,'rgba(0,0,0,.45)');poly([[20,5],[33,12],[20,19],[7,12]],G0.c2);poly([[20,19],[33,12],[33,28],[20,35]],'rgba(0,0,0,.18)')}
if(G0.tier>1){g.strokeStyle=G0.tier==3?'#ffd36b':'#cfd6e0';g.lineWidth=2;g.beginPath();g.arc(20,20,18,0,7);g.stroke()}ICON[id]=k.toDataURL()}
function gdesc(id){const g=GEM[id];if(!g)return'';const b=[];for(const k in BT)if(g[k]!=null)b.push(BT[k](g[k]));return NAME[id]+' ('+['','common','uncommon','rare'][g.tier]+'): '+b.join(', ')+'. Always-on power: '+PASS[g.ps].n+', '+PASS[g.ps].d(g.pv)+'.'}
const OLDG={ruby:1,sapphire:1,topaz:1,emerald:1,onyx:1,sun:3,relic:1};
function fixG(id){if(GEM[id]||!OLDG[id])return id;const L=GEMS.filter(i=>GEM[i].tier==OLDG[id]);return L[Math.floor(R()*L.length)]}
function gemPool(d){const a=[];for(const i of GEMS){const T=GEM[i].tier;if(T==3&&d<2)continue;const w=T==1?[3,2,1][d]:T==2?[1,3,4][d]:1;for(let j=0;j<w;j++)a.push([i,1])}return a}

const LOOT=[[['iron',4],['copper',4],['timber',6],['berry',4],['meat',2],['coal',5]],[['ipick',1],['iaxe',1],['iblade',1],['chelm',1],['cchest',1],['clegs',1],['cboots',1],['iron',10],['copper',10]],GEMS.map(g=>[g,1])];
function roll(d){const r=R(),th=[[.65,.9],[.35,.8],[.2,.6]][d],q=r<th[0]?0:r<th[1]?1:2,L=q==2?gemPool(d):LOOT[q],[id,n]=L[Math.floor(R()*L.length)],n2=q<2&&n>1?Math.ceil(n*(1+d*.75)):n;add(id,n2);return[q,id,n2]}
function dive(o){save();dg={t:o.t,lv:1,n:o.t=='r'?12:o.t=='u'?10:5+Math.floor(R()*6),ret:{x:o.x,y:o.y+70},o,done:0};realm='dng';$('panel').hidden=true;level()}
function level(){const u=DT[dg.t]||0,lv=dg.lv,last=lv==dg.n;objs=worlds.dng=[];mons=[];shots=[];bl=[];fx=[];trail=[];p.dt=0;p.x=0;p.y=280;dg.st=dg.chest=dg.pc=null;dg.done=0;if(dg.t=='r'&&dg.lv==6&&R()<.1){const cs=[[-410,-290],[410,-290],[-410,-60],[410,-60]],c1=cs[Math.floor(R()*4)];dg.pc={x:c1[0],y:c1[1],open:0}}
const wl=(i,j)=>{const o=obj('wall',i*40,j*40);o.ind=1;objs.push(o)};for(let i=-12;i<=12;i++){wl(i,-9);wl(i,9)}for(let j=-8;j<=8;j++){wl(-12,j);wl(12,j)}
for(let q=4+Math.floor(R()*6);q>0;q--){const i=Math.floor(R()*17)-8,j=Math.floor(R()*11)-6;if(!(j>=4&&Math.abs(i)<=2)&&!(j<=-1&&Math.abs(i)<=2))wl(i,j)}
for(let q=last?0:2+lv+u*2;q>0;q--){const X=(R()-.5)*680,Y=-300+R()*360,k=R()<.15+lv*.04?'m':lv>=3&&R()<.25?'b':lv>=2&&R()<.2?'w':'n';mk(k,X,Y,1+lv*.1+u*.3)}
if(last){mk('B',0,-200);const bm=mons[mons.length-1];bm.hp=bm.max=[2000,5000,9000][u];bm.sc=[1,1.3,1.6][u]};say('Dungeon level '+lv+' of '+dg.n);join()}
function dungeon(){const c=(v,a,b)=>Math.max(a,Math.min(b,v));p.x=c(p.x,-450,450);p.y=c(p.y,-325,325);
if(!dg.done&&!mons.length){dg.done=1;dg.chest={x:0,y:-120,open:0};dg.st={x:0,y:-280};for(let k=objs.length;k--;){const o=objs[k];if(o.k=='wall'&&Math.abs(o.x)<50&&(Math.abs(o.y+120)<50||Math.abs(o.y+280)<50))objs.splice(k,1)}say(dg.lv==dg.n?'The boss falls. Claim your reward.'+(dg.bd||''):'Level cleared. Open the chest, then take the stairs.')}
const ch=dg.chest;if(ch&&!ch.open&&D(p,ch)<32){ch.open=1;snd(600,.3,'triangle',.06,500);const u=DT[dg.t]||0,got=[];for(let i=(dg.lv==dg.n?3:1)+u;i>0;i--){const[q,id,k]=roll(u);got.push(['','Rare ','Epic '][q]+NAME[id]+(k>1?' x'+k:''))}say('Chest: '+got.join(', '))}
const pcx=dg.pc;if(pcx&&!pcx.open&&D(p,pcx)<32){if(inv.concat(bag).includes(null)){pcx.open=1;add('mhammer');snd(700,.4,'triangle',.07,600);say('A secret purple chest! You found the Magic Hammer!')}else say('Make room in your inventory first.')}if(dg.st&&D(p,dg.st)<28){if(dg.lv>=dg.n)leave(1);else{dg.lv++;level()}}}
function leave(w){realm='forest';objs=worlds.forest;mons=[];shots=[];bl=[];fx=[];p.x=dg.ret.x;p.y=dg.ret.y;if(w){const i=objs.indexOf(dg.o);if(i>=0)objs.splice(i,1);say('You emerge from the dungeon.')}dg=null;join()}
const SK='voidborn1',SLOTS=3,SLOT_PREFIX=SK+'_slot_',LEGACY_KEY=SK;
let activeSlot=1;
function slotKey(n){return SLOT_PREFIX+n}
function readSlot(n){try{return localStorage.getItem(slotKey(n))}catch(e){return null}}
function hasSave(){for(let n=1;n<=SLOTS;n++)if(readSlot(n))return true;return false}
function migrateOldSave(){try{if(!localStorage.getItem(slotKey(1))&&localStorage.getItem(LEGACY_KEY)){localStorage.setItem(slotKey(1),localStorage.getItem(LEGACY_KEY));localStorage.removeItem(LEGACY_KEY)}}catch(e){}}
function save(){if(!run||realm=='dng'||ani||ti>=0)return;try{const w={...worlds};delete w.dng;localStorage.setItem(slotKey(activeSlot),JSON.stringify({p,inv,bag,w,made,rg:regrow.map(r=>({o:r.o,k:Object.keys(worlds).find(k=>worlds[k]==r.list),at:r.at})),port,sp,cl,t,realm,waves,HOME,GATE,gs}));svt=2}catch(e){}}
function load(n=activeSlot){try{const raw=readSlot(n);if(!raw)return false;const s=JSON.parse(raw);activeSlot=n;reset();Object.assign(p,s.p);p.chg=-1;p.dt=0;inv=s.inv;bag=s.bag;gs=s.gs||gs;newGems(gs);[inv,bag].forEach(L=>L.forEach(i=>{if(i)i.id=fixG(i.id)}));if(p.gem)p.gem=fixG(p.gem);worlds={void:[],isle:[],forest:[],...s.w};made=s.made;port=s.port;sp=s.sp;cl=s.cl;t=s.t;waves=s.waves;Object.assign(HOME,s.HOME);Object.assign(GATE,s.GATE);realm=s.realm;objs=worlds[realm];regrow=(s.rg||[]).map(r=>({o:r.o,list:worlds[r.k]||[],at:r.at}));hot();$('panel').hidden=true;return true}catch(e){return false}}
migrateOldSave();
