// Every map symbol, drawn in code. icon(g,kind,x,y,r): a badge of radius r. Only the player and their own apartment are red.
export const KEY=[
 ['you','You',''],['goal','Where you\'re going',''],['story','Story mission: go here and press Start','#15181b'],['order','Look here for the car you were asked to steal',''],
 ['food','Food','#c47a12'],
 ['guns','Gun store','#4a5560'],['liquor','Liquor store','#7a4fc0'],['jewelry','Jewelry store','#1c8fc4'],['clothes','Clothes store','#c04fa0'],
 ['cars','Garage: sell, register, steal to order','#2c8f4e'],['fix','Repairs and new paint','#2c8f4e'],
 ['home','Apartment for sale','#8a6a4a'],['mine','Your apartment','#e01f1f'],
 ['subway','Subway','#1f5fbf'],['atm','Cash machine','#1f8a7a'],['cop','Police','#2f6bff'],['foe','Enemy','#15181b'],['wanted','Where police are looking. Get outside it to lose them','']];
const COL=Object.fromEntries(KEY.map(k=>[k[0],k[2]]));
const W='#fff',ln=(g,p,c=W,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},pg=(g,p,c=W)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()},ci=(g,x,y,r,c=W)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()},rr=(g,x,y,w,h,r,c=W)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const D={
 food(g){for(const x of[-6.6,-4.4,-2.2])ln(g,[[x,-9],[x,-3.5]],W,1.5);g.strokeStyle=W;g.lineWidth=1.8;g.beginPath();g.arc(-4.4,-3.6,2.3,0,Math.PI);g.stroke();ln(g,[[-4.4,-1.4],[-4.4,9]],W,2.6);pg(g,[[3.2,-9],[6.6,-6],[6.6,1.4],[3.2,1.4]]);ln(g,[[4.5,0],[4.5,9]],W,2.6)},
 guns(g){pg(g,[[-9.5,-5.5],[8.6,-5.5],[9.6,-4.5],[9.6,-1],[-1.4,-1],[-2.4,2],[-4.2,2],[-5.6,8],[-10,8],[-8,-.6],[-9.5,-1.6]]);g.strokeStyle=W;g.lineWidth=1.5;g.beginPath();g.moveTo(1.8,-1);g.quadraticCurveTo(1.8,3.2,-2.6,2.9);g.stroke();ln(g,[[-7.5,-3.3],[7.8,-3.3]],COL.guns,1)},
 liquor(g){pg(g,[[-5.4,-10],[-1.8,-10],[-1.8,-4.6],[.2,-1.6],[.2,9.5],[-7.4,9.5],[-7.4,-1.6],[-5.4,-4.6]]);rr(g,-6.4,1,5.6,4.8,.6,COL.liquor);pg(g,[[2.6,-3],[9.4,-3],[8.6,1.6],[6.8,3.2],[6.8,7.8],[8.8,9.5],[3.2,9.5],[5.2,7.8],[5.2,3.2],[3.4,1.6]])},
 jewelry(g){pg(g,[[-5.8,-7.4],[5.8,-7.4],[10,-2],[0,9.6],[-10,-2]]);ln(g,[[-9.6,-2],[9.6,-2]],COL.jewelry,1.3);ln(g,[[-5.6,-7.2],[-3.2,-2],[0,9],[3.2,-2],[5.6,-7.2]],COL.jewelry,1.3);ln(g,[[-3.2,-2],[0,-7.2],[3.2,-2]],COL.jewelry,1.3)},
 clothes(g){pg(g,[[-4,-8.6],[4,-8.6],[10.4,-4.6],[7.8,.2],[5.4,-1],[5.4,9],[-5.4,9],[-5.4,-1],[-7.8,.2],[-10.4,-4.6]]);g.fillStyle=COL.clothes;g.beginPath();g.arc(0,-8.8,3,0,Math.PI);g.fill()},
 cars(g){pg(g,[[-5.6,-6.4],[5.6,-6.4],[8,-.8],[9.8,.6],[9.8,5.6],[-9.8,5.6],[-9.8,.6],[-8,-.8]]);pg(g,[[-4.6,-4.6],[4.6,-4.6],[6,-.9],[-6,-.9]],COL.cars);ci(g,-6.6,2.4,1.5,COL.cars);ci(g,6.6,2.4,1.5,COL.cars);rr(g,-9,4.6,3.8,4,1);rr(g,5.2,4.6,3.8,4,1)},
 fix(g){g.save();g.rotate(Math.PI/4);rr(g,-1.9,-4,3.8,14,1.9);ci(g,0,-6,5);g.fillStyle=COL.fix;g.fillRect(-1.8,-12,3.6,6.6);ci(g,0,7.6,.95,COL.fix);g.restore()},
 home(g){pg(g,[[0,-10],[10.4,-.8],[7.4,-.8],[7.4,8.6],[-7.4,8.6],[-7.4,-.8],[-10.4,-.8]]);rr(g,-2.2,2,4.4,6.6,.4,g.B)},
 subway(g){rr(g,-7,-9.6,14,15.6,3.4);rr(g,-4.8,-5.8,9.6,5.2,1,COL.subway);rr(g,-2.8,-8.4,5.6,1.4,.6,COL.subway);ci(g,-3.8,2.8,1.4,COL.subway);ci(g,3.8,2.8,1.4,COL.subway);ln(g,[[-4,6.4],[-6.6,10]],W,2);ln(g,[[4,6.4],[6.6,10]],W,2)},
 atm(g){g.fillStyle=W;g.font='800 21px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('$',0,1);g.textBaseline='alphabetic'},
 cop(g){pg(g,[[0,-10],[8.4,-7],[8,2],[5,7],[0,10],[-5,7],[-8,2],[-8.4,-7]]);pg(g,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?2.4:5.8;return[Math.cos(a)*r,Math.sin(a)*r-.4]}),COL.cop)}};
D.mine=D.home;D.story=g=>{rr(g,-2.6,-10,5.2,13,2.2,'#ffd21c');ci(g,0,7.6,2.8,'#ffd21c')};D.foe=g=>{ln(g,[[-6.5,-6.5],[6.5,6.5]],W,4.4);ln(g,[[6.5,-6.5],[-6.5,6.5]],W,4.4)};
export function icon(g,k,x,y,r,dim){g.save();g.translate(x,y);g.lineJoin='round';g.lineCap='round';
 if(k==='you'){const s=r/11;g.scale(s,s);g.fillStyle='#ff1f1f';g.strokeStyle='#fff';g.lineWidth=2.6;g.beginPath();g.moveTo(0,-13);g.lineTo(9.5,10.5);g.lineTo(0,5.4);g.lineTo(-9.5,10.5);g.closePath();g.stroke();g.fill()}
 else if(k==='goal'){const s=r/11;g.scale(s,s);g.fillStyle='#ffd21c';g.strokeStyle='#15181b';g.lineWidth=2;g.beginPath();g.moveTo(0,12);g.bezierCurveTo(-3,5,-9,2,-9,-4);g.arc(0,-4,9,Math.PI,0);g.bezierCurveTo(9,2,3,5,0,12);g.closePath();g.fill();g.stroke();ci(g,0,-4,3.4,'#15181b')}
 else if(k==='order'){g.fillStyle='rgba(255,210,28,.3)';g.strokeStyle='#ffd21c';g.lineWidth=r*.14;g.beginPath();g.arc(0,0,r*.92,0,7);g.fill();g.stroke()}
 else if(k==='wanted'){for(const[q,o]of[[1,.25],[.74,.4],[.48,.6]]){g.fillStyle=`rgba(45,110,240,${o})`;g.strokeStyle='#7db4ff';g.lineWidth=r*.07;g.beginPath();g.arc(0,0,r*q,0,7);g.fill();g.stroke()}}
 else{const b=g.B=dim?'#5b6166':COL[k];g.fillStyle='#fff';g.beginPath();g.roundRect(-r-r*.1,-r-r*.1,r*2.2,r*2.2,r*.52);g.fill();g.fillStyle=b;g.beginPath();g.roundRect(-r,-r,r*2,r*2,r*.44);g.fill();g.scale(r/14,r/14);D[k](g)}
 g.restore()}
