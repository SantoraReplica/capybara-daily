const $=i=>document.getElementById(i),D=Doll;
const url=new URL(location.href);
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>'abcdefghijklmnopqrstuvwxyz012345'[v&31]).join('');
const LS={g:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const VW=/^[a-f0-9]{24}$/.test(url.searchParams.get('v')||'')?url.searchParams.get('v'):''; // Elena's read-only view
let B=VW?'view':url.searchParams.get('b')||'';
let fresh=false;
if(!VW&&!/^[a-z0-9]{12,40}$/.test(B)){B=LS.g('tb3.last','');if(!B){B=rnd(20);fresh=true}history.replaceState(null,'','?b='+B)}
if(!VW)LS.s('tb3.last',B);
const K=k=>'tb3.'+B+'.'+k,PL=['p1','p2'];
let cur=LS.g(K('who'),''),scr=LS.g(K('scr'),'board'),slot='outer',sel=null,newId=null,zmax=1,busy=0;
if(!PL.includes(cur))cur='';if(!['board','design','duo','send'].includes(scr))scr='board';
const boards={p1:new Map(),p2:new Map()},dirty={p1:false,p2:false},view={p1:{x:20,y:20,z:1},p2:{x:20,y:20,z:1}};
if(!VW)for(const n of PL){try{JSON.parse(LS.g(K(n),'[]')).forEach(i=>boards[n].set(i.id,i));Object.assign(view[n],JSON.parse(LS.g(K(n)+'.v','{}')))}catch(e){LS.s(K(n)+'.bad',LS.g(K(n),''))} // unreadable copy is kept, never overwritten
 if(LS.g(K(n)+'.dirty','')=='1')dirty[n]=true}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const META={me:1,av:1,fit:1,name:1,cm:1,sent:1,msg:1,about:1,fam:1,refs:1};
const live=(n=cur)=>[...boards[n].values()].filter(i=>!i.d&&!META[i.id]);
const get=(id,n=cur)=>{const o=boards[n].get(id);return o&&!o.d?o:null};
const nameOf=n=>(get('name',n)||{}).text||(n=='p1'?'Player 1':'Player 2');
const cmOf=n=>+(get('cm',n)||{}).v||0;
const cmTag=n=>cmOf(n)?`<small class="cm">${cmOf(n)} cm</small>`:'';
const tall=n=>{const a=cmOf('p1'),b=cmOf('p2');return a&&b?Math.max(.8,cmOf(n)/Math.max(a,b)):1}; // side by side they stand at their real height difference
const other=n=>n=='p1'?'p2':'p1';
const clone=o=>JSON.parse(JSON.stringify(o));
const HOT={p1:'#ff5a1f',p2:'#2a55ff'};
const AV0={p1:{skin:1,hair:0,eye:1,style:5,face:0,extra:0},p2:{skin:1,hair:0,eye:2,style:6,face:1,extra:0}};
const avOf=n=>Object.assign({},AV0[n],(get('av',n)||{}).cfg||{});
const fitOf=n=>{const f=get('fit',n);return f?f.cfg:clone(D.PLANS[n=='p1'?12:13][2])};
const doll=(n,fit,o)=>D.draw(avOf(n),fit||fitOf(n),o);

/* the island behind them: sunset side and lagoon side */
const wavy=(y,a,l)=>{let d=`M-200 ${y}`;for(let x=-200;x<1400;x+=l)d+=`q${l/4} ${-a} ${l/2} 0t${l/2} 0`;return d+'V1100H-200z'};
const frond=(x,y,r,z)=>{const at=t=>[2*(1-t)*t*110+t*t*260,-2*(1-t)*t*60+t*t*40],up=[],dn=[];for(let i=0;i<=11;i++){const t=.06+i*.085,[X,Y]=at(t),L=74*Math.sin(Math.PI*(.12+t*.82))+10,[NX,NY]=at(Math.min(1,t+.05));up.push(`L${X|0} ${Y-3|0}L${X+L*.62|0} ${Y-L*.62|0}L${NX|0} ${NY-4|0}`);dn.unshift(`L${NX|0} ${NY+4|0}L${X+L*.5|0} ${Y+L*.9|0}L${X|0} ${Y+3|0}`)}const [ex,ey]=at(1);return `<path transform="translate(${x} ${y}) rotate(${r}) scale(${z})" d="M0 -5${up.join('')}L${ex+26} ${ey+16}${dn.join('')}L0 5z" stroke-linejoin="round" stroke="#0b0d17" stroke-width="2"/>`};
const palm=n=>`<svg class="palm ${n}" viewBox="0 0 420 420" aria-hidden="true"><g fill="#0b0d17" stroke-linecap="round" class="fr">${frond(0,50,-4,1.25)}${frond(-10,50,38,1.15)}${frond(-10,50,74,1.05)}</g></svg>`;
function scene(n){const a=n=='p1',C=a?['#ff5a1f','#ffc53d','#e23f1a','#b92c22','#7c2a3f','#ffe3ad']:['#2a55ff','#f3ead6','#19a7b8','#2fc4b8','#8fe0cb','#f3e3bd'];
 return `<svg class="scn" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><pattern id="ht${n}" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="3.4" fill="#0b0d17"/></pattern><linearGradient id="hg${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="hm${n}"><path d="M-200 0H1200V430H-200z" fill="url(#hg${n})"/></mask></defs>
 <path d="M-200-200H1200V1200H-200z" fill="${C[0]}"/><path d="M-200 0H1200V430H-200z" fill="url(#ht${n})" mask="url(#hm${n})" opacity=".3"/>
 ${a?`<circle cx="500" cy="560" r="330" fill="${C[1]}"/><g fill="${C[0]}"><path d="M100 520h800v13H100zM100 580h800v19H100zM100 640h800v25H100z"/></g><g fill="${C[5]}" class="cl"><path d="M-40 300q60-34 130-10q50-50 120-10q60-16 90 20zM700 210q50-40 120-14q60-30 110 8q50-6 70 18H700z"/></g>`
  :`<g fill="${C[1]}" class="cl"><path d="M-80 660q-10-80 70-90q10-90 110-80q60-80 140-10q90-10 90 80q70 10 60 100zM600 660q0-60 60-70q0-80 90-84q30-110 140-70q90-40 130 50q80 10 70 174z"/><path d="M380 250q30-34 80-14q40-28 80 14z"/></g><path d="M640 660q10-40 60-34q30-60 90-34q40-40 90 0q50-10 60 68z" fill="#b9d2f5"/>`}
 <g class="s1"><path d="${wavy(690,16,200)}" fill="${C[2]}"/></g><g class="s2"><path d="${wavy(775,20,280)}" fill="${C[3]}"/><path d="${wavy(775,20,280).replace('V1100H-200z','')}" fill="none" stroke="${C[5]}" stroke-width="7"/></g><g class="s3"><path d="${wavy(868,18,340)}" fill="${C[4]}"/><path d="${wavy(868,18,340).replace('V1100H-200z','')}" fill="none" stroke="${C[5]}" stroke-width="10"/></g><path d="M-200 960Q200 905 520 935T1200 925V1200H-200z" fill="${C[5]}"/></svg>`}
const EDGE='M1 0C.86 .13 .84 .25 .93 .4S1 .68 .9 .82S.86 .95 .9 1';

function toast(t,undo){const e=$('toast');e.innerHTML=`<span>${esc(t)}</span>`+(undo?'<button>Undo</button>':'');if(undo)e.querySelector('button').onclick=()=>{undo();e.classList.remove('on')};e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),undo?5000:2200)}
let AC,mute=LS.g('tb3.mute','')=='1';
function snd(k){if(mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;(k=='win'?[523,784,1047]:k=='add'?[440,880]:[660]).forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.025,t+i*.07);g.gain.exponentialRampToValueAtTime(.0005,t+i*.07+.09);o.connect(g).connect(AC.destination);o.start(t+i*.07);o.stop(t+i*.07+.1)})}catch(e){}}

/* ---------- sync ---------- */
function persist(n){LS.s(K(n),JSON.stringify([...boards[n].values()]));LS.s(K(n)+'.dirty',dirty[n]?'1':'')}
function touch(n,it){if(VW)return;it.u=Date.now();boards[n].set(it.id,it);dirty[n]=true;persist(n);clearTimeout(touch.t);touch.t=setTimeout(push,700);quest()}
function put(id,o,n=cur){const it=Object.assign({id,type:id},boards[n].get(id)||{},o,{d:0});touch(n,it);return it}
function mergeIn(n,items){let ch=false;for(const i of items||[]){const o=boards[n].get(i.id);if(!o||(i.u||0)>(o.u||0)){boards[n].set(i.id,i);ch=true}}return ch}
let failed=0;
/* Boards made on this device under another address, or in the first version of the app, are offered here.
   The old copies are only read, never changed or removed. */
const DEMO='6tjvs1nnujwdca0s2jn5';
function lost(){const out=[],seen=new Set(PL.flatMap(n=>[...boards[n].keys()]));let ks=[];try{ks=Object.keys(localStorage)}catch(e){}
 for(const k of ks){const m=/^tb[23]\.([a-z0-9]{12,40})\.(p[12]|[a-z]{3,5})$/.exec(k);if(!m||m[1]==DEMO||k==K(m[2]))continue;
  const n=/^p/.test(m[2])?m[2]:m[2]<'b'?'p2':'p1'; // the first version keyed boards by word, first in the alphabet is p2
  let l=[];try{l=JSON.parse(LS.g(k,'[]'))}catch(e){}
  for(const i of Array.isArray(l)?l:[])if(i&&i.id&&!i.d&&['img','note','sw','look'].includes(i.type)&&!META[i.id]&&!seen.has(i.id)){seen.add(i.id);out.push([n,i])}}
 return out}
let found=VW?[]:lost();
function bringBack(){for(const [n,i] of found){boards[n].set(i.id,Object.assign({},i,{u:Date.now()}));dirty[n]=true}for(const n of PL)persist(n);const c=found.length;found=[];push().then(()=>{if(!failed)toast(`${c} added and saved`)});syncBar();render()}
/* stays on screen until the work has really reached the server, so nobody closes the page with unsaved pictures */
function syncBar(){const e=$('sync');if(!e)return;const n=PL.reduce((s,p)=>s+live(p).length,0),t=failed?'Not saved yet. Keep this page open, it tries again by itself.':fresh&&!n?'This is a new, empty board. Already have one? Open the link you were sent.':'';e.hidden=!t&&!found.length;e.textContent=t||(found.length?`Found ${found.length} ${found.length>1?'things':'thing'} from an earlier board on this device.`:'');
 if(!t&&found.length){const b=document.createElement('button');b.textContent='Add to this board';b.onclick=bringBack;e.append(b)}}
async function push(){if(VW)return;for(const n of PL){if(!dirty[n])continue;dirty[n]=false;
 try{const r=await fetch('/api/state',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b:B,n,items:[...boards[n].values()]})});
  if(!r.ok)throw 0;if(failed){failed=0;toast('Saved')}syncBar();if(mergeIn(n,(await r.json()).items)&&!busy)render();persist(n)}
 catch(e){dirty[n]=true;persist(n);failed++;syncBar()}}}
const checked={}; // once per page load: whatever this device has and the server lacks is sent, even with no unsaved mark
async function pull(){if(VW)return;if(busy||document.hidden)return;if(dirty.p1||dirty.p2)await push();let ch=false;
 for(const n of PL){if(dirty[n])continue;try{const r=await fetch('/api/state?b='+B+'&n='+n);if(!r.ok)continue;const s=(await r.json()).items;
  if(!checked[n]){checked[n]=true;const h=new Set((s||[]).map(i=>i.id));if([...boards[n].values()].some(i=>!i.d&&!h.has(i.id))){dirty[n]=true;persist(n)}}
  if(mergeIn(n,s)){persist(n);ch=true}}catch(e){}}
 if(dirty.p1||dirty.p2)await push();
 if(ch&&!busy)render(true)}
setInterval(pull,5000);document.addEventListener('visibilitychange',()=>{if(document.hidden)push();else pull()});

/* ---------- quest: real progress only ---------- */
function quests(n=cur){const l=live(n);return [
 ['Build your character',get('av',n)?1:0,1,()=>{slot='char';go('design')}],
 ['Collect 5 things on your board',Math.min(5,l.length),5,()=>go('board')],
 ['Love 3 of them',Math.min(3,l.filter(i=>i.rt==1).length),3,()=>{go('board');pick()}],
 ['Design a look and save it',l.some(i=>i.type=='look')?1:0,1,()=>{slot='outer';go('design')}],
 ['Make the sheet for Elena',get('sent',n)?1:0,1,()=>go('send')]]}
let qd=null;
function quest(){if(!cur)return;const q=quests(),d=q.filter(x=>x[1]>=x[2]).length;
 $('quest').innerHTML=`<span class="ql">Quest</span><span class="pips">${q.map(x=>`<i class="${x[1]>=x[2]?'d':''}"></i>`).join('')}</span>${d}/5`;$('quest').setAttribute('aria-label',`Quest, ${d} of 5 done`);
 if(qd&&qd.n==cur&&d>qd.d){const x=q.find((y,i)=>y[1]>=y[2]&&!qd.q[i]);setTimeout(()=>{toast((d==5?'Quest complete. ':'Done: ')+(x?x[0]:''));snd('win')},700)}
 qd={n:cur,d,q:q.map(x=>x[1]>=x[2])}}
function sndLabel(){$('snd').textContent=mute?'Turn sounds on':'Turn sounds off'}
$('quest').onclick=()=>{$('qlist').innerHTML=quests().map((x,i)=>`<button class="q ${x[1]>=x[2]?'d':''}" data-q="${i}"><span class="pip"></span>${x[0]}<small>${x[1]>=x[2]?'Done':x[2]>1?x[1]+' of '+x[2]:'To do'}</small></button>`).join('');
 $('qlist').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('dQuest').close();quests()[+b.dataset.q][3]()});sndLabel();$('dQuest').showModal()};
$('snd').onclick=()=>{mute=!mute;LS.s('tb3.mute',mute?'1':'');sndLabel();snd()};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-close]'))d.close()}));

/* ---------- screens ---------- */
const NAV=[['board','素材','Board'],['design','設計','Design'],['duo','二人','Duo'],['send','仕立','Send']];
function go(s){scr=s;sel=null;LS.s(K('scr'),s);render()}
function render(soft){
 if(VW)return;
 if(soft&&document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
 const on=cur?scr:'select';for(const s of ['select','board','design','duo','send'])$(s).hidden=s!=on;
 $('top').hidden=!cur;document.body.className=cur;if(!cur)return drawSelect();
 $('chipn').innerHTML=esc(nameOf(cur))+cmTag(cur);$('chipf').innerHTML=doll(cur,null,{crop:'face'});
 $('nav').innerHTML=NAV.map(([k,j,l])=>`<button data-go="${k}" class="${scr==k?'on':''}" ${scr==k?'aria-current="page"':''}><i lang="ja" aria-hidden="true">${j}</i>${l}</button>`).join('');
 quest();({board:draw,design:drawDesign,duo:drawDuo,send:drawSend})[scr](soft)}
$('nav').onclick=e=>{const b=e.target.closest('[data-go]');if(b){snd();go(b.dataset.go)}};
$('chip').onclick=()=>{cur='';sel=null;render()};
const side=n=>`${scene(n)}${palm(n)}<span class="d" style="--t:${tall(n)}">${doll(n)}</span>${n=='p1'?`<svg class="foam" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${EDGE}"/></svg>`:''}<b>${esc(nameOf(n))}${cmTag(n)}</b>`;
function drawSelect(){$('select').innerHTML='<h1>Who is designing?</h1>'+PL.map((n,i)=>`<button class="pl ${i?'b':'a'}" data-p="${n}" aria-label="${esc(nameOf(n))}">${side(n)}</button>`).join('');
 $('select').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{cur=b.dataset.p;LS.s(K('who'),cur);qd=null;snd('add');render()})}

/* ---------- board ---------- */
const world=$('world'),vp=$('vp');
function tf(){const v=view[cur];world.style.transform=`translate(${v.x}px,${v.y}px) scale(${v.z})`}
const lookSvg=i=>D.draw(i.av||avOf(cur),i.cfg,{label:i.name});
function elFor(i){const d=document.createElement('div');d.dataset.id=i.id;d.className='it '+({look:'look',note:'note',sw:'swc'}[i.type]||'')+(i.rt==3?' no':'')+(newId==i.id?' new':'');
 d.style.cssText=`left:${i.x}px;top:${i.y}px;width:${i.w}px;z-index:${i.z||1};transform:rotate(${i.r||0}deg)`;
 const bd=i.rt==1?'<span class="bd">Love</span>':i.rt==2?'<span class="bd">Maybe</span>':'';
 if(i.type=='img')d.innerHTML=`<img src="${esc(i.src)}" draggable="false" alt="${esc(i.t||'Picture')}">`+bd;
 else if(i.type=='look'){d.style.setProperty('--lk',HOT[cur]);d.innerHTML=`<div class="in">${lookSvg(i)}</div><b>${esc(i.name)}</b>`+bd}
 else if(i.type=='note'){d.textContent=i.text;d.style.fontSize=Math.max(13,i.w/9.5)+'px'}
 else if(i.type=='sw'){d.style.height=i.w+'px';d.style.background=i.c;if(i.n)d.innerHTML=`<span>${esc(i.n)}</span>`}
 return d}
function ring(){world.querySelector('.ring')?.remove();const el=sel&&world.querySelector(`[data-id="${sel}"]`),i=sel&&get(sel);if(!el||!i)return;
 const r=document.createElement('div');r.className='ring';r.style.cssText=`left:${i.x-7}px;top:${i.y-7}px;width:${el.offsetWidth+14}px;height:${el.offsetHeight+14}px;transform:rotate(${i.r||0}deg)`;r.innerHTML='<div class="hd" data-h="1"></div>';world.appendChild(r)}
function draw(){
 if(sel&&!get(sel))sel=null;world.innerHTML='';const l=live();l.sort((a,b)=>(a.z||0)-(b.z||0)).forEach(i=>{zmax=Math.max(zmax,i.z||0);world.appendChild(elFor(i))});newId=null;
 world.querySelectorAll('img').forEach(im=>{im.onload=ring;im.onerror=()=>{im.style.height='120px'}});tf();ring();menu();
 const un=l.filter(i=>(i.type=='img'||i.type=='look')&&!i.rt).length;
 $('dock').innerHTML=`<button class="dk h" data-a="pic">Picture</button><button class="dk" data-a="rail">Elena</button><button class="dk" data-a="ideas">Ideas</button><button class="dk" data-a="note">Note</button><button class="dk" data-a="col">Colour</button>`+(un>2?`<button class="dk k" data-a="pick">Pick ${un}</button>`:'');
 const e=$('empty');e.hidden=l.length>0;$('fit').hidden=l.length<3;if(!l.length&&!shop)getShop().then(()=>{if(shop&&shop.length&&scr=='board'&&cur&&!live().length)draw()});if(!l.length)e.innerHTML=`<h1>Start with anything you love</h1><div class="starts">
  <button class="start s" data-a="rail">${shop&&shop.length?`<img src="${esc(PX((shop.find(x=>/^TAKEO/.test(x.t))||shop[0]).i))}" alt="">`:''}<b>What Elena makes</b><span>Real pieces from her shop</span></button>
  <button class="start h" data-a="design">${doll(cur)}<b>Design a look</b><span>Cut, colour, print</span></button>
  <button class="start c" data-a="pic"><img src="ideas/06.jpg" alt=""><b>Grab a picture</b><span>Pinterest, photo, screenshot</span></button></div>`}
$('board').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;snd();const k=a.dataset.a;
 if(k=='pic')openAdd();if(k=='rail')rail('made');if(k=='ideas')rail('ideas');if(k=='design'){slot='outer';go('design')}if(k=='pick')pick();
 if(k=='note'){editing=null;$('ntx').value='';$('dNote').showModal()}
 if(k=='col'){editing=null;$('cOK').textContent='Add colour';$('dCol').showModal()}});
const LIKE=['Shape','Sleeves','Hood','Colour','Print','Fabric','Pockets','Mood'];
function menu(){const m=$('menu'),i=sel&&get(sel);if(!i||scr!='board'){m.hidden=true;return}
 const c=(k,l,on)=>`<button class="chip ${on?'on':''}" data-m="${k}" ${on==null?'':`aria-pressed="${!!on}"`}>${l}</button>`;let h='';
 if(i.type=='img'||i.type=='look')h+=`<div class="rate">${c('r1','Love',i.rt==1)}${c('r2','Maybe',i.rt==2)}${c('r3','Not me',i.rt==3)}</div>`;
 if(i.type=='img')h+=`<div class="lb">What do you like about it?</div><div class="chips">${LIKE.map(t=>`<button class="chip ${(i.tags||[]).includes(t)?'on':''}" data-tg="${t}">${t}</button>`).join('')}</div><input type="text" id="mcap" maxlength="60" placeholder="Tell Elena in your words" aria-label="Tell Elena in your words" value="${esc(i.t||'')}" style="margin-bottom:12px">`;
 h+='<div class="chips">';if(i.type=='look')h+=c('open','Change it');if(i.type=='img')h+=c('print','Use as print');if(i.type=='note'||i.type=='sw')h+=c('edit','Edit');
 h+=c('dup','Copy')+c('del','Delete')+'</div>';m.innerHTML=h;m.hidden=false}
$('menu').addEventListener('click',e=>{const i=get(sel),b=e.target.closest('button');if(!i||!b)return;const k=b.dataset.m;
 if(b.dataset.tg){const t=b.dataset.tg;i.tags=i.tags||[];const x=i.tags.indexOf(t);x<0?i.tags.push(t):i.tags.splice(x,1);touch(cur,i);menu();return}
 if(k[0]=='r'){i.rt=i.rt==+k[1]?0:+k[1];snd();touch(cur,i);draw()}
 if(k=='del')del(i);
 if(k=='dup')addItem(Object.assign(clone(i),{id:rnd(10),x:i.x+28,y:i.y+28}));
 if(k=='open')openLook(i);
 if(k=='print'){const f=clone(fitOf(cur)),s=f.outer.type!='none'?'outer':'top';f[s].p='pic';f[s].src=i.src;setFit(f);slot=s;go('design');toast('Your picture is now the print')}
 if(k=='edit'){editing=i.id;if(i.type=='note'){$('ntx').value=i.text;$('dNote').showModal()}else{$('cpk').value=i.c;$('cnm').value=i.n||'';$('cOK').textContent='Save colour';$('dCol').showModal()}}});
$('menu').addEventListener('input',e=>{if(e.target.id=='mcap'){const i=get(sel);if(i){i.t=e.target.value;touch(cur,i)}}});
function del(i){const n=cur;i.d=1;sel=null;touch(n,i);draw();toast('Deleted',()=>{i.d=0;touch(n,i);render()})}
document.addEventListener('keydown',e=>{if(scr=='board'&&sel&&(e.key=='Delete'||e.key=='Backspace')&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();const i=get(sel);if(i)del(i)}});

/* gestures: one finger moves, corner or two fingers resize and turn, empty space pans and zooms */
const P=new Map();let g=null;
const pt=e=>{const r=vp.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
const elOf=i=>world.querySelector(`[data-id="${i.id}"]`);
function fitEl(i){const el=elOf(i);if(!el)return;el.style.left=i.x+'px';el.style.top=i.y+'px';el.style.width=i.w+'px';el.style.transform=`rotate(${i.r||0}deg)`;if(i.type=='sw')el.style.height=i.w+'px';if(i.type=='note')el.style.fontSize=Math.max(13,i.w/9.5)+'px';ring()}
const size=(w,i)=>Math.max(i.type=='note'?90:56,Math.min(900,w));
function scaleTo(i,w){const el=elOf(i),h0=el.offsetHeight,w0=i.w;i.w=size(w,i);fitEl(i);i.x-=(i.w-w0)/2;i.y-=(el.offsetHeight-h0)/2;fitEl(i)}
vp.addEventListener('pointerdown',e=>{if(document.activeElement)document.activeElement.blur();
 vp.setPointerCapture(e.pointerId);P.set(e.pointerId,pt(e));busy=1;const v=view[cur],t=e.target.closest('.it'),h=e.target.closest('[data-h]'),p=pt(e);
 if(P.size==1){
  if(h&&get(sel)){const i=get(sel),el=elOf(i),cx=(i.x+el.offsetWidth/2)*v.z+v.x,cy=(i.y+el.offsetHeight/2)*v.z+v.y;g={k:'h',i,cx,cy,d0:Math.hypot(p.x-cx,p.y-cy),a0:Math.atan2(p.y-cy,p.x-cx),w0:i.w,r0:i.r||0,moved:1}}
  else if(t){const i=get(t.dataset.id);if(!i)return;const was=sel==i.id;if(!was){sel=i.id;i.z=++zmax;t.style.zIndex=i.z;ring();$('menu').hidden=true}g={k:'d',i,p,x0:i.x,y0:i.y,moved:0,was}}
  else{g={k:'p',p,x0:v.x,y0:v.y,moved:0}}
 }else if(P.size==2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,an=Math.atan2(b.y-a.y,b.x-a.x);
  g=sel&&g&&(g.k=='d')?{k:'2i',i:g.i,d0:d,a0:an,w0:g.i.w,r0:g.i.r||0,moved:1}:{k:'2w',d0:d,z0:v.z,mx:(a.x+b.x)/2,my:(a.y+b.y)/2,x0:v.x,y0:v.y,moved:1}}});
vp.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,pt(e));if(!g)return;const v=view[cur],p=P.get(e.pointerId);
 if(g.k=='p'&&P.size==1){v.x=g.x0+p.x-g.p.x;v.y=g.y0+p.y-g.p.y;if(Math.hypot(p.x-g.p.x,p.y-g.p.y)>4)g.moved=1;tf()}
 else if(g.k=='d'&&P.size==1){const dx=p.x-g.p.x,dy=p.y-g.p.y;if(!g.moved&&Math.hypot(dx,dy)<5)return;g.moved=1;g.i.x=g.x0+dx/v.z;g.i.y=g.y0+dy/v.z;fitEl(g.i)}
 else if(g.k=='h'){g.i.r=g.r0+(Math.atan2(p.y-g.cy,p.x-g.cx)-g.a0)*180/Math.PI;if(Math.abs(((g.i.r%90)+90)%90)<4||Math.abs(((g.i.r%90)+90)%90)>86)g.i.r=Math.round(g.i.r/90)*90;scaleTo(g.i,g.w0*Math.hypot(p.x-g.cx,p.y-g.cy)/g.d0)}
 else if(P.size==2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y),an=Math.atan2(b.y-a.y,b.x-a.x);
  if(g.k=='2i'){g.i.r=g.r0+(an-g.a0)*180/Math.PI;scaleTo(g.i,g.w0*d/g.d0)}
  else if(g.k=='2w'){const nz=Math.max(.25,Math.min(3,g.z0*d/g.d0)),wx=(g.mx-g.x0)/g.z0,wy=(g.my-g.y0)/g.z0;v.z=nz;v.x=(a.x+b.x)/2-wx*nz;v.y=(a.y+b.y)/2-wy*nz;tf()}}});
function up(e){if(!P.delete(e.pointerId))return;
 if(!P.size){if(g){if(g.i&&g.moved)touch(cur,g.i);if(g.k=='p'&&!g.moved&&sel){sel=null;ring()}}g=null;busy=0;LS.s(K(cur)+'.v',JSON.stringify(view[cur]));menu()}
 else{const p=[...P.values()][0],v=view[cur];if(g&&g.i&&g.moved)touch(cur,g.i);g={k:'p',p,x0:v.x,y0:v.y,moved:1}}}
vp.addEventListener('pointerup',up);vp.addEventListener('pointercancel',up);
vp.addEventListener('wheel',e=>{e.preventDefault();const v=view[cur];
 if(!e.ctrlKey&&!e.metaKey&&(e.deltaX||Math.abs(e.deltaY)<50)){v.x-=e.deltaX;v.y-=e.deltaY}
 else{const p=pt(e),nz=Math.max(.25,Math.min(3,v.z*Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.008))),wx=(p.x-v.x)/v.z,wy=(p.y-v.y)/v.z;v.z=nz;v.x=p.x-wx*nz;v.y=p.y-wy*nz}
 tf();clearTimeout(vp.t);vp.t=setTimeout(()=>LS.s(K(cur)+'.v',JSON.stringify(v)),300)},{passive:false});

/* adding: new things land in free space near the middle instead of on top of each other */
function spot(w,h){const v=view[cur],r=vp.getBoundingClientRect(),W=r.width||innerWidth,H=(r.height||innerHeight)-90,cx=(W/2-v.x)/v.z,cy=(H/2-v.y)/v.z,bx=live().map(i=>{const el=elOf(i);return [i.x,i.y,i.w,Math.max(el&&el.offsetHeight||0,i.w*({look:2.35,img:1.3,sw:1,note:.4}[i.type]||1))]});
 let best=null,bs=1e9;for(let k=0;k<90;k++){const a=k*2.4,d=26*Math.sqrt(k)*1.6,x=cx-w/2+Math.cos(a)*d*(W>H?1.5:1),y=cy-h/2+Math.sin(a)*d;let ov=0;for(const [X,Y,Q,R] of bx)ov+=Math.max(0,Math.min(x+w,X+Q)-Math.max(x,X)+12)*Math.max(0,Math.min(y+h,Y+R)-Math.max(y,Y)+12);const s=ov+d*9;if(s<bs){bs=s;best=[x,y]}if(!ov)break}return best}
function addItem(o){const w=o.w||(o.type=='look'?150:180),p=o.x!=null?[o.x,o.y]:spot(w,o.type=='look'?w*2.35:o.type=='sw'?w:o.type=='note'?90:w*1.35);
 const i=Object.assign({id:rnd(10),r:0,rt:0},o,{x:p[0],y:p[1],w,z:++zmax,d:0});sel=i.id;newId=i.id;snd('add');touch(cur,i);if(scr=='board')draw();return i}
$('fit').onclick=()=>{const l=live().map(i=>{const e=elOf(i);return [i.x,i.y,i.x+e.offsetWidth,i.y+e.offsetHeight]});if(!l.length)return;const a=Math.min(...l.map(b=>b[0])),b=Math.min(...l.map(b=>b[1])),c=Math.max(...l.map(b=>b[2])),d=Math.max(...l.map(b=>b[3])),r=vp.getBoundingClientRect(),W=r.width-48,H=r.height-150,v=view[cur];v.z=Math.max(.25,Math.min(1.4,W/(c-a),H/(d-b)));v.x=24+(W-(c-a)*v.z)/2-a*v.z;v.y=66+(H-(d-b)*v.z)/2-b*v.z;tf();LS.s(K(cur)+'.v',JSON.stringify(v))};
let pend=null,editing=null,seq=0;
function openAdd(){seq++;pend=null;$('aurl').value='';$('aprev').innerHTML='';$('ast').textContent='';$('aOK').disabled=true;if(!$('dAdd').open)$('dAdd').showModal()}
const ends=(h,...d)=>d.some(x=>h==x||h.endsWith('.'+x));
const SOC=h=>/(^|\.)pinterest\.[a-z.]+$/.test(h)||h=='pin.it'||ends(h,'instagram.com')||ends(h,'bestplan-noplan.com');
const PX=u=>{try{return ends(new URL(u).hostname,'pinimg.com','cdninstagram.com','fbcdn.net','shopify.com','bestplan-noplan.com')?'/api/img?u='+encodeURIComponent(u):u}catch(e){return u}};
function loadImg(src){return new Promise(r=>{const i=new Image();if(/^https?:/.test(src)&&new URL(src).origin!=location.origin)i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
let tm;$('aurl').oninput=()=>{clearTimeout(tm);tm=setTimeout(look,300)};
async function look(){const my=++seq,v=$('aurl').value.trim();pend=null;$('aOK').disabled=true;$('aprev').innerHTML='';$('ast').textContent='';if(!v)return;let h;try{h=new URL(v).hostname}catch(e){$('ast').textContent='That is not a link yet. It should start with https.';return}
 $('ast').textContent='Getting the picture...';let src='';
 try{if(SOC(h)){const j=await (await fetch('/api/og?url='+encodeURIComponent(v))).json();if(!j.image||/facebook_share_image|default/.test(j.image))throw 0;src=PX(j.image)}else src=PX(v);
  const im=await loadImg(src);if(my!=seq)return;if(!im||im.width<40)throw 0;pend=src;$('aprev').innerHTML=`<img src="${esc(src)}" alt="Preview">`;$('ast').textContent='';$('aOK').disabled=false}
 catch(e){if(my==seq)$('ast').textContent='This site will not share the picture. Take a screenshot and add that instead.'}}
function shrink(file,max){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82))};im.onerror=rej;im.src=u})}
async function upload(data){const r=await fetch('/api/photo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b:B,data})});if(!r.ok)throw 0;return (await r.json()).url}
async function addFiles(fs){toast(fs.length>1?`Adding ${fs.length} pictures...`:'Adding...');for(const f of fs){try{addItem({type:'img',src:await upload(await shrink(f,1100))})}catch(e){toast('One picture did not upload. Try it again.')}}}
$('aFile').onclick=()=>$('afile').click();
$('afile').onchange=e=>{const fs=[...e.target.files].slice(0,12);e.target.value='';if(fs.length){$('dAdd').close();addFiles(fs)}};
async function pasteLink(quiet){try{const t=(await navigator.clipboard.readText()||'').trim();if(/^https?:\/\/\S+$/.test(t)){$('aurl').value=t;look();return}if(!quiet)$('ast').textContent='No link copied yet. In Pinterest, tap Share, then Copy link.'}catch(e){if(!quiet){$('ast').textContent='Hold your finger on the box and choose Paste.';$('aurl').focus()}}}
$('aPaste').onclick=()=>pasteLink();
$('aPin').onclick=()=>{window._wp=1};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window._wp){window._wp=0;if(cur&&scr=='board'){openAdd();pasteLink(true)}}});
$('aOK').onclick=()=>{if(pend){$('dAdd').close();addItem({type:'img',src:pend});pend=null}};
function takeIn(dt){if(!cur||scr!='board')return false;const fs=[...(dt.files||[])].filter(x=>/^image\//.test(x.type));if(fs.length){addFiles(fs);return true}
 const t=((dt.getData('text/uri-list')||dt.getData('text/plain'))||'').trim().split(/\s/)[0];if(/^https?:\/\//.test(t)){openAdd();$('aurl').value=t;look();return true}return false}
document.addEventListener('paste',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName||''))return;if(e.clipboardData&&takeIn(e.clipboardData))e.preventDefault()});
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('drop',e=>{e.preventDefault();takeIn(e.dataTransfer)});
$('nOK').onclick=()=>{const t=$('ntx').value.trim();$('dNote').close();if(!t)return;const i=editing&&get(editing);if(i){i.text=t;touch(cur,i);draw()}else addItem({type:'note',text:t,w:190})};
$('pal').innerHTML=D.COLORS.map(([c,n])=>`<button class="sw1" style="background:${c}" data-c="${c}" data-n="${n}" aria-label="${n}"></button>`).join('');
$('pal').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;$('cpk').value=b.dataset.c;$('cnm').value=b.dataset.n;$('pal').querySelectorAll('.sw1').forEach(x=>x.classList.toggle('on',x==b))};
$('cOK').onclick=()=>{$('dCol').close();const o={c:$('cpk').value,n:$('cnm').value.trim()},i=editing&&get(editing);if(i){Object.assign(i,o);touch(cur,i);draw()}else addItem(Object.assign({type:'sw',w:96},o))};

/* pick favourites, one at a time */
function pick(){const l=live().filter(i=>i.type=='img'||i.type=='look'),i=l.find(x=>!x.rt);
 if(!l.length){toast('Add a few pictures first');return}
 if(!i){const c=k=>l.filter(x=>x.rt==k).length;$('pickb').innerHTML=`<p>All sorted. ${c(1)} loved, ${c(2)} maybe, ${c(3)} not me.</p><div class="two"><button class="btn" id="pkA">Go again</button><button class="btn hot" id="pkD">Design a look</button></div>`;
  $('pkA').onclick=()=>{l.forEach(x=>{x.rt=0;touch(cur,x)});pick();draw()};$('pkD').onclick=()=>{$('dPick').close();slot='outer';go('design')}}
 else{$('pickb').innerHTML=(i.type=='look'?`<div class="pv">${lookSvg(i)}</div>`:`<img src="${esc(i.src)}" alt="">`)+`<div class="rate" style="margin:12px 0 0"><button class="btn hot" data-r="1">Love</button><button class="btn" data-r="2">Maybe</button><button class="btn dark" data-r="3">Not me</button></div><p class="mut">${l.filter(x=>!x.rt).length} to go</p>`;
  $('pickb').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{i.rt=+b.dataset.r;snd();touch(cur,i);pick();if(scr=='board')draw()})}
 if(!$('dPick').open)$('dPick').showModal()}

/* ---------- Elena's rail and the idea sketches ---------- */
let shop=null,shopK='All',railM='made';
let shopP=null;function getShop(){return shopP=shopP||fetch('/api/shop').then(r=>r.json()).then(j=>{shop=j.items||[]}).catch(()=>{shop=[]}).then(()=>{if(!shop.length)shopP=null})}
async function rail(m){railM=m;if(shop&&!shop.length)shop=null;$('dRail').showModal();railDraw();if(!shop){await getShop();railDraw()}}
function railDraw(){$('railseg').innerHTML=[['made','She made'],['ideas','She could make']].map(([k,l])=>`<button data-k="${k}" class="${railM==k?'on':''}">${l}</button>`).join('');
 $('railseg').onclick=e=>{const b=e.target.closest('[data-k]');if(b){railM=b.dataset.k;$('dRail').scrollTop=0;railDraw()}};
 const G=$('railg');
 if(railM=='ideas'){$('railt').textContent='Built from her shapes and fabrics. These are ideas, not promises. Elena will tell you what she can make.';$('railc').innerHTML='';
  const cd=i=>`<button class="cd idea" data-i="${i}"><span class="p">${i<12?`<img src="ideas/${String(i+1).padStart(2,'0')}.jpg" loading="lazy" alt="">`:D.draw({hair:0,style:i%7,skin:1,face:i%3,eye:i%4},D.PLANS[i][2])}</span><span class="t">${D.PLANS[i][0]}<small>Breeze ${D.breeze(D.PLANS[i][2])} of 5</small></span></button>`;
  G.innerHTML='<h3>For hot days</h3>'+[12,13,14,15,16,17,18,19].map(cd).join('')+'<h3>For cool nights, cafes and planes</h3>'+[...Array(12).keys()].map(cd).join('');G.onclick=e=>{const b=e.target.closest('[data-i]');if(b)plan(+b.dataset.i)};return}
 $('railt').textContent='Real pieces from her shop. Tap one to pin it, then push it further.';
 if(!shop){$('railc').innerHTML='';G.innerHTML='<p>Opening the shop...</p>';return}
 if(!shop.length){$('railc').innerHTML='';G.innerHTML='<p>Her shop is not answering right now. Close this and try again in a minute.</p>';return}
 const ks=['All',...new Set(shop.map(x=>x.k))];$('railc').innerHTML=ks.map(k=>`<button class="chip ${k==shopK?'on':''}" data-k="${esc(k)}">${esc(k=='Kimono'?'Kimonos':k=='Top'?'Tops':k)}</button>`).join('');
 $('railc').onclick=e=>{const b=e.target.closest('[data-k]');if(b){shopK=b.dataset.k;railDraw()}};
 const has=new Set(live().map(i=>i.src));
 G.innerHTML=shop.map((p,i)=>[p,i]).filter(([p])=>shopK=='All'||p.k==shopK).map(([p,i])=>{const t=p.t.split(/\s(?=[A-Z][a-z])/);return `<button class="cd" data-i="${i}"><span class="p"><img src="${esc(PX(p.i))}" loading="lazy" alt=""></span><span class="t">${esc(p.t)}${has.has(PX(p.i))?'<small>On your board</small>':''}</span></button>`}).join('');
 G.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const p=shop[+b.dataset.i];addItem({type:'img',src:PX(p.i),t:"Elena's "+p.t,ref:p.u});toast('Pinned '+p.t.split(' ')[0]);if(!b.querySelector('small'))b.querySelector('.t').insertAdjacentHTML('beforeend','<small>On your board</small>')}}
function plan(i){const p=D.PLANS[i],sk=i<12,src=`ideas/${String(i+1).padStart(2,'0')}.jpg`;$('plv').classList.toggle('one',!sk);$('pli').hidden=!sk;$('plPin').textContent=sk?'Pin the sketch':'Pin it';$('plh').textContent=p[0];$('plt').textContent=p[1];if(sk)$('pli').src=src;$('pld').innerHTML=doll(cur,p[2]);
 $('plWear').onclick=()=>{setFit(clone(p[2]),p[0],null);$('dPlan').close();$('dRail').close();slot=p[2].outer.type!='none'?'outer':'top';go('design')};
 $('plPin').onclick=()=>{sk?addItem({type:'img',src:'/'+src,t:p[0]}):addItem({type:'look',cfg:clone(p[2]),av:avOf(cur),name:p[0]});$('dPlan').close();toast('Pinned '+p[0])};$('dPlan').showModal()}

/* ---------- design ---------- */
const hist={p1:[],p2:[]};
function setFit(cfg,name,from){const o=get('fit');hist[cur].push({cfg:clone(fitOf(cur)),name:o&&o.name||'',from:o&&o.from||null});if(hist[cur].length>40)hist[cur].shift();const u={cfg};if(name!==undefined)u.name=name;if(from!==undefined)u.from=from;put('fit',u)}
const SL=[['outer','Outer','40 180 320 600'],['top','Top','90 180 220 270'],['bottom','Bottom','80 370 240 430'],['belt','Belt','120 270 160 200'],['char','You','92 6 216 216']];
function drawDesign(soft){const fit=fitOf(cur),fi=get('fit')||{},ed=fi.from&&get(fi.from);
 $('slots').innerHTML=SL.map(([k,l,vb])=>`<button role="tab" data-s="${k}" class="${slot==k?'on':''}" aria-selected="${slot==k}">${D.draw(avOf(cur),fit,{vb})}${l}</button>`).join('');
 if($('slab').dataset.n!=cur){$('slab').innerHTML=scene(cur)+palm(cur);$('slab').dataset.n=cur}
 $('hname').textContent=fi.name||nameOf(cur);const dl=$('doll');dl.innerHTML=doll(cur,fit);if(!soft){dl.classList.remove('sw');void dl.offsetWidth;dl.classList.add('sw')}
 const bz=D.breeze(fit),co=bz<5&&D.cooler(fit);$('bz').innerHTML=`<span class="bl">Breeze</span><span class="pips" role="img" aria-label="${bz} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=bz?'d':''}"></i>`).join('')}</span>${co?`<button data-cool title="${esc(co.t)}">Make it cooler</button>`:`<span class="ok">${bz==5?'Island ready':'Nice and light'}</span>`}`;
 $('hbar').innerHTML=`<button class="dk k" data-h="undo" ${hist[cur].length?'':'disabled style="opacity:.45"'}>Undo</button><button class="dk" data-h="mix">Shuffle</button><button class="dk" data-h="ideas">Ideas</button><button class="dk h" data-h="save">${ed?'Update look':'Save look'}</button>`;
 const top=$('opts').dataset.s==slot?$('opts').scrollTop:0;slot=='char'?optsChar():optsPiece(fit);$('opts').dataset.s=slot;$('opts').scrollTop=top}
$('slots').onclick=e=>{const b=e.target.closest('[data-s]');if(b){slot=b.dataset.s;snd();drawDesign(true)}};
$('bz').onclick=e=>{if(!e.target.closest('[data-cool]'))return;const co=D.cooler(fitOf(cur));if(!co)return;co.swap?setFit(co.cfg,'',null):setFit(co.cfg);snd('add');drawDesign();toast('Cooler: '+co.t)};
$('hbar').onclick=e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h;
 if(k=='ideas')return rail('ideas');
 if(k=='undo'){const h=hist[cur].pop();if(h)put('fit',h);snd();return drawDesign()}
 if(k=='mix'){snd('add');setFit(shuffle(),'',null);return drawDesign()}
 if(k=='save')saveLook()};
function shuffle(){const r=a=>a[Math.random()*a.length|0],bases=[['#14151d','#f3ead6'],['#f3ead6','#dcc49a'],['#1d2a5c','#f3ead6'],['#a9dcc6','#fbfaf5'],['#dcc49a','#fbfaf5'],['#2fb9b5','#f3ead6'],['#4b4d57','#f3ead6']],b=r(bases),a=r(['#ff5a1f','#1f4bff','#e2a52f','#c2372e','#eb8fa8','#7fb2e5','#b9c26a','#ff8168','#2fb9b5']),f=clone(D.FIT0),o=(k,x)=>r(D.P[k].opts[x])[0];
 Object.assign(f.outer,{type:r(D.P.outer.types)[0],len:o('outer','len'),sleeve:r(['wide','cloud','none','wide']),hood:r(['none','none','none','down','ears']),close:r(['open','open','wrap']),c:b[0],c2:a,p:r(D.PRINTS.concat([['plain'],['plain']]))[0],pc:b[1],f:r(['Linen','Cotton gauze','Viscose','Cotton'])});
 Object.assign(f.top,{type:r(D.P.top.types)[0],sleeve:o('top','sleeve'),hood:'down',c:b[1],c2:a});Object.assign(f.bottom,{type:r(D.P.bottom.types)[0],pocket:o('bottom','pocket'),c:r(b),c2:a});Object.assign(f.belt,{type:r(D.P.belt.types)[0],c:a,c2:b[1]});return f}
function saveLook(){const fi=get('fit')||put('fit',{cfg:fitOf(cur)}),ed=fi.from&&get(fi.from);$('lkh').textContent=ed?'Update look':'Save look';$('lkd').innerHTML=doll(cur);
 $('lks').innerHTML=`<label for="lkn" style="margin-top:0">Name it</label><input type="text" id="lkn" maxlength="28" value="${esc(ed?ed.name:fi.name||'')}" placeholder="Look ${live().filter(i=>i.type=='look').length+1}"><div style="margin-top:14px">${specHtml(fi.cfg)}</div>`;
 $('lkb').innerHTML=(ed?'<button class="btn" data-n="1">Save as new</button>':'<button class="btn dark" data-close>Not yet</button>')+`<button class="btn hot" data-n="0">${ed?'Update':'Save to board'}</button>`;
 $('lkb').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const name=$('lkn').value.trim()||'Look '+(live().filter(i=>i.type=='look').length+(ed&&b.dataset.n=='0'?0:1)),d={cfg:clone(fi.cfg),av:avOf(cur),name};let i;
  if(ed&&b.dataset.n=='0'){i=Object.assign(ed,d);touch(cur,i)}else i=addItem(Object.assign({type:'look',rt:1},d));put('fit',{name,from:i.id});$('dLook').close();go('board');sel=i.id;draw()};
 $('dLook').showModal()}
const specHtml=c=>D.spec(c).map(s=>`<p class="sp"><b>${esc(s.k)}: ${esc(s.n)}</b>${esc(s.d)}</p>`).join('');
function openLook(i){setFit(clone(i.cfg),i.name,i.id);slot='outer';go('design')}
const VB={outer:'20 170 360 620',top:'90 180 220 340',bottom:'90 370 220 440',belt:'110 280 180 300'};
function optsPiece(fit){const pc=fit[slot],def=D.P[slot],naked=clone(D.FIT0);naked.top.c='#a9a69c';naked.bottom.c='#a9a69c';
 const ch=(k,arr,v,lb)=>`<div class="lb">${lb}</div><div class="chips">${arr.map(([a,b])=>`<button class="chip ${v==a?'on':''}" data-k="${k}" data-v="${a}">${b}</button>`).join('')}</div>`;
 const sw=(k,v,lb)=>`<div class="lb">${lb}</div><div class="sws">${D.COLORS.map(([c,n])=>`<button class="sw1 ${v==c?'on':''}" style="background:${c}" data-k="${k}" data-v="${c}" aria-label="${n}"></button>`).join('')}</div>`;
 let h=`<h2>${def.label}</h2><div class="tiles">${def.types.map(([t,l])=>{const f=clone(naked);f[slot]=Object.assign({},pc,{type:t});return `<button class="tile ${pc.type==t?'on':''}" data-k="type" data-v="${t}">${D.draw({hair:0,style:0,skin:1},f,{vb:VB[slot]})}${l}</button>`}).join('')}</div>`;
 if(pc.type!='none'){
  if(slot=='outer')h+=ch('len',def.opts.len,pc.len,'Length')+ch('sleeve',def.opts.sleeve,pc.sleeve,'Sleeves')+ch('hood',def.opts.hood,pc.hood,'Hood')+ch('close',def.opts.close,pc.close,'Front');
  if(slot=='top'){h+=ch('sleeve',def.opts.sleeve,pc.sleeve,'Sleeves');if(pc.type=='hoodie')h+=ch('hood',def.opts.hood,pc.hood,'Hood')}
  if(slot=='bottom')h+=ch('pocket',def.opts.pocket,pc.pocket,'Pockets');
  h+=sw('c',pc.c,'Colour')+sw('c2',pc.c2,def.two+' colour');
  const pics=live().filter(i=>i.type=='img').sort((a,b)=>(b.rt==1)-(a.rt==1)).slice(0,12);
  h+=`<div class="lb">Print</div><div class="sws">${D.PRINTS.map(([p,l])=>`<button class="pr ${pc.p==p?'on':''}" data-k="p" data-v="${p}" aria-label="${l}" title="${l}">${printTile(pc,p)}</button>`).join('')}</div>`;
  if(pics.length)h+=`<div class="lb">Or your own picture as the print</div><div class="sws">${pics.map(i=>`<button class="pr ${pc.p=='pic'&&pc.src==i.src?'on':''}" data-pic="${i.id}" aria-label="Use this picture"><img src="${esc(i.src)}" alt=""></button>`).join('')}</div>`;
  if(pc.p!='plain'&&pc.p!='pic')h+=sw('pc',pc.pc,'Print colour');
  h+=ch('f',D.FABRICS.map(f=>[f,f]),pc.f,'Fabric')}
 $('opts').innerHTML=h}
let ptn=0;
function printTile(pc,p){const s=D.draw({},Object.assign({},D.FIT0,{top:Object.assign({},D.FIT0.top,{type:'tee',sleeve:'short',c:pc.c,c2:pc.c,p,pc:pc.pc})}),{vb:p=='dip'?'158 300 84 100':'160 238 80 68'});return s}
$('opts').onclick=e=>{const pic=e.target.closest('[data-pic]'),b=e.target.closest('[data-k]'),a=e.target.closest('[data-av]');
 if(a){const c=avOf(cur);c[a.dataset.av]=+a.dataset.v;snd();put('av',{cfg:c});$('chipf').innerHTML=doll(cur,null,{crop:'face'});return drawDesign()}
 if(!pic&&!b)return;const f=clone(fitOf(cur)),pc=f[slot];snd();if(pic){const i=get(pic.dataset.pic);pc.p='pic';pc.src=i.src}else pc[b.dataset.k]=b.dataset.v;setFit(f);drawDesign()};
function optsChar(){const c=avOf(cur),sw=(k,l)=>`<div class="lb">${l}</div><div class="sws">${D.AV[k].map((v,i)=>`<button class="sw1 ${c[k]==i?'on':''}" style="background:${v}" data-av="${k}" data-v="${i}" aria-label="${l} ${i+1}"></button>`).join('')}</div>`,
  ti=(k,l)=>`<div class="lb">${l}</div><div class="tiles" style="margin-top:0">${D.AV[k].map((v,i)=>`<button class="tile ${c[k]==i?'on':''}" data-av="${k}" data-v="${i}">${D.draw(Object.assign({},c,{[k]:i}),D.FIT0,{vb:k=='style'?'70 -4 260 320':k=='extra'?'72 -10 256 256':'92 6 216 216'})}${v}</button>`).join('')}</div>`;
 $('opts').innerHTML=`<h2>You</h2><label for="pname">Player name</label><input type="text" id="pname" maxlength="16" value="${esc((get('name')||{}).text||'')}" placeholder="${esc(nameOf(cur))}"><label for="pcm">Height in cm</label><input type="text" id="pcm" inputmode="numeric" maxlength="3" value="${cmOf(cur)||''}" placeholder="165">${ti('style','Hair')}${sw('hair','Hair colour')}${sw('eye','Eye colour')}${sw('skin','Skin tone')}${ti('face','Face')}${ti('extra','Extra')}<div class="lb">Shoes</div><div class="chips">${D.AV.shoe.map((v,i)=>`<button class="chip ${(c.shoe||0)==i?'on':''}" data-av="shoe" data-v="${i}">${v}</button>`).join('')}</div><p class="mut" style="margin-top:20px">This is a drawing, not your body. Elena measures the real you at the shop.</p>`;
 $('pname').onchange=e=>{const t=e.target.value.trim();put('name',{text:t});$('chipn').innerHTML=esc(nameOf(cur))+cmTag(cur);if(!(get('fit')||{}).name)$('hname').textContent=nameOf(cur)};$('pcm').onchange=e=>{const v=parseInt(e.target.value,10);if(v>=90&&v<=220)put('cm',{v});else if(!e.target.value.trim())put('cm',{v:0});else toast('Height in cm, like 165');e.target.value=cmOf(cur)||'';$('chipn').innerHTML=esc(nameOf(cur))+cmTag(cur)};$('pcm').onkeydown=$('pname').onkeydown=e=>{if(e.key=='Enter')e.target.blur()}}

/* ---------- duo ---------- */
const sameLook=(a,b)=>JSON.stringify(D.spec(a))==JSON.stringify(D.spec(b));
function drawDuo(){const o=other(cur),L=n=>live(n).filter(i=>i.type=='look'&&i.rt!=3),lv=n=>live(n).filter(i=>i.type=='img'&&i.rt==1);
 const twin=L('p1').some(a=>L('p2').some(b=>sameLook(a.cfg,b.cfg)));
 const lk=(i,n)=>`<button class="cd" style="--w:${HOT[n]}" data-l="${i.id}" data-n="${n}"><span class="p">${D.draw(i.av||avOf(n),i.cfg)}</span><span class="t">${esc(i.name)}<small>${esc(nameOf(n))}</small></span></button>`;
 const pc=(i,n)=>`<button class="cd" style="--w:${HOT[n]}" data-i="${i.id}" data-n="${n}"><span class="p"><img src="${esc(i.src)}" alt="" loading="lazy"></span><span class="t">${esc(i.t||'Picture')}<small>${n==cur?'Yours':'Tap to borrow'}</small></span></button>`;
 const looks=PL.flatMap(n=>L(n).map(i=>lk(i,n))),pics=[...lv(o).map(i=>pc(i,o)),...lv(cur).map(i=>pc(i,cur))];
 $('duo').innerHTML=`<div class="vs">${PL.map((n,i)=>`<div class="pl ${i?'b':'a'}">${side(n)}</div>`).join('')}</div><div class="wrap">
 <h2>Looks</h2><p class="mut">${twin?'Two looks match exactly. Elena never dresses two people the same, so change one.':`Tap one of ${esc(nameOf(o))}'s looks to remix it in your own colours.`}</p>${looks.length?`<div class="cards">${looks.join('')}</div>`:'<p>No looks yet. Save one in Design and it shows up here for both of you.</p>'}
 <h2>Loved pictures</h2>${pics.length?`<div class="cards">${pics.join('')}</div>`:'<p>Mark a picture Love on your board and it shows up here.</p>'}</div>`}
$('duo').onclick=e=>{const l=e.target.closest('[data-l]'),p=e.target.closest('[data-i]');
 if(p){const n=p.dataset.n,i=get(p.dataset.i,n);if(!i)return;if(n==cur){go('board');sel=i.id;draw()}else if(live().some(x=>x.src==i.src))toast('Already on your board');else{addItem({type:'img',src:i.src,t:i.t||''});toast('Borrowed for your board')}return}
 if(!l)return;const n=l.dataset.n,i=get(l.dataset.l,n);if(!i)return;$('lkh').textContent=i.name;$('lkd').innerHTML=D.draw(i.av||avOf(n),i.cfg);$('lks').innerHTML=specHtml(i.cfg);
 $('lkb').innerHTML=`<button class="btn dark" data-close>Close</button><button class="btn hot" id="lkR">${n==cur?'Change it':'Remix it'}</button>`;$('lkb').onclick=null;
 $('lkR').onclick=()=>{$('dLook').close();if(n==cur)return openLook(i);const f=clone(i.cfg),pal=D.COLORS.map(c=>c[0]),sh=c=>pal[(Math.max(0,pal.indexOf(c))+7)%pal.length];for(const k in f){f[k].c=sh(f[k].c);f[k].c2=sh(f[k].c2);f[k].pc=sh(f[k].pc)}setFit(f,i.name+' remix',null);slot='outer';go('design');toast('Same cut, new colours. Make it yours.')};$('dLook').showModal()};

/* ---------- send ---------- */
const ASK=[['into','I am into','Books, games, music, anything'],['best','I feel most like me in','A big hood, bare feet, all black'],['never','Never make me wear','Be honest']];
let sheetBlob=null,sheetU='',sheetN=0;
const picks=()=>live().filter(i=>i.rt!=3&&!i.off);
function drawSend(soft){const all=live().filter(i=>i.rt!=3),me=get('me'),msg=(get('msg')||{}).text||'';
 if(!all.length){$('send').innerHTML=`<div class="wrap"><h2>Nothing to send yet</h2><p>Save a look or pin a few pictures first. Then this page turns them into one sheet for Elena.</p><button class="btn hot" id="sGo">Design a look</button></div>`;$('sGo').onclick=()=>{slot='outer';go('design')};return}
 const card=i=>`<button class="cd ${i.off?'off':''}" data-o="${i.id}" aria-pressed="${!i.off}"><span class="p" ${i.type=='sw'?`style="background:${i.c}"`:''}>${i.type=='look'?lookSvg(i):i.type=='img'?`<img src="${esc(i.src)}" alt="">`:i.type=='note'?`<em>${esc(i.text)}</em>`:''}</span><span class="t">${esc(i.type=='look'?i.name:i.type=='note'?'Note':i.type=='sw'?i.n||'Colour':i.t||'Picture')}<small>${i.off?'Left out':'On the sheet'}</small></span></button>`;
 const ord={look:0,img:1,sw:2,note:3};all.sort((a,b)=>ord[a.type]-ord[b.type]||((b.rt==1)-(a.rt==1)));
 $('send').innerHTML=`<div class="wrap"><div class="sgrid"><div><h2>Sheet for Elena</h2><p class="mut">One image with your looks, pictures, colours and notes. Tap anything to leave it out.</p><div class="cards">${all.map(card).join('')}</div>
 <label for="smsg">Tell Elena something</label><textarea id="smsg" rows="2" maxlength="200" placeholder="I want to be able to run in it.">${esc(msg)}</textarea>
 <h2>Who you are</h2><p class="mut">Elena has never met you. Write it the way you would say it. Empty ones stay off her page.</p>${ASK.map(([k,l,p])=>`<label for="ab-${k}">${l}</label><input type="text" id="ab-${k}" data-ab="${k}" maxlength="120" placeholder="${p}" value="${esc((get('about')||{})[k]||'')}">`).join('')}
 <h2>Your photo</h2><p class="mut">Only if you want Elena to see who she is making it for. It stays on this private board and goes on the sheet only when you tick the box.</p>
 ${me?`<div class="sline"><img src="${esc(me.src)}" alt="Your photo"><label><input type="checkbox" id="mshare" ${me.share?'checked':''}>Put it on the sheet</label><button class="chip" id="mdel">Remove</button></div>`:'<button class="btn dark" id="madd">Add a photo</button>'}
 <h2>Measurements</h2><p>${cmOf(cur)?`Your height, ${cmOf(cur)} cm, goes on the sheet.`:'Add your height under Design, You.'} The rest is taken at the shop.</p></div>
 <div id="sheetp"><img id="shimg" alt="Preview of the sheet"><button class="btn hot wide" id="shgo" disabled>Making the sheet...</button><button class="btn dark wide" id="shlk">Copy Elena's link</button><p class="mut">She sees both your boards and what you write here. She cannot change anything.</p></div></div></div>`;
 $('send').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const i=get(b.dataset.o);i.off=i.off?0:1;touch(cur,i);b.classList.toggle('off',!!i.off);b.setAttribute('aria-pressed',!i.off);b.querySelector('small').textContent=i.off?'Left out':'On the sheet';mkSheet()});
 $('smsg').onchange=e=>{put('msg',{text:e.target.value.trim()});mkSheet()};
 $('send').querySelectorAll('[data-ab]').forEach(e=>e.onchange=()=>put('about',{[e.dataset.ab]:e.value.trim()}));
 if(me){$('mshare').onchange=e=>{me.share=e.target.checked;touch(cur,me);mkSheet()};$('mdel').onclick=()=>{me.d=1;me.src='';me.share=false;touch(cur,me);render()}}else $('madd').onclick=()=>mef.click();
 $('shgo').onclick=share;$('shlk').onclick=viewLink;mkSheet()}
const mef=document.createElement('input');mef.type='file';mef.accept='image/*';
mef.onchange=async()=>{const f=mef.files[0];mef.value='';if(!f)return;toast('Saving privately...');try{put('me',{src:await upload(await shrink(f,1200)),share:false});render()}catch(e){toast('The photo did not upload. Try again.')}};
async function dataUri(src){const im=await loadImg(src);if(!im)return null;const s=Math.min(1,500/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);try{return c.toDataURL('image/jpeg',.85)}catch(e){return null}}
async function lookImg(i){const f=clone(i.cfg);for(const k in f)if(f[k].p=='pic'){const u=await dataUri(f[k].src);if(u)f[k].src=u;else f[k].p='plain'}return loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(D.draw(i.av||avOf(cur),f,{w:800,h:1672})))}
function lines(x,t,w){const out=[];let l='';for(const s of String(t).split(/\s+/)){const n=l?l+' '+s:s;if(x.measureText(n).width>w&&l){out.push(l);l=s}else l=n}if(l)out.push(l);return out}
async function mkSheet(){const my=++sheetN,btn=$('shgo');if(btn){btn.disabled=true;btn.textContent='Making the sheet...'}
 const it=picks(),L=it.filter(i=>i.type=='look').sort((a,b)=>(b.rt==1)-(a.rt==1)),I=it.filter(i=>i.type=='img').sort((a,b)=>(b.rt==1)-(a.rt==1)),S=it.filter(i=>i.type=='sw'),N=it.filter(i=>i.type=='note'),me=get('me'),msg=(get('msg')||{}).text;
 const [li,ii,mi]=await Promise.all([Promise.all(L.map(lookImg)),Promise.all(I.map(i=>loadImg(i.src))),me&&me.share?loadImg(me.src):null,document.fonts.load('40px "Dela Gothic One"'),document.fonts.load('700 24px "Zen Kaku Gothic New"')]);if(my!=sheetN)return;
 const W=1400,M=60,hot=HOT[cur],dp='"Dela Gothic One",Impact,sans-serif',ss='"Zen Kaku Gothic New",sans-serif',ink='#0b0d17',c=document.createElement('canvas'),x=c.getContext('2d');
 const run=dr=>{let y=0;const T=(t,X,Y,f,col)=>{x.font=f;if(dr){x.fillStyle=col||ink;x.fillText(t,X,Y)}},
   para=(t,X,Y,w,f,lh,col)=>{x.font=f;const ls=lines(x,t,w);ls.forEach((l,k)=>T(l,X,Y+k*lh,f,col));return Y+ls.length*lh},R=(X,Y,w,h,col)=>{if(dr){x.fillStyle=col;x.fillRect(X,Y,w,h)}};
  if(dr){x.fillStyle=hot;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,150);x.lineTo(0,220);x.fill()}
  T(nameOf(cur),M,112,'76px '+dp,cur=='p2'?'#fff':ink);if(cmOf(cur)){const w=(x.font='76px '+dp,x.measureText(nameOf(cur)).width);T(cmOf(cur)+' cm',M+w+34,110,'900 46px '+ss,cur=='p2'?'#fff':ink)}x.textAlign='right';T(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}),W-M,96,'900 28px '+ss,cur=='p2'?'#fff':ink);x.textAlign='left';y=270;
  y=para('Ideas for Elena, for hot island days: loose, light, easy to move in. Cut, fit and fabric are your call. '+(cmOf(cur)?'Height is from home, all other measurements are taken at the shop.':'Measurements are taken at the shop.'),M,y,W-M*2-(mi?300:0),'700 30px '+ss,42)+6;
  if(msg)y=para('\u201c'+msg+'\u201d',M,y+22,W-M*2-(mi?300:0),'900 38px '+ss,50)+4;
  if(mi){const h=300,w=Math.min(260,mi.width*h/mi.height);if(dr)cover(x,mi,W-M-w,236,w,h);y=Math.max(y,236+h+20)}
  y+=20;
  L.forEach((i,k)=>{const h=900,im=li[k],tx=M+500;R(M,y,450,h,'#fff');if(dr){x.save();x.beginPath();x.rect(M,y,450,h);x.clip();x.fillStyle=hot;x.beginPath();x.moveTo(M+150,y);x.lineTo(M+430,y);x.lineTo(M+290,y+h);x.lineTo(M+10,y+h);x.fill();x.restore();if(im)x.drawImage(im,M+225-h*.96*400/836/2,y+h*.02,h*.96*400/836,h*.96)}
   let ty=para(i.name,tx,y+58,W-M-tx,'54px '+dp,62)+14;for(const s of D.spec(i.cfg)){if(dr){x.strokeStyle=ink;x.lineWidth=3}R(tx,ty-6,54,54,s.c);if(dr)x.strokeRect(tx,ty-6,54,54);R(tx+38,ty+32,22,22,s.c2);if(dr)x.strokeRect(tx+38,ty+32,22,22);
    T(s.k+': '+s.n,tx+82,ty+22,'900 32px '+ss);ty=Math.max(para(s.d,tx+82,ty+62,W-M-tx-82,'500 27px '+ss,37),ty+90)+28}
   y=Math.max(y+h,ty)+50});
  if(S.length){T('Colours',M,y+36,'40px '+dp);y+=64;S.forEach((s,k)=>{const X=M+(k%8)*160,Y=y+(k/8|0)*170;R(X,Y,120,110,s.c);if(dr){x.strokeStyle=ink;x.lineWidth=4;x.strokeRect(X,Y,120,110)}T((s.n||s.c).slice(0,12),X,Y+142,'700 23px '+ss)});y+=Math.ceil(S.length/8)*170+30}
  if(N.length){T('Notes',M,y+36,'40px '+dp);y+=84;N.forEach(n=>{R(M,y-20,14,24,hot);y=para(n.text,M+34,y,W-M*2-34,'700 30px '+ss,40)+16});y+=20}
  if(I.length){T('Pictures I like',M,y+36,'40px '+dp);y+=64;const G=24,cw=(W-M*2-G*2)/3,cs=[y,y,y];I.forEach((i,k)=>{const im=ii[k];if(!im)return;const q=cs.indexOf(Math.min(...cs)),X=M+q*(cw+G);let Y=cs[q];const h=Math.min(cw*1.6,cw*im.height/im.width);if(dr){R(X,Y,cw,h,'#fff');cover(x,im,X,Y,cw,h)}Y+=h+34;
    const tg=[i.rt==1?'Love it':'',(i.tags||[]).join(', ')].filter(Boolean).join('. ');if(tg)Y=para(tg,X,Y,cw,'900 25px '+ss,33);if(i.t)Y=para(i.t,X,Y,cw,'500 25px '+ss,33);cs[q]=Y+14});y=Math.max(...cs)}
  return y+30};
 c.width=W;const H=Math.ceil(run(false)),k=Math.min(1,Math.sqrt(15e6/(W*H)),16000/H);c.width=Math.round(W*k);c.height=Math.round(H*k);x.scale(k,k);x.fillStyle='#f3ead6';x.fillRect(0,0,W,H);run(true);
 return new Promise(ok=>c.toBlob(b=>{if(my!=sheetN||!b)return ok(null);sheetBlob=b;if(sheetU)URL.revokeObjectURL(sheetU);sheetU=URL.createObjectURL(b);if($('shimg'))$('shimg').src=sheetU;const bt=$('shgo');if(bt){bt.disabled=false;bt.textContent=canShare()?'Share the sheet':'Save the sheet'}ok(b)},'image/jpeg',.88))}
function cover(x,im,X,Y,w,h){const s=Math.max(w/im.width,h/im.height),sw=w/s,sh=h/s;x.drawImage(im,(im.width-sw)/2,(im.height-sh)*.2,sw,sh,X,Y,w,h)}
const file=()=>new File([sheetBlob||new Blob(['x'])],'design-sheet.jpg',{type:'image/jpeg'});
const canShare=()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[file()]}))}catch(e){return false}};
async function share(){if(!sheetBlob)return;if(canShare()){try{await navigator.share({files:[file()],title:'Design sheet'})}catch(e){if(e.name=='AbortError')return;save()}}else save();put('sent',{at:Date.now()})}
function save(){const a=document.createElement('a');a.href=sheetU;a.download='design-sheet.jpg';a.click()}


/* ---------- Elena's page: who the girls are and what is on their boards, read only ---------- */
async function viewLink(){const b=$('shlk');b.disabled=true;try{await push();const r=await fetch('/api/view',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({b:B})});if(!r.ok)throw 0;const u=location.origin+'/?v='+(await r.json()).v;
  try{await navigator.clipboard.writeText(u);toast("Elena's link is copied")}catch(e){b.insertAdjacentHTML('afterend',`<input type="text" readonly value="${esc(u)}" aria-label="Elena's link" onfocus="this.select()">`)}}
 catch(e){toast('The link did not work. Try again.')}b.disabled=false}
async function viewPage(){document.title='Opening';document.body.className='view';$('top').hidden=true;const el=$('view');el.hidden=false;el.innerHTML='<div class="vw"><p>Opening the boards...</p></div>';let j;
 try{const r=await fetch('/api/view?v='+VW);if(!r.ok)throw 0;j=await r.json()}catch(e){el.innerHTML='<div class="vw"><h1>This link did not open</h1><p>Check your connection and load the page again.</p></div>';return}
 for(const n of PL){boards[n].clear();(j[n]||[]).forEach(i=>boards[n].set(i.id,i))}document.title=PL.map(nameOf).join(' and ');viewDraw();}
/* per girl: name and height, her photo, then her own pictures (when there are any) and the AI-made wall next to each other.
   Moodboard material only: her drawn looks are finished outfits, so they stay on the girls' own board */
const LOST=1798088400000; // 24 Dec 05:00 UTC, when saving was fixed
function viewDraw(){const fam=get('fam','p1')||{},tile=(ar,c,h)=>`<div class="vt ${c}" data-ar="${ar}">${h}</div>`;
 const sec=n=>{const N=esc(nameOf(n)),me=get('me',n),refs=(get('refs',n)||{}).list||[],ab=get('about',n)||{},msg=(get('msg',n)||{}).text,bio=(get('refs',n)||{}).bio,mine=live(n).filter(i=>['img','note'].includes(i.type)).sort((a,b)=>(a.z||0)-(b.z||0));
  // refs.own = her board rebuilt from her saved pictures; it steps aside as soon as her own device has sent the real one
  const real=mine.some(i=>i.type=='img'&&i.u<LOST),l=real?mine:[...((get('refs',n)||{}).own||[]).map(o=>({type:'img',src:o.src,x:o.x-o.w/2,y:o.y-o.h/2,w:o.w,h:o.h,r:o.r})),...mine];
  const own=l.map((i,k)=>`<div class="bt${i.type=='note'?' bn':''}" data-k="${k}" data-b="${[i.x||0,i.y||0,i.w||180,i.h||0,i.r||0].join()}">${i.type=='img'?`<img src="${esc(i.src)}" alt="${esc(i.t||'Picture')}">`:`<p>${esc(i.text)}</p>`}</div>`);
  const words=[...(msg?[['',msg]]:[]),...ASK.filter(([a])=>ab[a]).map(([a,t])=>[t,ab[a]])];
  const side=(t,by,c,h)=>`<div class="side s-${c}"><h3>${t}</h3><p class="by">${by}</p>${c=='me'?h:`<div class="${c=='own'?'free':'wall '+c}">${h}</div>`}</div>`,slim=false,cls=(me?' m':'')+(own.length?slim?' slim':' wide':' solo');
  return `<section><header><h2>${N}</h2>${cmOf(n)?`<span>${cmOf(n)} cm</span>`:''}</header>${bio?`<p class="bio">${esc(bio)}</p>`:''}<div class="pair${cls}" style="--lk:${HOT[n]}">${me?side(N,'Photo','me',`<img class="face" src="${esc(me.src)}" alt="${N}">`):''}
  ${own.length?side(N+"'s own board",'Made by '+N,'own',own.join('')):''}
  ${refs.length?side(own.length?'AI version':N+"'s moodboard",`Made with AI`,'ref',refs.map(r=>tile(.75,'or',`<img src="${esc(r)}" alt="Reference image">`)).join('')):''}</div>
  ${words.length?`<div class="words">${words.map(([t,x])=>`<p>${t?`<span>${esc(t)}</span>`:''}${esc(x)}</p>`).join('')}</div>`:''}</section>`};
 $('view').innerHTML=`<div class="vw">${fam.text?`<p class="vf">${esc(fam.text)}</p>`:''}${PL.map(sec).join('')}</div>`;
 $('view').querySelectorAll('.free').forEach(freeLay);
 const pairs=[...$('view').querySelectorAll('.pair')].map(p=>[...p.querySelectorAll('.wall')].map(el=>({el,own:el.classList.contains('own'),t:[...el.querySelectorAll('.vt')]})));let q=0,mode=null;
 const size=()=>innerWidth<=760?0:innerWidth<=1100?1:2,lay=()=>{q=0;mode=size();for(const p of pairs)pairLay(p,mode)},soon=()=>{if(!q)q=requestAnimationFrame(lay)};
 for(const w of pairs.flat())for(const t of w.t){const im=t.querySelector('img');if(!im)continue;const fit=()=>{if(im.naturalWidth){t.dataset.ar=(im.naturalWidth/im.naturalHeight).toFixed(3);soon()}};im.onload=fit;im.onerror=()=>{w.t.splice(w.t.indexOf(t),1);t.remove();soon()};if(im.complete)fit()}
 lay();addEventListener('resize',()=>{if(size()!==mode)soon()})}
/* her own board exactly as she laid it out: same place, size, tilt and overlap, scaled to fit */
function freeLay(el){const T=[...el.children].map(t=>{const [x,y,w,h,r]=t.dataset.b.split(',').map(Number);return {t,x,y,w,h,r}});
 const lay=()=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;const on=T.filter(o=>o.t.isConnected);for(const o of on){o.H=o.h||o.w*(o.t.classList.contains('bn')?.6:1.33);const q=o.r*Math.PI/180,W=(Math.abs(o.w*Math.cos(q))+Math.abs(o.H*Math.sin(q)))/2,V=(Math.abs(o.w*Math.sin(q))+Math.abs(o.H*Math.cos(q)))/2,X=o.x+o.w/2,Y=o.y+o.H/2;a=Math.min(a,X-W);c=Math.max(c,X+W);b=Math.min(b,Y-V);d=Math.max(d,Y+V)}
  const P=(c-a)*.02,w=c-a+2*P,h=d-b+2*P;a-=P;b-=P;el.style.aspectRatio=`${w} / ${h}`;for(const o of on)o.t.style.cssText=`left:${(o.x-a)/w*100}%;top:${(o.y-b)/h*100}%;width:${o.w/w*100}%;height:${o.H/h*100}%;transform:rotate(${o.r}deg)`};
 for(const o of T){const im=o.t.querySelector('img');if(!im)continue;const fit=()=>{if(im.naturalWidth&&!o.h){o.h=o.w*im.naturalHeight/im.naturalWidth;lay()}};im.onload=fit;im.onerror=()=>{o.t.remove();lay()};if(im.complete)fit()}lay()}
/* both boards get the same height when they stand next to each other and hers has only a few tiles */
function pairLay(p,mode){const own=p.find(w=>w.own),ref=p.find(w=>!w.own);p.big=own&&ref&&ref.el.offsetWidth>own.el.offsetWidth+3;const h=ref&&ref.t.length?wallLay(ref,mode==2||(mode&&(!own||p.big))?[1.2,1,1.05]:[1.15,1]):0;
 if(own&&own.t.length)wallLay(own,own.t.length<3?[1]:own.t.length<5||mode<2?[1.15,1]:[1.2,1,1.05],mode&&own.t.length>1&&own.t.length<5&&Math.abs(own.el.offsetWidth-ref.el.offsetWidth)<3?h:0)}
/* columns of different widths; each tile goes to the shortest column, then tiles stretch a little so every column ends level */
function wallLay(w,W,force){const cols=W.map(w=>({w,h:0,t:[]}));
 for(const t of w.t){const ar=+t.dataset.ar||.75,c=cols.reduce((a,b)=>b.h+b.w*.5<a.h+a.w*.5-1e-6?b:a);c.t.push([t,c.w/ar]);c.h+=c.w/ar}
 const used=cols.filter(c=>c.t.length),sum=used.reduce((s,c)=>s+c.w,0),H=used.reduce((s,c)=>s+c.h*c.w,0)/sum;
 w.el.style.aspectRatio=force||`${sum} / ${H}`;w.el.replaceChildren(...used.map(c=>{const d=document.createElement('div');d.className='vc';d.style.flex=`${c.w} 1 0`;for(const [t,h] of c.t){t.style.flex=`${h*100} 1 0`;d.append(t)}return d}));return `${sum} / ${H}`}
addEventListener('beforeunload',e=>{if(!VW&&failed)e.preventDefault()});
if(VW)viewPage();else{render();syncBar();pull()}
