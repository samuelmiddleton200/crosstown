import * as THREE from 'three';
import MAP from '../data/map.json';
import{groundMat,wornPaint,curbFace}from'./ground.js';import{PBag as Bag,tiles,push,pack,forget,once}from'./lean.js';
export const hash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+17.3)*43758.5453;return s-Math.floor(s)};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
const LAT0=40.7580,LON0=-73.9855,r_=Math.PI/180,KY=111132.9-559.8*Math.cos(2*LAT0*r_),KX=111412.8*Math.cos(LAT0*r_)-93.5*Math.cos(3*LAT0*r_),CA=Math.cos(28.9*r_),SA=Math.sin(28.9*r_);
export const LL=(la,lo)=>{const e=(lo-LON0)*KX,n=(la-LAT0)*KY;return[e*CA-n*SA,-(e*SA+n*CA)]};
export const BOUNDS=[];for(let i=0;i<MAP.coast.length;i+=2)BOUNDS.push([MAP.coast[i],MAP.coast[i+1]]);
export const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const inFlat=(x,z,p)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=p[i],b=p[i+1],d=p[j],e=p[j+1];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
// distance inside the edge of the playable area (negative = outside), plus the inward push direction
const ES=BOUNDS.map((a,i)=>{const b=BOUNDS[(i+1)%BOUNDS.length],dx=b[0]-a[0],dz=b[1]-a[1];return[a[0],a[1],dx,dz,1/(dx*dx+dz*dz||1)]});
export function edgeDist(x,z){let b2=1e18,nx=0,nz=0,c=false;for(const[ax,az,dx,dz,k]of ES){const px=x-ax,pz=z-az;let t=(px*dx+pz*dz)*k;t=t<0?0:t>1?1:t;const ex=px-dx*t,ez=pz-dz*t,d=ex*ex+ez*ez;if(d<b2){b2=d;nx=ex;nz=ez}if((az>z)!==(az+dz>z)&&px<dx*pz/dz)c=!c}const d=Math.sqrt(b2)||1e-4,s=c?1:-1;return[d*s,nx/d*s,nz/d*s]}
// inside this line it's pavement; between it and the water it's grass and trees
export const INNER=BOUNDS.map((p,i)=>{const n=BOUNDS.length,a=BOUNDS[(i+n-1)%n],b=BOUNDS[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;let x=p[0]-dz/l*20,z=p[1]+dx/l*20;if(!inPoly(x,z,BOUNDS)){x=p[0]+dz/l*20;z=p[1]-dx/l*20}return[x,Math.max(-1522,Math.min(1292,z))]});
export const onShore=(x,z)=>inPoly(x,z,BOUNDS)&&!inPoly(x,z,INNER);

/* ---------- roads ---------- */
const short=n=>n.replace('West ','W ').replace('East ','E ').replace(' Street',' St').replace(' Avenue',' Ave');
export const NODES=MAP.n.map(([x,z,s],i)=>({i,x,z,sig:!!s,out:[],adj:[]}));
export const EDGES=MAP.r.map(([a,b,ln,w,ow,nm,f],i)=>{const p=[],cum=[0];for(let k=0;k<f.length;k+=2)p.push([f[k],f[k+1]]);
  for(let k=1;k<p.length;k++)cum.push(cum[k-1]+Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]));
  return{i,a,b,ln,w,ow:!!ow,name:short(MAP.names[nm]),p,cum,len:cum[cum.length-1],ins:[0,0]}}).filter(e=>e.len>1);
for(const e of EDGES){NODES[e.a].out.push({e,d:1});if(!e.ow)NODES[e.b].out.push({e,d:-1});NODES[e.a].adj.push({e,d:1});NODES[e.b].adj.push({e,d:-1})}
export function ptAt(e,s){s=clamp(s,0,e.len);let k=1;while(k<e.p.length-1&&e.cum[k]<s)k++;const a=e.p[k-1],b=e.p[k],l=e.cum[k]-e.cum[k-1]||1,t=(s-e.cum[k-1])/l;return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]}
export const lanes=(e,d)=>e.ow?e.ln:Math.max(1,e.ln>>1);
// s runs along the direction of travel; off is metres to the right of the road's middle
export function along(e,d,s,off){const q=ptAt(e,d>0?s:e.len-s),tx=q[2]*d,tz=q[3]*d;return[q[0]-tz*off,q[1]+tx*off,tx,tz]}
export const laneOff=(e,l)=>e.ow?(l-(e.ln-1)/2)*3.2:(l+.5)*3.2;
export const lanePos=(e,d,l,s)=>along(e,d,s,laneOff(e,l));
for(const n of NODES)for(const{e,d}of n.adj){const q=along(e,d,.5,0);let m=0;for(const o of n.adj)if(o.e!==e){const r=along(o.e,o.d,.5,0);if(Math.abs(q[2]*r[3]-q[3]*r[2])>.4)m=Math.max(m,o.e.w/2)}
  e.ins[d>0?0:1]=Math.min(m?m+4.5:.5,e.len*.4)}
export const insAt=(e,d,end)=>e.ins[(d>0)===end?1:0];
export const axisOf=(tx,tz)=>Math.abs(tx)>Math.abs(tz)?1:0;   // 0 avenue, 1 cross street
export const CYCLE=34;
// 0 green, 1 yellow, 2 red
export function light(n,axis,t){const c=(((t+n.z*.09)%CYCLE)+CYCLE)%CYCLE;return axis===0?(c<16?0:c<18.5?1:2):(c<19.5?2:c<31.5?0:c<33.5?1:2)}
const EG=new Map(),EC=60;
for(const e of EDGES)for(let s=0;s<=e.len+20;s+=20){const q=ptAt(e,Math.min(s,e.len)),k=Math.floor(q[0]/EC)+','+Math.floor(q[1]/EC);let a=EG.get(k);if(!a)EG.set(k,a=new Set());a.add(e)}
export function edgesNear(x,z,r=1){const out=new Set(),cx=Math.floor(x/EC),cz=Math.floor(z/EC);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const e of EG.get((cx+i)+','+(cz+j))||[])out.add(e);return out}
export function project(e,x,z){let bd=1e9,bs=0;for(let k=1;k<e.p.length;k++){const a=e.p[k-1],b=e.p[k],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1),d=Math.hypot(a[0]+dx*t-x,a[1]+dz*t-z);if(d<bd){bd=d;bs=e.cum[k-1]+t*Math.sqrt(l2)}}return[bd,bs]}
export function nearestEdge(x,z,r=2){let best=null,bd=1e9,bs=0;for(const e of edgesNear(x,z,r)){const[d,s]=project(e,x,z);if(d<bd){bd=d;best=e;bs=s}}return best?{e:best,d:bd,s:bs}:null}
// shortest legal drive between two spots, as a list of points
export function route(x,z,tx,tz){const A=nearestEdge(x,z,4),B=nearestEdge(tx,tz,4);if(!A||!B)return[];const pb=ptAt(B.e,B.s);
  if(A.e===B.e&&(!A.e.ow||B.s>=A.s))return[[x,z],[pb[0],pb[1]]];
  const dist=new Map(),prev=new Map(),open=[],h=n=>Math.hypot(n.x-tx,n.z-tz);
  const push=(n,g,p)=>{if(g<(dist.get(n)??1e9)){dist.set(n,g);prev.set(n,p);open.push([g+h(n),n])}};
  push(NODES[A.e.b],A.e.len-A.s,null);if(!A.e.ow)push(NODES[A.e.a],A.s,null);
  const goal=new Set([NODES[B.e.a]]);if(!B.e.ow)goal.add(NODES[B.e.b]);let end=null;
  while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;const[f,n]=open.splice(bi,1)[0];if(goal.has(n)){end=n;break}if(f>dist.get(n)+h(n)+.01)continue;for(const{e,d}of n.out)push(NODES[d>0?e.b:e.a],dist.get(n)+e.len,{n,e,d})}
  const pts=[[pb[0],pb[1]]];if(!end)return[[x,z],[tx,tz]];
  for(let n=end;n;){pts.push([n.x,n.z]);const p=prev.get(n);if(!p)break;const m=p.d>0?p.e.p.slice(1,-1).reverse():p.e.p.slice(1,-1);pts.push(...m);n=p.n}
  pts.push([x,z]);return pts.reverse()}

/* ---------- the shape of the roadway: strips, joints, rounded corners, crosswalk ramps ---------- */
export const CURB=.16;const RC=14,RG=new Map(),SHAPES=[];
const shape=(o,x0,z0,x1,z1)=>{SHAPES.push(o);for(let i=Math.floor(x0/RC);i<=Math.floor(x1/RC);i++)for(let j=Math.floor(z0/RC);j<=Math.floor(z1/RC);j++){const k=i*10007+j;let a=RG.get(k);if(!a)RG.set(k,a=[]);a.push(o)}return o};
for(const e of EDGES){const h=e.w/2;for(let k=1;k<e.p.length;k++){const[ax,az]=e.p[k-1],[bx,bz]=e.p[k],l=Math.hypot(bx-ax,bz-az)||1;shape({t:0,ax,az,ux:(bx-ax)/l,uz:(bz-az)/l,l,h},Math.min(ax,bx)-h,Math.min(az,bz)-h,Math.max(ax,bx)+h,Math.max(az,bz)+h)}
  for(let k=1;k<e.p.length-1;k++){const[x,z]=e.p[k];shape({t:1,x,z,r:h},x-h,z-h,x+h,z+h)}}
export const CORNERS=[],RAMPS=[];
for(const n of NODES){const ws=n.adj.map(o=>o.e.w).sort((a,b)=>b-a);if(!ws.length)continue;const r=n.jr=n.adj.length>2?ws[1]/2:Math.min(ws[0]/2,9);shape({t:1,x:n.x,z:n.z,r},n.x-r,n.z-r,n.x+r,n.z+r);if(n.adj.length<2)continue;
  const arms=n.adj.map(({e,d})=>{const q=along(e,d,.5,0);return{x:q[2],z:q[3],h:e.w/2,a:Math.atan2(q[3],q[2]),l:e.len}}).sort((a,b)=>a.a-b.a);
  arms.forEach((A,i)=>{const B=arms[(i+1)%arms.length];let th=B.a-A.a;if(th<=0)th+=6.28318;if(th<.6||th>2.6)return;const cr=A.x*B.z-A.z*B.x;if(Math.abs(cr)<.2)return;const px=B.z*B.h+A.z*A.h,pz=-B.x*B.h-A.x*A.h,u=(px*B.z-pz*B.x)/cr,Cx=n.x-A.z*A.h+A.x*u,Cz=n.z+A.x*A.h+A.z*u,rr=2.5,t=Math.min(rr/Math.tan(th/2),A.l*.4,B.l*.4),R=t*Math.tan(th/2),m=Math.hypot(A.x+B.x,A.z+B.z),D=R/Math.sin(th/2);
    const o=shape({t:2,Cx,Cz,ax:Cx+A.x*t,az:Cz+A.z*t,bx:Cx+B.x*t,bz:Cz+B.z*t,x:Cx+(A.x+B.x)/m*D,z:Cz+(A.z+B.z)/m*D,r:R},Cx-t,Cz-t,Cx+t,Cz+t);CORNERS.push(o)})}
const hit=(o,x,z,p)=>{if(o.t===0){const dx=x-o.ax,dz=z-o.az,s=dx*o.ux+dz*o.uz;return s>=-p&&s<=o.l+p&&Math.abs(dx*o.uz-dz*o.ux)<=o.h-p}const d=Math.hypot(x-o.x,z-o.z);if(o.t===1)return d<=o.r-p;if(d<=o.r+p)return false;const s=(ax,az,bx,bz)=>(bx-ax)*(z-az)-(bz-az)*(x-ax),a=s(o.Cx,o.Cz,o.ax,o.az),b=s(o.ax,o.az,o.bx,o.bz),c=s(o.bx,o.bz,o.Cx,o.Cz);return(a>=0&&b>=0&&c>=0)||(a<=0&&b<=0&&c<=0)};
export const onRoad=(x,z,p=0)=>{for(const o of RG.get(Math.floor(x/RC)*10007+Math.floor(z/RC))||[])if(o.t<3&&hit(o,x,z,p))return true;return false};
const RL=1.15,RW=.95;for(const e of EDGES)for(const end of[0,1]){const n=NODES[end?e.b:e.a];if(!n.sig||e.len<26||n.adj.length<3)continue;const s=end?e.len-e.ins[1]+1.9:e.ins[0]-1.9,q=ptAt(e,s);for(const g of[-1,1]){const nx=-q[3]*g,nz=q[2]*g,x=q[0]+nx*e.w/2,z=q[1]+nz*e.w/2;if(onRoad(x+nx*.12,z+nz*.12)||onRoad(x+nx*1.3+q[2],z+nz*1.3+q[3])||onRoad(x+nx*1.3-q[2],z+nz*1.3-q[3]))continue;RAMPS.push(shape({t:3,x,z,nx,nz},x-1.6,z-1.6,x+1.6,z+1.6))}}
const rampAt=(o,x,z)=>{const dx=x-o.x,dz=z-o.z,a=dx*o.nx+dz*o.nz,b=dx*o.nz-dz*o.nx;return a>-.05&&a<RL&&Math.abs(b)<RW?a/RL:-1};
// 0 on the sidewalk, one curb lower on the road
export function groundY(x,z){let y=0;{const k=onStairs(x,z);if(k>=0)return-SD*k}for(const o of RG.get(Math.floor(x/RC)*10007+Math.floor(z/RC))||[]){if(o.t<3){if(hit(o,x,z,0))return-CURB}else{const k=rampAt(o,x,z);if(k>=0)y=-CURB*(1-k)}}return y}
// walk every outline and keep the parts that really are the edge of the road: [x0,z0,x1,z1] with the road on the left
function curbLines(){const out=[],free=(x,z)=>{if(onRoad(x,z,.03))return false;for(const o of RG.get(Math.floor(x/RC)*10007+Math.floor(z/RC))||[])if(o.t===3&&rampAt(o,x,z)>=0)return false;return true};
  const line=(ax,az,bx,bz,st=.5)=>{const l=Math.hypot(bx-ax,bz-az);if(l<.01)return;const n=Math.max(1,Math.ceil(l/st)),P=t=>[ax+(bx-ax)*t,az+(bz-az)*t],f=t=>free(...P(t)),cut=(a,b,A)=>{for(let i=0;i<7;i++){const m=(a+b)/2;if(f(m)===A)a=m;else b=m}return(a+b)/2};let on=f(1e-4),from=0;for(let i=1;i<=n;i++){const t=i===n?1-1e-4:i/n,g=f(t);if(g===on)continue;const c=cut((i-1)/n,t,on);if(on)out.push([...P(from),...P(c)]);else from=c;on=g}if(on)out.push([...P(from),bx,bz])};
  const arc=(x,z,r,a0,a1,n,inv)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,A=[x+Math.cos(a)*r,z+Math.sin(a)*r],B=[x+Math.cos(b)*r,z+Math.sin(b)*r];inv?line(...B,...A,.25):line(...A,...B,.25)}};
  for(const o of SHAPES){if(o.t===0){const nx=-o.uz*o.h,nz=o.ux*o.h,bx=o.ax+o.ux*o.l,bz=o.az+o.uz*o.l;line(o.ax-nx,o.az-nz,bx-nx,bz-nz);line(bx+nx,bz+nz,o.ax+nx,o.az+nz)}
    else if(o.t===1)arc(o.x,o.z,o.r,0,6.28318,Math.max(12,Math.round(o.r*4)));
    else if(o.t===2){const a=Math.atan2(o.az-o.z,o.ax-o.x);let b=Math.atan2(o.bz-o.z,o.bx-o.x)-a;b=Math.atan2(Math.sin(b),Math.cos(b));b>0?arc(o.x,o.z,o.r,a,a+b,8,true):arc(o.x,o.z,o.r,a+b,a,8,true)}}return out}

/* ---------- buildings ---------- */
const SC=20,SG=new Map(),BG=new Map();
export const BLD=MAP.b.map((b,i)=>({i,lo:b[0],h:b[1],roof:b[2],rh:b[3],col:b[4],mat:b[5],y:b[6],p:b[7].map(v=>v/10)}));
const addTo=(m,k,v)=>{let a=m.get(k);if(!a)m.set(k,a=[]);a.push(v)};
for(const b of BLD){if(b.lo>2.5)continue;const p=b.p;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length,s=[p[i],p[i+1],p[j],p[j+1],b.h];x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1]);
    const a0=Math.floor(Math.min(s[0],s[2])/SC),a1=Math.floor(Math.max(s[0],s[2])/SC),c0=Math.floor(Math.min(s[1],s[3])/SC),c1=Math.floor(Math.max(s[1],s[3])/SC);for(let a=a0;a<=a1;a++)for(let c=c0;c<=c1;c++)addTo(SG,a*10007+c,s)}
  for(let a=Math.floor(x0/SC);a<=Math.floor(x1/SC);a++)for(let c=Math.floor(z0/SC);c<=Math.floor(z1/SC);c++)addTo(BG,a*10007+c,b)}
export const inBuilding=(x,z)=>(BG.get(Math.floor(x/SC)*10007+Math.floor(z/SC))||[]).some(b=>inFlat(x,z,b.p));
// push a circle out of walls and solid posts; returns the hit normals
export function pushOut(x,z,r,cb){const cx=Math.floor(x/SC),cz=Math.floor(z/SC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){for(const s of SG.get((cx+i)*10007+cz+j)||[]){const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),nx=x-s[0]-dx*t,nz=z-s[1]-dz*t,d2=nx*nx+nz*nz;if(d2<r*r&&d2>1e-6){const d=Math.sqrt(d2);cb(nx/d,nz/d,r-d,null);x+=nx/d*(r-d);z+=nz/d*(r-d)}}
  for(const o of PG.get((cx+i)*10007+cz+j)||[]){if(o.down)continue;const nx=x-o.x,nz=z-o.z,R=r+o.r,d2=nx*nx+nz*nz;if(d2<R*R&&d2>1e-6){const d=Math.sqrt(d2);if(cb(nx/d,nz/d,R-d,o)!==false){x+=nx/d*(R-d);z+=nz/d*(R-d)}}}}return[x,z]}
// how far along a line you get before a wall (0..1)
export function sight(x0,z0,x1,z1,y=2){let best=1;const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(L/12)),seen=new Set(),rx=x1-x0,rz=z1-z0;
  for(let q=0;q<=n;q++){const cx=Math.floor((x0+rx*q/n)/SC),cz=Math.floor((z0+rz*q/n)/SC);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(cx+i)*10007+cz+j;if(seen.has(k))continue;seen.add(k);
    for(const s of SG.get(k)||[]){if(s[4]<y)continue;const sx=s[2]-s[0],sz=s[3]-s[1],den=rx*sz-rz*sx;if(Math.abs(den)<1e-9)continue;const t=((s[0]-x0)*sz-(s[1]-z0)*sx)/den,u=((s[0]-x0)*rz-(s[1]-z0)*rx)/den;if(t>=0&&t<best&&u>=0&&u<=1)best=t}}}return best}
const PG=new Map();
export function addPost(o){addTo(PG,Math.floor(o.x/SC)*10007+Math.floor(o.z/SC),o);return o}

/* ---------- shops you can walk into: a room cut into a real building ---------- */
export const SHOPS_IN=[];
export function findSites(x,z,R=170){const out=[];for(const b of BLD){if(b.lo>1||b.h<8)continue;const p=b.p,m=p.length;if(Math.hypot(p[0]-x,p[1]-z)>R+80)continue;for(let i=0;i<m;i+=2){const j=(i+2)%m,ax=p[i],az=p[i+1],bx=p[j],bz=p[j+1],l=Math.hypot(bx-ax,bz-az);if(l<9||b.h<9)continue;const nx=(bz-az)/l,nz=-(bx-ax)/l,k=Math.max(1,Math.round(l/5)),w=l/k;if(k<2)continue;
  for(let q=0;q+2<=k;q++){const t=(q+1)*w,ux=(ax-bx)/l,uz=(az-bz)/l,cx=bx+ux*t,cz=bz+uz*t,d=Math.hypot(cx-x,cz-z);if(d>R)continue;const e=nearestEdge(cx+nx*4,cz+nz*4,1);if(!e||e.d>e.e.w/2+9||e.d<e.e.w/2+1.2||onRoad(cx+nx*3,cz+nz*3))continue;let ok=true;const D=9.5;for(let a=-w+.4;a<=w-.4&&ok;a+=1)for(let g=.6;g<=D&&ok;g+=1){const X=cx+ux*a-nx*g,Z=cz+uz*a-nz*g;if(!inFlat(X,Z,b.p))ok=false}
    if(ok)for(let a=-w+.5;a<=w-.5&&ok;a+=.9)for(let g=.9;g<=D-.4&&ok;g+=.9){pushOut(cx+ux*a-nx*g,cz+uz*a-nz*g,.44,()=>{ok=false})}
    if(ok)for(const o of BLD)if(o!==b&&o.lo<4.4&&inFlat(cx-nx*4,cz-nz*4,o.p)){ok=false;break}
    if(ok)out.push({b:b.i,i:i/2,q,k,w,l,x:cx,z:cz,nx,nz,ux,uz,d,D,h:b.h,road:e.e.name})}}}return out.sort((a,b)=>a.d-b.d)}

export function addWall(s){const a0=Math.floor(Math.min(s[0],s[2])/SC),a1=Math.floor(Math.max(s[0],s[2])/SC),c0=Math.floor(Math.min(s[1],s[3])/SC),c1=Math.floor(Math.max(s[1],s[3])/SC);for(let a=a0;a<=a1;a++)for(let c=c0;c<=c1;c++)addTo(SG,a*10007+c,s)}
function carve(kind,x,z,dw=.75,R=40){const s=findSites(x,z,R).find(o=>R<=40||o.w>(dw<1?3.9:4.3)&&o.h>12&&SHOPS_IN.every(q=>q.b!==o.b));if(!s)return;s.dw=dw;s.kind=kind;const p=BLD[s.b].p,i=s.i*2,j=(i+2)%p.length;for(const L of SG.values())for(let k=L.length;k--;){const o=L[k];if(o[0]===p[i]&&o[1]===p[i+1]&&o[2]===p[j]&&o[3]===p[j+1])L.splice(k,1)}
  const at=(a,g)=>[s.x+s.ux*a-s.nx*g,s.z+s.uz*a-s.nz*g],h=s.h;addWall([p[j],p[j+1],...at(-dw,0),h]);addWall([...at(dw,0),p[i],p[i+1],h]);const W=s.w-.12;addWall([...at(-W,0),...at(-W,9),h]);addWall([...at(W,0),...at(W,9),h]);addWall([...at(-W,9),...at(W,9),h]);for(const q of[-dw,dw])addWall([...at(q,-.1),...at(q,.12),h]);SHOPS_IN.push(s)}
carve('pizza',29,71);carve('guns',19,28);
for(const[la,lo]of[[40.7622,-73.9905],[40.7528,-73.9925],[40.7497,-73.9790],[40.7590,-73.9695],[40.7560,-73.9815]])carve('cars',...LL(la,lo),2.35,170);
for(const[k,la,lo]of[['deli',40.7580,-73.9893],['deli',40.7512,-73.9755],['deli',40.7640,-73.9790],['deli',40.7487,-73.9905],['liquor',40.7600,-73.9925],['liquor',40.7555,-73.9705],['liquor',40.7475,-73.9835],['jewelry',40.7573,-73.9805],['jewelry',40.7618,-73.9725],['clothes',40.7535,-73.9860],['clothes',40.7605,-73.9765],['home',40.7635,-73.9890],['home',40.7485,-73.9775],['home',40.7575,-73.9665]])carve(k,...LL(la,lo),.75,150);
/* ---------- subway: stairs cut into the sidewalk ---------- */
export const STATIONS=[],SL=6.2,SW=.85,SD=3.1;
for(const[n,la,lo]of[['Times Square',40.7557,-73.9870],['Grand Central',40.7518,-73.9765],['Herald Square',40.7496,-73.9877],['Penn Station',40.7510,-73.9925],['Columbus Circle',40.7665,-73.9815],['Rockefeller Center',40.7587,-73.9813],['Bryant Park',40.7545,-73.9845],['Lexington & 53rd',40.7577,-73.9693],['7th Ave & 57th',40.7648,-73.9805],['50th Street',40.7619,-73.9862]]){const[X,Z]=LL(la,lo);let best=null,bd=1e9;for(const e of edgesNear(X,Z,4)){if(e.len<40)continue;for(let s=e.ins[0]+8;s<e.len-e.ins[1]-8;s+=3){const r=ptAt(e,s);for(const q of[1,-1]){const at=(a,o)=>[r[0]+r[2]*a-r[3]*q*(e.w/2+o),r[1]+r[3]*a+r[2]*q*(e.w/2+o)],c=at(0,1.6),d=Math.hypot(c[0]-X,c[1]-Z);if(d>=bd||STATIONS.some(o=>Math.hypot(o.x-c[0],o.z-c[1])<60))continue;let ok=true;for(const a of[-6,-3,0,3,6])for(const o of[.4,2.4,3.4,4.3]){const p=at(a,o);if(ok&&(inBuilding(p[0],p[1])||onRoad(p[0],p[1])))ok=false}if(ok&&SHOPS_IN.some(o=>Math.hypot(o.x-c[0],o.z-c[1])<12))ok=false;if(ok){bd=d;best={n,x:c[0],z:c[1],ux:r[2],uz:r[3],nx:-r[3]*q,nz:r[2]*q,h:Math.atan2(r[2],r[3]),e,s,q}}}}}
 if(!best)continue;STATIONS.push(best);(best.e.sta||(best.e.sta=[])).push(best);const b=best,W=(a0,o0,a1,o1)=>addWall([b.x+b.ux*a0+b.nx*o0,b.z+b.uz*a0+b.nz*o0,b.x+b.ux*a1+b.nx*o1,b.z+b.uz*a1+b.nz*o1,1.1]);W(-SL/2,SW,SL/2,SW);W(-SL/2,-SW,SL/2,-SW);W(SL/2,-SW,SL/2,SW)}
// how far down the stairs a spot is (0..1), or -1 when it isn't on them
export const onStairs=(x,z)=>{for(const s of STATIONS){const dx=x-s.x,dz=z-s.z;if(dx>5||dx<-5||dz>5||dz<-5)continue;const a=dx*s.ux+dz*s.uz,b=dx*s.nx+dz*s.nz;if(a>-SL/2&&a<SL/2&&Math.abs(b)<SW)return(a+SL/2)/SL}return-1};
/* cash machines: beside shop fronts, and a few more on busy walls */
export const ATMS=[];{const add=(s,x)=>{const X=s.x+s.ux*x+s.nx*.36,Z=s.z+s.uz*x+s.nz*.36;ATMS.push({x:X,z:Z,h:Math.atan2(s.nx,s.nz),nx:s.nx,nz:s.nz,cool:0});addPost({x:X,z:Z,r:.42,k:'tree'})};for(const s of SHOPS_IN)if(['pizza','deli','liquor'].includes(s.kind))add(s,-s.w+.1);
for(const[la,lo]of[[40.7590,-73.9845],[40.7530,-73.9785],[40.7655,-73.9820],[40.7500,-73.9935],[40.7560,-73.9900],[40.7597,-73.9715],[40.7470,-73.9795],[40.7615,-73.9800]]){const s=findSites(...LL(la,lo),70).find(o=>SHOPS_IN.every(q=>q.b!==o.b)&&STATIONS.every(q=>Math.hypot(q.x-o.x,q.z-o.z)>9));if(s)add(s,0)}}
export const inRoom=(x,z)=>SHOPS_IN.some(s=>{const dx=x-s.x,dz=z-s.z,b=dx*s.nx+dz*s.nz;return Math.abs(dx*s.ux+dz*s.uz)<s.w+.6&&b<-.4&&b>-10});
const nearDoor=(x,z)=>STATIONS.some(s=>Math.hypot(x-s.x,z-s.z)<5.6)||ATMS.some(s=>Math.hypot(x-s.x-s.nx,z-s.z-s.nz)<1.8)||SHOPS_IN.some(s=>{if(s.dw<1)return Math.hypot(x-s.x-s.nx*3,z-s.z-s.nz*3)<4.2;const dx=x-s.x,dz=z-s.z,a=dx*s.ux+dz*s.uz,b=dx*s.nx+dz*s.nz;return Math.abs(a)<5.2&&b>-1&&b<13});

/* ---------- textures drawn in code ---------- */
function canvas(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function tex(c,rep=true){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return once(t)}
const speck=(g,w,h,n,cols,s=1)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(Math.random()*w,Math.random()*h,s+Math.random()*s,s+Math.random()*s)}};
const grass=()=>tex(canvas(512,512,(g,w,h)=>{g.fillStyle='#4d6b34';g.fillRect(0,0,w,h);speck(g,w,h,16000,['#577a3a','#42602d','#648846','#3b5528'],1.6)}));
const STORES=['DELI & GROCERY','PIZZA','LOCKSMITH','FLOWERS','PHARMACY','COFFEE','BAGELS','LIQUORS','DRY CLEANERS','NAIL SALON','DINER','BARBER SHOP','HARDWARE','BOOKS','NOODLE BAR','SHOE REPAIR','OPTICIAN','TACOS','JEWELRY','PAWN','ELECTRONICS','BAKERY','LAUNDROMAT','SUSHI','GIFTS','TAILOR','JUICE BAR','STEAKHOUSE','PARKING','IRISH PUB','FURNITURE','CAMERAS'];
const signs=()=>tex(canvas(1024,1024,(g)=>{g.scale(.5,.5);const C=['#7c1f1f','#1f3d6b','#1d5a3a','#222326','#8a5a14','#5b2a68','#efe7d2','#c8391f'];for(let i=0;i<64;i++){const x=(i%4)*512,y=(i>>2)*128,c=C[(i*5+(i>>3))%8],lite=c==='#efe7d2';g.fillStyle=c;g.fillRect(x,y,512,128);g.strokeStyle=lite?'#7c1f1f':'rgba(255,255,255,.35)';g.lineWidth=5;g.strokeRect(x+8,y+8,496,112);g.fillStyle=lite?'#7c1f1f':['#fff','#ffe08a','#ffd2c2'][i%3];const s=STORES[(i*7)%STORES.length];let f=76;do{g.font=`${i%3===1?'italic ':''}700 ${f}px ${['Georgia','Arial Narrow,Arial','Trebuchet MS'][i%3]}`;f-=4}while(g.measureText(s).width>440);g.textAlign='center';g.textBaseline='middle';g.fillText(s,x+256,y+68)}}),false);
// made-up brands only
const ADS=[['ZUMMO','COLD. LOUD. ORANGE.','#ff6a00','#ffe9c9'],['NOVA AIR','NEXT STOP: ANYWHERE','#0b2a6f','#7fd4ff'],['MOONCAKE','THE MUSICAL','#1a0b2e','#ffcf4a'],['HALO 9','A PHONE THAT LISTENS','#e9eef5','#11151c'],['PEP&PER','HOT CHICKEN 24 HRS','#c4122f','#fff2c4'],['LUMEN','WEAR THE LIGHT','#0a0a0a','#ff4fa3'],['CROSSTOWN RADIO','98.3 ALL NIGHT','#00a08a','#fff'],['TIGERLILY','NEW SCENT','#f7c9d6','#a01848'],['BIG APPLE BANK','KEEP THE CHANGE','#0f5132','#d8ffd0'],['RIOT!','LIVE ON 45TH','#f2e205','#141414'],['KOI','SODA WITH BITE','#1246d6','#ff8a5c'],['GOLDEN HOUR','ONLY IN THEATERS','#3b1206','#ffb23e'],['VELO','RIDE THE CITY','#19c2ff','#07222e'],['MAMA ROSA','SINCE 1931','#fff4dc','#b3261e'],['STATIC','SNEAKERS','#6d28d9','#d9ff5b'],['OPEN LATE','ALWAYS','#111827','#5bff9c']];
const ads=()=>tex(canvas(512,512,g=>{g.scale(.25,.25);ADS.forEach(([a,b,c,d],i)=>{const x=(i%4)*512,y=(i>>2)*512;g.save();g.beginPath();g.rect(x,y,512,512);g.clip();const gr=g.createLinearGradient(x,y,x+512,y+512);gr.addColorStop(0,c);gr.addColorStop(1,'#'+new THREE.Color(c).lerp(new THREE.Color(d),.28).getHexString());g.fillStyle=gr;g.fillRect(x,y,512,512);g.fillStyle=d;g.globalAlpha=.18;for(let k=0;k<7;k++){g.beginPath();if(i%3===0)g.arc(x+256,y+256,40+k*48,0,7);else if(i%3===1)g.rect(x+k*80-20,y,34,512);else g.arc(x+(k*97)%512,y+(k*211)%512,60,0,7);i%3===0?(g.strokeStyle=d,g.lineWidth=12,g.stroke()):g.fill()}g.globalAlpha=1;let f=150;do{g.font=`900 ${f}px Arial Black,Arial`;f-=6}while(g.measureText(a).width>450);g.textAlign='center';g.fillText(a,x+256,y+275);g.font='700 36px Arial';g.fillText(b,x+256,y+350,460);g.restore()})}),false);

/* ---------- mesh building helpers ---------- */
class OldBag{constructor(){this.p=[];this.n=[];this.c=[];this.w=[];this.s=[]}
  v(x,y,z,nx,ny,nz,col,a,b,c,d,st,seed){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(col.r,col.g,col.b);this.w.push(a,b,c,d);this.s.push(st,seed)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aW',new THREE.Float32BufferAttribute(this.w,4));g.setAttribute('aS',new THREE.Float32BufferAttribute(this.s,2));return g}}
export const U={night:{value:0},time:{value:0},signs:{value:null},ads:{value:null}};
export function cityMaterial(far=false){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0});
  if(far)m.defines={...m.defines,FARB:1};m.customProgramCacheKey=()=>'city'+far;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNight:U.night,uTime:U.time,uSigns:U.signs});
    s.vertexShader='attribute vec4 aW;attribute vec2 aS;varying vec4 vW;flat varying vec2 vS;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;vS=aS;vP=position;');
    s.fragmentShader=`uniform float uNight,uTime;uniform sampler2D uSigns;varying vec4 vW;flat varying vec2 vS;varying vec3 vP;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float bx(float x,float a,float b,float w){x=fract(x);w=max(w,1e-4);float r=clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);return mix(r,b-a,smoothstep(.45,1.3,w));}
`+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
float wi=0.,lit=0.,sgn=0.,rev=0.;vec3 em=vec3(0.);float seed=vS.y;int st=int(vS.x+.5);vec2 q=vW.xy;vec2 fw=fwidth(q);vec2 id=floor(q);float far=smoothstep(.3,1.1,max(fw.x,fw.y));vec2 sh=vec2(0.);
#ifndef FARB
{vec3 a=dFdx(vP),b=dFdy(vP);vec3 n=normalize(cross(a,b)),V=normalize(vP-cameraPosition);if(dot(n,V)>0.)n=-n;float nv=max(-dot(n,V),.12),D=st==4?.38:st==1?.09:.2;vec3 W=V*(D/nv)+n*D;float aa=dot(a,a),bb=dot(b,b),ab=dot(a,b),det=max(aa*bb-ab*ab,1e-14);sh=(dot(W,a)*bb-dot(W,b)*ab)/det*dFdx(q)+(dot(W,b)*aa-dot(W,a)*ab)/det*dFdy(q);sh=clamp(sh,-.6,.6)*(1.-smoothstep(.04,.2,max(fw.x,fw.y)));}
#endif

#ifdef FARB
float gr=.5;
#else
float gr=vn(vP.xz*.15+vP.y*.11)*.5+vn(vec2(vP.x+vP.z,vP.y*.25)*1.1)*.5;
#endif
if(st==3){diffuseColor.rgb*=.75+.4*gr;}
else if(st==4){ // shop fronts
  float b=h1(vec2(id.x,seed*91.));float shop=step(.22,b);
  wi=bx(q.x,.05,.95,fw.x)*bx(q.y,.1,.68,fw.y)*shop;
  {vec2 f=q+sh-id;float ins=step(.05,f.x)*step(f.x,.95)*step(.1,f.y)*step(f.y,.68);rev=wi*(1.-ins);wi*=ins;float w2=fwidth(q.x)+.004;wi*=1.-smoothstep(.02+w2,.02,abs(f.x-.5))*.9;}
  float band=bx(q.x,.02,.98,fw.x)*bx(q.y,.72,.96,fw.y)*shop;
  float k=floor(h1(vec2(id.x+3.,seed*37.))*64.);vec2 f=fract(q);vec2 t=vec2((f.x-.02)/.96,(f.y-.72)/.24);
  vec3 sg=textureGrad(uSigns,vec2((mod(k,4.)+clamp(t.x,0.01,.99))/4.,1.-(floor(k/4.)+1.-clamp(t.y,.02,.98))/16.),dFdx(q)*.25,dFdy(q)*.06).rgb;
  diffuseColor.rgb*=.8+.3*gr;diffuseColor.rgb=mix(diffuseColor.rgb,sg,band);sgn=band;
  lit=step(.3,h1(vec2(id.x+9.,seed)));em=sg*band*uNight*.9*step(.35,b);
  vec3 inn=mix(vec3(1.,.78,.5),vec3(.8,.92,1.),step(.7,b))*(.5+.6*vn(q*vec2(9.,7.)+seed));em+=inn*wi*lit*(uNight*.8+.22);
  diffuseColor.rgb*=1.-.5*rev;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.06,.07),wi);
}else if(st<3){
  float top=step(vW.z,q.y);float u0=.2,u1=.8,v0=.22,v1=.8;
  if(st==1){u0=.045;u1=.955;v0=.2;v1=.97;}else if(st==2){u0=.27;u1=.73;v0=.2;v1=.76;}else if(fract(seed*7.)>.6){u0=.3;u1=.7;}
  wi=bx(q.x,u0,u1,fw.x)*bx(q.y,v0,v1,fw.y)*(1.-top);{vec2 f=q+sh-id;float ins=step(u0,f.x)*step(f.x,u1)*step(v0,f.y)*step(f.y,v1);if(length(sh)>.0005){rev=wi*(1.-ins);wi*=ins;}}
  float r1=h1(id+seed*71.),r2=h1(vec2(id.y,seed*13.));
  if(st!=1){ // brick courses, sills, darker wall under each sill, cornice
    float c=bx(vP.y*3.6,.0,.14,fwidth(vP.y)*3.6);diffuseColor.rgb*=1.-.16*c;
    float sill=bx(q.x,u0-.05,u1+.05,fw.x)*bx(q.y,v0-.07,v0,fw.y)*(1.-top);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.59,.53),sill*.7);
    diffuseColor.rgb*=.78+.4*gr;diffuseColor.rgb*=mix(1.,.72,top*bx(q.y-vW.z,.0,.12,fw.y));diffuseColor.rgb*=1.+.18*top;
    float bar=bx(q.y+sh.y,mix(v0,v1,.5)-.02,mix(v0,v1,.5)+.02,fw.y);wi*=1.-.8*bar;
  }else{diffuseColor.rgb*=.85+.2*gr;}
  float shade=smoothstep(v1-.13,v1,fract(q.y))*(1.-far);
  float blind=step(.62,r1)*step(mix(v0,v1,.25+.7*fract(r1*17.)),fract(q.y))*(1.-far)*(st==1?0.:1.);
  vec3 glass=mix(vec3(.055,.07,.085),vec3(.10,.13,.16),mix(r1,.5,far));if(st==1)glass=mix(glass,diffuseColor.rgb*.45+vec3(.03,.05,.07),.65);
  glass=mix(glass,vec3(.55,.52,.46),blind*.75);diffuseColor.rgb*=1.-.45*rev;
  diffuseColor.rgb=mix(diffuseColor.rgb,glass*(1.-.55*shade),wi);
  float occ=st==1?.34+.4*step(.62,r2):.36;occ*=uNight;lit=mix(step(1.-occ,h1(id*1.7+seed*3.)),occ,far);
  vec3 lc=mix(vec3(1.,.66,.34),vec3(1.,.88,.7),fract(r1*9.));if(st==1)lc=mix(vec3(1.,.84,.62),vec3(.78,.9,1.),step(.5,fract(seed*5.)));
  em=lc*wi*lit*(.35+.6*fract(r1*31.))*(1.-.4*shade);wi*=1.-blind*.7;
}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.09,wi);roughnessFactor=mix(roughnessFactor,.45,sgn);')
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,st==1?.55:.3,wi);diffuseColor.rgb+=wi*(st==1?vec3(.10,.13,.16):vec3(.03));')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(wi>.01&&st!=3){vec2 j=vec2(h1(id+seed)-.5,h1(id+seed+7.)-.5)*.045*(1.-far);normal=normalize(normal+vec3(j,0.)*wi);}')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=em*.72;')};
  return m}
const PAL=['8a4b3c','9a5a45','7a4436','b09070','c2ae8c','a89a86','8c857b','bcb3a2','6e4a3a','a5745a','d0c4ab','948f8a'].map(c=>new THREE.Color('#'+c)),GLASS=['5f7f92','6d8794','4c6a7c','7d8f98','3f5866','6b7f78','8896a0'].map(c=>new THREE.Color('#'+c));
const ROOF=['55534f','6a665f','47464a','7b766d'].map(c=>new THREE.Color('#'+c)),CH=200;

const TRIM=new THREE.Color('#2a2b2e'),STONE=new THREE.Color('#b5aea0'),AWN=['#1f5a3c','#7c1f1f','#1f3d6b','#c9552a','#2b2d33','#a87a1c'].map(c=>new THREE.Color(c)),AWD=AWN.map(c=>c.clone().multiplyScalar(.5));
const opensOf=b=>{const o=SHOPS_IN.filter(s=>s.b===b.i);return o.length?o:null};
function wallsAndRoof(bag,p,lo,h,style,col,seed,roof,rh,ground,ex=null,opens=null){const lighter=ex&&col.clone().lerp(STONE,.35);
  const n=p.length/2;let cx=0,cz=0,ar=0;for(let i=0;i<n;i++){const j=(i+1)%n;cx+=p[i*2]/n;cz+=p[i*2+1]/n;ar+=p[i*2]*p[j*2+1]-p[j*2]*p[i*2+1]}ar=Math.abs(ar/2);
  if(roof&&ar<2500){if(!rh)rh=Math.min((h-lo)*.6,Math.sqrt(ar)*.45);rh=Math.min(rh,h-lo)}else rh=0;
  const top=h-rh,g=ground&&top-lo>6?4.6:0,fh0=style===1?3.9:3.5,body=top-lo-g,fl=Math.max(1,Math.round((body-1)/fh0)),fh=body/(fl+.28);
  for(let i=0;i<n&&top-lo>.3;i++){const j=(i+1)%n;let ax=p[i*2],az=p[i*2+1],bx=p[j*2],bz=p[j*2+1];const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz);if(l<.05)continue;const nx=dz/l,nz=-dx/l;{const o=p.out&&p.out[i];if(o){ax+=nx*o;bx+=nx*o;az+=nz*o;bz+=nz*o}}
    const quad=(y0,y1,u,v0,v1,z,st)=>{const V=(x,zz,y,a,b)=>bag.v(x,y,zz,nx,0,nz,col,a,b,z,0,st,seed);V(bx,bz,y0,0,v0);V(ax,az,y0,u,v0);V(ax,az,y1,u,v1);V(bx,bz,y0,0,v0);V(ax,az,y1,u,v1);V(bx,bz,y1,0,v1)};
    const op=opens&&opens.find(o=>o.i===i);if(op){const X=t=>[bx+(ax-bx)*t,bz+(az-bz)*t],part=(t0,t1,y0,y1,u0,u1,v0,v1,st,cc)=>{const A=X(t0),B=X(t1);for(const[P,y,u,v]of[[A,y0,u0,v0],[B,y0,u1,v0],[B,y1,u1,v1],[A,y0,u0,v0],[B,y1,u1,v1],[A,y1,u0,v1]])bag.v(P[0],y,P[1],nx,0,nz,cc,u,v,0,0,st,seed)},t0=op.q/op.k,t1=(op.q+2)/op.k;if(op.q)part(0,t0,lo,lo+g,0,op.q-1e-4,0,.9999,4,col);if(op.q+2<op.k)part(t1,1,lo,lo+g,op.q+2+1e-4,op.k,0,.9999,4,col);part(t0,t1,SHOPS_IN.some(s=>s.b===opens[0].b&&s.dw>1)?3.75:3.18,lo+g,0,0,0,0,3,col)}
    else if(g){const k=l<2.4?0:Math.max(1,Math.round(l/5));quad(lo,lo+g,k||.04,k?0:.02,k?.9999:.04,0,k?4:3)}
    const bays=l<1.6?0:Math.max(1,Math.round(l/(style===1?1.7:style===2?2.3:2.7)));quad(lo+g,top,bays,bays?0:900,bays?fl+.28:901,bays?fl:0,style);
    if(ex&&!(p.hid&&p.hid[i])){const slab=(t0,t1,y0,y1,d,front,c,d0=0)=>{ // a box standing out from the wall
        const X=(t,o)=>[bx+(ax-bx)*t+nx*o,bz+(az-bz)*t+nz*o],[p0,p1,w0,w1]=[X(t0,d),X(t1,d),X(t0,d0),X(t1,d0)],F=(P,N,cc,W)=>{for(const k of[0,1,2,0,2,3]){const q=P[k],w=W?W[k]:[0,0];bag.v(q[0],q[1],q[2],...N,cc,w[0],w[1],0,0,W?4:3,seed)}},v=(p,y)=>[p[0],y,p[1]];
        F([v(p0,y0),v(p1,y0),v(p1,y1),v(p0,y1)],[nx,0,nz],c,front);F([v(p0,y1),v(p1,y1),v(w1,y1),v(w0,y1)],[0,1,0],c);F([v(w0,y0),v(w1,y0),v(p1,y0),v(p0,y0)],[0,-1,0],c);F([v(w0,y0),v(p0,y0),v(p0,y1),v(w0,y1)],[(bx-ax)/l,0,(bz-az)/l],c);F([v(p1,y0),v(w1,y0),v(w1,y1),v(p1,y1)],[(ax-bx)/l,0,(az-bz)/l],c)};
      if(g&&l>=2.4){const k=Math.max(1,Math.round(l/5));for(let b=0;b<k;b++){if(op&&(b===op.q||b===op.q+1))continue;{const t=(b+.5)/k,X=bx+(ax-bx)*t+nx*.6,Z=bz+(az-bz)*t+nz*.6;if(!op&&inRoom(X,Z))continue}const u=t=>b+t;slab((b+.02)/k,(b+.98)/k,lo+g*.72,lo+g*.96,.2,[[u(.02),.72],[u(.98),.72],[u(.98),.96],[u(.02),.96]],TRIM);
          slab((b-.035)/k<0?0:(b-.035)/k,(b+.035)/k,lo,lo+g*.72,.13,null,col);const H=hash(b+seed*77,i);if(H<.34&&l/k>2.6){const c=AWN[Math.floor(H*29)%AWN.length],t0=(b+.05)/k,t1=(b+.95)/k,X=(t,o)=>[bx+(ax-bx)*t+nx*o,bz+(az-bz)*t+nz*o],y0=lo+g*.7,y1=lo+g*.57,a=X(t0,.14),d=X(t1,.14),e=X(t0,1.15),f=X(t1,1.15),tri=(P,N)=>{for(const[K,e]of[[P,1],[[P[0],P[2],P[1]],.55]])for(const q of K)bag.v(q[0],q[2],q[1],...N,e===1?c:AWD[AWN.indexOf(c)],0,0,0,0,3,seed)};
            tri([[...e,y1],[...f,y1],[...d,y0],[...e,y1],[...d,y0],[...a,y0]],[nx*.5,.86,nz*.5]);const u=.07;tri([[...f,y1-u],[...e,y1-u],[...a,y0-u],[...f,y1-u],[...a,y0-u],[...d,y0-u]],[-nx*.4,-.9,-nz*.4]);tri([[...e,y1-.24],[...f,y1-.24],[...f,y1],[...e,y1-.24],[...f,y1],[...e,y1]],[nx,0,nz]);tri([[...f,y1-.24],[...e,y1-.24],[...e,y1],[...f,y1-.24],[...e,y1],[...f,y1]],[-nx,0,-nz]);tri([[...a,y1],[...e,y1],[...a,y0],[...a,y1],[...a,y0],[...e,y1]],[(bx-ax)/l,.3,(bz-az)/l]);tri([[...d,y1],[...f,y1],[...d,y0],[...d,y1],[...d,y0],[...f,y1]],[(ax-bx)/l,.3,(az-bz)/l])}}
        slab(0,1,lo+g-.06,lo+g+.24,.26,null,STONE)}
      if(style!==1&&l>1.2){const T=.34/l;if(!rh)slab(-T,1+T,top-.75,top+.35,.34,null,lighter);if(!rh)slab(-T*.5,1+T*.5,top-1.05,top-.75,.17,null,lighter);
        const fe=ex.esc;if(fe&&style!==1&&g&&l>9&&top<42&&top>13&&hash(seed*91,i)<.42){const m=nearestEdge((ax+bx)/2+nx*6,(az+bz)/2+nz*6,1);if(m&&m.d<m.e.w/2+9){const fhh=(top-lo-g)/(fl+.28),t=.3+.4*hash(i,seed*13),x=bx+(ax-bx)*t+nx*.02,z=bz+(az-bz)*t+nz*.02;for(let f=0;f<fl;f++)fe.push([x,lo+g+f*fhh+.32,z,Math.atan2(-nz,nx),fhh/3.1])}}}}}
  const rc=ROOF[Math.floor(seed*997)%4];
  if(rh>0){const N=roof===2?5:1,ring=k=>{const t=k/N,s=roof===2?Math.cos(t*Math.PI/2):1-t,y=roof===2?Math.sin(t*Math.PI/2):t;return[s,top+rh*y]};
    const c=col.clone().multiplyScalar(roof===2?.9:.8);
    for(let k=0;k<N;k++){const[s0,y0]=ring(k),[s1,y1]=ring(k+1);for(let i=0;i<n;i++){const j=(i+1)%n,X=(q,s)=>cx+(p[q*2]-cx)*s,Z=(q,s)=>cz+(p[q*2+1]-cz)*s,A=[X(j,s0),y0,Z(j,s0)],B=[X(i,s0),y0,Z(i,s0)],C=[X(i,s1),y1,Z(i,s1)],D=[X(j,s1),y1,Z(j,s1)];
      const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];let a=e1[1]*e2[2]-e1[2]*e2[1],b=e1[2]*e2[0]-e1[0]*e2[2],d=e1[0]*e2[1]-e1[1]*e2[0],m=Math.hypot(a,b,d)||1;a/=m;b/=m;d/=m;for(const q of s1>.001?[A,B,C,A,C,D]:[A,B,C])bag.v(q[0],q[1],q[2],a,b,d,c,0,0,0,0,3,seed)}}
  }else{const ct=[];for(let i=0;i<n;i++)ct.push(new THREE.Vector2(p[i*2],p[i*2+1]));for(const f of THREE.ShapeUtils.triangulateShape(ct,[])){const[a,b,c]=f.map(k=>ct[k]),s=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);for(const q of s<0?[a,b,c]:[a,c,b])bag.v(q.x,top,q.y,0,1,0,rc,0,0,0,0,3,seed)}}
  return{cx,cz,ar,top}}

// The map has buildings that share a wall in exactly the same place, and those flicker as the camera moves. Where that
// happens, the taller one (or the one with a real door) is moved a few centimetres out so it always wins.
export function unstick(){const E=[],G=new Map(),K=8;for(const b of BLD){const p=b.p,n=p.length/2;for(let i=0;i<n;i++){const j=(i+1)%n,ax=p[i*2],az=p[i*2+1],dx=p[j*2]-ax,dz=p[j*2+1]-az,l=Math.hypot(dx,dz);if(l<.4)continue;const nx=dz/l,nz=-dx/l;E.push({b,i,l,ux:dx/l,uz:dz/l,ax,az,nx,nz,off:0,w:(opensOf(b)?1e6:0)+b.h*100+b.i*1e-4})}}
  for(const e of E){const S=new Set(),m=Math.ceil(e.l/4);for(let k=0;k<=m;k++){const t=e.l*k/m;S.add(Math.floor((e.ax+e.ux*t)/K)*20011+Math.floor((e.az+e.uz*t)/K))}e.S=S;for(const k of S){let a=G.get(k);if(!a)G.set(k,a=[]);a.push(e)}}
  E.sort((a,b)=>a.w-b.w);let hits=0;for(const e of E){const seen=new Set();let need=0;for(const k of e.S)for(let q=0;q<9;q++)for(const o of G.get(k+(q%3-1)*20011+(q/3|0)-1)||[]){if(o===e||o.b===e.b||o.w>=e.w||seen.has(o))continue;seen.add(o);if(e.nx*o.nx+e.nz*o.nz<.996||Math.min(e.b.h,o.b.h)-Math.max(e.b.lo,o.b.lo)<.3)continue;
      const t0=(o.ax-e.ax)*e.ux+(o.az-e.az)*e.uz,t1=t0+o.l*(o.ux*e.ux+o.uz*e.uz),lo=Math.max(0,Math.min(t0,t1)),hi=Math.min(e.l,Math.max(t0,t1));if(hi-lo<.25)continue;const d=(o.ax-e.ax)*e.nx+(o.az-e.az)*e.nz,s=(o.nx*e.ux+o.nz*e.uz),D=d; // how far the other wall sits in front of this one
      if(Math.abs(D)<.16){need=Math.max(need,D+o.off+.07);if(hi-lo>o.l*.7&&e.b.lo<=o.b.lo+.5&&!opensOf(o.b))(o.b.p.hid||(o.b.p.hid={}))[o.i]=1}}
    if(need>0){e.off=Math.min(.45,need);(e.b.p.out||(e.b.p.out={}))[e.i]=e.off;hits++}}return[hits,E.length]}

export const LAMPS=[],HYD=[],SIGNALS=[],VENTS=[],PARKED=[];
export function buildWorld(scene){
  unstick();
  U.signs.value=signs();U.ads.value=ads();
  const cityMat=cityMaterial(),farMat=cityMaterial(true),chunks=new Map(),outer=new Map();
  const chunkAt=(x,z)=>{const i=Math.floor(x/CH),j=Math.floor(z/CH),k=i+','+j;let c=chunks.get(k);if(!c)chunks.set(k,c={k,x:(i+.5)*CH,z:(j+.5)*CH,b:[],trees:[],lamps:[],hyds:[],sigs:[],props:[],near:null});return c};
  const addProp=(k,x,z,h=0,r=0,y=0,o={})=>{const p={k,x,z,h,y,r,...o};chunkAt(x,z).props.push(p);if(r)addPost(p);return p};
  const bagAt=(x,z)=>{const k=Math.floor(x/600)+','+Math.floor(z/600);let b=outer.get(k);if(!b)outer.set(k,b=new Bag());return b};
  const styled=b=>{if(b.sty)return b.sty;const seed=hash(b.i,3);let col=b.col?new THREE.Color('#'+b.col):PAL[Math.floor(seed*PAL.length)].clone();
    let st=b.mat===1||(b.y>=1958&&b.h>55)||(!b.col&&b.h>110&&!b.y)?1:b.mat===2||b.h<26?2:0;if(b.lo>200)st=0;
    if(st===1){const g=GLASS[Math.floor(seed*GLASS.length)];col=b.col?col.lerp(g,.5):g.clone()}
    const L=col.r*.3+col.g*.6+col.b*.1;if(L<.06)col.lerp(new THREE.Color('#77726c'),.5);if(L>.62)col.multiplyScalar(.62/L);return b.sty={seed,col,st}};
  for(const b of BLD)chunkAt(b.p[0],b.p[1]).b.push(b);
  for(const c of chunks.values()){const bag=new Bag();for(const b of c.b){const{seed,col,st}=styled(b);wallsAndRoof(bag,b.p,b.lo,b.h,st,col,seed,b.roof,b.rh,!!opensOf(b),null,opensOf(b))}c.far=new THREE.Mesh(bag.geo(),farMat);push(c.far.geometry);scene.add(c.far)}
  // full detail is built a few buildings at a time so driving never stutters; returns true when finished
  function buildNear(c,ms){const J=c.job||(c.job={bag:new Bag(24000),i:0,towers:[],acs:[],esc:[]}),t=performance.now();
    while(J.i<c.b.length){const b=c.b[J.i++],{seed,col,st}=styled(b),p=b.p,r=wallsAndRoof(J.bag,p,b.lo,b.h,st,col,seed,b.roof,b.rh,b.lo<1,{esc:J.esc},opensOf(b));
      if(!b.roof&&r.ar>90&&r.ar<1600&&b.h>16&&b.h<120&&inFlat(r.cx,r.cz,p)){if(st!==1&&seed>.55)J.towers.push([r.cx+2,b.h,r.cz,.8+seed*.4]);else J.acs.push([r.cx,b.h,r.cz,seed])}
      if(performance.now()-t>ms)return false}
    const m=new THREE.Mesh(J.bag.geo(),cityMat);m.castShadow=m.receiveShadow=true;c.near={mesh:m,towers:J.towers,acs:J.acs,esc:J.esc};c.job=null;return true}
  // the rest of the city, seen from a distance
  for(let x=-3400;x<3500;x+=62)for(let z=-3200;z<3000;z+=80){const cx=x+(((x/250)|0)%2)*6,side=x<-2560&&x>-2960?1:x>2700&&x<3060?1:z<-2420&&z>-2780?2:z>2230&&z<2590?2:0;if(!side||((x%248)+248)%248>190)continue;const s=hash(x,z);if(s<.08)continue;
    const w=46+s*12,d=56,h=side===2?16+Math.pow(hash(z,x),3)*130+s*18:9+Math.pow(hash(z,x),4)*95+s*10;wallsAndRoof(bagAt(cx,z),[cx,z,cx+w,z,cx+w,z+d,cx,z+d],0,h,h>60&&s>.5?1:h<26?2:0,PAL[Math.floor(s*PAL.length)],s,0,0,true)}
  for(const b of outer.values()){const m=new THREE.Mesh(b.geo(),farMat);push(m.geometry);scene.add(m)}

  /* ground: flat layers painted in order, so nothing flickers */
  let order=-50;const layer=(tris,mat,us=1/9,y=0,keep=0)=>{const ex=tris.ex,g=new THREE.BufferGeometry(),n=tris.length/2,gm=mat.normalMap,pos=new Float32Array(n*3),uv=mat.map&&new Float32Array(n*2),nr=new Float32Array(n*3),R=gm&&new Float32Array(n*3);let w=0;for(let i=0;i<tris.length;i+=6){const s=(tris[i+2]-tris[i])*(tris[i+5]-tris[i+1])-(tris[i+3]-tris[i+1])*(tris[i+4]-tris[i]);for(let q=0;q<3;q++,w++){const k=s<0?q:q&&3-q,x=tris[i+k*2],z=tris[i+k*2+1];pos[w*3]=x;pos[w*3+1]=y;pos[w*3+2]=z;nr[w*3+1]=1;if(uv){uv[w*2]=x*us;uv[w*2+1]=z*us}if(R){const e=i/2*3+k*3;if(ex){R[w*3]=ex[e];R[w*3+1]=ex[e+1];R[w*3+2]=ex[e+2]}else R[w*3]=99}}}
    const B=(a,z)=>new THREE.BufferAttribute(a,z);g.setAttribute('position',B(pos,3));if(uv)g.setAttribute('uv',B(uv,2));g.setAttribute('normal',B(nr,3));if(R)g.setAttribute('aR',B(R,3));pack(g);mat.depthTest=false;mat.depthWrite=false;if(keep){mat.stencilWrite=true;mat.stencilRef=1;mat.stencilFunc=THREE.NotEqualStencilFunc}const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=order++;scene.add(m);return m};
  const quad=(t,a,b,c,d)=>t.push(...a,...b,...c,...a,...c,...d),std=o=>new THREE.MeshStandardMaterial({roughness:.95,...o});
  layer([-9000,-9000,9000,-9000,9000,9000,-9000,-9000,9000,9000,-9000,9000],std({color:'#1f4658',roughness:.22,metalness:.2}));
  const poly=(t,f)=>{const ct=[];for(let i=0;i<f.length;i+=2)ct.push(new THREE.Vector2(f[i],f[i+1]));for(const q of THREE.ShapeUtils.triangulateShape(ct,[]))for(const k of q)t.push(ct[k].x,ct[k].y)};
  const gt=[],wt=[];for(const[,f]of MAP.parks)poly(gt,f);for(const f of MAP.water)poly(wt,f);
  const strip=(t,e,w,s0=0,s1=e.len,off=0)=>{const S=[s0,...e.cum.filter(c=>c>s0+.1&&c<s1-.1),s1];for(let i=1;i<S.length;i++){const a=ptAt(e,S[i-1]+.01),b=ptAt(e,S[i]-.01),tx=b[2],tz=b[3],P=(q,o)=>[q[0]-tz*o,q[1]+tx*o];quad(t,P(a,off-w/2),P(a,off+w/2),P(b,off+w/2),P(b,off-w/2));if(t.ex){const L=[-w/2,w/2,w/2,-w/2],hw=e.ln*1.6,ph=e.ow&&e.ln%2?.5:0;for(const k of[0,1,2,0,2,3])t.ex.push(L[k],hw,ph)}}};
  const disc=(t,x,z,r,n=18)=>{for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;t.push(x,z,x+Math.cos(a)*r,z+Math.sin(a)*r,x+Math.cos(b)*r,z+Math.sin(b)*r);if(t.ex)t.ex.push(99,0,0,99,0,0,99,0,0)}};
  const corner=(t,o,ex)=>{const a=Math.atan2(o.az-o.z,o.ax-o.x);let b=Math.atan2(o.bz-o.z,o.bx-o.x)-a;b=Math.atan2(Math.sin(b),Math.cos(b));const r=o.r-ex,A=i=>[o.x+Math.cos(a+b*i/8)*r,o.z+Math.sin(a+b*i/8)*r];for(let i=0;i<8;i++){const p=A(i),q=A(i+1);t.push(o.Cx,o.Cz,...p,...q);if(t.ex)t.ex.push(99,0,0,99,0,0,99,0,0)}};
  const roads=ex=>{const t=[];t.ex=[];for(const e of EDGES){strip(t,e,e.w+ex*2);for(let k=1;k<e.p.length-1;k++)disc(t,e.p[k][0],e.p[k][1],e.w/2+ex,12)}for(const n of NODES)if(n.jr)disc(t,n.x,n.z,n.jr+ex);for(const o of CORNERS)corner(t,o,ex);return t};
  const roadT=roads(0);layer(roadT,groundMat('road'),1,-CURB);
  const white=[],yel=[];
  for(const e of EDGES){const s0=e.ins[0],s1=e.len-e.ins[1];
    if(e.ow){for(let l=1;l<e.ln;l++)for(let s=s0+4;s<s1-4;s+=10)strip(white,e,.14,s,Math.min(s+3.2,s1),(l-e.ln/2)*3.2)}
    else{if(s1-s0>6){strip(yel,e,.13,s0+2,s1-2,-.15);strip(yel,e,.13,s0+2,s1-2,.15)}const h=e.ln>>1;for(let l=1;l<h;l++)for(const q of[-1,1])for(let s=s0+4;s<s1-4;s+=10)strip(white,e,.14,s,Math.min(s+3.2,s1),q*l*3.2)}
    for(const end of[0,1]){const n=NODES[end?e.b:e.a];if(!n.sig||e.len<26||n.adj.length<3)continue;const at=end?e.len-e.ins[1]:e.ins[0],sg=end?1:-1;
      for(let o=-e.w/2+.8;o<e.w/2-.4;o+=1.25)strip(white,e,.62,Math.min(at+sg*.4,at+sg*3.4),Math.max(at+sg*.4,at+sg*3.4),o);
      if(e.ow?end:true)strip(white,e,e.ow?e.w-1:e.w/2-.5,Math.min(at-sg*1.2,at-sg*.7),Math.max(at-sg*1.2,at-sg*.7),e.ow?0:sg*e.w/4)}
    for(let s=s0+9;s<s1-9;s+=38){const q=ptAt(e,s),o=(hash(s,e.i)-.5)*e.w*.5,x=q[0]-q[3]*o,z=q[1]+q[2]*o;addProp('hole',x,z,hash(s,3)*6,0,-CURB);if(hash(e.i,s)>.86)VENTS.push([x,z])}}
  layer(white,wornPaint('#dbd9d0'),1,-CURB);layer(yel,wornPaint('#dda622'),1,-CURB);
  // curb faces: real upright stone, only seen from the road side
  {const p=[],n=[],R=[];for(const[x0,z0,x1,z1]of curbLines()){const l=Math.hypot(x1-x0,z1-z0);if(l<.004)continue;const nx=-(z1-z0)/l,nz=(x1-x0)/l,A=[x0,-CURB,z0],B=[x1,-CURB,z1],C=[x1,0,z1],D=[x0,0,z0];for(const q of[A,B,C,A,C,D]){p.push(...q);n.push(nx,0,nz);R.push(q[1]/CURB+1,q===A||q===D?0:l,(x0+z0)%2.4)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aR',new THREE.Float32BufferAttribute(R,3));const m=new THREE.Mesh(g,curbFace());m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=order++;scene.add(m);m.name='curb'}
  // cut the road's shape out of the sidewalk
  const cutT=roadT.slice(),RQ=(o,a,b)=>[o.x+o.nx*a+o.nz*b,o.z+o.nz*a-o.nx*b];for(const o of RAMPS)quad(cutT,RQ(o,-.1,-RW),RQ(o,-.1,RW),RQ(o,RL,RW),RQ(o,RL,-RW));
  {const m=new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide});m.stencilWrite=true;m.stencilRef=1;m.stencilZPass=THREE.ReplaceStencilOp;layer(cutT,m)}
  {const p=[],n=[],R=[],tri=(a,b,c,N)=>{for(const q of[a,b,c]){p.push(...q);n.push(...N);R.push(99,0,0)}};for(const o of RAMPS){const V=(a,b,y)=>{const q=RQ(o,a,b);return[q[0],y,q[1]]},A=V(0,-RW,-CURB+.012),B=V(0,RW,-CURB+.012),C=V(RL,RW,0),D=V(RL,-RW,0),k=CURB/RL,N=[-o.nx*k,1,-o.nz*k];tri(A,B,C,N);tri(A,C,D,N);for(const g of[1,-1])tri(V(0,g*RW,-CURB),V(0,g*RW,0),V(RL,g*RW,0),[-o.nz*g,.3,o.nx*g])}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2).map((_,i)=>p[(i>>1)*3+(i%2?2:0)]),2));g.setAttribute('aR',new THREE.Float32BufferAttribute(R,3));const mt=groundMat('walk');mt.side=THREE.DoubleSide;mt.depthTest=mt.depthWrite=false;mt.stencilWrite=true;mt.stencilRef=1;mt.stencilFunc=THREE.EqualStencilFunc;const m=new THREE.Mesh(g,mt);m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=order++;scene.add(m)}
  for(const o of RAMPS){const q=RQ(o,.42,0);addProp('pad',q[0],q[1],Math.atan2(o.nz,-o.nx),0,-CURB*(1-.42/RL)+.004)}
  const shape=(t,f)=>{const ct=f.map(p=>new THREE.Vector2(p[0],p[1]));for(const q of THREE.ShapeUtils.triangulateShape(ct,[]))for(const k of q)t.push(ct[k].x,ct[k].y)},solid=m=>{m.depthTest=m.depthWrite=true;m.depthFunc=THREE.AlwaysDepth;m.polygonOffset=true;m.polygonOffsetFactor=1.5;m.polygonOffsetUnits=6};
  {const a=[],b=[];shape(a,BOUNDS);shape(b,INNER);const g=std({map:grass()}),m=groundMat('walk');layer(a,g,1/9,0,1);solid(g);layer(b,m,1,0,1);solid(m)}
  // sea wall: a stone lip with a rail, all the way round
  {const p=[],n=[],c=[],q=(A,B,C,D,N,k)=>{for(const v of[A,B,C,A,C,D]){p.push(...v);n.push(...N);c.push(k,k*.98,k*.94)}};let run=0;for(const[ax,az,dx,dz]of ES){const l=Math.hypot(dx,dz);if(l<.01)continue;const ux=dx/l,uz=dz/l,nx=-uz,nz=ux,V=(t,o,y)=>[ax+ux*t+nx*o,y,az+uz*t+nz*o],bar=(t0,t1,o,h,y0,y1,k)=>{const a=(t,s,y)=>V(t,o+s*h,y);q(a(t0,1,y0),a(t1,1,y0),a(t1,1,y1),a(t0,1,y1),[nx,0,nz],k);q(a(t1,-1,y0),a(t0,-1,y0),a(t0,-1,y1),a(t1,-1,y1),[-nx,0,-nz],k);q(a(t0,-1,y1),a(t0,1,y1),a(t1,1,y1),a(t1,-1,y1),[0,1,0],k)};bar(0,l,0,.3,-3,.42,.42);bar(0,l,0,.035,1.0,1.07,.06);bar(0,l,0,.02,.7,.73,.06);for(let t=2.4-run%2.4;t<l;t+=2.4)bar(t-.035,t+.035,0,.035,.42,1.04,.06);run+=l}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,std({vertexColors:true,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m)}
  layer(gt,std({map:grass()}),1/9,0,1);{const t=[],o=[[-9000,-9000],[9000,-9000],[9000,9000],[-9000,9000]].map(p=>new THREE.Vector2(...p)),h=BOUNDS.map(p=>new THREE.Vector2(...p)),A=[...o,...h];for(const q of THREE.ShapeUtils.triangulateShape(o,[h]))for(const k of q)t.push(A[k].x,A[k].y);const m=std({color:'#1f4658',roughness:.22,metalness:.2});layer(t,m);}for(const q of[[-9000,-9000,-2540,9000],[2680,-9000,9000,9000],[-9000,-9000,9000,-2400],[-9000,2210,9000,9000]])layer([q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[1],q[2],q[3],q[0],q[3]],std({color:'#5d625e'}));if(wt.length)layer(wt,std({color:'#35575f',roughness:.12,metalness:.3}),1/9,0,1);layer(roads(.24),groundMat('curb'),1,0,1);

  {const t=[];for(const s of STATIONS){const P=(a,o)=>[s.x+s.ux*a+s.nx*o,s.z+s.uz*a+s.nz*o];quad(t,P(-SL/2,-SW),P(-SL/2,SW),P(SL/2,SW),P(SL/2,-SW))}
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.01,.01,.012,1.);gl_FragDepth=1.;}'});layer(t,m,1,.004);m.depthTest=true;m.depthWrite=true;m.depthFunc=THREE.AlwaysDepth}
  /* street furniture */
  const r3=(r,q)=>Math.atan2(-r[2]*q,r[3]*q)+Math.PI/2;const trees=[],park=(x,z)=>MAP.parks.some(p=>inFlat(x,z,p[1]))&&edgeDist(x,z)[0]>3||onShore(x,z)&&edgeDist(x,z)[0]>4;
  for(const e of EDGES){const s0=e.ins[0]+3,s1=e.len-e.ins[1]-3,st=e.ln<=2;
    for(let s=s0,k=0;s<s1;s+=15,k++)for(const q of[-1,1]){const r=ptAt(e,s+q*2),H=hash(e.i*3+q,k);const at=o=>[r[0]-r[3]*q*(e.w/2+o),r[1]+r[2]*q*(e.w/2+o)];
      if((k+(q>0?1:0))%2===0){const[x,z]=at(.7);if(!inBuilding(x,z)&&!nearDoor(x,z))LAMPS.push({x,z,h:Math.atan2(-r[2]*q,-r[3]*q),k:'lamp'})}
      else if(st?H<.55:H<.22){const[x,z]=at(1.1);if(!inBuilding(x,z)&&edgesClear(x,z)){trees.push([x,z,.75+H*.6]);addProp('pit',x,z,r3(r,q))}}
      else if(H>.94){const[x,z]=at(.8);if(!inBuilding(x,z)&&!nearDoor(x,z))HYD.push({x,z,h:0,k:'hyd'})}
      else{const T=st?[['can',.33,.75],['bike',.35,.8],['sign',.1,.45],['mail',.36,.8],['planter',.5,1.0],['meter',.1,.45],['cones',.3,.9],['meter',.1,.45]]:[['can',.33,.75],['news',.4,.75],['bench',.4,1.0],['shelter',.5,1.25],['cart',.75,1.35],['bike',.35,.8],['planter',.5,1.0],['mail',.36,.8],['sign',.1,.45]],[K,R_,o]=T[Math.floor(hash(e.i*5+q*2,k*3+1)*T.length)],[x,z]=at(o),far=at(o+(K==='shelter'||K==='cart'?2.6:1.7));if(hash(k,e.i+q)<.8&&!inBuilding(x,z)&&!inBuilding(...far)&&edgesClear(x,z))addProp(K,x,z,r3(r,q),R_,0,K==='cart'?{q:[-r[3]*q,r[2]*q]}:{})}}
    for(const q of[-1,1])for(let s=s0+6;s<s1-3;s+=46){const r=ptAt(e,s),o=e.w/2-.32;addProp('drain',r[0]-r[3]*q*o,r[1]+r[2]*q*o,r3(r,q),0,-CURB)}
    // covered walkways where a building is being worked on
    if(hash(e.i,41)>.86&&s1-s0>30){const q=hash(e.i,43)>.5?1:-1,a=s0+2+hash(e.i,44)*(s1-s0-28),N=5+Math.floor(hash(e.i,45)*4);for(let i=0;i<N;i++){const r=ptAt(e,a+i*3),at=o=>[r[0]-r[3]*q*(e.w/2+o),r[1]+r[2]*q*(e.w/2+o)],[x,z]=at(.95);if(inBuilding(...at(3.45))||inBuilding(x,z)||!edgesClear(x,z))continue;const c=chunkAt(x,z);addProp('shed',x,z,r3(r,q),.09)}}
    if(st)for(const q of[-1,1])for(let s=s0+4,k=0;s<s1-4;s+=6.1,k++){const H=hash(e.i*7+q,k+90);{const r=ptAt(e,s),o=e.w/2-1.15;if(H<.6&&!nearDoor(r[0]-r[3]*q*o,r[1]+r[2]*q*o))PARKED.push({e,q,s,H,id:PARKED.length})}}
    for(const end of[0,1]){const n=NODES[end?e.b:e.a];if(!n.sig||n.adj.length<3||e.len<26||(!end&&e.ow))continue;const d=end?1:-1,q=along(e,d,e.len-insAt(e,d,true)-.4,e.w/2+.6);SIGNALS.push({x:q[0],z:q[1],h:Math.atan2(q[2],q[3]),n,ax:axisOf(q[2],q[3]),w:e.w})}}
  function edgesClear(x,z){if(nearDoor(x,z))return false;for(const e of edgesNear(x,z,1))if(project(e,x,z)[0]<e.w/2+.5)return false;return true}
  let cnt=0;for(let x=-1560;x<2000;x+=9)for(let z=-1760;z<1560;z+=9){const X=x+hash(x,z)*8,Z=z+hash(z,x)*8;if(cnt<9000&&hash(X,Z)>.3&&park(X,Z)&&!inBuilding(X,Z)&&edgesClear(X,Z)&&!MAP.water.some(f=>inFlat(X,Z,f))){trees.push([X,Z,.9+hash(Z,X)*.7]);cnt++}}
  for(const t of trees)addPost({x:t[0],z:t[1],r:.28,k:'tree'});
  for(const l of LAMPS)addPost(Object.assign(l,{r:.14}));for(const l of HYD)addPost(Object.assign(l,{r:.2}));
  for(const t of trees)chunkAt(t[0],t[1]).trees.push(t);for(const l of LAMPS)chunkAt(l.x,l.z).lamps.push(l);for(const l of HYD)chunkAt(l.x,l.z).hyds.push(l);for(const q of SIGNALS)chunkAt(q.x,q.z).sigs.push(q);
  for(const c of chunks.values())if(!c.far){c.far=new THREE.Object3D()}
  tiles(scene);return{chunks:[...chunks.values()],buildNear,CH}}

/* Times Square screens */
export function screens(scene){const pos=[],uv=[],sd=[],nr=[];let n=0;
  for(const b of BLD){if(b.lo>2.5||b.h<14)continue;const p=b.p,m=p.length;for(let i=0;i<m;i+=2){const j=(i+2)%m,ax=p[i],az=p[i+1],bx=p[j],bz=p[j+1],l=Math.hypot(bx-ax,bz-az),mx=(ax+bx)/2,mz=(az+bz)/2;if(l<8||Math.abs(mz-15)>270||Math.abs(mx)>120)continue;const nx=(bz-az)/l,nz=-(bx-ax)/l;
    const r=nearestEdge(mx+nx*9,mz+nz*9,1);if(!r||r.d>34||(!/7th|Broadway/.test(r.e.name)&&hash(b.i,i)<.45)||inBuilding(mx+nx*2,mz+nz*2))continue;
    let y=6;const top=Math.min(b.h-1,52);while(y<top-4&&n<220){const H=Math.min(top-y,6+hash(n,i)*13),w=Math.min(l-1.2,H*(1.1+hash(i,n)*1.3)),c=(hash(n,7)-.5)*(l-w-1)*.8,dx=(bx-ax)/l,dz=(bz-az)/l,cx=mx+dx*c+nx*.45,cz=mz+dz*c+nz*.45,s=hash(n,5);
      const L=[cx+dx*w/2,cz+dz*w/2],R=[cx-dx*w/2,cz-dz*w/2],V=(q,yy,u,v)=>{pos.push(q[0],yy,q[1]);uv.push(u,v);sd.push(s);nr.push(nx,0,nz)};V(L,y,0,0);V(R,y,1,0);V(R,y+H,1,1);V(L,y,0,0);V(R,y+H,1,1);V(L,y+H,0,1);y+=H+.7;n++}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('aSeed',new THREE.Float32BufferAttribute(sd,1));
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:U.ads.value},uTime:U.time,uNight:U.night},vertexShader:'attribute float aSeed;varying vec2 vU;flat varying float vS;varying float vD;void main(){vU=uv;vS=aSeed;vec4 p=modelViewMatrix*vec4(position,1.);vD=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform sampler2D t;uniform float uTime,uNight;varying vec2 vU;flat varying float vS;varying float vD;void main(){float T=uTime*.16+vS*37.;float k=floor(mod(floor(T)*7.+vS*16.,16.));float f=fract(T);float wipe=smoothstep(0.,.06,f);vec2 u=clamp(vU,.004,.996);vec2 c=vec2(mod(k,4.),floor(k/4.));vec3 col=textureGrad(t,vec2((c.x+u.x)/4.,1.-(c.y+1.-u.y)/4.),dFdx(vU)*.25,dFdy(vU)*.25).rgb;col*=.88+.12*sin(vU.y*9.-uTime*3.+vS*20.);col=mix(vec3(1.),col,wipe);vec2 e=smoothstep(vec2(0.),vec2(.015),vU)*smoothstep(vec2(0.),vec2(.015),1.-vU);col*=e.x*e.y;gl_FragColor=vec4(col*(1.0+uNight*.35)*exp(-vD*.0006),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  scene.add(new THREE.Mesh(g,m));return n}
export{MAP};
