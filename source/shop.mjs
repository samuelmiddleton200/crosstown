export default async({ev,shot,wait})=>{await ev(`document.getElementById('go').click()`);await wait(400);const out=[];
const go=(i,x,z,ry,p)=>ev(`(()=>{const g=__g,s=g.STORES[${i}],q=s.at(${x},${z});g.P.x=q[0];g.P.z=q[1];g.P.h=g.look.y=s.face+${ry};g.look.p=${p};g.P.sp=0})()`);
for(const[i,n]of[[0,'pz'],[1,'gn']]){await go(i,1.2,8,Math.PI,.05);await wait(1300);await shot(n+'0.jpg');await go(i,0,-1.2,Math.PI,.12);await wait(900);await shot(n+'1.jpg');await go(i,0,-4.6,Math.PI,.12);await wait(700);await shot(n+'2.jpg');await go(i,1.8,-4.2,-.6,.15);await wait(700);await shot(n+'3.jpg')}
console.log('err',await ev('__g.G.err||0'))}
