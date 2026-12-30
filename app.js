'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], app=$('#app');
const days={},stops={},colors=['#166251','#92441f','#914023','#a03622'],labels={B:'Confirmed',P:'Planned',W:'Pending',U:'To verify',O:'Optional'};
let day;
for(let line of itinerary.trim().split('\n')){
 let [id,t,s,n,p,m='',r='',links='']=line.split('|').map(v=>v.trim());
 if(id.startsWith('#')){day=+id.slice(1);days[day]={c:+t,title:s,intro:n,note:p,items:[]};continue}
 stops[id]={day,id,t,s,n,p,m,r,links};days[day].items.push(stops[id])
}
const tasks=[
['Start here',['Match the second K6106 ticket to the 9:10 pm change. Check the unused third ticket’s cancellation separately.','Collect the outbound flight list, onward HKG connection details and Jan 30 flight time.','Confirm both Phnom Penh stays, bathroom access, who meets the earlier arrival and the late Jan 23 pickup.']],
['Assistance & arrivals',['Verify each operating airline’s wheelchairs, walker return, boarding steps and connection handoffs including SQ156 and CX608. Confirm baggage transfer at HKG.','Confirm both Oasia rooms held after midnight, step-free shower and seating. Check garden wheelchair and shuttle arrangements.','Decide the ArtScience party size and buy timed tickets for Jan 19. Verify mobility equipment and breaks.']],
['Cambodia',['Ask Sofitel for transfers, secure storage, facility access after checkout and return transport from Phare. Request Jan 21 dinner and Jan 23 lunch if desired.','Expect guide details Jan 19–20. Agree second pickup, cash timing and 5:30 pm return.','Await the private architecture reply for Jan 24. Confirm fee, meeting place, access and transport before relying on it.']],
['Hong Kong',['Send Essentials MINI inquiry if wanted. Confirm start, location, payment and food stop.','Check Man Wah email receipt. Save Tai Kwun pass, tickets and booking screenshots privately offline.','Decide M+ admission and check display locations for Jan 29.']],
['Before leaving',['Open the hosted guide on both phones. Check sharing and test offline reload. Save maps separately. Recheck flights, traffic, festival timetable and restaurant hours.']]];
let memoryOnly=false;
function read(k,f={}){try{return JSON.parse(localStorage.getItem('eb27-'+k))??f}catch{memoryOnly=true;return f}}
function put(k,v){try{localStorage.setItem('eb27-'+k,JSON.stringify(v))}catch{memoryOnly=true;msg('Storage blocked · this session only')}}
let progress=read('marks'),checks=read('tasks'),selected=read('day',18),view='',sharing=null,account='Sharing is off in this preview. Changes stay on this device.',timer;
function msg(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2600)}
function date(d,long=false){return new Date(Date.UTC(2027,0,d)).toLocaleDateString('en-US',{weekday:long?'long':'short',timeZone:'UTC'})}
function localDay(){
 const now=new Date(),parts=zone=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).map(p=>[p.type,+p.value]));
 let a=parts('Asia/Singapore');if(a.day>=21&&a.day<=26)a=parts('Asia/Phnom_Penh');
 return a.year===2027&&a.month===1&&days[a.day]?a.day:null
}
function external(url,title){return '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+title+'<svg viewBox="0 0 16 16" aria-hidden="true" class="out"><path d="M3 13 13 3 M4 3H13V12"/></svg></a>'}
function links(keys){return keys.split(' ').filter(Boolean).map(k=>external(sources[k][1],sources[k][0])).join(' ')}
function map(m){return m?external('https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(m),'Directions'):''}
function pic(c){return '<img alt="'+cities[c][0]+' illustration" src="art/'+c+'.webp">'}
function btn(action,title,cl='textlink'){return '<button class="'+cl+'" onclick="'+action+'">'+title+'</button>'}
function tag(s){return '<span class="badge '+s+'">'+labels[s]+'</span>'}
const icons=['M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16','M4 5h16v16H4z M4 10h16M8 3v4M16 3v4M8 15l3 3 5-5','M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M15 5v3m0 3v2m0 3v3','M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-3 6-5 2 3-6z'];
function nav(){ $('#nav').innerHTML=['Journey','Today','Bookings','Essentials'].map((x,i)=>{let v=['journey','day','book','tools'][i];return '<button '+(view===v?'aria-current="page"':'')+' onclick="'+(i===1?'today()':"go('"+v+"')")+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+x+'</button>'}).join('')}
function go(v,d,focus){location.hash=v+(d?'-'+d:'')+(focus?'-'+focus:'');render()}
function today(){go('day',localDay()||selected);if(days[selected].items.some(a=>progress[a.id]))jump()}
function render(){
 lastHash=location.hash;
 let [v,d,focus]=location.hash.slice(1).split('-');if(!v){v=localDay()?'day':'journey';d=localDay()}
 view=v;selected=Object.hasOwn(days,d)?+d:selected;let c=days[selected].c;document.documentElement.style.setProperty('--a',colors[v==='day'?c:0]);
 if(v==='day'){put('day',selected);dayPage()}else if(v==='book')book();else if(v==='tools')toolsPage();else if(v==='list')listPage();else journey();
 nav();scrollTo(0,0);if(v==='day'){let rail=$('.rail');rail.scrollLeft=$('.active').offsetLeft-rail.offsetLeft-rail.clientWidth/2+22;if(focus&&Object.hasOwn(stops,focus))reveal(focus)}
}
function journey(){
 app.innerHTML='<div class="pad"><div class="k">17 – 30 January 2027 &nbsp; / &nbsp; 14 days</div><h1>Four cities<br>at the water’s edge</h1><p>From a shoreline that moved to a city that grew uphill. Follow the water through Singapore, Angkor, Phnom Penh and Hong Kong.</p>'+btn('today()',localDay()?'Open today →':'Day guide · Jan '+selected+' →','primary')+'</div>'+cities.map(([name,theme,dates],c)=>'<section style="--a:'+colors[c]+'"><button class="cover" onclick="toggleCity('+c+')" aria-expanded="false" id="c'+c+'">'+pic(c)+'<span class="flex"><span><span class="k">'+dates+' Jan · '+name+'</span><h2>'+theme+'</h2><small>View days and transfers</small></span><b>+</b></span></button><div class="pad" id="city'+c+'" hidden>'+Object.entries(days).filter(([d,x])=>x.c===c||[20,23,26][c]==d).map(([d,x])=>btn("go('day',"+d+")",'<span class="k">'+date(d)+' '+d+'</span><strong>'+x.title+'</strong>','item')).join('')+'</div></section>').join('')+'<div class="pad small">Original AI illustrations · Local times · Flexible times are estimates. Confirmed means supported by a booking, regardless of payment status.</div>'
}
function toggleCity(c){let e=$('#city'+c),b=$('#c'+c);e.hidden=!e.hidden;b.setAttribute('aria-expanded',!e.hidden);b.querySelector('b').textContent=e.hidden?'+':'−';if(!e.hidden)b.scrollIntoView({block:'start'})}
const symbols={
 meal:['Meal','M2 12h20c-1 5-5 8-10 8S3 17 2 12ZM8 22h8M6 9c2-3-2-3 0-6M12 9c2-3-2-3 0-7M18 9c2-3-2-3 0-6'],
 walk:['Walk','M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM5 12l2-4 5-1 3 4 4 1M12 7l-2 7 5 3 1 5M10 14l-2 5-4 3'],
 rail:['Rail','M5 15V5Q5 2 12 2T19 5v10q0 3-3 3H8q-3 0-3-3ZM5 6h14M5 12h14M12 6v6M8 15h1m6 0h1M9 18l-4 4m10-4 4 4M7 21h10'],
 car:['Car','M3 11l3-7h12l3 7v7H3ZM3 11h18M3 10l-2-1m20 1 2-1M6 14h2m8 0h2M5 18v3m14-3v3'],
 flight:['Flight','M10 9V4q2-5 4 0v5l8 5v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2v-2Z'],
 ferry:['Ferry','M6 12V6h12v6M10 6V3h4v3M6 18l-3-5 9-3 9 3-3 5M12 10v7M2 21q3 2 5-1 5 3 10 0 2 3 5 1'],
 rest:['Hotel or rest','M2 5v16m20 0V11q0-2-3-2h-8v6M2 15h20M2 18h20M9 11a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z'],
 visit:['Visit','M2 8l10-6 10 6ZM5 11v6m5-6v6m4-6v6m5-6v6M4 19h16M2 22h20']
};
const kinds=Object.fromEntries(Object.entries(categories).flatMap(([key,ids])=>ids.split(' ').map(id=>[id,key])));
function symbol(kind){
 const [title,path]=symbols[kind];
 return '<svg class="kind" viewBox="0 0 24 24" role="img" aria-label="'+title+'"><title>'+title+'</title><path d="'+path+'"/></svg>'
}
function extra(a){
 const quick=actionLinks[a.id]||'', more=a.links.split(' ').filter(k=>!quick.split(' ').includes(k)).join(' ');
 let html='';
 if(onward[a.id])html+='<div class="leg"><strong>'+symbol('rail')+'To ArtScience by MRT</strong><p>'+onward[a.id]+'</p></div>';
 if(a.r)html+='<details class="reading"><summary>What to notice</summary><p>'+a.r.split('~~').join('</p><p>')+'</p><div class="actions">'+links(more)+'</div></details>';
 if(shortOptions[a.id])html+='<details class="short"><summary>With a walker · alternative</summary><p>'+shortOptions[a.id]+'</p></details>';
 return html+'<div class="actions">'+(a.id==='maxwell'?map(a.m).replace('Directions','Directions to lunch'):map(a.m))+links(a.r?quick:a.links);
}

function dayPage(){
 let d=selected,x=days[d],c=x.c,place=({20:'Singapore → Siem Reap',23:'Siem Reap → Phnom Penh',26:'Phnom Penh → Hong Kong'})[d]||cities[c][0];
 app.innerHTML='<div class="rail" aria-label="January dates">'+Object.keys(days).map(n=>btn("go('day',"+n+")",'<b>'+date(n).toUpperCase()+'</b>'+n,+n===d?'active':'')).join('')+'</div>'+pic(c)+'<div class="pad"><div class="k">'+place+'</div><small>'+date(d,true)+', January '+d+' · Local time</small><h1>'+x.title+'</h1><p>'+x.intro+'</p><details class="note"><summary>'+([18,19,24,25].includes(d)?'With a walker · day options':[20,26].includes(d)?'Airport assistance':'Practical notes')+'</summary><p>'+x.note+'</p>'+(d===19?links('access'):'')+'</details><div class="flex band"><small id="next"></small>'+btn('jump()','Next stop ↓')+'</div></div>'+x.items.map(a=>'<article class="stop" id="s-'+a.id+'"><button class="check" onclick="mark(\''+a.id+'\',1)"><span></span></button><div class="meta"><span class="when">'+symbol(kinds[a.id]||"visit")+'<time>'+a.t+'</time></span>'+tag(a.s)+'</div><h2>'+a.n+'</h2><div class="body"><p>'+a.p+'</p>'+extra(a)+(!['B','W','U'].includes(a.s)?btn("mark('"+a.id+"',2)",'Skip'):'')+'</div></div></article>').join('')+'<div class="pad flex">'+(d>17?btn("go('day',"+(d-1)+")",'← Jan '+(d-1)):'')+btn("go('journey')",'All cities')+(d<30?btn("go('day',"+(d+1)+")",'Jan '+(d+1)+' →'):'')+'</div><div class="pad small">Only confirmed times are fixed. Other times include estimates. Optional stops never hold up your day. Tap a filled circle to undo.</div>';refresh()
}
function nextStop(){return days[selected].items.find(a=>a.s!=='O'&&!progress[a.id])}
function reveal(id){let e=$('#s-'+id);if(e){e.scrollIntoView();e.classList.remove('jump');void e.offsetHeight;e.classList.add('jump')}}
function jump(){let a=nextStop();if(a)reveal(a.id);else msg('All core stops covered')}
function refresh(remote=false){
 if(view!=='day')return;
 let anchor=remote&&all('.stop').find(e=>e.getBoundingClientRect().bottom>65),y=anchor&&anchor.getBoundingClientRect().top;
 for(let a of days[selected].items){let e=$('#s-'+a.id),v=progress[a.id],b=e.querySelector('.check');if(remote&&(e===anchor||e.querySelector('details[open]'))&& !e.classList.contains('marked'))e.classList.add('hold');
 e.classList.toggle('marked',!!v);b.setAttribute('aria-pressed',!!v);b.setAttribute('aria-label',(v?'Undo ':'Complete ')+a.n);b.firstChild.textContent=['','✓','–'][v||0];e.querySelector('time').textContent=v?(v===1?'Done':'Skipped'):a.t}
 let n=nextStop();$('#next').textContent=n?'Up next · '+n.t:'Day complete';$('.band button').hidden=!n;if(anchor)scrollBy(0,anchor.getBoundingClientRect().top-y)
}
function mark(id,v){progress[id]=progress[id]?0:v;put('marks',progress);$('#s-'+id).classList.remove('hold');refresh();if(sharing)sharing(id,progress[id]);msg(progress[id]===1?'Done · tap the circle to undo':progress[id]?'Skipped · tap the circle to undo':'Restored')}
function book(){
 app.innerHTML='<div class="pad"><div class="k">January 2027</div><h1>Bookings</h1><p>Local departure and arrival times. Keep passes in your private wallet.</p><h2 class="group">Where to stay</h2>'+cities.map(([name,,dates,h,m,p],i)=>'<div class="item"><div class="meta"><time>'+dates+' · '+name+'</time>'+tag(i===2?'U':'B')+'</div><strong>'+h+'</strong><small>'+p+'</small>'+map(m)+'</div>').join('')+[['Confirmed',['B']],['Still open',['W','U','P']]].map(([title,filter])=>'<h2 class="group">'+title+'</h2>'+Object.values(stops).filter(a=>filter.includes(a.s)&&(a.s!=='P'||['asm','museum','mini'].includes(a.id))&&!['oasia','suite','sofitel','checkout'].includes(a.id)).map(a=>btn("go('day',"+a.day+",'"+a.id+"')",'<div class="meta"><time>Jan '+a.day+' · '+a.t+'</time>'+tag(a.s)+'</div><strong>'+a.n+' →</strong><small>'+a.p+'</small>','item')).join('')).join('')+'</div>'
}
function listPage(){app.innerHTML='<div class="pad"><div class="k">Planning only · this device</div><h1>Before we go</h1><p>Checking a task here does not change a booking or send a message.</p>'+tasks.map(([title,items],i)=>'<h2 class="group">'+title+'</h2>'+items.map((a,j)=>'<label class="task"><input type="checkbox" '+(checks[i+'-'+j]?'checked':'')+' onchange="checks[\''+i+'-'+j+'\']=this.checked;put(\'tasks\',checks)">'+a+'</label>').join('')).join('')+'</div>'}
function calc(){let x=Number($('#money').value),u=$('#unit').value;$('#usd').textContent=x>=0?'≈ US$'+(x/{SGD:1.3,KHR:4080,HKD:7.84}[u]).toFixed(2):'Enter a positive amount'}
function toolsPage(){app.innerHTML=`<div class="pad"><div class="k">Pocket reference</div><h1>Essentials</h1><h2>Quick conversion</h2><div class="tools"><input id="money" aria-label="Amount" inputmode="decimal" type="number" min="0" value="100" oninput="calc()"><select id="unit" aria-label="Currency" onchange="calc()"><option>SGD</option><option>KHR</option><option>HKD</option></select></div><output id="usd"></output><small>Approximate late-Dec 2026 planning rates, per US$1. S$1.30 · 4,080 riel · HK$7.84. Offline estimates, excluding fees.</small>
<hr><h2>At the table</h2><p>“I eat fish, shellfish, eggs and vegetables. Please leave out meat, poultry, bone broth, chicken powder, lard and minced meat toppings. Is the sauce made with meat?”</p><p class="small">Ask even with fish balls, noodle soup and stir-fried greens. If the broth is already mixed, order from a vegetarian kitchen. At the two reserved dinners, remind the server that only one diner needs this.</p>
<h2 class="group">On the move</h2>
<details class="note"><summary>Singapore · MRT & cars</summary><p>Use a separate accepted contactless card per rider and the same card or device to tap in and out. Foreign-card fees can apply. With a walker, plan a car to a staffed entrance and verify the final distance. S$20 ≈ US$15.</p>${links('simply garden access')}</details>
<details class="note"><summary>Cambodia · drivers & cash</summary><p>One hour behind Singapore and Hong Kong. Confirm the fare, currency, entrance and return pickup. Choose a car instead of stepping into a tuk-tuk with a walker. KTI serves Phnom Penh and SAI serves Siem Reap. Keep clean small US bills and local change. 20,000 riel ≈ US$5.</p></details>
<details class="note"><summary>Hong Kong · rail, ferry & tram</summary><p>Consider an Octopus per rider. Choose the Central ferry for the shortest link to the Peak plan. Trams follow the north side of the island. Check direction before boarding. HK$80 ≈ US$10.</p><div class="actions">${links('express ferry tram')}</div></details>
<hr><h2>Offline & sharing</h2><p id="offline"></p><div id="account"></div><p class="small">The shared version sends only a stop ID and state to the trip database. Sign-in is handled separately. Browsing, reading and planning checks are personal. Skip and undo also sync. Last change received wins for the same stop.</p>
<hr>${btn("go('list')",'Open planning checklist →')}<p class="small">Guide v1.1 · Dec 29, 2026. Check hours and disruptions on the day. Maps, live schedules, external reading, sign-in and progress exchange require internet.</p></div>`;$('#unit').value=['SGD','KHR','KHR','HKD'][days[selected].c];calc();showAccount()}
let offline=location.protocol==='file:'?'Standalone copy. Save the HTML and open in a browser for offline text, artwork and currency conversion.':'Offline copy not verified. Keep this page open until caching completes.';
function showAccount(){if($('#account')){$('#account').innerHTML=account;$('#offline').textContent=offline+(memoryOnly?' Storage is blocked. Progress may be lost.':'')}}
addEventListener('hashchange',()=>{if(location.hash!==lastHash)render()});
let lastHash='';
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(localDay()&&/^#day-\d+$/.test(location.hash))history.replaceState(null,'','#day-'+localDay());
render();if(view==='day'&&location.hash.split('-').length<3&&nextStop()&&days[selected].items.some(a=>progress[a.id]))requestAnimationFrame(jump);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='day'&&localDay()===selected&&!$('.reading[open]')&&days[selected].items.some(a=>progress[a.id]))jump()});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline='Offline copy installed. Text, illustrations, directions labels and converter are saved. Reopen once in airplane mode to check this browser.';showAccount()}).catch(()=>{offline='Offline cache unavailable. Use the standalone copy.';showAccount()})
