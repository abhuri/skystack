import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync,copyFileSync} from 'node:fs';
import {extname} from 'node:path';
const mime={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'};
const files={};
for(const folder of ['','assets/']){
 for(const name of readdirSync('dist/'+folder)){
  const type=mime[extname(name)];
  if(type)files['/'+folder+name]=[type,readFileSync('dist/'+folder+name,'base64')];
 }
}
const src=p=>readFileSync(p,'utf8');
const model=src('dist/mechanics.js').split('if(typeof module')[0];
const code=[model,src('worker/scores.mjs').replace(/^export /gm,''),'const files='+JSON.stringify(files)+';',src('worker/router.mjs')].join('\n');
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js',code);
if(existsSync('.openai/hosting.json')){
 mkdirSync('dist/.openai/drizzle',{recursive:true});
 copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
 for(const file of readdirSync('drizzle'))copyFileSync('drizzle/'+file,'dist/.openai/drizzle/'+file);
}
