const API='https://script.google.com/macros/s/AKfycbyQ4AOFxA4E0I0Z6fySQqFduGq3LyVBtzsiPUPj31vOUAxknI8prNi8VfCq2aTTLK6t/exec';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=JSON.parse(localStorage.getItem('sib')||'null'),code=localStorage.getItem('sib_code'),offline=false,help=false,fresh=false,busy=false;
const ic=(n,s=22)=>`<svg class="i" width="${s}" height="${s}" aria-hidden="true"><use href="#${n}"/></svg>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),3000)};
let inflight=0;const ld=d=>{inflight+=d;$('#ld').classList.toggle('on',inflight>0)};
async function api(action,p={}){ld(1);try{const r=await fetch(API,{method:'POST',body:JSON.stringify({action,code,...p})});const j=await r.json();if(!j.ok)throw j.error;return j.data}finally{ld(-1)}}
async function load(){if(!code)return;try{D=await api('bootstrap');localStorage.setItem('sib',JSON.stringify(D));offline=false}catch(e){offline=true}}
async function act(a,p,ok){if(offline)return toast('You are offline');try{const r=await api(a,p);await load();if(ok)toast(ok);render();return r??true}catch(e){toast(e)}}
// ---- helpers
const st=a=>new Date(a.date+'T'+a.time),en=a=>new Date(+st(a)+a.duration*6e4),fd=a=>isNaN(st(a))?esc(a.date):st(a).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),
venue=a=>D.venues.find(v=>v.venue_id==a.venue_id)||{},cap=a=>Number(a.capacity_override)||Number(venue(a).capacity)||10,
regs=a=>D.regs.filter(r=>r.activity_id==a.activity_id&&r.status=='active').sort((x,y)=>x.created_at<y.created_at?-1:1),
nm=id=>(D.members.find(m=>m.player_id==id)||{}).name||'?',rn=r=>r.guest_name?`${esc(r.guest_name)} <span class="m">+1 of ${esc(nm(r.player_id))}</span>`:esc(nm(r.player_id)),
state=a=>a.status!='cancelled'&&en(a)<new Date()?'finished':a.status,gname=id=>(D.groups.find(g=>g.group_id==id)||{}).name,
mine=a=>regs(a).findIndex(r=>r.player_id==D.player.player_id&&!r.guest_name),
stats=()=>pstats(D.player.player_id);
const upcoming=()=>D.activities.filter(a=>a.status!='cancelled'&&en(a)>new Date()).sort((a,b)=>st(a)-st(b));
// ---- views
const topBars=()=>`<div class="row top"><div class="brand"><span class="flag"><i style="background:#c81f28"></i><i style="background:#fff"></i><i style="background:#41704c"></i></span>Sport in Budapest</div>
<div class="row"><button class="ib" data-a="help" aria-label="Help">${ic('help')}</button><button class="ib av" data-a="go" data-id="#/me" aria-label="Profile">${esc(D.player.name[0].toUpperCase())}</button></div></div>`;
const back=h=>`<button class="ib" data-a="go" data-id="${h}" aria-label="Back" style="margin-bottom:8px">${ic('back')}</button>`;
function card(a){const n=Math.min(regs(a).length,cap(a)),s=state(a);
 return `<div class="card lnk" data-a="go" data-id="#/a/${a.activity_id}"><div class="row"><span class="m" style="font-weight:700">${esc(a.sport)} · ${esc(gname(a.group_id))}</span><span class="chip ${s}">${s}</span></div>
 <div class="t2">${esc(venue(a).name)}</div><div class="m ir2">${ic('cal',14)}${fd(a)}${ic('clock',14)}${esc(a.time)} · ${a.duration} min</div>
 <div class="row m" style="margin-top:8px"><b class="ir2">${ic('users',14)}${n} / ${cap(a)}</b><span>${n<cap(a)?cap(a)-n+' more needed':'Full'}</span></div><div class="bar"><b style="width:${100*n/cap(a)}%"></b></div></div>`}
function slide(a){const R=regs(a),c=cap(a),n=Math.min(R.length,c);
 return `<div class="slide dark"><div class="row"><span class="k">${esc(a.sport)} · ${esc(gname(a.group_id))}</span><span class="chip ${state(a)}">${state(a)}</span></div><div class="t lnk" data-a="go" data-id="#/a/${a.activity_id}">${esc(venue(a).name)}</div>
 <div class="m ir2">${ic('cal',14)}${fd(a)}${ic('clock',14)}${esc(a.time)} · ${a.duration} min</div>
 <div class="row m" style="margin-top:12px"><b>${n} / ${c} confirmed</b><span>${n<c?c-n+' more needed':'Full'}</span></div><div class="bar"><b style="width:${100*n/c}%"></b></div>
 <div class="row" style="margin-top:10px"><div class="avs">${R.slice(0,5).map(r=>`<span>${esc((r.guest_name||nm(r.player_id)||'?')[0]).toUpperCase()}</span>`).join('')}${R.length>5?`<span>+${R.length-5}</span>`:''}</div><button class="btn w" data-a="reg" data-id="${a.activity_id}">${n<c?"I'm in":'Join waiting list'}</button></div></div>`}
function welcome(){if(fresh)return`<h1>Your code</h1><p class="m">This code identifies you on any phone. Keep it safe: it is the only way to get your groups back.</p><div class="code">${code}</div>
<div class="col"><button class="btn o" data-a="copy" data-id="${code}">${ic('copy',18)} Copy code</button><button class="btn r b" data-a="cont">Continue</button></div>`;
 return`<h1>Sport in Budapest</h1><div class="col"><label for="nm">First and last name, or a nickname</label><input id="nm" maxlength="40" autocomplete="off"><button class="btn r b" data-a="signup">Create my profile</button>
 <h2>Already have a code?</h2><input id="lc" placeholder="Your code" autocapitalize="characters"><button class="btn o b" data-a="login">Log in</button></div>`}
function home(){const now=new Date(),s=stats(),J=upcoming().filter(a=>mine(a)<0&&/^(proposed|confirmed|booked)$/.test(a.status)),up=a=>en(a)>now;
 const L=D.activities.slice().sort((a,b)=>up(a)==up(b)?(up(a)?st(a)-st(b):st(b)-st(a)):(up(a)?-1:1)).filter(a=>flt=='all'||state(a)==flt).slice(0,40);
 return topBars()+(J.length?`<div class="car" aria-label="Matches you can join">${J.map(slide).join('')}</div>`:`<div class="card"><b>No match to join right now</b><p class="m">Propose one to your group.</p></div>`)+
 `<button class="cta row" data-a="go" data-id="#/new"><span><b>Propose a match</b><span>Pick a field, set a time, share the link</span></span><span class="ib">${ic('arrow',20)}</span></button>
 <div class="tiles"><div><b>${ic('act',20)}${s.pl}</b><div class="m">Matches played</div></div><div class="dk"><b>${ic('shield',20)}${s.rel==null?'–':s.rel+'%'}</b><div class="m">Reliability</div></div></div>
 <h2>All matches</h2><div class="chips">${['all','proposed','confirmed','booked','finished','cancelled'].map(f=>`<button class="fc ${flt==f?'on':''}" data-a="flt" data-id="${f}">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div>
 <div class="list">${L.map(card).join('')||'<p class="m">No match.</p>'}</div>`}
function groups(){return topBars()+`<div class="row"><h1>Groups</h1><div class="row"><button class="ib" data-a="mod" data-id="group" aria-label="Create a group">${ic('plus')}</button><button class="ib" data-a="mod" data-id="join" aria-label="Join a group">${ic('joingrp')}</button></div></div>
 <div class="list">${D.groups.map(g=>`<div class="card lnk row" data-a="go" data-id="#/g/${g.group_id}"><b>${esc(g.name)}</b><span class="m">${D.members.filter(m=>m.group_id==g.group_id).length} players</span></div>`).join('')||'<p class="m">No group yet. Create one or join with an invite code.</p>'}</div>`}
function group(id){const g=D.groups.find(g=>g.group_id==id);if(!g)return topBars()+back('#/groups')+'<p>Group not found.</p>';const link=location.origin+location.pathname+'#/join/'+g.invite_code;
 return topBars()+back('#/groups')+`<h1>${esc(g.name)}</h1><div class="card"><div class="m">Invite code</div><div class="row"><b style="font-size:22px;letter-spacing:.1em">${g.invite_code}</b><button class="btn sm o" data-a="copy" data-id="${esc(link)}">${ic('copy',16)} Copy link</button></div></div>
 <div class="row"><h2>Players (${D.members.filter(m=>m.group_id==id).length})</h2><button class="btn sm o" data-a="go" data-id="#/p/${id}">Stats</button></div><p class="m">${D.members.filter(m=>m.group_id==id).map(m=>esc(m.name)).join(', ')}</p>
 <div class="row"><h2>Fields</h2><button class="ib" data-a="mod" data-id="field" data-g="${id}" aria-label="Add a field">${ic('plus')}</button></div>
 <div class="list">${D.venues.filter(v=>v.group_id==id).map(v=>`<div class="card"><div class="row"><b>${esc(v.name)}</b><span class="row" style="gap:6px"><button class="ib sm2" data-a="mod" data-id="field" data-g="${id}" data-v="${v.venue_id}" aria-label="Edit field">${ic('pencil',16)}</button><button class="ib sm2" data-a="dv" data-id="${v.venue_id}" aria-label="Delete field">${ic('trash',16)}</button></span></div>
 <div class="m ir2">${ic('act',14)}${esc(v.sport)} · ${v.capacity} players</div>${v.address?`<div class="m ir2">${ic('pin',14)}${esc(v.address)}</div>`:''}${okUrl(v.url)?`<a class="m ir2" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${ic('link',14)}Club website</a>`:''}</div>`).join('')||'<p class="m">No field yet. Add one with the + button.</p>'}</div>
 <h2>Matches</h2><div class="list">${D.activities.filter(a=>a.group_id==id).sort((a,b)=>st(b)-st(a)).slice(0,15).map(card).join('')}</div>`}
function newAct(){const o=D.groups.map(g=>`<option value="${g.group_id}">${esc(g.name)}</option>`).join('');
 return topBars()+back('#/')+`<h1>New match</h1>${D.groups.length?`<div class="col"><label for="ng">Group</label><select id="ng" data-a="ngc">${o}</select><label for="nv">Field</label><select id="nv"></select>
 <label for="nd">Date</label><input id="nd" type="date" value="${pre||''}"><label for="nt">Time</label><input id="nt" type="time" value="20:00"><label for="nu">Duration (minutes)</label><input id="nu" type="number" value="90">
 <label for="ns">Note (optional)</label><input id="ns" maxlength="200"><button class="btn r b" data-a="ca">Create match</button></div>`:'<p>Create or join a group first.</p>'}`}
function activity(id){const a=D.activities.find(a=>a.activity_id==id);if(!a)return topBars()+back('#/')+'<p>Match not found. Join its group with an invite link first.</p>';
 const R=regs(a),c=cap(a),s=state(a),v=venue(a),p=Number(a.price_total),n=Math.min(R.length,c),pp=p&&n?Math.round(p/n):0,paid=R.slice(0,c).filter(r=>r.paid=='1').length,i=mine(a);
 return topBars()+back('#/g/'+a.group_id)+`<div class="dark"><div class="row"><span class="k">${esc(a.sport)} · ${esc(gname(a.group_id))}</span><span class="chip ${s}">${s}</span></div><div class="t">${esc(v.name)}</div>
 ${ir('cal',fd(a))}${ir('clock',esc(a.time)+' · '+a.duration+' min')}${v.address?ir('pin',`<a class="ml" href="${esc(mapUrl(v.address))}" target="_blank" rel="noopener noreferrer">${esc(v.address)}</a>`):''}${okUrl(v.url)?ir('link',`<a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">Club website</a>`):''}${p?ir('cash',n?pp.toLocaleString('en-GB')+' Ft / player':p.toLocaleString('en-GB')+' Ft total'):''}${a.description?ir('info',esc(a.description)):''}
 <div class="row m" style="margin-top:14px"><b>${n} / ${c} confirmed</b><span>${n<c?c-n+' more needed':'Full'}</span></div><div class="bar"><b style="width:${100*n/c}%"></b></div>${pp?`<div class="row m"><span>Paid</span><b>${paid} / ${n}</b></div>`:''}</div>
 <button class="btn r b" style="margin-top:12px" data-a="share" data-id="${id}">${ic('share',18)} Share this match</button>
 ${/cancelled|finished/.test(s)?'':`<div class="col" style="margin-top:12px">${i>=0?`<button class="btn o b" data-a="wd" data-id="${R[i].reg_id}">Withdraw${st(a)-new Date()<864e5?' (counts as late)':''}</button>`:`<button class="btn r b" data-a="reg" data-id="${id}">I'm in</button>`}
 <div class="row"><input id="gst" placeholder="+1 name" maxlength="40"><button class="btn sm" style="flex:none" data-a="guest" data-id="${id}">Add +1</button></div></div>`}
 <h2>Players</h2><div>${roster(a)}</div>
 <h2>Organiser</h2><div class="col card"><button class="btn o b" data-a="mod" data-id="editact" data-v="${id}">${ic('pencil',16)} Edit match details</button><label for="pr">Total paid for the field (Ft)</label><input id="pr" type="number" value="${esc(a.price_total)}"><label for="cp">Capacity for this match</label><input id="cp" type="number" value="${c}">
 <button class="btn b" data-a="save" data-id="${id}">Save</button><div class="row"><button class="btn sm r" data-a="stt" data-id="${id}" data-v="booked">Mark booked</button><button class="btn sm o" data-a="stt" data-id="${id}" data-v="${a.status=='cancelled'?'proposed':'cancelled'}">${a.status=='cancelled'?'Reopen':'Cancel match'}</button></div></div>
 <div class="row" style="margin-top:12px"><button class="btn o sm" data-a="ics" data-id="${id}">${ic('cal',16)} Add to calendar</button><button class="btn o sm" data-a="img" data-id="${id}">${ic('dl',16)} Export image</button></div><button class="btn o b" style="margin-top:12px" data-a="copy" data-id="${esc(location.origin+location.pathname+'#/join/'+(D.groups.find(g=>g.group_id==a.group_id)||{}).invite_code+'/'+id)}">${ic('copy',16)} Copy link</button>${updInfo(a)}`}
function profile(){const s=stats();return topBars()+`<div class="row"><h1>${esc(D.player.name)}</h1><button class="ib" data-a="mod" data-id="rename" aria-label="Edit name">${ic('pencil')}</button></div><div class="dark"><div class="tiles" style="color:#fff"><div style="background:none;padding:0"><b>${s.pl}</b><div class="m">Played</div></div><div style="background:none;padding:0"><b>${s.rel==null?'–':s.rel+'%'}</b><div class="m">Reliability</div></div><div style="background:none;padding:0"><b>${s.late}</b><div class="m">Late withdrawals</div></div></div></div>
 <h2>My code</h2><div class="code">${code}</div><div class="col"><button class="btn o b" data-a="copy" data-id="${code}">${ic('copy',16)} Copy code</button><button class="btn o b" data-a="help">${ic('help',18)} How it works</button><button class="btn o b" data-a="logout">Log out</button></div>`}
const helpSheet=()=>`<div class="sheet" data-a="help"><div data-a="stop"><div class="row"><h2 style="margin:0">How it works</h2><button class="ib" data-a="help" aria-label="Close">${ic('x')}</button></div><button class="btn o b" style="margin:12px 0" data-a="wel">Read the welcome message again</button><ol>
<li>Install the app: on iPhone, Share then Add to Home Screen; on Android, menu then Install app.</li><li>Your code (in Profile) restores your account on another phone.</li><li>Join a group with its invite link or code, or create your own.</li>
<li>Tap I'm in on a match. Spots follow arrival order; extra players wait for a withdrawal.</li><li>At the minimum number of players, the match turns confirmed. The organiser then books the field and enters the price.</li>
<li>Withdrawing less than 24 h before kick-off counts as a late withdrawal in your reliability score.</li><li>Anyone can edit or cancel a match: it runs on trust.</li></ol></div></div>`;

const pstats=(p,g)=>{let pl=0,late=0,tot=0,w=[0,0,0,0];const now=new Date();
 D.regs.forEach(r=>{if(r.player_id!=p||r.guest_name)return;const a=D.activities.find(x=>x.activity_id==r.activity_id);if(!a||(g&&a.group_id!=g))return;
  if(r.status=='withdrawn'&&r.late=='1')late++;
  if(r.status=='active'&&state(a)=='finished'&&regs(a).indexOf(r)<cap(a)){pl++;const d=Math.floor((now-st(a))/6048e5);if(d>=0&&d<4)w[d]++}});
 D.activities.forEach(a=>{if((!g||a.group_id==g)&&state(a)=='finished'&&now-st(a)<2419e6)tot++});
 return{pl,late,w,tot,m30:w[0]+w[1]+w[2]+w[3],rel:pl+late?Math.round(100*pl/(pl+late)):null}};
let cm=new Date(),cd=null,pre=null,imgUrl=null,imgBlob=null;cm.setDate(1);
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
function calendar(){const y=cm.getFullYear(),m=cm.getMonth(),off=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate(),td=iso(new Date());let c='<i></i>'.repeat(off);
 for(let d=1;d<=n;d++){const k=iso(new Date(y,m,d)),q=D.activities.filter(a=>a.date==k&&a.status!='cancelled').length;
  c+=`<button class="day ${k==cd?'sel':''} ${k==td?'td':''}" data-a="cday" data-id="${k}" aria-label="${k}">${d}<b>${'•'.repeat(Math.min(q,3))}</b></button>`}
 const L=cd?D.activities.filter(a=>a.date==cd&&a.status!='cancelled').sort((a,b)=>a.time<b.time?-1:1):[];
 return topBars()+`<h1>Calendar</h1><div class="row"><button class="ib" data-a="cmo" data-id="-1" aria-label="Previous month">${ic('back')}</button><b>${cm.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button class="ib" data-a="cmo" data-id="1" aria-label="Next month">${ic('arrow')}</button></div>
 <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span>${d}</span>`).join('')}${c}</div>
 ${cd?`<h2>${new Date(cd+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}</h2><div class="list">${L.map(a=>card(a)).join('')||`<p class="m">No match this day.</p><button class="btn r b" data-a="newon">Propose a match this day</button>`}</div>`:''}`}
function players(g){const G=D.groups.find(x=>x.group_id==g);if(!G)return topBars()+back('#/groups')+'<p>Group not found.</p>';
 const L=D.members.filter(m=>m.group_id==g).map(m=>({m,s:pstats(m.player_id,g)})).sort((a,b)=>b.s.pl-a.s.pl||(a.m.name>b.m.name?1:-1));
 return topBars()+back('#/g/'+g)+`<h1>Players</h1><p class="m">${esc(G.name)} · from finished matches</p><div class="list">${L.map(({m,s})=>`<div class="card"><div class="row"><span class="row"><span class="ib av" style="width:36px;height:36px;font-size:15px">${esc((m.name||'?')[0]).toUpperCase()}</span><b>${esc(m.name)}</b></span><span class="chip ${s.rel==null?'':s.rel>=80?'confirmed':'proposed'}">${s.rel==null?'New':s.rel+'% reliable'}</span></div>
 <div class="row m" style="margin-top:8px"><span>${s.pl} played · ${s.late} late withdrawals</span><span>Last 4 weeks: ${s.m30}/${s.tot}</span></div><div class="wk" aria-label="Matches played per week, oldest first">${s.w.slice().reverse().map(n=>`<i style="height:${Math.min(6+n*10,44)}px"></i>`).join('')}</div></div>`).join('')}</div>`}
function ics(a){if(isNaN(st(a)))return toast('Invalid match date');const f=d=>d.getFullYear()+p2(d.getMonth()+1)+p2(d.getDate())+'T'+p2(d.getHours())+p2(d.getMinutes())+'00',e=t=>String(t||'').replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),fold=l=>l.replace(/(.{70})(?=.)/g,'$1\r\n ');
 const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sport in Budapest//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+a.activity_id+'@sport-in-budapest','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+f(st(a)),'DTEND:'+f(en(a)),
 'SUMMARY:'+e(a.sport+' - '+venue(a).name),'LOCATION:'+e(venue(a).address||venue(a).name),'DESCRIPTION:'+e(gname(a.group_id)+(a.description?'\n'+a.description:'')+'\n'+location.href),'END:VEVENT','END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
 const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([t],{type:'text/calendar;charset=utf-8'}));l.download='match-'+a.date+'.ics';document.body.appendChild(l);l.click();l.remove()}
function img(a){const R=regs(a),c=cap(a),L=R.slice(0,18),W=1080,H=560+L.length*62+(R.length>18?60:0),cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 x.fillStyle='#0d0d0d';x.fillRect(0,0,W,H);['#c81f28','#ffffff','#41704c'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(i*360,0,360,14)});
 const T=(s,px,y,col,w=600,al='left',xx=70)=>{x.font=`${w} ${px}px "Inter Tight",system-ui,sans-serif`;x.fillStyle=col;x.textAlign=al;x.fillText(s,al=='right'?W-70:xx,y)},p=Number(a.price_total),n=Math.min(R.length,c);
 T((a.sport+' · '+gname(a.group_id)).toUpperCase(),30,90,'#ff6b72',700);T(venue(a).name,70,175,'#fff',700);T(fd(a)+' · '+a.time+' · '+a.duration+' min',36,235,'#a8a8a8');
 if(venue(a).address)T(venue(a).address,28,282,'#a8a8a8');
 T(n+' / '+c+' confirmed',34,360,'#fff',700);T(p&&n?Math.round(p/n).toLocaleString('en-GB')+' Ft / player':'',30,360,'#a8a8a8',600,'right');
 x.fillStyle='#2a2a2a';x.fillRect(70,385,940,16);x.fillStyle='#c81f28';x.fillRect(70,385,940*n/c,16);
 L.forEach((r,i)=>{const y=480+i*62,wt=i>=c;T((i+1)+'.',32,y,'#777');T((r.guest_name?r.guest_name+' (+1 of '+nm(r.player_id)+')':nm(r.player_id)).slice(0,38)+(wt?' · waiting':''),34,y,wt?'#777':'#fff',500,'left',130);
  if(p&&!wt)T(r.paid=='1'?'Paid':'',28,y,'#7fc08e',700,'right')});
 if(R.length>18)T('+ '+(R.length-18)+' more',30,480+18*62,'#a8a8a8');
 T('Updated '+new Date().toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),26,H-36,'#777');
 cv.toBlob(b=>{imgBlob=b;imgUrl=URL.createObjectURL(b);render()})}
const imgSheet=()=>`<div class="sheet" data-a="closeimg"><div data-a="stop"><div class="row"><h2 style="margin:0">Match image</h2><button class="ib" data-a="closeimg" aria-label="Close">${ic('x')}</button></div><img src="${imgUrl}" alt="Match summary" style="width:100%;border-radius:14px;margin:12px 0"><div class="col"><a class="btn r b" download="match.png" href="${imgUrl}">Download image</a>${navigator.canShare?'<button class="btn o b" data-a="shimg">Share</button>':''}</div></div></div>`;
let modal=null,flt='all';
const ir=(i,h)=>`<div class="ir">${ic(i,18)}<span>${h}</span></div>`,okUrl=u=>/^https?:\/\//i.test(u||'');
const editForm=m=>{if(m.t!='editact')return '';const a=D.activities.find(x=>x.activity_id==m.v);if(!a)return '';
 return `<h2>Edit match</h2><div class="col"><label for="ef">Field</label><select id="ef">${D.venues.filter(f=>f.group_id==a.group_id).map(f=>`<option value="${f.venue_id}"${f.venue_id==a.venue_id?' selected':''}>${esc(f.name)} (${f.capacity})</option>`).join('')}</select>
 <label for="ed">Date</label><input id="ed" type="date" value="${esc(a.date)}"><label for="et">Time</label><input id="et" type="time" value="${esc(a.time)}"><label for="eu">Duration (minutes)</label><input id="eu" type="number" min="15" value="${esc(a.duration)}">
 <label for="es">Note (optional)</label><input id="es" maxlength="200" value="${esc(a.description)}"><button class="btn r b" data-a="sa" data-id="${a.activity_id}">Save</button></div>`};
const mSheet=()=>modal.t=='welcome'?wSheet():mSheet0();
const mSheet0=()=>{const m=modal,f=m.t=='field'&&m.v?D.venues.find(x=>x.venue_id==m.v):null,I=(id,ph,val,ty='text')=>`<input id="${id}" type="${ty}" placeholder="${ph}" aria-label="${ph}" value="${esc(val)}" maxlength="120">`;
 const b={group:`<h2>Create a group</h2><div class="col">${I('gn','Group name','')}<button class="btn r b" data-a="cg">Create</button></div>`,
 join:`<h2>Join a group</h2><div class="col">${I('jc','Invite code','')}<button class="btn r b" data-a="jg">Join</button></div>`,
 rename:`<h2>Your name</h2><p class="m">First and last name, or a nickname.</p><div class="col">${I('rn','Name or nickname',D.player.name)}<button class="btn r b" data-a="rnm">Save</button></div>`,
 field:`<h2>${f?'Edit field':'Add a field'}</h2><div class="col">${I('vn','Field name',f&&f.name)}${I('vs','Sport (e.g. Football)',f&&f.sport)}${I('vc','Capacity (players)',f&&f.capacity,'number')}${I('va','Address (optional)',f&&f.address)}${I('vu','Club website (optional)',f&&f.url,'url')}<button class="btn r b" data-a="sv" data-id="${esc(m.g)}" data-v="${f?f.venue_id:''}">${f?'Save':'Add field'}</button></div>`,editact:editForm(m)}[m.t];
 return `<div class="sheet" data-a="cmod"><div data-a="stop"><div class="row"><span></span><button class="ib" data-a="cmod" aria-label="Close">${ic('x')}</button></div>${b}</div></div>`};
async function share(a){const v=venue(a),R=regs(a),c=cap(a),n=Math.min(R.length,c),g=D.groups.find(x=>x.group_id==a.group_id),pp=Number(a.price_total)&&n?Math.round(a.price_total/n):0;
 const text=`${a.sport} · ${g.name}\n${fd(a)}, ${a.time} (${a.duration} min)\n${v.name}${v.address?', '+v.address:''}\nJoin: ${location.origin+location.pathname}#/join/${g.invite_code}/${a.activity_id}`;
 try{if(navigator.share)await navigator.share({title:a.sport+' - '+v.name,text});else{await navigator.clipboard.writeText(text);toast('Copied to clipboard')}}catch(x){}}
const roster=a=>{let k=0;const all=D.regs.filter(r=>r.activity_id==a.activity_id).sort((x,y)=>x.created_at<y.created_at?-1:1);
 return all.map(r=>{if(r.status!='active')return `<div class="pl row gone"><span>${rn(r)} <span class="m">· withdrew${r.late=='1'?' late':''}</span></span></div>`;const w=k++>=cap(a);
  return `<div class="pl row ${w?'w':''}"><span>${k}. ${rn(r)}${w?' <span class="m">· waiting list</span>':''}</span><span>${a.price_total&&!w?`<button class="${r.paid=='1'?'paid':'m'}" data-a="paid" data-id="${r.reg_id}" data-v="${r.paid=='1'?0:1}">${r.paid=='1'?'Paid':'Mark paid'}</button> `:''}<button data-a="wd" data-id="${r.reg_id}" aria-label="Remove">${ic('x',16)}</button></span></div>`}).join('')||'<p class="m">Nobody yet.</p>'};
const mapUrl=q=>{const e=encodeURIComponent(q),u=navigator.userAgent||'';return /iPhone|iPad|iPod/.test(u)?'https://maps.apple.com/?q='+e:/Android/.test(u)?'geo:0,0?q='+e:'https://www.google.com/maps/search/?api=1&query='+e};
const updInfo=a=>{const d=new Date(a.updated_at||a.created_at);return isNaN(d)?'':`<p class="m upd">Last updated ${d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}, ${d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</p>`};
const paras=t=>(Array.isArray(t)?t.join('\n\n'):String(t||'')).replace(/<\/?p>/gi,'\n\n').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean).map(x=>`<p class="wi">${esc(x).replace(/\n/g,'<br>')}</p>`).join('');
const wSheet=()=>`<div class="sheet" data-a="cmod"><div data-a="stop" class="wide"><div class="row"><span></span><button class="ib" data-a="cmod" aria-label="Close">${ic('x')}</button></div>
 <h2>${esc(WELCOME.title)}</h2>${paras(WELCOME.intro)}${(WELCOME.points||[]).map(p=>`<div class="wp">${ic(p.icon||'info',22)}<div><b>${esc(p.title)}</b><div class="m">${esc(p.text)}</div></div></div>`).join('')}
 <button class="btn r b" style="margin-top:8px" data-a="cmod">${esc(WELCOME.button||'OK')}</button></div></div>`;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
function maybeWelcome(){try{const t=today(),k='sib_w'+(WELCOME.version||1),f=localStorage.getItem(k+'_first')||t;localStorage.setItem(k+'_first',f);
 const d=Math.round((new Date(t+'T12:00')-new Date(f+'T12:00'))/864e5);
 if(d<(WELCOME.days||5)&&localStorage.getItem(k+'_last')!=t){localStorage.setItem(k+'_last',t);modal={t:'welcome'};render()}}catch(e){}}
// ---- render & events
function render(){const [r,id]=location.hash.slice(2).split('/'),n=$('#nav');
 if(code&&!D){$('#app').innerHTML='<p class="m" style="padding:60px 0;text-align:center">Loading your matches…</p>'+(modal?mSheet():'');n.innerHTML='';return}
 if(!code||!D){$('#app').innerHTML=welcome()+(modal?mSheet():'');n.innerHTML='';return}
 const v={'':home,groups,g:group,a:activity,new:newAct,me:profile,cal:calendar,p:players}[r]||home;
 $('#app').innerHTML=(offline?'<p class="off">Offline: showing saved data</p>':'')+v(id)+(help?helpSheet():'')+(imgUrl?imgSheet():'')+(modal?mSheet():'');
 const b=(h,i,l,on)=>`<button data-a="go" data-id="${h}" class="${on?'on':''}">${ic(i)}${l}</button>`;
 n.innerHTML=b('#/','home','Home',!r)+b('#/groups','users','Groups',/^(groups|g|p)$/.test(r))+`<button class="plus" data-a="go" data-id="#/new" aria-label="New match" style="display:flex;align-items:center;justify-content:center">${ic('plus',24)}</button>`+b('#/cal','cal','Calendar',r=='cal')+b('#/me','user','Profile',r=='me');
 if(r=='new')ngc()}
function ngc(){const g=$('#ng');if(g)$('#nv').innerHTML=D.venues.filter(v=>v.group_id==g.value).map(v=>`<option value="${v.venue_id}">${esc(v.name)} (${v.capacity})</option>`).join('')||'<option value="">Add a field in the group first</option>'}
const val=i=>($(i)||{}).value||'';
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t||busy)return;const {a,id,v,g}=t.dataset;if(a=='stop'||(t.classList.contains('sheet')&&e.target!==t))return;
 if(a=='go'){location.hash=id;return}if(a=='help'){help=!help;render();return}
 if(a=='wel'){help=false;modal={t:'welcome'};render();return}if(a=='flt'){flt=id;render();return}if(a=='mod'){modal={t:id,v,g};render();return}if(a=='cmod'){modal=null;render();return}if(a=='share'){share(D.activities.find(x=>x.activity_id==id));return}
 if(a=='cmo'){cm.setMonth(cm.getMonth()+Number(id));render();return}if(a=='cday'){cd=id;render();return}if(a=='newon'){pre=cd;location.hash='#/new';return}
 if(a=='ics'){ics(D.activities.find(x=>x.activity_id==id));return}if(a=='img'){img(D.activities.find(x=>x.activity_id==id));return}
 if(a=='closeimg'){imgUrl=null;render();return}if(a=='shimg'){try{await navigator.share({files:[new File([imgBlob],'match.png',{type:'image/png'})]})}catch(x){}return}
 busy=true;try{
 if(a=='copy'){await navigator.clipboard.writeText(id);toast('Copied')}
 else if(a=='signup'){code=(await api('signup',{name:val('#nm')})).code;localStorage.setItem('sib_code',code);await load();fresh=true;render()}
 else if(a=='login'){code=val('#lc').trim().toUpperCase();try{await api('bootstrap');localStorage.setItem('sib_code',code);await load();await pend();render()}catch(x){code=null;toast('Unknown code')}}
 else if(a=='cont'){fresh=false;await pend();render()}
 else if(a=='logout'){if(confirm('Log out? Keep your code safe.')){localStorage.removeItem('sib');localStorage.removeItem('sib_code');code=D=null;render()}}
 else if(a=='cg'){const r=await act('createGroup',{name:val('#gn')},'Group created');if(r){modal=null;location.hash='#/g/'+r.group_id}}
 else if(a=='jg'){const r=await act('joinGroup',{invite:val('#jc')},'Joined');if(r){modal=null;location.hash='#/g/'+r.group_id}}
 else if(a=='sv'){if(await act(v?'updateVenue':'addVenue',{group_id:id,venue_id:v,name:val('#vn'),sport:val('#vs'),capacity:val('#vc'),address:val('#va'),url:val('#vu')},'Field saved')){modal=null;render()}}
 else if(a=='sa'){if(await act('setActivity',{activity_id:id,fields:{venue_id:val('#ef'),date:val('#ed'),time:val('#et'),duration:val('#eu'),description:val('#es')}},'Match updated')){modal=null;render()}}
 else if(a=='dv'){if(confirm('Delete this field?'))await act('deleteVenue',{venue_id:id},'Field deleted')}
 else if(a=='rnm'){if(await act('renamePlayer',{name:val('#rn')},'Name updated')){modal=null;render()}}
 else if(a=='ca'){const r=await act('addActivity',{group_id:val('#ng'),venue_id:val('#nv'),date:val('#nd'),time:val('#nt'),duration:val('#nu'),description:val('#ns')},'Match created');if(r)location.hash='#/a/'+r.activity_id}
 else if(a=='reg')await act('register',{activity_id:id},"You're in");
 else if(a=='guest'){if(val('#gst').trim())await act('register',{activity_id:id,guest:val('#gst')},'+1 added')}
 else if(a=='wd')await act('withdraw',{reg_id:id},'Withdrawn');
 else if(a=='paid')await act('setPaid',{reg_id:id,paid:v=='1'});
 else if(a=='save')await act('setActivity',{activity_id:id,fields:{price_total:val('#pr'),capacity_override:val('#cp')}},'Saved');
 else if(a=='stt')await act('setActivity',{activity_id:id,fields:{status:v}},'Updated');
 }catch(x){toast(x)}busy=false});
document.addEventListener('change',e=>{if(e.target.id=='ng')ngc()});
async function pend(){const j=sessionStorage.getItem('sib_join'),to=sessionStorage.getItem('sib_to');if(j){sessionStorage.removeItem('sib_join');sessionStorage.removeItem('sib_to');const r=await act('joinGroup',{invite:j},'Joined');if(r)location.hash=to?'#/a/'+to:'#/g/'+r.group_id}}
addEventListener('hashchange',render);
(async()=>{const m=location.hash.match(/^#\/join\/(\w+)(?:\/(\w+))?/);if(m){sessionStorage.setItem('sib_join',m[1]);if(m[2])sessionStorage.setItem('sib_to',m[2]);location.hash='#/'}
 render();maybeWelcome();if(code){await load();await pend();render()}})();
