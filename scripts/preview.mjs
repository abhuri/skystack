import './build.mjs';
import {createServer} from 'node:http';
import {localDB} from './local-db.mjs';
const {default:worker}=await import('../dist/server/index.js');
const DB=localDB('preview.sqlite');
createServer(async(req,res)=>{
 try{
  const chunks=[];for await(const buf of req)chunks.push(buf);
  const request=new Request('http://127.0.0.1'+req.url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined});
  const out=await worker.fetch(request,{DB});
  res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()));
 }catch(err){console.error(err);res.writeHead(500);res.end()}
}).listen(8492,'127.0.0.1',()=>console.log('http://127.0.0.1:8492/'));
