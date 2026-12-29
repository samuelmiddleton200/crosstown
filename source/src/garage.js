import{settle}from'./lean.js';import * as THREE from 'three';
import{box,cyl,ball,tint,join}from'./models.js';
import{SHOPS_IN,addPost,addWall}from'./world.js';
import{J,cv,lit,pic,rod,FONT}from'./shop.js';
// Car shops you drive into. Local frame as in shop.js: x along the front, z toward the street, room at negative z.
const V=(...a)=>new THREE.Vector3(...a),DOOR=2.35,H=3.75,DH=3.2;
const floorTex=()=>cv(1024,1024,(g,w)=>{g.fillStyle='#8b8a86';g.fillRect(0,0,w,w);for(let i=0;i<5200;i++){const v=110+(i*37)%60;g.fillStyle=`rgba(${v},${v},${v-4},.25)`;g.fillRect((i*131)%w,(i*977)%w,3,3)}g.strokeStyle='rgba(50,50,50,.6)';g.lineWidth=3;for(const p of[341,682]){g.beginPath();g.moveTo(p,0);g.lineTo(p,w);g.moveTo(0,p);g.lineTo(w,p);g.stroke()}for(const[x,y,r]of[[500,420,90],[560,520,46],[430,650,70],[300,300,40],[720,760,52]]){const q=g.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'rgba(20,18,16,.6)');q.addColorStop(1,'rgba(20,18,16,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}g.fillStyle='rgba(228,178,40,.85)';g.fillRect(270,60,12,900);g.fillRect(742,60,12,900)});
export function buildGarages(scene){let ft=null;const out=[];for(const s of SHOPS_IN){if(s.kind!=='cars')continue;ft=ft||floorTex();const g=new THREE.Group(),det=new THREE.Group(),hw=s.w-.12,D=9;g.matrixAutoUpdate=false;g.matrix.makeBasis(V(s.ux,0,s.uz),V(0,1,0),V(s.nx,0,s.nz)).setPosition(s.x,0,s.z);
  const std=lit(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),'.4'),sh=[],a=[],FR='#2a3640',W1='#c9c7bf',W2='#35515f',R='#b3271e',K='#1b1c1f',S='#9da2a5';
  const inw=(w,h,x,y,z,ry,c)=>sh.push(tint(new THREE.PlaneGeometry(w,h).rotateY(ry).translate(x,y,z),c));
  for(const q of[1,-1]){inw(D,H-1.3,q*hw,1.3+(H-1.3)/2,-D/2,-q*Math.PI/2,W1);inw(D,1.3,q*hw,.65,-D/2,-q*Math.PI/2,W2);sh.push(box(.03,.07,D,q*(hw-.01),1.33,-D/2,'#e0a92a'))}
  inw(hw*2,H-1.3,0,1.3+(H-1.3)/2,-D,0,W1);inw(hw*2,1.3,0,.65,-D,0,W2);sh.push(tint(new THREE.PlaneGeometry(hw*2,D).rotateX(Math.PI/2).translate(0,H,-D/2),'#7a7b78'));
  // front: wide door opening, a window each side
  for(const q of[1,-1]){const x0=DOOR,x1=hw+.12,mx=(x0+x1)/2,w=x1-x0;sh.push(box(w,1.1,.24,q*mx,.55,-.02,FR),box(w,.75,.24,q*mx,3.4,0,FR),box(.2,H,.3,q*(x0+.1),H/2,0,FR),box(.16,H,.28,q*(x1-.08),H/2,0,FR));for(let i=0;i<5;i++)sh.push(box(.21,.22,.31,q*(x0+.1),.12+i*.44,0,'#e0a92a'))}
  sh.push(box(DOOR*2,H-DH,.26,0,DH+(H-DH)/2,0,FR),box(DOOR*2,.03,1.3,0,.012,.1,'#6d6a63'));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(hw*2,D).rotateX(-Math.PI/2),lit(new THREE.MeshStandardMaterial({map:ft,roughness:.55}),'.3'));f.position.set(0,.02,-D/2);f.receiveShadow=true;g.add(f);
  const sg=cv(1024,170,(c,w,h)=>{c.fillStyle='#152b38';c.fillRect(0,0,w,h);c.fillStyle='#ffb21c';c.fillRect(0,h-16,w,16);c.textAlign='center';c.textBaseline='middle';FONT(c,'FIVE BORO AUTO',104,512,78,'#ffffff',930)}),SW=Math.min(hw*2-.4,9);g.add(pic(sg,SW,SW*.166,0,H+.62,.34,0,'(.5)'));sh.push(box(SW+.1,SW*.166+.1,.3,0,H+.62,.17,'#0d1a22'));
  // tool wall, benches, tyres, lift arms, oil drums
  a.push(box(hw*2-1.6,1.5,.05,0,2.15,-D+.04,'#6b4e2f'));let n=0;for(let i=0;i<15;i++){const x=-hw+1.3+i*((hw*2-2.6)/14),y=2.45-(i%3)*.12,c=[S,R,'#e0a92a',K][i%4];if(i%3===0)a.push(box(.05,.5,.03,x,y,-D+.09,S),box(.13,.1,.03,x,y+.27,-D+.09,S));else if(i%3===1)a.push(box(.04,.34,.03,x,y+.1,-D+.09,S),cyl(.03,.03,.2,x,y-.14,-D+.1,c,7));else a.push(box(.3,.05,.04,x,y+.2,-D+.09,K),box(.06,.4,.04,x,y,-D+.09,c))}
  a.push(box(hw*2-2.2,.08,.75,0,.95,-D+.42,'#5a4630'));for(const x of[-hw+1.4,0,hw-1.4])a.push(box(.1,.92,.65,x,.46,-D+.42,K));a.push(box(.9,.75,.6,-1.6,.42,-D+.45,R),box(.6,.3,.35,1.4,1.14,-D+.4,R),box(.25,.25,.3,.5,1.1,-D+.4,'#3f5a68'),cyl(.05,.05,.24,.1,1.1,-D+.4,'#e0a92a',8));for(let i=0;i<4;i++)a.push(box(.8,.02,.02,-1.6,.2+i*.17,-D+.76,S));
  const ty=(x,y,z,flat)=>{const t=new THREE.TorusGeometry(.25,.1,8,18);if(flat)t.rotateX(Math.PI/2);else t.rotateY(Math.PI/2);a.push(tint(t.translate(x,y,z),'#17181a'))};for(let i=0;i<4;i++)ty(-hw+.5,.12+i*.2,-7.1,1);for(let i=0;i<4;i++)ty(-hw+.5,.12+i*.2,-6.3,1);for(let i=0;i<8;i++)ty(hw-.42,1.75,-7.9+i*.33);a.push(rod([hw-.42,1.42,-8.1],[hw-.42,1.42,-5.3],.025,S),box(.05,.05,.5,hw-.24,1.4,-8,S),box(.05,.05,.5,hw-.24,1.4,-5.4,S));
  a.push(cyl(.29,.29,.88,hw-.5,.46,-7.6,'#1f4f7a',16),cyl(.29,.29,.88,hw-.5,.46,-6.9,R,16));for(const y of[.2,.5,.8])for(const z of[-7.6,-6.9])a.push(cyl(.3,.3,.03,hw-.5,y,z,K,16));
  a.push(box(.75,1.05,.5,hw-.55,.6,-4.6,R));for(let i=0;i<5;i++)a.push(box(.02,.02,.42,hw-.94,.25+i*.18,-4.6,S));a.push(box(.5,.9,.45,-hw+.4,.5,-4.6,'#3f5a68'),box(.44,.3,.02,-hw+.4,1.12,-4.4,K));
  for(const x of[-2.1,2.1])for(const z of[-2.6,-6.2]){const t=new THREE.Mesh(new THREE.BoxGeometry(.2,.06,1.7),new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,2,2.1)}));t.position.set(x,H-.06,z);det.add(t)}
  const pr=cv(768,512,(c,w,h)=>{c.fillStyle='#f1ede0';c.fillRect(0,0,w,h);c.fillStyle='#152b38';c.fillRect(0,0,w,96);c.textBaseline='middle';c.textAlign='center';FONT(c,'WE BUY CARS',62,w/2,50,'#ffb21c');c.textAlign='left';[['Sell','10% x car health'],['Register','25% of value'],['Over $60,000','30% to register'],['Taxis, police','No thanks']].forEach((m,i)=>{FONT(c,m[0],40,34,150+i*88,'#15181b',340);c.textAlign='right';FONT(c,m[1],36,w-34,150+i*88,'#b3271e',340);c.textAlign='left'})});det.add(pic(pr,1.8,1.2,-hw+.05,2.35,-2.6,Math.PI/2,'.28'));
  const sm=new THREE.Mesh(J(sh),std),am=new THREE.Mesh(J(a),std);sm.receiveShadow=am.receiveShadow=true;g.add(sm);det.add(am);g.add(det);
  const GL=new THREE.MeshStandardMaterial({color:'#cfe3e8',transparent:true,opacity:.14,roughness:.04,metalness:.1,depthWrite:false,side:THREE.DoubleSide});for(const q of[1,-1]){const w=hw-DOOR,m=new THREE.Mesh(new THREE.PlaneGeometry(w,1.95),GL);m.position.set(q*(DOOR+w/2),2.07,0);g.add(m)}
  // rolling door: slats that slide up behind the sign
  const sl=[];for(let i=0;i<16;i++)sl.push(box(DOOR*2,.17,.05,0,.1+i*.2,0,i%2?'#aeb4b7':'#a3a9ac'),box(DOOR*2,.035,.03,0,.2+i*.2,0,'#6f7578'));sl.push(box(DOOR*2,.09,.08,0,.05,0,'#e0a92a'));const door=new THREE.Mesh(J(sl),std);door.position.z=-.17;door.castShadow=true;g.add(door);
  g.updateMatrixWorld(true);scene.add(g);
  s.at=(x,z)=>[s.x+s.ux*x+s.nx*z,s.z+s.uz*x+s.nz*z];s.loc=(X,Z)=>{const dx=X-s.x,dz=Z-s.z;return[dx*s.ux+dz*s.uz,dx*s.nx+dz*s.nz]};s.hw=hw;s.D=D;s.face=Math.atan2(s.nx,s.nz);
  addWall([...s.at(-hw,-D+.85),...s.at(hw,-D+.85),1]);addWall([...s.at(hw-.95,-4.2),...s.at(hw-.95,-8.1),1]);addWall([...s.at(-hw+.85,-4.3),...s.at(-hw+.85,-7.5),1]);
  const bar=[...s.at(-DOOR,-.1),...s.at(DOOR,-.1),H];addWall(bar);const shut=bar.slice();s.block=on=>{if(on===s.shut)return;s.shut=on;for(let i=0;i<4;i++)bar[i]=on?shut[i]:1e7+i};s.block(true);
  Object.assign(s,{g,det,door,open:0,clerk:[-hw+1.5,-3.6]});settle(g);settle(det);out.push(s)}return out}
export const GDOOR=DH;
