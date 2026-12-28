import * as THREE from 'three';
import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
const C=c=>new THREE.Color(c);
function tint(g,c){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3);c=C(c);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
export const box=(w,h,d,x,y,z,c='#fff')=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c);
export const cyl=(r,r2,h,x,y,z,c='#fff',n=12)=>tint(new THREE.CylinderGeometry(r,r2,h,n).translate(x,y,z),c);
export const ball=(r,x,y,z,c='#fff',sx=1,sy=1,sz=1,n=12)=>tint(new THREE.SphereGeometry(r,n,Math.max(6,n*.7|0)).scale(sx,sy,sz).translate(x,y,z),c);
export const join=a=>mergeGeometries(a);
// skin a row of rings into a smooth closed shape
function loft(rings,c='#fff'){const n=rings[0].length,p=[],ix=[];for(const r of rings)for(const q of r)p.push(...q);for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=i*n+j,b=i*n+k,d=a+n,e=b+n;ix.push(a,b,e,a,e,d)}
  const cap=(r,rev)=>{const s=p.length/3;for(const q of r)p.push(...q);for(let j=1;j<n-1;j++)rev?ix.push(s,s+j+1,s+j):ix.push(s,s+j,s+j+1)};cap(rings[0],true);cap(rings[rings.length-1],false);
  let vol=0;const P=i=>[p[i*3],p[i*3+1],p[i*3+2]];for(let i=0;i<ix.length;i+=3){const[a,b,d]=[P(ix[i]),P(ix[i+1]),P(ix[i+2])];vol+=a[0]*(b[1]*d[2]-b[2]*d[1])-a[1]*(b[0]*d[2]-b[2]*d[0])+a[2]*(b[0]*d[1]-b[1]*d[0])}if(vol<0)for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return tint(g,c)}
function face(pts,c='#fff',grow=0,o=[0,.75,0]){const m=[0,1,2].map(k=>pts.reduce((t,p)=>t+p[k],0)/pts.length),u=pts[1].map((v,k)=>v-pts[0][k]),v=pts[2].map((q,k)=>q-pts[0][k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n);n=n.map(q=>q/l);
  if(n.reduce((t,q,k)=>t+q*(m[k]-o[k]),0)<0){pts=[...pts].reverse();n=n.map(q=>-q)}pts=pts.map(p=>p.map((q,k)=>q+n[k]*grow));const g=new THREE.BufferGeometry(),p=[];for(let i=1;i<pts.length-1;i++)p.push(...pts[0],...pts[i],...pts[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return tint(g,c)}
const inset=(pts,k)=>{const m=[0,1,2].map(i=>pts.reduce((t,p)=>t+p[i],0)/pts.length);return pts.map(p=>p.map((v,i)=>m[i]+(v-m[i])*k))};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ring=(z,w,b,t)=>{const h=[[w*.88,b],[w*.99,b+.13],[w,b+(t-b)*.5],[w*.985,t-(t-b)*.2],[w*.9,t-.035],[w*.7,t]];return[...h.map(([x,y])=>[x,y,z]),...h.reverse().map(([x,y])=>[-x,y,z])]};

/* people: every limb is its own piece so they can walk */
const lathe=(pts,sx,sz)=>tint(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),12).scale(sx,1,sz),'#fff');
export const BODY={
 torso:join([lathe([[0,0],[.15,0],[.165,.12],[.185,.32],[.2,.45],[.17,.53],[.07,.575],[0,.58]],1.08,.68)]),
 hips:lathe([[0,-.13],[.12,-.12],[.165,-.02],[.16,.07],[0,.08]],1.05,.76),
 thigh:lathe([[0,.05],[.085,.03],[.092,-.08],[.068,-.4],[.06,-.45],[0,-.46]],1,1.05),
 shin:lathe([[0,.02],[.064,0],[.07,-.12],[.045,-.38],[.05,-.41],[0,-.41]],1,1),
 shoe:join([ball(.07,0,-.425,.055,'#fff',.8,.62,1.9,10)]),
 arm:lathe([[0,.05],[.058,.03],[.056,-.1],[.045,-.27],[0,-.29]],1,1),
 fore:lathe([[0,.02],[.046,0],[.042,-.12],[.032,-.24],[0,-.25]],1,1),
 hand:ball(.045,0,-.29,.005,'#fff',.75,1.25,.95,8),
 head:join([ball(.105,0,.13,.01,'#fff',.88,1.15,1,14),cyl(.048,.055,.12,0,.02,0,'#fff',10),ball(.018,0,.12,.112,'#fff',.8,1.2,1,6)]),
 face:join([ball(.011,.036,.145,.1,'#1c1715',1,1,.6,6),ball(.011,-.036,.145,.1,'#1c1715',1,1,.6,6),box(.045,.007,.008,0,.075,.098,'#7d4a40'),box(.036,.008,.01,.037,.168,.1,'#2b211c'),box(.036,.008,.01,-.037,.168,.1,'#2b211c')]),
 hair:tint(new THREE.SphereGeometry(.113,14,8,0,6.3,0,1.55).scale(.93,1.12,1.04).rotateX(-.32).translate(0,.14,-.006),'#fff'),
 long:join([ball(.1,0,.06,-.065,'#fff',.95,1.5,.55,12)]),
 cap:join([cyl(.108,.113,.075,0,.235,0,'#fff',14),box(.15,.012,.12,0,.2,.13,'#fff')])};
export const treeGeo=()=>{const leaf=(r,x,y,z,c)=>{const g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=1+.17*Math.sin(a*5+x*9)*Math.sin(b*6+y)*Math.sin(d*5+z*7)+.06*Math.sin(a*17+b*13+d*19);p.setXYZ(i,a*k,b*k*.85,d*k)}g.computeVertexNormals();return tint(g.translate(x,y,z),c)};
  return join([cyl(.09,.16,2.8,0,1.4,0,'#54422f',7),leaf(1.35,0,4.2,0,'#4d7436'),leaf(1.0,.85,3.6,.3,'#42672f'),leaf(1.05,-.75,3.75,-.3,'#587f3c'),leaf(.95,.1,5.1,-.2,'#648d45')])};
export const lampGeo=()=>join([cyl(.05,.09,7.4,0,3.7,0,'#4a4f4c',8),cyl(.14,.17,.7,0,.35,0,'#3a3e3c',8),tint(new THREE.CylinderGeometry(.035,.045,1.9,6).rotateZ(Math.PI/2-.12).translate(-.92,7.45,0),'#4a4f4c'),box(.62,.12,.24,-1.95,7.56,0,'#3a3e3c')]);
export const hydGeo=()=>join([cyl(.11,.13,.55,0,.28,0,'#2d2f33',10),ball(.12,0,.56,0,'#b9bcc0',1,.8,1,10),box(.38,.11,.11,0,.38,0,'#b9bcc0'),cyl(.17,.17,.05,0,.03,0,'#2d2f33',10)]);
export const towerGeo=()=>{const a=[cyl(1.7,1.75,3.2,0,4.1,0,'#6b4a33',14),cyl(.05,1.95,1.3,0,6.3,0,'#4c4038',14)];for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]])a.push(box(.16,2.6,.16,x*1.1,1.3,z*1.1,'#3b3b3d'));for(const y of[3,4,5])a.push(cyl(1.78,1.78,.07,0,y,0,'#2f2a27',14));return join(a)};
export const acGeo=()=>join([box(3.2,1.8,2.4,0,.9,0,'#83868a'),cyl(.75,.75,.15,-.75,1.87,0,'#3b3d40',14),cyl(.75,.75,.15,.85,1.87,0,'#3b3d40',14),box(3.6,2.6,3.2,5,1.3,1.5,'#77706a')]);
export const signalGeo=()=>join([cyl(.07,.1,5.6,0,2.8,0,'#3b4a3f',8),tint(new THREE.CylinderGeometry(.045,.06,4.4,6).rotateZ(Math.PI/2).translate(2.2,5.45,0),'#3b4a3f'),box(.36,1.05,.26,4.1,5.2,0,'#c79a1b')]);
export{tint};

// what you see through an open door
export function cabin(T){const [z,h]=T.seat,[d0,d1,dy]=T.door,hw=T.W/2,a=[box(hw*1.8,.04,d1-d0+1.1,0,dy-.02,(d0+d1)/2-.2,'#17181b')];for(const s of[1,-1])a.push(box(.5,h-.12-dy,.5,s*.4,(h-.12+dy)/2,z+.05,'#2a2c31'),box(.5,.12,.54,s*.4,h-.12,z+.06,'#383b42'),box(.48,.62,.13,s*.4,h+.2,z-.27,'#383b42'),box(.26,.18,.1,s*.4,Math.min(h+.6,T.H-.16),z-.3,'#2a2c31'));
 a.push(box(hw*1.7,.24,.3,0,h+.24,d1-.05,'#1d1e22'),box(.16,.2,.7,0,h-.1,z+.2,'#1d1e22'));const w=tint(new THREE.TorusGeometry(.17,.018,8,20).rotateX(-.35).translate(.4,h+.3,d1-.34),'#0c0d0f');a.push(w,box(.3,.04,.03,.4,h+.3,d1-.34,'#0c0d0f'));return join(a)}
