'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const TOC=require('./toc-totals.js');
const source=fs.readFileSync(__dirname+'/app.js','utf8');
const markup=source.slice(source.indexOf('function tocDate('),source.indexOf('function completionCards('));
const players=[{handle:'Dj Smarty',label:'Smarty',colour:'s'},{handle:'mickilouise',label:'Micki',colour:'m'}];
const formatter=n=>n==null?'—':n.toLocaleString('en-GB');
const escaped=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function fixtures(time='2026-12-29T19:00:00Z',options={}){
 const prior='2026-12-28T16:24:00Z';
 const make=(i,yearlyScore,yearlyRank,totalScore,stamp,record)=>TOC.update(record,{playerName:players[i].handle,locationId:92,yearlyScore,yearlyRank,totalScore},{player:players[i].handle,locationId:92,requestedAt:stamp,receivedAt:stamp});
 const records=players.map((p,i)=>make(i,i?574795:871320,i?7:3,i?600001:882321,prior));
 if(options.synced)records.forEach((r,i)=>records[i]=make(i,i?574795:871320,i?7:3,i?600001:882321,time,r));
 if(options.reset)records.forEach((r,i)=>records[i]=make(i,i?5000:0,i?31:null,i?600001:882321,time,r));
 if(options.ambiguous)records.forEach((r,i)=>records[i]=make(i,i?574795:871320,i?7:3,i?600001:882321,time,r));
 const strip={hidden:false,innerHTML:'',setAttribute(k,v){this[k]=v;}};
 const context=vm.createContext({PLAYERS:players,tocSummary:i=>TOC.summary(records[i],players[i].handle,92,time),failuresFor:()=>options.failure?{p0:true}:{},entry:()=>({}),fmt:formatter,esc:escaped,Intl,Date,miniAvatar:k=>'<img alt="" class="'+k+'">',profile:i=>({totalScore:i?600001:882321}),$:id=>id==='venue'?{selectedOptions:[{textContent:'Watford'}]}:strip,view:'levels'});
 vm.runInContext(markup,context);
 const run=expr=>vm.runInContext(expr,context);
 return {strip,run};
}
test('compact season strip distinct from lifetime and annual point totals',()=>{
 const {run,strip}=fixtures('2026-12-29T19:00:00Z',{synced:true});
 run('renderTOCStrip()');
 assert.equal(strip.hidden,false);assert.match(strip.innerHTML,/TOC 2026/);assert.match(strip.innerHTML,/#3/);assert.match(strip.innerHTML,/#7/);
 assert.equal((strip.innerHTML.match(/Currently Top 30/g)||[]).length,2);
 assert.equal((strip.innerHTML.match(/Verified /g)||[]).length,1);
 assert.doesNotMatch(strip.innerHTML,/871,320|574,795|882,321|600,001/);
 assert.match(strip['aria-label'],/Smarty rank 3 Currently Top 30/);
});
test('fresh and old status not conflated',()=>{
 const {run}=fixtures();
 assert.match(run('tocStripMarkup()'),/Last recorded Top 30/);
 assert.doesNotMatch(run('tocStripMarkup()'),/Currently Top 30/);
 const f=fixtures('2026-12-29T19:00:00Z',{synced:true,failure:true});
 assert.match(f.run('tocStripMarkup()'),/Last recorded Top 30/);
});
test('Compare has official annual and all-time totals once, with rank and venue',()=>{
 const {run}=fixtures('2026-12-29T19:00:00Z',{synced:true});
 const html=run('tocCompareMarkup()');
 for(const token of ['Watford','2026 season','spring 2027','871,320','574,795','882,321','600,001','#3','#7']){
  assert.ok(html.includes(token),token);
 }
 assert.equal((html.match(/Annual points/g)||[]).length,2);
 assert.equal((html.match(/All-time points/g)||[]).length,2);
 assert.doesNotMatch(source,/compareLine\('Annual venue rank'|compareLine\('All-time score'|tocMarkup\(i\)/);
});
test('strip hidden on Compare and Badges, present on both day-to-day tabs',()=>{
 const {run,strip}=fixtures();for(const [v,hidden] of [['levels',false],['next',false],['compare',true],['badges',true]]){
  run('view='+JSON.stringify(v)+';renderTOCStrip()');assert.equal(strip.hidden,hidden,v);
 }
});
test('January archive clearly unverified and new season uses reset data',()=>{
 const {run}=fixtures('2027-01-01T11:00:00Z',{reset:true});
 const html=run('tocCompareMarkup()');
 assert.match(html,/2027 season/);assert.match(html,/spring 2028/);assert.match(html,/Not ranked yet/);assert.match(html,/Outside Top 30/);assert.match(html,/5,000/);
 assert.match(html,/2026 season/);assert.match(html,/Final year-end result not verified/);assert.match(html,/Last recorded Top 30/);assert.doesNotMatch(html,/Qualified/);
});
test('ambiguous annual rollover does not imply zero or current Top 30',()=>{
 const {run}=fixtures('2027-01-01T11:00:00Z',{ambiguous:true});
 const html=run('tocCompareMarkup()'),strip=run('tocStripMarkup()');
 assert.match(strip,/Reset not confirmed/);assert.doesNotMatch(strip,/Currently Top 30/);
 assert.match(html,/Final year-end result not verified/);assert.match(html,/2026 season/);
 assert.doesNotMatch(html,/Currently Top 30/);
});
