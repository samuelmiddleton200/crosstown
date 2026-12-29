import{PHONE}from'./touch.js';
import{LV}from'./lean.js';import * as THREE from 'three';
// Road and sidewalk surfaces. Fine grain comes from tiles made here; everything big enough to notice
// repeating (cracks, patches, wear, slabs, stains) is worked out from the street position instead.
const DT=LV?1:2,N=512*DT,noiseTile=(cells,seed)=>{const g=new Float32Array(cells*cells);let s=seed*7919+13;for(let i=0;i<g.length;i++){s=(s*48271)%2147483647;g[i]=s/2147483647}const o=new Float32Array(N*N);for(let y=0;y<N;y++){const fy=y/N*cells,iy=fy|0,ty=fy-iy,sy=ty*ty*(3-2*ty);for(let x=0;x<N;x++){const fx=x/N*cells,ix=fx|0,tx=fx-ix,sx=tx*tx*(3-2*tx),a=g[iy*cells+ix],b=g[iy*cells+(ix+1)%cells],c=g[(iy+1)%cells*cells+ix],d=g[(iy+1)%cells*cells+(ix+1)%cells];o[y*N+x]=a+(b-a)*sx+(c-a+(a-b-c+d)*sx)*sy}}return o};
function surface(kind){const H=new Float32Array(N*N),C=new Float32Array(N*N),n1=noiseTile(8*DT,1),n2=noiseTile(45*DT,2),n3=noiseTile(170*DT,3);let s=kind==='road'?91:57;const R=()=>(s=(s*48271)%2147483647)/2147483647;
  for(let i=0;i<N*N;i++){H[i]=kind==='road'?n1[i]*.12+n2[i]*.16+n3[i]*.2:n1[i]*.1+n2[i]*.12+n3[i]*.17;C[i]=kind==='road'?.42+n1[i]*.1+n2[i]*.09+n3[i]*.1:.74+n1[i]*.1+n2[i]*.09+n3[i]*.09}
  // stones pressed into the tar, or sand and pinholes in the concrete
  const dots=(kind==='road'?10500:2250)*DT*DT;for(let k=0;k<dots;k++){const x=R()*N,y=R()*N,r=kind==='road'?1.3+R()*R()*3.6:.7+R()*1.5,t=R(),up=kind==='road'?.35+R()*.5:-.55,q=Math.ceil(r);const tone=kind==='road'?(t<.12?.2:t<.5?.09:t<.8?-.03:-.09):(t<.75?-.2:.12);
    for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++){const d=(a*a+b*b)/(r*r);if(d>1)continue;const i=((y+b+N|0)%N)*N+((x+a+N|0)%N),f=1-d;H[i]=up>0?Math.max(H[i],up*Math.sqrt(f)+.1):H[i]+up*f*.5;C[i]+=tone*Math.min(1,f*1.6)}}
  const col=new Uint8Array(N*N*4),nor=new Uint8Array(N*N*4),k=kind==='road'?2.1:1.5;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,l=H[y*N+(x+N-1)%N],r=H[y*N+(x+1)%N],u=H[(y+N-1)%N*N+x],d=H[(y+1)%N*N+x],ao=Math.min(1,.72+H[i]*.6);let nx=(l-r)*k,ny=(u-d)*k,nz=1;const m=Math.hypot(nx,ny,nz);const c=Math.max(0,Math.min(1,C[i]*ao))*255;col[i*4]=c;col[i*4+1]=c*(kind==='road'?1:.985);col[i*4+2]=c*(kind==='road'?.99:.95);col[i*4+3]=255;nor[i*4]=(nx/m*.5+.5)*255;nor[i*4+1]=(ny/m*.5+.5)*255;nor[i*4+2]=(nz/m*.5+.5)*255;nor[i*4+3]=255}
  const mk=(a,srgb,tile)=>{const t=new THREE.DataTexture(a,N,N,THREE.RGBAFormat);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LV?8:16;t.repeat.set(1/tile,1/tile);t.needsUpdate=true;if(PHONE)t.onUpdate=()=>{t.image.data=null;t.onUpdate=null};return t};
  const tile=(kind==='road'?.95:1.15)*DT;return{map:mk(col,true,tile),normalMap:mk(nor,false,tile)}}
const LIB=`varying vec2 vG;varying vec3 vR;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float ln(float d,float w,float px){return 1.-smoothstep(w-px*.5,w+px,d);}
`;
const ROAD=`
vec2 g=vG;float px=max(fwidth(g.x),fwidth(g.y)),near=1.-smoothstep(.05,.35,px);vec3 c=diffuseColor.rgb;float gl=0.;
float m1=vn(g*.055),m2=vn(g*.27+9.),m3=vn(g*1.7);c*=.70+.36*m1+.24*m2+.1*m3;
// second look at the stones, turned and larger, hides the tiling
c*=.72+.62*texture2D(map,vec2(g.x*.8-g.y*.6,g.x*.6+g.y*.8)*.113).r;
// dug up and refilled
for(int k=0;k<2;k++){vec2 cs=k==0?vec2(8.5,13.):vec2(15.,7.);vec2 q=g/cs+float(k)*4.37,id=floor(q);float r=h1(id+float(k)*17.);if(r<.42){vec2 f=(fract(q)-.5)*cs,hs=vec2(.5+1.7*h1(id+3.),.6+2.2*h1(id+5.));f-=(vec2(h1(id+7.),h1(id+9.))-.5)*(cs-hs*2.)*.8;f+=(vec2(vn(g*2.3),vn(g*2.3+5.))-.5)*.09;vec2 a=abs(f)-hs;float d=max(a.x,a.y),in_=1.-smoothstep(-px,px,d);c=mix(c,c*(r<.25?.66:1.2)+(r<.25?0.:.008),in_);float ed=ln(abs(d),.035,px);c*=1.-.55*ed;gl+=ed*.35-in_*(r<.25?-.06:.0);}}
// wheel paths polished by traffic, oil down the middle of each lane
if(abs(vR.x)<vR.y){float l=(fract(vR.x/3.2+vR.z)-.5)*3.2,t=exp(-pow((abs(l)-.82)/.27,2.)),o=exp(-pow(l/.24,2.));c*=1.-.17*t*(.6+.6*m2);gl+=t*.12;float drip=smoothstep(.45,.85,vn(vec2(g.x*1.3+g.y*.7,g.y*1.3-g.x*.7)))*o;c*=1.-.42*drip-.1*o;gl+=drip*.3;}
// stains
float st=smoothstep(.73,.86,vn(g*.62+31.));c*=1.-.3*st;gl+=st*.18;
// cracks: thin ones open, wide ones sealed with tar
vec2 wp=g+vec2(vn(g*1.1),vn(g*1.1+40.))*1.1+vec2(vn(g*5.),vn(g*5.+7.))*.16;float cz=smoothstep(.44,.66,vn(g*.13+70.));
float k1=abs(vn(wp*.52)-.5),k2=abs(vn(wp*1.45+13.)-.5),k3=abs(vn(wp*.23+27.)-.5);float s1=ln(k1,.0055,px*.52),s2=ln(k2,.011,px*1.4)*cz,s3=ln(k3,.0085,px*.23);
float fade=1.-smoothstep(.02,.16,px);c*=1.-(.62*s1*smoothstep(.35,.6,m2)+.55*s2)*mix(.35,1.,fade);c=mix(c,vec3(.012,.012,.014),s3*.72*step(.4,m1));gl+=s3*.45*step(.4,m1);
// grit and leaves collect at the curb
if(vR.y<90.&&vR.x<98.){}
diffuseColor.rgb=c;`;
const WALK=`
vec2 g=vG;float px=max(fwidth(g.x),fwidth(g.y));vec3 c=diffuseColor.rgb;float gl=0.;vec2 q=g/1.52,id=floor(q),f=fract(q);float r=h1(id),r2=h1(id+11.);
c*=.72+.62*texture2D(map,vec2(g.x*.8-g.y*.6,g.x*.6+g.y*.8)*.09).r*.72;
c*=.80+.27*r;c*=mix(vec3(1.),r2>.5?vec3(1.03,1.,.95):vec3(.96,.985,1.02),.8);
if(r2>.93)c*=vec3(.74,.75,.78);                                    // a newer or older slab
float m=vn(g*.31)*.6+vn(g*1.3)*.4;c*=.78+.4*m;
// joints with a worn lighter lip
vec2 e=min(f,1.-f)*1.52;float j=min(e.x,e.y)+(vn(g*9.)-.5)*.008;float jl=ln(j,.011,px),lip=ln(abs(j-.03),.014,px);c*=1.+.10*lip;c=mix(c,vec3(.045,.042,.038),jl*.82);
// broken corners and slabs
if(r>.80){vec2 o=(f-.5)*mat2(cos(r*40.),-sin(r*40.),sin(r*40.),cos(r*40.));float d=abs(o.y+.13*(vn(g*3.1)-.5)+.05*(vn(g*11.)-.5))*1.52;c=mix(c,vec3(.07,.065,.06),ln(d,.0045,px)*.8);}
// old gum, drips, grime
for(int k=0;k<2;k++){vec2 gq=g/(k==0?.42:.83)+float(k)*3.3,gi=floor(gq);float gr=h1(gi+5.);if(gr<(k==0?.2:.3)){vec2 gp=(vec2(h1(gi+1.),h1(gi+2.))-.5)*.7+.5;float d=length(fract(gq)-gp)*(k==0?.42:.83)+(vn(g*40.)-.5)*.006;float a=ln(d,.013+.014*h1(gi+8.),px);c=mix(c,c*.36,a*.85);}}
float st=smoothstep(.66,.9,vn(g*.85+55.));c*=1.-.25*st;gl+=st*.1;
diffuseColor.rgb=c;`;
const CURB=`
vec2 g=vG;float px=max(fwidth(g.x),fwidth(g.y));vec3 c=diffuseColor.rgb;float gl=0.;c*=.72+.45*vn(g*1.9)+.22*step(.72,vn(g*46.))*(1.-smoothstep(.01,.05,px));c*=1.-.6*ln(abs(fract((g.x+g.y)/2.4)-.5)*2.4,.012,px);diffuseColor.rgb=c;`;
const MADE={};export function groundMat(kind){const sk=kind==='road'?'road':'walk',t=MADE[sk]||(MADE[sk]=surface(sk)),m=new THREE.MeshStandardMaterial({...t,color:kind==='curb'?'#cbc8c0':kind==='road'?'#b5b2ad':'#cfcac0',roughness:.93});m.normalScale.set(1,1).multiplyScalar(kind==='road'?1.15:.8);
  m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aR;varying vec2 vG;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;vR=aR;');s.fragmentShader=LIB+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+(kind==='road'?ROAD:kind==='curb'?CURB:WALK)).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-gl,.32,1.);')};m.customProgramCacheKey=()=>'ground-'+kind;return m}
// painted lines wear away where tyres cross them
export function wornPaint(color){const m=new THREE.MeshStandardMaterial({color,roughness:.75,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor});m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vG;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;vR=vec3(0.);');s.fragmentShader=LIB+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float px=max(fwidth(vG.x),fwidth(vG.y));float w=vn(vG*1.7)*.25+vn(vG*13.)*.3+vn(vG*47.)*.45;float big=vn(vG*.21+3.);float k=smoothstep(.0,.13,w-.2-.17*big);k=mix(k,.85,smoothstep(.04,.2,px));diffuseColor.rgb*=.7+.45*w;diffuseColor.a=k;}')};m.customProgramCacheKey=()=>'paint';return m}

export function curbFace(){const m=new THREE.MeshStandardMaterial({color:'#b9b5ac',roughness:.88});m.depthTest=m.depthWrite=false;m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aR;varying vec2 vG;varying vec3 vR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;vR=aR;');s.fragmentShader=LIB+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec2 g=vec2(vR.y+vR.z,vR.x*.16);float px=max(fwidth(g.x),1e-4);vec3 c=diffuseColor.rgb*(.62+.4*vn(vG*2.3)+.14*vn(vG*21.));c*=1.-.65*(1.-smoothstep(.01,.01+px,abs(fract(g.x/2.4)-.5)*2.4))*(1.-smoothstep(.1,.5,px));c*=mix(.45,1.,smoothstep(0.,.45,vR.x));c*=1.+.35*smoothstep(.86,.97,vR.x);float sc=smoothstep(.62,.75,vn(vec2(g.x*1.7,vR.x*2.)));c*=1.-.35*sc*(1.-vR.x);diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>'curbface';return m}
