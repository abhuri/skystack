// Verify a completed run by replaying tick-stamped inputs with the same model.
// Client-supplied floor counts never enter the database directly.
export function verify(Stack, run) {
 const {seed, moves, score, theme}=run;
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||
    !Number.isInteger(score)||score<1||!['jp','th','eu','cn','us'].includes(theme)||
    !Array.isArray(moves)||moves.length<=score||moves.length>24000)return 0;
 const state=new Stack(seed);
 for(const input of moves){
  const tick=Math.abs(input)-1;
  if(!Number.isSafeInteger(input)||tick<state.tick||tick>648000)return 0;
  while(state.tick<tick){
   if(state.phase==='end'||state.phase==='crash')return 0;
   state.step();
  }
  if(input<0)state.toggle();
  else if(state.phase==='aim')state.drop();
  else return 0;
 }
 while(state.phase==='drop')state.step();
 return state.phase==='crash'&&state.score===score?state.score:0;
}
export function nameOf(value){
 if(typeof value!=='string')return '';
 const n=value.normalize('NFKC').trim().replace(/ +/g,' ');
 return [...n].length<=16&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]*$/u.test(n)?n:'';
}
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error,status=400)=>json({error},status);
export async function scores(request,db,Stack) {
 const method=request.method;
 if(method==='GET'){
  const {results}=await db.prepare('SELECT nickname AS name, floors AS score, theme FROM scores ORDER BY floors DESC, reached, name_key LIMIT 10').all();
  return json({rows:results});
 }
 if(!['DELETE','POST'].includes(method))return fail('method',405);
 if(!request.headers.get('content-type')?.includes('application/json'))return fail('type',415);
 if(Number(request.headers.get('content-length'))>200000)return fail('size',413);
 const raw=await request.text();
 if(raw.length>200000)return fail('size',413);
 let body;
 try{body=JSON.parse(raw)}catch{return fail('invalid')}
 const name=nameOf(body?.name);
 if(!name||typeof body.owner!=='string'||!/^[a-f0-9]{64}$/.test(body.owner))return fail('invalid');
 const key=name.toLowerCase();
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(body.owner));
 const owner=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
 if(method==='DELETE'){
  const deleted=await db.prepare('DELETE FROM scores WHERE name_key=? AND owner_hash=?').bind(key,owner).run();
  return deleted.meta.changes?json({ok:true}):fail('taken',409);
 }
 const score=verify(Stack,body);
 if(!score)return fail('badRun',422);
 const insert=db.prepare(`INSERT INTO scores (name_key,nickname,owner_hash,floors,theme,reached)
  VALUES (?,?,?,?,?,?) ON CONFLICT(name_key) DO UPDATE SET
  floors=excluded.floors, theme=excluded.theme, reached=excluded.reached,nickname=excluded.nickname
  WHERE scores.owner_hash=excluded.owner_hash AND excluded.floors>scores.floors`)
  .bind(key,name,owner,score,body.theme,Date.now());
 const lookup=db.prepare(`SELECT s.floors AS score,1+(SELECT COUNT(*) FROM scores a
 WHERE a.floors>s.floors OR (a.floors=s.floors AND (a.reached<s.reached OR
 (a.reached=s.reached AND a.name_key<s.name_key)))) AS rank
 FROM scores s WHERE name_key=? AND owner_hash=?`).bind(key,owner);
 const [written,read]=await db.batch([insert,lookup]);
 const result=read.results[0];
 return result?json({...result,updated:!!written.meta.changes}):fail('taken',409);
}
