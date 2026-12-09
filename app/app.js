const API='https://script.google.com/macros/s/AKfycbyQ4AOFxA4E0I0Z6fySQqFduGq3LyVBtzsiPUPj31vOUAxknI8prNi8VfCq2aTTLK6t/exec';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=JSON.parse(localStorage.getItem('sib')||'null'),code=localStorage.getItem('sib_code'),offline=false,help=false,fresh=false,busy=false;
const ic=(n,s=22)=>`<svg class="i" width="${s}" height="${s}" aria-hidden="true"><use href="#${n}"/></svg>`;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),3000)};
async function api(action,p={}){const r=await fetch(API,{method:'POST',body:JSON.stringify({action,code,...p})});const j=await r.json();if(!j.ok)throw j.error;return j.data}
async function load(){if(!code)return;try{D=await api('bootstrap');localStorage.setItem('sib',JSON.stringify(D));offline=false}catch(e){offline=true}}
async function act(a,p,ok){if(offline)return toast('You are offline');try{const r=await api(a,p);await load();if(ok)toast(ok);render();return r}catch(e){toast(e)}}
// ---- helpers
const st=a=>new Date(a.date+'T'+a.time),en=a=>new Date(+st(a)+a.duration*6e4),fd=a=>st(a).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),
venue=a=>D.venues.find(v=>v.venue_id==a.venue_id)||{},cap=a=>Number(a.capacity_override)||Number(venue(a).capacity)||10,
regs=a=>D.regs.filter(r=>r.activity_id==a.activity_id&&r.status=='active').sort((x,y)=>x.created_at<y.created_at?-1:1),
nm=id=>(D.members.find(m=>m.player_id==id)||{}).name||'?',rn=r=>r.guest_name?`${esc(r.guest_name)} <span class="m">+1 of ${esc(nm(r.player_id))}</span>`:esc(nm(r.player_id)),
state=a=>a.status!='cancelled'&&en(a)<new Date()?'finished':a.status,gname=id=>(D.groups.find(g=>g.group_id==id)||{}).name,
mine=a=>regs(a).findIndex(r=>r.player_id==D.player.player_id&&!r.guest_name),
stats=()=>{const p=D.player.player_id;let pl=0,late=0;D.regs.forEach(r=>{if(r.player_id!=p||r.guest_name)return;const a=D.activities.find(x=>x.activity_id==r.activity_id);if(!a)return;
 if(r.status=='withdrawn'&&r.late=='1')late++;if(r.status=='active'&&state(a)=='finished'&&regs(a).indexOf(r)<cap(a))pl++});
 return{pl,late,rel:pl+late?Math.round(100*pl/(pl+late)):null}};
const upcoming=()=>D.activities.filter(a=>a.status!='cancelled'&&en(a)>new Date()).sort((a,b)=>st(a)-st(b));
// ---- views
const top=()=>`<div class="row top"><div class="brand"><span class="flag"><i style="background:#c81f28"></i><i style="background:#fff"></i><i style="background:#41704c"></i></span>Sport in Budapest</div>
<div class="row"><button class="ib" data-a="help" aria-label="Help">${ic('help')}</button><button class="ib av" data-a="go" data-id="#/me" aria-label="Profile">${esc(D.player.name[0].toUpperCase())}</button></div></div>`;
const back=h=>`<button class="ib" data-a="go" data-id="${h}" aria-label="Back" style="margin-bottom:8px">${ic('back')}</button>`;
function card(a,dark){const n=Math.min(regs(a).length,cap(a)),s=state(a),mi=mine(a)>=0;
 return `<div class="${dark?'dark':'card'} lnk" ${dark?'':`data-a="go" data-id="#/a/${a.activity_id}"`}><div class="row"><span class="${dark?'k':'m'}" style="font-weight:700">${esc(a.sport)} · ${esc(gname(a.group_id))}</span><span class="chip ${s}">${s}</span></div>
 <div class="${dark?'t':'t'}" style="${dark?'':'font-size:19px'}" ${dark?`data-a="go" data-id="#/a/${a.activity_id}"`:''}>${esc(venue(a).name)}</div><div class="m">${fd(a)} · ${a.time} · ${a.duration} min</div>
 <div class="row m" style="margin-top:12px"><b>${n} / ${cap(a)} confirmed</b><span>${n<cap(a)?cap(a)-n+' more needed':'Full'}</span></div><div class="bar"><b style="width:${100*n/cap(a)}%"></b></div>
 ${dark?`<div class="row" style="margin-top:12px"><span></span>${mi?`<button class="btn w" data-a="wd" data-id="${regs(a)[mine(a)].reg_id}">Withdraw</button>`:`<button class="btn w" data-a="reg" data-id="${a.activity_id}">I'm in</button>`}</div>`:''}</div>`}
function welcome(){if(fresh)return`<h1>Your code</h1><p class="m">This code identifies you on any phone. Keep it safe: it is the only way to get your groups back.</p><div class="code">${code}</div>
<div class="col"><button class="btn o" data-a="copy" data-id="${code}">${ic('copy',18)} Copy code</button><button class="btn r b" data-a="cont">Continue</button></div>`;
 return`<h1>Sport in Budapest</h1><div class="col"><label for="nm">First and last name, or a nickname</label><input id="nm" maxlength="40" autocomplete="off"><button class="btn r b" data-a="signup">Create my profile</button>
 <h2>Already have a code?</h2><input id="lc" placeholder="Your code" autocapitalize="characters"><button class="btn o b" data-a="login">Log in</button></div>`}
function home(){const u=upcoming(),s=stats(),n=u[0];
 return top()+(n?card(n,1):`<div class="card"><b>No match planned</b><p class="m">Propose one to your group.</p></div>`)+
 `<button class="cta row" data-a="go" data-id="#/new"><span><b>Propose a match</b><span>Pick a venue, set a time, share the link</span></span><span class="ib">${ic('arrow',20)}</span></button>
 <div class="tiles"><div><b>${ic('act',20)}${s.pl}</b><div class="m">Matches played</div></div><div class="dk"><b>${ic('shield',20)}${s.rel==null?'–':s.rel+'%'}</b><div class="m">Reliability</div></div></div>
 ${u.length>1?`<h2>Upcoming</h2><div class="list">${u.slice(1,6).map(a=>card(a)).join('')}</div>`:''}`}
function groups(){return top()+`<h1>Groups</h1><div class="list">${D.groups.map(g=>`<div class="card lnk row" data-a="go" data-id="#/g/${g.group_id}"><b>${esc(g.name)}</b><span class="m">${D.members.filter(m=>m.group_id==g.group_id).length} players</span></div>`).join('')||'<p class="m">No group yet.</p>'}</div>
 <h2>Create a group</h2><div class="col"><input id="gn" placeholder="Group name" maxlength="40"><button class="btn r b" data-a="cg">Create</button></div>
 <h2>Join with an invite code</h2><div class="col"><input id="jc" placeholder="Invite code" autocapitalize="characters"><button class="btn o b" data-a="jg">Join</button></div>`}
function group(id){const g=D.groups.find(g=>g.group_id==id);if(!g)return top()+back('#/groups')+'<p>Group not found.</p>';const link=location.origin+location.pathname+'#/join/'+g.invite_code;
 return top()+back('#/groups')+`<h1>${esc(g.name)}</h1><div class="card"><div class="m">Invite code</div><div class="row"><b style="font-size:22px;letter-spacing:.1em">${g.invite_code}</b><button class="btn sm o" data-a="copy" data-id="${esc(link)}">${ic('copy',16)} Copy link</button></div></div>
 <h2>Players (${D.members.filter(m=>m.group_id==id).length})</h2><p class="m">${D.members.filter(m=>m.group_id==id).map(m=>esc(m.name)).join(', ')}</p>
 <h2>Venues</h2><div class="list">${D.venues.filter(v=>v.group_id==id).map(v=>`<div class="card"><b>${esc(v.name)}</b><div class="m">${esc(v.sport)} · ${v.capacity} players${v.address?' · '+esc(v.address):''}</div></div>`).join('')}</div>
 <div class="col card"><input id="vn" placeholder="Venue name"><input id="vs" placeholder="Sport (e.g. Football)"><input id="vc" type="number" min="1" placeholder="Capacity (players)"><input id="va" placeholder="Address (optional)"><button class="btn b" data-a="av" data-id="${id}">Add venue</button></div>
 <h2>Matches</h2><div class="list">${D.activities.filter(a=>a.group_id==id).sort((a,b)=>st(b)-st(a)).slice(0,15).map(a=>card(a)).join('')}</div>`}
function newAct(){const o=D.groups.map(g=>`<option value="${g.group_id}">${esc(g.name)}</option>`).join('');
 return top()+back('#/')+`<h1>New match</h1>${D.groups.length?`<div class="col"><label for="ng">Group</label><select id="ng" data-a="ngc">${o}</select><label for="nv">Venue</label><select id="nv"></select>
 <label for="nd">Date</label><input id="nd" type="date"><label for="nt">Time</label><input id="nt" type="time" value="20:00"><label for="nu">Duration (minutes)</label><input id="nu" type="number" value="90">
 <label for="ns">Note (optional)</label><input id="ns" maxlength="200"><button class="btn r b" data-a="ca">Create match</button></div>`:'<p>Create or join a group first.</p>'}`}
function activity(id){const a=D.activities.find(a=>a.activity_id==id);if(!a)return top()+back('#/')+'<p>Match not found. Join its group with an invite link first.</p>';
 const R=regs(a),c=cap(a),s=state(a),p=Number(a.price_total),pp=p&&R.length?Math.round(p/Math.min(R.length,c)):0,paid=R.slice(0,c).filter(r=>r.paid=='1').length,i=mine(a);
 return top()+back('#/g/'+a.group_id)+`<div class="dark"><div class="row"><span class="k">${esc(a.sport)} · ${esc(gname(a.group_id))}</span><span class="chip ${s}">${s}</span></div><div class="t">${esc(venue(a).name)}</div><div class="m">${fd(a)} · ${a.time} · ${a.duration} min${venue(a).address?'<br>'+esc(venue(a).address):''}</div>
 ${a.description?`<p style="margin-top:8px">${esc(a.description)}</p>`:''}<div class="row m" style="margin-top:12px"><b>${Math.min(R.length,c)} / ${c} confirmed</b><span>${pp?pp.toLocaleString('en-GB')+' Ft / player':'Price not set'}</span></div><div class="bar"><b style="width:${100*Math.min(R.length,c)/c}%"></b></div>
 ${pp?`<div class="row m"><span>Paid</span><b>${paid} / ${Math.min(R.length,c)}</b></div>`:''}</div>
 ${/cancelled|finished/.test(s)?'':`<div class="col" style="margin-top:12px">${i>=0?`<button class="btn o b" data-a="wd" data-id="${R[i].reg_id}">Withdraw${st(a)-new Date()<864e5?' (counts as late)':''}</button>`:`<button class="btn r b" data-a="reg" data-id="${id}">I'm in</button>`}
 <div class="row"><input id="gst" placeholder="+1 name" maxlength="40"><button class="btn sm" style="flex:none" data-a="guest" data-id="${id}">Add +1</button></div></div>`}
 <h2>Players</h2><div>${R.map((r,k)=>`<div class="pl row ${k>=c?'w':''}"><span>${k+1}. ${rn(r)}${k>=c?' <span class="m">· waiting list</span>':''}</span><span>${a.price_total?`<button class="${r.paid=='1'?'paid':'m'}" data-a="paid" data-id="${r.reg_id}" data-v="${r.paid=='1'?0:1}">${r.paid=='1'?'Paid':'Mark paid'}</button> `:''}<button data-a="wd" data-id="${r.reg_id}" aria-label="Remove">${ic('x',16)}</button></span></div>`).join('')||'<p class="m">Nobody yet.</p>'}</div>
 <h2>Organiser</h2><div class="col card"><label for="pr">Total paid for the venue (Ft)</label><input id="pr" type="number" value="${esc(a.price_total)}"><label for="cp">Capacity for this match</label><input id="cp" type="number" value="${c}">
 <button class="btn b" data-a="save" data-id="${id}">Save</button><div class="row"><button class="btn sm r" data-a="stt" data-id="${id}" data-v="booked">Mark booked</button><button class="btn sm o" data-a="stt" data-id="${id}" data-v="${a.status=='cancelled'?'proposed':'cancelled'}">${a.status=='cancelled'?'Reopen':'Cancel match'}</button></div></div>
 <button class="btn o b" style="margin-top:12px" data-a="copy" data-id="${esc(location.origin+location.pathname+'#/a/'+id)}">${ic('copy',16)} Copy link</button>`}
function profile(){const s=stats();return top()+`<h1>${esc(D.player.name)}</h1><div class="dark"><div class="tiles" style="color:#fff"><div style="background:none;padding:0"><b>${s.pl}</b><div class="m">Played</div></div><div style="background:none;padding:0"><b>${s.rel==null?'–':s.rel+'%'}</b><div class="m">Reliability</div></div><div style="background:none;padding:0"><b>${s.late}</b><div class="m">Late withdrawals</div></div></div></div>
 <h2>My code</h2><div class="code">${code}</div><div class="col"><button class="btn o b" data-a="copy" data-id="${code}">${ic('copy',16)} Copy code</button><button class="btn o b" data-a="help">${ic('help',18)} How it works</button><button class="btn o b" data-a="logout">Log out</button></div>`}
const helpSheet=()=>`<div class="sheet" data-a="help"><div data-a="stop"><div class="row"><h2 style="margin:0">How it works</h2><button class="ib" data-a="help" aria-label="Close">${ic('x')}</button></div><ol>
<li>Install the app: on iPhone, Share then Add to Home Screen; on Android, menu then Install app.</li><li>Your code (in Profile) restores your account on another phone.</li><li>Join a group with its invite link or code, or create your own.</li>
<li>Tap I'm in on a match. Spots follow arrival order; extra players wait for a withdrawal.</li><li>At the minimum number of players, the match turns confirmed. The organiser then books the venue and enters the price.</li>
<li>Withdrawing less than 24 h before kick-off counts as a late withdrawal in your reliability score.</li><li>Anyone can edit or cancel a match: it runs on trust.</li></ol></div></div>`;
// ---- render & events
function render(){const [r,id]=location.hash.slice(2).split('/'),n=$('#nav');
 if(!code||!D){$('#app').innerHTML=welcome();n.innerHTML='';return}
 const v={'':home,groups,g:group,a:activity,new:newAct,me:profile}[r]||home;
 $('#app').innerHTML=(offline?'<p class="off">Offline: showing saved data</p>':'')+v(id)+(help?helpSheet():'');
 const b=(h,i,l,on)=>`<button data-a="go" data-id="${h}" class="${on?'on':''}">${ic(i)}${l}</button>`;
 n.innerHTML=b('#/','home','Home',!r)+b('#/groups','users','Groups',/groups|^g$/.test(r))+`<button class="plus" data-a="go" data-id="#/new" aria-label="New match" style="display:flex;align-items:center;justify-content:center">${ic('plus',24)}</button>`+b('#/me','user','Profile',r=='me')+'<span style="width:12px"></span>';
 if(r=='new')ngc()}
function ngc(){const g=$('#ng');if(g)$('#nv').innerHTML=D.venues.filter(v=>v.group_id==g.value).map(v=>`<option value="${v.venue_id}">${esc(v.name)} (${v.capacity})</option>`).join('')||'<option value="">Add a venue in the group first</option>'}
const val=i=>($(i)||{}).value||'';
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t||busy)return;const {a,id,v}=t.dataset;if(a=='stop'||(t.classList.contains('sheet')&&e.target!==t))return;
 if(a=='go'){location.hash=id;return}if(a=='help'){help=!help;render();return}
 busy=true;try{
 if(a=='copy'){await navigator.clipboard.writeText(id);toast('Copied')}
 else if(a=='signup'){code=(await api('signup',{name:val('#nm')})).code;localStorage.setItem('sib_code',code);await load();fresh=true;render()}
 else if(a=='login'){code=val('#lc').trim().toUpperCase();try{await api('bootstrap');localStorage.setItem('sib_code',code);await load();await pend();render()}catch(x){code=null;toast('Unknown code')}}
 else if(a=='cont'){fresh=false;await pend();render()}
 else if(a=='logout'){if(confirm('Log out? Keep your code safe.')){localStorage.clear();code=D=null;render()}}
 else if(a=='cg'){const r=await act('createGroup',{name:val('#gn')},'Group created');if(r)location.hash='#/g/'+r.group_id}
 else if(a=='jg'){const r=await act('joinGroup',{invite:val('#jc')},'Joined');if(r)location.hash='#/g/'+r.group_id}
 else if(a=='av')await act('addVenue',{group_id:id,name:val('#vn'),sport:val('#vs'),capacity:val('#vc'),address:val('#va')},'Venue added');
 else if(a=='ca'){const r=await act('addActivity',{group_id:val('#ng'),venue_id:val('#nv'),date:val('#nd'),time:val('#nt'),duration:val('#nu'),description:val('#ns')},'Match created');if(r)location.hash='#/a/'+r.activity_id}
 else if(a=='reg')await act('register',{activity_id:id},"You're in");
 else if(a=='guest'){if(val('#gst').trim())await act('register',{activity_id:id,guest:val('#gst')},'+1 added')}
 else if(a=='wd')await act('withdraw',{reg_id:id},'Withdrawn');
 else if(a=='paid')await act('setPaid',{reg_id:id,paid:v=='1'});
 else if(a=='save')await act('setActivity',{activity_id:id,fields:{price_total:val('#pr'),capacity_override:val('#cp')}},'Saved');
 else if(a=='stt')await act('setActivity',{activity_id:id,fields:{status:v}},'Updated');
 }catch(x){toast(x)}busy=false});
document.addEventListener('change',e=>{if(e.target.id=='ng')ngc()});
async function pend(){const j=sessionStorage.getItem('sib_join');if(j){sessionStorage.removeItem('sib_join');const r=await act('joinGroup',{invite:j},'Joined');if(r)location.hash='#/g/'+r.group_id}}
addEventListener('hashchange',render);
(async()=>{const m=location.hash.match(/^#\/join\/(\w+)/);if(m){sessionStorage.setItem('sib_join',m[1]);location.hash='#/'}
 render();if(code){await load();await pend();render()}})();
