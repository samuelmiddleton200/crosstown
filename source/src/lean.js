// Keeps the city small in memory. Shapes are stored in compact numbers with repeated corners
// shared, and our own copy is dropped as soon as the graphics chip has one.
import * as THREE from 'three';import{PHONE}from'./touch.js';
const u16=v=>v<=0?0:v>=1?65535:Math.round(v*65535),i8=v=>Math.max(-127,Math.min(127,Math.round(v*127)));
const LOOK=12;
export function pack(g){const A=g.attributes,n0=A.position.count,ks=Object.keys(A);if(g.packed||g.isInstancedBufferGeometry||Object.keys(g.morphAttributes).length||ks.some(k=>!A[k].array||A[k].isInterleavedBufferAttribute))return g;g.packed=1;
  const src=g.index?g.index.array:null,N=src?src.length:n0,idx=new Uint32Array(N),keep=new Uint32Array(N);let m=0;const seen=src?new Int32Array(n0).fill(-1):null;
  for(let i=0;i<N;i++){const v=src?src[i]:i;let f=-1;if(seen&&seen[v]>=0)f=seen[v];else{for(let q=m-1;q>=0&&q>=m-LOOK&&f<0;q--){const o=keep[q];let same=true;for(const k of ks){const a=A[k].array,z=A[k].itemSize;for(let c=0;c<z;c++)if(a[v*z+c]!==a[o*z+c]){same=false;break}if(!same)break}if(same)f=q}}if(f<0){keep[m]=v;f=m++}if(seen)seen[v]=f;idx[i]=f}
  for(const k of ks){const a=A[k],z=a.itemSize;let out;
    if(k==='normal'){const d=new Int8Array(m*4);for(let i=0;i<m;i++)for(let c=0;c<3;c++)d[i*4+c]=i8(a.getComponent(keep[i],c));out=new THREE.BufferAttribute(d,4,true)}
    else if(k==='color'){const d=new Uint16Array(m*4);for(let i=0;i<m;i++){for(let c=0;c<3;c++)d[i*4+c]=u16(a.getComponent(keep[i],c));d[i*4+3]=z>3?u16(a.getComponent(keep[i],3)):65535}out=new THREE.BufferAttribute(d,4,true)}
    else{const d=new a.array.constructor(m*z);for(let i=0;i<m;i++)for(let c=0;c<z;c++)d[i*z+c]=a.array[keep[i]*z+c];out=new a.constructor(d,z,a.normalized);if(!out.array||out.array.length!==d.length)out=new THREE.BufferAttribute(d,z,a.normalized)}
    g.setAttribute(k,out)}
  g.setIndex(new THREE.BufferAttribute(m<65536?new Uint16Array(idx):idx,1));return g}
// forget our own copy once it has been sent to the graphics chip
export function forget(g){if(g.lean||!g.attributes.position?.array?.length)return;g.lean=1;if(!g.boundingSphere)g.computeBoundingSphere();const f=function(){this.array=new this.array.constructor(0)};for(const k in g.attributes)g.attributes[k].onUpload?.(f);g.index?.onUpload(f)}
export const once=t=>{t.onUpdate=()=>{const c=t.image;if(c&&c.getContext){c.width=c.height=1}t.onUpdate=null};return t};
// buildings are written straight into compact arrays, never as big lists of numbers
export class PBag{constructor(c=1024){this.n=0;this.ni=0;this.cap=0;this.grow(c);this.I=new Uint32Array(c*2);this.q=null;this.last=null}
  grow(c){const o=this,mk=(T,z,a)=>{const d=new T(c*z);if(a)d.set(a.subarray(0,o.n*z));return d};this.P=mk(Float32Array,3,this.P);this.N=mk(Int8Array,4,this.N);this.C=mk(Uint16Array,4,this.C);this.W=mk(Float32Array,3,this.W);this.S=mk(Float32Array,2,this.S);this.cap=c}
  v(x,y,z,nx,ny,nz,col,a,b,c,d,st,seed){if(this.ni===this.I.length){const t=new Uint32Array(Math.ceil(this.ni*1.5));t.set(this.I);this.I=t}
    x=Math.fround(x);y=Math.fround(y);z=Math.fround(z);a=Math.fround(a);b=Math.fround(b);const X=i8(nx),Y=i8(ny),Z=i8(nz),fs=Math.fround(seed),r=u16(col.r),g=u16(col.g),bl=u16(col.b),{P,N,C,W,S}=this;
    for(let i=this.n-1;i>=0&&i>=this.n-LOOK;i--)if(P[i*3]===x&&P[i*3+1]===y&&P[i*3+2]===z&&W[i*3]===a&&W[i*3+1]===b&&W[i*3+2]===c&&N[i*4]===X&&N[i*4+1]===Y&&N[i*4+2]===Z&&S[i*2]===st&&S[i*2+1]===fs&&C[i*4]===r&&C[i*4+1]===g&&C[i*4+2]===bl){this.I[this.ni++]=i;return}
    if(this.n===this.cap)this.grow(Math.ceil(this.cap*1.5));const i=this.n++;this.P.set([x,y,z],i*3);this.N.set([X,Y,Z],i*4);this.C.set([r,g,bl,65535],i*4);this.W.set([a,b,c],i*3);this.S[i*2]=st;this.S[i*2+1]=seed;this.I[this.ni++]=i}
  geo(){const g=new THREE.BufferGeometry(),n=this.n,B=(d,z,nm)=>new THREE.BufferAttribute(d.slice(0,n*z),z,nm);g.setAttribute('position',B(this.P,3));g.setAttribute('normal',B(this.N,4,true));g.setAttribute('color',B(this.C,4,true));g.setAttribute('aW',B(this.W,3));g.setAttribute('aS',B(this.S,2));const I=this.I.subarray(0,this.ni);g.setIndex(new THREE.BufferAttribute(n<65536?new Uint16Array(I):I.slice(),1));g.packed=1;this.P=this.N=this.C=this.W=this.S=this.I=null;return g}}
export const bytes=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('missing '+u);return new Uint8Array(await r.arrayBuffer())};
// how light to run: 0 computer, 1 normal phone, 2 lighter, 3 lightest. The crash screen moves it up.
export const LV=PHONE?window.ctL||1:0;
export const tick=()=>new Promise(r=>setTimeout(r,PHONE?40:0));
export const stage=s=>window.ctStage?.(s);
// roads and sidewalks cover the whole city: cut them into squares so only the ones in view are drawn
export function tiles(scene,size=420){const V=new THREE.Vector3();for(const m of scene.children.slice()){if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||m.frustumCulled||m.renderOrder>-10||m.renderOrder<-60)continue;const g=pack(m.geometry),I=g.index&&g.index.array,p=g.attributes.position.array;if(!I||I.length<900)continue;
  const T=[],B=new Map();for(let i=0;i<I.length;i+=3){let x=0,z=0;for(let k=0;k<3;k++){x+=p[I[i+k]*3];z+=p[I[i+k]*3+2]}const key=Math.floor(x/3/size)*4001+Math.floor(z/3/size);let b=B.get(key);if(!b)B.set(key,b=[]);b.push(I[i],I[i+1],I[i+2])}
  for(const b of B.values()){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new THREE.BufferAttribute(new I.constructor(b),1));q.packed=1;const box=new THREE.Box3();for(const i of b)box.expandByPoint(V.set(p[i*3],p[i*3+1],p[i*3+2]));q.boundingBox=box;q.boundingSphere=box.getBoundingSphere(new THREE.Sphere());const t=new THREE.Mesh(q,m.material);t.receiveShadow=m.receiveShadow;t.renderOrder=m.renderOrder;t.matrixAutoUpdate=false;scene.add(t);T.push(q)}
  scene.remove(m);for(const q of T)push(q)}}
// send a shape to the graphics chip right now and drop our copy, instead of holding everything until the first picture
let RR=null,S1=null,C1=null,M1=null;export const setR=r=>{RR=r;S1=new THREE.Scene();S1.matrixWorldAutoUpdate=false;C1=new THREE.OrthographicCamera(-1,1,1,-1,0,1);M1=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})};
export function push(g){forget(g);if(!RR)return;const m=new THREE.Mesh(g,M1),a=g.drawRange.start,b=g.drawRange.count;m.frustumCulled=false;g.setDrawRange(0,3);S1.add(m);const au=RR.shadowMap.autoUpdate;RR.shadowMap.autoUpdate=false;RR.render(S1,C1);RR.shadowMap.autoUpdate=au;S1.remove(m);g.setDrawRange(a,b)}
export function settle(o){o.traverse(m=>{const g=m.geometry;if(!m.isMesh||m.isInstancedMesh||m.isBatchedMesh||!g||g.lean||g.isInstancedBufferGeometry||!(g.attributes.position?.count>300)||!Object.values(g.attributes).every(a=>a.usage===THREE.StaticDrawUsage))return;pack(g);push(g)})}
