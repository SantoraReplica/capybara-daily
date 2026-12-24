/* Paper doll: draws a character and parametric garments as SVG. No images, no model calls. */
(function(){
const INK='#0b0d17';
const AV={
 skin:['#fbe3d0','#f3c9a8','#dfa57c','#b97b52','#875636'],
 hair:['#1b1a24','#4b2d22','#9a5a2b','#e9c46a','#ff5a1f','#ef6fa0','#2f5bff','#7a4fe0','#ece6d8','#2fb7a6'],
 eye:['#5a3a22','#2f6be0','#2f8f57','#8a49d6','#e0531f'],
 style:['Short','Bob','Long','Twin tails','Bun','Ponytail','Wolf cut'],
 face:['Cool','Grin','Dork'],
 extra:['None','Round glasses','Freckles','Plaster','Headphones','Straw hat','Flower'],
 shoe:['Sandals','Sneakers']};
const COLORS=[['#14151d','black'],['#4b4d57','charcoal'],['#a9a69c','stone'],['#f3ead6','cream'],['#fbfaf5','white'],['#dcc49a','sand'],['#1d2a5c','indigo'],['#1f4bff','cobalt'],['#7fb2e5','sky'],['#2fb9b5','lagoon'],['#a9dcc6','seafoam'],['#1f7a6d','teal'],['#4e6a3a','olive'],['#b9c26a','moss'],['#e2a52f','amber'],['#ff5a1f','orange'],['#ff8168','coral'],['#c2372e','red'],['#7c2a3f','wine'],['#eb8fa8','pink'],['#7a4fb8','purple'],['#7a5238','brown']];
const PRINTS=[['plain','Plain'],['wave','Waves'],['palm','Palm leaf'],['flower','Hibiscus'],['dip','Dip-dye'],['brush','Brush stroke'],['leaf','Leaf ribs'],['dye','Tie-dye'],['check','Blocks'],['batik','Batik'],['stripe','Stripes']];
const FABRICS=['Linen','Cotton gauze','Cotton','Viscose','Hemp','Silk','Cotton jersey'];
const P={ // the pieces and which options each one has
 outer:{label:'Outer',types:[['none','Nothing'],['breeze','Breeze kimono'],['cape','Cape-coat'],['robe','Robe'],['haori','Haori jacket'],['kimono','Long kimono'],['cloak','Wrap cloak']],
  opts:{len:[['hip','Hip'],['knee','Knee'],['ankle','Ankle']],sleeve:[['none','None'],['wide','Wide'],['cloud','Cloud'],['slim','Slim']],hood:[['none','No hood'],['down','Hood down'],['up','Hood up'],['ears','Hood with ears']],close:[['open','Open'],['wrap','Wrapped']]},two:'Lining'},
 top:{label:'Top',types:[['tee','T-shirt'],['tunic','Loose tunic'],['camp','Beach shirt'],['wrap','Wrap top'],['long','Long top'],['shirt','Collar shirt'],['hoodie','Hoodie'],['vest','Panel vest']],
  opts:{sleeve:[['short','Short'],['half','Elbow'],['slim','Long'],['wide','Wide']],hood:[['down','Hood down'],['up','Hood up'],['ears','Hood with ears']]},two:'Detail'},
 bottom:{label:'Bottom',types:[['flow','Flow pants'],['culotte','Wide knee pants'],['sarong','Wrap skirt'],['slim','Slim pants'],['wide','Wide pants'],['drop','Drop pants'],['pleat','Pleated'],['skirt','Long skirt']],
  opts:{pocket:[['none','No pockets'],['big','Big pockets']]},two:'Detail'},
 belt:{label:'Belt',types:[['none','Nothing'],['obi','Wide obi'],['rope','Rope belt'],['sash','Long sash']],opts:{},two:'Knot'}};
const pc=(type,c,c2,o)=>Object.assign({type,c,c2,p:'plain',pc:'#f3ead6',f:'Linen'},o||{});
const FIT0={outer:pc('none','#14151d','#ff5a1f',{len:'knee',sleeve:'wide',hood:'none',close:'open'}),top:pc('tee','#f3ead6','#14151d',{sleeve:'short',hood:'down'}),bottom:pc('wide','#14151d','#f3ead6',{pocket:'none'}),belt:pc('none','#ff5a1f','#f3ead6')};
const mk=(o,t,b,l)=>({outer:Object.assign({},FIT0.outer,o),top:Object.assign({},FIT0.top,t),bottom:Object.assign({},FIT0.bottom,b),belt:Object.assign({},FIT0.belt,l)});
const PLANS=[
 ['Hero cape-coat','Tall collar, deep hood, a flash of colour when you turn.',mk({type:'cape',len:'ankle',sleeve:'wide',hood:'down',c:'#14151d',c2:'#ff5a1f'},{type:'long',c:'#4b4d57',sleeve:'slim'},{type:'drop',c:'#14151d'},{})],
 ['Mage robe','Linen, huge sleeves, rope at the waist.',mk({type:'robe',len:'ankle',sleeve:'cloud',hood:'up',close:'wrap',c:'#f3ead6',c2:'#a9a69c',f:'Linen'},{},{type:'wide',c:'#f3ead6'},{type:'rope',c:'#7a5238',c2:'#7a5238'})],
 ['Uniform remix','School uniform, taken apart and made comfortable.',mk({type:'none'},{type:'shirt',c:'#fbfaf5',c2:'#c2372e',sleeve:'slim'},{type:'pleat',c:'#1d2a5c',c2:'#fbfaf5',f:'Cotton'},{type:'obi',c:'#1d2a5c',c2:'#c2372e'})],
 ['Shadow set','All black until the hood falls back.',mk({type:'none'},{type:'hoodie',hood:'up',c:'#14151d',c2:'#ff5a1f',sleeve:'slim',f:'Cotton jersey'},{type:'drop',c:'#14151d',c2:'#ff5a1f'},{})],
 ['Patchwork armour','Tie-dye plates over a plain long top.',mk({type:'none'},{type:'vest',c:'#1d2a5c',c2:'#e2a52f',sleeve:'short',p:'dye',pc:'#7fb2e5'},{type:'slim',c:'#14151d'},{type:'obi',c:'#7a5238',c2:'#e2a52f'})],
 ['Cloud-sleeve haori','Short jacket, sleeves down to the knee.',mk({type:'haori',len:'hip',sleeve:'cloud',c:'#1d2a5c',c2:'#7fb2e5',p:'batik',pc:'#f3ead6'},{type:'tee',c:'#fbfaf5'},{type:'wide',c:'#a9a69c',f:'Linen'},{})],
 ['Wanderer cloak','Crooked hem on purpose. Built for walking.',mk({type:'cloak',len:'knee',sleeve:'slim',hood:'up',c:'#4e6a3a',c2:'#b9c26a',close:'open'},{type:'wrap',c:'#f3ead6',c2:'#7a5238',sleeve:'slim'},{type:'slim',c:'#7a5238'},{type:'rope',c:'#f3ead6',c2:'#f3ead6'})],
 ['Cat-ear hoodie','Ears sewn into the hood. No further explanation.',mk({},{type:'hoodie',hood:'ears',sleeve:'slim',c:'#4b4d57',c2:'#eb8fa8',f:'Cotton jersey'},{type:'wide',c:'#14151d',pocket:'big',c2:'#eb8fa8'},{})],
 ['Obi belt','One belt turns any kimono into a costume.',mk({type:'kimono',len:'knee',sleeve:'wide',close:'wrap',c:'#14151d',c2:'#f3ead6',p:'leaf'},{},{type:'slim',c:'#14151d'},{type:'obi',c:'#ff5a1f',c2:'#f3ead6'})],
 ['Rival set','Same cut as your sister, your own colours. Elena never dresses two people the same.',mk({type:'haori',len:'knee',sleeve:'wide',c:'#f3ead6',c2:'#1f4bff',p:'check',pc:'#1f4bff'},{type:'long',c:'#1f4bff',sleeve:'short'},{type:'drop',c:'#f3ead6'},{})],
 ['Flip jacket','Calm outside, loud inside. Wear it both ways.',mk({type:'haori',len:'hip',sleeve:'wide',c:'#a9a69c',c2:'#ff5a1f'},{type:'long',c:'#14151d',sleeve:'slim'},{type:'pleat',c:'#4b4d57',c2:'#14151d'},{type:'sash',c:'#ff5a1f',c2:'#ff5a1f'})],
 ['Big-pocket pants','Pockets big enough for a sketchbook.',mk({type:'none'},{type:'wrap',c:'#14151d',c2:'#b9c26a',sleeve:'wide'},{type:'drop',c:'#4e6a3a',c2:'#b9c26a',pocket:'big'},{type:'rope',c:'#f3ead6',c2:'#f3ead6'})],
 // island set: no sketch, the drawing is the picture
 ['Tidal kimono','Long, open and thin. It moves before you do.',mk({type:'breeze',len:'ankle',sleeve:'wide',c:'#f3ead6',c2:'#14151d',p:'wave',pc:'#14151d',f:'Cotton gauze'},{type:'tunic',c:'#14151d',c2:'#ff5a1f',sleeve:'short'},{type:'culotte',c:'#4b4d57'},{})],
 ['Lagoon haori','Palm shade you can wear. Short, wide, light.',mk({type:'haori',len:'hip',sleeve:'wide',c:'#2fb9b5',c2:'#f3ead6',p:'palm',pc:'#1d2a5c',f:'Viscose'},{type:'tee',c:'#fbfaf5',c2:'#2fb9b5'},{type:'flow',c:'#dcc49a'},{})],
 ['Beach shirt set','Big open collar, loud print, wide knee pants.',mk({type:'none'},{type:'camp',c:'#ff8168',c2:'#f3ead6',p:'flower',pc:'#f3ead6',sleeve:'half',f:'Viscose'},{type:'culotte',c:'#f3ead6'},{})],
 ['Tide runner','Wrap top, drop pants, sash in the wind.',mk({type:'none'},{type:'wrap',c:'#1d2a5c',c2:'#7fb2e5',sleeve:'half'},{type:'drop',c:'#1d2a5c'},{type:'sash',c:'#ff8168',c2:'#ff8168',f:'Viscose'})],
 ['Dip-dye tunic','Dipped once in the sea. One piece and out the door.',mk({type:'none'},{type:'tunic',c:'#fbfaf5',c2:'#2fb9b5',p:'dip',pc:'#2fb9b5',sleeve:'half',f:'Cotton gauze'},{type:'flow',c:'#fbfaf5',p:'dip',pc:'#1d2a5c'},{})],
 ['Storm cape','Sleeveless, thin, all drama. Shade that follows you.',mk({type:'cape',len:'knee',sleeve:'none',hood:'down',c:'#4b4d57',c2:'#7fb2e5',p:'dip',pc:'#14151d',f:'Cotton gauze'},{type:'tee',c:'#f3ead6'},{type:'flow',c:'#14151d'},{})],
 ['Wrap and go','Wrap skirt, big shirt, done.',mk({type:'none'},{type:'camp',c:'#fbfaf5',c2:'#e2a52f',sleeve:'short'},{type:'sarong',c:'#e2a52f',c2:'#7c2a3f',p:'flower',pc:'#7c2a3f',f:'Viscose'},{})],
 ['Market robe','Linen, elbow deep in fruit stalls.',mk({type:'breeze',len:'knee',sleeve:'none',c:'#a9dcc6',c2:'#1f7a6d',p:'palm',pc:'#1f7a6d'},{type:'tunic',c:'#fbfaf5',c2:'#1f7a6d',sleeve:'short'},{type:'flow',c:'#fbfaf5'},{type:'rope',c:'#7a5238',c2:'#7a5238'})]];

let N=0;
const hex=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255]};
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const [r,g,b]=hex(h);return (r*.3+g*.59+b*.11)/255};
const shade=c=>lum(c)<.16?mix(c,'#000000',.55):mix(c,'#231a52',.34);
const line=c=>lum(c)<.2?mix(c,'#ffffff',.26):mix(c,INK,.72); // inner fold lines stay visible on black cloth
const f1=v=>Math.round(v*10)/10;
const mir=d=>d; // mirrored parts are drawn with a flip transform

function print(id,pc_){
 const p=pc_.p,k=pc_.pc||'#f3ead6';
 if(p=='plain'||!p)return '';
 if(p=='pic'&&pc_.src)return `<pattern id="${id}" width="132" height="150" patternUnits="userSpaceOnUse"><image href="${pc_.src.replace(/&/g,'&amp;').replace(/"/g,'')}" x="-134" y="-158" width="400" height="500" preserveAspectRatio="xMidYMid slice"/></pattern>`;
 const w=(W,H,b)=>`<pattern id="${id}" width="${W}" height="${H}" patternUnits="userSpaceOnUse">${b}</pattern>`;
 if(p=='brush')return w(74,58,`<g fill="${k}"><path d="M3 8q18-5 34-1 4 4-2 7-16 1-32 0-4-3 0-6z"/><path d="M5 23q14-3 29 0 5 4 0 6-15 2-30 0-3-3 1-6z"/><path d="M1 39q20-4 35 0 3 4-1 7-18 1-33-1-4-3-1-6z"/><path d="M45 2q5 8 3 24-3 5-6 0-1-14 3-24z"/><path d="M58 5q5 9 2 23-4 4-6 0-1-12 4-23z"/><path d="M69 1q4 12 2 26-3 4-6-1 0-14 4-25z"/><path d="M43 37q15-4 28 0 3 4-1 7-14 2-27 0-3-4 0-7z"/></g>`);
 if(p=='leaf')return w(120,34,`<g stroke="${k}" stroke-width="7" stroke-linecap="round" fill="none"><path d="M60 6L8 26M60 6l52 20"/></g><path d="M58 0h4v34h-4z" fill="${k}"/>`);
 if(p=='dye')return w(110,96,`<g fill="${k}"><path d="M8 20q16-16 30-4 8 12-6 18-14 10-24 0-6-8 0-14z" opacity=".85"/><path d="M60 8q20-10 34 4 4 14-12 14-16 10-24-2-4-10 2-16z" opacity=".6"/><path d="M34 60q18-12 34 0 8 14-8 20-20 8-28-4-4-10 2-16z" opacity=".8"/><circle cx="92" cy="58" r="9" opacity=".75"/><circle cx="14" cy="78" r="7" opacity=".6"/><path d="M78 80q10-8 22 0 2 8-8 9-12 2-14-9z" opacity=".5"/></g>`);
 if(p=='check')return w(64,84,`<g fill="${k}"><path d="M1 2l29-1 1 39-30 1z"/><path d="M33 44l30-1-1 39-28 1z"/></g>`);
 if(p=='batik')return w(48,48,`<g fill="none" stroke="${k}" stroke-width="3"><circle cx="24" cy="24" r="11"/><path d="M24 0v8M24 40v8M0 24h8M40 24h8" stroke-linecap="round"/></g><circle cx="24" cy="24" r="4" fill="${k}"/><g fill="${k}"><circle cx="5" cy="5" r="2.6"/><circle cx="43" cy="43" r="2.6"/><circle cx="43" cy="5" r="2.6"/><circle cx="5" cy="43" r="2.6"/></g>`);
 if(p=='wave')return w(80,44,`<g fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round"><path d="M-4 14Q16 -6 36 14T76 14T116 14"/><path d="M-44 36Q-24 16 -4 36T36 36T76 36T116 36"/></g><g fill="none" stroke="${k}" stroke-width="2.4"><path d="M-4 22Q16 2 36 22T76 22T116 22"/></g>`);
 if(p=='palm')return w(96,104,`<g stroke="${k}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M10 92Q34 60 74 14" stroke-width="4"/><path d="M22 76L6 62M34 61L14 42M46 46L28 24M58 32L48 10M26 72L50 78M38 57L66 62M50 42L80 44M62 28L88 26"/></g><g stroke="${k}" stroke-width="4" stroke-linecap="round"><path d="M80 78l10 14M86 74l8 6M76 84l0 12"/></g>`);
 if(p=='flower'){const fl=(x,y,z)=>`<g transform="translate(${x} ${y}) scale(${z})">${[0,72,144,216,288].map(a=>`<path d="M0 0Q-13 -9 -9 -20Q0 -27 9 -20Q13 -9 0 0z" transform="rotate(${a})" fill="${k}"/>`).join('')}<path d="M0 0L9 -13" stroke="${pc_.c}" stroke-width="3" stroke-linecap="round"/><circle r="4" fill="${pc_.c}"/></g>`;return w(92,96,fl(26,28,1)+fl(70,74,.82)+`<path d="M62 22q14-10 22 2q-12 8-22-2zM10 72q8-14 20-6q-6 12-20 6z" fill="${k}" opacity=".7"/>`)}
 if(p=='dip')return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".34" stop-color="${k}" stop-opacity="0"/><stop offset=".62" stop-color="${k}" stop-opacity=".55"/><stop offset=".92" stop-color="${k}"/></linearGradient>`;
 return w(30,30,`<path d="M0 0h11v30H0z" fill="${k}"/>`);
}

/* Wind: re-samples a path and bends it, more the further it hangs, with a rippled hem. */
const FLOW={'Linen':1,'Cotton gauze':1.35,'Cotton':.85,'Viscose':1.3,'Hemp':.7,'Silk':1.4,'Cotton jersey':.7};
function bend(d,w){
 const tk=d.match(/[a-zA-Z]|-?\d*\.?\d+/g)||[];let i=0,c='',x=0,y=0,sx=0,sy=0,out='';const num=()=>+tk[i++];
 const at=(px,py)=>{const X=w.s<0?400-px:px,t=Math.max(0,(py-w.y)/400),gx=w.a*Math.pow(t,1.5)+w.a*.22*t*Math.sin(py/42+X/70),gy=w.r*t*t*Math.sin(X/12+1)-(X-200)/200*w.a*.4*t*t;return f1(px+w.s*gx)+' '+f1(py+gy)};
 const seg=(f,len)=>{const n=Math.max(1,Math.min(40,Math.ceil(len/9)));for(let k=1;k<=n;k++)out+='L'+at(...f(k/n))};
 const ln=(X,Y)=>{const a=x,b=y;seg(t=>[a+(X-a)*t,b+(Y-b)*t],Math.hypot(X-a,Y-b));x=X;y=Y};
 while(i<tk.length){if(/[a-zA-Z]/.test(tk[i]))c=tk[i++];const C=c.toUpperCase(),l=c!=C,ox=l?x:0,oy=l?y:0;
  if(C=='M'){x=ox+num();y=oy+num();sx=x;sy=y;out+='M'+at(x,y);c=l?'l':'L'}
  else if(C=='L'){const X=ox+num();ln(X,oy+num())}else if(C=='H')ln(ox+num(),y);else if(C=='V')ln(x,oy+num());
  else if(C=='Q'){const a=ox+num(),b=oy+num(),X=ox+num(),Y=oy+num(),p=x,q=y;seg(t=>{const u=1-t;return [u*u*p+2*u*t*a+t*t*X,u*u*q+2*u*t*b+t*t*Y]},Math.hypot(a-p,b-q)+Math.hypot(X-a,Y-b));x=X;y=Y}
  else if(C=='Z'){if(Math.hypot(sx-x,sy-y)>1)ln(sx,sy);x=sx;y=sy;out+='z'}else return d}
 return out}

function draw(av,fit,o){
 o=o||{};const u='d'+(++N)+'_';let cid=0,defs='';
 av=Object.assign({skin:1,hair:0,eye:1,style:2,build:1,face:0,extra:0,shoe:0},av||{});
 const F={};for(const k in FIT0)F[k]=Object.assign({},FIT0[k],(fit||{})[k]||{});
 for(const k in F){F[k].pid=u+'p'+k;defs+=print(F[k].pid,F[k])}
 // one cloth shape: shadow colour, lit colour offset inside a clip, print, folds, ink outline
 let wd=null;const wind=(y,a,r,f)=>{const k=FLOW[f]||1;wd={y,a:a*k,r:r*k,s:1}},wp=d=>wd?bend(d,wd):d,calm=()=>{wd=null};
 const wv=(k,h)=>`<g class="wv ${k}">${h}</g>`; // the page can sway these groups
 const cel=(d,c,opt)=>{opt=opt||{};d=wp(d);const id=u+'c'+(cid++);defs+=`<clipPath id="${id}"><path d="${d}"/></clipPath>`;
  const dx=opt.dx==null?-9:opt.dx,dy=opt.dy==null?-5:opt.dy;
  return `<g clip-path="url(#${id})"${opt.g&&opt.g===F.outer&&opt.g.f=='Cotton gauze'?' opacity=".84"':''}><path d="${d}" fill="${c}"/>${opt.g&&opt.g.p&&opt.g.p!='plain'?`<path d="${d}" fill="url(#${opt.g.pid})"/>`:''}<path fill-rule="evenodd" d="M-200-200H700V1200H-200z${d}" transform="translate(${dx} ${dy})" fill="${opt.sh||'#1a1246'}" opacity="${opt.sh?1:lum(c)<.16?.55:.3}"/>${opt.in||''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${opt.w||4.5}" stroke-linejoin="round" stroke-linecap="round"/>`};
 const fold=(d,c,w)=>`<path d="${wp(d)}" fill="none" stroke="${line(c)}" stroke-width="${w||2.6}" stroke-linecap="round"/>`;
 const both=s=>{const a=s(1);if(wd)wd.s=-1;const b=s(2);if(wd)wd.s=1;return `<g>${a}</g><g transform="translate(400 0) scale(-1 1)">${b}</g>`};
 const form=!!o.form; // plain figure without face or hair, so only the clothes speak
 const sk=form?'#efe9dd':AV.skin[av.skin]||AV.skin[1],hr=AV.hair[av.hair]||AV.hair[0],ey=AV.eye[av.eye]||AV.eye[1];
 const sks=form?'#d9d0bf':mix(sk,'#b0405a',.26);
 const base='#e6dcc6';
 const O=F.outer,T=F.top,B=F.bottom,L=F.belt;
 const hood=O.type!='none'&&O.hood!='none'?O.hood:(T.type=='hoodie'?(T.hood||'down'):'none');
 const hoodUp=hood=='up'||hood=='ears',hc=O.type!='none'&&O.hood!='none'?O:T;
 let s='';

 /* ---- hair behind ---- */
 const H=(d,x)=>cel(d,hr,Object.assign({w:4.2,dx:-7,dy:-6},x||{}));
 let back='';if(!hoodUp)wind(70,34,0);const st=hoodUp&&av.style!=3&&av.style!=2?1:av.style;
 if(st==1)back=H('M140 118q-10 52 0 92q16 4 30-6l60 0q14 10 30 6q10-40 0-92z');
 if(st==2)back=H('M136 118q-20 92-16 176q2 34 14 58q2-16 8-26q4 26 18 42q0-20 6-34l66 0q6 14 8 36q14-18 16-44q8 10 10 26q12-26 14-58q4-84-16-176z');
 if(st==3)back=both(()=>H('M146 98q-46 2-60 60q-14 58-8 116q2 26 16 48q0-18 6-28q6 14 18 22q-4-28 0-54q4-50 18-84q10-34 16-60z'));
 if(st==4)back=H('M172 50q-14-34 28-38q42 4 28 38z')+H('M146 120q-4 40 4 66h100q8-26 4-66z');
 if(st==5)back=H('M226 52q60-6 70 62q8 62-10 128q-6 26-20 40q0-18-4-28q-8 12-18 16q8-40 4-86q-4-60-36-92z')+H('M146 120q-4 40 4 62h100q8-22 4-62z');
 if(st==6)back=H('M138 116q-12 40-22 60q14 0 20-6q-6 30-20 48q20 0 32-14q-2 14-10 26q22-4 32-22h60q10 18 32 22q-8-12-10-26q12 14 32 14q-14-18-20-48q6 6 20 6q-10-20-22-60z');
 if(st==0)back=H('M144 118q-6 34 4 60q14 4 22-6h60q8 10 22 6q10-26 4-60z');

 if(form)back='';calm();if(back)back=wv('wh',back);
 /* ---- outer: inside of the back, seen between the front panels ---- */
 const hemY={hip:452,knee:618,ankle:764}[O.len]||618;
 const flare={breeze:1.42,cape:1.5,robe:1.12,haori:1.06,kimono:.96,cloak:1.24}[O.type]||1;
 const hw=(52+(hemY-250)*.13)*flare+(O.type=='cape'?10:0);
 const crook=O.type=='cloak'?46:0;
 const gust=()=>wind(O.sleeve=='none'?300:330,{breeze:40,cape:34,cloak:26}[O.type]||20,{breeze:15,cape:12}[O.type]||7,O.f);
 let oback='';
 if(O.type!='none'){gust();
  oback+=cel(`M150 212L${f1(200-hw)} ${hemY-10}Q200 ${hemY+12} ${f1(200+hw)} ${hemY-10+crook*.4}L250 212z`,shade(O.c2),{dx:0,dy:12,w:4.5,in:fold(`M176 300L${f1(200-hw*.42)} ${hemY}M224 300L${f1(200+hw*.42)} ${hemY}M200 340V${hemY}`,O.c2)});calm();oback=wv('wa',oback);
 }
 if(hood=='down')oback+=cel('M138 214q-6-46 30-52h64q36 6 30 52q-30 24-62 24t-62-24z',hc.c,{g:hc,dx:-5,dy:-8,in:`<path d="M154 208q0-32 26-36h40q26 4 26 36z" fill="${shade(hc.c2)}"/>`});
 if(hoodUp){ // hood wraps the head from behind
  if(hood=='ears')oback+=both(()=>cel('M134 70q-14-34-10-62q34 8 56 40z',hc.c,{g:hc,in:`<path d="M138 56q-6-18-5-34q18 8 30 24z" fill="${hc.c2}"/>`}));
  oback+=cel('M124 222q-20-60-10-112q12-82 86-86q74 4 86 86q10 52-10 112q-38 26-76 26t-76-26z',hc.c,{g:hc,in:`<path d="M142 214q-14-52-8-96q10-66 66-70q56 4 66 70q6 44-8 96z" fill="${shade(hc.c2)}"/>`});
 }
 s+=oback+(hoodUp&&st!=3&&st!=2?'':back);
 if(!form&&hoodUp&&st!=3&&st!=2)s+=H('M150 112q-10 50 2 92h96q12-42 2-92z');

 /* ---- body: always a full dark base layer ---- */
 const bw=1;
 s+=`<g transform="translate(200 0) scale(${bw} 1) translate(-200 0)">`;
 s+=both(()=>cel('M160 560Q153 660 162 772H189Q197 660 192 560z',sk,{w:4,sh:sks})+cel('M156 396Q150 470 154 606H195Q200 500 200 420z',base,{w:4}));
 if(form)s+=both(()=>`<path d="M163 764Q160 790 150 802Q142 814 152 818H184Q192 814 191 802L189 764z" fill="${sk}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
 else if(!av.shoe)s+=both(()=>`<path d="M163 764Q158 786 146 798Q136 810 146 816H188Q194 812 192 800L189 764z" fill="${sk}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`+cel('M136 812h58v9h-58z','#7a5238',{w:4})+`<path d="M146 802Q166 780 191 802M163 778h27" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M146 802Q166 780 191 802M163 778h27" fill="none" stroke="#b8804e" stroke-width="4.500" stroke-linecap="round"/>`);
 else s+=both(()=>cel('M160 760q-6 34-18 44q-8 10 2 16h46q6-2 5-14l-2-46z','#14151d',{w:4.5,in:`<path d="M136 810h60v14h-60z" fill="#f3ead6"/>`})+`<path d="M140 809h54" stroke="${INK}" stroke-width="3"/><path d="M166 776l22 0M163 787l26 0" stroke="#f3ead6" stroke-width="3" stroke-linecap="round"/>`);
 s+=cel('M148 214Q170 200 182 198Q200 222 218 198Q230 200 252 214Q250 270 240 330Q236 350 246 400L246 424H154L154 400Q164 350 160 330Q150 270 148 214z',base,{w:4});
 s+=`<path d="M186 160V194L178 202Q200 226 222 202L214 194V160z" fill="${sks}" stroke="${INK}" stroke-width="4"/>`;

 /* ---- bottom ---- */
 const bt=B.type;let b='';
 const bp=d=>cel(d,B.c,{g:B});
 if(bt!='slim')wind(440,{flow:26,sarong:34,skirt:24,pleat:18,culotte:16,wide:14}[bt]||7,{flow:9,sarong:11,skirt:8,culotte:9}[bt]||0,B.f);
 if(bt=='flow')b+=both(()=>bp('M152 392Q142 520 116 762Q154 780 197 768Q203 600 201 440L201 392z')+fold('M166 430Q158 600 140 764M182 470Q176 620 166 768M160 520Q146 640 128 752',B.c));
 if(bt=='culotte')b+=both(()=>bp('M152 392Q138 510 120 650Q156 664 196 654Q202 540 201 440L201 392z')+fold('M168 430Q160 540 146 652M184 460Q180 560 172 654',B.c));
 if(bt=='sarong')b+=bp('M152 392Q134 540 118 742Q200 764 280 738Q266 540 248 392z')+fold('M170 420Q160 580 146 744M190 430Q190 560 176 746',B.c)+bp('M250 392Q244 500 178 700L200 756L280 738Q266 540 250 392z')+fold('M246 430Q240 560 206 720M250 440Q256 580 244 740',B.c)+`<path d="${wp('M247 404Q240 510 180 700L200 754')}" fill="none" stroke="${B.c2}" stroke-width="6" stroke-linecap="round"/>`;
 if(bt=='slim')b+=both(()=>bp('M152 392Q146 480 154 598Q152 690 158 762H192Q196 690 196 600Q202 500 201 424L201 392z')+fold('M166 600q12 6 22 2M168 748l18 0',B.c));
 if(bt=='wide')b+=both(()=>bp('M152 392Q136 520 126 772Q160 784 196 774Q200 600 201 440L201 392z')+fold('M168 440Q156 600 154 764M184 520Q178 640 178 770',B.c));
 if(bt=='drop')b+=bp('M152 392Q122 480 130 590Q136 640 152 672L156 764Q172 770 188 764L190 690Q192 620 200 600Q208 620 210 690L212 764Q228 770 244 764L248 672Q264 640 270 590Q278 480 248 392z')+fold('M168 430Q160 540 196 596M232 430Q240 540 204 596M182 440Q186 520 199 570M148 640q14 12 34 6M252 640q-14 12-34 6M154 684l32 2M246 684l-32 2',B.c);
 if(bt=='pleat')b+=bp('M152 392Q128 560 112 752L128 764L146 754L164 768L182 756L200 770L218 756L236 768L254 754L272 764L288 752Q272 560 248 392z')+fold('M164 410Q150 580 146 752M176 410Q170 580 164 764M188 410Q184 580 182 754M200 410V766M212 410Q216 580 218 754M224 410Q230 580 236 764M236 410Q250 580 254 752',B.c)+`<path d="${wp('M117 722Q200 748 283 722')}" fill="none" stroke="${B.c2}" stroke-width="7"/>`;
 if(bt=='skirt')b+=bp('M152 392Q136 540 122 742Q200 766 278 742Q264 540 248 392z')+fold('M172 420Q158 600 156 746M200 440V750M228 420Q242 600 244 746',B.c);
 calm();b=wv(/slim|drop/.test(bt)?'':'wb',b);
 b+=cel('M151 386H249L250 404H150z',mix(B.c,B.c2,.0),{w:4});
 if(bt=='sarong')b+=cel('M232 392q18-10 26 6q16 30 10 62q-12 4-18-4q2-26-14-46z',B.c2,{w:4});
 if(B.pocket=='big')b+=both(()=>cel('M130 486l52 4l-2 74q-28 8-54-4z',B.c,{g:B,w:4,in:`<path d="M120 480h70v18h-70z" fill="${B.c2}"/>`})+`<path d="M128 500l54 4" stroke="${INK}" stroke-width="3"/>`);
 s+=b;

 /* ---- sleeves and hands ---- */
 const dX=-.42,dY=.907,nX=-.907,nY=-.42,SX=158,SY=224;
 const pt=(t,n)=>[SX+dX*t+nX*n,SY+dY*t+nY*n],ps=(t,n)=>pt(t,n).map(f1).join(' ');
 const arm=c=>cel(`M150 214Q${ps(20,20)} ${ps(60,17)}L${ps(196,11)}L${ps(196,-11)}L${ps(60,-16)}z`,c,{w:4,sh:sks});
 const hand=()=>`<path d="M${ps(192,10)}Q${ps(212,17)} ${ps(230,9)}Q${ps(240,2)} ${ps(232,-6)}L${ps(222,-8)}Q${ps(222,-18)} ${ps(210,-17)}Q${ps(200,-14)} ${ps(192,-10)}z" fill="${sk}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${ps(216,4)}L${ps(230,2)}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
 const sleeve=(g,kind,out)=>{const lin=out?g.c2:g.c;
  if(kind=='none'||!kind)return '';
  if(kind=='short')return cel(`M152 210Q${ps(6,26)} ${ps(40,30)}L${ps(82,30)}L${ps(78,-22)}L${ps(30,-22)}z`,g.c,{g})+fold(`M${ps(70,20)}L${ps(68,-14)}`,g.c);
  if(kind=='half')return cel(`M151 209Q${ps(6,28)} ${ps(50,33)}L${ps(122,42)}Q${ps(128,6)} ${ps(116,-34)}L${ps(30,-24)}z`,g.c,{g})+fold(`M${ps(60,14)}L${ps(112,26)}M${ps(56,-8)}L${ps(108,-12)}`,g.c);
  if(kind=='slim'){const e=out?22:17;return cel(`M150 210Q${ps(4,e+6)} ${ps(50,e+4)}L${ps(194,e)}L${ps(194,-e)}L${ps(40,-e-4)}z`,g.c,{g})+cel(`M${ps(184,e+2)}L${ps(202,e+2)}L${ps(202,-e-2)}L${ps(184,-e-2)}z`,g.c2,{w:4})+fold(`M${ps(96,e-6)}L${ps(104,-4)}M${ps(112,-e+4)}L${ps(118,2)}`,g.c)}
  const own=!wd;if(own)wind(320,14,4,g.f);const fin=h=>{if(own)calm();return h};
  const W=kind=='cloud'?[196,34,-62,300]:[176,34,-40,214];
  // wide kimono sleeve: hangs from the forearm, opening shows the lining
  const a=ps(W[0],W[1]),bb=[pt(W[0],W[1])[0]+10,pt(W[0],0)[1]+(W[3]-W[0])*.72],cc=ps(W[0]*.62,W[2]);
  const d=`M152 208Q${ps(10,30)} ${ps(60,30)}L${a}Q${f1(bb[0]-14)} ${f1((pt(W[0],W[1])[1]+bb[1])/2)} ${f1(bb[0])} ${f1(bb[1])}Q${f1(bb[0]+34)} ${f1(bb[1]+10)} ${f1(bb[0]+66)} ${f1(bb[1]-14)}L${cc}L${ps(44,-26)}z`;
  const lip=`M${a}Q${f1(bb[0]-14)} ${f1((pt(W[0],W[1])[1]+bb[1])/2)} ${f1(bb[0])} ${f1(bb[1])}Q${f1(bb[0]+16)} ${f1(bb[1]-20)} ${ps(W[0]+4,-4)}Q${ps(W[0]-2,18)} ${a}z`;
  return fin(cel(d,g.c,{g})+cel(lip,shade(lin),{dx:0,dy:8,w:4,sh:mix(shade(lin),'#000000',.35)})+fold(`M${ps(70,10)}Q${ps(120,-10)} ${f1(bb[0]+34)} ${f1(bb[1]-22)}M${ps(50,-12)}Q${ps(90,-26)} ${f1(bb[0]+54)} ${f1(bb[1]-30)}`,g.c))};
 const sl=()=>{let r=arm(sk);const outS=O.type!='none'?O.sleeve:'none';
  const wideOver=outS=='wide'||outS=='cloud'||T.sleeve=='wide';
  r+=hand();
  r+=sleeve(T,T.sleeve,false);
  return r};
 s+=both(sl);

 /* ---- top ---- */
 const tl={tunic:528,camp:426,tee:408,wrap:404,long:520,shirt:412,hoodie:430,vest:410}[T.type]||408;
 const loose=T.type=='tunic'||T.type=='camp',wx=loose?54:46,tw=T.type=='tunic'?84:T.type=='camp'?62:tl>450?62:T.type=='hoodie'?58:52;
 const body=`M146 214Q166 200 180 198Q200 216 220 198Q234 200 254 214Q258 268 ${200+wx} 326Q${200+wx} ${f1((330+tl)/2)} ${200+tw} ${tl}Q200 ${tl+12} ${200-tw} ${tl}Q${200-wx} ${f1((330+tl)/2)} ${200-wx} 326Q142 268 146 214z`;
 let t='';if(T.type=='tunic')wind(320,30,16,T.f);
 if(T.type=='vest'){t+=cel(body,mix(T.c,'#14151d',.75),{});const pl=(d,c)=>cel(d,c,{g:T,w:4});
  t+=both(()=>pl('M144 208L196 214L192 268L150 262z',T.c)+cel('M150 268L194 274L192 324L156 320z',T.c2,{w:4})+pl('M155 326L194 330L193 414L146 406z',T.c)+cel('M122 206Q142 190 170 204L160 236Q138 226 118 238z',T.c2,{w:4}));
  t+=`<path d="M196 226h8M195 246h10M195 290h10M195 308h10M195 350h10M195 372h10" stroke="#f3ead6" stroke-width="3.4" stroke-linecap="round"/>`}
 else{t+=cel(body,T.c,{g:T})+fold(`M160 330q14 8 26 4M240 330q-14 8-26 4M170 ${tl-34}q-4 14-8 26M232 ${tl-30}q4 12 6 22`,T.c);
  if(T.type=='tunic'){t+=fold('M178 330Q168 430 150 520M204 340V530M226 330Q238 430 250 520',T.c);calm()}
  if(loose)t+=`<path d="M180 198L200 238L220 198Q200 212 180 198z" fill="${sk}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
  if(T.type=='tunic')t+=`<path d="M178 197L200 240L222 197M200 240V282" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/><path d="M178 197L200 240L222 197M200 240V282" fill="none" stroke="${T.c2}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(T.type=='camp')t+=`<path d="M200 240V${tl+4}" stroke="${INK}" stroke-width="3.500"/>`+both(()=>cel('M178 194Q166 198 160 206L166 240L180 234L200 242z',T.c2,{w:4}))+`<g fill="${T.c2}" stroke="${INK}" stroke-width="2.500"><circle cx="208" cy="268" r="4.500"/><circle cx="208" cy="312" r="4.500"/><circle cx="208" cy="356" r="4.500"/></g>`;
  if(T.type=='tee'||T.type=='long')t+=`<path d="M178 199Q200 222 222 199" fill="none" stroke="${INK}" stroke-width="13"/><path d="M178 199Q200 222 222 199" fill="none" stroke="${T.c2}" stroke-width="6"/>`;
  if(T.type=='long')t+=both(()=>fold(`M154 420Q146 470 142 512`,T.c,3))+`<path d="M139 505Q200 520 261 505" fill="none" stroke="${T.c2}" stroke-width="5"/>`;
  if(T.type=='wrap')t+=`<path d="M176 198L216 300L250 346M224 198L190 262" fill="none" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/><path d="M176 198L216 300L250 346M224 198L190 262" fill="none" stroke="${T.c2}" stroke-width="9" stroke-linejoin="round"/>`+cel('M236 336l20 0l4 16l-20 4z',T.c2,{w:3.5})+cel('M244 350q14 26 6 50l-12-4q4-22-4-42z',T.c2,{w:3.5});
  if(T.type=='shirt')t+=`<path d="M200 222V${tl+4}" stroke="${INK}" stroke-width="3.5"/>`+both(()=>cel('M180 190L200 218L178 236L160 202z',T.c,{w:4}))+cel('M192 218h16l-3 16h-10zM195 234h10l8 74l-13 16l-13-16z',T.c2,{w:3.8})+`<g fill="${INK}"><circle cx="207" cy="346" r="3"/><circle cx="207" cy="376" r="3"/></g>`;
  if(T.type=='hoodie')t+=cel('M166 352H234L248 402H152z',T.c,{g:T,w:4})+`<path d="M190 212v44M210 212v38" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M190 212v44M210 212v38" stroke="${T.c2}" stroke-width="4" stroke-linecap="round"/><path d="M143 422Q200 440 257 422" stroke="${T.c2}" stroke-width="7" fill="none"/>`+(O.type=='none'?`<path d="M152 212Q176 236 200 232Q224 236 248 212Q236 196 222 194Q200 214 178 194Q164 196 152 212z" fill="${T.c}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><path d="M168 208Q184 222 200 220Q216 222 232 208" stroke="${T.c2}" stroke-width="5" fill="none"/>`:'')}
 calm();s+=T.type=='tunic'?wv('wt',t):t;

 /* ---- belt ---- */
 let bl='';
 const wrapO=O.type!='none'&&O.close=='wrap';
 const bx=wrapO?60:49;
 if(L.type=='obi')bl=cel(`M${200-bx} 312Q200 322 ${200+bx} 312L${200+bx+2} 378Q200 388 ${198-bx} 378z`,L.c,{g:L})+`<path d="M${200-bx} 345Q200 355 ${200+bx} 345" stroke="${INK}" stroke-width="11" fill="none"/><path d="M${200-bx} 345Q200 355 ${200+bx} 345" stroke="${L.c2}" stroke-width="5.5" fill="none"/>`+cel('M192 338h20v26h-20z',L.c2,{w:4});
 if(L.type=='rope')bl=`<path d="M${200-bx} 350Q200 362 ${200+bx} 350M218 358Q230 420 222 486M212 358Q208 410 200 456" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${200-bx} 350Q200 362 ${200+bx} 350M218 358Q230 420 222 486M212 358Q208 410 200 456" stroke="${L.c}" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M${200-bx} 350Q200 362 ${200+bx} 350M218 358Q230 420 222 486M212 358Q208 410 200 456" stroke="${INK}" stroke-width="6.5" stroke-dasharray="2 8" fill="none" opacity=".55"/>`+cel('M206 348h18v20h-18z',L.c2,{w:4});
 if(L.type=='sash')wind(370,46,8,L.f);
 if(L.type=='sash')bl=cel(`M${200-bx} 336Q200 348 ${200+bx} 336L${200+bx} 368Q200 380 ${200-bx} 368z`,L.c,{g:L})+cel('M168 360L190 362Q196 470 178 560L150 548Q172 460 168 360z',L.c,{g:L})+cel('M160 360L178 360Q172 430 146 490L126 476Q156 424 160 360z',L.c,{g:L})+cel('M160 344h34v28h-34z',L.c2,{w:4});
 calm();if(!wrapO)s+=bl;

 /* ---- outer: sleeves, front panels, collar ---- */
 if(O.type!='none'){
  const s0=s;s='';gust();s+=both(()=>sleeve(O,O.sleeve,true));
  const col=(d)=>(d=wp(d),`<path d="${d}" fill="none" stroke="${INK}" stroke-width="20" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${O.c2}" stroke-width="11" stroke-linejoin="round"/>`);
  if(O.close=='wrap'){
   const d=`M140 212Q162 200 178 196L200 262L222 196Q238 200 260 212Q264 280 254 340Q${f1(200+hw*.8)} ${f1((340+hemY)/2)} ${f1(200+hw)} ${hemY+crook}Q200 ${hemY+16} ${f1(200-hw)} ${hemY}Q${f1(200-hw*.8)} ${f1((340+hemY)/2)} 146 340Q136 280 140 212z`;
   s+=cel(d,O.c,{g:O})+fold(`M172 380Q${f1(200-hw*.5)} 500 ${f1(200-hw*.6)} ${hemY-8}M236 380Q${f1(200+hw*.5)} 500 ${f1(200+hw*.62)} ${hemY-4}`,O.c)+col(`M224 196L188 290M176 196L222 312L230 352L${f1(200+hw*.34)} ${hemY+6}`);calm();s+=bl;
  }else{
   const g0=O.type=='cape'?30:22;
   s+=both(i=>{const hy=hemY+(i==2?crook:0),h2=f1(200-hw-(O.type=='cape'?10:4)),gi=f1(200-g0-(hy-300)*(O.type=='breeze'?.16:.06));
    const d=`M178 194Q156 200 140 212Q130 290 ${f1(200-hw*.86)} ${f1(300+(hy-300)*.45)}L${h2} ${hy}Q${f1((+h2+gi)/2)} ${hy+14} ${gi} ${hy+2}Q${200-g0-6} ${f1((320+hy)/2)} ${200-g0} 320Q190 256 178 194z`;
    return cel(d,O.c,{g:O})+fold(`M152 330Q${f1(200-hw*.72)} ${f1(300+(hy-300)*.5)} ${f1(200-hw*.8)} ${hy-6}M166 380Q${f1(200-hw*.45)} ${f1(300+(hy-300)*.6)} ${f1(200-hw*.52)} ${hy}`,O.c)+col(`M178 194Q190 256 ${200-g0} 320Q${200-g0-6} ${f1((320+hy)/2)} ${gi} ${hy-1}`)});
   if(O.type=='cloak')s+=cel('M156 236L236 252L232 270L154 254z',O.c2,{w:4})+cel('M232 246l18 2l-2 22l-18-2z',O.c,{w:4});
   if(O.type=='cape')s+=both(()=>cel('M176 206Q148 196 126 216Q112 250 108 286Q140 262 176 268Q184 236 176 206z',O.c,{g:O}))+`<path d="M168 236Q200 262 232 236" stroke="${INK}" stroke-width="9" fill="none"/><path d="M168 236Q200 262 232 236" stroke="${O.c2}" stroke-width="4.5" fill="none"/><circle cx="168" cy="236" r="8" fill="${O.c2}" stroke="${INK}" stroke-width="4"/><circle cx="232" cy="236" r="8" fill="${O.c2}" stroke="${INK}" stroke-width="4"/>`;
  }
  if(O.type=='cape'&&!hoodUp)s+=both(()=>cel('M182 218L148 206Q144 176 152 158L176 176z',O.c,{g:O,w:4.2}));
  calm();s=s0+wv('wa',s);
 }
 s+='</g>';

 /* ---- head ---- */
 let h='';
 if(!hoodUp||st==3)h+='';
 h+=both(()=>`<path d="M154 126q-14-4-13 12q2 18 16 20z" fill="${sk}" stroke="${INK}" stroke-width="4"/>`);
 h+=cel('M152 96Q150 150 168 170Q186 190 200 191Q214 190 232 170Q250 150 248 96Q244 56 200 54Q156 56 152 96z',sk,{w:4.4,dx:-6,dy:-3,sh:mix(sk,'#b0405a',.2),in:`<path d="M150 60h100v44q-50 26-100 2z" fill="${mix(sk,'#b0405a',.3)}" opacity=".8"/>`});
 // eyes
 const eye=(cx,wink)=>{const id=u+'e'+cx;defs+=`<clipPath id="${id}"><path d="M${cx-15} 132Q${cx-12} 119 ${cx+1} 118Q${cx+14} 119 ${cx+14} 133Q${cx+12} 149 ${cx} 150Q${cx-12} 149 ${cx-15} 132z"/></clipPath>`;
  return `<g clip-path="url(#${id})"><path d="M${cx-20} 110h40v44h-40z" fill="#fff"/><path d="M${cx-20} 112h40v11h-40z" fill="#b9c3e6"/><ellipse cx="${cx}" cy="134" rx="10.5" ry="15.5" fill="${ey}"/><path d="M${cx-12} 116h24v15q-12 6-24 0z" fill="${mix(ey,INK,.62)}"/><ellipse cx="${cx}" cy="134" rx="4.4" ry="7" fill="${INK}"/><path d="M${cx-7} 143q7 6 14 0q-2 7-7 7t-7-7z" fill="${mix(ey,'#ffffff',.5)}"/></g><circle cx="${cx-4}" cy="126" r="4.6" fill="#fff"/><circle cx="${cx+5}" cy="141" r="2.2" fill="#fff"/>`};
 h+=eye(177)+eye(223);
 const dork=av.face==2,cool=av.face==0;
 h+=both(i=>`<path d="M159 ${cool?129:131}Q163 ${cool?119:115} 178 ${cool?117:115}Q190 116 193 125" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M160 130l-7-3M162 124l-6-5" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M170 151.500q7 2 14 0" stroke="${mix(sk,INK,.55)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
 const by=[[108,113,107,113],[106,102,106,102],[110,111,97,95]][av.face]||[108,112,108,112];
 h+=`<g stroke="${mix(hr,INK,.55)}" stroke-width="4.6" stroke-linecap="round" fill="none"><path d="M162 ${by[0]}Q174 ${by[0]-6} 189 ${by[1]}"/><path d="M238 ${by[2]}Q226 ${by[2]-6} 211 ${by[3]}"/></g>`;
 h+=`<path d="M199 154l3 3l-3 2" stroke="${mix(sk,INK,.6)}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 if(av.face==0)h+=`<path d="M190 170Q200 173 211 167" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
 if(av.face==1)h+=`<path d="M184 165Q200 169 216 165Q213 181 200 181T184 165z" fill="#8c2436" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M187 167Q200 170 213 167L211 171Q200 173 189 171z" fill="#fff"/>`;
 if(dork)h+=`<path d="M186 169Q191 164 196 169T206 169T216 168" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M200 170q1 10 6 9t5-9z" fill="#e8708a" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>`;
 h+=both(()=>`<path d="M160 156l5-5M167 158l5-5" stroke="#e2607a" stroke-width="2.6" stroke-linecap="round" opacity=".65"/>`);
 const ex=av.extra;
 if(ex==2)h+=`<g fill="${mix(sk,'#7a3b1c',.55)}"><circle cx="166" cy="157" r="1.9"/><circle cx="173" cy="161" r="1.9"/><circle cx="180" cy="157" r="1.9"/><circle cx="220" cy="157" r="1.9"/><circle cx="227" cy="161" r="1.9"/><circle cx="234" cy="157" r="1.9"/></g>`;
 if(ex==3)h+=`<g transform="rotate(-14 229 162)"><rect x="216" y="156" width="27" height="11" rx="5" fill="#f3d9b0" stroke="${INK}" stroke-width="2.8"/><path d="M225 156v11M234 156v11" stroke="${INK}" stroke-width="1.8"/></g>`;
 if(ex==1)h+=`<g fill="#ffffff22" stroke="${INK}" stroke-width="4.4"><circle cx="176" cy="134" r="22"/><circle cx="224" cy="134" r="22"/><path d="M198 131q2-3 4 0M154 130l-8-4M246 130l8-4" fill="none"/></g><path d="M163 128l9-9M211 128l9-9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>`;
 // front hair
 const HL=`<path d="M160 72Q180 58 206 62" stroke="${mix(hr,'#ffffff',.5)}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/><path d="M218 66l10 5" stroke="${mix(hr,'#ffffff',.5)}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`;
 const caps={
  short:'M146 126Q132 96 142 70Q132 70 126 76Q134 46 164 38Q160 30 152 28Q184 14 214 28Q222 22 232 22Q230 30 226 34Q262 44 268 76Q262 72 258 72Q268 100 254 126Q252 108 244 94Q242 108 232 118Q230 100 220 90Q214 110 196 120Q200 102 194 92Q184 110 168 116Q172 104 168 94Q152 106 146 126z',
  soft:'M142 142Q128 92 146 62Q166 32 200 32Q236 32 254 62Q272 92 258 142Q250 124 248 98Q240 92 236 84Q236 106 226 118Q222 98 212 86Q208 108 190 118Q194 100 188 88Q178 108 162 116Q164 102 160 92Q152 104 152 116Q150 130 142 142z',
  part:'M140 158Q124 100 144 64Q164 32 202 32Q240 32 256 64Q276 100 260 158Q250 140 250 112Q232 104 214 70Q206 92 178 106Q162 114 152 112Q152 140 140 158z'};
 const wh=[caps.short,caps.soft,caps.part,caps.soft,caps.part,caps.soft,caps.short][st]||caps.soft;
 h+=H(wh,{in:HL,dx:-5,dy:-7});
 if(st==0)h+=`<path d="M196 30Q204 12 222 10Q214 20 214 30" fill="${hr}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
 if(st==2||st==4||(hoodUp&&st==1))h+=both(()=>H('M150 104Q138 150 142 206Q146 218 152 226Q156 170 160 116z',{dx:-3,dy:0}));
 if(st==3)h+=both(()=>`<path d="M136 92l18 -6l6 22l-18 6z" fill="#ff5a1f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
 if(st==5)h+=`<path d="M226 38l20 8l-8 20l-20 -10z" fill="#ff5a1f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
 if(hoodUp){h+=`<path d="M136 214Q118 156 126 112Q138 44 200 40Q262 44 274 112Q282 156 264 214" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M136 214Q118 156 126 112Q138 44 200 40Q262 44 274 112Q282 156 264 214" fill="none" stroke="${hc.c}" stroke-width="16" stroke-linecap="round"/><path d="M140 208Q126 156 133 114Q144 52 200 48Q256 52 267 114Q274 156 260 208" fill="none" stroke="${hc.c2}" stroke-width="4" stroke-linecap="round"/>`}
 if(ex==4)h+=(hoodUp?'':`<path d="M140 128Q134 22 200 20Q266 22 260 128" fill="none" stroke="${INK}" stroke-width="15"/><path d="M140 128Q134 22 200 20Q266 22 260 128" fill="none" stroke="#f3ead6" stroke-width="7"/>`)+both(()=>cel('M130 112q-14 0-14 26t14 26h16v-52z','#ff5a1f',{w:4.4}));
 if(ex==5&&!hoodUp)h+=cel('M80 78Q140 46 200 46T320 78Q318 98 262 92Q200 82 138 92Q82 98 80 78z'.replace('T320 78','Q260 46 320 78'),'#e3bd6a',{w:4.4,in:'<path d="M100 84Q200 52 300 84M120 74Q200 44 280 74" fill="none" stroke="#9a6d2c" stroke-width="2.4"/>'})+cel('M142 68Q140 2 200 0Q260 2 258 68Q200 48 142 68z','#e3bd6a',{w:4.4,in:'<path d="M150 40Q200 22 250 40M158 22Q200 8 242 22" fill="none" stroke="#9a6d2c" stroke-width="2.4"/>'})+cel('M141 50Q200 30 259 50L258 70Q200 48 142 70z','#c2372e',{w:4});
 if(ex==6)h+=`<g transform="translate(248 88)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round">${[0,72,144,216,288].map(a=>`<path d="M0 0Q-13 -9 -10 -21Q0 -30 10 -21Q13 -9 0 0z" transform="rotate(${a})" fill="#ff8168"/>`).join('')}<circle r="6" fill="#ffd45c"/></g>`;
 if(form)h=`<path d="M160 104Q158 160 184 182Q200 192 216 182Q242 160 240 104Q236 62 200 62T160 104z" fill="${sk}" stroke="${INK}" stroke-width="4"/>`.replace('Q236 62 200 62T160 104z','Q236 62 200 62Q164 62 160 104z')+(hoodUp?`<path d="M136 214Q118 156 126 112Q138 44 200 40Q262 44 274 112Q282 156 264 214" fill="none" stroke="${INK}" stroke-width="25" stroke-linecap="round"/><path d="M136 214Q118 156 126 112Q138 44 200 40Q262 44 274 112Q282 156 264 214" fill="none" stroke="${hc.c}" stroke-width="16" stroke-linecap="round"/><path d="M140 208Q126 156 133 114Q144 52 200 48Q256 52 267 114Q274 156 260 208" fill="none" stroke="${hc.c2}" stroke-width="4" stroke-linecap="round"/>`:'');
 s+=h;
 const vb=o.crop=='face'?'92 6 216 216':o.vb||'-24 -6 462 838';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${o.w?` width="${o.w}" height="${o.h}"`:''} role="img" aria-label="${o.label||'Character'}"><defs>${defs}</defs>${s}</svg>`;
}
const cname=c=>{const f=COLORS.find(x=>x[0]==c);return f?f[1]:c};
const lab=(arr,k)=>(arr.find(x=>x[0]==k)||[,k])[1];
function spec(fit){ // plain lines the tailor can read
 const out=[];for(const k of ['outer','top','bottom','belt']){const g=Object.assign({},FIT0[k],(fit||{})[k]||{});if(g.type=='none')continue;
  const bits=[];
  if(k=='outer'){bits.push(lab(P.outer.opts.len,g.len).toLowerCase()+' length');bits.push(g.sleeve=='none'?'no sleeves':lab(P.outer.opts.sleeve,g.sleeve).toLowerCase()+' sleeves');if(g.hood!='none')bits.push(g.hood=='ears'?'hood with ears':'hood');bits.push(g.close=='wrap'?'wraps closed':'worn open')}
  if(k=='top')bits.push(({slim:'long',half:'loose elbow'}[g.sleeve]||g.sleeve)+' sleeves');
  if(k=='top'&&g.type=='hoodie'&&g.hood=='ears')bits.push('ears on the hood');
  if(k=='bottom'&&g.type=='drop')bits.push('drop-crotch cut');
  if(k=='bottom'&&g.type=='pleat')bits.push('wide pants that read as a skirt');
  if(k=='bottom'&&g.pocket=='big')bits.push('big pockets');
  let col=g.p=='pic'?'':cname(g.c);if(g.c2&&!(k=='belt'&&g.c2==g.c))col+=(col?', ':'')+(P[k].two.toLowerCase())+' '+cname(g.c2);
  const pr=g.p=='pic'?'print from my picture':g.p!='plain'?lab(PRINTS,g.p).toLowerCase()+' print in '+cname(g.pc):'';
  out.push({k:P[k].label,n:lab(P[k].types,g.type),d:[g.f.toLowerCase(),col,pr,...bits].filter(Boolean).join(', '),c:g.p=='pic'?g.c2:g.c,c2:g.c2})}
 return out}
/* Breeze: a simple guide to how cool a look feels in the heat. Loose, thin and light scores high. */
const AIRY={'Linen':0,'Cotton gauze':0,'Viscose':.2,'Cotton':.3,'Hemp':.3,'Silk':.4,'Cotton jersey':.8};
function heat(f){let h=0;const o=f.outer,t=f.top,b=f.bottom,dk=c=>lum(c)<.22?1:0;
 if(o.type!='none')h+=.5+(AIRY[o.f]||0)+(o.close=='wrap'?.5:0)+(o.hood=='up'||o.hood=='ears'?.5:0)+(o.sleeve=='slim'?.4:0)+(o.len=='ankle'?.2:0)+dk(o.c)*.4;
 h+=({hoodie:1.3,vest:.6}[t.type]||0)+(AIRY[t.f]||0)+(t.sleeve=='slim'?.6:0)+(t.type=='hoodie'&&t.hood!='down'?.4:0)+dk(t.c)*.3;
 h+=(b.type=='slim'?.7:0)+(AIRY[b.f]||0)+dk(b.c)*.3+(f.belt.type=='obi'?.4:0);return h}
const full=f=>{const r={};for(const k in FIT0)r[k]=Object.assign({},FIT0[k],(f||{})[k]||{});return r};
function breeze(fit){const f=full(fit);return Math.max(1,Math.min(5,Math.round(5.3-heat(f))))}
const COOL=[['outer','f','Linen','outer in linen'],['outer','f','Cotton gauze','outer in cotton gauze'],['outer','close','open','worn open'],['outer','hood','down','hood down'],['outer','sleeve','wide','wide sleeves'],['top','type','tunic','loose tunic instead of a hoodie'],['top','sleeve','half','loose elbow sleeves'],['top','hood','down','hood down'],['top','f','Linen','top in linen'],['bottom','type','flow','flow pants'],['bottom','f','Linen','bottom in linen'],['belt','type','sash','light sash instead of the wide belt']];
function cooler(fit){const f=full(fit),h0=heat(f);let best=null;for(const [k,a,v,t] of COOL){if(f[k].type=='none'||f[k][a]==v)continue;if(k=='belt'&&f.belt.type!='obi')continue;const g=JSON.parse(JSON.stringify(f));g[k][a]=v;const d=h0-heat(g),w=d-(a=='type'?9:0);if(d>.05&&(!best||w>best.w+.001))best={w,cfg:g,t,swap:a=='type'}}return best} // swapping the garment itself is the last resort
window.Doll={breeze,cooler,AV,COLORS,PRINTS,FABRICS,P,FIT0,PLANS,draw,spec,mix};
})();
