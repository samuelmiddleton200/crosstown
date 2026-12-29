import * as THREE from 'three';
import PBIN from '../data/people.bin';import{bytes,stage,LV}from'./lean.js';// every picture starts downloading at once, while the city is being built
const PRE={};for(const k in PICS){const im=new Image();im.src=PICS[k];PRE[PICS[k]]=im}const BIN=await bytes(PBIN);import INFO from '../data/people.json';import PICS from './pics.js';
// Realistic people. Bodies and recorded movement: Microsoft Rocketbox (MIT license, see menu).
// Everyday walking/running/standing is worked out once at load and played back by the graphics card.
// The player, anyone being pulled about and anyone falling get a live pose every frame instead.
const NB=INFO.bones.length,PAR=INFO.par,bi=n=>INFO.bones.indexOf('Bip01'+(n?'_'+n:'')),B={root:0,pel:bi('Pelvis'),sp:bi('Spine'),sp2:bi('Spine2'),neck:bi('Neck'),head:bi('Head')};
for(const s of['L','R'])for(const n of['Thigh','Calf','Foot','Clavicle','UpperArm','Forearm','Hand'])B[s+n]=bi(s+'_'+n);
const buf=BIN.buffer,arr=(T,r)=>new T(buf,r[0],r[1]);
const ORDER=[];{const done=new Set();while(ORDER.length<NB)for(let i=0;i<NB;i++)if(!done.has(i)&&(PAR[i]<0||done.has(PAR[i]))){done.add(i);ORDER.push(i)}}
const V3=THREE.Vector3,Q4=THREE.Quaternion,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
export const PEOPLE=INFO.av.map(a=>a.name);const LIVE=40,ROWCAP=170;export const indoor={value:0};
const CL={};for(const k in INFO.clips){const c=INFO.clips[k];CL[k]={...c,q:arr(Int16Array,c.q),r:arr(Float32Array,c.r)}}
// avatars: rest pose, inverse rest matrices
const AV=INFO.av.map(a=>{const b=arr(Float32Array,a.bind),pos=[],rot=[];for(let i=0;i<NB;i++){pos.push(new V3(b[i*7],b[i*7+1],b[i*7+2]));rot.push(new Q4(b[i*7+3],b[i*7+4],b[i*7+5],b[i*7+6]))}const wq=[],wp=[];for(const i of ORDER){const p=PAR[i];wq[i]=p<0?rot[i].clone():wq[p].clone().multiply(rot[i]);wp[i]=p<0?pos[i].clone():pos[i].clone().applyQuaternion(wq[p]).add(wp[p])}
  const inv=wq.map((q,i)=>new THREE.Matrix4().compose(wp[i],q,new V3(1,1,1)).invert());return{name:a.name,h:a.h,w:/Female/.test(a.name),pos,rot,wq,wp,inv,k:wp[0].y/.9}});
const wQ=Array.from({length:NB},()=>new Q4()),wP=Array.from({length:NB},()=>new V3()),m4=new THREE.Matrix4(),one=new V3(1,1,1),tv=new V3(),tv2=new V3(),tq=new Q4(),tq2=new Q4();
function sample(c,f,Q,R,k){const n=c.n,i=Math.floor(f)%n,j=(i+1)%n,t=f-Math.floor(f);for(let b=0;b<NB;b++){const a=(i*NB+b)*4,d=(j*NB+b)*4;Q[b].set(c.q[a],c.q[a+1],c.q[a+2],c.q[a+3]).normalize();if(t>0)Q[b].slerp(tq.set(c.q[d],c.q[d+1],c.q[d+2],c.q[d+3]).normalize(),t)}R.set(c.r[i*3]+(c.r[j*3]-c.r[i*3])*t,c.r[i*3+1]+(c.r[j*3+1]-c.r[i*3+1])*t,c.r[i*3+2]+(c.r[j*3+2]-c.r[i*3+2])*t).multiplyScalar(k)}
function fk(av,Q,R){for(const i of ORDER){const p=PAR[i];if(p<0){wQ[i].copy(Q[i]);wP[i].copy(R)}else{wQ[i].copy(wQ[p]).multiply(Q[i]);wP[i].copy(av.pos[i]).applyQuaternion(wQ[p]).add(wP[p])}}}
function write(av,D,row){for(let i=0;i<NB;i++){m4.compose(wP[i],wQ[i],one).multiply(av.inv[i]);const e=m4.elements,o=(row*NB+i)*12;D[o]=e[0];D[o+1]=e[4];D[o+2]=e[8];D[o+3]=e[12];D[o+4]=e[1];D[o+5]=e[5];D[o+6]=e[9];D[o+7]=e[13];D[o+8]=e[2];D[o+9]=e[6];D[o+10]=e[10];D[o+11]=e[14]}}
const mkQ=()=>Array.from({length:NB},()=>new Q4()),QA=mkQ(),QB=mkQ(),RA=new V3(),RB=new V3();
// phase 0 of every walk and run = left foot furthest forward, so they blend without a skip
for(const k of['mwalk','fwalk','mrun','frun','sprint']){const c=CL[k];let best=-9;for(let i=0;i<c.n;i++){sample(c,i,QA,RA,1);fk(AV[0],QA,RA);if(wP[B.LFoot].z>best){best=wP[B.LFoot].z;c.o=i}}}
const LW=CL.mwalk.travel,LR=CL.mrun.travel,LS=CL.sprint.travel;
export const stride=v=>{const r=sm(1.9,3,v),s=sm(4.6,6.6,v);return v/((LW+(LR-LW)*r)*(1-s)+LS*s)*6.28318};
const loc=(v,w)=>v>4.6?[w?'frun':'mrun','sprint',sm(4.6,6.6,v)]:v>1.9?[w?'fwalk':'mwalk',w?'frun':'mrun',sm(1.9,3,v)]:null;
const cyc=(c,ph)=>{const m=c.n-1;let f=(ph/6.28318%1+1)%1*m+c.o;return f%m};

export function makePeople(scene,weak,groundY=()=>0,R){
  // --- movement baked into one picture ---
  const BAKE=(a,i)=>(i===1?['mwalk','mrun','sprint','midle']:a.w?['fwalk','frun','fidle','fidle2','fphone']:['mwalk','mrun','midle','midle2','mphone']);let rows=0;const start=AV.map((a,i)=>{const o={};if(i)for(const k of BAKE(a,i)){o[k]=rows;rows+=CL[k].n}return o});
  const BD=new Float32Array(rows*NB*12);AV.forEach((a,i)=>{for(const k in start[i])for(let f=0;f<CL[k].n;f++){sample(CL[k],f,QA,RA,a.k);fk(a,QA,RA);write(a,BD,start[i][k]+f)}});
  const tx=(d,h,one)=>{one=one&&LV;const t=one?new THREE.DataTexture(Uint16Array.from(d,THREE.DataUtils.toHalfFloat),NB*3,h,THREE.RGBAFormat,THREE.HalfFloatType):new THREE.DataTexture(d,NB*3,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;if(one)t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t},bakeT=tx(BD,rows,1),LD=new Float32Array(LIVE*NB*12),liveT=tx(LD,LIVE);
  // --- pictures ---
  const load=async(list,size,srgb)=>{const n=list.length,d=new Uint8Array(size*size*4*n),c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<n;i++){if(!list[i])continue;const im=PRE[list[i]]||new Image();if(!im.src)im.src=list[i];await im.decode();delete PRE[list[i]];g.clearRect(0,0,size,size);g.drawImage(im,0,0,size,size);d.set(g.getImageData(0,0,size,size).data,i*size*size*4)}
    const t=new THREE.DataArrayTexture(d,size,size,n);t.format=THREE.RGBAFormat;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=weak?2:8;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};c.width=c.height=1;R.initTexture(t);return t};
  const empty=new THREE.DataArrayTexture(new Uint8Array(4),1,1,1);empty.needsUpdate=true;
  const set=hero=>({bk:{value:bakeT},lv:{value:liveT},tB:{value:empty},tH:{value:empty},tN:{value:empty},uIn:indoor}),U=[set(0),set(1)];
  const crowd=AV.map((_,i)=>i).slice(1);
  const ready=(async()=>{const S=LV?LV>1?128:256:weak?512:1024;U[0].tB.value=await load(crowd.flatMap(i=>[PICS[i+'b'],PICS[i+'h']]),S,true);U[0].tH.value=await load(crowd.map(i=>PICS[i+'o']),LV?LV>2?128:256:weak?256:512,true);U[1].tB.value=await load([PICS['0b'],PICS['0h']],LV?LV>1?512:1024:weak?1024:2048,true);U[1].tH.value=await load([PICS['0o']],1024,true);U[1].tN.value=await load([PICS['0bn'],PICS['0hn']],1024,false)})();
  const HEAD=`attribute vec4 aS,aW,iP,iA,iB,iC;attribute float aL;uniform sampler2D bk,lv;varying vec3 vT;varying vec3 vC;varying float vLay;
mat4 one4(sampler2D t,int b,int r){vec4 a=texelFetch(t,ivec2(b*3,r),0),c=texelFetch(t,ivec2(b*3+1,r),0),d=texelFetch(t,ivec2(b*3+2,r),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
mat4 bone(int b){mat4 m=mat4(1.);if(iB.w>.5){m=one4(lv,b,int(iA.x+.5));return m;}m=one4(bk,b,int(iA.x+.5));if(iA.z>.01)m=m*(1.-iA.z)+one4(bk,b,int(iA.y+.5))*iA.z;if(iA.w>.01){mat4 n=one4(bk,b,int(iB.x+.5));if(iB.z>.01)n=n*(1.-iB.z)+one4(bk,b,int(iB.y+.5))*iB.z;m=m*(1.-iA.w)+n*iA.w;}return m;}
mat4 skn(){mat4 m=bone(int(aS.x+.5))*aW.x;if(aW.y>.02)m+=bone(int(aS.y+.5))*aW.y;if(aW.z>.04)m+=bone(int(aS.z+.5))*aW.z;if(aW.w>.06)m+=bone(int(aS.w+.5))*aW.w;return m/m[3][3];}
vec3 spin(vec3 v){float s=sin(iP.w),c=cos(iP.w);return vec3(c*v.x+s*v.z,v.y,-s*v.x+c*v.z);}
`;
  const patch=(s,hero,color)=>{Object.assign(s.uniforms,U[hero]);s.vertexShader=HEAD+s.vertexShader.replace('#include <begin_vertex>','mat4 sk=skn();vec3 transformed=spin((sk*vec4(position,1.)).xyz)*iC.w+iP.xyz;vT=vec3(uv,0.);vC=iC.rgb;vLay=aL;').replace('#include <beginnormal_vertex>','mat3 sn=mat3(skn());vec3 objectNormal=spin(sn*normal);');
    const F=`varying vec3 vT;varying vec3 vC;varying float vLay;uniform mediump sampler2DArray tB,tH,tN;uniform float uIn;\n`,cut=`vec4 px;{float w=floor(vLay/3.+.01),k=floor(mod(vLay+.1,3.));if(k>1.5){px=texture(tH,vec3(vT.xy,w));float a=(px.a-.42)/max(fwidth(px.a),1e-3)+.5;if(a<.5)discard;}else px=texture(tB,vec3(vT.xy,w*2.+k));}`;
    s.fragmentShader=F+s.fragmentShader;
    if(!color){s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',cut);return}
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',cut+`float lay=mod(vLay+.1,3.);float skin=smoothstep(.02,.12,px.r-px.g)*smoothstep(-.02,.03,px.g-px.b)*smoothstep(.02,.12,px.r);if(lay>=1.)skin=lay<2.?1.:0.;if(lay<1.)px.rgb=mix(px.rgb*vC,px.rgb,skin);diffuseColor.rgb*=px.rgb;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(lay<1.?.9:.95,.56,skin);')
     .replace('#include <normal_fragment_maps>',(hero?`#include <normal_fragment_maps>
if(lay<2.){vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);vec2 d1=dFdx(vT.xy),d2=dFdy(vT.xy);vec3 a=cross(dp2,normal),b=cross(normal,dp1);vec3 T=a*d1.x+b*d2.x,Bn=a*d1.y+b*d2.y;float q=inversesqrt(max(max(dot(T,T),dot(Bn,Bn)),1e-12));vec3 n=texture(tN,vec3(vT.xy,floor(lay))).xyz*2.-1.;normal=normalize(T*q*n.x-Bn*q*n.y+normal*max(n.z,.2));}`:'#include <normal_fragment_maps>'))
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);reflectedLight.indirectDiffuse*=1.+vec3(.55,.22,.16)*skin*(.35+rim);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.93,.82)*uIn*(.32+.16*normal.y);}')};
  const mats=[0,1].map(h=>{const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.8,envMapIntensity:.7});m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=s=>patch(s,h,true);m.customProgramCacheKey=()=>'folk'+h;return m}),deps=[0,1].map(h=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=s=>patch(s,h,false);m.customProgramCacheKey=()=>'folkd'+h;return m});
  // --- bodies ---
  const mesh={};INFO.av.forEach((a,i)=>{const P=arr(Int16Array,a.pos),p=new Float32Array(P.length);for(let k=0;k<P.length;k++)p[k]=P[k]/16000;const L=arr(Uint8Array,a.lay),l=new Float32Array(L.length),w=i?i-1:0;for(let k=0;k<L.length;k++)l[k]=w*3+L[k];const at={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(arr(Int8Array,a.nor),3,true),uv:new THREE.BufferAttribute(arr(Uint16Array,a.uv),2,true),aS:new THREE.BufferAttribute(arr(Uint8Array,a.si),4),aW:new THREE.BufferAttribute(arr(Uint8Array,a.sw),4,true),aL:new THREE.BufferAttribute(l,1)};
    for(let q=0;q<3;q++){const g=new THREE.InstancedBufferGeometry();for(const k in at)g.setAttribute(k,at[k]);g.setIndex(new THREE.BufferAttribute(arr(Uint16Array,a.lod[q]),1));const cap=i?40:2;for(const k of['iP','iA','iB','iC'])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;const m=new THREE.Mesh(g,mats[i?0:1]);m.customDepthMaterial=deps[i?0:1];m.frustumCulled=false;m.castShadow=q<2;m.receiveShadow=true;m.cap=cap;m.visible=false;scene.add(m);mesh[i+'_'+q]=m}});
  const put=(p,far,A,Bb,x,y,z,h)=>{const m=mesh[p.av+'_'+(p.av?far:0)],g=m.geometry,i=g.instanceCount;if(i>=m.cap)return;const a=g.attributes,c=p.tint;a.iP.setXYZW(i,x,y,z,h);a.iA.setXYZW(i,...A);a.iB.setXYZW(i,...Bb);a.iC.setXYZW(i,c?c[0]:1,c?c[1]:1,c?c[2]:1,p.sz||1);g.instanceCount=i+1};
  // --- live poses ---
  let live=0;const up=new V3(0,1,0),aim=(from,to,out)=>out.setFromUnitVectors(from,to);
  const setW=(Q,i,q)=>{Q[i].copy(tq2.copy(wQ[PAR[i]]).invert()).multiply(q)};
  function step2(av,Q,R,s,T,w){ // bend one leg so the foot lands on its peg
    const U_=B[s+'Thigh'],F=B[s+'Calf'],H=B[s+'Foot'],a=wP[U_].clone(),l1=av.pos[F].length(),l2=av.pos[H].length();if(w<1)T.lerp(wP[H],1-w);const d=tv.copy(T).sub(a),D=cl(d.length(),.2,(l1+l2)*.985);d.normalize();const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),pole=new V3(s==='L'?.3:-.3,.55,1);pole.addScaledVector(d,-pole.dot(d)).normalize();
    const e=a.clone().addScaledVector(d,ca*l1).addScaledVector(pole,Math.sqrt(1-ca*ca)*l1),h=a.clone().addScaledVector(d,D),q1=new Q4();aim(wP[F].clone().sub(a).normalize(),e.sub(a).normalize(),q1);setW(Q,U_,q1.multiply(wQ[U_]));fk(av,Q,R);const q2=new Q4();aim(wP[H].clone().sub(wP[F]).normalize(),h.sub(wP[F]).normalize(),q2);setW(Q,F,q2.multiply(wQ[F]));fk(av,Q,R)}
  function reach(av,Q,R,s,T){ // bend one arm so the hand gets to T (model space)
    const U_=B[s+'UpperArm'],F=B[s+'Forearm'],H=B[s+'Hand'],a=wP[U_].clone(),l1=av.pos[F].length(),l2=av.pos[H].length(),d=tv.copy(T).sub(a),D=cl(d.length(),.12,(l1+l2)*.985);d.normalize();const ca=cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),pole=new V3(s==='L'?.55:-.55,-1,-.35);pole.addScaledVector(d,-pole.dot(d)).normalize();
    const e=a.clone().addScaledVector(d,ca*l1).addScaledVector(pole,Math.sqrt(1-ca*ca)*l1),h=a.clone().addScaledVector(d,D);const q1=new Q4();aim(wP[F].clone().sub(a).normalize(),e.clone().sub(a).normalize(),q1);setW(Q,U_,q1.multiply(wQ[U_]));fk(av,Q,R);const q2=new Q4();aim(wP[H].clone().sub(wP[F]).normalize(),h.sub(wP[F]).normalize(),q2);setW(Q,F,q2.multiply(wQ[F]));fk(av,Q,R)}
  // falling bodies: 15 weighted points joined by bones
  const PT=['pel','neck','head','LUpperArm','LForearm','LHand','RUpperArm','RForearm','RHand','LThigh','LCalf','LFoot','RThigh','RCalf','RFoot'].map(k=>B[k]),LINK=[];{const T=[0,1,3,6,9,12];for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)LINK.push([T[i],T[j]]);LINK.push([1,2],[2,3],[2,6],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14])}
  const RAD=[.12,.1,.11,.1,.05,.04,.1,.05,.04,.11,.07,.07,.11,.07,.07];
  function basis(L,Rr,lo,hi,q){const x=new V3().subVectors(L,Rr).normalize(),y=new V3().subVectors(hi,lo);y.addScaledVector(x,-y.dot(x)).normalize();const z=new V3().crossVectors(x,y);return q.setFromRotationMatrix(m4.makeBasis(x,y,z))}
  function fall(p){const av=AV[p.av];place(p,0);const c=Math.cos(p.h),s=Math.sin(p.h),k=p.sz||1,r=p.rag={x:p.x,z:p.z,gy:p.gy||0,pt:[],old:[],len:LINK.map(([a,b])=>av.wp[PT[a]].distanceTo(av.wp[PT[b]])*k),t:0};const spin=p.spin||0;for(let i=0;i<15;i++){const w=wP[PT[i]],q=new V3(c*w.x+s*w.z,w.y+(p.y||0),-s*w.x+c*w.z).multiplyScalar(1);q.y*=k;const f=cl(q.y/1.4,0,1.2);r.pt.push(q);r.old.push(q.clone().sub(tv.set((p.vx||0)*(1+(f-.5)*spin),(p.vy||0)*(.7+.6*f),(p.vz||0)*(1+(f-.5)*spin)).addScaledVector(tv2.set(Math.random()-.5,Math.random()-.5,Math.random()-.5),1.3).multiplyScalar(1/60)))}}
  function simulate(p,dt,block){const r=p.rag;r.acc=(r.acc||0)+Math.min(dt,.05);while(r.acc>=1/60){r.acc-=1/60;r.t+=1/60;let mv=0;for(let i=0;i<15;i++){const q=r.pt[i],o=r.old[i];const vx=(q.x-o.x)*.992,vy=(q.y-o.y)*.996,vz=(q.z-o.z)*.992;o.copy(q);q.x+=vx;q.y+=vy-9.8/3600;q.z+=vz;mv+=Math.abs(vx)+Math.abs(vz)}
      const fl=r.pt.map(q=>groundY(r.x+q.x,r.z+q.z)-r.gy);for(let n=0;n<9;n++){LINK.forEach(([a,b],i)=>{const A=r.pt[a],C=r.pt[b];tv.subVectors(C,A);const l=tv.length()||1e-4;tv.multiplyScalar((l-r.len[i])/l*.5);A.add(tv);C.sub(tv)});
        for(const[a,b,m]of[[3,5,.24],[6,8,.24],[9,11,.42],[12,14,.42],[10,13,.13],[11,14,.13],[5,0,.2],[8,0,.2]]){const A=r.pt[a],C=r.pt[b];tv.subVectors(C,A);const l=tv.length()||1e-4;if(l<m){tv.multiplyScalar((l-m)/l*.5);A.add(tv);C.sub(tv)}}
        // knees and elbows only fold one way
        basis(r.pt[9],r.pt[12],r.pt[0],r.pt[1],tq);const fw=tv2.set(0,0,1).applyQuaternion(tq);for(const[a,b,c2,sg]of[[9,10,11,1],[12,13,14,1],[3,4,5,-1],[6,7,8,-1]]){const A=r.pt[a],M=r.pt[b],C=r.pt[c2];const e=(M.x-(A.x+C.x)/2)*fw.x+(M.y-(A.y+C.y)/2)*fw.y+(M.z-(A.z+C.z)/2)*fw.z;if(e*sg<.01){const f=(.01-e*sg)*sg*.5;M.addScaledVector(fw,f);A.addScaledVector(fw,-f*.5);C.addScaledVector(fw,-f*.5)}}
        for(let i=0;i<15;i++){const q=r.pt[i],o=r.old[i];const F=RAD[i]+fl[i];if(q.y<F){q.y=F;o.x+=(q.x-o.x)*.07;o.z+=(q.z-o.z)*.07;if(o.y>q.y)o.y=q.y-(o.y-q.y)*.03}}}}
    const c=r.pt[0],x=r.x+c.x,z=r.z+c.z;if(block){const n=block(x,z);const dx=n[0]-x,dz=n[1]-z;if(dx||dz)for(let i=0;i<15;i++){r.pt[i].x+=dx;r.pt[i].z+=dz;r.old[i].x+=dx*1.25;r.old[i].z+=dz*1.25}}p.x=r.x+c.x;p.z=r.z+c.z}
  function ragPose(p,Q,R){const av=AV[p.av],r=p.rag,P=r.pt,d=new Q4(),b0=new Q4();basis(av.wp[B.LThigh],av.wp[B.RThigh],av.wp[B.pel],av.wp[B.neck],b0);basis(P[9],P[12],P[0],P[1],d).multiply(b0.invert());const D=[];const k=p.sz||1;
    const lim={[B.LUpperArm]:[3,4],[B.LForearm]:[4,5],[B.RUpperArm]:[6,7],[B.RForearm]:[7,8],[B.LThigh]:[9,10],[B.LCalf]:[10,11],[B.RThigh]:[12,13],[B.RCalf]:[13,14],[B.neck]:[1,2]},kid={[B.LUpperArm]:B.LForearm,[B.LForearm]:B.LHand,[B.RUpperArm]:B.RForearm,[B.RForearm]:B.RHand,[B.LThigh]:B.LCalf,[B.LCalf]:B.LFoot,[B.RThigh]:B.RCalf,[B.RCalf]:B.RFoot,[B.neck]:B.head};
    for(const i of ORDER){const pa=PAR[i];D[i]=pa<0?d.clone():(i===B.LClavicle||i===B.RClavicle||i===B.LThigh||i===B.RThigh?d.clone():D[pa].clone());if(lim[i]){const[a,b]=lim[i],from=av.wp[kid[i]].clone().sub(av.wp[i]).normalize().applyQuaternion(D[i]),to=P[b].clone().sub(P[a]).normalize();aim(from,to,tq);if(i===B.neck)tq.slerp(tq2.identity(),.35);D[i].premultiply(tq)}const w=D[i].clone().multiply(av.wq[i]);if(pa<0)Q[i].copy(w);else Q[i].copy(D[pa].clone().multiply(av.wq[pa]).invert()).multiply(w)}
    // fingers relax
    R.copy(P[0]).multiplyScalar(1/k)}
  const QT=mkQ(),RT=new V3(),SIT=mkQ(),RS=new V3();
  function place(p,dt,time=0){ // works out QT/RT and the finished bones for one live person; returns [x,y,z,h] to draw at
    const av=AV[p.av],v=p.sp||0,w=av.w;p.lq||(p.lq=mkQ(),p.lr=new V3(),p.fresh=1);let rate=14;
    if(p.rag&&!p.up){ragPose(p,QT,RT);for(let i=0;i<NB;i++)p.lq[i].copy(QT[i]);p.lr.copy(RT);fk(av,QT,RT);return[p.rag.x,p.rag.gy,p.rag.z,0]}
    const L=loc(v,w);if(L){const a=CL[L[0]],b=CL[L[1]];sample(a,cyc(a,p.phase||0),QT,RT,av.k);if(L[2]>.01){sample(b,cyc(b,p.phase||0),QB,RB,av.k);for(let i=0;i<NB;i++)QT[i].slerp(QB[i],L[2]);RT.lerp(RB,L[2])}rate=22}
    else{const c=CL[w?'fidle':'midle'];sample(c,(time+(p.seed||0))/c.dur%1*(c.n-1),QT,RT,av.k);if(v>.05){const b=CL[w?'fwalk':'mwalk'],t=cl(v/1);sample(b,cyc(b,p.phase||0),QB,RB,av.k);for(let i=0;i<NB;i++)QT[i].slerp(QB[i],t);RT.lerp(RB,t)}}
    RT.x*=.6;const air=p.y>.06&&!p.seat;const bend=(i,ax,a)=>{ // turn a bone about a body axis
      fk(av,QT,RT);setW(QT,i,tq.setFromAxisAngle(ax,a).multiply(wQ[i]))},X=new V3(1,0,0),Z=new V3(0,0,1);
    if(air){const k=1;sample(CL.mrun,cyc(CL.mrun,.6),QT,RT,av.k);bend(B.LThigh,X,-.35*k);bend(B.LCalf,X,.35);bend(B.RCalf,X,.3);bend(B.LUpperArm,Z,.7);bend(B.RUpperArm,Z,-.7);rate=16}
    const st=p.seat||0;if(st>0){const c=CL.sitdn;sample(c,c.n-1,SIT,RS,av.k);for(let i=0;i<NB;i++)QT[i].slerp(SIT[i],st);RT.set(0,RT.y+((p.hip??RS.y)-RT.y)*st,0);rate=30}
    if(p.ride>0){fk(av,QT,RT);const v=wP[B.LUpperArm].clone().sub(wP[B.RUpperArm]).normalize();setW(QT,B.sp,tq.setFromUnitVectors(v,X).multiply(wQ[B.sp]));fk(av,QT,RT);const n=wP[B.neck].clone().sub(wP[B.sp]);bend(B.sp,X,-Math.atan2(n.z,n.y)*.8);bend(B.neck,X,-p.lean*.7);fk(av,QT,RT)}if(p.lean)bend(B.sp,X,p.lean);if(p.tilt)bend(B.pel??0,Z,p.tilt);if(p.hands&&dt&&!st&&!air){const vd=v-(p.ov??v),tr=Math.atan2(Math.sin(p.h-(p.oh??p.h)),Math.cos(p.h-(p.oh??p.h)))/dt;p.ov=v;p.oh=p.h;const e=1-Math.exp(-dt*7);p.la=(p.la||0)+(cl(vd/dt*.022,-.16,.16)-(p.la||0))*e;p.lt=(p.lt||0)+(cl(tr*v*.006,-.2,.2)-(p.lt||0))*e;if(Math.abs(p.la)>.004)bend(B.sp,X,p.la);if(Math.abs(p.lt)>.004)bend(B.pel??0,Z,-p.lt)}
    if(p.wave){bend(B.RUpperArm,Z,-2.1-.12*Math.sin(time*6));bend(B.RForearm,Z,-.35-.3*Math.sin(time*6))}
    if(p.up){p.up+=dt;const u=cl(p.up/1.5),a=sm(0,.5,u),b=sm(.45,1,u);sample(CL.sitdn,CL.sitdn.n*.72|0,SIT,RS,av.k);for(let i=0;i<NB;i++){QA[i].copy(p.uq[i]).slerp(SIT[i],a).slerp(QT[i],b);QT[i].copy(QA[i])}RT.set(p.ur.x*(1-a),p.ur.y+(RS.y*.92-p.ur.y)*a+(RT.y-RS.y*.92)*b,p.ur.z*(1-a));if(u>=1){p.up=0;p.rag=null}rate=99}
    // ease from whatever the body was doing before
    p.mv=rate===22?Math.min(1,(p.mv||0)+dt*5):0;const k=p.fresh||!dt?1:p.mv?Math.max(1-Math.exp(-rate*dt),p.mv*p.mv):1-Math.exp(-rate*dt);p.fresh=0;for(let i=0;i<NB;i++)p.lq[i].slerp(QT[i],k);p.lr.lerp(RT,k);if(rate===22){p.lr.y=RT.y}for(let i=0;i<NB;i++)QT[i].copy(p.lq[i]);RT.copy(p.lr);fk(av,QT,RT);
    if(p.lookY){setW(QT,B.head,tq.setFromAxisAngle(up,p.lookY).multiply(wQ[B.head]));fk(av,QT,RT)}
    if(p.ride>0&&p.pegs)for(const s of['L','R']){const T=p.pegs[s],dx=T[0]-p.x,dz=T[2]-p.z,c=Math.cos(p.h),q=Math.sin(p.h);step2(av,QT,RT,s,new V3(c*dx-q*dz,T[1]-(p.y||0)-(p.gy||0),q*dx+c*dz),p.ride)}
    for(const s of['L','R']){const T=p['reach'+s];if(T){const dx=T[0]-p.x,dz=T[2]-p.z,c=Math.cos(p.h),q=Math.sin(p.h);const G=new V3(c*dx-q*dz,T[1]-(p.y||0)-(p.gy||0),q*dx+c*dz),w8=T[3]??1;if(w8<1)G.lerp(wP[B[s+'Hand']],1-w8);reach(av,QT,RT,s,G)}}
    if(p.grip){for(const sd of p.grip>1?['R','L']:['R'])for(let f=1;f<5;f++)for(let j=0;j<3;j++){const b=bi(sd+'_Finger'+f+['','1','2'][j]);QT[b].multiply(tq.setFromAxisAngle(ZA,-(j?1.1:.75)))}fk(av,QT,RT)}
    if(p.hands){const c=Math.cos(p.h),q=Math.sin(p.h);for(const sd of['R','L']){const w=tv.copy(wP[B[sd+'Hand']]).lerp(wP[bi(sd+'_Finger2')],.75);p.hands[sd]=[p.x+c*w.x+q*w.z,w.y+(p.y||0)+(p.gy||0),p.z-q*w.x+c*w.z]}for(const[o,i]of[['LF',B.LFoot],['RF',B.RFoot]]){const w=wP[i];p.hands[o]=[p.x+c*w.x+q*w.z,w.y+(p.y||0),p.z-q*w.x+c*w.z]}}
    return[p.x,(p.y||0)+(p.gy||0),p.z,p.h]}
  const ZA=new V3(0,0,1),getUp=p=>{const av=AV[p.av];ragPose(p,QT,RT);const r=p.rag,P=r.pt,face=new V3().subVectors(P[1],P[0]);p.h=Math.atan2(-face.x,-face.z);p.x=r.x+P[0].x;p.z=r.z+P[0].z;p.y=0;p.uq=mkQ();const inv=new Q4().setFromAxisAngle(up,-p.h);for(let i=0;i<NB;i++)p.uq[i].copy(QT[i]);p.uq[0].premultiply(inv);p.ur=new V3(0,RT.y,0);p.up=.001};
  const N0=[0,0,0,0];
  return{ready,mesh,fall,simulate,getUp,AV,women:AV.map(a=>a.w),busy:()=>live,
    begin(){live=0;for(const k in mesh)mesh[k].geometry.instanceCount=0},
    add(p,time,dist,dt){const far=dist<(weak?4:9)?0:dist<(weak?15:34)?1:2,av=AV[p.av];
      if(!p.av||p.hands||p.rag||p.seat||p.wave||p.y>.06||p.reachL||p.reachR){if(live>=LIVE)return;const at=place(p,dt,time);write(av,LD,live);put(p,far,[live,0,0,0],[0,0,0,1],...at);live++;return}
      p.lq=null;const S=start[p.av],v=p.sp||0,L=loc(v,av.w),fr=(k,f)=>{const n=S[k]+Math.floor(f);return[n,n+1,f-Math.floor(f)]};let A,Bb=N0;
      if(L&&S[L[1]]!==undefined){A=[...fr(L[0],cyc(CL[L[0]],p.phase)),L[2]>.02?L[2]:0];if(L[2]>.02)Bb=[...fr(L[1],cyc(CL[L[1]],p.phase)),0]}
      else if(L)A=[...fr(L[0],cyc(CL[L[0]],p.phase)),0];
      else{const w=av.w?'f':'m',k=p.phone&&S[w+'phone']!==undefined?w+'phone':p.seed>3&&S[w+'idle2']!==undefined?w+'idle2':w+'idle',c=CL[k];let u=(time*.95+p.seed)/c.dur;u=p.phone&&k.endsWith('phone')?Math.abs(u%2-1):u%1;A=[...fr(k,Math.min(c.n-1.01,u*(c.n-1))),0];if(v>.05){const m=w+'walk';A[3]=cl(v/1);Bb=[...fr(m,cyc(CL[m],p.phase)),0]}}
      if(weak&&far){A[2]=A[2]>.5?(A[0]=A[1],0):0;if(A[3]<.25)A[3]=0}
      put(p,far,A,Bb,p.x,(p.y||0)+(p.gy||0),p.z,p.h)},
    end(){if(live)liveT.needsUpdate=true;for(const k in mesh){const m=mesh[k],g=m.geometry;m.visible=g.instanceCount>0;if(m.visible)for(const a of['iP','iA','iB','iC'])g.attributes[a].needsUpdate=true}},
    warm(){for(const k in mesh){mesh[k].visible=true;mesh[k].geometry.instanceCount=Math.max(1,mesh[k].geometry.instanceCount)}}}}
