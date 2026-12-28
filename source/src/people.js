import * as THREE from 'three';
// One smooth body per person, bent by bones. Model space: feet at 0, facing +z, arms down.
const B={hips:0,torso:1,head:2,thigh:3,shin:5,foot:7,arm:9,fore:11,hand:13},BONES=15,ROWS=160;
export const REG={skin:0,top:1,leg:2,hair:3,own:4};
const J={torso:[0,1.0,0],neck:[0,1.475,-.01],hip:s=>[s*.088,.92,0],knee:s=>[s*.092,.5,.005],ankle:s=>[s*.092,.085,-.01],sh:s=>[s*.188,1.405,-.012],elbow:s=>[s*.222,1.135,-.015],wrist:s=>[s*.232,.885,.005]};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},g2=(x,s)=>Math.exp(-x*x/(2*s*s)),mixv=(a,b,t)=>a+(b-a)*t;

class Skin{constructor(){this.p=[];this.n=[];this.c=[];this.b=[]}
  // grid of points → smooth surface; paint(u,v,point) gives [region, r,g,b] per face or null to leave a hole
  grid(P,nu,nv,bone,paint,wrap=true){const pts=[],nr=[];const W=wrap?nu:nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<W;i++)pts.push(P(i/nu,j/nv));for(let k=0;k<pts.length;k++)nr.push([0,0,0]);
    const id=(i,j)=>j*W+(wrap?i%nu:i),tri=[];let vol=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=id(i,j),b=id(i+1,j),c=id(i+1,j+1),d=id(i,j+1);tri.push([a,b,c,i,j],[a,c,d,i,j])}
    const cr=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
    const m=[0,1,2].map(k=>pts.reduce((t,p)=>t+p[k],0)/pts.length);for(const t of tri){const n=cr(pts[t[0]],pts[t[1]],pts[t[2]]);vol+=n[0]*(pts[t[0]][0]-m[0])+n[1]*(pts[t[0]][1]-m[1])+n[2]*(pts[t[0]][2]-m[2])}
    const flip=vol<0;for(const t of tri){if(flip)[t[1],t[2]]=[t[2],t[1]];const n=cr(pts[t[0]],pts[t[1]],pts[t[2]]);for(let k=0;k<3;k++)for(let q=0;q<3;q++)nr[t[k]][q]+=n[q]}
    for(const n of nr){const l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l}
    for(const t of tri){const c=[0,1,2].map(q=>(pts[t[0]][q]+pts[t[1]][q]+pts[t[2]][q])/3),f=paint((t[3]+.5)/nu,(t[4]+.5)/nv,c);if(!f)continue;if(cr(pts[t[0]],pts[t[1]],pts[t[2]]).every(v=>Math.abs(v)<1e-10))continue;for(let k=0;k<3;k++){const p=pts[t[k]],b=bone(p);this.p.push(...p);this.n.push(...nr[t[k]]);this.c.push(f[1]??1,f[2]??f[1]??1,f[3]??f[1]??1);this.b.push(b[0],b[1]??b[0],b[2]??0,f[0]+(f[4]||0)*8)}}}
  // tube through rings [x,y,z,rx,rz,(squareness)]; ends are closed
  tube(R,nu,sub,bone,paint,shape){const n=R.length-1,at=v=>{const q=cl(v*n,0,n-1e-6),i=Math.floor(q),t=q-i,a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(n,i+2)];return[0,1,2,3,4].map(k=>{const m0=(c[k]-a[k])/2,m1=(d[k]-b[k])/2,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*c[k]+(t3-t2)*m1}).concat([mixv(b[5]??2,c[5]??2,t)])};
    const nv=n*sub+2;this.grid((u,v)=>{const j=Math.round(v*nv),e=j===0||j===nv,r=at(cl((j-1)/(nv-2))),a=u*6.28318,s=Math.sin(a),c=Math.cos(a),k=2/r[5],x=Math.sign(s)*Math.pow(Math.abs(s),k),z=Math.sign(c)*Math.pow(Math.abs(c),k);const p=[r[0]+(e?0:x*Math.max(0,r[3])),r[1],r[2]+(e?0:z*Math.max(0,r[4]))];return shape&&!e?shape(p,u,v):p},nu,nv,bone,paint)}
  blob(x,y,z,rx,ry,rz,n,bone,f){this.grid((u,v)=>{const a=u*6.28318,b=v*3.14159;return[x+Math.sin(a)*Math.sin(b)*rx,y-Math.cos(b)*ry,z+Math.cos(a)*Math.sin(b)*rz]},n,Math.max(4,n*.6|0),()=>bone,()=>f)}
  geo(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aB',new THREE.Float32BufferAttribute(this.b,4));for(const[k,n]of[['iRow',1],['iA',3],['iT',3],['iL',3],['iH',3]])g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(ROWS*n),n).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g}}

/* head: one surface pushed into the shape of a face */
const HC=[0,1.612,.004];
function skull(u,v,w,grow=0){const a=u*6.28318,b=v*3.14159,sx=Math.sin(a)*Math.sin(b),sy=-Math.cos(b),sz=Math.cos(a)*Math.sin(b);let x=sx*.0765,y=sy*.118,z=sz*(sz>0?.092:.1);const front=cl(sz*1.25),low=cl(-sy);
  x*=1-(w?.36:.27)*low*low;z*=sz<0?1-.34*low*low:1-.07*low;              // narrow the jaw, tuck in the neck
  z+=front*(.012*g2(y+.103,.016)*g2(x,.026));                           // chin
  z+=front*(.006*g2(y-.036,.012)*g2(Math.abs(x)-.026,.022));            // brow
  z-=front*(.0115*g2(y-.016,.0135)*g2(Math.abs(x)-.031,.0145));         // eye sockets
  x+=Math.sign(x)*front*.004*g2(y+.018,.02);z+=front*.0055*g2(y+.02,.018)*g2(Math.abs(x)-.042,.014); // cheekbones
  z+=front*(.0235*g2(x,.0085)*sm(.03,-.028,y)*sm(-.047,-.034,y)+.0085*g2(x,.0065)*g2(y-.012,.02)); // nose
  z+=front*.0065*g2(y+.03,.007)*g2(Math.abs(x)-.0125,.006);             // nostrils
  z+=front*(.0062*g2(y+.0585,.0052)+.0072*g2(y+.0705,.0058)-.004*g2(y+.0645,.0028))*g2(x,.017); // lips
  if(grow){const l=Math.hypot(sx,sy,sz)||1;x+=sx/l*grow;y+=sy/l*grow;z+=sz/l*grow}
  return[HC[0]+x,HC[1]+y,HC[2]+z]}
function body(w,fit,hi){const S=new Skin(),R=REG,nu=hi?22:12,sb=hi?3:1,one=b=>()=>[b,b,0];const bareArm=fit==='tee',coat=fit==='coat',suit=fit==='suit';
  // head and neck
  const lip=w?[1.0,.52,.52]:[.86,.64,.6];S.grid((u,v)=>skull(u,v,w),hi?44:18,hi?40:16,p=>[B.torso,B.head,sm(1.47,1.53,p[1])],()=>[R.skin,1,1,1,w?21:20]);
  S.tube([[0,1.42,-.022,w?.058:.068,w?.056:.066],[0,1.475,-.018,w?.047:.057,w?.049:.059],[0,1.53,-.008,w?.045:.056,w?.05:.06],[0,1.565,0,.044,.05]],hi?16:9,hi?2:1,p=>[B.torso,B.head,sm(1.46,1.54,p[1])],()=>[R.skin,.93]);
  for(const s of[1,-1]){S.blob(s*.0745,1.612,-.006,.009,.03,.018,hi?10:5,[B.head],[R.skin,.95]);
    if(hi){S.blob(s*.0305,1.628,.071,.0145,.0078,.0125,12,[B.head],[R.own,.93,.92,.9]);S.blob(s*.03,1.628,.0803,.006,.0064,.0044,10,[B.head],[R.own,.13,.085,.06]);
      S.tube([[s*.0135,1.6355,.081,.001,.001],[s*.03,1.6395,.0835,.0035,.0038],[s*.0465,1.6335,.074,.001,.001]].map(q=>[q[0],q[1],q[2],.0001,.0001]),3,1,one(B.head),()=>null)}
    // eyebrow and upper lash line follow the brow
    const arc=(y,h,d,c)=>S.grid((u,v)=>{const t=u*2-1,x=s*(.031+t*.0185);return[x,HC[1]+y-.0035*t*t+(s*t<0?0:0)+(v-.5)*h*(1-.55*Math.abs(t)),HC[2]+.0835+d-.42*(Math.abs(x)-.012)**2*9]},hi?8:3,1,one(B.head),()=>c,false);
    arc(.037,.0085,.0072,[R.hair,.8]);if(hi)arc(.0235,w?.0052:.003,.0036,[R.own,.05,.04,.04])}
  // torso, dressed
  const sw=w?.9:1,wa=w?.84:1,hem=coat?.6:suit?.8:bareArm?.885:.86;const T=[];if(coat)T.push([0,.6,0,.2,.182,2.3],[0,.74,0,.194,.165,2.3]);if(suit)T.push([0,.8,0,.183,.134,2.4]);
  T.push([0,bareArm?.875:.85,-.004,w?.187:.181,w?.147:.143,2.4],[0,.98,.002,.17*(w?1:1),.122,2.4],[0,1.08,.006,.158*wa,.113*(w?.92:1),2.4],[0,1.19,.008,.171*(w?.9:1),.119,2.5],[0,1.3,.004,.188*sw,.122,2.6],[0,1.375,-.006,.186*sw,.106,2.5],[0,1.43,-.016,.142*sw,.084,2.2],[0,1.462,-.019,.086,.07,2],[0,1.478,-.018,w?.06:.068,.066,2]);
  const bust=(p,u)=>{if(w&&p[2]>0)p[2]+=.027*g2(p[1]-1.262,.045)*g2(Math.abs(p[0])-.068,.04);else if(p[2]>0)p[2]+=.008*g2(p[1]-1.3,.05)*g2(Math.abs(p[0])-.07,.045);if(p[2]<0)p[2]-=.006*g2(p[1]-1.33,.06)*g2(Math.abs(p[0])-.075,.035);const f=(fit==='tee'?.0025:.0042);if(p[1]<1.36)p[2]+=f*Math.sin(p[1]*62+p[0]*17)*g2(p[1]-1.05,.13);return p};
  
  S.tube(T,hi?32:14,hi?3:1,p=>{if(p[1]<.86&&(coat||suit)){const k=sm(.9,.6,p[1])*.8*Math.min(1,Math.abs(p[0])*8);return[B.hips,p[0]>0?B.thigh:B.thigh+1,k]}if(p[1]<.97)return[B.hips,p[0]>0?B.thigh:B.thigh+1,sm(.97,.85,p[1])*.5*Math.min(1,Math.abs(p[0])*9)];return[B.hips,B.torso,sm(.97,1.13,p[1])]},(u,v,p)=>{if(bareArm&&p[1]>1.455)return[R.skin,.93];return[R.top,1,1,1,bareArm?10:suit?(w?13:12):coat?14:11]},bust);
  if(!bareArm){ // collar and lapels
    S.grid((u,v)=>{const a=mixv(.5,5.78,u),r=mixv(.069,.083,v),y=1.452+v*(suit||coat?.034:.046)+.012*Math.cos(a+3.14);return[Math.sin(a)*r*1.02,y,-.018+Math.cos(a)*r]},hi?22:10,1,one(B.torso),()=>[R.top,.82],false);
    S.grid((u,v)=>{const a=mixv(.5,5.78,u),r=mixv(.083,.094,v),y=1.486-v*.034+.012*Math.cos(a+3.14)-(suit||coat?0:-.01);return[Math.sin(a)*r*1.02,y,-.018+Math.cos(a)*r]},hi?22:10,1,one(B.torso),()=>[R.top,1.12],false)}
  // trousers
  S.tube([[0,.8,0,.13,.1,2.3],[0,.86,0,.165,.12,2.4],[0,.94,0,.163,.117,2.4],[0,1.0,0,.15,.108,2.4]],nu,hi?2:1,one(B.hips),(u,v,p)=>p[1]>.955?[R.own,.09,.07,.055]:[R.leg,.95],p=>{if(p[2]<0&&p[1]<.95)p[2]-=.006*g2(p[1]-.88,.045)*g2(Math.abs(p[0])-.072,.04);return p});
  const lk=w?.92:1,ct=coat?.78:1;for(const s of[1,-1]){const q=s>0?0:1;S.tube([[s*.078,.94,0,.07,.09],[s*.086,.87,0,.089*lk*ct,.107*ct],[s*.09,.74,.004-(coat?.012:0),.083*lk*ct,.094*ct],[s*.092,.6,.006,.068*lk,.077],[s*.092,.5,.008,.06*lk,.068],[s*.092,.38,-.006,.06*lk,.069],[s*.092,.22,-.008,.053*lk,.06],[s*.092,.1,-.002,.053*lk,.063],[s*.092,.062,.004,.057*lk,.07]],hi?18:9,hi?3:1,p=>p[1]>.78?[B.hips,B.thigh+q,sm(.965,.83,p[1])]:p[1]>.36?[B.thigh+q,B.shin+q,sm(.57,.43,p[1])]:[B.shin+q,B.foot+q,sm(.16,.05,p[1])*.6],(u,v,p)=>[R.leg,1-.13*g2(p[1]-.52,.035)*Math.abs(Math.sin(u*31))-.14*g2(p[1]-.1,.04)],(p,u)=>{p[2]+=.0045*Math.sin(p[1]*95+u*6)*(g2(p[1]-.5,.05)+g2(p[1]-.11,.05));return p});
    // shoes: heel to toe, with a sole
    const sh=(y0,y1,k,c)=>S.grid((u,v)=>{const j=v,z=-.078+j*.272,wd=(.034+.014*sm(0,.6,j)-.022*Math.pow(cl((j-.72)/.28),2))*k,top=mixv(y1,mixv(.05,.042,sm(.5,1,j)),y1>.03?sm(.22,.62,j):0),a=u*6.28318,cx=Math.sin(a),cy=Math.cos(a),e=j===0||j===1?0:1,ry=(Math.min(top,y1)-y0)/2;return[s*.092+s*.004*j+Math.sign(cx)*Math.pow(Math.abs(cx),.75)*wd*e,y0+ry+Math.sign(cy)*Math.pow(Math.abs(cy),.6)*ry*(e||.6),z]},hi?14:8,hi?12:5,one(B.foot+q),()=>c);
    sh(.018,.094,1,[R.own,...(suit?[.05,.035,.03]:w?[.12,.1,.1]:[.16,.15,.15])]);sh(0,.022,1.1,[R.own,...(suit?[.03,.03,.03]:[.7,.68,.64])]);
    // arm: sleeve, forearm, hand
    const a0=B.arm+q,a1=B.fore+q,a2=B.hand+q,k=(w?.86:1)*(bareArm?.92:1.06),ab=p=>p[1]>1.28?[B.torso,a0,sm(1.462,1.37,p[1])]:p[1]>1.0?[a0,a1,sm(1.19,1.08,p[1])]:[a1,a2,sm(.915,.872,p[1])],X=w?.95:1;
    S.tube([[s*.118*X,1.44,-.016,.035,.05],[s*.163*X,1.432,-.014,.05*k,.062*k],[s*.19*X,1.395,-.012,.057*k,.064*k],[s*.203*X,1.32,-.012,.052*k,.058*k],[s*.213*X,1.23,-.013,.047*k,.052*k],[s*.222*X,1.135,-.015,.042*k,.046*k],[s*.227*X,1.06,-.01,.043*k,.045*k],[s*.231*X,.97,-.002,.035*k,.037*k],[s*.232*X,.905,.004,(bareArm?.026:.034)*k,(bareArm?.03:.037)*k]],hi?16:8,hi?3:1,ab,(u,v,p)=>bareArm&&p[1]<1.235?[R.skin,1]:p[1]<.93&&!bareArm?[R.top,.76]:bareArm&&p[1]<1.255?[R.top,.76]:[R.top,1-.13*g2(p[1]-1.13,.04)*Math.abs(Math.sin(u*25+p[1]*60))],p=>{if(!bareArm)p[2]+=.0035*Math.sin(p[1]*105)*g2(p[1]-1.13,.07);return p});
    const hx=s*.233*X;S.tube([[hx,.918,.004,.022,.026],[hx,.885,.006,.0195,.028],[hx,.85,.009,.017,.037],[hx,.812,.012,.0155,.039],[hx,.798,.013,.012,.034]],hi?12:7,hi?2:1,ab,()=>[R.skin,1]);
    if(hi){for(let f=0;f<4;f++){const z=.040-f*.0178,l=[.062,.073,.069,.052][f];S.tube([[hx,.81,z,.0078,.0082],[hx-s*.003,.81-l*.5,z+.002,.0076,.008],[hx-s*.011,.81-l*.88,z+.002,.0068,.0072],[hx-s*.015,.81-l,z+.002,.004,.005]],7,1,one(a2),()=>[R.skin,.97])}S.tube([[hx-s*.004,.876,.03,.0105,.011],[hx-s*.012,.845,.05,.0095,.0098],[hx-s*.017,.815,.058,.008,.0085],[hx-s*.019,.803,.059,.0045,.005]],7,1,one(a2),()=>[R.skin,.97])}else S.tube([[hx,.805,.012,.012,.036],[hx-s*.008,.76,.013,.011,.032],[hx-s*.012,.742,.013,.006,.02]],6,1,one(a2),()=>[R.skin,.95])}
  return S.geo()}
function hair(kind,hi){const S=new Skin(),R=REG,h=[B.head],nz=(p,k)=>1+k*Math.sin(p[0]*210+Math.sin(p[1]*90)*2)*.5;
  const K={short:30,long:31,bun:32,cap:33}[kind];
  const thick=kind==='cap'?.013:kind==='short'?.0125:.0155;S.grid((u,v)=>{const a=skull(u,v,false,0),y=a[1]-HC[1],e=sm(-.06,.03,y),g=skull(u,v,false,thick*(.45+.55*e)+(kind==='short'?.012*g2(y-.1,.035)*cl((a[2]+.05)*12):0));const n=kind==='cap'?0:.0022*Math.sin(u*150+v*9)+.0016*Math.sin(u*67-v*21);g[0]+=(g[0])*n*8;g[1]+=n*.6;g[2]+=(g[2]-HC[2])*n*8;return g},hi?56:22,hi?34:14,()=>h,(u,v,p)=>p[1]-HC[1]>-.095?kind==='cap'?[R.top,.62,.7,.72,K]:[R.hair,1,1,1,K]:null);
  if(kind==='cap'){S.grid((u,v)=>{const a=(u-.5)*2.3,r=.088+v*.075*Math.cos(a*.62);return[Math.sin(a)*r*.92,HC[1]+.058-v*.018-.02*Math.sin(a)**2,HC[2]+.006+Math.cos(a)*r]},hi?16:8,hi?4:1,()=>h,()=>[R.top,.5,.57,.6],false);S.grid((u,v)=>{const a=(u-.5)*2.3,r=.088+v*.075*Math.cos(a*.62);return[Math.sin(a)*r*.92,HC[1]+.053-v*.018-.02*Math.sin(a)**2,HC[2]+.006+Math.cos(a)*r]},hi?16:8,1,()=>h,()=>[R.top,.3],false);
    S.tube([[0,1.655,-.02,.079,.092],[0,1.6,-.03,.0775,.082],[0,1.565,-.036,.066,.064]],hi?26:12,2,()=>h,(u,v,p)=>p[2]<-.005?[R.hair,.9]:null)}
  if(kind==='long')S.tube([[0,1.69,-.045,.07,.06],[0,1.62,-.05,.087,.062],[0,1.53,-.056,.09,.052],[0,1.44,-.075,.088,.038],[0,1.36,-.092,.074,.026],[0,1.325,-.094,.05,.014]],hi?30:12,hi?3:1,p=>[B.torso,B.head,sm(1.38,1.52,p[1])],(u,v,p)=>p[2]>.0?null:[R.hair,.78+.32*Math.abs(Math.sin(u*70))],(p,u)=>{p[2]+=.003*Math.sin(u*80);return p});
  if(kind==='bun')S.blob(0,1.675,-.118,.036,.034,.032,hi?14:7,h,[R.hair,.95]);
  return S.geo()}

/* drawing */
const tex=new Float32Array(BONES*4*ROWS*4),boneT=new THREE.DataTexture(tex,BONES*4,ROWS,THREE.RGBAFormat,THREE.FloatType);boneT.minFilter=boneT.magFilter=THREE.NearestFilter;
const patch=(s,color)=>{s.uniforms.bT={value:boneT};s.vertexShader=`attribute vec4 aB;attribute float iRow;attribute vec3 iA,iT,iL,iH;varying vec3 vBp;varying float vK;uniform sampler2D bT;mat4 bn(float b){int x=int(b+.5)*4,y=int(iRow+.5);return mat4(texelFetch(bT,ivec2(x,y),0),texelFetch(bT,ivec2(x+1,y),0),texelFetch(bT,ivec2(x+2,y),0),texelFetch(bT,ivec2(x+3,y),0));}mat4 skn(){return bn(aB.x)*(1.-aB.z)+bn(aB.y)*aB.z;}\n`+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mat3(skn())*objectNormal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(skn()*vec4(position,1.)).xyz;vBp=position;vK=floor((aB.w+.5)/8.);');
  if(color)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nint rg=int(mod(aB.w+.5,8.));vColor.rgb=color.rgb*(rg==0?iA:rg==1?iT:rg==2?iL:rg==3?iH:vec3(1.));');
  s.fragmentShader='varying vec3 vBp;varying float vK;\nfloat G2(float x,float s){return exp(-x*x/(2.*s*s));}float edge(float d){float w=max(fwidth(d),1e-5);return clamp(.5-d/w,0.,1.);}\n'+s.fragmentShader;
  s.fragmentShader=s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
int kd=int(vK+.5);if(kd>=30){vec3 h=vBp-vec3(0.,1.612,.004);float f=h.z/.09,jag=.0035*sin(atan(h.x,h.z)*38.)+.002*sin(atan(h.x,h.z)*91.);float lo;
if(kd==33)lo=.05;else if(f>.2)lo=(kd==30?.079:.074)-.02*pow(abs(h.x)/.07,2.)+jag;else{float side=kd==30?.004:-.012;float back=kd==30?-.056:-.09;lo=mix(back,side,smoothstep(-.45,-.12,f));lo=mix(lo,.06,smoothstep(-.02,.2,f))+jag*.6;}
if(h.y<lo)discard;}`);
  if(color)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=diffuseColor.rgb;vec3 b=vBp;float ax=abs(b.x);
if(kd==20||kd==21){float y=b.y-1.612,f=smoothstep(.03,.06,b.z);float lw=.0205*(1.-.35*smoothstep(0.,.009,abs(y+.0645)));float lp=(1.-smoothstep(lw-.004,lw,ax))*(1.-smoothstep(.0075,.0105,abs(y+.0647)))*f;
c*=mix(vec3(1.),kd==21?vec3(.98,.5,.5):vec3(.88,.67,.64),lp*.85);c*=1.-.42*G2(y+.0645-.0012*cos(ax*160.),.0011)*(1.-smoothstep(.017,.022,ax))*f;
c*=mix(vec3(1.),vec3(1.05,.9,.87),G2(y+.022,.017)*G2(ax-.045,.014)*f);c*=1.-.17*G2(y-.017,.011)*G2(ax-.031,.015)*f;c*=1.-.35*G2(y+.0385,.0028)*G2(ax-.0085,.0035)*f;
if(kd==20)c*=mix(vec3(1.),vec3(.84,.83,.84),smoothstep(-.03,-.055,y)*smoothstep(-.01,.03,b.z)*(1.-lp));}
else if(kd>=11&&kd<=14){float y=b.y,op=kd==11?1.345:kd==14?1.27:1.19;float sl=kd==11?.42:.27;float fr=smoothstep(.01,.03,b.z);float d=ax-(y-op)*sl;float sh=edge(d)*fr*step(op,y);
vec3 shirt=kd==11?vec3(.62,.61,.58):vec3(.84,.84,.82);if(kd==12){float t=ax-.0125-.006*smoothstep(1.4,1.2,y);shirt=mix(shirt,vec3(.32,.06,.08)*(.85+.3*step(.5,fract((y+b.x)*42.))),edge(t));}
shirt*=1.-.35*smoothstep(-.012,0.,d);
if(kd!=11){float la=edge(d-.03-.012*smoothstep(1.24,1.38,y))*fr*step(op-.01,y);c*=1.+.22*la;c*=1.-.45*G2(d-.03-.012*smoothstep(1.24,1.38,y),.0013)*fr*step(op-.01,y);}
c=mix(c,shirt,sh);float under=fr*(1.-step(op,y));c*=1.-.45*G2(b.x-(kd==11?0.:.012),.0016)*under;
if(kd!=11){for(int i=0;i<3;i++){float by=op-.035-float(i)*.085;c*=1.-.65*edge(length(vec2(b.x+.004,y-by))-.0075)*fr;}}else{c=mix(c,vec3(.55,.55,.56),edge(abs(b.x)-.0022)*under*.7);}
float pk=G2(y-(kd==11?1.0:.95)-.25*(ax-.1),.0014)*(1.-step(.035,abs(ax-.105)))*fr;c*=1.-.4*pk;}
if(kd>=10&&kd<=14){c*=1.-.1*smoothstep(.15,.0,abs(b.y-1.08))*abs(sin(b.x*26.+b.y*34.));}
if(kd>=30&&kd<=32){float a=atan(b.x,b.z);c*=.72+.42*abs(sin(a*34.+b.y*25.))*(.6+.4*sin(a*83.));c*=1.+.5*G2(b.y-1.69,.016)*(kd==30?.4:.7);}
diffuseColor.rgb=c;}`)};
export function makePeople(scene){
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide});mat.onBeforeCompile=s=>patch(s,true);mat.customProgramCacheKey=()=>'ppl';
  const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});dep.onBeforeCompile=s=>patch(s,false);dep.customProgramCacheKey=()=>'ppld';
  const mesh={};const add=(k,g,cast)=>{const m=new THREE.Mesh(g,mat);m.customDepthMaterial=dep;m.frustumCulled=false;m.castShadow=cast;m.receiveShadow=true;scene.add(m);mesh[k]=m};
  for(const hi of[1,0]){for(const w of[0,1])for(const f of['tee','jacket','suit','coat'])add(`${w}${f}${hi}`,body(!!w,f,!!hi),true);for(const h of['short','long','bun','cap'])add(h+hi,hair(h,!!hi),!!hi)}
  let row=0;const M=()=>new THREE.Matrix4(),R0=M(),mm=Array.from({length:BONES},M),t1=M(),t2=M(),eu=new THREE.Euler();
  const about=(out,par,j,x,y=0,z=0)=>{t1.makeRotationFromEuler(eu.set(x,y,z));const e=t1.elements;e[12]=j[0]-(e[0]*j[0]+e[4]*j[1]+e[8]*j[2]);e[13]=j[1]-(e[1]*j[0]+e[5]*j[1]+e[9]*j[2]);e[14]=j[2]-(e[2]*j[0]+e[6]*j[1]+e[10]*j[2]);out.multiplyMatrices(par,t1)};
  const JH=[1,-1].map(J.hip),JK=[1,-1].map(J.knee),JA=[1,-1].map(J.ankle),JS=[1,-1].map(J.sh),JE=[1,-1].map(J.elbow),JW=[1,-1].map(J.wrist);
  const push=(m,p)=>{const g=m.geometry,i=g.instanceCount;if(i>=ROWS)return;const a=g.attributes;a.iRow.array[i]=row;p.skin.toArray(a.iA.array,i*3);p.top.toArray(a.iT.array,i*3);p.leg.toArray(a.iL.array,i*3);p.hair.toArray(a.iH.array,i*3);g.instanceCount=i+1};
  return{mesh,begin(){row=0;for(const k in mesh)mesh[k].geometry.instanceCount=0},
    add(p,time,far){if(row>=ROWS)return;const v=p.sp||0,run=cl((v-2.1)/3.4),go=v>.08?cl(v/.9):0,A=go*mixv(.4,.82,run),ph=p.phase||0,s=Math.sin(ph),c2=Math.cos(ph*2),air=p.y>.05&&!p.down?1:0,br=Math.sin(time*1.9+(p.seed||0))*.012*(1-go);
      R0.makeRotationY(p.h).setPosition(p.x,p.y+(p.down?0:go*mixv(.012,.045,run)*(c2*.5+.5)-go*mixv(.02,.05,run)),p.z);if(p.down){const k=Math.min(1,p.down*3.2);R0.multiply(t2.makeRotationX(-1.52*k).setPosition(0,.13*k,0))}if(p.sz)R0.multiply(t2.makeScale(p.sz*(p.wide||1),p.sz,p.sz*(p.wide||1)));
      const loose=p.down?1:0;about(mm[0],R0,[0,.95,0],run*.1,-s*A*.16,c2*0+s*go*.025);about(mm[1],mm[0],J.torso,run*.12+br+loose*.1,s*A*.34,-s*go*.03);about(mm[2],mm[1],J.neck,-run*.16-br+loose*.25,-s*A*.18+(p.lookY||0),0);
      for(let q=0;q<2;q++){const sd=q?-1:1,g=Math.sin(ph+(q?Math.PI:0)),cg=Math.cos(ph+(q?Math.PI:0));let th=-g*A-run*.12*go,kn=.05+A*1.35*Math.pow(Math.max(0,cg),1.2)+run*go*.35,an=.1*A-g*A*.25;if(air){th=q?-.75:.15;kn=q?1.1:.55}if(loose){th=q?-.5:.1;kn=q?.9:.25}if(p.sit){th=-1.45;kn=1.4}
        about(mm[3+q],mm[0],JH[q],th,0,sd*.015);about(mm[5+q],mm[3+q],JK[q],kn);about(mm[7+q],mm[5+q],JA[q],an-th*.18-kn*.2*(1-run));
        let ar=g*A*mixv(.95,1.25,run)+.02,el=-(.16+run*go*1.35+Math.max(0,-g)*A*.4),zz=sd*(.05+run*.05);if(p.wave&&!q){ar=-.25;zz=2.65+Math.sin(time*7)*.17;el=-.3}if(air){ar=-.5;zz=sd*.6}if(loose){ar=q?-.6:.3;zz=sd*(q?.9:1.3)}if(p.phone&&!go&&!q){ar=-.65;el=-1.75}
        about(mm[9+q],mm[1],JS[q],ar,0,zz);about(mm[11+q],mm[9+q],JE[q],el,-sd*run*.25,0);about(mm[13+q],mm[11+q],JW[q],-.06,0,-sd*.06)}
      for(let i=0;i<BONES;i++)tex.set(mm[i].elements,(row*BONES+i)*16);const l=far?0:1;push(mesh[`${p.w?1:0}${p.fit||'jacket'}${l}`],p);if(p.style)push(mesh[p.style+l],p);row++},
    end(){boneT.needsUpdate=true;for(const k in mesh){const g=mesh[k].geometry;mesh[k].visible=g.instanceCount>0;if(g.instanceCount)for(const a of['iRow','iA','iT','iL','iH'])g.attributes[a].needsUpdate=true}},
    warm(){for(const k in mesh){mesh[k].visible=true;mesh[k].geometry.instanceCount=Math.max(1,mesh[k].geometry.instanceCount)}}}}
// feet stay planted: how fast the walk cycle turns at a given speed
export const stride=v=>v*mixv(4.25,1.72,cl((v-2.1)/3.4));
