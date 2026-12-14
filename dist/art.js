// Orthographic miniature façades. Render each tile once at high resolution.
const Art=(()=>{
 const cache=new Map(), ink='#262344';
 const palettes={
  jp:['#ffebc1','#b75c3d','#733738','#334f79','#567fb0','#273656','#e23938'],
  th:['#ffd88e','#ba5536','#7d3030','#138777','#50c299','#11444b','#ffc442'],
  eu:['#ffedc5','#cc9368','#724f56','#4b5781','#799abb','#343354','#dd4f4a'],
  cn:['#eb5741','#9d2932','#6b1831','#167d85','#45b5ab','#233752','#ffad16'],
  us:['#eb9264','#a54547','#653547','#344668','#677fa2','#252943','#83ddd9']
 };
 function tile(theme,n){
 const id=theme+(n%6);
 if(cache.has(id))return cache.get(id);
 const cn=document.createElement('canvas');cn.width=936;cn.height=540;
 const c=cn.getContext('2d');c.scale(3,3);c.translate(156,40);c.lineJoin='round';c.lineCap='round';
 const [wall,wood,frame,roof,light,dark,accent]=palettes[theme];
 const jp=theme==='jp',th=theme==='th',eu=theme==='eu',us=theme==='us',china=theme==='cn';
 function grad(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function fill(col,s,w){if(col){c.fillStyle=col;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||2;c.stroke()}}
 function box(x,y,w,h,col,s,l,r=0){c.beginPath();c.roundRect(x,y,w,h,r);fill(col,s,l)}
 function poly(col,s,w,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(col,s,w)}
 function line(col,w,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);fill(null,col,w)}
 function dot(x,y,r,col,s,w,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,Math.PI*2);fill(col,s,w)}
 // Wall and return, with reflected evening light on the glazing
 box(-127,3,220,122,grad(2,115,wall,us?'#c5574a':china?'#bc3337':'#ffce93'),ink,3);
 poly(wood,ink,3,93,4,128,-12,128,109,93,125);
 for(let y=20;y<114;y+=11){
 line('#50233929',1,-125,y,92,y);
 line('#38264566',1,95,y,126,y-14);
 if(us)for(let x=-119+(y%2)*12;x<90;x+=26)line('#81354377',1,x,y,x,y+10);
 }
 for(let x of [-125,84]){box(x,12,9,109,wood,frame,2);box(x,16,2,98,'#ffb067')}
 poly(dark,ink,2,102,35,120,27,120,78,102,86);
 for(let x=105;x<119;x+=8)poly(n%2?'#ffae58':'#5992b8',null,0,x,38-(x-105)*.45,x+5,36-(x-105)*.45,x+5,74-(x-105)*.45,x,77-(x-105)*.45);
 // Floor beams
 box(-132,112,228,14,dark,ink,3,2);box(-130,113,225,4,light);
 poly(roof,ink,3,96,112,132,96,132,109,96,126);
 line(light,2,98,114,130,100);
 for(let x=-120;x<90;x+=22)box(x,103,11,9,frame,ink,1);
 function windowPane(x,i){
 let y=33,w=49,h=61,lit=(i+n)%3!==1||china;
 if(eu){dot(x+24,45,25,wall,frame,3);dot(x+24,46,20,'#5688ac',frame,2)}
 box(x,y,w,h,frame,ink,2,1);box(x+3,y+3,w-6,h-6,lit?grad(38,55,'#ff9a46','#fffab0'):grad(38,55,'#376390','#9bdfdf'));
 if(lit){
 poly('#fff8ca99',null,0,x+4,37,x+16,37,x+10,67,x+4,80);
 poly('#fff8ca99',null,0,x+44,37,x+34,37,x+40,67,x+44,80);
 }else{
 poly('#d2ffff55',null,0,x+5,70,x+34,37,x+43,37,x+5,83);
 line('#d7ffff77',2,x+24,80,x+44,58);
 }
 for(let z of jp||china?[12,25,37]:[24])box(x+z-1.3,y+2,2.6,h-4,frame);
 for(let z of jp||china?[16,39]:[22])box(x,y+z,w,3,frame);
 box(x-4,y+h-4,w+8,7,wood,frame,2,1);box(x-2,y+h-4,w+4,2,'#ffe698');
 if(eu)for(let dx of [-8,w+1]){box(x+dx,37,7,50,roof,ink,1);for(let i=0;i<8;i++)box(x+dx,40+i*6,7,2,light)}
 }
 ;[-107,-42,23].forEach(windowPane);
 box(-128,14,222,16,'#32173250');
 if(us||eu){
 for(let x=-115;x<77;x+=14){
 box(x,20,14,7,(x%4===-1)?'#fff2ca':accent,ink,1,2);
 }
 }else{
 for(let x=-114;x<89;x+=19)box(x,14,8,12,wood,frame,1.5);
 box(-127,23,220,4,frame);
 }
 // Balcony and flowers
 let a=us? -119:-111, b=us?81:74;
 box(a-3,99,b-a+6,8,wood,ink,2,2);
 for(let x=a;x<=b;x+=12)box(x,81,3,18,us||eu?dark:frame);
 box(a-2,78,b-a+6,5,us||eu?roof:wood,ink,2,2);
 line('#ffd17b',1,a,79,b,79);
 function plant(x,flower){
 box(x-17,91,34,12,'#cd6543',frame,2,2);box(x-18,90,36,4,'#ffa767',frame,1);
 for(let i=0;i<6;i++){dot(x-14+i*5.5,88-Math.sin(i*2)*2,6,'#34874e','#215041',1.5);dot(x-15+i*5.5,85-Math.sin(i*2)*2,4,'#83be4e')}
 for(let i=0;i<5;i++)dot(x-14+i*6.8,84+Math.cos(i*4)*3,3.3,i%2?flower:'#ffedf0');
 }
 plant(n%2?-73:40,'#ff5a80');if(!us)plant(n%2?51:-88,'#ff7e9c');
 function cat(x){
 c.save();c.translate(x,0);
 poly('#fff8e1',ink,1.8,-11,77,-11,59,-5,64,4,64,10,59,11,76);
 dot(0,71,11,'#fff8e1',null,0,8);dot(-5,68,4,'#f29949');
 for(let i of [-5,5]){dot(i,70,1.4,ink);dot(i,79,3,'#fff8e1',frame,1)}
 line(ink,1,-2,73,0,74,2,73);c.restore();
 }
 if(n%3===2||n%3===0)cat(-16);
 function lamp(x){
 line(ink,2,x,14,x,42);box(x-5,33,10,6,dark,ink,1,2);
 dot(x,52,11,'#ed3536',ink,2,16);dot(x-2,51,7,'#ff6040',null,0,14);
 for(let i=-8;i<=10;i+=5)line('#bb2538',.9,x-9,52+i,x+9,52+i);
 dot(x-5,46,2,'#ffe1ac',null,0,4);box(x-5,66,10,5,ink);line('#e93d26',2,x,71,x,78);
 }
 if(jp||china){lamp(-118);lamp(82)}
 if(th)for(let x of [-118,81]){box(x-4,19,8,91,'#e05531',frame,1);poly('#ffdc63',frame,1,x-8,26,x+8,26,x,51);box(x-6,93,12,12,'#ffe268',frame,1)}
 // Roof slab, edge tiles and highlights
 poly(light,ink,3,-135,0,-99,-18,136,-18,98,0);
 poly(dark,ink,3,98,0,136,-18,136,-2,98,16);
 box(-135,0,233,16,roof,ink,3,1);
 line(light,3,-133,2,95,2);
 if(jp||china||th){
 for(let i=0;i<23;i++){
 let x=-135+i*10.2;
 poly(roof,dark,1,x,1,x+17,-13,x+27,-13,x+10,1);
 line(light,2,x+3,0,x+19,-12);
 dot(x+5,7,5.1,roof,dark,1.4,6.2);dot(x+4.5,5,2.5,light);
 }
 line(dark,4,-111,-13,116,-13);line(light,2,-108,-15,114,-15);
 if(china||th){
 for(let [x,d] of [[-133,-1],[98,1]])poly(accent,frame,1.7,x-d*30,2,x,0,x+d*10,-12,x+d*7,7,x,13,x-d*30,10);
 }
 }else{
 box(-134,8,232,4,light);
 if(eu)for(let x=-128;x<96;x+=14)box(x,8,8,7,'#fee7bd',frame,1);
 }
 cache.set(id,cn);return cn;
 }
 function floor(c,theme,n,x,y,w,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w/266,w/266);
 c.drawImage(tile(theme,n),-156,-40,312,180);c.restore();
 }
 function sling(c,x,y,w,angle=0,tilt=0){
 c.save();c.translate(x,y);c.scale(w/266,w/266);
 c.lineJoin='round';c.lineCap='round';
 function line(col,b,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=b;c.stroke()}
 c.rotate(tilt);
 // The hoist cables converge toward the suspension point above the viewport.
 const anchor=-1866*Math.tan(angle-tilt);
 for(let i of [-1,1]){
 line(ink,8,anchor+8*i,-2000,8*i,-132);line('#96aed1',2,anchor+8*i-1,-2000,8*i-1,-134);
 line(ink,6,i*98,-9,0,-92);line('#9cabc3',2,i*98,-10,0,-93);
 line(ink,8,i*98,-16,i*98,-5);
 }
 c.beginPath();c.arc(0,-99,11,-1.6,3.6);c.strokeStyle=ink;c.lineWidth=9;c.stroke();c.strokeStyle='#9ab3ce';c.lineWidth=3;c.stroke();
 line(ink,10,0,-123,0,-110);
 c.beginPath();c.roundRect(-28,-153,56,38,9);c.fillStyle='#ffbc20';c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();
 c.save();c.clip();for(let i=-44;i<38;i+=22)line(ink,10,i,-118,i+21,-149);
 line('#fff699',5,-26,-149,26,-149);line('#df791b',5,-26,-119,26,-119);c.restore();
 c.beginPath();c.arc(0,-134,8,0,7);c.fillStyle='#fff5c0';c.fill();c.stroke();
 c.restore();
 }
 return {floor,sling}
})();
