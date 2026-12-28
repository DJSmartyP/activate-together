'use strict';
const API='https://activate-tracker-api.djsmartyp-activate.workers.dev/api/public/activate';
const EXCLUDED_BADGE_IDS=new Set(['19','48']); // Legacy Trivial badges excluded from active planning; source data is unchanged.
const GUIDE={"1":{"room":"Hide","game":"Words","level":"10","tip":"Completing a word resets the eye timer. Assign players to areas and move immediately."},"2":{"room":"Hide","game":"Numbers","level":"2","tip":"More players help. You have 9 seconds to hit 15 numbers and may lose lives by hitting wrong numbers."},"3":{"tip":"The source suggests games you can end instantly, including Sequence, Technique and Spot."},"4":{"tip":"Badges transfer across locations, so the source recommends doing this where the available set is easiest for you."},"5":{"room":"Mega Laser","game":"Zap","level":"8","tip":"Fewer players is easier. Designate one person to lose the four lives first."},"8":{"tip":"The source suggests using three easy games whose daily high score is still 0."},"9":{"room":"Push","game":"Press-cision","level":"9"},"10":{"room":"Push","game":"Rings","level":"9"},"11":{"room":"Hoops","game":"15 Green","level":"4","tip":"After the rightmost basket, loop back to the leftmost."},"12":{"room":"Press","game":"Bullet Train","level":"9"},"13":{"room":"Press","game":"Gems","level":"9"},"14":{"room":"Hoops","game":"Barrage","level":"3","hint":"Put all your eggs in one basket!"},"15":{"room":"Mega Grid","game":"Mega Grid","level":"4","hint":"The egg is not obtained during the actual game itself. When else can you get it?"},"16":{"room":"Strike","game":"Flip","level":"6","hint":"What level has an egg, and what can you do with it?"},"17":{"room":"Mega Grid","game":"Statues","level":"4","hint":"Watch the timers very closely."},"18":{"room":"Portals","game":"Stopwatch","level":"8","hint":"What game elements are used in Stopwatch? Which ones aren’t?"},"20":{"room":"Hide","game":"Words","level":"6","hint":"When you’re prompted for the egg, what else can you spell instead?","tip":"The EASTER prompt must be the first word, per the source as of Feb 2026."},"21":{"room":"Hoops","game":"Barrage","level":"8","tip":"Make sure each scored ball actually registers."},"23":{"room":"Control","game":"Bop","level":"7","tip":"Running between waves should usually provide enough extra steps."},"24":{"room":"Hoops","game":"15 Green","level":"6","tip":"You can complete the waves faster than 15 seconds; the timing does not have to be exact. Practise the layout first."},"25":{"room":"Push","game":"Blast","level":"8"},"26":{"room":"Press","game":"Mines","level":"8"},"28":{"room":"Climb","game":"Whack-a-Hold","level":"9","tip":"Do not use blue or green rocks on the top two rows."},"30":{"room":"Mega Grid","game":"Mega Grid","level":"8","tip":"Do not step on blue until every button has been hit."},"34":{"room":"Grid","game":"Grid","level":"3","tip":"Green tiles do not count while green, so revisit them after they move. Ensure there are no disabled tiles."},"35":{"room":"Control","game":"Labyrinth","level":"3","hint":"How would you earn 30 bonus lives in another game?","tip":"Must be done before the game starts."},"36":{"room":"Climb","game":"Technique","level":"5"},"37":{"room":"Hide","game":"Spellinator","level":"4"},"38":{"room":"Mega Laser","game":"Defuse","level":"5","tip":"If a wave times out, the badge will not award."},"42":{"room":"Push","game":"Match","level":"2","tip":"Once pairs are found, use a fixed order to match them quickly."},"43":{"room":"Press","game":"Link","level":"1","tip":"Once pairs are found, use a fixed order to match them quickly."},"44":{"room":"Photo","tip":"Any easy level can be used, as long as no life is lost."},"47":{"tip":"Competitive games count too. A disabled game can cause the badge to glitch."},"50":{"tip":"The document clarifies that this means the Tournament of Champions: top 30 yearly scores at your location at year end."},"54":{"room":"Push","game":"Match","level":"8","tip":"The source suggests using removable personal items to mark positions."},"55":{"room":"Hide","game":"Numbers","level":"3","hint":"Read the description for the badge. What is different?"},"56":{"hint":"What sign isn’t already lit up? How can you light it up?"},"57":{"hint":"“Stars” is a bit outdated. What would you use while taking a break that you could click on?"},"58":{"hint":"Where could you play Mary Had A Little Lamb?"},"59":{"hint":"The description is mostly self-explanatory. How would you exit the score checker?"},"60":{"room":"Pipes","game":"Scramble","level":"1","hint":"What game has twenty-four, with two missing? That would add up to 26."},"61":{"room":"Mega Grid","game":"Mega Grid","level":"1","hint":"In what game can you easily do this without instantly losing?"},"62":{"hint":"There is no specific order, but the challenge is that it is very difficult."},"63":{"room":"Climb","game":"Technique","level":"7","tip":"All players must end each round on green, but not necessarily the same green."},"64":{"room":"Mega Grid","game":"Order Up","level":"8","tip":"The source suggests moving opposite the reds and using large rhythmic strides."},"66":{"room":"Hoops","game":"Barrage","level":"8","tip":"The 10 can be spread across different unused baskets."},"68":{"room":"Mega Grid","game":"Jigsaw","level":"5","tip":"The master document says tips are missing from this point onward."},"69":{"room":"Control","game":"Tails"},"71":{"room":"Strike","game":"Terminal","level":"5"},"72":{"room":"Strike","game":"Dartmouth","level":"10"},"73":{"room":"Arena","game":"Digby","level":"10"},"75":{"room":"Laser","game":"Photon Rush","level":"6","tip":"The source says this is now unobtainable except at Activate Louisville, where Photon Rush still exists."},"76":{"room":"Photo"},"80":{"room":"Hide / Mega Grid / Mega Laser","game":"Relay / Mega Relay / Laser Relay","level":"5"},"82":{"room":"Grid","game":"Zones","level":"5"},"83":{"room":"Strike","game":"Flip","level":"6"},"84":{"room":"Hide","game":"Sequence","level":"6"},"85":{"room":"Press","game":"Link","level":"8"},"90":{"tip":"Extremely difficult. The source suggests building a set of reliable games and practising the weaker choices first."},"101":{"room":"Strike","game":"Asteroids","level":"9"},"102":{"room":"Mega Laser","game":"Defuse","level":"8"},"106":{"room":"Mega Laser","game":"Gauntlet","level":"6"},"107":{"room":"Mega Laser","game":"Maze","level":"2"},"108":{"room":"Mega Grid","game":"Mega Grid","level":"1"},"109":{"room":"Mega Grid","game":"Mega Zones","level":"7"},"110":{"room":"Mega Grid","game":"Order Up","level":"4"},"111":{"room":"Pipes","game":"Piperooni","level":"5"},"112":{"room":"Hide","game":"Relay","level":"10"},"123":{"room":"Climb","game":"Technique","level":"3"},"125":{"room":"Portals","game":"Wormholes","level":"5"},"126":{"room":"Strike","game":"Terminal","level":"2","hint":"Look at the badge icon closely. What is Jenny’s number?"},"127":{"room":"Mega Grid","game":"Sharpshooter","level":"7"},"128":{"room":"Press","game":"Paris"},"129":{"room":"Grip","game":"Globe","level":"7"},"130":{"room":"Control","game":"Bumper","level":"1"},"131":{"room":"Hoops","game":"Shot Clock"},"132":{"room":"Press","game":"Bullet Train"},"133":{"room":"Hide","game":"Relay"},"134":{"room":"Press","game":"Mosh Pit"},"135":{"room":"Mega Grid","game":"Gridlock"},"136":{"room":"Press","game":"Undercover","level":"1"},"137":{"room":"Control","game":"Collect","level":"10"},"138":{"room":"Control","game":"Runner","level":"5"},"139":{"room":"Laser","game":"Scan Rush","level":"4"},"140":{"room":"Mega Grid","game":"Sharpshooter","level":"6"},"141":{"room":"Grid","game":"Colosseum"},"142":{"room":"Hide","game":"Spellinator","level":"2"},"143":{"room":"Press","game":"Mines"},"144":{"room":"Grip","game":"Loop","level":"6"},"145":{"room":"Grip","game":"Globe","level":"8"},"146":{"room":"Grip","game":"Traverse","level":"2"},"147":{"room":"Grid","game":"Flash Mines","level":"4"},"148":{"room":"Scan","game":"Inside Out","level":"4"},"149":{"room":"Pipes","game":"Clockstoppers","level":"2"},"150":{"room":"Mega Grid","game":"100"},"151":{"room":"Grid","game":"Tile Relay"},"154":{"room":"Mega Laser","game":"Zap"}};
const PLAYERS=[{handle:'Dj Smarty',label:'Smarty',code:'S',colour:'s'},{handle:'mickilouise',label:'Micki',code:'M',colour:'m'}];
const $=id=>document.getElementById(id), enc=encodeURIComponent;
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normal=s=>String(s??'').toLowerCase().trim();
const fmt=n=>n===null||n===undefined||!Number.isFinite(Number(n))?'—':Number(n).toLocaleString('en-GB');
const num=n=>n===null||n===undefined||n===''||!Number.isFinite(Number(n))?null:Number(n);
const CKEY='activate-together-cache-v1';
let cache={venues:{},global:{},selected:'92'}, busy=false, serial=0, view='levels', filter='either', badgeFilter='either', badgeMode='left', range='all', roomFilter='all', badgeQuery='', compareGame='', compareMode='cooperative';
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
function validLeaderboard(data){
 if(!Array.isArray(data)||data.some(x=>!x||typeof x.playerName!=='string'||num(x.score)===null||num(x.rank)===null))throw Error('Invalid leaderboard');
 if(data.some((x,i)=>i>0&&Number(data[i-1].score)<Number(x.score)))throw Error('Leaderboard order unavailable');
 return data.slice(0,100);
}
function validBadges(data){return validateArray(data,'id').map(x=>{if(typeof x.status!=='boolean')throw Error('Invalid badge status');return x;});}
function setStatus(){
 const el=$('syncStatus'), current=entry();
 const recs=[current.games,current.p0,current.p1,cache.global.b0,cache.global.b1,current.leaderboard];
 const good=recs.filter(Boolean), oldest=good.length?Math.min(...good.map(x=>x.at)):null;
 const stamp=oldest?new Date(oldest):null,at=stamp?(stamp.toDateString()===new Date().toDateString()?stamp.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):stamp.toLocaleDateString('en-GB',{day:'numeric',month:'short'})+' '+stamp.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})):'';
 el.title=stamp?'Last successful update: '+stamp.toLocaleString('en-GB')+'. Use Sync to fetch fresh scores.':'Use Sync to fetch scores.';
 el.textContent=busy?'Syncing…':stale.size?'Sync incomplete':good.length===6?'Synced '+at:good.length?'Partial '+at:'Not synced';
 el.classList.toggle('warn',!!stale.size||!good.length);
 $('refresh').disabled=busy;
 $('statusFooter').textContent=oldest?'Oldest update: '+new Date(oldest).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Read-only';
 const n=$('dataNotice');
 if(stale.size){n.hidden=false;n.textContent='Some data could not refresh. Last saved results shown where available.';}
 else if(!busy&&good.length<6){n.hidden=false;n.textContent='Some data is unavailable. Unknown values are not counted as gaps.';}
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
 if(busy)return;busy=true;lastAttempt=Date.now();stale=new Set();const token=++serial,id=venue,v=entry(id);v.lastAttempt=lastAttempt;v.touched=Date.now();save();setStatus();
 const tasks=[
  ['games',()=>get('/location/'+enc(id)+'/games').then(a=>validateArray(a,'id')),x=>v.games=record(x)],
  ...PLAYERS.map((p,i)=>['p'+i,()=>get('/player/'+enc(p.handle)+'/location/'+enc(id)).then(x=>validProfile(x,p,id)),x=>v['p'+i]=record(x)]),
  ['leaderboard',()=>get('/location/'+enc(id)+'/leaderboard').then(validLeaderboard),x=>v.leaderboard=record(x)],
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
function personalLevelState(c,scope){const s=scope==='smarty'?'s':scope==='micki'?'m':null;if(!s)return c.st;const v=s==='s'?c.a:c.b;return v===null?'u':v>0?'c':s;}
function levelAllowed(c,scope=filter){return allowed(personalLevelState(c,scope),scope);}
function levelGap(c,scope=filter){return ['b','s','m'].includes(personalLevelState(c,scope));}
function chip(c,scope='either'){const st=personalLevelState(c,scope);const person=scope==='smarty'?'Smarty':scope==='micki'?'Micki':null;const title=person?(st==='u'?person+' score unavailable':st==='c'?person+' completed this level':person+' needs this level'):st==='b'?'Both need this level':st==='s'?'Smarty needs this level':st==='m'?'Micki needs this level':st==='c'?'Both completed':'Score unavailable';return '<span class="chip '+st+'" role="img" aria-label="Level '+c.level+': '+title+'" title="'+title+'">'+c.level+'<i>'+({b:'S+M',s:'S',m:'M',c:'V',u:'?'})[st]+'</i></span>';}

function legend(scope='either'){if(scope==='smarty'||scope==='micki'){const s=scope==='smarty'?'s':'m',n=s==='s'?'Smarty':'Micki';return '<div class="legend"><span><i class="l-'+s+'">'+s.toUpperCase()+'</i>'+n+' needs</span><span>?</span> Score unavailable</div>';}if(scope==='both')return '<div class="legend"><span><i class="l-b">2</i>Both need</span></div>';return '<div class="legend"><span><i class="l-b">2</i>Both need</span><span><i class="l-s">S</i>Smarty</span><span><i class="l-m">M</i>Micki</span><span><i class="l-c">✓</i>Both cleared</span></div>';}
function miniAvatar(person,kind=''){return '<img class="mini-avatar '+kind+'" src="'+(person==='s'?'smarty':'micki')+'-icon.png" alt="" width="28" height="28">';}
function segments(items,val,attr){return '<div class="segments">'+items.map(([key,label])=>'<button type="button" data-'+attr+'="'+key+'" class="'+(val===key?'active':'')+'" aria-pressed="'+(val===key)+'">'+(key==='smarty'?miniAvatar('s'):key==='micki'?miniAvatar('m'):'')+'<span>'+label+'</span></button>').join('')+'</div>';}
function rangeSelect(){return '<select id="range" aria-label="Level range"><option value="all" '+(range==='all'?'selected':'')+'>All levels</option><option value="early" '+(range==='early'?'selected':'')+'>Levels 1–5</option><option value="late" '+(range==='late'?'selected':'')+'>Levels 6+</option></select>';}
function metric(label,n,c){
 const attr=view==='levels'?'filter':view==='badges'?'badgefilter':null,key={b:'both',s:'smarty',m:'micki'}[c],selected=attr&&(attr==='filter'?filter:badgeFilter)===key&&(attr!=='badgefilter'||badgeMode==='left');
 const inner='<b>'+fmt(n)+'</b><small>'+esc(label)+'</small>'+(attr?(c==='s'||c==='m'?'<span class="metric-person">'+miniAvatar(c)+'</span>':'')+'<span class="metric-arrow" aria-hidden="true">&#8250;</span>':'');
 return attr?'<button type="button" class="metric '+c+(selected?' selected':'')+'" data-'+attr+'="'+key+'" aria-pressed="'+!!selected+'" aria-label="'+esc(label)+': '+fmt(n)+'. Show '+(key==='both'?'shared':key==='smarty'?'Smarty':'Micki')+' gaps">'+inner+'</button>':'<div class="metric '+c+'">'+inner+'</div>';
}
function boardMetrics(){
 if(view==='badges'){const bs=badgeRows(),known=!!cache.global.b0&&!!cache.global.b1;return metric('Both left',known?bs.filter(x=>x.st==='b').length:null,'b')+metric('Smarty left',activeBadges(0)?activeBadges(0).filter(x=>!x.status).length:null,'s')+metric('Micki left',activeBadges(1)?activeBadges(1).filter(x=>!x.status).length:null,'m');}
 const c=counts(allRows(view!=='compare')), known=catalogue()&&profile(0)&&profile(1);
 if(view==='compare')return metric('Both cleared',known?c.c:null,'b')+metric('Smarty cleared',known?c.c+c.m:null,'s')+metric('Micki cleared',known?c.c+c.s:null,'m');
 return metric('Shared gaps',known?c.b:null,'b')+metric('Smarty left',known?c.b+c.s:null,'s')+metric('Micki left',known?c.b+c.m:null,'m');
}
const ROOM_ART={'control':0,'hide':1,'hoops':2,'mega grid':3,'mega laser':4,'pipes':5,'press':6,'scan':7,'strike':8,'grid':3,'laser':4};
function roomArt(name){const id=ROOM_ART[normal(name)];return Number.isInteger(id)?'<span class="room-art" aria-hidden="true" style="background-position:'+(id%3*50)+'% '+(Math.floor(id/3)*50)+'%"></span>':'<span class="room-art generic" aria-hidden="true">&#9733;</span>';}
function roomPicker(rows,rooms){
 const known=!!catalogue()&&(filter==='smarty'?!!profile(0):filter==='micki'?!!profile(1):!!profile(0)&&!!profile(1));
 const count=name=>known?rows.filter(r=>name==='all'||r.g.room.name===name).flatMap(r=>r.cells).filter(c=>levelAllowed(c)&&levelGap(c)).length:null;
 const options=['all',...rooms].map(name=>{const label=name==='all'?'All rooms':name;return '<button type="button" class="room-choice" data-room-choice="'+esc(name)+'" aria-pressed="'+(roomFilter===name)+'">'+(name==='all'?'<span class="all-rooms-art" aria-hidden="true">&#9638;</span>':roomArt(name))+'<b>'+esc(label)+'</b><small>'+(known?fmt(count(name))+' left':'Unavailable')+'</small></button>';}).join('');
 return '<details class="room-picker"><summary aria-label="Choose room: '+esc(roomFilter==='all'?'All rooms':roomFilter)+'"><span class="chosen-room">'+esc(roomFilter==='all'?'All rooms':roomFilter)+'</span></summary><div class="room-deck" role="group" aria-label="Rooms"><div class="room-deck-head"><b>Choose room</b><button type="button" class="close-room-picker" aria-label="Close room chooser">&#10005;</button></div>'+options+'</div></details>';
}
function levelsPage(){
 const rows=allRows(),rooms=[...new Set(rows.map(x=>x.g.room.name))].sort((a,b)=>a.localeCompare(b));
 const controls='<div class="controls level-controls">'+segments([['either','Either'],['all','All']],filter,'filter')+rangeSelect()+roomPicker(rows,rooms)+'</div>';
 let shown=rows.filter(r=>(roomFilter==='all'||r.g.room.name===roomFilter)&&r.cells.some(c=>levelAllowed(c)));
 const body=rooms.map(name=>{
 const rs=shown.filter(r=>r.g.room.name===name);if(!rs.length)return '';
 const cs=rs.flatMap(r=>r.cells).filter(c=>levelAllowed(c)),known=cs.filter(c=>levelGap(c)).length;
 return '<details class="room" open><summary>'+roomArt(name)+'<span class="room-name">'+esc(name)+'</span><span class="room-count">'+known+' gaps</span></summary>'+rs.map(r=>{
 const cs=r.cells.filter(c=>levelAllowed(c));return '<div class="game"><div><strong>'+esc(r.g.name)+'</strong><small>'+cs.filter(c=>levelGap(c)).length+' left</small></div><div class="chips">'+cs.map(c=>chip(c,filter)).join('')+'</div></div>';
 }).join('')+'</details>';
 }).join('');
 return controls+legend(filter)+'<div class="section-heading"><h2>'+(filter==='smarty'?"Smarty's levels left":filter==='micki'?"Micki's levels left":filter==='both'?'Shared levels left':'Levels left')+'</h2><div class="details-actions"><button class="small-btn" id="expand">Expand</button><button class="small-btn" id="collapse">Collapse</button></div></div><div class="rooms">'+(body||'<p class="empty">'+(catalogue()?(profile(0)&&profile(1)?'No matching levels.':'Player scores unavailable.'):'Loading game catalogue…')+'</p>')+'</div>';
}
function activeBadges(i){const data=cache.global['b'+i]?.data;return Array.isArray(data)?data.filter(x=>!EXCLUDED_BADGE_IDS.has(String(x.id))):null;}
function badgeRows(){
 const a=activeBadges(0),b=activeBadges(1);
 const mapA=new Map((a||[]).map(x=>[String(x.id),x])),mapB=new Map((b||[]).map(x=>[String(x.id),x]));
 const ids=[...new Set([...mapA.keys(),...mapB.keys()])];
 return ids.map(id=>{const x=mapA.get(id),y=mapB.get(id),src=x||y;return {id,x,y,name:src.name||'Unknown badge',desc:src.description||'',st:!x||!y?'u':x.status&&y.status?'c':!x.status&&!y.status?'b':!x.status?'s':'m'};});
}
function ratio(x){if(!x)return -1;if(x.status)return 1;const total=num(x.totalProgress),p=num(x.progress);return total>0&&p!==null?Math.max(0,Math.min(1,p/total)):-1;}
function progress(person,x,c){const p=ratio(x),complete=x?.status===true;let label=!x?'—':complete?'✓ Earned':p>=0?fmt(x.progress)+' / '+fmt(x.totalProgress):'Not earned';
 return '<div class="progressrow '+c+'-color"><b class="person-progress">'+miniAvatar(c)+'<span>'+person+'</span></b><div class="track" aria-hidden="true"><span style="width:'+Math.max(0,p*100)+'%"></span></div><span class="'+(complete?'earned':'')+'">'+label+'</span></div>';
}
function badgeCard(r,scope='either'){const who=scope==='smarty'?'s':scope==='micki'?'m':null;const earned=who==='s'?r.x?.status===true:who==='m'?r.y?.status===true:r.st==='c';const guide=GUIDE[r.id]||{},where=[guide.room,guide.game&&guide.game!==guide.room?guide.game:null,guide.level?'Level '+guide.level:null].filter(Boolean).join(' · ');const hint=guide.hint||guide.tip?'<details class="badge-guide"><summary>Master guide hints</summary>'+(guide.hint?'<p><b>Hint</b> '+esc(guide.hint)+'</p>':'')+(guide.tip?'<p><b>Tip</b> '+esc(guide.tip)+'</p>':'')+'</details>':'';return '<article class="badge-card" data-state="'+r.st+'"><div class="badge-title"><span class="badge-seal" aria-hidden="true">'+(earned?'&#10003;':'&#9733;')+'</span><h3>'+esc(r.name)+'</h3></div><p>'+esc(r.desc||'Requirement unavailable')+'</p>'+(where?'<div class="badge-target">'+esc(where)+'</div>':'')+(who!=='m'?progress('Smarty',r.x,'s'):'')+(who!=='s'?progress('Micki',r.y,'m'):'')+hint+'</article>';}
function badgeAllowed(r){
 const s=badgeFilter==='smarty'?r.x:badgeFilter==='micki'?r.y:null,personal=badgeFilter==='smarty'||badgeFilter==='micki';
 if(personal)return !!s&&(badgeMode==='all'||(badgeMode==='earned'?s.status===true:s.status===false));
 if(badgeFilter==='both')return badgeMode==='all'?!!r.x&&!!r.y:badgeMode==='earned'?r.st==='c':r.st==='b';
 return badgeMode==='all'||(badgeMode==='earned'?r.x?.status===true||r.y?.status===true:r.x?.status===false||r.y?.status===false);
}
function badgesPage(){
 const rows=badgeRows().filter(r=>badgeAllowed(r)&&(!badgeQuery||normal(r.name+' '+r.desc).includes(normal(badgeQuery))));
 const score=r=>badgeFilter==='smarty'?ratio(r.x):badgeFilter==='micki'?ratio(r.y):Math.max(ratio(r.x),ratio(r.y));
 rows.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));
 const opts=(list,val)=>list.map(([k,n])=>'<option value="'+k+'" '+(val===k?'selected':'')+'>'+n+'</option>').join('');
 const subject=badgeFilter==='smarty'?"Smarty's":badgeFilter==='micki'?"Micki's":badgeFilter==='both'?'Shared':'';
 const heading=[subject,badgeMode==='earned'?'earned badges':badgeMode==='left'?'badges left':'badges'].filter(Boolean).join(' ');
 return '<div class="controls badge-controls"><select id="badgeAudience" aria-label="Badge player">'+opts([['either','Both players'],['both','Shared'],['smarty','Smarty'],['micki','Micki']],badgeFilter)+'</select><select id="badgeStatus" aria-label="Badge status">'+opts([['left','Left'],['earned','Earned'],['all','All']],badgeMode)+'</select><input id="badgeSearch" type="search" placeholder="Find badge" value="'+esc(badgeQuery)+'" aria-label="Search badges"></div><div class="section-heading"><h2>'+esc(heading.charAt(0).toUpperCase()+heading.slice(1))+'</h2><small>'+rows.length+' shown</small></div><div class="badgegrid">'+(rows.length?rows.map(r=>badgeCard(r,badgeFilter)).join(''):'<p class="empty">No matching badges.</p>')+'</div>';
}
function nextPage(){
 const rows=allRows();
 const tasks=rows.flatMap(r=>r.cells.filter(c=>['b','s','m'].includes(c.st)).map(c=>({g:r.g,c}))).sort((a,b)=>a.c.level-b.c.level||(Number(b.c.st==='b')-Number(a.c.st==='b'))||a.g.room.name.localeCompare(b.g.room.name)||a.g.name.localeCompare(b.g.name));
 const tiers=[...new Set(tasks.map(t=>t.c.level))];
 const cards=tiers.map((level,i)=>{const items=tasks.filter(t=>t.c.level===level);return '<details class="room next-level" data-level="'+level+'" '+(i===0?'open':'')+'><summary><span class="room-name">Level '+level+'</span><span class="room-count">'+items.length+' games</span></summary>'+items.map(t=>'<div class="game next-task"><div class="task-name">'+roomArt(t.g.room.name)+'<div><strong>'+esc(t.g.name)+'</strong><small>'+esc(t.g.room.name)+'</small></div></div><div class="chips">'+chip(t.c)+'</div></div>').join('')+'</details>';}).join('');
 const nearest=badgeRows().filter(r=>r.st==='b'&&ratio(r.x)>=0&&ratio(r.y)>=0&&ratio(r.x)<1&&ratio(r.y)<1).sort((a,b)=>Math.min(ratio(b.x),ratio(b.y))-Math.min(ratio(a.x),ratio(a.y))).slice(0,6);
 return '<div class="controls">'+rangeSelect()+'</div>'+legend()+'<div class="section-heading"><h2>Play next</h2><small>Lowest levels first</small></div><div class="rooms next-tiers">'+(cards||'<p class="empty">No verified unfinished levels available.</p>')+'</div>'+(nearest.length?'<div class="section-heading"><h2>Closest shared badges</h2></div><div class="badgegrid">'+nearest.map(r=>badgeCard(r)).join('')+'</div>':'');
}
function rankButton(i){
 const p=profile(i),position=num(p?.standing),rank=num(p?.playerRank);
 return '<button type="button" class="rank-link" data-leaderboard aria-label="'+esc(PLAYERS[i].label)+' venue leaderboard"><span><b>'+(position>0?'#'+fmt(position):'—')+'</b><small>Venue position</small></span><span><b>'+(rank!==null?fmt(rank):'—')+'</b><small>Player rank</small></span><i aria-hidden="true">&#8250;</i></button>';
}
function completionCards(){
 const rows=allRows(false),total=rows.reduce((n,r)=>n+r.cells.length,0);
 return PLAYERS.map((p,i)=>{
 const known=profile(i)&&catalogue()&&total>0,done=known?rows.reduce((n,r)=>n+r.cells.filter(c=>(i===0?c.a:c.b)>0).length,0):null;
 const percent=known?100*done/total:null,display=known?((Math.round(percent*10)/10).toFixed(1).replace(/\.0$/,''))+'%':'—';
 return '<article class="completion-card '+p.colour+'-color" data-player="'+p.colour+'"><div class="completion-head"><img class="player-sticker" src="'+(i===0?'smarty':'micki')+'-sticker.png" alt="'+esc(p.label)+' avatar" width="480" height="295"><div class="completion-person"><div class="completion-title"><b>'+esc(p.label)+'</b><strong>'+display+'</strong></div><small>Co-op completion</small></div></div><div class="milestone-track" role="progressbar" aria-label="'+p.label+' cooperative completion" aria-valuemin="0" aria-valuemax="100" '+(known?'aria-valuenow="'+percent.toFixed(1)+'"':'')+'><span class="fill" style="width:'+(known?percent:0)+'%"></span><i class="milestone half '+(percent!==null&&percent>=50?'reached':'')+'"></i><i class="milestone full '+(percent!==null&&percent>=100?'reached':'')+'"></i></div><div class="milestone-labels"><span>0</span><span>50%</span><span>100%</span></div><small class="done-count">'+(known?fmt(done)+' / '+fmt(total)+' levels cleared':'Unavailable')+'</small>'+rankButton(i)+'</article>';
 }).join('');
}
function compareLine(label,a,b){return '<div class="compare-line"><b class="s-color">'+fmt(a)+'</b><span>'+esc(label)+'</span><b class="m-color">'+fmt(b)+'</b></div>';}
function leaderboardPage(){
 const data=entry().leaderboard?.data;
 if(!data)return '<section class="leaderboard" id="venueLeaderboard"><h2>Venue leaderboard</h2><p class="empty">Leaderboard unavailable. Sync to load.</p></section>';
 const top=data.slice(0,50);
 const row=(name,position,score,rank)=>{
   const i=PLAYERS.findIndex(p=>normal(p.handle)===normal(name)),p=PLAYERS[i];
   const cls=i>=0?' class="your-row '+p.colour+'-color"':'';
   return '<tr'+cls+'><td>'+esc(position)+'</td><th scope="row">'+(p?miniAvatar(p.colour):'')+'<span>'+esc(name)+'</span></th><td>'+fmt(score)+'</td><td>'+fmt(rank)+'</td></tr>';
 };
 const extra=PLAYERS.map((p,i)=>({p,profile:profile(i)})).filter(({p,profile})=>profile&&!top.some(x=>normal(x.playerName)===normal(p.handle))&&num(profile.standing)>50);
 return '<details class="leaderboard" id="venueLeaderboard"><summary><strong>Venue leaderboard</strong><small>Top '+top.length+'</small></summary><div class="leaderboard-table"><table><thead><tr><th scope="col">Pos.</th><th scope="col">Player</th><th scope="col">Score</th><th scope="col">Rank</th></tr></thead><tbody>'+top.map((x,i)=>row(x.playerName,i+1,x.score,x.rank)).join('')+'</tbody>'+(extra.length?'<tbody class="leaderboard-extra"><tr><th colspan="4" scope="rowgroup">Your positions outside top '+top.length+'</th></tr>'+extra.map(({p,profile})=>row(profile.playerName,profile.standing,profile.totalScore,profile.playerRank)).join('')+'</tbody>':'')+'</table></div></details>';
}
function comparePage(){
 const a=profile(0),b=profile(1),ca=scoreMap(a),cb=scoreMap(b),rows=allRows(false),total=rows.reduce((n,r)=>n+r.cells.length,0);
 const complete=i=>profile(i)?rows.reduce((n,r)=>n+r.cells.filter(c=>(i===0?c.a:c.b)>0).length,0):null;
 const bn=i=>activeBadges(i)?.filter(x=>x.status).length??null;
 const gs=(catalogue()||[]).filter(g=>compareMode==='competitive'?isCompetitive(g):isCoop(g)&&!isTrivial(g)&&levels(g).length).sort((x,y)=>(x.room?.name+' '+x.name).localeCompare(y.room?.name+' '+y.name));
 if(!gs.some(g=>String(g.id)===compareGame))compareGame=String(gs[0]?.id??'');
 const g=gs.find(g=>String(g.id)===compareGame);let scores='';
 if(g){if(compareMode==='cooperative')scores=levels(g).map(l=>compareLine('Level '+l,scoreAt(ca,g,l),scoreAt(cb,g,l))).join('');
 else {const best=p=>p?Math.max(0,...p.scores.filter(x=>String(x.gameId)===String(g.id)).map(x=>num(x.highScore)||0)):null;scores=compareLine('Best score',best(a),best(b));}}
 return '<div class="section-heading"><h2>Compare</h2></div><div class="compare-card"><div class="compare-line"><b class="s-color compare-player">'+miniAvatar('s')+'Smarty</b><span>Selected venue</span><b class="m-color compare-player">'+miniAvatar('m')+'Micki</b></div>'+compareLine('Total score',a?.totalScore,b?.totalScore)+compareLine('Player rank',a?.playerRank,b?.playerRank)+compareLine('Venue position',a?.standing,b?.standing)+compareLine('Co-op levels / '+total,complete(0),complete(1))+compareLine('Badges earned',bn(0),bn(1))+'</div>'+leaderboardPage()+'<div class="section-heading"><h2>Game scores</h2></div><div class="controls">'+segments([['cooperative','Cooperative'],['competitive','Competitive']],compareMode,'comparemode')+'<select id="compareGame" aria-label="Choose game">'+gs.map(g=>'<option value="'+esc(g.id)+'" '+(String(g.id)===compareGame?'selected':'')+'>'+esc(g.room?.name+' · '+g.name)+'</option>').join('')+'</select></div><div class="compare-card">'+(scores||'<p class="empty">Scores unavailable</p>')+'</div>';
}
let previousCompletionMarkup=null;
function render(){
 const el=$('view');const boardWasOpen=!!document.querySelector('details#venueLeaderboard[open]');$('metrics').innerHTML=boardMetrics();
 const completion=$('completion'),markup=view==='badges'?'':completionCards();
 if(markup!==previousCompletionMarkup){completion.classList.remove('meter-motion');completion.innerHTML=markup;previousCompletionMarkup=markup;if(markup)requestAnimationFrame(()=>completion.classList.add('meter-motion'));}
 completion.hidden=view==='badges';setStatus();
 document.querySelectorAll('.tabs button').forEach(b=>{const active=b.dataset.view===view;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 el.innerHTML=view==='levels'?levelsPage():view==='badges'?badgesPage():view==='next'?nextPage():comparePage();if(boardWasOpen&&view==='compare'&&$('venueLeaderboard')?.tagName==='DETAILS')$('venueLeaderboard').open=true;
}
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b){view=b.dataset.view;render();}});
$('completion').addEventListener('click',e=>{const b=e.target.closest('[data-leaderboard]');if(!b)return;view='compare';render();const board=$('venueLeaderboard');if(!board)return;if(board.tagName==='DETAILS')board.open=true;board.querySelector('summary')?.focus({preventScroll:true});board.scrollIntoView({block:'start',behavior:'instant'});});
function useFilter(b){if(b.dataset.filter){filter=b.dataset.filter;render();document.querySelector('[data-filter="'+filter+'"]')?.focus({preventScroll:true});return true;}
 if(b.dataset.badgefilter){badgeFilter=b.dataset.badgefilter;badgeMode='left';render();document.querySelector('[data-badgefilter="'+badgeFilter+'"]')?.focus({preventScroll:true});return true;}return false;}
$('metrics').addEventListener('click',e=>{const b=e.target.closest('button.metric');if(b)useFilter(b);});
$('view').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('close-room-picker')){const picker=b.closest('.room-picker');picker.open=false;picker.querySelector('summary')?.focus({preventScroll:true});return;}
 if(b.dataset.roomChoice!==undefined){roomFilter=b.dataset.roomChoice;render();document.querySelector('.room-picker>summary')?.focus({preventScroll:true});return;}
 if(useFilter(b))return;
 if(b.dataset.comparemode){compareMode=b.dataset.comparemode;compareGame='';render();document.querySelector('[data-comparemode="'+compareMode+'"]')?.focus({preventScroll:true});}else if(b.id==='expand'||b.id==='collapse')document.querySelectorAll('details.room').forEach(d=>d.open=b.id==='expand');});
document.addEventListener('click',e=>{const picker=document.querySelector('.room-picker[open]');if(picker&&!picker.contains(e.target))picker.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const picker=document.querySelector('.room-picker[open]');if(picker){picker.open=false;picker.querySelector('summary')?.focus({preventScroll:true});e.preventDefault();}}});
$('view').addEventListener('change',e=>{const {id,value}=e.target;if(id==='range'){range=value;render();}else if(id==='roomFilter'){roomFilter=value;render();}else if(id==='compareGame'){compareGame=value;render();}else if(id==='badgeAudience'){badgeFilter=value;render();$('badgeAudience')?.focus({preventScroll:true});}else if(id==='badgeStatus'){badgeMode=value;render();$('badgeStatus')?.focus({preventScroll:true});}});
$('view').addEventListener('input',e=>{if(e.target.id==='badgeSearch'){const pos=e.target.selectionStart;badgeQuery=e.target.value;render();const input=$('badgeSearch');input?.focus();try{input?.setSelectionRange(pos,pos);}catch{}}});
function needsInitialFetch(id){const v=cache.venues[id];return !v?.lastAttempt&&!v?.games&&!v?.p0&&!v?.p1;}
$('venue').addEventListener('change',()=>{venue=$('venue').value;cache.selected=venue;save();roomFilter='all';compareGame='';serial++;busy=false;stale=new Set();render();if(needsInitialFetch(venue))refresh();});
$('refresh').addEventListener('click',refresh);
// Load cached scores on reopen and visibility changes; Sync is the only refresh for previously loaded locations.
fillVenues();render();if(needsInitialFetch(venue))refresh();
