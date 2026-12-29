// The only file where phone and computer differ in how you play. Both get the same buttons on the right.
// Phone: thumb stick, drag to look, halves of the screen for gas and brake. Computer: W A S D, and the mouse clicks the buttons.
export const PHONE=/[?#&]phone/.test(location.search+location.hash)||/\/phone\/(index\.html)?$/.test(location.pathname)||(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches);
export const pad={x:0,y:0,m:0};
export function touchControls({P,G,look,aimScale,act,tap,pick,buyRow,armed,near,work,next,foes}){
 const $=i=>document.getElementById(i),key=(t,c)=>dispatchEvent(new KeyboardEvent(t,{code:c,cancelable:true}));
 document.body.classList.add(PHONE?'phone':'pc');const box=document.createElement('div');box.id='tc';document.body.insertBefore(box,$('fade'));
 const stick=document.createElement('div');stick.id='stick';stick.innerHTML='<i></i>';if(PHONE)box.append(stick);
 const B={},btn=(id,label,code)=>{const b=document.createElement('div');b.id='b-'+id;b.className='tb';b.textContent=label;b.dataset.k=code;box.append(b);B[id]=b};
 if(PHONE)for(const[id,t,k]of[['zg','Gas','KeyW'],['zb','Brake','KeyS']]){const z=document.createElement('div');z.id=id;z.className='zone';z.innerHTML='<span>'+t+'</span>';z.dataset.k=k;box.insertBefore(z,stick);B[id]=z}
 btn('enter','Enter','Enter');btn('gun','Gun','KeyF');btn('smash','Hold to smash','KeyE');btn('jump','Jump','Space');
 btn('shoot','Shoot','Space');btn('away','Put away','KeyF');btn('swap','Swap gun','KeyQ');btn('in','Zoom in','KeyW');btn('out','Zoom out','KeyS');
 btn('exit','Get out','Enter');btn('drift','Hand brake','Space');btn('horn','Horn','KeyE');btn('taxi','Taxi job','KeyT');btn('cam','Camera','KeyC');btn('pause','Pause','Escape');
 const held=new Map();let sid=null,ox=0,oy=0;
 const setPad=(x,y)=>{const m=Math.hypot(x,y);pad.m=m<.14?0:Math.min(1,m);const k=m>1?1/m:1;pad.x=pad.m?x*k:0;pad.y=pad.m?-y*k:0;stick.firstChild.style.transform=`translate(${x*k*42}px,${y*k*42}px)`};
 const drop=id=>{const h=held.get(id);if(!h)return;held.delete(id);if(h.b&&![...held.values()].some(o=>o.k===h.k))key('keyup',h.k);h.b?.classList.remove('on');if(id===sid){sid=null;setPad(0,0);stick.style.left=stick.style.top=''}};
 if(!PHONE){ // a click on a button presses it; with the gun up, a click anywhere shoots
  box.addEventListener('mousedown',e=>{if(e.button)return;e.preventDefault();if(G.talk){next();return}const b=e.target.closest('.tb')||(P.aim&&!P.car?B.shoot:null);if(!b)return;drop('m');held.set('m',{b,k:b.dataset.k});b.classList.add('on');key('keydown',b.dataset.k)});addEventListener('mouseup',()=>drop('m'))}
 if(PHONE)box.addEventListener('touchstart',e=>{e.preventDefault();if(G.talk){next();return}for(const t of e.changedTouches){const b=t.target.closest?.('.tb');if(b){held.set(t.identifier,{b,k:b.dataset.k,x:t.clientX,y:t.clientY,look:b.id==='b-shoot'});b.classList.add('on');key('keydown',b.dataset.k);continue}
  // driving: top half of the screen is gas, bottom half is brake, and the bottom left is the steering stick
  const left=t.clientX<innerWidth*.42;if(P.car&&!(left&&t.clientY>innerHeight*.4)){const z=B[t.clientY<innerHeight/2?'zg':'zb'];held.set(t.identifier,{b:z,k:z.dataset.k,zone:1});z.classList.add('on');key('keydown',z.dataset.k);continue}
  if(left&&sid===null){sid=t.identifier;ox=t.clientX;oy=t.clientY;held.set(sid,{});stick.style.left=ox+'px';stick.style.top=oy+'px'}else held.set(t.identifier,{x:t.clientX,y:t.clientY,look:1})}},{passive:false});
 if(PHONE)box.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===sid){setPad((t.clientX-ox)/48,(t.clientY-oy)/48);continue}const h=held.get(t.identifier);if(h?.zone){const z=B[t.clientY<innerHeight/2?'zg':'zb'];if(z!==h.b){h.b.classList.remove('on');const o=h.k;h.b=z;h.k=z.dataset.k;if(![...held.values()].some(q=>q.k===o))key('keyup',o);z.classList.add('on');key('keydown',h.k)}continue}if(!h?.look)continue;const z=aimScale();look.y-=(t.clientX-h.x)*.0062*z;look.p=Math.max(P.aim?-.9:-.35,Math.min(1.1,look.p+(t.clientY-h.y)*.0045*z));look.idle=0;h.x=t.clientX;h.y=t.clientY}},{passive:false});
 if(PHONE)for(const n of['touchend','touchcancel'])box.addEventListener(n,e=>{e.preventDefault();for(const t of e.changedTouches)drop(t.identifier)},{passive:false});
 const release=()=>{for(const id of[...held.keys()])drop(id)};addEventListener('blur',release);addEventListener('tc-release',release);
 $('mini').addEventListener('click',()=>{key('keydown','KeyM');key('keyup','KeyM')});
 $('shop').addEventListener('touchstart',e=>{e.stopPropagation()},{passive:true});$('shop').addEventListener('click',e=>{const r=e.target.closest('[data-i]');if(r)buyRow(+r.dataset.i)});
 $('mapc').addEventListener('click',e=>{const r=e.target.getBoundingClientRect();pick(e.clientX-r.left,e.clientY-r.top)});
 const x=document.createElement('button');x.id='mapx';x.textContent='Close';x.onclick=()=>key('keydown','KeyM');$('map').append(x);
 for(const n of['gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>e.preventDefault());
 if(PHONE)$('go').addEventListener('click',()=>{const d=document.documentElement;d.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(G.started&&!G.paused)key('keydown','Escape')}});
 const show=(id,on)=>{const b=B[id];if(b&&b.on!==on){b.on=on;b.style.display=on?'flex':'none'}};
 return function update(){const c=!!P.car,a=!!P.aim&&!c,s=!!P.scope,busy=!!act(),free=!c&&!a&&!busy,n=free&&!!near(),w=free&&!n&&!!work(),taxi=c&&P.car.k==='taxi';
  document.body.classList.toggle('driving',c);show('zg',c);show('zb',c);show('exit',c&&!busy);show('drift',c);show('horn',c&&!taxi);show('taxi',taxi);
  show('enter',n);show('smash',w);const fight=foes()>0;B.enter.classList.toggle('alt',fight&&armed());show('gun',free&&(!n||fight)&&!w&&armed());show('jump',free);
  if(!PHONE)box.style.cursor=a?'crosshair':'';show('shoot',a);show('away',a);show('swap',a&&!s&&P.guns&&Object.keys(P.guns).length>1);show('in',s);show('out',s);show('cam',!a);show('pause',true);
  for(const[id,h]of held)if(h.b&&h.b.on===false)drop(id)}}
