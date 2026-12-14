// World units are floor widths. Physics is independent of viewport size.
class Stack {
 constructor(){
  this.blocks=[0];this.phase='aim';this.angle=-1.18;this.age=0;this.clock=0;this.energy=30;
  this.slow=false;this.pan=0;this.lift=0;this.weather='';this.weatherTime=0;this.next=8;
  this.impact=0;this.fall=0;this.crash=0;this.perfect=false;this.bonus=0;
 }
 get score(){return this.blocks.length-1}
 get top(){return this.blocks[this.score]}
 get gust(){return this.weather==='wind'?Math.sin(this.clock*4)*.095:0}
 get x(){return this.phase==='aim'?this.top+Math.sin(this.angle)*(.77+Math.min(.23,this.score*.007))+this.gust:this.release}
 toggle(){this.slow=!this.slow&&this.energy>0}
 drop(){
  if(this.phase!=='aim')return;
  this.release=this.x;this.phase='drop';this.fall=0;
 }
 step(dt){
  if(this.phase==='end')return;
  if(this.phase==='crash'){
   this.crash+=dt;
   if(this.crash>1.38){this.phase='end';return 'end'}
   return;
  }
  if(this.slow){this.energy=Math.max(0,this.energy-dt*23);if(!this.energy)this.slow=false}
  const live=dt*(this.slow?.32:1);
  this.clock+=live;
  this.impact=Math.max(0,this.impact-dt);
  this.pan+=(this.top-this.pan)*(1-Math.exp(-dt*8));
  this.lift=Math.max(0,this.lift-dt*3.25);
  if(this.weather){this.weatherTime-=dt;if(this.weatherTime<=0)this.weather=''}
  if(this.phase==='aim'){
   this.age+=dt;
   this.angle+=live*(1.68+Math.min(.77,this.score*.024));
  }else{
   this.fall+=dt/.39;
   if(this.fall>=1){
    this.fall=1;
    const dx=this.release-this.top;
    if(Math.abs(dx)>.625){
     this.phase='crash';this.slow=false;this.weather='';this.direction=Math.sign(dx);return 'crash';
    }
    this.perfect=Math.abs(dx)<.113;
    this.bonus=Math.round(Math.max(0,1-this.age/1.85)*26)+(this.perfect?8:0);
    this.energy=Math.min(100,this.energy+this.bonus);
    this.blocks.push(this.perfect?this.top:this.release);
    this.angle=(this.score%2?1:-1)*(1.15+Math.random()*.45);
    this.age=0;this.lift=1;this.phase='aim';this.impact=.75;
    if(this.score>=this.next){
     this.weather=this.next===8||Math.random()<.5?'wind':'quake';this.weatherTime=4.5;
     this.next=this.score+9+Math.floor(Math.random()*7);
    }
    return 'land';
   }
  }
 }
}
if(typeof module!=='undefined')module.exports=Stack;
