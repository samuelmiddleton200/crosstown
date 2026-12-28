export default async({ev,shot,wait})=>{
await ev(`document.getElementById('go').click()`);await wait(1500);await shot('b1.jpg');
const at=async(la,lo,h,hour,pitch,n)=>{await ev(`(()=>{const g=__g,p=g.LL(${la},${lo});const q=g.W.nearestEdge(p[0],p[1],6),r=g.W.along(q.e,1,q.s,q.e.w/2+2);g.P.x=r[0];g.P.z=r[1];g.P.inv=99;g.P.h=g.look.y=${h};g.look.p=${pitch};g.look.idle=-999;g.G.hour=${hour};g.G.pop0=6})()`);await wait(2600);await shot(n)};
await at(40.7566,-73.9864,Math.PI*1.02,21.5,-.16,'b2.jpg');await at(40.7580,-73.9852,0,18.6,-.12,'b3.jpg');await at(40.7510,-73.9838,0.15,13,-.2,'b4.jpg');
await ev(`(()=>{const g=__g,v=g.mk('corvette',g.P.x,g.P.z,Math.PI,'parked','#d21f1a');const q=g.W.nearestEdge(g.P.x,g.P.z,3),r=g.W.along(q.e,1,q.s,0);v.x=r[0];v.z=r[1];v.h=Math.atan2(r[2],r[3]);g.P.x=v.x+1.8;g.P.z=v.z;g.enter();g.look.y=v.h+2.5;g.look.p=.12;g.G.hour=16.8})()`);await wait(1500);await shot('b5.jpg');
await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}))`);await wait(500);await shot('b6.jpg');await ev(`window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM'}))`);
await ev(`document.dispatchEvent(new Event('x'))`);console.log('fps',await ev('Math.round(__g.G.fps)'),'screens',await ev('__g.nScreens'));}
