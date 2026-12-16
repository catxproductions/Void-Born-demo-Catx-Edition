function smelt(o,dt){const s=o.s;if(!s)return;if(s.bn>0)s.bn-=dt;const r=s.in&&SMELT[s.in.id];if(r&&(!s.out||s.out.id==r&&s.out.n<64)){if(s.bn<=0&&s.fuel&&s.fuel.id=='coal'){s.fuel.n--;if(!s.fuel.n)s.fuel=null;s.bn=20}if(s.bn>0){s.pr+=dt;if(s.pr>=4){s.pr=0;s.in.n--;if(!s.in.n)s.in=null;if(s.out)s.out.n++;else s.out={id:r,n:1}}}else s.pr=0}else s.pr=0}
function furr(){$('cn').textContent=near()?'':'(the workbench can be made anywhere; everything else needs one nearby)';const C=$('chs');C.hidden=!cz||$('bagp').hidden;if(!C.hidden){const A2=$('csl');A2.innerHTML='';for(let j=0;j<20;j++){const i=cz.s[j],b=document.createElement('button');b.dataset.k=100+j;b.innerHTML=i?lbl(i):'';b.onpointerdown=e=>{e.preventDefault();from=100+j};A2.append(b)}}const F=$('furn');F.hidden=!fz||$('bagp').hidden;if(F.hidden)return;const A=$('fsl');A.innerHTML='';[['Ore',60],['Coal',61],['Bars',62]].forEach(([n,k])=>{const i=G(k),b=document.createElement('button');b.dataset.k=k;b.innerHTML=i?lbl(i):n;b.onpointerdown=e=>{e.preventDefault();from=k};A.append(b)});const s=fz.s;$('ft').textContent=s.bn>0?'Burning, '+Math.ceil(s.bn)+'s of fuel left. Tap Bars to collect.':'Add ore and coal. One coal smelts 5 bars. Tap an item in your bag to load it.'}
function fout(){const o=fz&&fz.s.out;if(!o)return;if(inv.concat(bag).includes(null)||inv.concat(bag).some(i=>i&&i.id==o.id)){fz.s.out=null;add(o.id,o.n)}else say('Your inventory is full.')}
function quick(k){const a=G(k);if(!a)return;const d=fz?(SMELT[a.id]?60:a.id=='coal'?61:0):0;if(d){const b=G(d);if(!b){PUT(d,a);PUT(k,null)}else if(b.id==a.id){b.n+=a.n;PUT(k,null)}return}if(cz){const st=!DUR[a.id]&&!ARM[a.id]&&!GEM[a.id],m=st&&cz.s.find(i=>i&&i.id==a.id),e=cz.s.indexOf(null);if(m){m.n+=a.n;PUT(k,null)}else if(e>=0){cz.s[e]=a;PUT(k,null)}else say('The chest is full.')}}

function interact(){if(!$('bagp').hidden){act('bag');return}if(realm=='void'&&!port.fixed&&D(port,p)<90)act('fix');else if(near()||fz||cz)act('open')}
const HELP={p:'Move with WASD or the arrow keys and aim with the mouse. Click or Space to hit. Keys 1 to 8 or the mouse wheel pick a hotbar slot. E eats, F interacts, I opens your inventory and crafting, Q dashes, hold R to charge a blast, M toggles sound. Drag items to move them or trash them. Use the compass to find runes and the broken portal. Hit a wall while holding 2 copper or iron bars to reinforce it.',m:'Drag anywhere on the screen to move. Tap Hit to attack or place things. Tap a hotbar slot to pick it. Bag holds your inventory, armor, gemstone and crafting. Drag items to move them or trash them. Hold Blast to charge it. Use the compass to find runes and the broken portal. Hit a wall while holding 2 copper or iron bars to reinforce it.'};
let slotPurpose='new';
function showSlots(purpose){slotPurpose=purpose;$('menu').hidden=true;$('intro').hidden=true;$('slots').hidden=false;$('slot-title').textContent=purpose=='new'?'Choose a slot for your new game':'Load a saved game';$('slot-help').textContent=purpose=='new'?'Choosing an occupied slot will replace that save.':'Choose a saved world to continue.';renderSlots()}
function renderSlots(){const box=$('slot-list');box.innerHTML='';for(let n=1;n<=SLOTS;n++){const raw=readSlot(n);let label='Empty slot';if(raw){try{const s=JSON.parse(raw);label='Saved game'+(s.realm?' · '+s.realm:'')}catch(e){label='Save data unavailable'}}const row=document.createElement('div');row.className='slot-row';const main=document.createElement('button');main.className='slot-main';main.textContent='Slot '+n+' — '+label;main.onclick=()=>{if(slotPurpose=='new'){if(raw&&!confirm('Replace Slot '+n+'? This cannot be undone.'))return;activeSlot=n;reset();$('slots').hidden=true;$('intro').hidden=false;$('cont').hidden=true;$('go').textContent='Wake'}else{if(load(n)){run=true;$('ov').style.display='none';keys={};drag=null}else{main.textContent='Slot '+n+' — Unable to load'}}};row.append(main);if(raw){const del=document.createElement('button');del.className='slot-delete';del.textContent='Delete';del.onclick=()=>{if(confirm('Delete Slot '+n+'? This cannot be undone.')){try{localStorage.removeItem(slotKey(n))}catch(e){}renderSlots()}};row.append(del)}box.append(row)}}
function setMode(m){MODE=m;document.body.dataset.mode=m;$('md').hidden=true;$('intro').hidden=true;$('slots').hidden=true;$('menu').hidden=false;$('continuegame').hidden=!hasSave();$('od').textContent=HELP[m] }
function join(){if(sp.met){sp.x=p.x-30;sp.y=p.y+30}}
function enter(r){realm=r;objs=worlds[r];fx=[];trail=[];mons=[];shots=[];p.dt=0;$('panel').hidden=true;if(r=='forest'){p.x=0;p.y=0;say('The forest. Something glows far to the north-east.')}else{p.x=GATE.x;p.y=GATE.y-110;say('Back on the island.')}join()}
function talkNext(){if(ch)return;ti++;const l=ti==SPIRIT.length-1;$('dlgn').textContent=SPEAKER;$('dlgt').textContent=SPIRIT[ti];$('dlgx').hidden=l;$('dlgc').hidden=!l;ch=l;$('dlg').hidden=false}
function choose(y){ch=false;ti=-1;$('dlg').hidden=true;const dx=sp.x-p.x,dy=sp.y-p.y,d=Math.hypot(dx,dy)||1;ani={k:y?'yes':'no',t:0,ux:dx/d,uy:dy/d,d0:Math.min(d,90)}}
function stepAni(dt){const a=ani,T=a.t+=dt;t+=dt;for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.l-=dt}fx=fx.filter(f=>f.l>0);
if(a.k=='yes'){const u=T<1.2?a.d0*(1-T/1.2):T<1.9?-70*(T-1.2)/.7:T<2.5?-70*(1-(T-1.9)/.6):40*Math.min(1,(T-2.5)/.7);sp.x=p.x+a.ux*u;sp.y=p.y+a.uy*u;if(T>1.2&&!a.s){a.s=1;say('Hollow passes right through you.')}}
else{sp.ox=Math.sin(T*40)*2;if(Math.floor(T/.12)!=Math.floor((T-dt)/.12))for(const q of[-5,5])fx.push({x:sp.x+q,y:sp.y+6,vx:0,vy:70,l:.7,col:'#7ec8ff'})}
if(T>=3.2){ani=null;sp.ox=0;sp.met=true;say(a.k=='yes'?'Hollow drifts after you, a little lighter.':'Hollow sniffles and follows you anyway.')}}

function build(k){if(realm=='dng'&&(k=='wall'||k=='door')){say("Walls and doors can't be built inside dungeons.");return}const gx=Math.round((p.x+Math.cos(p.a)*46)/40)*40,gy=Math.round((p.y+Math.sin(p.a)*46)/40)*40,L=k=='floor'?0:1;
if(objs.some(o=>BLD.includes(o.k)&&o.x==gx&&o.y==gy&&(o.k=='floor'?0:1)==L)){say('Something is already built there.');return}
if(objs.some(o=>!BLD.includes(o.k)&&D(o,{x:gx,y:gy})<26)||(k=='wall'&&Math.abs(p.x-gx)<33&&Math.abs(p.y-gy)<33)){say('Something is in the way.');return}
if(!dev)take(k,1);objs.push(obj(k,gx,gy))}
function end(){run=false;$('ov').style.display='flex';$('ot').textContent='The darkness takes the child back.';$('cont').hidden=!hasSave();$('go').textContent=hasSave()?'New game':'Wake again'}
function update(dt){if(ti>=0){t+=dt;return false}if(ani){stepAni(dt);return false}t+=dt;const gm=GEM[p.gem]||{};const pc=cl;if(realm=='forest')cl=(cl+dt)%360;if(pc<180&&cl>=180)say('Night falls. Shades creep out of the trees.');if(pc>cl)say('Dawn breaks. The shades burn away.');
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
if(drag){const ex=drag.x-drag.sx,ey=drag.y-drag.sy;if(Math.hypot(ex,ey)>12){dx=ex;dy=ey}}
const m=Math.hypot(dx,dy);if(!m&&pw('bloom'))p.hp=Math.min(100,p.hp+pw('bloom')*dt);if(m){const s=(p.form>0?230:175)*dt*(gm.sp||1)*(p.gum>0?1.5:1);p.x+=dx/m*s;p.y+=dy/m*s;p.a=Math.atan2(dy,dx)}
if(mouse)p.a=Math.atan2(mouse.y-c.clientHeight/2,mouse.x-c.clientWidth/2);
if(p.dt>0){p.dt-=dt;p.x+=Math.cos(p.da)*1100*dt;p.y+=Math.sin(p.da)*1100*dt;trail.push({x:p.x,y:p.y,l:.3});const ph=pw('phase');if(ph)for(const m of mons)if(m.hp>0&&m.ph!=p.dn&&D(m,p)<48){m.ph=p.dn;m.hp-=ph;spark(m,'#7ef0e0',8);if(m.hp<=0)kill(m)}}
regrow=regrow.filter(r=>{if(t<r.at||r.list==objs&&D(r.o,p)<60)return true;if(r.list.some(q=>q!==r.o&&OCC.includes(q.k)&&Math.abs(q.x-r.o.x)<46&&Math.abs(q.y-r.o.y)<46)){r.at=t+10;return true}r.o.hp=r.o.max;r.list.push(r.o)});
for(let k=objs.length;k--;){const o=objs[k];if(o.mg&&t>=o.die){spark(o,'#c08cff',8);objs.splice(k,1)}}
for(const g of trail)g.l-=dt;trail=trail.filter(g=>g.l>0);
if(realm=='isle')walls();else if(realm!='dng')grow();
if(realm=='forest')for(const o of objs)if(o.k=='tree'||o.k=='iron'||o.k=='copper'||o.k=='coal'){const d=D(o,p),rr=o.r*.7+p.r-4;if(d<rr&&d>0){p.x=o.x+(p.x-o.x)*rr/d;p.y=o.y+(p.y-o.y)*rr/d}}
for(const o of objs)if(o.k=='wall'){const cx=Math.max(o.x-20,Math.min(p.x,o.x+20)),cy=Math.max(o.y-20,Math.min(p.y,o.y+20)),d=Math.hypot(p.x-cx,p.y-cy);if(d<p.r){if(d>0){p.x=cx+(p.x-cx)/d*p.r;p.y=cy+(p.y-cy)/d*p.r}else p.x+=p.r}}
if(keys[' '])hit();
for(const k of['cd','sw','pc','form'])p[k]-=dt;if(p.gum>0)p.gum-=dt;if(p.chg>=0)p.chg=Math.min(100,p.vp,p.chg+45*dt*(1+pw('over')));
p.fd=Math.max(0,p.fd-dt*.5*(gm.fd||1));p.vp=Math.min(100,p.vp+dt*(5+(gm.vp||0)));if(gm.hp)p.hp=Math.min(100,p.hp+dt*gm.hp);if(!p.fd)p.hp-=dt*2;else if(p.fd>60)p.hp=Math.min(100,p.hp+dt);
for(const r of runes)if(r.realm==realm&&!p.has[r.k]&&D(r,p)<30){p.has[r.k]=1;say(r.n+' found.'+(r.k=='dash'?' Press Q or tap Dash.':' Hold R or the Blast button to charge, release to fire.'))}
monsters(dt);blasts(dt);zap(dt);if(dev){for(const r of runes)p.has[r.k]=1;p.hp=p.fd=p.vp=100}
if(realm=='forest'&&!sp.met&&D(sp,p)<80)talkNext();if(sp.met){const d=D(sp,p);if(d>500)join();else if(d>60){const a=Math.atan2(p.y-sp.y,p.x-sp.x),v=(d>260?420:200)*dt;sp.x+=Math.cos(a)*v;sp.y+=Math.sin(a)*v}p.vp=Math.min(100,p.vp+dt*2)}
const dark=false;
for(const o of objs)if(o.k=='ghost'){o.a+=(R()-.5)*dt*3;o.x+=Math.cos(o.a)*25*dt;o.y+=Math.sin(o.a)*25*dt}
for(const f of fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.l-=dt}fx=fx.filter(f=>f.l>0);
const np=realm=='void'&&D(port,p)<90;$('pb').hidden=!np||port.fixed;if(np&&!port.fixed)$('pb').textContent='Repair portal: twigs '+count('wood')+'/30, stone '+count('metal')+'/15, ecto '+count('ecto')+'/10';
if(port.fixed&&(realm=='void'||realm=='isle')&&D(p,realm=='void'?port:HOME)<34)travel();
if(realm=='isle'&&D(p,GATE)<60)enter('forest');if(realm=='forest'&&D(p,EX)<34)enter('isle');
if(realm=='forest'){const o=objs.find(o=>o.k=='dng'&&D(o,p)<30);if(o)dive(o)}if(realm=='dng')dungeon();
cz=objs.find(o=>o.k=='chest'&&D(o,p)<90)||null;fz=objs.find(o=>o.k=='furn'&&D(o,p)<90)||null;for(const o of objs)if(o.k=='furn')smelt(o,dt);const b=near();$('mkb').hidden=!!(b||fz||realm=='dng'||inv.concat(bag).some(i=>i&&i.id=='bench'));$('ob').hidden=!(b||fz||cz);$('ob').textContent=fz?'Open furnace':cz&&!b?'Open chest':'Open workbench';fq-=dt;if(fq<=0){fq=.4;furr()}
for(const k of['dash'])document.querySelector('[data-a='+k+']').hidden=!p.has[k];$('blb').hidden=!p.has.blast;
for(const[k,l]of[['hp','HP'],['fd','Hunger'],['vp','Void Power']]){$(k).style.width=Math.max(0,p[k])+'%';$(k+'n').textContent=l+' '+Math.ceil(Math.max(0,p[k]))+'/100'}
$('st').textContent=(realm=='isle'?'Human realm':realm=='forest'?'Forest':realm=='dng'?'Dungeon '+dg.lv+'/'+dg.n:'Voidlands')+', runes '+Object.keys(p.has).length+'/2'+(inv[sel]?', holding '+NAME[inv[sel].id]:'')+(realm=='forest'?', '+(cl>=180?'Night ':'Day ')+fmt(cl>=180?360-cl:180-cl):'')+(def()?', armor '+def():'')+(p.gum>0?', 5 Gum '+Math.ceil(p.gum)+'s':'')+(p.gem?', '+NAME[p.gem]:'')+(dev?' [DEV]':'')+(svt>0?' [saved]':'');
$('devp').hidden=!(dev&&realm=='forest');if(dev){$('devt').textContent='Time '+fmt(cl%180)+(cl>=180?' night':' day');if(document.activeElement!=$('devr'))$('devr').value=Math.floor(cl)}
svt-=dt;if((sv-=dt)<=0){sv=15;save()}
mt-=dt;if(mt<0)$('msg').textContent='';if(p.hp<=0&&pw('rez')&&t>=(p.rz||0)){p.hp=35;p.rz=t+pw('rez');spark(p,'#ffd36b',40);snd(500,.4,'sine',.07,400);say('Your gem pulls you back from death!')}if(p.hp<=0)end();return dark}

let last=0;function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(run)draw(update(dt));requestAnimationFrame(loop)}
$('newgame').onclick=()=>showSlots('new');
$('continuegame').onclick=()=>showSlots('load');
$('slot-back').onclick=()=>{$('slots').hidden=true;$('menu').hidden=false};
$('controls').onclick=()=>{$('menu').hidden=true;$('md').hidden=false};
$('go').onclick=()=>{$('ov').style.display='none';$('go').blur();keys={};drag=null;reset();run=true};
addEventListener('keydown',e=>{if(!run)return;const k=e.code=='Backslash'||e.code=='IntlBackslash'||e.key=='|'?String.fromCharCode(92):e.key.toLowerCase();if(!e.repeat&&!['shift','control','alt','meta'].includes(k)){if(k=='\\'){if(++bs>=15){bs=0;dev=!dev;say(dev?'Dev mode on. Everything is free.':'Dev mode off.')}}else bs=0}
if(ani)return;if(ti>=0){if(ch){if(k=='y')choose(1);if(k=='n')choose(0)}else if([' ','enter','e'].includes(k)){e.preventDefault();if(!e.repeat)talkNext()}return}if(k==' '||k.startsWith('arrow'))e.preventDefault();keys[k]=1;if(k.startsWith('arrow')||'wasd'.includes(k))mouse=null;
if(k>='1'&&k<='8'){sel=k-1;hot()}const a={q:'dash',e:'eat',i:'bag'}[k];if(a&&!e.repeat)act(a);if(k=='r'&&!e.repeat)chg0();if(k=='m'){mute=!mute;say(mute?'Sound off.':'Sound on.')}if(k=='f'&&!e.repeat)interact();if(k=='escape'&&!$('bagp').hidden)act('bag')});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;if(e.key.toLowerCase()=='r')chg1()});addEventListener('blur',()=>keys={});
const pos=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
c.onpointerdown=e=>{const q=pos(e);if(e.pointerType=='mouse'){mouse=q;if(run){p.a=Math.atan2(q.y-c.clientHeight/2,q.x-c.clientWidth/2);hit()}}else{mouse=null;drag={id:e.pointerId,sx:q.x,sy:q.y,...q}}};
c.onpointermove=e=>{if(e.pointerType=='mouse')mouse=pos(e);else if(drag&&drag.id==e.pointerId)Object.assign(drag,pos(e))};
c.onpointerup=c.onpointercancel=e=>{if(drag&&drag.id==e.pointerId)drag=null};
$('make').onclick=()=>act(want);$('blb').onpointerdown=e=>{e.preventDefault();chg0()};$('blb').onpointerup=$('blb').onpointerleave=chg1;
$('cont').onclick=()=>{$('ov').style.display='none';keys={};drag=null;load()||reset();run=true};addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});$('dlgx').onpointerdown=e=>{e.preventDefault();talkNext()};$('devr').oninput=e=>{cl=+e.target.value};$('devr').onchange=e=>e.target.blur();$('devd').onpointerdown=e=>{e.preventDefault();cl=10};$('devn').onpointerdown=e=>{e.preventDefault();cl=190};$('dly').onpointerdown=e=>{e.preventDefault();choose(1)};$('dln').onpointerdown=e=>{e.preventDefault();choose(0)};
addEventListener('pointermove',e=>{if(from==null||!G(from))return;const g=$('held');g.hidden=false;g.textContent=NAME[G(from).id];g.style.left=e.clientX+'px';g.style.top=e.clientY+'px'});
addEventListener('pointerup',e=>{if(from==null)return;const el=document.elementFromPoint(e.clientX,e.clientY),s=el&&el.closest('[data-k]');if(s){const k=+s.dataset.k,a=G(from),b=G(k);
if(k==8){PUT(from,null)}else if(k!=from&&OK(k,a)&&OK(from,b)){if(a&&b&&a.id==b.id&&!DUR[a.id]&&!ARM[a.id]&&!GEM[a.id]){b.n+=a.n;PUT(from,null)}else{PUT(from,b||null);PUT(k,a)}if(k<8)sel=k}else if(k==from&&k<8)sel=k;else if(k==from&&k==62)fout();else if(k==from&&k>=20&&k<36)quick(k);else if(k==from&&k>=100)chestOut(k);if(k==from&&G(k)&&GEM[G(k).id])$('gd').textContent=gdesc(G(k).id)}from=null;$('held').hidden=true;hot()});
addEventListener('pointercancel',()=>{from=null;$('held').hidden=true});addEventListener('wheel',e=>{if(!run||!$('bagp').hidden||document.body.dataset.mode!='p')return;sel=(sel+(e.deltaY>0?1:7))%8;hot()},{passive:true});
document.querySelectorAll('[data-a]').forEach(b=>b.onpointerdown=e=>{e.preventDefault();act(b.dataset.a)});
document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>setMode(b.dataset.md));$('chm').onclick=()=>{$('intro').hidden=true;$('menu').hidden=true;$('md').hidden=false};document.querySelector(matchMedia('(pointer:coarse)').matches?'[data-md=m]':'[data-md=p]').classList.add('sug');
reset();draw(false);requestAnimationFrame(loop);

