export default async({ev,shot,wait})=>{await ev(`document.getElementById('go')?.click();0`);await wait(1200);
await ev(`(()=>{const g=__g,s=g.GAR[4];window.S=s;g.G.cash=50000;g.P.inv=1e9;const q=s.at(0,15);g.place(q[0],q[1])})()`);await wait(1500);
await ev(`(()=>{const g=__g,s=S;for(const v of g.V())if(v!==g.P.car&&Math.hypot(v.x-s.x,v.z-s.z)<25)v.gone=1;const q=s.at(0,9),v=g.mk('huracan',q[0],q[1],s.face+Math.PI,'parked');v.sp=0;g.P.x=q[0];g.P.z=q[1];v.mode='player';v.mine=1;g.P.car=v;g.look.y=s.face+Math.PI;g.look.idle=0})()`);
await wait(700);await shot('ga1.png');await wait(900);await shot('ga2.png');
await ev(`__g.keys.KeyW=1;0`);await wait(1400);await ev(`__g.keys.KeyW=0;__g.keys.Space=1;0`);await wait(1200);await ev(`__g.keys.Space=0;0`);await wait(700);
console.log('inside',await ev(`(()=>{const l=S.loc(__g.P.car.x,__g.P.car.z);return l.map(v=>v.toFixed(1))+' '+!!__g.gar()+' '+document.getElementById('shop').innerText.replace(/\\n+/g,' / ')})()`));await shot('ga3.png');
console.log('register',await ev(`(()=>{const g=__g;g.G.cash=70000;const b=g.G.cash;g.buy(1);return b-g.G.cash+' owned '+g.G.owned.length})()`));
await ev(`(()=>{const g=__g;g.G.owned.push({id:7,k:'harley',c:'#7c1a1f'},{id:8,k:'cullinan',c:'#0d0e10'});})()`);await wait(300);await shot('ga4.png');
console.log('list',await ev(`document.getElementById('shop').innerText.replace(/\\n+/g,' / ')`));
await ev(`__g.buy(2);0`);await wait(900);console.log('now driving',await ev(`__g.P.car.k+' '+__g.V().filter(v=>v.own).length`));await shot('ga5.png');
await ev(`__g.keys.KeyW=1;0`);await wait(1700);await ev(`__g.keys.KeyW=0;__g.keys.Space=1;0`);await wait(900);await ev(`__g.keys.Space=0;0`);console.log('drove out',await ev(`S.loc(__g.P.car.x,__g.P.car.z).map(v=>v.toFixed(1))+' door '+S.open.toFixed(2)`));
await ev(`(()=>{const g=__g,q=S.at(0,8);const c=g.P.car;c.x=q[0];c.z=q[1];c.vx=c.vz=0;c.h=S.face+Math.PI;g.crime(20)})()`);await wait(2500);console.log('wanted',await ev(`__g.G.stars+' open '+S.open.toFixed(2)+' '+document.getElementById('say').textContent`));await shot('ga6.png');
await ev(`__g.keys.KeyW=1;0`);await wait(1500);await ev(`__g.keys.KeyW=0;0`);console.log('rammed it',await ev(`S.loc(__g.P.car.x,__g.P.car.z).map(v=>v.toFixed(1)).join()`))}
