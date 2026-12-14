// Only the nickname and best verified run are public. Browser-local scores
// remain on the device until the player deliberately submits a new result.
const Ranking=(()=>{
 const ownerKey='rankingOwner';
 const api='/api/scores';
 let owner,activeTab='online';
 function token(){
  owner??=read(ownerKey,null);
  if(!owner){
   owner=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
   save(ownerKey,owner);
  }
  return owner;
 }
 async function request(method='GET',body){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),12000);
  try{
   const response=await fetch(api,{method,cache:'no-store',signal:controller.signal,
    ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error);
   return result;
  }finally{clearTimeout(timeout)}
 }
 function message(err){
  return ['taken','badRun','invalid'].includes(err.message)?t[err.message]:t.offline;
 }
 function form(){
  if(location.protocol==='file:')return '';
  return '<form id="submitRun"><p class="note">'+t.publicNote+'</p>'+
    '<input id="nickname" aria-label="'+t.nickname+'" placeholder="'+t.nickname+'" autocomplete="off" maxlength="32" required>'+
    '<button type="submit"><i>'+icon('cup')+'</i>'+t.submit+'</button>'+
    '<p class="note" role="status"></p></form>';
 }
 function attachForm(){
  const el=$('submitRun');if(!el)return;
  const field=$('nickname'),info=el.querySelector('[role=status]'),send=el.querySelector('button');
  field.value=read('nickname','');
  const run=game;
  function showResult(){
   el.innerHTML='<div class="resultLine"></div><button type="button" data-do="viewRanks"><i>'+icon('cup')+'</i>'+t.board+'</button>';
   el.firstChild.textContent=run.receipt;
  }
  if(run.receipt){showResult();return}
  el.onsubmit=async e=>{
   e.preventDefault();
   if(send.disabled||run!==game)return;
   const name=field.value.normalize('NFKC').trim().replace(/ +/g,' ');
   if([...name].length>16||!/^\p{L}[\p{L}\p{M}\p{N} ._-]*$|^\p{N}[\p{L}\p{M}\p{N} ._-]*$/u.test(name)){
    info.textContent=t.invalid;field.focus();return;
   }
   field.disabled=send.disabled=true;info.textContent='…';
   try{
    const res=await request('POST',{name,owner:token(),score:run.score,theme,seed:run.seed,moves:run.moves});
    save('nickname',name);
    const mine=read('myNames',[]).filter(n=>n.toLowerCase()!==name.toLowerCase());
    save('myNames',[name,...mine]);
    run.receipt=(res.updated?t.saved:t.retained)+' · #'+res.rank+' · '+name+' · '+res.score+' '+unit(res.score);
    if(el.isConnected)showResult();
   }catch(err){info.textContent=message(err);field.disabled=send.disabled=false}
  };
 }
 function board(){
  return '<div id="rankTabs"><button data-do="online">'+t.online+'</button><button data-do="device">'+t.device+'</button></div><div id="ranking" aria-live="polite"></div><div id="rankActions"></div>';
 }
 function paint(list,rows,online){
  list.replaceChildren();
  if(!rows.length){list.textContent=online?t.none:t.empty;return}
  for(const [i,row] of rows.entries()){
   const div=document.createElement('div');
   div.className='record';
   if(online&&row.name===read('nickname',''))div.classList.add('mine');
   div.innerHTML='<span>#'+(i+1)+'</span><i class="flag">'+flag(row.theme)+'</i><span class="player"></span><b></b>';
   div.querySelector('.player').textContent=online?row.name:t[row.theme];
   div.querySelector('b').textContent=row.score+' '+unit(row.score);
   list.append(div);
  }
 }
 function removal(container){
  const names=read('myNames',[]);
  if(!names.length)return;
  const zone=document.createElement('div');
  zone.className='removeZone';
  const edit=document.createElement('button');edit.textContent=t.remove;zone.append(edit);
  edit.onclick=()=>{
   const select=document.createElement('select');select.ariaLabel=t.nickname;
   for(const name of names)select.add(new Option(name,name));
   const confirm=document.createElement('button');confirm.textContent=t.confirm;
   const cancel=document.createElement('button');cancel.textContent=t.close;
   zone.replaceChildren(select,confirm,cancel);
   cancel.onclick=()=>show('online');
   confirm.onclick=async()=>{
    confirm.disabled=true;select.disabled=true;
    const name=select.value;
    try{
     await request('DELETE',{owner:token(),name});
     save('myNames',read('myNames',[]).filter(s=>s!==name));
     if(game)game.receipt=null;
     if(zone.isConnected)show('online');
    }catch{confirm.disabled=false;select.disabled=false;confirm.textContent=t.offline}
   };
  };
  container.append(zone);
 }
 async function show(tab=location.protocol==='file:'?'device':'online'){
  activeTab=tab;
  const list=document.createElement('div'),actions=$('rankActions');
  $('ranking').replaceChildren(list);actions.replaceChildren();
  for(const el of document.querySelectorAll('#rankTabs button'))el.setAttribute('aria-pressed',String(el.dataset.do===activeTab));
  if(tab==='device'){paint(list,records,false);actions.textContent=t.local;return}
  list.textContent='…';
  const refresh=document.createElement('button');refresh.textContent=t.reload;refresh.dataset.do='online';
  try{
   const {rows}=await request();if(!list.isConnected)return;
   paint(list,rows,true);
   removal(actions);
  }catch{list.textContent=t.offline}
  if(list.isConnected)actions.prepend(refresh);
 }
 return {form,attachForm,board,show};
})();
