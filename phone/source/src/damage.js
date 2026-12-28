import * as THREE from 'three';
// Dents: each car keeps up to 6. A dent pushes everything near the struck side inward and wrinkles it.
export const DN=6,ROWS=160;const data=new Float32Array(DN*2*ROWS*4);export const dentT=new THREE.DataTexture(data,DN*2,ROWS,THREE.RGBAFormat,THREE.FloatType);
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
// how much metal a hit of this many m/s folds, in metres: 30 mph is a dent, 60 mph is a crushed front
export const crushFor=s=>s<3?0:s<6?.012*(s-3):Math.min(.9,.036+.00168*(s-6)**2);
export function addDent(v,lx,lz,nx,nz,sev,wide){const T=v.T,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;let d=crushFor(sev);if(!d)return 0;const front=Math.abs(nz)>.6,s0=Math.abs(nx)*T.W/2+Math.abs(nz)*T.L/2,t0=-nz*lx+nx*lz,cap=front?.95:.34;v.dents||(v.dents=[]);if(!front)d*=.5;
  let D=v.dents.find(q=>q.nx*nx+q.nz*nz>.9&&Math.abs(q.t0-t0)<.7);if(D){const b=D.d;D.d=Math.min(cap,Math.sqrt(D.d*D.d+d*d)+d*.12);D.R=Math.max(D.R,wide);d=D.d-b}else{D={nx,nz,s0,t0,d:Math.min(d,cap),R:wide,seed:Math.random()*9};if(v.dents.length>=DN)v.dents.splice(v.dents.indexOf(v.dents.reduce((a,b)=>a.d<b.d?a:b)),1);v.dents.push(D);d=D.d}
  if(front){if(nz<0)v.cf=Math.min(.95,Math.max(v.cf||0,D.d*Math.abs(nz)*cl(.45+D.R*.5,0,1)));else v.cr=Math.min(.95,Math.max(v.cr||0,D.d*Math.abs(nz)*cl(.45+D.R*.5,0,1)))}return d}
// the same push as the shader, for wheels
export function moved(v,x,y,z){let ox=0,oz=0;for(const D of v.dents||[]){const s=x*D.nx+z*D.nz+D.s0,l=-D.nz*x+D.nx*z-D.t0,f=(1-ss(0,D.d*1.9+.3,s))*Math.exp(-l*l/(2*D.R*D.R))*D.d;ox+=D.nx*f;oz+=D.nz*f}return[ox,oz]}
let row=0;export const beginDents=()=>{row=0};export function putDents(v){if(row>=ROWS)return-1;const o=row*DN*8;data.fill(0,o,o+DN*8);(v.dents||[]).forEach((D,i)=>data.set([D.nx,D.nz,D.s0,D.t0,D.d,D.R,D.seed,v.T.H>2?2.6:v.T.H*.62],o+i*8));return row++}
export const endDents=()=>{if(row)dentT.needsUpdate=true};
