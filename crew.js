(()=>{
/* ---- EDIT HERE: one object per crew member. Add photo:'img/name.jpg' to use a real photo. ---- */
const CREW=[
 {name:'Name Surname',role:'Conference chair',bio:'Sets the course for the whole conference and speaks for the crew.'},
 {name:'Name Surname',role:'Vice chair',bio:'Keeps every team on schedule and steps in wherever the crew needs a hand.'},
 {name:'Name Surname',role:'Head of workshops',bio:'Plans the prep workshops and finds the instructors.'},
 {name:'Name Surname',role:'Head of events',bio:'Runs the six events inside the conference.'},
 {name:'Name Surname',role:'Head of sponsors',bio:'Talks to companies and keeps partners on board.'},
 {name:'Name Surname',role:'Head of media',bio:'Designs, posts and films everything the crew does.'},
 {name:'Name Surname',role:'Head of logistics',bio:'Halls, schedules and the registration desk.'},
 {name:'Name Surname',role:'Head of volunteers',bio:'Recruits and trains the students who make the days run.'}
];

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>t*t*(3-2*t);
const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(c,r)=>(B[(r&3)*4+(c&3)]+.5)/16;
const rgb=(r,g,b)=>(255<<24)|(b<<16)|(g<<8)|r,BONE=rgb(233,216,172),BLOOD=rgb(194,69,44),NIGHT=rgb(18,33,35);
const main=document.getElementById('crew'),intro=document.querySelector('.intro'),end=document.getElementById('end');
const cv=document.getElementById('chain'),ctx=cv.getContext('2d');
let W,H,img,buf,raf=0;

/* ---- pointer: dots scatter around it, then spring home (same physics as the home page) ---- */
const m={x:-1e4,y:-1e4,vx:0,vy:0};
function point(x,y){if(m.x>-1e3){m.vx=clamp(x-m.x,-60,60);m.vy=clamp(y-m.y,-60,60)}m.x=x;m.y=y;req()}
addEventListener('pointermove',e=>point(e.clientX,e.clientY),{passive:true});
addEventListener('pointerdown',e=>point(e.clientX,e.clientY),{passive:true});
addEventListener('touchmove',e=>point(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
const leave=()=>{m.x=m.y=-1e4;req()};
addEventListener('touchend',leave);document.addEventListener('mouseleave',leave);
let n=0;
function mk(){const a=Math.sin(++n*12.9898)*43758.5453,r=a-Math.floor(a),t=r*6283;return{r,nx:Math.cos(t),ny:Math.sin(t),ox:0,oy:0,vx:0,vy:0}}
function push(q,x,y,px,py,R,spd){
 const dx=x+q.ox-px,dy=y+q.oy-py,d2=dx*dx+dy*dy;
 if(d2<R*R){const d=Math.sqrt(d2)||1,f=1-d/R,p=f*(1.1+spd*2.2);
  q.vx+=dx/d*p*q.r+q.nx*f*2.6+m.vx*f*.09*q.r;q.vy+=dy/d*p*q.r+q.ny*f*2.6+m.vy*f*.09*q.r}
 q.vx=(q.vx-q.ox*.035)*.84;q.vy=(q.vy-q.oy*.035)*.84;q.ox+=q.vx;q.oy+=q.vy;
 return Math.abs(q.ox)+Math.abs(q.oy)+Math.abs(q.vx)+Math.abs(q.vy);
}
const speed=()=>Math.min(1,Math.hypot(m.vx,m.vy)/30);

/* ---- crew cards: every portrait is a cloud of dots ---- */
function portrait(i){
 const w=292,h=150,hy=62+(i%3)*3,rx=32+(i%4)*2,out=[];
 for(let y=0,r=0;y<h;y+=4,r++)for(let x=0,q=0;x<w;x+=4,q++){
  const a=(x-w/2)/rx,b=(y-hy)/42,s=(x-w/2)/82,t=(y-h-4)/62,hd=a*a+b*b,bd=s*s+t*t;
  if(hd>1&&bd>1)continue;
  if(1-Math.sqrt(hd<=1?hd:bd)*.7+(w/2-x)*.0016<=bay(q,r))continue;
  out.push({x,y,s:4,col:hd<=1&&y<hy-14+Math.sin(x/9)*2?BLOOD:BONE});
 }
 return out;
}
/* a real photo becomes dots too, keeping its own colours */
function fromPhoto(src,done,fail){
 const im=new Image();
 im.onload=()=>{try{
  const t=document.createElement('canvas');t.width=292;t.height=150;const g=t.getContext('2d');
  const k=Math.max(292/im.width,150/im.height),w=im.width*k,h=im.height*k;
  g.drawImage(im,(292-w)/2,(150-h)*.3,w,h);
  const d=g.getImageData(0,0,292,150).data,out=[];
  for(let y=0,r=0;y<150;y+=3,r++)for(let x=0,q=0;x<292;x+=3,q++){
   const i=((y+1)*292+x+1)*4,R=d[i],G=d[i+1],Bl=d[i+2];
   if(clamp((.3*R+.59*G+.11*Bl)/255*1.6,0,1)>bay(q,r))out.push({x,y,s:3,col:rgb(R,G,Bl)});
  }
  done(out);
 }catch(e){fail()}};
 im.onerror=fail;im.src=src;
}
const cards=[];
CREW.forEach((p,i)=>{
 const a=document.createElement('article');a.className='card '+(i%2?'r':'l');
 a.innerHTML='<div class="sheet"><h2></h2><p class="role"></p><p class="bio"></p></div>';
 const sh=a.firstChild,pic=Object.assign(document.createElement('canvas'),{width:292,height:150,className:'pt'});
 pic.setAttribute('role','img');pic.setAttribute('aria-label','Portrait of '+p.name);
 const g=pic.getContext('2d'),im=g.createImageData(292,150),c={cv:pic,g,im,buf:new Uint32Array(im.data.buffer),dots:[],t0:0,en:0,drawn:false,dead:false};
 const set=d=>{c.dots=d.map(o=>Object.assign(o,mk()));req()};
 /* if a photo can't be read as dots (e.g. page opened straight from disk), show it as a normal picture */
 if(p.photo)fromPhoto(p.photo,set,()=>{c.dead=true;pic.replaceWith(Object.assign(new Image(),{src:p.photo,alt:p.name,className:'pt'}))});
 else set(portrait(i));
 sh.prepend(pic);
 sh.querySelector('h2').textContent=p.name;sh.querySelector('.role').textContent=p.role;sh.querySelector('.bio').textContent=p.bio;
 main.appendChild(a);cards.push(c);
});
function card(c,now){
 if(c.dead||!c.dots.length)return false;
 const r=c.cv.getBoundingClientRect();
 if(r.bottom<0||r.top>H)return false;
 if(!c.t0){if(r.top>H*.92)return false;c.t0=now}
 const it=reduce?1:clamp((now-c.t0)/1100,0,1),sc=292/(r.width-8);
 const near=!reduce&&m.x>r.left-40&&m.x<r.right+40&&m.y>r.top-40&&m.y<r.bottom+40;
 if(it>=1&&!near&&c.en<.15&&c.drawn)return false;
 const px=(m.x-r.left-4)*sc,py=(m.y-r.top-4)*sc,spd=speed();let en=0;
 c.buf.fill(NIGHT);
 for(const q of c.dots){
  let x=q.x,y=q.y;
  if(it<1){const e=smooth(clamp((it-q.r*.45)/.55,0,1)),far=(1-e)*(60+q.r*160);x+=q.nx*far;y+=q.ny*far}
  if(!reduce&&(near||c.en>=.15))en=Math.max(en,push(q,x,y,px,py,46,spd));
  const X=Math.floor(x+q.ox+.5),Y=Math.floor(y+q.oy+.5),s=q.s;
  if(X<0||Y<0||X>292-s||Y>150-s)continue;
  for(let a=0;a<s;a++){const o=(Y+a)*292+X;for(let b=0;b<s;b++)c.buf[o+b]=q.col}
 }
 c.g.putImageData(c.im,0,0);c.en=en;c.drawn=true;
 return it<1||en>.15||near;
}

/* ---- chain: the home page's dotted links, hanging down the page and reacting to the pointer ---- */
let pitch,cs,cx,span,CH=[],t0=0,lastSy=-1;
function tpl(face){
 const hw=face?.9:.3,L=1.42,w=Math.ceil(hw*pitch/cs),h=Math.ceil(L*pitch/cs),out=[];
 for(let r=0;r<h;r++)for(let q=0;q<w;q++){
  const u=(r+.5)/h*L-L/2,v=(q+.5)/w*hw-hw/2,d=Math.hypot(Math.max(Math.abs(u)-(L-hw)/2,0),v);
  const k=face?(d-(hw/2-.105))/.105:d/(hw/2)*.98;
  if(Math.abs(k)>1)continue;
  const nz=Math.sqrt(1-k*k),lit=clamp(1-Math.abs(k+(v<0?.35:-.35)*(face&&Math.abs(v)<.2?-1:1))*1.1,0,1);
  if(clamp(1.05-lit*.8*nz,.2,1)>bay(q,r))out.push({du:(r-h/2)*cs,dv:(q-w/2)*cs});
 }
 return out;
}
function build(){
 W=cv.width=cv.clientWidth;H=cv.height=cv.clientHeight;img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);
 pitch=W<700?64:88;cs=Math.max(3,Math.round(pitch*.034));cx=W<700?26:Math.round(W/2);
 const L=2*Math.ceil((H+4*pitch)/(2*pitch)),f=tpl(true),e=tpl(false);span=L*pitch;CH=[];
 for(let j=0;j<L;j++)for(const d of j&1?e:f)CH.push(Object.assign({j,du:d.du,dv:d.dv},mk()));
 t0=0;req();
}
function chain(now){
 if(!t0)t0=now;
 buf.fill(0);
 const sy=scrollY,top=Math.max(intro.getBoundingClientRect().bottom-20,0),bot=Math.min(end.getBoundingClientRect().top+6,H);
 const it=reduce?1:clamp((now-t0)/1500,0,1),R=Math.min(170,Math.min(W,H)*.22),spd=speed();let en=0;
 if(bot>top)for(const q of CH){
  let y=((q.j*pitch-sy)%span+span)%span-2*pitch+q.du,x=cx+q.dv;
  if(y<top||y>bot-cs){q.ox=q.oy=q.vx=q.vy=0;continue}
  if(it<1){const e=smooth(clamp((it-q.r*.45)/.55,0,1)),far=(1-e)*(160+q.r*420);x+=q.nx*far;y+=q.ny*far}
  if(!reduce)en=Math.max(en,push(q,x,y,m.x,m.y,R,spd));
  const px=Math.floor(x+q.ox+.5),py=Math.floor(y+q.oy+.5);
  if(px<0||py<0||px>W-cs||py>H-cs)continue;
  for(let a=0;a<cs;a++){const o=(py+a)*W+px;for(let b=0;b<cs;b++)buf[o+b]=BONE}
 }
 ctx.putImageData(img,0,0);
 return it<1||en>.15||sy!==lastSy;
}

/* ---- one loop: runs only while something is moving ---- */
function tick(now){
 raf=0;let busy=chain(now);
 for(const c of cards)busy=card(c,now)||busy;
 lastSy=scrollY;m.vx*=.85;m.vy*=.85;
 if(busy)raf=requestAnimationFrame(tick);
}
function req(){if(!raf)raf=requestAnimationFrame(tick)}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',()=>{clearTimeout(build.t);build.t=setTimeout(build,150)});
addEventListener('load',req);
if(document.fonts)document.fonts.ready.then(req);
build();

/* ---- navbar menu (phones) ---- */
const nav=document.querySelector('nav'),bg=document.querySelector('.burger');
bg.onclick=()=>bg.setAttribute('aria-expanded',nav.classList.toggle('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'){nav.classList.remove('open');bg.setAttribute('aria-expanded',false)}});
})();