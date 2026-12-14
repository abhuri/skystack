const {test}=require('node:test');
const assert=require('node:assert/strict');
const Stack=require('../dist/mechanics.js');
const advance=(s,n)=>{for(let i=0;i<n;i++)s.step(1/60)};
test('quick placement awards more charge, slowdown drains it and never goes negative',()=>{
 const charge=age=>{const s=new Stack();s.angle=0;s.age=age;s.drop();advance(s,30);return s.energy};
 assert.ok(charge(.3)>charge(2));
 const normal=new Stack(),slow=new Stack();
 slow.toggle();advance(normal,12);advance(slow,12);
 assert.ok(slow.angle<normal.angle);assert.ok(slow.energy<30);
 advance(slow,120);assert.equal(slow.slow,false);assert.equal(slow.energy,0);
});
test('a long run survives both hazards and waiting, then ends only after a bad drop',()=>{
 const s=new Stack();let weather=new Set();
 for(let j=0;j<500;j++){
  if(s.weather)weather.add(s.weather);
  if(j%50===0)advance(s,700);
  let steps=0;
  while(Math.abs(s.x-s.top)>.05&&steps++<200)s.step(1/60);
  s.drop();s.drop();advance(s,28);assert.equal(s.score,j+1);
  assert.ok(s.energy<=100);assert.equal(s.phase,'aim');
 }
 assert.ok(weather.has('wind'));
 for(const w of ['wind','quake']){s.weather=w;s.weatherTime=4.5;advance(s,340);assert.equal(s.weather,'');assert.equal(s.phase,'aim')}
 s.angle=.72;s.angular=0;s.radial=0;s.drop();advance(s,32);assert.equal(s.phase,'crash');advance(s,110);assert.equal(s.phase,'end');assert.equal(s.score,500);
});
test('the release retains lateral speed and lands relative to the moving roof',()=>{
 const s=new Stack();
 s.angle=0;s.angular=.9;s.stretch=0;s.radial=0;s.drop();
 assert.ok(s.carry>0);
 while(s.phase==='drop')s.step();
 assert.equal(s.score,1);
 assert.ok(s.perfect);assert.equal(s.top,0);
 s.angle=.3;s.angular=.35;s.drop();
 const expected=s.release+s.carry;
 while(s.phase==='drop')s.step();
 assert.equal(s.score,2);assert.ok(Math.abs(s.target-expected)<1e-8);
});
test('elastic pendulum rebounds, accelerates near the bottom and rises on the other side',()=>{
 const s=new Stack();
 const start=s.bob;advance(s,12);const peak=s.stretch;
 advance(s,12);assert.ok(peak>.04&&s.stretch<0);
 advance(s,28);assert.ok(s.bob>start+.2);assert.ok(s.angular>.95);
 advance(s,51);assert.ok(s.bob<-.16);assert.ok(Math.abs(s.angular)<.14);
});
test('off-centre loads accumulate lean and sway, accurate drops restore stability',()=>{
 const s=new Stack(),stable=new Stack();
 for(let i=0;i<5;i++){s.settle(.45);stable.settle(0)}
 assert.ok(s.lean>.8&&s.instability>.9);
 assert.ok(s.span>stable.span*4);
 advance(s,100);assert.ok(Math.abs(s.offset(3))<Math.abs(s.offset(0)));
 for(let i=0;i<8;i++)s.settle(.05);
 assert.ok(s.lean<.02&&s.instability<.02);
 assert.equal(s.top,2.25);
});
test('all eight dictionaries cover every control and city',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const data=vm.runInNewContext(fs.readFileSync(__dirname+'/../dist/locales.js','utf8')+';strings');
 assert.equal(Object.keys(data).length,8);
 for(const lang of Object.values(data))assert.ok(Object.values(lang).every(Boolean));
});
