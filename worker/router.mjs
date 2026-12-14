// build.mjs supplies the asset table, Stack and scores for a single-module Worker.
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path==='/api/scores')return scores(request,env.DB,Stack);
  const file=files[path==='/'?'/index.html':path];
  if(!file)return new Response('Not found',{status:404});
  const [mime,body]=file;
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(body),c=>c.charCodeAt(0)),
   {headers:{'Content-Type':mime,'Cache-Control':path.startsWith('/assets/')?'public, max-age=86400':'no-cache'}});
 }
};
