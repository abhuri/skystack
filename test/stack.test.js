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
 s.angle=Math.PI/2;s.drop();advance(s,26);assert.equal(s.phase,'crash');advance(s,110);assert.equal(s.phase,'end');assert.equal(s.score,500);
});
test('overhangs, perfect snap and a locked release point',()=>{
 const s=new Stack();
 s.angle=.07;s.drop();advance(s,30);assert.equal(s.top,0);
 s.angle=.72;s.drop();let x=s.x;advance(s,30);
 assert.equal(s.top,x);assert.equal(s.score,2);
});
test('all eight dictionaries cover every control and city',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const data=vm.runInNewContext(fs.readFileSync(__dirname+'/../dist/locales.js','utf8')+';strings');
 assert.equal(Object.keys(data).length,8);
 for(const lang of Object.values(data))assert.ok(Object.values(lang).every(Boolean));
});
