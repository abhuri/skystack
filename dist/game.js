'use strict';
const $=id=>document.getElementById(id);
const themes=['jp','eu','us','cn','th'];
const paths={
 play:'<path fill="currentColor" stroke-width="3" d="M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z"/>',
 cup:'<g fill="#ffc327" stroke-width="1.9"><path d="M7 6H2Q2 14 9 14M17 6H22Q22 14 15 14"/><path d="M6 3H18Q18 16 12 16T6 3M12 16V20M7 21H17"/><path stroke="#fffaad" d="M9 6V9"/></g>',
 help:'<path stroke-width="3.3" d="M7 8a5 5 0 1 1 8 4q-3 1-3 3M12 20v.2"/>',
 globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12H22"/>',
 music:'<path d="M8 17V6l12-3v11M8 10l12-3" stroke-width="2.6"/><g fill="currentColor"><ellipse cx="5" cy="18" rx="3.2" ry="2.5"/><ellipse cx="17" cy="15" rx="3.2" ry="2.5"/></g>',
 sound:'<path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2Z"/><path d="M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
 mute:'<path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2Z"/><path d="m16 9 6 6m0-6-6 6"/>',
 left:'<path stroke-width="4" d="m15 5-7 7 7 7"/>',right:'<path stroke-width="4" d="m9 5 7 7-7 7"/>',
 close:'<path stroke-width="3.5" d="M5 5l14 14M19 5 5 19"/>',
 pause:'<path stroke-width="5" d="M8 5v14M16 5v14"/>',
 time:'<circle cx="12" cy="13.5" r="8.8" fill="#58e2ff"/><path d="M12 8v6l4 1M10 1.6h4M12 2v2M19 6l1-1"/>',
 charge:'<path fill="#ffbf16" d="M14 1 3 14h7l-1 9 12-14h-8Z"/>',
 wind:'<path d="M2 8h12a3 3 0 1 0-3-3M1 12h18a3 3 0 1 0 0-6M4 16h9a3 3 0 1 1-3 3"/>',
 drop:'<rect x="3" y="16" width="18" height="6" rx="2" fill="#ffb74b"/><path d="M12 2v10m-4-4 4 4 4-4"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2" aria-hidden="true">'+paths[name]+'</svg>';
function flag(k){
 let f={jp:'<circle cx="15" cy="10" r="6" fill="#d71940"/>',eu:'<rect width="30" height="20" fill="#1649aa"/>'+Array.from({length:12},(_,i)=>'<circle cx="15" cy="4" r=".96" fill="#ffe234" transform="rotate('+i*30+' 15 10)"/>').join(''),th:'<path fill="#c52a3c" d="M0 0h30v3H0zM0 17h30v3H0z"/><path fill="#263371" d="M0 6h30v8H0z"/>',cn:'<rect width="30" height="20" fill="#ef3033"/><path fill="#ffdc22" d="m6 2 3 9-8-6h10l-8 6zM13 2h2v2h-2zM16 5h2v2h-2zM16 9h2v2h-2zM13 12h2v2h-2z"/>',us:'<path stroke="#cb3849" stroke-width="1.6" d="M0 1h30M0 4h30M0 7h30M0 10h30M0 13h30M0 16h30M0 19h30"/><rect width="14" height="11" fill="#284481"/><path stroke="white" stroke-dasharray="1 2" d="M2 2h11M2 5h11M2 8h11"/>'};
 return '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="white"/>'+f[k]+'</svg>'
}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('sky2.'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('sky2.'+k,JSON.stringify(v))}catch{}};
let lang=read('lang','th'),theme=read('theme','jp'),records=read('rank',[]);
if(!strings[lang])lang='th';if(!themes.includes(theme))theme='jp';
let t,game=null,panel='',high=false;
const modal=$('modal'),canvas=$('city'),c=canvas.getContext('2d');
const unit=n=>n===1?({en:"Floor",es:"Piso"}[lang]||t.floors):t.floors;
const best=()=>records[0]?.score||0;
// Respect the previous global mute setting on the first visit after upgrading.
const oldSound=read('sound',true);
const mixer=new GameAudio(read('music',oldSound),read('effects',oldSound));
const beep=(...args)=>mixer.beep(...args);
function paintChannels(){
 document.querySelectorAll('[data-channel]').forEach(button=>{
  const key=button.dataset.channel,on=mixer[key];
  const glyph=key==='music'?'music':on?'sound':'mute';
  button.title=button.ariaLabel=t[key];
  button.setAttribute('aria-pressed',String(on));
  button.innerHTML='<i>'+icon(glyph)+'</i>'+(button.dataset.do?'<span>'+t[key]+'</span><span class="switch" aria-hidden="true"></span>':'');
 });
}
function changeChannel(key){
 const value=mixer.switchChannel(key);
 save(key,value);paintChannels();
 if(key==='effects'&&value)beep();
}
for(const el of document.querySelectorAll('#menu [data-channel]')){
 el.onclick=()=>changeChannel(el.dataset.channel);
}
// First intentional interaction unlocks playback on mobile browsers.
$('menu').addEventListener('click',e=>{
 if(!e.target.closest('[data-channel]'))mixer.start();
},true);
function refresh(){
 t=strings[lang];document.documentElement.lang=lang;
 document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
 document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
 document.querySelectorAll('[data-label]').forEach(e=>e.title=e.ariaLabel=t[e.dataset.label]);
 $('locale').textContent=lang.toUpperCase();
 paintChannels();
 $('flag').innerHTML=flag(theme);$('country').textContent=t[theme];
 $('sky').src='assets/'+theme+'.webp';
}
function choose(k){theme=k;save('theme',k);refresh();beep(660)}
function home(){
 closePanel();game=null;Sky.altitude(0,theme);$('hud').hidden=true;$('menu').hidden=false;refresh();
}
function play(){
 mixer.start();closePanel();game=new Stack(crypto.getRandomValues(new Uint32Array(1))[0]);game.moves=[];accumulator=0;$('menu').hidden=true;$('hud').hidden=false;
 $('hint').textContent=t.hint;beep(450);beep(675,.22,'sine',.09);hud();
}
function hud(){

 $('height').textContent=game.score;$('height').nextElementSibling.textContent=unit(game.score);$('best').textContent=Math.max(best(),game.score);
 $('hazard').textContent=t[game.weather]||'';
 $('slow').classList.toggle('on',game.slow);
 $('slow').classList.toggle('empty',!game.energy);
 $('slow').setAttribute('aria-pressed',String(game.slow));
 $('energy').style.width=game.energy+'%';
}
function closePanel(){
 panel='';mixer.pause(false);modal.close();document.activeElement?.blur();
}
function openPanel(which){
 panel=which;mixer.pause(which==='pause');
 let title=t[which],content='',close=true;
 const button=(fn,label,cls='')=>'<button class="'+cls+'" data-do="'+fn+'">'+label+'</button>';
 if(which==='lang'||which==='theme'){
  const isCity=which==='theme';
  content='<div class="choices">'+(isCity?themes:Object.keys(strings)).map(k=>button(k,isCity?t[k]:strings[k].name,(isCity?'cityOption ':'')+(k===(isCity?theme:lang)?'selected':''))).join('')+'</div>';
 }else if(which==='board'){
  content=Ranking.board();
 }else if(which==='guide'){
  content=['drop','charge','focus','danger'].map((k,i)=>'<div class="row"><i>'+icon(['drop','charge','time','wind'][i])+'</i>'+t[k]+'</div>').join('')+button('play',t.play,'gold');
 }else{
  close=false;
  if(which==='over'&&high)title=t.record;
  content='<div class="stat">'+game.score+'</div><div>'+unit(game.score)+' · '+t.best+' '+Math.max(best(),game.score)+'</div>';
  if(which==='over'&&game.score)content+=Ranking.form();
  content+=which==='pause'?button('resume',t.resume,'gold')+'<div class="channels"><button data-channel="music" data-do="channel"></button><button data-channel="effects" data-do="channel"></button></div>':button('play',t.retry,'gold');
  content+=button('home',t.home);
 }
 $('sheet').innerHTML='<h2>'+title+'</h2>'+content+(close?button('close','<i>'+icon('close')+'</i>','close'):'');
 if(which==='pause')paintChannels();
 if(which==='over')Ranking.attachForm();
 if(which==='board')Ranking.show();
 if(close)document.querySelector('.close').ariaLabel=t.close;
 document.querySelectorAll('.cityOption').forEach(el=>el.style.backgroundImage='linear-gradient(#1d235218,#1d235270),url(assets/'+el.dataset.do+'.webp)');
 modal.setAttribute('aria-label',title);
 if(!modal.open){
  if(which==='over')$('sheet').querySelector('[data-do="play"]').autofocus=true;
  modal.showModal();
 }
 modal.scrollTop=0;
}
$('sheet').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 let cmd=b.dataset.do;
 if(!cmd)return;
 if(cmd==='viewRanks'){openPanel('board');return}
 if(cmd==='online'||cmd==='device'){Ranking.show(cmd);return}
 if(cmd==='close'&&game?.phase==='end'){openPanel('over');return}
 if(cmd==='close'||cmd==='resume')closePanel();
 else if(panel==='lang'){lang=cmd;save('lang',lang);refresh();closePanel()}
 else if(panel==='theme'){choose(cmd);closePanel()}
 else if(cmd==='channel')changeChannel(b.dataset.channel);
 else if(cmd==='play')play();else if(cmd==='home')home();
};
modal.oncancel=e=>{e.preventDefault();if(panel==='board'&&game?.phase==='end')openPanel('over');else if(panel!=='over')closePanel()};
modal.onclick=e=>{if(e.target===modal&&panel!=='over'){if(game?.phase==='end')openPanel('over');else closePanel()}};
$('play').onclick=play;
for(let k of ['lang','guide','board','pause','pick'])$(k).onclick=()=>{beep();openPanel(k==='pick'?'theme':k)};
$('prev').onclick=()=>choose(themes[(themes.indexOf(theme)+4)%5]);
$('next').onclick=()=>choose(themes[(themes.indexOf(theme)+1)%5]);
function drop(){if(game?.phase==='aim'&&!panel){$('hint').textContent='';game.moves.push(game.tick+1);game.drop();beep(430,.23,'sine',0,160)}}
function slow(){if(game&&!panel&&['aim','drop'].includes(game.phase)){game.moves.push(-game.tick-1);game.toggle();hud();beep(game.slow?780:260,.35,'sine',0,game.slow?240:630)}}
$('slow').onclick=slow;
$('scene').oncontextmenu=e=>e.preventDefault();
$('scene').onpointerdown=e=>{
 if(!game||panel||e.target.closest('button'))return;
 if(e.button===2)slow();else if(e.button===0)drop();
};
// A mouse selection in the menu should not steal the next Space press.
$('menu').addEventListener('click',e=>{if(e.detail&&e.target.closest('button'))e.target.closest('button').blur()});
window.addEventListener('keydown',e=>{
 if(e.repeat){if(e.code==='Space')e.preventDefault();return}
 if(panel)return;
 if(e.code==='Space'){
  if(!game&&e.target.closest('button'))return;
  e.preventDefault();game?drop():play()
 }else if(e.key==='Shift')slow();
 else if(e.key==='Escape'&&game){e.preventDefault();openPanel('pause')}
});
document.addEventListener('visibilitychange',()=>{mixer.visibility(document.hidden);if(document.hidden&&game&&!panel&&['aim','drop'].includes(game.phase))openPanel('pause')});
function event(type){
 if(type==='land'){
  beep(150,.2,'triangle',0,68);
  if(game.perfect){beep(840,.32);beep(1260,.36,'sine',.085)}
 }else if(type==='crash'){beep(180,1.15,'triangle',0,33);beep(120,.88,'sawtooth',.21,44)}
 else if(type==='end'){
  high=game.score>best();
  if(game.score){records=[...records,{theme,score:game.score}].sort((a,b)=>b.score-a.score).slice(0,10);save('rank',records)}
  openPanel('over');
 }
 hud()
}
let W,H,D,now=0,last=0,accumulator=0;
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;D=Math.min(devicePixelRatio||1,2.5);
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);c.setTransform(D,0,0,D,0,0);
}
function dust(){
 const petal=theme==='jp',night=['cn','us'].includes(theme);
 const speed=game?.weather==='wind'?2.5:1;
 for(let i=0;i<32;i++){
  const phase=i*239.9,sy=(now*(.031+(i%6)*.006)+i*.137)%1;
  const sx=(i*.618+now*.029+Math.sin(phase+now*.6)*.03*speed)%1;
  let r=(.002+(i%6)*.00085)*Math.min(W,H);
  c.save();c.translate(sx*W,sy*H);c.rotate(phase+now*1.7);
  c.globalAlpha=(.62+.25*Math.sin(phase+now))*Math.max(0,1-(game?.score||0)/15);
  c.fillStyle=petal?(i%2?'#ffadd0':'#ffe5ef'):night?'#ffed93':'#fffec8';
  c.beginPath();c.ellipse(0,0,r*1.32,r*(.5+.26*Math.sin(phase+now*3)),0,0,7);c.fill();c.restore()
 }
}
function showcase(){
 const mobile=W/H<=.8;
 const w=mobile?Math.min(.39*W,.235*H):Math.min(.235*W,.345*H);
 const x=W*(mobile?.754:W/H<1.2?.675:.599);
 const h=w*124/266;
 const y=H*(mobile?.673:.585);
 const rock=Math.sin(now*1.7)*w*.035;
 for(let j=6;j>=0;j--)if(y+j*h<H+h)Art.floor(c,theme,[2,1,3,4,0,5,1][j],x+[0,5,-2,4,6,3,2][j]*w/265+rock*Math.exp(-j*.4),y+j*h,w);
 const angle=(mobile?.062:.132)*Math.sin(now*1.33);
 const ax=x+w*1.38*Math.sin(angle),ay=H*(mobile?.429:.244)+w*(1.38*(Math.cos(angle)-1)+.026*Math.sin(now*3.7));
 Art.sling(c,ax,ay,w,angle,angle*.22);Art.floor(c,theme,0,ax,ay,w,angle*.22);
}
function drawGame(){
 const g=game;
 const w=Math.min(W*.302,H*.268),h=w*124/266;
 const y=H*.678+Math.max(0,1-g.score)*h+(-g.lift*g.lift*h)*(g.score>1?1:0);
 const top=y+(g.weather==='quake'?Math.sin(now*31)*w*.016:0);
 const cx=W/2+(g.weather==='quake'?Math.sin(now*21)*w*.035:0);
 const count=Math.ceil((H-top)/h)+2;
 // Continue the foundation below the first playable floor.
 for(let i=g.score-count;i<=g.score;i++){
  let offset=g.score-i,xx=cx+((g.blocks[i]??0)+g.offset(offset)-g.pan)*w,yy=top+offset*h;
  const a=Math.max(0,g.crash-offset*.046),dir=g.direction||0;
  const squeeze=g.impact>.58?(g.impact-.58)*Math.sin((g.impact-.58)*18)*h*.3:0;
  Art.floor(c,theme,i<0?(-i%5)+1:i,xx+dir*a*a*w*(1-offset*.33),yy+squeeze+H*a*a*.96,w,dir*a*(.45-offset*.36)-g.offset(offset)*.052);
 }
 const bx=cx+(g.x-g.pan)*w;
 const sy=Math.min(H*.305,1.92*w)+g.bob*w;
 if(g.phase==='aim'){
  Art.sling(c,bx,sy,w,g.angle,g.tilt);Art.floor(c,theme,g.score+1,bx,sy,w,g.tilt);
 }else if(g.phase==='drop'){
  const v=g.radial*Math.cos(g.angle)-g.radius*g.angular*Math.sin(g.angle);
  const f=g.fall;
  Art.sling(c,bx,sy-H*f*.65,w,g.angle,g.tilt);
  Art.floor(c,theme,g.score+1,bx,sy+(top-h-sy)*f*f+v*w*g.dropTime*f*(1-f),w,g.tilt*(1-f));
 }else{
  Art.floor(c,theme,g.score+1,bx+g.direction*w*g.crash,top-h+H*g.crash**2,w,g.direction*g.crash*2);
 }
 if(g.impact>0&&g.phase!=='crash'){
  const p=(.75-g.impact)/.75,head=cx+(g.target-g.pan)*w;
  c.save();c.globalAlpha=Math.min(1,(1-p)*2);
  for(let i=0;i<18;i++){
   const dx=(i%2?1:-1)*(.32+p*(i%5+3)*.067)*w;
   c.fillStyle=i%2?'#fffbd5':'#ffd83e';
   c.beginPath();c.arc(head+dx,top+h*(.85-p*(i%6+1)*.32+p*p*1.05),w*(1-p)*.026,0,7);c.fill()
  }
  let msg=(g.perfect?t.perfect+' ':'')+(g.bonus?'+'+g.bonus+'%':'');
  c.font=Math.max(19,w*.129)+'px Mitr, sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=6;
  c.strokeStyle='#202e5a';c.fillStyle=g.perfect?'#ffdf37':'#fff';c.strokeText(msg,W/2,H*(.56-p*.06));c.fillText(msg,W/2,H*(.56-p*.06));c.restore()
 }
 if(g.slow){let v=c.createRadialGradient(W/2,H/2,H*.17,W/2,H/2,Math.hypot(W,H)*.5);v.addColorStop(0,'#36eeff00');v.addColorStop(1,'#36eeff80');c.fillStyle=v;c.fillRect(0,0,W,H)}
}
function frame(ms){
 let dt=Math.min(.05,(ms-last)/1e3);last=ms;
 if(!panel){
  now+=dt;
  if(game){
   const old=game.weather,slowing=game.slow;
   accumulator+=dt;
   while(accumulator>=1/60&&!panel){
    accumulator-=1/60;
    const signal=game.step();if(signal)event(signal);
   }
   if(slowing||old!==game.weather)hud()
  }
  c.clearRect(0,0,W,H);
  const level=game?Math.max(0,game.score-game.lift*game.lift):0;
  Sky.altitude(level,theme);Sky.draw(c,W,H,level,now);
  if(level<15)dust();
  game?drawGame():showcase();
 }
 requestAnimationFrame(frame);
}
window.addEventListener('resize',resize);resize();refresh();requestAnimationFrame(frame);
