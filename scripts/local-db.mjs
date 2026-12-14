import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function localDB(path=':memory:'){
 const db=new DatabaseSync(path);
 if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='scores'").get()){
  db.exec(readFileSync(new URL('../drizzle/0000_scores.sql',import.meta.url),'utf8'));
 }
 return {
  prepare(sql){
   const st=db.prepare(sql);
   let args=[];
   return {
    bind(...values){args=values;return this},
    all(){return {results:st.all(...args)}},
    run(){return {meta:st.run(...args)}},
    query(){return sql.trim().startsWith('SELECT')?this.all():this.run()}
   }
  },
  batch(list){
   db.exec('BEGIN');
   try{const out=list.map(s=>s.query());db.exec('COMMIT');return out}
   catch(err){db.exec('ROLLBACK');throw err}
  }
 }
}
