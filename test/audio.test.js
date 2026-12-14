const {test}=require('node:test');
const assert=require('node:assert/strict');
const CloudHop=require('../dist/chiptune.js');
const GameAudio=require('../dist/audio.js');
test('32-bar chip score loops for 64 seconds with no dead bars or clipping',()=>{
 const pcm=new Float32Array(CloudHop.frames);
 assert.equal([...CloudHop.render(pcm)].length,32);
 assert.equal(pcm.length/CloudHop.rate,64);
 for(let i=0;i<pcm.length;i+=CloudHop.rate){
  const sec=pcm.subarray(i,i+CloudHop.rate);
  const power=sec.reduce((sum,x)=>sum+x*x,0)/sec.length;
  assert.ok(power>.0004&&power<.04);
  assert.ok(sec.every(x=>Math.abs(x)<.95));
 }
 assert.ok(Math.abs(pcm[0]-pcm.at(-1))<.01);
});
test('independent gains, one music loop across retries, hidden tab suspend and resume',async t=>{
 let sources=0,effects=0;
 const param=()=>({setTargetAtTime(x){this.value=x},setValueAtTime(){},exponentialRampToValueAtTime(){}});
 class AudioContext {
  state='running';currentTime=0;
  createGain(){return {gain:param(),connect(n){return n}}}
  createBuffer(){return {getChannelData:()=>new Float32Array(CloudHop.frames)}}
  createBufferSource(){return {connect(){},start(){sources++}}}
  createOscillator(){return {frequency:param(),connect(n){return n},start(){effects++},stop(){}}}
  async suspend(){this.state='suspended'}
  async resume(){this.state='running'}
 }
 global.window={AudioContext};global.CloudHop=CloudHop;
 t.after(()=>{delete global.window;delete global.CloudHop});
 const m=new GameAudio(false,true);
 m.beep();assert.equal(effects,1);assert.equal(sources,0);
 m.switchChannel('effects');m.beep();assert.equal(effects,1);
 m.switchChannel('music');m.start();
 for(let i=0;i<100&&!sources;i++)await new Promise(done=>setTimeout(done,8));
 assert.equal(sources,1);assert.ok(m.source.loop);assert.ok(m.song.gain.value>0);assert.equal(m.fx.gain.value,0);
 const level=m.song.gain.value;
 m.pause(true);assert.ok(m.song.gain.value<level);m.pause(false);
 m.switchChannel('effects');m.switchChannel('music');m.beep();
 assert.equal(m.song.gain.value,0);assert.equal(m.fx.gain.value,1);assert.equal(effects,2);
 m.switchChannel('music');assert.equal(sources,1);
 m.visibility(true);assert.equal(m.ctx.state,'suspended');
 m.visibility(false);assert.equal(m.ctx.state,'running');
});
