// Each successive illustrated layer reveals a more distant one behind it.
// Heights are continuous so stars, atmosphere and camera travel together.
const Sky=(()=>{
 const clamp=n=>Math.min(1,Math.max(0,n));
 const progress=(n,from,to)=>clamp((n-from)/(to-from));
 const palettes=[['#ffdf9a','#ec855c','#601b59'],['#c6fff3','#578cde','#392271'],['#ffe6fa','#bd75dc','#3a225c'],['#ecffb9','#35b6bf','#132460']];
 let last=-1;
 function layer(el,n,start,end){
  const p=progress(n,start,end);
  el.style.transform='translate3d(0,'+(p*100)+'%,0)';
  el.style.opacity=1-progress(p,.46,1);
  el.style.maskImage=p>0?'linear-gradient(transparent,black '+Math.min(42,p*240)+'%)':'none';
 }
 function altitude(height,theme){
  if(height===last)return;
  last=height;
  layer(document.getElementById('sky'),height,0,24);
  layer(document.getElementById('clouds'),height,14,43);
  layer(document.getElementById('orbit'),height,39,74);
  const night=theme==='cn'||theme==='us';
  const day=progress(height,3,24);
  document.getElementById('clouds').style.filter=night?'brightness('+(.43+.57*day)+') hue-rotate('+(26-26*day)+'deg)':theme==='th'?'hue-rotate('+(22-22*day)+'deg)':'';
 }
 function planet(c,x,y,r,id){
  c.save();c.translate(x,y);c.rotate(-.43);
  const colors=palettes[id%palettes.length];
  const ring=front=>{
   for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(0,0,r*(1.6+i*.19),r*(.29+i*.05),0,front?0:Math.PI,front?Math.PI:2*Math.PI);
    c.strokeStyle=[colors[0]+'b0','#fff5dc99',colors[1]+'aa'][i];c.lineWidth=r*(i===1?.085:.046);c.stroke();
   }
  };
  if(id%2===0)ring(false);
  const g=c.createRadialGradient(-r*.5,-r*.65,0,-r*.34,-r*.3,1.4*r);
  g.addColorStop(0,colors[0]);g.addColorStop(.55,colors[1]);g.addColorStop(.9,colors[2]);g.addColorStop(1,'#101939');
  c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=g;c.fill();
  c.save();c.clip();
  for(let j=-3;j<=3;j++){
   c.strokeStyle=j%2?'#ffffff1f':'#31122c29';c.lineWidth=r*(.08+.04*Math.cos(j*8));
   c.beginPath();c.ellipse(0,r*j*.26,r*1.22,r*.19,0,0,Math.PI);c.stroke()
  }
  c.restore();
  if(id%2===0)ring(true);
  c.restore();
 }
 function draw(c,w,h,n,time){
  if(n<=18)return;
  c.save();
  const size=Math.min(w,h);
  const visible=progress(n,18,44);
  for(let i=0;i<160;i++){
   const x=(i*.61803399%1)*w;
   const y=((i*.37312+n*(.006+(i%5)*.003))%1)*h;
   const r=(.55+i%4*.35)*Math.max(.75,size/900);
   c.globalAlpha=visible*(.63+.35*Math.sin(i*73+time*1.85));
   c.fillStyle=i%3?'#fff7d7':'#91faff';
   if(i%12===0){
    c.fillRect(x-r*.48,y-r*4,r,8*r);c.fillRect(x-r*3,y-r*.5,r*6,r);
   }else c.fillRect(x,y,r*1.5,r*1.5);
  }
  c.globalAlpha=1;
  for(let i=Math.max(0,Math.floor((n-39)/19)-2);i<=(n-39)/19;i++){
   const y=((n-39-i*19)/30-.2)*h;
   planet(c,w*(i%2?.19:.81),y,size*(.083+.021*(i%3)),i);
  }
  c.restore();
 }
 return {altitude,draw};
})();
