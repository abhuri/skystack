// Distances are floor widths, angles are radians. The browser and score
// verifier use the same fixed steps, regardless of frame rate or screen size.
class Stack {
 constructor(seed=1){
  this.seed=seed;this.randomState=seed;this.tick=0;
  this.blocks=[0];this.phase='aim';this.age=0;this.clock=0;this.energy=30;
  this.slow=false;this.pan=0;this.lift=0;this.weather='';this.weatherTime=0;this.next=8;
  this.impact=0;this.fall=0;this.crash=0;this.perfect=false;this.bonus=0;
  this.lean=0;this.instability=0;this.sway=0;this.swaySpeed=0;
  this.rig(-1);
 }
 random(){
  this.randomState=(Math.imul(this.randomState,1664525)+1013904223)>>>0;
  return this.randomState/4294967296;
 }
 get score(){return this.blocks.length-1}
 get top(){return this.blocks[this.score]}
 get target(){return this.top+this.sway}
 get span(){return .046+Math.min(.045,this.score*.002)+this.instability*.29}
 // Lower floors move less. Blend in the extra height during camera lift.
 offset(depth){return this.sway*Math.exp(-.235*Math.max(0,depth-this.lift))}
 rig(side){
  this.length=1.48;
  this.angle=side*(.565+Math.min(.116,this.score*.004)+this.random()*.03);
  this.angular=0;
  // A newly picked-up load pulls the elastic cable down before it settles.
  this.stretch=-.114;this.radial=1.42;
 }
 get radius(){return this.length+this.stretch}
 get x(){return this.phase==='aim'?this.top+this.radius*Math.sin(this.angle):this.release+this.carry*this.fall}
 get bob(){return this.radius*Math.cos(this.angle)-this.length}
 get tilt(){return this.angle*.145+this.angular*.013}
 toggle(){this.slow=!this.slow&&this.energy>0}
 drop(){
  if(this.phase!=='aim')return;
  this.release=this.x;
  this.carry=(this.angular*this.radius*Math.cos(this.angle)+this.radial*Math.sin(this.angle))*.071;
  this.dropTime=.39*Math.sqrt(1-this.bob/1.5);
  this.phase='drop';this.fall=0;
 }
 moveCrane(dt){
  const rate=1.84+Math.min(.59,this.score*.021);
  const wind=this.weather==='wind'?.41*Math.sin(3.7*this.clock):0;
  // Tangential gravity slows the load at each end of its arc.
  this.angular+=(-rate*rate*Math.sin(this.angle)+wind)*dt;
  this.angular=Math.max(-1.85,Math.min(1.85,this.angular));
  this.angle+=this.angular*dt;
  if(Math.abs(this.angle)>.74){
   this.angle=Math.sign(this.angle)*.74;this.angular=0;
  }
  // Radial spring and damper respond to changing tension and centripetal load.
  const tension=this.radius*this.angular**2+rate**2*this.length*(Math.cos(this.angle)-1);
  this.radial+=(tension*1.45-152*this.stretch-4.45*this.radial)*dt;
  this.stretch+=this.radial*dt;
 }
 moveTower(dt){
  const wave=this.clock*(2.04+Math.min(.23,this.score*.007));
  const gust=this.weather==='wind'?.065*Math.sin(this.clock*3.7):0;
  const desired=this.lean*.14+this.span*Math.sin(wave)+gust;
  this.swaySpeed+=(34*(desired-this.sway)-5.6*this.swaySpeed)*dt;
  this.sway+=this.swaySpeed*dt;
 }
 settle(dx){
  this.perfect=Math.abs(dx)<.113;
  const error=this.perfect?0:dx;
  // Signed bias models the lean. Absolute error also counts alternating misses.
  const recovery=this.perfect?.57:Math.abs(error)<.20?.75:.88;
  this.lean=Math.max(-1,Math.min(1,this.lean*recovery+error*.78));
  this.instability=Math.min(1,this.instability*recovery+Math.max(0,Math.abs(error)-.12)*.88);
  this.swaySpeed+=error*1.15;
  this.blocks.push(this.top+error);
  this.bonus=Math.round(Math.max(0,1-this.age/1.85)*26)+(this.perfect?8:0);
  this.energy=Math.min(100,this.energy+this.bonus);
  this.rig(this.score%2?1:-1);
  this.age=0;this.lift=1;this.phase='aim';this.impact=.75;
  if(this.score>=this.next){
   this.weather=this.next===8||this.random()<.5?'wind':'quake';this.weatherTime=4.5;
   this.next=this.score+9+Math.floor(this.random()*7);
  }
 }
 step(dt=1/60){
  if(this.phase==='end')return;
  this.tick++;
  if(this.phase==='crash'){
   this.crash+=dt;
   if(this.crash>1.38){this.phase='end';return 'end'}
   return;
  }
  if(this.slow){this.energy=Math.max(0,this.energy-dt*23);if(!this.energy)this.slow=false}
  const live=dt*(this.slow?.32:1);
  this.clock+=live;this.moveTower(live);
  this.impact=Math.max(0,this.impact-dt);
  this.pan+=(this.top-this.pan)*(1-Math.exp(-dt*8));
  this.lift=Math.max(0,this.lift-dt*3.25);
  if(this.weather){this.weatherTime-=dt;if(this.weatherTime<=0)this.weather=''}
  if(this.phase==='aim'){
   this.age+=dt;this.moveCrane(live);
  }else{
   this.fall+=dt/this.dropTime;
   if(this.fall>=1){
    this.fall=1;
    const dx=this.x-this.target;
    if(Math.abs(dx)>.625){
     this.phase='crash';this.slow=false;this.weather='';this.direction=Math.sign(dx);return 'crash';
    }
    this.settle(dx);return 'land';
   }
  }
 }
}
if(typeof module!=='undefined')module.exports=Stack;
