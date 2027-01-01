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
['Start here',['Tell Hotel KVL the Jan 23 flight lands at 10:05 pm and ask them to hold the room past midnight. Arrange a late ride from Techo airport to KVL at 379 Preah Sisowath Quay.','Call American Special Assistance about Jan 26. Ask for the Cathay booking code, confirmation of wheelchair service on AA8935 and an escort from CX608 to the next gate. American recorded the request on all five flights, but Cathay confirmed only CX608.','The Jan 20 traveller is staying with a friend who will collect him. Check bathroom access and the meeting point.']],
['Assistance & arrivals',['Jan 16–18 · Japan Airlines request submitted Jan 1. Check acceptance for both flights, walker return, the Narita connection and arrival help at Changi.','Jan 18 · Plan on a large taxi unless you arrange a car. Oasia quoted S$140 plus S$20 overnight for an Alphard with only 60 minutes of free waiting from landing. Check Gardens wheelchair and shuttle arrangements separately.','Jan 19 · Download the three original ArtScience e-tickets. Screenshots aren’t accepted. Decide who’s going and arrange a wheelchair from the drop-off if needed.','Jan 20 · Singapore Airlines acknowledged the SQ156 request on Jan 1. Check for a response within three working days and confirm the escort to the pickup point.','Jan 26 · Verify baggage transfer or recheck in Hong Kong. Confirm assistance through immigration, bag collection, recheck and the Tucson connection at LAX.']],
['Cambodia',['Both Jan 23 tickets show 9:10 pm. Verify cancellation of the unused third ticket separately.','When the guide’s reminder arrives Jan 19–20, or in the lobby Jan 21, mention Phare and ask for a Jan 22 return by 5:30 pm. No separate advance message needed.','Send the guide the Hotel KVL address, 379 Preah Sisowath Quay. Ask for a Jan 24 lobby pickup at 2 pm for the architecture tour ending at 5 pm. The US$75 quote includes the architect and tuk-tuk.','At Sofitel, settle local pickup times and the Phare return meeting point. Check when the US$330 upgrade is payable. Set aside US$50 cash per airport ride and US$10 for the circus round trip.']],
['Hong Kong',['Jan 27 · Save the Sheung Wan walk offline. Little Adventures is unavailable. Big Foot has not been contacted.','Check Man Wah email receipt. Save Tai Kwun pass, tickets and booking screenshots privately offline.','Decide M+ admission and check display locations for Jan 29.','Kimpton emailed · awaiting reply. The suite is booked. Check the hotel’s response for any additional arrangements.']],
['Before leaving',['Open the hosted guide on both phones. Test offline reload. Progress stays on each phone while sharing is off. Save maps separately. Recheck flights, traffic, festival timetable and restaurant hours.']]];
let memoryOnly=false;
function read(k,f={}){try{return JSON.parse(localStorage.getItem('eb27-'+k))??f}catch{memoryOnly=true;return f}}
function put(k,v){try{localStorage.setItem('eb27-'+k,JSON.stringify(v))}catch{memoryOnly=true;msg('Storage blocked · this session only')}}
let progress=read('marks'),checks=read('tasks'),selected=read('day',16),view='',sharing=null,account='Sharing is off in this preview. Changes stay on this device.',timer;
function msg(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2600)}
function date(d,long=false){return new Date(Date.UTC(2027,0,d)).toLocaleDateString('en-US',{weekday:long?'long':'short',timeZone:'UTC'})}
function localDay(){
 const now=new Date(),parts=zone=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now).map(p=>[p.type,+p.value]));
 // Start on Tucson time. Switch to the Narita connection on Jan 17 in Japan.
 let a=parts('Asia/Singapore');
 if(a.year===2027&&a.month===1&&a.day<=16)a=now<Date.parse('2027-01-17T00:00:00+09:00')?parts('America/Phoenix'):parts('Asia/Tokyo');
 if(now>=Date.parse('2027-01-30T19:50:00+08:00')&&now<Date.parse('2027-01-31T00:00:00-07:00'))a=parts('America/Phoenix');
 if(a.day>=21&&a.day<=26)a=parts('Asia/Phnom_Penh');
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
 if(card.open)card.close();
 lastHash=location.hash;
 let [v,d,focus]=location.hash.slice(1).split('-');if(!v){v=localDay()?'day':'journey';d=localDay()}
 view=v;selected=Object.hasOwn(days,d)?+d:selected;let c=days[selected].c;document.documentElement.style.setProperty('--a',colors[v==='day'?c:0]);
 if(v==='day'){put('day',selected);dayPage()}else if(v==='book')book();else if(v==='tools')toolsPage();else if(v==='list')listPage();else journey();
 if(v==="day"||v==="tools")addTerms();
 nav();scrollTo(0,0);if(v==='day'){let rail=$('.rail');rail.scrollLeft=$('.active').offsetLeft-rail.offsetLeft-rail.clientWidth/2+22;if(focus&&Object.hasOwn(stops,focus))reveal(focus)}
}
function journey(){
 app.innerHTML='<div class="pad"><div class="k">16 – 30 January 2027 &nbsp; / &nbsp; 15 days</div><h1>Four cities<br>at the water’s edge</h1><p>From a shoreline that moved to a city that grew uphill. Follow the water through Singapore, Angkor, Phnom Penh and Hong Kong.</p>'+btn('today()',localDay()?'Open today →':'Day guide · Jan '+selected+' →','primary')+'</div>'+cities.map(([name,theme,dates],c)=>'<section style="--a:'+colors[c]+'"><button class="cover" onclick="toggleCity('+c+')" aria-expanded="false" id="c'+c+'">'+pic(c)+'<span class="flex"><span><span class="k">'+(c===0?'16–20':dates)+' Jan · '+name+'</span><h2>'+theme+'</h2><small>View days and transfers</small></span><b>+</b></span></button><div class="pad" id="city'+c+'" hidden>'+Object.entries(days).filter(([d,x])=>x.c===c||[20,23,26][c]==d).map(([d,x])=>btn("go('day',"+d+")",'<span class="k">'+date(d)+' '+d+'</span><strong>'+x.title+'</strong>','item')).join('')+'</div></section>').join('')+'<div class="pad small">Original AI illustrations · Local times · Flexible times are estimates. Confirmed means supported by a booking, regardless of payment status.</div>'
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
// Shared by the meal popover and the offline Essentials section.
const cambodiaDining=[
 'At a street stall or casual café, pay the stated price. At a sit-down restaurant, check for “service charge” or “SC.” If it’s included, there’s no need to add more.',
 'Without a service charge, a little cash is welcome for good service. For example, you could leave 4,000 riel (about US$1) on a US$20 lunch. There’s no fixed percentage.'
];
const tipping=[
 {dining:['At a hawker centre, pay the posted price. At a restaurant, pay the bill as presented. Tipping is uncommon even if there’s no service charge.',
 'Many restaurants add 10% for service. GST is a separate tax. If the bill includes both, you’re all set.'],
 ride:'No tip is expected in a taxi or Grab. You can thank a driver who helps with the walker or luggage with a small extra amount if you wish.',
 link:'https://zig.live/to-tip-or-not-to-tip/'},
 {dining:cambodiaDining,
 ride:'The agreed tuk-tuk fare is enough for a short ride. Keep small riel notes handy if you’d like to round up for help with bags or an extra wait.',
 heading:'Angkor · Jan 21–22',special:'For a good two-day tour, one local operator’s guideline works out to US$20 for the guide and US$10 for the driver in total for the two of you. Give each person their share at the end if you wish. These optional tips are separate from the US$195 tour fee.',
 link:'https://www.visitkohrong.com/tipping-in-cambodia/',guide:'https://www.happyangkortours.com/about-cambodia.aspx?=about-cambodia'},
 {dining:cambodiaDining,
 ride:'Pay the fare shown in the app or agreed with the tuk-tuk driver. Rounding up is optional if the driver has waited or helped with bags.',
 heading:'Architecture tour · if confirmed',special:'The US$75 quote for two already includes the architect and tuk-tuk. Pay the guide after the tour. If either person went out of their way for you, you can thank them separately in cash.',
 link:'https://www.visitkohrong.com/tipping-in-cambodia/'},
 {dining:['At Mora and Man Wah, check the bill for the usual 10% service charge. If it’s there, you can pay the total as printed. Anything extra for exceptional service is up to you.',
 'No tip is expected at a cha chaan teng. Tea, snacks or condiments may appear as separate charges. Those are food and drink charges, separate from service.'],
 ride:'You can round a cash taxi fare up to the next Hong Kong dollar. For HK$83.50, HK$84 is fine.',
 link:'https://www.cathaypacific.com/cx/en_IE/inspiration/travel/guide-tipping-hong-kong.html'}
];
function tipPrompt(a){
 if(kinds[a.id]!=='meal')return '';
 const i=days[a.day].c;
 return ' <button type="button" class="term" data-tip="'+i+'" aria-haspopup="dialog" aria-label="Tipping in '+cities[i][0]+'">Tipping</button>';
}
function tippingPage(){
 return '<section id="tipping"><h2>Tipping</h2><p class="small">Check the bill for a service charge first. There’s no need to add a US-style tip automatically.</p>'+tipping.map((t,i)=>
 '<details class="note"><summary>'+cities[i][0]+'</summary><p>'+t.dining.join('</p><p>')+'</p><strong>Getting around</strong><p>'+t.ride+'</p>'+(t.special?'<strong>'+t.heading+'</strong><p>'+t.special+'</p>':'')+'<div class="actions">'+external(t.link,'Local guidance')+(t.guide?external(t.guide,'Guide & driver example'):'')+'</div></details>').join('')+'</section>'
}
function showDiningTip(i){
 const t=tipping[i];
 card.innerHTML='<div class="inside"><div class="flex"><span class="k">'+cities[i][0]+' · Dining</span><button class="dismiss" aria-label="Close tipping advice" autofocus>×</button></div><h2 id="termTitle">Tipping</h2><p>'+t.dining[0]+'</p><p class="look">'+t.dining[1]+'</p></div>';
 card.showModal()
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
 let d=selected,x=days[d],c=x.c,place=({16:'Tucson → Los Angeles → Tokyo',17:'Tokyo → Singapore',30:'Hong Kong → Los Angeles → Tucson',20:'Singapore → Siem Reap',23:'Siem Reap → Phnom Penh',26:'Phnom Penh → Hong Kong'})[d]||cities[c][0];
 app.innerHTML='<div class="rail" aria-label="January dates">'+Object.keys(days).map(n=>btn("go('day',"+n+")",'<b>'+date(n).toUpperCase()+'</b>'+n,+n===d?'active':'')).join('')+'</div>'+pic(c)+'<div class="pad"><div class="k">'+place+'</div><small>'+date(d,true)+', January '+d+' · Local time</small><h1>'+x.title+'</h1><p>'+x.intro+'</p><details class="note"><summary>'+([18,19,24,25].includes(d)?'With a walker · day options':[20,26].includes(d)?'Airport assistance':'Practical notes')+'</summary><p>'+x.note+'</p>'+(d===19?links('access'):'')+'</details><div class="flex band"><small id="next"></small>'+btn('jump()','Next stop ↓')+'</div></div>'+x.items.map(a=>'<article class="stop" id="s-'+a.id+'"><button class="check" onclick="mark(\''+a.id+'\',1)"><span></span></button><div class="meta"><span class="when">'+symbol(kinds[a.id]||"visit")+'<time>'+a.t+'</time></span>'+tag(a.s)+'</div><h2>'+a.n+'</h2><div class="body"><p>'+a.p+tipPrompt(a)+'</p>'+extra(a)+(!['B','W','U'].includes(a.s)?btn("mark('"+a.id+"',2)",'Skip'):'')+'</div></div></article>').join('')+'<div class="pad flex">'+(d>16?btn("go('day',"+(d-1)+")",'← Jan '+(d-1)):'')+btn("go('journey')",'All cities')+(d<30?btn("go('day',"+(d+1)+")",'Jan '+(d+1)+' →'):'')+'</div><div class="pad small">Tap dotted words for local tips. Only confirmed times are fixed. Other times include estimates. Optional stops never hold up your day. Tap a filled circle to undo.</div>';refresh()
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
 app.innerHTML='<div class="pad"><div class="k">January 2027</div><h1>Bookings</h1><p>Local departure and arrival times. Keep passes in your private wallet.</p><h2 class="group">Where to stay</h2>'+cities.map(([name,,dates,h,m,p],i)=>'<div class="item"><div class="meta"><time>'+dates+' · '+name+'</time>'+tag('B')+'</div><strong>'+h+'</strong><small>'+p+'</small>'+map(m)+'</div>').join('')+[['Confirmed',['B']],['Still open',['W','U','P']]].map(([title,filter])=>'<h2 class="group">'+title+'</h2>'+Object.values(stops).filter(a=>filter.includes(a.s)&&(a.s!=='P'||a.id==='museum')&&!['kvl','oasia','suite','sofitel','checkout'].includes(a.id)).map(a=>btn("go('day',"+a.day+",'"+a.id+"')",'<div class="meta"><time>Jan '+a.day+' · '+a.t+'</time>'+tag(a.s)+'</div><strong>'+a.n+' →</strong><small>'+a.p+'</small>','item')).join('')).join('')+'</div>'
}
// Follow-ups are different tasks from the original purchase and email actions.
function taskKey(i,j){const key=i+'-'+j;if(key==='0-0'||key==='2-2')return key+'-kvl';return ['0-1','0-2','1-0','1-1','1-2','2-0','3-0'].includes(key)?key+'-v16':key}
function listPage(){app.innerHTML='<div class="pad"><div class="k">Planning only · this device</div><h1>Before we go</h1><p>Checking a task here does not change a booking or send a message.</p>'+tasks.map(([title,items],i)=>'<h2 class="group">'+title+'</h2>'+items.map((a,j)=>'<label class="task"><input type="checkbox" '+(checks[taskKey(i,j)]?'checked':'')+' onchange="checks[\''+taskKey(i,j)+'\']=this.checked;put(\'tasks\',checks)">'+a+'</label>').join('')).join('')+'</div>'}
// Pocket notes are bundled locally so definitions and pronunciation work offline.
// Region, term, category, explanation, observation or use, optional reading link.
const pocket=[
[0,'kaya toast','Taste','Thin, crisp toast spread with butter and kaya, a soft jam made with coconut milk, eggs and sugar. Pandan leaves give some versions a grassy, vanilla-like fragrance.','Try dipping a corner in your soft-boiled eggs. If you love the spread, look for a small sealed jar of kaya at a coffee shop.'],
[0,'kopi','Order','Singapore coffee. A plain order of kopi usually comes sweetened with condensed milk.','For black coffee with sugar, ask for kopi O. For black coffee without sugar, try kopi O kosong.','https://www.visitsingapore.com/things-to-do/dining/local-food-and-drinks/order-coffee-like-a-local/'],
[0,'Jewel','Place','A public complex linked to Changi Airport, with gardens, shops and the Rain Vortex, a 40-metre indoor waterfall.','The waterfall’s published hours are 10 am–10 pm. It’s off when you land, and visiting before the Cambodia flights would mean extra walking and a trip away from Terminal 2.','https://www.jewelchangiairport.com/en/attractions/rain-vortex.html'],
[0,'Supertrees','Design','Vertical gardens growing on tall, branching steel structures at Gardens by the Bay.','Look down the trunk as well as up at the canopy. The climbing plants make a living skin over the structure.'],
[0,'Peranakan','Culture','A name for locally rooted communities with mixed cultural inheritances in Southeast Asia. In Singapore food writing, it often refers to Straits Chinese families and their cooking.','Look for dishes described as Nyonya. Beyond the table, look for tiny beads sewn into floral patterns on slippers or purses.'],
[0,'hawker','Food','A vendor running a food stall. At a hawker centre, several independent stalls share a common seating area.','You can each order from a different cook and eat together. Look for a drinks stall for your coffee.','https://ich.unesco.org/en/RL/hawker-culture-in-singapore-community-dining-and-culinary-practices-in-a-multicultural-urban-context-01568'],
[0,'shophouses','Architecture','Narrow buildings traditionally combining a shop at street level with living quarters above or behind.','Stand at a corner to see how far a building extends back from its narrow façade.'],
[0,'five-foot ways','Architecture','Covered passages along shophouse fronts, often sheltered by the upper floor. The name refers to their traditional minimum width.','Watch how adjoining buildings make a continuous shaded path, even as the floor tiles change from shop to shop.'],
[0,'Mazu','Belief','A sea goddess worshipped by many Chinese coastal communities.','At Thian Hock Keng, imagine offering thanks here after a long crossing, when Telok Ayer Street faced the sea.','https://thianhockkeng.com.sg/site/about/'],
[0,'MRT','Transit','Mass Rapid Transit, Singapore’s urban rail network.','Follow the line colour and station code. For your museum trip, DT16 means Bayfront on the blue Downtown Line.'],
[0,'dosa','Taste','A South Indian crêpe, often made from fermented rice and lentil batter.','Try a masala dosa for a spiced potato filling. Tear off the crisp edges and dip them in chutney.'],
[0,'thali','Taste','A meal of several small dishes arranged on one plate or tray.','Ask for a vegetarian thali if you want to sample several flavours in one meal.'],
[0,'beef rendang','Taste','Beef slowly braised in coconut milk and spices. At The Blue Ginger, the kitchen uses beef shin, ginger, lemongrass and lime leaves.','Order this for the meat eaters and ask for separate serving spoons for the seafood and rice.','https://theblueginger.com/tanjong-pagar/'],
[1,'fish amok','Taste','A Khmer dish of fish in an aromatic coconut curry. A classic version is steamed in a banana-leaf cup until softly set.','Look for the fragrance of lemongrass and lime leaf. Check the stock and toppings when ordering.'],
[1,'Khmer','Culture','The word can refer to Cambodia’s majority ethnic group, their language or cultural traditions.','In the temple galleries, ask which parts of a story people in Cambodia today might recognise from dance or festivals.'],
[1,'tuk-tuk','Getting around','A small open-sided hired vehicle. In Cambodia you may see a passenger carriage pulled by a motorbike or a compact three-wheeler.','Agree on the fare and currency before getting in. For a return ride, choose a specific gate or landmark.'],
[1,'bas-relief','Art','A scene carved so the figures project only a short distance from the background.','Look across a wall at an angle. Even shallow cuts throw shadows that make jewellery, faces and the folds of clothing stand out.'],
[1,'lintels','Architecture','Horizontal blocks spanning the tops of doorways.','At Banteay Srei, look just above an opening. Try following a carved vine from one end until it becomes an animal or figure.'],
[1,'krama','Gift idea','A versatile Cambodian woven cloth, often checked. People use it as a scarf, head covering or sling for carrying things.','Feel the difference between cotton and silk. Ask who wove it and where. A cotton one folds small and makes a useful gift.','https://ich.unesco.org/en/RL/cultural-practices-and-expressions-linked-to-krama-a-traditional-woven-textile-in-cambodia-02115'],
[1,'Phsar Thmei','Language','The Khmer name for Phnom Penh’s Central Market means “new market.”','Listen for phsar, meaning market, in other place names. Head toward the yellow dome to find the centre.'],
[1,'New Khmer Architecture','Design','A movement that took shape after Cambodia gained independence in 1953. Architects combined modern construction with local ways of handling heat, rain and water.','Ask the architect to show you a detail that works like a traditional raised house, even in a large public building.','https://www.vannmolyvannproject.org/new-khmer-architecture/'],
[2,'MTR','Transit','Mass Transit Railway, Hong Kong’s urban rail network.','Check the exit letter before you leave a station. Two exits can put you several blocks apart.'],
[2,'Octopus','Transit','A reloadable payment card used on Hong Kong transport and in many shops.','Each rider needs their own. Keep it handy for the Star Ferry and the trams.'],
[2,'cha chaan teng','Food','A Hong Kong café serving a mix of Cantonese and Western-influenced comfort foods, often with strong milk tea.','Look at the combinations on the breakfast menu. Macaroni soup may use meat broth even when the topping is egg.'],
[2,'pineapple bun','Taste','A soft bun whose crackled golden top resembles pineapple skin. The classic bun usually contains no pineapple.','A thick slice of cold butter tucked into a warm bun is called bo lo yau. Check whether the bakery uses lard.'],
[2,'dim sum','Taste','Small dishes served with tea, from steamed dumplings to delicate pastry.','Try ordering a couple of dishes at a time. LockCha’s vegetarian selection makes it easier to share without worrying about hidden pork.'],
[2,'ding ding','Transit','The local nickname for Hong Kong Island’s double-decker trams comes from the sound of the bell.','Head upstairs for a close look at signs, balconies and the upper floors of shops. Listen for the bell as the tram pulls away.','https://www.discoverhongkong.com/eng/attractions/everything-to-know-about-the-city-beloved-ding-ding.html'],
[2,'oolong','Gift idea','A family of partially oxidised teas. Some taste floral and light, while others have deep roasted notes.','If you love the tea at lunch, ask for its name and whether the leaves are sold loose. A small packet makes a lovely gift.'],
[2,'woven ribbon','Gift idea','Sham Shui Po supplies people who make and repair clothing. A narrow piece of trim makes a portable reminder of the neighbourhood.','Look for embroidered edges, distinctive buttons or a short cut of ribbon for wrapping a gift. Ask how much you need to buy.']
];
const regions=['Singapore','Cambodia','Hong Kong'];
const phrases=[
[
['Malay','ms','Keep the rhythm fairly even. The first vowel of selamat is a soft “uh.”',[
 ['Good morning','Selamat pagi','suh-*lah*-maht *pah*-gee','Use a hard g, as in “go.”'],
 ['Thank you','Terima kasih','tuh-*ree*-mah *kah*-seeh','Keep the final h very light.']
],'https://omniglot.com/language/phrases/malay.php'],
['Mandarin','zh-Hans','Follow the pitch with your voice. ↗ rises, ↘ falls, ↘↗ dips and ↔ stays level. Give the unmarked syllables a light touch.',[
 ['Hello','你好','Nǐ hǎo · nee↗ how↘↗','In this pair, raise your pitch on the first syllable, then dip on the second.'],
 ['Thank you','谢谢','Xièxie · shyeh↘-shyeh','Let the first syllable fall and keep the second quick and light.'],
 ['How much?','多少钱？','Duōshao qián · dwaw↔-shao chyen↗','Start high and level, then let the last syllable rise.']
],'https://www.omniglot.com/language/phrases/mandarin.php'],
['Tamil','ta','Try these in Little India. Start with a soft beat and keep the other vowels clear.',[
 ['Hello','வணக்கம்','Vaṇakkam · *vuh*-nuhk-kum','Hold the k for a beat before the last syllable.'],
 ['Thank you','நன்றி','Naṉṟi · *nun*-dree','Keep the final ee short.']
],'https://www.omniglot.com/language/phrases/tamil.php']
],
[
['Khmer','km','Let the last beat land clearly. Keep the two vowels in a bold pair together in one glide. Try the polite greeting with your guide.',[
 ['Hello · polite','ជំរាបសួរ','Chum reap suor · joom ree-up *soo-uh*','Say ree-up in one quick glide.'],
 ['Hi · informal','សួស្តី','Suosdei · soo-uh *sday*','For a more casual hello.'],
 ['Thank you','អរគុណ','aw-*kun*','Start with “aw” as in “saw.”'],
 ['Excuse me / sorry','សុំទោស','som *toh*','Useful when squeezing past someone in a market.'],
 ['How much is this?','នេះថ្លៃប៉ុន្មាន?','nih thlai pon-*maan*','Point to the item. The th is a t with a puff of air.'],
 ['Goodbye · polite','ជំរាបលា','Chum reap lea · joom ree-up *lee-uh*','The first two sounds are the same as in the polite hello.']
],'https://www.omniglot.com/language/phrases/khmer.php']
],
[
['Cantonese','yue','The numbers in Jyutping describe pitch. Say the sounds, leaving out the numbers. ↗ rises, ↘ falls and ↔ stays level. Keep both syllables clear.',[
 ['Hello','你好','nei5 hou2 · nay↗ hoh↗','Let both syllables rise, the second higher.'],
 ['Good morning','早晨','zou2 san4 · joe↗ sun↘','Rise on joe and let sun fall low.'],
 ['Thanks for helping / excuse me','唔該','m4 goi1 · mm↘ goy↔','A low hum, then a high steady goy. Use this when someone brings tea or gives directions.'],
 ['Thank you for a gift','多謝','do1 ze6 · daw↔ jeh↔','Start high and finish low. Use this when someone gives you a present or treats you to lunch.'],
 ['How much?','幾多錢？','gei2 do1 cin2 · gay↗ daw↔ cheen↗','Rise on the first and last sounds. Try it at a fabric stall.']
],'https://omniglot.com/language/phrases/cantonese.php']
]];
function pitch(text){
 const shapes={'↗':['rising','M2 14L14 2M5 2H14V11'],'↘':['falling','M2 2L14 14M5 14H14V5'],'↔':['level','M1 8H15M5 4L1 8L5 12M11 4L15 8L11 12'],'↘↗':['dipping','M1 5L7 13L15 2M8 2H15V9']};
 return text.replace(/↘↗|[↗↘↔]/g,m=>'<svg class="pitch" role="img" aria-label="'+shapes[m][0]+'" viewBox="0 0 16 16"><path d="'+shapes[m][1]+'"/></svg>');
}
function pronunciation(sound){
 const [first,approx]=sound.split(' · ');
 const cue=(approx||first).replace(/\*([^*]+)\*/g,'<b>$1</b>');
 return (approx?'<span class="roman">'+first+'</span>':'')+'<span class="cue">'+pitch(cue)+'</span>';
}
function pocketPage(){
 const here=[0,1,1,2][days[selected].c];
 return '<section id="pocket"><h2>Say hello</h2><p class="small">Bold marks a gentle beat. For Mandarin and Cantonese, follow the pitch arrows instead. English spellings are approximate.</p><div class="region">'+regions.map((name,i)=>'<button aria-pressed="'+(i===here)+'" data-region="'+i+'">'+name+'</button>').join('')+'</div>'+regions.map((name,i)=>'<section class="local" '+(i===here?'':'hidden')+'>'+(i===0?'<p class="small">English works well in Singapore. If you know which language someone speaks, try a greeting in it.</p>':'')+phrases[i].map(([language,lang,tip,rows,url],j)=>'<details class="language" '+(!j?'open':'')+'><summary>'+language+'</summary><p class="small">'+pitch(tip)+'</p>'+rows.map(([meaning,word,sound,hint])=>'<div class="phrase"><strong>'+meaning+'</strong><div lang="'+lang+'">'+word+'</div>'+pronunciation(sound)+'<small>'+hint+'</small></div>').join('')+external(url,'More phrases')+'</details>').join('')+'<details class="lex"><summary>Things to look for · '+name+'</summary><p class="small">Tap a word for the story behind it. Look for the same dotted line in your day guide.</p>'+pocket.map((x,k)=>x[0]===i?termButton(k,x[1]):'').join(' ')+'</details></section>').join('')+'</section>'
}
function termButton(i,label){return '<button class="term" aria-haspopup="dialog" data-term="'+i+'">'+label+'</button>'}
const names=new Map(pocket.map((x,i)=>[x[1].toLowerCase(),i]));
const termPattern=new RegExp('(^|[^a-zA-Z])('+[...names.keys()].sort((a,b)=>b.length-a.length).join('|')+')(?=$|[^a-zA-Z])','gi');
function addTerms(){
 // Work on text nodes only. Links, controls and markup are left intact.
 const seen=new Set();
 for(let p of all('#app .pad>p,#app .stop h2,#app .stop p,#app .stop .leg strong,#app .note p')){
  for(let t of [...p.childNodes]){
   if(t.nodeType!==3)continue;
   let start=0,frag=document.createDocumentFragment();
   for(let m of t.data.matchAll(termPattern)){
    let i=names.get(m[2].toLowerCase()),scope=t.parentElement.closest('article,details')||p;
    let key=(scope.id||p.textContent)+'/'+i;
    if(seen.has(key))continue;
    seen.add(key);
    let at=m.index+m[1].length;
    let b=document.createElement('button');b.type='button';b.className='term';b.dataset.term=i;b.setAttribute('aria-haspopup','dialog');b.textContent=m[2];
    frag.append(t.data.slice(start,at),b);start=at+m[2].length;
   }
   if(start){frag.append(t.data.slice(start));t.replaceWith(frag)}
  }
 }
}
const card=document.createElement('dialog');
card.className='wordCard';card.setAttribute('aria-labelledby','termTitle');document.body.append(card);
card.addEventListener('click',e=>{if(e.target===card||e.target.closest('.dismiss'))card.close()});
document.addEventListener('click',e=>{
 const r=e.target.closest('[data-region]');
 if(r){all('[data-region]').forEach(b=>b.setAttribute('aria-pressed',b===r));all('.local').forEach((p,i)=>p.hidden=i!==+r.dataset.region);return}
 const tip=e.target.closest('[data-tip]');if(tip){showDiningTip(+tip.dataset.tip);return}
 const b=e.target.closest('[data-term]');if(!b)return;
 const [area,name,type,desc,note,url]=pocket[b.dataset.term];
 card.innerHTML='<div class="inside"><div class="flex"><span class="k">'+regions[area]+' · '+type+'</span><button class="dismiss" aria-label="Close definition" autofocus>×</button></div><h2 id="termTitle">'+name+'</h2><p>'+desc+'</p><p class="look">'+note+'</p>'+(url?external(url,'Explore further'):'')+'</div>';
 card.showModal()
});

function calc(){let x=Number($('#money').value),u=$('#unit').value;$('#usd').textContent=x>=0?'≈ US$'+(x/{SGD:1.3,KHR:4080,HKD:7.84}[u]).toFixed(2):'Enter a positive amount'}
function toolsPage(){app.innerHTML=`<div class="pad"><div class="k">Pocket reference</div><h1>Essentials</h1><h2>Quick conversion</h2><div class="tools"><input id="money" aria-label="Amount" inputmode="decimal" type="number" min="0" value="100" oninput="calc()"><select id="unit" aria-label="Currency" onchange="calc()"><option>SGD</option><option>KHR</option><option>HKD</option></select></div><output id="usd"></output><small>Approximate late-Dec 2026 planning rates, per US$1. S$1.30 · 4,080 riel · HK$7.84. Offline estimates, excluding fees.</small>
<hr>${tippingPage()}<hr>${pocketPage()}<hr><h2>At the table</h2><p>“I eat fish, shellfish, eggs and vegetables. Please leave out meat, poultry, bone broth, chicken powder, lard and minced meat toppings. Is the sauce made with meat?”</p><p class="small">Ask even with fish balls, noodle soup and stir-fried greens. If the broth is already mixed, order from a vegetarian kitchen. At the two reserved dinners, remind the server that only one diner needs this.</p>
<h2 class="group">On the move</h2>
<details class="note"><summary>Singapore · MRT & cars</summary><p>Use a separate accepted contactless card per rider and the same card or device to tap in and out. Foreign-card fees can apply. With a walker, plan a car to a staffed entrance and verify the final distance. S$20 ≈ US$15.</p>${links('simply garden access')}</details>
<details class="note"><summary>Cambodia · drivers & cash</summary><p>One hour behind Singapore and Hong Kong. Confirm the fare, currency, entrance and return pickup. Choose a car instead of stepping into a tuk-tuk with a walker. KTI serves Phnom Penh and SAI serves Siem Reap. Keep clean small US bills and local change. 20,000 riel ≈ US$5.</p></details>
<details class="note"><summary>Hong Kong · rail, ferry & tram</summary><p>Consider an Octopus per rider. Choose the Central ferry for the shortest link to the Peak plan. Trams follow the north side of the island. Check direction before boarding. HK$80 ≈ US$10.</p><div class="actions">${links('express ferry tram')}</div></details>
<hr><h2>Offline & sharing</h2><p id="offline"></p><div id="account"></div><p class="small">The shared version sends only a stop ID and state to the trip database. Sign-in is handled separately. Browsing, reading and planning checks are personal. Skip and undo also sync. Last change received wins for the same stop.</p>
<hr>${btn("go('list')",'Open planning checklist →')}<p class="small">Guide v1.6.1 · Jan 1, 2027. Check hours and disruptions on the day. Maps, live schedules, external reading, sign-in and progress exchange require internet.</p></div>`;$('#unit').value=['SGD','KHR','KHR','HKD'][days[selected].c];calc();showAccount()}
let offline=location.protocol==='file:'?'Standalone copy. Save the HTML and open in a browser for offline text, artwork and currency conversion.':'Offline copy not verified. Keep this page open until caching completes.';
function showAccount(){if($('#account')){$('#account').innerHTML=account;$('#offline').textContent=offline+(memoryOnly?' Storage is blocked. Progress may be lost.':'')}}
addEventListener('hashchange',()=>{if(location.hash!==lastHash)render()});
let lastHash='';
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(localDay()&&/^#day-\d+$/.test(location.hash))history.replaceState(null,'','#day-'+localDay());
render();if(view==='day'&&location.hash.split('-').length<3&&nextStop()&&days[selected].items.some(a=>progress[a.id]))requestAnimationFrame(jump);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='day'&&localDay()===selected&&!card.open&&!$('.reading[open]')&&days[selected].items.some(a=>progress[a.id]))jump()});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offline='Offline copy installed. Text, illustrations, directions labels and converter are saved. Reopen once in airplane mode to check this browser.';showAccount()}).catch(()=>{offline='Offline cache unavailable. Use the standalone copy.';showAccount()})
