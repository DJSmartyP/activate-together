'use strict';
const API='https://activate-tracker-api.djsmartyp-activate.workers.dev/api/public/activate';
const PLAYERS=[{handle:'Dj Smarty',label:'Smarty',code:'S',colour:'s'},{handle:'mickilouise',label:'Micki',code:'M',colour:'m'}];
const $=id=>document.getElementById(id), enc=encodeURIComponent;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=s=>String(s??'').toLowerCase().trim();
const fmt=n=>n===null||n===undefined||!Number.isFinite(Number(n))?'—':Number(n).toLocaleString('en-GB');
const num=n=>n===null||n===undefined||n===''||!Number.isFinite(Number(n))?null:Number(n);
const CKEY='activate-together-cache-v1';
let cache={venues:{},global:{},selected:'92'}, busy=false, serial=0, view='levels', filter='either', badgeFilter='either', range='all', roomFilter='all', badgeQuery='', compareGame='', compareMode='cooperative';
try{const saved=JSON.parse(localStorage.getItem(CKEY)||'null');if(saved?.venues&&saved?.global) cache=saved;}catch{}
let venue=String(cache.selected||'92'), stale=new Set(), lastAttempt=0;
function save(){try{const keys=Object.keys(cache.venues).sort((a,b)=>(cache.venues[b].touched||0)-(cache.venues[a].touched||0));for(const k of keys.slice(8))delete cache.venues[k];localStorage.setItem(CKEY,JSON.stringify(cache));}catch{}}
function entry(id=venue){return cache.venues[id]||(cache.venues[id]={});}
const record=(v)=>({data:v,at:Date.now()});
function has(rec){return !!rec&&Array.isArray(rec.data);}
async function get(path){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
 try{
  const resp=await fetch(API+path,{headers:{Accept:'application/json'},cache:'no-store',signal:controller.signal});
  if(!resp.ok)throw new Error('HTTP '+resp.status);
  if(!(resp.headers.get('content-type')||'').includes('json'))throw new Error('Unexpected response');
  return await resp.json();
 }finally{clearTimeout(timer);}
}
function validateArray(data,field){if(!Array.isArray(data)||!data.length||data.some(x=>!x||x[field]===undefined))throw Error('Invalid catalogue');return data;}
function validProfile(data,player,id){
 if(!data||!Array.isArray(data.scores)||normal(data.playerName)!==normal(player.handle)||String(data.locationId)!==String(id))throw Error('Invalid player response');
 if(data.scores.some(r=>r.gameId===undefined||num(r.highScore)===null))throw Error('Invalid score response');
 return data;
}
function validBadges(data){return validateArray(data,'id').map(x=>{if(typeof x.status!=='boolean')throw Error('Invalid badge status');return x;});}
function setStatus(){
 const el=$('syncStatus'), current=entry();
 const recs=[current.games,current.p0,current.p1,cache.global.b0,cache.global.b1];
 const good=recs.filter(Boolean), oldest=good.length?Math.min(...good.map(x=>x.at)):null;
 const at=oldest?new Date(oldest).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):'';
 el.textContent=busy?'Syncing…':stale.size?'Sync incomplete':good.length===5?'Synced '+at:good.length?'Partial '+at:'Not synced';
 el.classList.toggle('warn',!!stale.size||!good.length);
 $('refresh').disabled=busy;
 $('statusFooter').textContent=oldest?'Oldest update: '+new Date(oldest).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Read-only';
 const n=$('dataNotice');
 if(stale.size){n.hidden=false;n.textContent='Some data could not refresh. Last saved results shown where available.';}
 else if(!busy&&good.length<5){n.hidden=false;n.textContent='Some data is unavailable. Unknown values are not counted as gaps.';}
 else n.hidden=true;
}
function fillVenues(){
 const dir=cache.global.directory?.data;
 if(!Array.isArray(dir))return;
 const list=dir.slice().filter(x=>x.id!==undefined&&x.name).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
 if(!list.some(x=>String(x.id)===venue))venue='92';
 $('venue').innerHTML=list.map(x=>'<option value="'+esc(String(x.id))+'">'+esc(x.name)+'</option>').join('');
 $('venue').value=venue;
}
async function refresh(){
 if(busy)return;busy=true;lastAttempt=Date.now();stale=new Set();const token=++serial,id=venue,v=entry(id);v.touched=Date.now();setStatus();
 const tasks=[
  ['games',()=>get('/location/'+enc(id)+'/games').then(a=>validateArray(a,'id')),x=>v.games=record(x)],
  ...PLAYERS.map((p,i)=>['p'+i,()=>get('/player/'+enc(p.handle)+'/location/'+enc(id)).then(x=>validProfile(x,p,id)),x=>v['p'+i]=record(x)]),
  ...PLAYERS.map((p,i)=>['b'+i,()=>get('/badges/'+enc(p.handle)).then(validBadges),x=>cache.global['b'+i]=record(x)])
 ];
 if(!has(cache.global.directory)||Date.now()-cache.global.directory.at>86400000)tasks.push(['directory',()=>get('/locations').then(x=>validateArray(x,'id')),x=>cache.global.directory=record(x)]);
 // Keep concurrency modest to respect the existing proxy's shared rate limiter.
 for(let n=0;n<tasks.length;n+=3){
   await Promise.all(tasks.slice(n,n+3).map(async ([name,run,commit])=>{try{const result=await run();if(token===serial)commit(result);}catch(err){if(token===serial)stale.add(name);}}));
   if(token!==serial)return;
 }
 if(token!==serial)return;busy=false;cache.selected=id;save();fillVenues();render();
}
function profile(i){return entry()['p'+i]?.data||null;}
function catalogue(){return entry().games?.data||null;}
function scoreMap(p){
 const m=new Map();if(!p)return null;
 for(const x of p.scores){const key=String(x.gameId)+'|'+String(x.levelId);const value=num(x.highScore);if(value!==null)m.set(key,Math.max(m.get(key)||0,value));}
 return m;
}
function levels(g){return [...new Set(String(g.levels??'').split(',').map(x=>Number(x.trim())).filter(x=>Number.isInteger(x)&&x>=1&&x<=100))].sort((a,b)=>a-b);}
function isCoop(g){return normal(g.type)==='cooperative';}
function isCompetitive(g){return normal(g.type)==='competitive';}
function isTrivial(g){return normal(g.room?.name)==='trivial'||normal(g.name)==='trivial';}
function coops(){return (catalogue()||[]).filter(g=>isCoop(g)&&!isTrivial(g)&&levels(g).length&&g.room?.name);}
function scoreAt(map,g,level){if(!map)return null;return map.get(String(g.id)+'|'+String(level-1))??0;}
function status(a,b){if(a===null||b===null)return 'u';if(a>0&&b>0)return 'c';if(a<=0&&b<=0)return 'b';return a<=0?'s':'m';}
function scopedLevels(g){return levels(g).filter(l=>range==='all'||(range==='early'?l<=5:l>=6));}
function allRows(useRange=true){
 const s=scoreMap(profile(0)),m=scoreMap(profile(1));
 return coops().map(g=>({g,cells:(useRange?scopedLevels(g):levels(g)).map(l=>{const a=scoreAt(s,g,l),b=scoreAt(m,g,l);return {level:l,a,b,st:status(a,b)};})}));
}
function counts(rows){const c={b:0,s:0,m:0,c:0,u:0};for(const r of rows)for(const x of r.cells)c[x.st]++;return c;}
function allowed(st,f=filter){if(f==='all')return true;if(st==='u')return true;if(f==='both')return st==='b';if(f==='smarty')return st==='s'||st==='b';if(f==='micki')return st==='m'||st==='b';return st!=='c';}
function chip(c){const title=c.st==='b'?'Both need this level':c.st==='s'?'Smarty needs this level':c.st==='m'?'Micki needs this level':c.st==='c'?'Both completed':'Score unavailable';return '<span class="chip '+c.st+'" role="img" aria-label="Level '+c.level+': '+title+'" title="'+title+'">'+c.level+'<i>'+({b:'S+M',s:'S',m:'M',c:'✓',u:'?'})[c.st]+'</i></span>';}
function legend(){return '<div class="legend"><span><i class="l-b">2</i>Both need</span><span><i class="l-s">S</i>Smarty</span><span><i class="l-m">M</i>Micki</span><span><i class="l-c">✓</i>Both cleared</span></div>';}
function segments(items,val,attr){return '<div class="segments">'+items.map(([key,label])=>'<button type="button" data-'+attr+'="'+key+'" class="'+(val===key?'active':'')+'" aria-pressed="'+(val===key)+'">'+label+'</button>').join('')+'</div>';}
function rangeSelect(){return '<select id="range" aria-label="Level range"><option value="all" '+(range==='all'?'selected':'')+'>All levels</option><option value="early" '+(range==='early'?'selected':'')+'>Levels 1–5</option><option value="late" '+(range==='late'?'selected':'')+'>Levels 6+</option></select>';}
function metric(label,n,c){return '<div class="metric '+c+'"><b>'+fmt(n)+'</b><small>'+label+'</small></div>';}
function boardMetrics(){
 if(view==='badges'){const bs=badgeRows(),known=!!cache.global.b0&&!!cache.global.b1;return metric('Both left',known?bs.filter(x=>x.st==='b').length:null,'b')+metric('Smarty left',cache.global.b0?cache.global.b0.data.filter(x=>!x.status).length:null,'s')+metric('Micki left',cache.global.b1?cache.global.b1.data.filter(x=>!x.status).length:null,'m');}
 const c=counts(allRows(view!=='compare')), known=catalogue()&&profile(0)&&profile(1);
 if(view==='compare')return metric('Both cleared',known?c.c:null,'b')+metric('Smarty cleared',known?c.c+c.m:null,'s')+metric('Micki cleared',known?c.c+c.s:null,'m');
 return metric('Shared gaps',known?c.b:null,'b')+metric('Smarty left',known?c.b+c.s:null,'s')+metric('Micki left',known?c.b+c.m:null,'m');
}
function levelsPage(){
 const rows=allRows(),rooms=[...new Set(rows.map(x=>x.g.room.name))].sort((a,b)=>a.localeCompare(b));
 const controls='<div class="controls">'+segments([['either','Either'],['both','Both'],['smarty','Smarty'],['micki','Micki'],['all','All']],filter,'filter')+rangeSelect()+'<select id="roomFilter" aria-label="Room"><option value="all">All rooms</option>'+rooms.map(r=>'<option value="'+esc(r)+'" '+(r===roomFilter?'selected':'')+'>'+esc(r)+'</option>').join('')+'</select></div>';
 let shown=rows.filter(r=>(roomFilter==='all'||r.g.room.name===roomFilter)&&r.cells.some(c=>allowed(c.st)));
 const body=rooms.map(name=>{
 const rs=shown.filter(r=>r.g.room.name===name);if(!rs.length)return '';
 const cs=rs.flatMap(r=>r.cells).filter(c=>allowed(c.st)),known=cs.filter(c=>c.st!=='c'&&c.st!=='u').length;
 return '<details class="room" open><summary><span class="room-name">'+esc(name)+'</span><span class="room-count">'+known+' gaps</span></summary>'+rs.map(r=>{
 const cs=r.cells.filter(c=>allowed(c.st));return '<div class="game"><div><strong>'+esc(r.g.name)+'</strong><small>'+cs.filter(c=>c.st!=='c'&&c.st!=='u').length+' left</small></div><div class="chips">'+cs.map(chip).join('')+'</div></div>';
 }).join('')+'</details>';
 }).join('');
 return controls+legend()+'<div class="section-heading"><h2>Levels left</h2><div class="details-actions"><button class="small-btn" id="expand">Expand</button><button class="small-btn" id="collapse">Collapse</button></div></div><div class="rooms">'+(body||'<p class="empty">'+(catalogue()?(profile(0)&&profile(1)?'No matching levels.':'Player scores unavailable.'):'Loading game catalogue…')+'</p>')+'</div>';
}
function badgeRows(){
 const a=cache.global.b0?.data,b=cache.global.b1?.data;
 const mapA=new Map((a||[]).map(x=>[String(x.id),x])),mapB=new Map((b||[]).map(x=>[String(x.id),x]));
 const ids=[...new Set([...mapA.keys(),...mapB.keys()])];
 return ids.map(id=>{const x=mapA.get(id),y=mapB.get(id),src=x||y;return {id,x,y,name:src.name||'Unknown badge',desc:src.description||'',st:!x||!y?'u':x.status&&y.status?'c':!x.status&&!y.status?'b':!x.status?'s':'m'};});
}
function ratio(x){if(!x)return -1;if(x.status)return 1;const total=num(x.totalProgress),p=num(x.progress);return total>0&&p!==null?Math.max(0,Math.min(1,p/total)):-1;}
function progress(person,x,c){const p=ratio(x),complete=x?.status===true;let label=!x?'—':complete?'✓ Earned':p>=0?fmt(x.progress)+' / '+fmt(x.totalProgress):'Not earned';
 return '<div class="progressrow '+c+'-color"><b>'+person+'</b><div class="track" aria-hidden="true"><span style="width:'+Math.max(0,p*100)+'%"></span></div><span class="'+(complete?'earned':'')+'">'+label+'</span></div>';
}
function badgeCard(r){return '<article class="badge-card"><h3>'+esc(r.name)+'</h3><p>'+esc(r.desc||'Requirement unavailable')+'</p>'+progress('S',r.x,'s')+progress('M',r.y,'m')+'</article>';}
function badgesPage(){
 const rows=badgeRows().filter(r=>allowed(r.st,badgeFilter)&&(!badgeQuery||normal(r.name+' '+r.desc).includes(normal(badgeQuery))));
 rows.sort((a,b)=>(b.st==='b')-(a.st==='b')||Math.max(ratio(b.x),ratio(b.y))-Math.max(ratio(a.x),ratio(a.y))||a.name.localeCompare(b.name));
 return '<div class="controls">'+segments([['either','Either'],['both','Both'],['smarty','Smarty'],['micki','Micki'],['all','All']],badgeFilter,'badgefilter')+'<input id="badgeSearch" type="search" placeholder="Find badge" value="'+esc(badgeQuery)+'" aria-label="Search badges"></div><div class="section-heading"><h2>Badges left</h2><small>'+rows.length+' shown</small></div><div class="badgegrid">'+(rows.length?rows.map(badgeCard).join(''):'<p class="empty">No matching badges.</p>')+'</div>';
}
function nextPage(){
 const rows=allRows(),ranked=rows.map(r=>({...r,gaps:r.cells.filter(c=>c.st==='b'||c.st==='s'||c.st==='m'),shared:r.cells.filter(c=>c.st==='b').length,individual:r.cells.filter(c=>c.st==='s'||c.st==='m').length})).filter(r=>r.gaps.length).sort((a,b)=>b.shared-a.shared||b.individual-a.individual||a.g.name.localeCompare(b.g.name));
 const nearest=badgeRows().filter(r=>r.st==='b'&&ratio(r.x)>=0&&ratio(r.y)>=0&&ratio(r.x)<1&&ratio(r.y)<1).sort((a,b)=>Math.min(ratio(b.x),ratio(b.y))-Math.min(ratio(a.x),ratio(a.y))).slice(0,6);
 const cards=ranked.slice(0,20).map((r,i)=>'<article class="next-card"><div class="next-top"><div class="ordinal">'+String(i+1).padStart(2,'0')+'</div><div><h3>'+esc(r.g.name)+'</h3><div class="sub">'+esc(r.g.room.name)+'</div></div></div><div class="tiny">'+r.shared+' shared · '+r.individual+' individual gaps</div><div class="chips">'+r.gaps.map(chip).join('')+'</div></article>').join('');
 return '<div class="controls">'+rangeSelect()+'</div>'+legend()+'<div class="section-heading"><h2>Play next</h2><small>Most shared gaps first</small></div><div class="next-list">'+(cards||'<p class="empty">No verified unfinished levels available.</p>')+'</div>'+(nearest.length?'<div class="section-heading"><h2>Closest shared badges</h2></div><div class="badgegrid">'+nearest.map(badgeCard).join('')+'</div>':'');
}
function compareLine(label,a,b){return '<div class="compare-line"><b class="s-color">'+fmt(a)+'</b><span>'+esc(label)+'</span><b class="m-color">'+fmt(b)+'</b></div>';}
function comparePage(){
 const a=profile(0),b=profile(1),ca=scoreMap(a),cb=scoreMap(b),rows=allRows(false),total=rows.reduce((n,r)=>n+r.cells.length,0);
 const complete=i=>profile(i)?rows.reduce((n,r)=>n+r.cells.filter(c=>(i===0?c.a:c.b)>0).length,0):null;
 const bn=i=>cache.global['b'+i]?.data?.filter(x=>x.status).length??null;
 const gs=(catalogue()||[]).filter(g=>compareMode==='competitive'?isCompetitive(g):isCoop(g)&&!isTrivial(g)&&levels(g).length).sort((x,y)=>(x.room?.name+' '+x.name).localeCompare(y.room?.name+' '+y.name));
 if(!gs.some(g=>String(g.id)===compareGame))compareGame=String(gs[0]?.id??'');
 const g=gs.find(g=>String(g.id)===compareGame);let scores='';
 if(g){if(compareMode==='cooperative')scores=levels(g).map(l=>compareLine('Level '+l,scoreAt(ca,g,l),scoreAt(cb,g,l))).join('');
 else {const best=p=>p?Math.max(0,...p.scores.filter(x=>String(x.gameId)===String(g.id)).map(x=>num(x.highScore)||0)):null;scores=compareLine('Best score',best(a),best(b));}}
 return '<div class="section-heading"><h2>Compare</h2></div><div class="compare-card"><div class="compare-line"><b class="s-color">Smarty</b><span>Selected venue</span><b class="m-color">Micki</b></div>'+compareLine('Total score',a?.totalScore,b?.totalScore)+compareLine('Rank',a?.playerRank,b?.playerRank)+compareLine('Standing',a?.standing,b?.standing)+compareLine('Co-op levels / '+total,complete(0),complete(1))+compareLine('Badges earned',bn(0),bn(1))+'</div><div class="section-heading"><h2>Game scores</h2></div><div class="controls">'+segments([['cooperative','Cooperative'],['competitive','Competitive']],compareMode,'comparemode')+'<select id="compareGame" aria-label="Choose game">'+gs.map(g=>'<option value="'+esc(g.id)+'" '+(String(g.id)===compareGame?'selected':'')+'>'+esc(g.room?.name+' · '+g.name)+'</option>').join('')+'</select></div><div class="compare-card">'+(scores||'<p class="empty">Scores unavailable</p>')+'</div>';
}
function render(){
 const el=$('view');$('metrics').innerHTML=boardMetrics();setStatus();
 document.querySelectorAll('.tabs button').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 el.innerHTML=view==='levels'?levelsPage():view==='badges'?badgesPage():view==='next'?nextPage():comparePage();
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){view=b.dataset.view;render();}});
$('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.filter){filter=b.dataset.filter;render();}else if(b.dataset.badgefilter){badgeFilter=b.dataset.badgefilter;render();}else if(b.dataset.comparemode){compareMode=b.dataset.comparemode;compareGame='';render();}else if(b.id==='expand'||b.id==='collapse')document.querySelectorAll('details.room').forEach(d=>d.open=b.id==='expand');});
$('view').addEventListener('change',e=>{const {id,value}=e.target;if(id==='range'){range=value;render();}else if(id==='roomFilter'){roomFilter=value;render();}else if(id==='compareGame'){compareGame=value;render();}});
$('view').addEventListener('input',e=>{if(e.target.id==='badgeSearch'){const pos=e.target.selectionStart;badgeQuery=e.target.value;render();const input=$('badgeSearch');input?.focus();try{input?.setSelectionRange(pos,pos);}catch{}}});
$('venue').addEventListener('change',()=>{venue=$('venue').value;cache.selected=venue;save();roomFilter='all';compareGame='';serial++;busy=false;stale=new Set();render();refresh();});
$('refresh').addEventListener('click',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastAttempt>300000)refresh();});
setInterval(()=>{if(!document.hidden&&Date.now()-lastAttempt>300000)refresh();},60000);
fillVenues();render();refresh();
