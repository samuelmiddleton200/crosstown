// Police driving during a chase. They follow the streets like traffic: legal directions, a lane, room to brake.
// They may run red lights, use the other side of the road and climb the curb when traffic blocks them, but they
// steer around other cars and always stop for people.
import*as W from'./world.js';
const{clamp,NODES,along,lanes,laneOff,insAt,project,nearestEdge,sight,pushOut,axisOf,light}=W;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),hyp=Math.hypot;
export function makeCops({G,P,V,PED,focus,TOP,ringR,circles,drive}){
 const headOf=(e,d,S)=>{const q=along(e,d,S,0);return Math.atan2(q[2],q[3])};
 // shortest legal drive as a list of streets and directions
 function plan(v,tx,tz){const A=nearestEdge(v.x,v.z,4),B=nearestEdge(tx,tz,4);if(!A||!B)return null;const dist=new Map(),prev=new Map(),open=[],h=n=>hyp(n.x-tx,n.z-tz);let best=1e9,end=null;
  const push=(n,g,p)=>{if(g<(dist.get(n)??1e9)){dist.set(n,g);prev.set(n,p);open.push([g+h(n),n])}},exit=(e,d)=>NODES[d>0?e.b:e.a],enter=(e,d)=>NODES[d>0?e.a:e.b];
  for(const d of A.e.ow?[1]:[1,-1]){const S=d>0?A.s:A.e.len-A.s,off=Math.abs(wrap(headOf(A.e,d,S)-v.h)),pen=off>2?70:off>1.2?20:0;if(A.e===B.e){const SB=d>0?B.s:B.e.len-B.s;if(SB>S-2&&SB-S+pen<best){best=SB-S+pen;end=[{e:A.e,d}]}}push(exit(A.e,d),A.e.len-S+pen,{e:A.e,d})}
  const goals=(B.e.ow?[1]:[1,-1]).map(d=>({d,n:enter(B.e,d),c:d>0?B.s:B.e.len-B.s}));
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const[f,n]=open.splice(bi,1)[0];if(f>=best)break;const gn=dist.get(n);if(f>gn+h(n)+.01)continue;
   for(const q of goals)if(q.n===n&&gn+q.c<best){const L=[{e:B.e,d:q.d}];for(let m=n;m;){const p=prev.get(m);if(!p)break;L.unshift({e:p.e,d:p.d});m=p.n}best=gn+q.c;end=L}
   for(const o of n.out)push(exit(o.e,o.d),gn+o.e.len,{n,e:o.e,d:o.d})}
  return end&&{segs:end,i:0,s:B.s}}
 const secs=(R,v)=>{const g=R.segs[R.i],[dd,ps]=project(g.e,v.x,v.z);return[dd,g.d>0?ps:g.e.len-ps]};
 // points to drive through, one every 3 metres: [x, z, metres ahead]
 function line(v,R,S,off,reach){const pts=[];let at=0,last=null;const add=(x,z)=>{if(last){const l=hyp(x-last[0],z-last[1]);if(l<.01)return;at+=l}pts.push([x,z,at]);last=[x,z]};
  for(let i=R.i;i<R.segs.length&&at<reach;i++){const g=R.segs[i],first=i===R.i,fin=i===R.segs.length-1,o=first?off:laneOff(g.e,clamp(v.lane||0,0,lanes(g.e,g.d)-1)),a=first?S:insAt(g.e,g.d,false),b=fin?g.e.len:g.e.len-insAt(g.e,g.d,true);
   if(last){const q=along(g.e,g.d,a,o),l=hyp(q[0]-last[0],q[1]-last[1]);for(let t=3;t<l;t+=3)add(last[0]+(q[0]-last[0])*Math.min(1,3/(l-t+3)),last[1]+(q[1]-last[1])*Math.min(1,3/(l-t+3)))}
   for(let s=a;s<=Math.max(a,b)&&at<reach;s+=3){const q=along(g.e,g.d,s,o);add(q[0],q[1])}}
  return pts}
 // the fastest safe speed along those points, given everybody else
 const BR=6.5;function safe(v,pts,front=v.T.L/2){let want=99,block=null;const spd=Math.max(5,Math.abs(v.vf)),last=pts[pts.length-1];if(!last)return[99,null];
  const test=(o,rad,room,stop,person)=>{const dx=o.x-v.x,dz=o.z-v.z;if(Math.abs(dx)>last[2]+12||Math.abs(dz)>last[2]+12)return;const ox=o.vx||0,oz=o.vz||0,sp=hyp(ox,oz);
   for(let k=0;k<pts.length;k++){const[x,z,s]=pts[k],r=v.r+rad+room+(person||s>22?0:v.slop||0),now=hyp(o.x-x,o.z-z)<r,t=Math.min(person?2.2:1.8,s/spd),soon=sp>.4&&hyp(o.x+ox*t-x,o.z+oz*t-z)<r;if(!now&&!soon)continue;if(s<1&&!person&&dx*Math.sin(v.h)+dz*Math.cos(v.h)<0)return;
    const n=pts[Math.min(k+1,pts.length-1)],m=pts[Math.max(0,k-1)],l=hyp(n[0]-m[0],n[1]-m[1])||1,vo=now&&!person?Math.max(0,(ox*(n[0]-m[0])+oz*(n[1]-m[1]))/l):0,w=vo+Math.sqrt(2*BR*Math.max(0,s-front-rad-stop));if(w<want){want=w;block=o}return}};
  for(const o of V()){if(o===v||o.gone)continue;if(o.mode==='parked'||hyp(o.vx||0,o.vz||0)<.4){for(const c of circles(o))test({x:o.x+Math.sin(o.h)*c,z:o.z+Math.cos(o.h)*c},o.r,o.mode==='parked'?.12:.3,1.6)}else for(const c of circles(o))test({x:o.x+Math.sin(o.h)*c,z:o.z+Math.cos(o.h)*c,vx:o.vx,vz:o.vz},o.r,.45,o===P.car?1.2:2.4)}
  for(const p of PED())if(!p.held&&!(p.cop&&p.cop===v))test(p,.3,.75,3.2,1);if(!P.car)test(P,.3,.8,3.5,1);return[want,block]}
 // nothing solid (wall, tree, lamp) along the points
 const open=(v,pts)=>{for(const p of pts){let bad=0;pushOut(p[0],p[1],v.r+.15,()=>{bad=1;return false});if(bad)return false}return true};
 function choose(v,R,S,corner,bend){const g=R.segs[R.i],n=lanes(g.e,g.d),reach=clamp(12+v.vf*v.vf/(2*BR)+v.vf*.6,24,95);let best=null;
  const rate=(off,lane,extra)=>{const pts=line(v,R,S,off,reach),[w]=safe(v,pts);let q=Math.min(w,TOP)-Math.abs(off-v.off)*.55+extra;if(Math.abs(off-v.off)>1){ // somebody already beside us there
     for(const o of V())if(o!==v&&o.mode!=='parked'){const dx=o.x-v.x,dz=o.z-v.z,f=dx*Math.sin(v.h)+dz*Math.cos(v.h),r=-dx*Math.cos(v.h)+dz*Math.sin(v.h),m=off-v.off;if(Math.abs(f)<(v.T.L+o.T.L)/2+1.5&&r*m>0&&Math.abs(r)<Math.abs(m)+1.6)q-=30}}
    if(!best||q>best.q)best={q,w,off,lane};return w};
  for(let l=0;l<n;l++){let ex=l===v.lane&&!v.alt?1.5:0;if(bend&&corner<45)ex-=Math.abs(l-(bend<0?n-1:0))*3;rate(laneOff(g.e,l),l,ex)}
  v.jam=best.w<4&&Math.abs(v.vf)<5?(v.jam||0)+.3:Math.max(0,(v.jam||0)-.3);
  // every lane is stuck: the other side of the road, or up on the curb, if it is clear
  if((v.jam>.8||v.alt)&&corner>10){const far=reach>40?40:reach,ok=(off,pen)=>{const pts=line(v,{segs:[g],i:0},S,off,far);if(open(v,pts)){const[w]=safe(v,pts);if(w>(P.car&&Math.abs(P.car.vf||0)<2?3.5:7))rate(off,v.lane||0,pen)}};if(!g.e.ow)for(let l=0;l<n;l++)ok(-laneOff(g.e,l),-3);for(const s of[1,-1])ok(s*(g.e.w/2+1.7),-6)}
  v.alt=Math.abs(best.off-laneOff(g.e,best.lane))>.5;v.lane=best.lane;v.to=best.off}
 const stopNow=v=>({th:v.vf>.6?-1:0,st:0,hb:Math.abs(v.vf)<=.6});
 function input(v,dt){const F=focus(),d=hyp(F.x-v.x,F.z-v.z),los=d<105&&sight(v.x,v.z,F.x,F.z,2)>.97;v.sees=los||d<14;
  // chase over: pull up, then drive off as an ordinary patrol car
  if(!G.stars){if(Math.abs(v.vf)>.5)return stopNow(v);if(!v.out||v.out.gone||!PED().includes(v.out)){const n=nearestEdge(v.x,v.z,4);if(n){Object.assign(v,{mode:'hit',wasAI:true,hitT:2.6,e:v.e||n.e,R:null,out:null,vx:0,vz:0})}}return stopNow(v)}
  if(v.out&&!P.car&&d<30)return stopNow(v);
  v.pt=(v.pt||0)-dt;if(!v.R||v.pt<=0||!G.seen&&v.R.done){let tx=F.x,tz=F.z;if(!G.seen){if(!v.hunt||!v.R||v.R.done){const a=Math.random()*6.283,r=v.hunt?Math.sqrt(Math.random())*ringR(1)*.7:Math.random()*40;v.hunt=[G.wx+Math.sin(a)*r,G.wz+Math.cos(a)*r]}[tx,tz]=v.hunt;v.pt=20}else{v.hunt=null;v.pt=1+Math.random()*.5}const R=plan(v,tx,tz);if(R)v.R=R;v.ck=0}
  const R=v.R;if(!R)return stopNow(v);let[dd,S]=secs(R,v);while(R.i<R.segs.length-1){const g=R.segs[R.i],n=R.segs[R.i+1],[d2]=project(n.e,v.x,v.z);if(S>g.e.len-.6||S>g.e.len-insAt(g.e,g.d,true)&&d2<dd){R.i++;[dd,S]=secs(R,v)}else break}
  const g=R.segs[R.i],nx=R.segs[R.i+1],q0=along(g.e,g.d,S,0),mine=(v.x-q0[0])*-q0[3]+(v.z-q0[1])*q0[2];if(v.oe!==g.e){v.oe=g.e;v.off=clamp(mine,-g.e.w/2-2,g.e.w/2+2);v.lane=clamp(v.lane||0,0,lanes(g.e,g.d)-1);v.to=laneOff(g.e,v.lane);v.alt=0}
  const corner=g.e.len-insAt(g.e,g.d,true)-S;let bend=0;if(nx){const a=along(g.e,g.d,g.e.len-1,0),b=along(nx.e,nx.d,Math.min(6,nx.e.len/2),0);bend=wrap(Math.atan2(b[2],b[3])-Math.atan2(a[2],a[3]))}
  const SF=G.seen&&!nx?(g.d>0?R.s:g.e.len-R.s)-S:1e9;if(!nx&&!G.seen&&(g.d>0?R.s:g.e.len-R.s)-S<10)R.done=1;
  if((v.ck=(v.ck||0)-dt)<=0){v.ck=.3;choose(v,R,S,corner,Math.abs(bend)>.5?bend:0)}
  v.off+=clamp((v.to??v.off)-v.off,-1,1)*Math.min(1,dt*(1.4+Math.abs(v.vf)*.11));
  let pts,want=Math.min(TOP,G.seen?24+G.stars*3:19+G.stars*2);
  // you left the road and they can see you: up over the curb, slowly, straight toward you
  const FE=los&&d<45&&nearestEdge(F.x,F.z,2),wild=FE&&FE.d>FE.e.w/2+1.5;if(wild){pts=[];for(let s=0;s<d;s+=3)pts.push([v.x+(F.x-v.x)*s/d,v.z+(F.z-v.z)*s/d,s]);if(open(v,pts.slice(1)))want=Math.min(want,9);else pts=null}
  if(!pts){pts=line(v,R,S,v.off,clamp(12+v.vf*v.vf/(2*BR)+v.vf*.6,24,95));
   if(Math.abs(bend)>.25)want=Math.min(want,Math.sqrt((Math.abs(bend)>2.4?4:Math.abs(bend)>.9?8.5:14)**2+11*Math.max(0,corner)));
   if(nx){const n=NODES[g.d>0?g.e.b:g.e.a];if(n.sig&&n.adj.length>2){const q=along(g.e,g.d,g.e.len-.5,0);if(light(n,axisOf(q[2],q[3]),G.t)>0)want=Math.min(want,Math.sqrt(169+12*Math.max(0,corner)))}} // slows for a red light, then goes through
   if(SF<1e8){const q=along(g.e,g.d,S,0),fv=Math.max(0,(F.vx||0)*q[2]+(F.vz||0)*q[3]);want=Math.min(want,fv+Math.sqrt(9*Math.max(0,SF-(P.car?1:6))))}
   if(v.alt)want=Math.min(want,Math.abs(v.to)>g.e.w/2?9:15)}
  // swinging out takes more room than driving straight
  {const dh=wrap(headOf(g.e,g.d,S)-v.h);v.slop=corner>0?Math.min(.95,Math.abs(mine-v.off)*.8+Math.abs(Math.sin(dh))*2.3):.3}
  const[w,block]=safe(v,pts);want=Math.min(want,w);v.block=block;
  const look=clamp(5.5+Math.abs(v.vf)*.55,6,26);let aim=pts[pts.length-1];for(const p of pts)if(p[2]>=look){aim=p;break}if(!aim)return stopNow(v);
  const a=wrap(Math.atan2(aim[0]-v.x,aim[1]-v.z)-v.h),Ld=Math.max(4,hyp(aim[0]-v.x,aim[1]-v.z)),k=2*Math.sin(clamp(a,-1.57,1.57))/Ld,mx=.62/(1+Math.abs(v.vf)*.062),st=clamp(-Math.atan(k*v.T.L*.58)/mx,-1,1);if(Math.abs(k)>.004)want=Math.min(want,Math.max(3.5,Math.sqrt(v.T.g*.75/Math.abs(k))));
  // boxed in by something solid: back up, but only if nobody is behind
  const clearBack=()=>{const b=[];for(let s=0;s<8;s+=2)b.push([v.x-Math.sin(v.h)*(s+1),v.z-Math.cos(v.h)*(s+1),s]);return safe(v,b,v.T.L/2-1)[0]>2};
  if(v.rev>0){v.rev-=dt;if(clearBack())return{th:-1,st:clamp(a*2,-1,1),hb:false};v.rev=0}
  if(Math.abs(v.vf)<1&&want>2.5){v.stuck+=dt;if(v.stuck>1.4){v.stuck=0;v.rev=1.2}}else v.stuck=0;
  if(want<.6)return{th:v.vf>.6?-1:0,st,hb:Math.abs(v.vf)<=.6};
  return{th:clamp((want-v.vf)*(v.vf>want?.45:.8),v.vf>.6?-1:0,1),st,hb:false,ab:1}}
 // the promise: a police car never hits a person. Hard braking first, and a dead stop if somebody jumps out.
 function guard(v,dt){const s=Math.sign(v.vf||0),sp=Math.abs(v.vf||0);if(sp<.05)return;const sn=Math.sin(v.h)*s,cs=Math.cos(v.h)*s,test=p=>{const dx=p.x-v.x,dz=p.z-v.z,a=dx*sn+dz*cs,b=Math.abs(dx*cs-dz*sn);if(a<0||b>v.r+.5)return;const gap=a-v.T.L/2-.55;if(gap>sp*sp/36+sp*dt)return;const k=gap<=sp*dt*1.5?0:Math.max(0,1-22*dt/sp);v.vx*=k;v.vz*=k;v.vf*=k};
  for(const p of PED())if(!p.held)test(p);if(!P.car&&!P.ride)test(P)}
 return{input,guard,plan}}
