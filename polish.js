/* Activate Together v9: cache-derived, optional polish. No network calls. */
'use strict';
const ATPolish=(()=>{
 const norm=v=>String(v??'').trim().toLowerCase();
 const escText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const label=['Smarty','Micki'], colour=['s','m'], scopes=['smarty','micki'];
 const scopeFor=f=>['both','smarty','micki'].includes(f)?f:'either';
 function milestone(done,total){
   if(!Number.isInteger(done)||!Number.isInteger(total)||total<1||done<0||done>total)return null;
   if(done===total)return {target:100,left:0,complete:true};
   const half=Math.ceil(total/2),target=done<half?50:100;
   return {target,left:target===50?half-done:total-done,complete:false};
 }
 function milestoneMarkup(done,total,i){
   const m=milestone(done,total);if(!m||i<0||i>1)return '';
   if(m.complete)return '<span class="polish-milestone polish-milestone-complete"><span aria-hidden="true">&#10003;</span> 100% complete</span>';
   return '<button type="button" class="polish-milestone" data-polish-milestone="'+scopes[i]+'" aria-label="'+label[i]+': '+m.left+' more co-op '+(m.left===1?'level':'levels')+' to '+m.target+'%. Show lowest unfinished levels."><b>'+m.left+'</b> to '+m.target+'% <span aria-hidden="true">&#8250;</span></button>';
 }
 function taskState(c,s){
   if(s==='smarty'||s==='micki'){
     const i=s==='smarty'?0:1,v=i===0?c.a:c.b;
     return Number.isFinite(v)?v>0?'c':colour[i]:'u';
   }
   return c.st;
 }
 function isGap(c,s){const state=taskState(c,s);return s==='both'?state==='b':['b','s','m'].includes(state);}
 function nextTasks(rows,scope='either'){
   const s=scopeFor(scope);
   return rows.flatMap(r=>r.cells.filter(c=>isGap(c,s)).map(c=>({g:r.g,c}))).sort((a,b)=>a.c.level-b.c.level||(Number(taskState(b.c,s)==='b')-Number(taskState(a.c,s)==='b'))||String(a.g.room?.name??'').localeCompare(String(b.g.room?.name??''))||String(a.g.name??'').localeCompare(String(b.g.name??'')));
 }
 const taskKey=t=>String(t.g.id)+'|'+t.c.level;
 function pickCandidate(tasks,random=Math.random,lastKey=null){
   if(!tasks.length)return null;
   const minimum=Math.min(...tasks.map(t=>t.c.level)),lowest=tasks.filter(t=>t.c.level===minimum);
   const eligible=lowest.length>1?lowest.filter(t=>taskKey(t)!==lastKey):lowest;
   return eligible[Math.floor(Math.max(0,Math.min(.999999999,Number(random())||0))*eligible.length)]||lowest[0];
 }
 // Strictly use documented, explicit room-game-level matches. A match is a guide,
 // not a prediction that a play/win is eligible for, or will earn, the badge.
 function badgeMatches(task,rows,guide,scope='either'){
   const s=scopeFor(scope);
   return rows.flatMap(r=>{
     const g=guide[String(r.id)];if(!g||!String(g.room??'').trim()||!String(g.game??'').trim()||!String(g.level??'').trim())return [];
     if(norm(g.room)!==norm(task.g.room?.name)||norm(g.game)!==norm(task.g.name)||!/^\d+$/.test(String(g.level).trim())||Number(g.level)!==task.c.level)return [];
     const needed=[0,1].filter(i=>(s==='smarty'?i===0:s==='micki'?i===1:true)&&(i===0?r.x:r.y)?.status===false);
     if(!needed.length||(s==='both'&&needed.length!==2))return [];
     return [{r,g,needed}];
   });
 }
 function badgeMarkup(task,s=scope()){
   const matches=badgeMatches(task,badgeRows(),GUIDE,s);if(!matches.length)return '';
   return '<details class="polish-opportunity"><summary><span aria-hidden="true">&#9733;</span> Badge guide <b>'+matches.length+'</b></summary>'+matches.map(({r,g,needed})=>'<div class="polish-guide"><strong>'+escText(r.name)+'</strong><small class="polish-guide-who">'+needed.map(i=>'<span class="'+colour[i]+'-color">'+label[i]+' needs</span>').join(' &middot; ')+'</small>'+(r.desc?'<p>'+escText(r.desc)+'</p>':'')+(g.hint?'<p><b>Hint:</b> '+escText(g.hint)+'</p>':'')+(g.tip?'<p><b>Tip:</b> '+escText(g.tip)+'</p>':'')+'</div>').join('')+'<small>Guide match only; earning requirements still apply.</small></details>';
 }
 function scope(){return scopeFor(filter);}
 let picked=null;
 function pickContext(){return String(venue)+'|'+scope()+'|'+String(range);}
 function livePicks(tasks){
   if(!picked||picked.context!==pickContext()||!tasks.length)return null;
   return tasks.find(t=>taskKey(t)===picked.key&&t.c.level===tasks[0].c.level)||null;
 }
 function pickMarkup(t){
   return t?'<div class="polish-suggestion">'+roomArt(t.g.room.name)+'<div><strong>'+escText(t.g.name)+'</strong><small>'+escText(t.g.room.name)+' &middot; Level '+t.c.level+'</small></div>'+chip(t.c,scope())+'</div>':'';
 }
 function nextActions(tasks){
   const s=scope();
   return '<div class="polish-actions"><select id="polishNextScope" aria-label="Whose gaps to plan">'+[['either','Either player'],['both','Shared'],['smarty','Smarty'],['micki','Micki']].map(([v,n])=>'<option value="'+v+'" '+(v===s?'selected':'')+'>'+n+'</option>').join('')+'</select><button type="button" class="polish-pick" id="polishPick" '+(!tasks.length?'disabled':'')+'>Pick one'+(tasks.length?' <span>Level '+tasks[0].c.level+'</span>':'')+'</button></div><div class="polish-pick-result" id="polishPickResult" aria-live="polite">'+pickMarkup(livePicks(tasks))+'</div>';
 }
 function choose(){
   const tasks=nextTasks(allRows(),scope()),selection=pickCandidate(tasks,Math.random,livePicks(tasks)?picked.key:null);
   if(!selection)return;
   picked={context:pickContext(),key:taskKey(selection)};
   const out=document.getElementById('polishPickResult');if(out)out.innerHTML=pickMarkup(selection);
 }
 function install(){
   document.addEventListener('click',e=>{
     const b=e.target.closest?.('[data-polish-milestone],#polishPick');if(!b)return;
     if(b.id==='polishPick'){choose();return;}
     filter=scopeFor(b.dataset.polishMilestone);range='all';view='next';picked=null;render();
     const h=document.querySelector('#view .section-heading h2')||document.getElementById('polishPick');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'instant'});}
   });
   document.addEventListener('change',e=>{
     if(e.target.id!=='polishNextScope')return;
     filter=scopeFor(e.target.value);picked=null;render();document.getElementById('polishNextScope')?.focus({preventScroll:true});
   });
 }
 // Only normalised booleans and labels exist in a transient in-memory snapshot.
 // Catalogue identity (game IDs/types/names/rooms/levels) must be identical.
 function catalogueItems(data){
   if(!Array.isArray(data)||!data.length)return null;
   const seen=new Set(),items=[];
   for(const g of data){
     if(norm(g?.type)!=='cooperative'||norm(g?.room?.name)==='trivial'||norm(g?.name)==='trivial')continue;
     if(!g?.room?.name||!g?.name||g.id===null||g.id===undefined)return null;
     const levels=[...new Set(String(g.levels??'').split(',').map(x=>Number(x.trim())).filter(x=>Number.isInteger(x)&&x>=1&&x<=100))].sort((a,b)=>a-b);
     if(!levels.length||seen.has(String(g.id)))return null;
     seen.add(String(g.id));
     for(const level of levels)items.push({key:String(g.id)+'|'+String(level-1),room:String(g.room.name),game:String(g.name),level});
   }
   return items.length?items.sort((a,b)=>a.key.localeCompare(b.key)):null;
 }
 function makeSnapshot(id,venueRecord,globalRecord,players,excludedIds=new Set(['19','48'])){
   const items=catalogueItems(venueRecord?.games?.data);if(!items)return null;
   const names=new Map(items.map(x=>[x.key,x]));
   const signature=JSON.stringify(items.map(x=>[x.key,norm(x.room),norm(x.game),x.level]));
   const states=players.map((p,i)=>{
     const profile=venueRecord['p'+i]?.data;
     let cleared=null;
     if(profile&&Array.isArray(profile.scores)&&norm(profile.playerName)===norm(p.handle)&&String(profile.locationId)===String(id)&&profile.scores.every(x=>x?.gameId!==undefined&&x?.gameId!==null&&x.highScore!==null&&x.highScore!==undefined&&x.highScore!==''&&Number.isFinite(Number(x.highScore)))){
       cleared=new Set();
       for(const r of profile.scores){const key=String(r.gameId)+'|'+String(r.levelId);if(names.has(key)&&Number(r.highScore)>0)cleared.add(key);}
     }
     let badges=null,badgeSig=null;
     const raw=globalRecord?.['b'+i]?.data;
     if(Array.isArray(raw)&&raw.length&&raw.every(b=>b&&b.id!==undefined&&b.id!==null&&typeof b.status==='boolean')){
       const active=raw.filter(b=>!excludedIds.has(String(b.id))),all=new Map(active.map(b=>[String(b.id),{earned:b.status,name:String(b.name??'Unknown badge')}]));
       if(all.size===active.length){badges=all;badgeSig=JSON.stringify([...all.keys()].sort());}
     }
     return {cleared,badges,badgeSig};
   });
   return {id:String(id),signature,names,states};
 }
 function delta(before,after,failed=new Set()){
   if(!before||!after||before.id!==after.id||before.signature!==after.signature||failed.has('games'))return null;
   return before.states.map((old,i)=>{
     const fresh=after.states[i],levels=[],badges=[];
     const levelKnown=!failed.has('p'+i)&&old.cleared instanceof Set&&fresh.cleared instanceof Set;
     if(levelKnown)for(const key of fresh.cleared)if(!old.cleared.has(key)&&after.names.has(key))levels.push(after.names.get(key));
     const badgeKnown=!failed.has('b'+i)&&old.badges instanceof Map&&fresh.badges instanceof Map&&old.badgeSig===fresh.badgeSig;
     if(badgeKnown)for(const [key,b] of fresh.badges)if(b.earned&&old.badges.get(key)?.earned===false)badges.push({name:b.name});
     levels.sort((a,b)=>a.level-b.level||a.room.localeCompare(b.room)||a.game.localeCompare(b.game));badges.sort((a,b)=>a.name.localeCompare(b.name));
     return {i,levels,badges,levelKnown,badgeKnown};
   });
 }
 function capture(id){return makeSnapshot(id,cache.venues[String(id)],cache.global,PLAYERS,EXCLUDED_BADGE_IDS);}
 let summaryVenue=null,summaryDelta=null;
 function summaryNode(){
   let el=document.getElementById('polishSyncSummary');if(el)return el;
   el=document.createElement('section');el.className='polish-sync';el.id='polishSyncSummary';el.hidden=true;
   const anchor=document.getElementById('view');if(!anchor?.parentNode)return null;anchor.before(el);return el;
 }
 function plural(n,word){return String(n)+' '+word+(n===1?'':'s');}
 function syncMarkup(rows){
   return '<div class="polish-sync-title"><strong>Since last successful update</strong><button type="button" class="polish-dismiss" aria-label="Dismiss progress summary">&#10005;</button></div><div class="polish-sync-players">'+rows.filter(r=>r.levels.length||r.badges.length).map(r=>'<details class="polish-sync-person '+colour[r.i]+'-color"><summary>'+miniAvatar(colour[r.i])+'<span><b>'+label[r.i]+'</b><small>'+[r.levels.length?plural(r.levels.length,'level')+' cleared':'',r.badges.length?plural(r.badges.length,'badge')+' earned':''].filter(Boolean).join(' &middot; ')+'</small></span></summary>'+(r.levels.length?'<ul>'+r.levels.map(t=>'<li>'+escText(t.room)+' &middot; '+escText(t.game)+' &middot; Level '+t.level+'</li>').join('')+'</ul>':'')+(r.badges.length?'<ul>'+r.badges.map(b=>'<li>Badge: '+escText(b.name)+'</li>').join('')+'</ul>':'')+'</details>').join('')+'</div>';
 }
 function completeSync(id,before,failed){
   const el=summaryNode();if(!el)return;
   const rows=delta(before,capture(id),failed instanceof Set?failed:new Set(failed||[]));
   summaryVenue=String(id);summaryDelta=rows;
   el.classList.remove('polish-sync-new');el.hidden=!rows?.some(r=>r.levels.length||r.badges.length);
   if(el.hidden){el.innerHTML='';return;}
   el.innerHTML=syncMarkup(rows);
   const notice=document.createElement('p');notice.className='polish-sync-caption';
   notice.textContent='Levels: this venue. Badges: all locations. Only verified changes shown.';el.append(notice);
   el.querySelector('.polish-dismiss').addEventListener('click',()=>{el.hidden=true;summaryDelta=null;});
   // One transient announcement and animation at the actual successful update only.
   const announce=document.createElement('span');announce.setAttribute('role','status');announce.className='polish-sr-only';
   announce.textContent=rows.filter(r=>r.levels.length||r.badges.length).map(r=>label[r.i]+': '+plural(r.levels.length,'level')+' cleared, '+plural(r.badges.length,'badge')+' earned').join('. ');el.append(announce);
   requestAnimationFrame(()=>el.classList.add('polish-sync-new'));
 }
 function onVenueChange(id){
   picked=null;const el=document.getElementById('polishSyncSummary');
   if(el&&String(id)!==summaryVenue){el.hidden=true;el.innerHTML='';summaryDelta=null;}
 }
 return {milestone,milestoneMarkup,scopeFor,scope,taskState,isGap,nextTasks,pickCandidate,badgeMatches,badgeMarkup,nextActions,install,catalogueItems,makeSnapshot,delta,capture,completeSync,onVenueChange};
})();
if(typeof module==='object'&&module.exports)module.exports=ATPolish;
