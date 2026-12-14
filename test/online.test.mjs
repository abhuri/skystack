import {test} from 'node:test';
import assert from 'node:assert/strict';
import Stack from '../dist/mechanics.js';
import {localDB} from '../scripts/local-db.mjs';
import {scores,verify} from '../worker/scores.mjs';
const owner='1'.repeat(64),other='b'.repeat(64);
function round(count=4){
 const seed=427,game=new Stack(seed),moves=[];
 for(let i=0;i<count;i++){
  if(i===0){game.toggle();moves.push(-1)}
  let n=0;
  while(Math.abs(game.x-game.target)>.04&&n++<240)game.step();
  moves.push(game.tick+1);game.drop();
  while(game.phase==='drop')game.step();
  assert.equal(game.phase,'aim');
 }
 let n=0;
 while(Math.abs(game.x-game.target)<.72&&n++<240)game.step();
 moves.push(game.tick+1);game.drop();while(game.phase==='drop')game.step();
 assert.equal(game.phase,'crash');
 return {seed,moves,score:count,theme:'th',name:'สายลม',owner};
}
const setup=()=>{
 const db=localDB();
 return async (body,method=body?'POST':'GET')=>{
  const request=new Request('http://localhost/api/scores',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const r=await scores(request,db,Stack);
  return {status:r.status,...await r.json()};
 }
};
test('server checks a replay, including slowdown and weather',()=>{
 const run=round(75);
 assert.equal(verify(Stack,run),75);
 assert.equal(verify(Stack,{...run,score:76}),0);
 assert.equal(verify(Stack,{...run,moves:[1,2,3]}),0);
});
test('personal best, name ownership, rank and removal across two clients',async()=>{
 const send=setup(),run=round();
 assert.equal((await send(run)).rank,1);
 assert.equal((await send({...run,owner:other})).status,409);
 assert.equal((await send({...round(7),owner:other,name:'Sora'})).rank,1);
 const lower=await send(round(2));assert.equal(lower.updated,false);
 assert.equal(lower.score,4);assert.equal(lower.rank,2);
 const board=await send();assert.deepEqual(board.rows.map(x=>x.score),[7,4]);
 assert.deepEqual(Object.keys(board.rows[0]).sort(),['name','score','theme']);
 assert.equal((await send({...run,owner:other},'DELETE')).status,409);
 assert.equal((await send(run,'DELETE')).ok,true);
 assert.equal((await send()).rows.length,1);
});
test('reject invalid names and scores, keep the ten highest',async()=>{
 const send=setup(),run=round();
 for(const name of ['','<img>','a'.repeat(17),'  '])assert.equal((await send({...run,name})).status,400);
 assert.equal((await send({...run,score:88})).status,422);
 for(let i=1;i<=12;i++)assert.equal((await send({...round(i),name:'เพื่อน '+i})).status,200);
 const board=await send();assert.equal(board.rows.length,10);
 assert.equal(board.rows[0].score,12);assert.equal(board.rows.at(-1).score,3);
});
