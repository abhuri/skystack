// One graph per page. Independent gains silence even sounds scheduled ahead.
class GameAudio {
 constructor(music,effects){
  this.music=music;this.effects=effects;this.hidden=false;this.paused=false;
 }
 start(){
  if(this.hidden||(!this.music&&!this.effects))return;
  try{
   if(!this.ctx){
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.ctx=ctx;
    this.song=ctx.createGain();this.fx=ctx.createGain();
    this.song.gain.value=0;this.fx.gain.value=this.effects?1:0;
    this.song.connect(ctx.destination);this.fx.connect(ctx.destination);
   }
   if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')this.ctx.resume().catch(()=>{});
   if(this.music&&!this.source)this.prepare();
  }catch{/* Gameplay is available even if the device has no audio output. */}
 }
 prepare(){
  const ctx=this.ctx;
  const track=ctx.createBuffer(1,CloudHop.frames,CloudHop.rate);
  const mix=CloudHop.render(track.getChannelData(0));
  const source=this.source=ctx.createBufferSource();
  source.loop=true;source.connect(this.song);
  // Mix a bar at a time to keep aim and touch input responsive on slower phones.
  const chunk=()=>{
   if(!mix.next().done){setTimeout(chunk,0);return}
   source.buffer=track;source.start();this.levels();
  };
  setTimeout(chunk,0);
 }
 levels(){
  if(!this.ctx)return;
  const now=this.ctx.currentTime;
  this.song.gain.setTargetAtTime(this.music?(this.paused?.16:.39):0,now,.022);
  this.fx.gain.setTargetAtTime(this.effects?1:0,now,.005);
 }
 switchChannel(key){
  this[key]=!this[key];this.start();this.levels();return this[key];
 }
 pause(value){this.paused=value;this.levels()}
 visibility(hidden){
  this.hidden=hidden;
  if(!this.ctx)return;
  if(hidden)this.ctx.suspend().catch(()=>{});
  else this.start();
 }
 beep(freq=590,len=.12,type='sine',delay=0,end=freq){
  if(!this.effects||this.hidden)return;
  this.start();
  if(!this.ctx)return;
  const ctx=this.ctx,o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay;
  o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,at+len);
  g.gain.setValueAtTime(.12,at);g.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(g).connect(this.fx);o.start(at);o.stop(at+len);
 }
}
if(typeof module!=='undefined')module.exports=GameAudio;
