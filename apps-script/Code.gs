// Sport in Budapest API — bound to a Google Sheet. Run setup() once, then deploy as Web app.
const S={
Players:['player_id','code','name','created_at'],
Groups:['group_id','name','invite_code','created_by','created_at'],
Members:['group_id','player_id','joined_at'],
Venues:['venue_id','group_id','name','sport','address','capacity','url'],
Activities:['activity_id','group_id','venue_id','sport','status','date','time','duration','price_total','capacity_override','description','created_by','created_at','updated_at'],
Registrations:['reg_id','activity_id','player_id','guest_name','status','created_at','withdrawn_at','late','paid']};
const sh=n=>SpreadsheetApp.getActiveSpreadsheet().getSheetByName(n);
function setup(){Object.keys(S).forEach(n=>{const b=SpreadsheetApp.getActiveSpreadsheet();const s=b.getSheetByName(n)||b.insertSheet(n);s.getRange(1,1,s.getMaxRows(),S[n].length).setNumberFormat('@');s.getRange(1,1,1,S[n].length).setValues([S[n]]).setFontWeight('bold');s.setFrozenRows(1);});}
function hm(s){const m=String(s).match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([AP]M)?/i);if(!m)return '';let h=+m[1];if(m[3])h=h%12+(/p/i.test(m[3])?12:0);return ('0'+h).slice(-2)+':'+m[2];}
function rows(n){const rg=sh(n).getDataRange(),v=rg.getValues(),h=v.shift(),tz=SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();let dv=null;
 return v.map((r,i)=>{const o={_row:i+2};h.forEach((k,j)=>{let x=r[j];
  if(x instanceof Date){if(/_at$/.test(k))x=x.toISOString();else if(x.getFullYear()<1901){dv=dv||rg.getDisplayValues();x=hm(dv[i+1][j]);}else x=Utilities.formatDate(x,tz,'yyyy-MM-dd');}
  o[k]=String(x);});return o;});}
function add(n,o){const s=sh(n),g=s.getRange(s.getLastRow()+1,1,1,S[n].length);g.setNumberFormat('@');g.setValues([S[n].map(k=>o[k]===undefined?'':String(o[k]))]);return o;}
function upd(n,row,p){Object.keys(p).forEach(k=>{const c=sh(n).getRange(row,S[n].indexOf(k)+1);c.setNumberFormat('@');c.setValue(String(p[k]));});}
const uid=()=>Utilities.getUuid().slice(0,8),now=()=>new Date().toISOString();
function mkCode(n){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',h=Utilities.getUuid().replace(/-/g,'');let c='';for(let i=0;i<n;i++)c+=A[parseInt(h.substr(i*2,2),16)%32];return c;}
const out=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet(){return out({ok:true,data:'Sport in Budapest API'});}
function doPost(e){
 let r;try{r=JSON.parse(e.postData.contents);}catch(x){return out({ok:false,error:'Bad request'});}
 const f=A[r.action];if(!f)return out({ok:false,error:'Unknown action'});
 const w=!/^(bootstrap)$/.test(r.action),l=LockService.getScriptLock();
 try{if(w)l.waitLock(20000);return out({ok:true,data:f(r)});}catch(x){return out({ok:false,error:String(x.message||x)});}finally{if(w)try{l.releaseLock();}catch(_){}}
}
const clip=(s,n)=>String(s||'').trim().slice(0,n);
const cleanUrl=u=>{u=clip(u,200);if(!u)return '';if(!/^https?:\/\//i.test(u))u='https://'+u;return /^https?:\/\/[^\s]+\.[^\s]+$/i.test(u)?u:'';};
function me(r){const p=rows('Players').find(p=>p.code===String(r.code||'').toUpperCase());if(!p)throw 'Unknown code';return p;}
function member(p,gid){if(!rows('Members').some(m=>m.group_id===gid&&m.player_id===p.player_id))throw 'Not a member of this group';}
function need(a){const v=rows('Venues').find(v=>v.venue_id===a.venue_id);return Number(a.capacity_override)||Number(v&&v.capacity)||10;}
function active(aid){return rows('Registrations').filter(g=>g.activity_id===aid&&g.status==='active');}
function touch(a){upd('Activities',a._row,{updated_at:now()});}
function refresh(aid){const a=rows('Activities').find(a=>a.activity_id===aid);if(!a||!/^(proposed|confirmed)$/.test(a.status))return;
 const s=active(aid).length>=need(a)?'confirmed':'proposed';if(s!==a.status)upd('Activities',a._row,{status:s});}
const A={
signup(r){const n=clip(r.name,40);if(n.length<2)throw 'Enter a name or nickname';const p={player_id:uid(),code:mkCode(10),name:n,created_at:now()};add('Players',p);return {code:p.code};},
bootstrap(r){const p=me(r),gids=rows('Members').filter(m=>m.player_id===p.player_id).map(m=>m.group_id);
 const mem=rows('Members').filter(m=>gids.includes(m.group_id)),pl=rows('Players'),acts=rows('Activities').filter(a=>gids.includes(a.group_id)),ids=acts.map(a=>a.activity_id);
 const strip=o=>{delete o._row;return o;};
 return {player:{player_id:p.player_id,name:p.name,code:p.code},groups:rows('Groups').filter(g=>gids.includes(g.group_id)).map(strip),
 members:mem.map(m=>({group_id:m.group_id,player_id:m.player_id,name:(pl.find(x=>x.player_id===m.player_id)||{}).name})),
 venues:rows('Venues').filter(v=>gids.includes(v.group_id)).map(strip),activities:acts.map(strip),regs:rows('Registrations').filter(g=>ids.includes(g.activity_id)).map(strip)};},
createGroup(r){const p=me(r),g={group_id:uid(),name:clip(r.name,40),invite_code:mkCode(6),created_by:p.player_id,created_at:now()};if(!g.name)throw 'Group name required';
 add('Groups',g);add('Members',{group_id:g.group_id,player_id:p.player_id,joined_at:now()});return {group_id:g.group_id};},
joinGroup(r){const p=me(r),g=rows('Groups').find(g=>g.invite_code===String(r.invite||'').toUpperCase());if(!g)throw 'Invalid invite code';
 if(!rows('Members').some(m=>m.group_id===g.group_id&&m.player_id===p.player_id))add('Members',{group_id:g.group_id,player_id:p.player_id,joined_at:now()});return {group_id:g.group_id};},
addVenue(r){const p=me(r);member(p,r.group_id);const c=Number(r.capacity);if(!clip(r.name,60)||!(c>0))throw 'Name and capacity required';
 add('Venues',{venue_id:uid(),group_id:r.group_id,name:clip(r.name,60),sport:clip(r.sport,30),address:clip(r.address,120),capacity:c,url:cleanUrl(r.url)});},
updateVenue(r){const p=me(r),v=rows('Venues').find(v=>v.venue_id===r.venue_id);if(!v)throw 'Unknown field';member(p,v.group_id);const c=Number(r.capacity);if(!clip(r.name,60)||!(c>0))throw 'Name and capacity required';
 upd('Venues',v._row,{name:clip(r.name,60),sport:clip(r.sport,30),address:clip(r.address,120),capacity:c,url:cleanUrl(r.url)});},
deleteVenue(r){const p=me(r),v=rows('Venues').find(v=>v.venue_id===r.venue_id);if(!v)throw 'Unknown field';member(p,v.group_id);const n=rows('Activities').filter(a=>a.venue_id===v.venue_id).length;
 if(n)throw 'This field is used by '+n+' match(es): edit it instead';sh('Venues').deleteRow(v._row);},
renamePlayer(r){const p=me(r),n=clip(r.name,40);if(n.length<2)throw 'Enter a name or nickname';upd('Players',p._row,{name:n});},
addActivity(r){const p=me(r);member(p,r.group_id);if(!/^\d{4}-\d\d-\d\d$/.test(r.date)||!/^\d\d:\d\d$/.test(r.time))throw 'Date and time required';
 const v=rows('Venues').find(v=>v.venue_id===r.venue_id&&v.group_id===r.group_id);if(!v)throw 'Choose a field';
 const a={activity_id:uid(),group_id:r.group_id,venue_id:v.venue_id,sport:v.sport,status:'proposed',date:r.date,time:r.time,duration:Number(r.duration)||90,description:clip(r.description,200),created_by:p.player_id,created_at:now(),updated_at:now()};
 add('Activities',a);return {activity_id:a.activity_id};},
register(r){const p=me(r),a=rows('Activities').find(a=>a.activity_id===r.activity_id);if(!a)throw 'Unknown match';member(p,a.group_id);
 if(/^(cancelled|finished)$/.test(a.status))throw 'Registrations are closed';const guest=clip(r.guest,40);
 if(!guest&&active(a.activity_id).some(g=>g.player_id===p.player_id&&!g.guest_name))throw 'Already registered';
 add('Registrations',{reg_id:uid(),activity_id:a.activity_id,player_id:p.player_id,guest_name:guest,status:'active',created_at:now(),late:0,paid:0});touch(a);refresh(a.activity_id);},
withdraw(r){const p=me(r),g=rows('Registrations').find(g=>g.reg_id===r.reg_id&&g.status==='active');if(!g)throw 'Not found';
 const a=rows('Activities').find(a=>a.activity_id===g.activity_id);member(p,a.group_id);
 const late=new Date(a.date+'T'+a.time+':00')-new Date()<864e5?1:0;upd('Registrations',g._row,{status:'withdrawn',withdrawn_at:now(),late:late});touch(a);refresh(a.activity_id);},
setPaid(r){const p=me(r),g=rows('Registrations').find(g=>g.reg_id===r.reg_id);if(!g)throw 'Not found';
 const a=rows('Activities').find(a=>a.activity_id===g.activity_id);member(p,a.group_id);upd('Registrations',g._row,{paid:r.paid?1:0});touch(a);},
setActivity(r){const p=me(r),a=rows('Activities').find(a=>a.activity_id===r.activity_id);if(!a)throw 'Unknown match';member(p,a.group_id);
 const ok=['status','price_total','capacity_override','date','time','duration','description','venue_id'],f={};
 ok.forEach(k=>{if(r.fields&&k in r.fields)f[k]=r.fields[k];});
 if(f.status&&!/^(proposed|confirmed|booked|cancelled)$/.test(f.status))throw 'Bad status';
 if(('date' in f&&!/^\d{4}-\d\d-\d\d$/.test(f.date))||('time' in f&&!/^\d\d:\d\d$/.test(f.time)))throw 'Date and time required';
 if('duration' in f){f.duration=Number(f.duration);if(!(f.duration>0&&f.duration<=1440))throw 'Invalid duration';}
 if('description' in f)f.description=clip(f.description,200);
 if('venue_id' in f){const v=rows('Venues').find(v=>v.venue_id===f.venue_id&&v.group_id===a.group_id);if(!v)throw 'Choose a field';f.sport=v.sport;}
 f.updated_at=now();upd('Activities',a._row,f);refresh(a.activity_id);}
};
