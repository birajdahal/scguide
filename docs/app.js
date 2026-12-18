const paths={down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',arrow:'M3 12h18m-7-7 7 7-7 7',close:'M5 5l14 14M19 5L5 19',menu:'M3 6h18M3 12h18M3 18h18',heart:'M12 21 3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.i))
const R=['Mountains','Midlands','Coast'],T=['Parks & Trails','History & Culture','Beaches','Family Activities','Food & Shopping','Sports']
const D=[
['Charleston',3,'42_0','The Battery','Walk along East Battery to White Point Garden. Follow the seawall north to Rainbow Row for a look at the pastel houses on East Bay Street.','14'],
['Greenville',0,'28_0','Falls Park on the Reedy','Cross Liberty Bridge for a view of the waterfalls. Follow the river along the Swamp Rabbit Trail, then head to Main Street for lunch.','034'],
['Myrtle Beach',2,'25_2','Myrtle Beach Boardwalk','Start by the SkyWheel and walk south along the oceanfront boardwalk. Take a beach break before the lights come on along Ocean Boulevard.','234'],
['Columbia',1,'64_0','South Carolina State House','Explore the State House grounds and look for the bronze stars on the exterior. Continue to the Vista for galleries and a meal.','14'],
['Table Rock State Park',0,'63_0','Table Rock State Park Visitor Center','Stop by Pinnacle Lake for mountain views. For a shorter hike, follow the Carrick Creek Trail past rocky cascades. Check trail conditions with the park before you set out.','03'],
['Hunting Island',3,'60_1','Hunting Island State Park','Walk from the maritime forest to the beach near the lighthouse. Add the marsh boardwalk for views across the tidal creeks near Beaufort.','023'],
['Beaufort',3,'66_0','Henry C. Chambers Waterfront Park','Start with the swings along the Beaufort River. Browse Bay Street, then walk east into the Old Point to see live oaks and historic homes.','134'],
['Congaree National Park',1,'7_0','Harry Hampton Visitor Center','Start at the visitor center near Hopkins. Follow the Boardwalk Loop through the floodplain forest. Check park alerts for flooding before you go.','03'],
['Angel Oak',3,'74_0','Angel Oak Tree','Visit Johns Island to see the spreading branches of this live oak. Leave time to walk around the canopy and see the limbs that reach the ground.','03'],
['Folly Beach',3,'10_1','Folly Beach Pier','Follow Center Street past surf shops and seafood restaurants to the pier. Walk to the end for a wide view of the Atlantic.','234'],
['Broadway at the Beach',2,'25_1','Broadway at the Beach','Spend an afternoon in Myrtle Beach browsing the shops around the lake. Pair dinner with a visit to the aquarium.','34'],
['Waterfront Park',3,'62_3','Joe Riley Waterfront Park Charleston','Find the Pineapple Fountain and watch ships cross Charleston Harbor. Continue west along Queen Street toward the French Quarter.','013'],
['Williams-Brice Stadium',1,'64_3','Williams-Brice Stadium','Plan a Columbia visit around a South Carolina Gamecocks football game. Check the university schedule for home dates and parking information.','5'],
['Charleston City Market',3,'62_4','Charleston City Market','Browse the market sheds from Meeting Street toward East Bay Street. Look for sweetgrass baskets and learn about Gullah weaving traditions from the makers.','14'],
['Myrtle Beach State Park',2,'25_5','Myrtle Beach State Park','Spend the morning on the sandy shore south of the resort strip. Look for shorebirds and walk the forest trails before lunch.','0235'],
['Carrick Creek',0,'63_1','Carrick Creek Trailhead Table Rock State Park','Start at the nature center in Table Rock State Park. Follow the loop through hardwood forest for a closer look at small waterfalls.','0']
]
const S='https://discoversouthcarolina.com/',P='https://southcarolinaparks.com/',N='https://www.nps.gov/'
const urls=[S+'charleston',S+'greenville',S+'myrtle-beach',S+'columbia',P+'table-rock',P+'hunting-island',S+'beaufort',N+'cong/index.htm','https://www.charleston-sc.gov/153/Angel-Oak',S+'folly-beach','https://www.broadwayatthebeach.com/','https://www.charlestonparksconservancy.org/park/joe-riley-waterfront-park/','https://gamecocksonline.com/facilities/williams-brice-stadium/','https://www.thecharlestoncitymarket.com/',P+'myrtle-beach',P+'table-rock/trails']
D.forEach((d,i)=>{if(d[1]===3)d[1]=2;d.push(urls[i],'Attraction')})
for(let g of guides){let d=D.find(x=>x[6]===g[6]);if(d){d[7]=g[7];if(g[8])d[8]=g[8];continue}D.push(g)}
D.push(...[
['Riverbanks Zoo & Garden',1,'Columbia','Explore animal habitats on the Columbia side and the botanical garden across the Saluda River.','03','https://www.riverbanks.org/'],
['South Carolina State Museum',1,'Columbia','Explore South Carolina history and science in a former textile mill. Check the planetarium schedule before visiting.','13','https://scmuseum.org/'],
['Fort Sumter',2,'Charleston','Plan your ferry trip from Liberty Square or Patriots Point. The park guide also covers Fort Moultrie on Sullivan’s Island.','13',N+'fosu/index.htm'],
['Cowpens National Battlefield',0,'Gaffney','Walk the battlefield trail and trace the events of the Revolutionary War battle.','01',N+'cowp/index.htm'],
['Ninety Six National Historic Site',0,'Ninety Six','Follow the path to the Star Fort and look for surviving earthworks.','01',N+'nisi/index.htm'],
['Kings Mountain National Military Park',0,'Blacksburg','Visit the battlefield monuments along the wooded loop trail.','01',N+'kimo/index.htm'],
['Reconstruction Era National Historical Park',2,'Beaufort','Start at the Beaufort visitor center and explore the park sites on St. Helena Island.','1',N+'reer/index.htm']
].map(([n,r,c,x,t,u])=>[n,r,'',n+', '+c,x,t,u,'Attraction',c]))
const all=D.map((_,i)=>i).sort((i,j)=>D[i][0].localeCompare(D[j][0])),towns=all.filter(i=>D[i][7]==='Town or island'),parks=all.filter(i=>D[i][7]==='State park'),dlg=document.querySelector('dialog'),body=document.querySelector('#content')
let ids=JSON.parse(localStorage.getItem('sc-stops')||'[]'),stack=[]
Object.assign(paths,{mountain:'M1 20 9 4l5 10 3-6 6 12ZM6 10l3 2 2-2',city:'M2 21h20M4 21V8h5m0 13V3h7v18m0-11h5v11M12 7h1m-1 4h1m-1 4h1',sea:'M2 15q2-3 5 0t5 0 5 0 5 0M2 20q2-3 5 0t5 0 5 0 5 0M7 11a5 5 0 0 1 10 0M12 1v2M3 5l2 2m16-2-2 2'})
const symbols=['mountain','city','sea'],reglinks=['mountains','midlands','coast']
const ext=(n,u,c='')=>'<a class="'+c+'" href="'+u+'" target="_blank" rel="noopener">'+n+'</a>'
areas.innerHTML=R.map((n,i)=>'<button class="region" onclick="region('+i+')">'+icon(symbols[i])+n+'<small>'+['Trails & waterfalls','Cities & lakes','Beaches & islands'][i]+'</small></button>').join('')
function card(i,label=''){let [n,r,p,m,x,t,u]=D[i];return ext('<img src="'+p+'.webp" alt="">'+n+(label?'<small>'+label+'</small>':''),u,'place')}
popular.innerHTML=[0,2,1,3,6,9].map(i=>card(i)).join('')
special.innerHTML=card(8,'Johns Island')+card(7,'Hopkins')+card(13,'Charleston')
highlights.innerHTML=card(4,'Pickens')+card(5,'Beaufort County')+card(10,'Myrtle Beach')
function links(id,a){document.getElementById(id).innerHTML=a.map(([n,u])=>ext(n,u.startsWith('https')?u:S+u)).join('')}
links('adventures',[['Beaches & Islands','beaches'],['Mountains & Waterfalls','mountains'],['Parks & Nature','state-parks'],['Hidden Gems','hidden-gems'],['History & Culture','heritage'],['Family Activities','family-vacations'],['Restaurants & Dining','restaurants-around-sc'],['Shopping','shopping']])
links('parklinks',[['Find a Park',P+'park-finder'],['Camping & Lodging',P+'camping-and-lodging'],['Programs & Events',P+'programs-and-events'],['Park Passports',P+'park-passports']])
links('museums',[['State Museum','https://scmuseum.org/'],['Museums & Arts','museums-and-arts'],['Black History','black-history'],['Revolutionary War','revolutionary-war']])
links('events',[['Festivals & Events','festivals-and-events'],['Park Calendar',P+'programs-and-events'],['Gamecocks Sports','https://gamecocksonline.com/'],['Entertainment','entertainment']])
links('planning',[['Trip Ideas','trip-ideas'],['Visitor Guides','vacation-guides'],['Road Conditions','https://www.511sc.org/'],['Places to Stay','hotels-and-motels']])
planning.innerHTML+='<button onclick="weekend()">Weekend Itineraries</button><button onclick="budget()">Trip Budget</button><button onclick="saved()">My Saved Stops</button><button onclick="list()">All '+D.length+' Destinations</button>'
links('locals',[['Charleston','https://www.charlestoncvb.com/'],['Hilton Head Island','https://www.hiltonheadisland.org/'],['Lowcountry','https://southcarolinalowcountry.com/'],['Aiken','https://www.visitaikensc.com/']])
document.querySelectorAll('.zone').forEach((z,i)=>{z.style.cursor='pointer';z.onclick=()=>region(i);z.innerHTML='<title>Explore the '+R[i]+'</title>'})
function show(n,h,remember=true){
 if(dlg.open&&remember)stack.push([document.querySelector('#title').textContent,body.innerHTML,dlg.scrollTop])
 if(!dlg.open)stack=[]
 document.querySelector('#title').textContent=n
 body.innerHTML=(stack.length&&!h.includes('goBack()')?'<button class="link" style="margin-bottom:16px" onclick="goBack()">← Back</button>':'')+h
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
function goBack(){let [n,h,y]=stack.pop();show(n,h,false);dlg.scrollTop=y}
function item(n,m,p,a){return '<button class="item" onclick="'+a+'">'+(p?'<img src="'+p+'.webp" alt="">':'')+'<span>'+n+'<small>'+m+'</small></span>'+icon('right')+'</button>'}
function rows(a){return a.map(i=>{let [n,r,p,m,x,t,u,k,c]=D[i];return '<div class="result">'+(p?'<img src="'+p+'.webp" alt="">':'<span class="symbol">'+icon(symbols[r])+'</span>')+'<div>'+ext(n,u,'out')+'<small>'+[c||R[r],k].join(' · ')+'</small></div><button class="pill" onclick="detail('+i+')">Details '+icon('right')+'</button></div>'}).join('')}
function list(n='All destinations',a=all,q=''){
 show(n,'<div class="filter"><input type="search" placeholder="Search places or activities" aria-label="Search this list"><select aria-label="Destination type"><option value="">All types</option><option>Town or island</option><option>State park</option><option>Attraction</option></select></div><div class="matches"></div><div class="results"></div>')
 let f=body.querySelector('input');f.value=q;f.dataset.set=a.join(',');filterList()
}
function filterList(){
 let f=body.querySelector('input'),v=body.querySelector('select').value
 let a=f.dataset.set.split(',').map(Number).filter(i=>{let [n,r,p,m,x,t,u,k,c]=D[i];let s=[n,R[r],m,x,k,c,...[...t].map(j=>T[j]),r===2?'coast ocean lowcountry':'',r===0?'upstate foothills mountains':'',t.includes('0')?'hiking nature':'',/myrtle|surfside|pawleys|murrells/i.test(n+m)?'grand strand':''].join(' ').toLowerCase().replace(/[’']/g,'');return (!v||k===v)&&f.value.trim().toLowerCase().replace(/[’']/g,'').split(/\s+/).every(w=>s.includes(w))})
 body.querySelector('.matches').textContent=a.length===1?'1 destination':a.length+' destinations'
 body.querySelector('.results').innerHTML=rows(a)||'<p>No matches. Try a different name or activity.</p>'
}
body.addEventListener('input',e=>{if(e.target.closest('.filter')){if(e.target.tagName==='INPUT')e.target.defaultValue=e.target.value;else Array.from(e.target.options).forEach(o=>o.defaultSelected=o.selected);filterList()}})
function regions(){show('Explore South Carolina',R.map((n,i)=>item(n,'Browse destinations','','region('+i+')')).join('')+item('All destinations',D.length+' guides','','list()')+ext('South Carolina regional guides',S+'cities-regions','out'))}
function region(i){list(R[i],all.filter(j=>D[j][1]===i));body.querySelector('.filter').insertAdjacentHTML('beforebegin',ext('Visit the '+R[i]+' travel guide',S+reglinks[i],'out'))}
function topics(){show('Things to Do','<div class="boxes">'+adventures.innerHTML+'</div><div class="flex">'+T.map((n,i)=>'<button class="pill" onclick="topic('+i+')">'+n+'</button>').join('')+'</div>')}
function topic(i){list(T[i],all.filter(j=>D[j][5].includes(i)))}
function menu(){show('Explore',item('Destinations','','','regions()')+item('Things to Do','','','topics()')+item('Plan Your Trip','','','plan()'))}
document.querySelector('form').onsubmit=e=>{e.preventDefault();list('Find a destination',all,e.target.querySelector('input').value)}
const map=i=>encodeURIComponent(D[i][3]+', South Carolina')
function detail(i){let [n,r,p,m,x,t,u,k]=D[i];show(n,(p?'<img class="feature" src="'+p+'.webp" alt="">':'')+'<p><b>'+m+'</b></p><p class="boxtext">'+x+'</p><div class="flex">'+ext(k==='State park'?'Park guide ↗':'Visitor guide ↗',u,'green')+'<button class="pill" id="save" onclick="toggle('+i+')">'+saveLabel(i)+'</button>'+ext('Open in Maps ↗','https://www.google.com/maps/search/?api=1&query='+map(i),'pill')+'</div><button class="link" onclick="region('+r+')">Explore the '+R[r]+'</button>')}
function saveLabel(i){return icon('heart')+(ids.includes(i)?'Remove from saved':'Save place')}
function toggle(i){ids=ids.includes(i)?ids.filter(j=>j!==i):[...ids,i];localStorage.setItem('sc-stops',JSON.stringify(ids));document.querySelector('#save').innerHTML=saveLabel(i);count();stack=stack.filter(([n])=>n!=='Saved places'&&n!=='My trip')}
function count(){savedText.textContent='Saved'+(ids.length?' ('+ids.length+')':'')}count()
function saved(){show('Saved places',ids.length?rows(ids)+'<button class="green" onclick="route()">Plan my trip</button>':'<p>Save places from a destination guide to build your trip on this browser.</p><button class="green" onclick="list()">Browse destinations</button>')}
function plan(){show('Plan Your Trip',item('My trip',ids.length+(ids.length===1?' saved stop':' saved stops'),'','saved()')+item('Weekend itineraries','Two days in each region','','weekend()')+item('Trip budget','Estimate your group costs','','budget()'))}
function weekend(){show('Weekend itineraries',['Mountains','Midlands','Grand Strand','Lowcountry'].map((n,i)=>item(n,'2 days',['63_0','64_0','25_5','60_1'][i],'route('+i+')')).join(''))}
function route(r){let days=r===undefined?[ids]:[[[1],[4,15]],[[3,12],[7]],[[2,10],[14]],[[0,13,11],[8,9]]][r];show(r===undefined?'My trip':['Mountains','Midlands','Grand Strand','Lowcountry'][r]+' weekend',days.map((a,j)=>'<p>'+(days.length>1?'Day '+(j+1):'Stops in the order you saved them')+'</p>'+rows(a)+'<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/'+a.map(map).join('/')+'/">View in Google Maps ↗</a>').join('')+'<div class="flex"><button class="green" onclick="budget()">Estimate costs</button></div>')}
function budget(){show('Trip budget',['Travelers','Days','Lodging per night ($)','Meals per person per day ($)','Total transportation ($)','Total activities ($)'].map((n,i)=>'<label style="display:block;margin:10px 0">'+n+'<input type="number" min="'+(i<2?1:0)+'" value="'+[2,3,150,45,80,60][i]+'" oninput="calc()"></label>').join('')+'<strong id="total"></strong>');calc()}
function calc(){let inputs=[...body.querySelectorAll('input')];let [p,d,l,m,t,a]=inputs.map(x=>+x.value);total.textContent=inputs.some((x,i)=>!x.value||+x.value<x.min*1||i<2&&+x.value%1)?'Enter valid costs and whole days and travelers.':'Group estimate · $'+((d-1)*l+p*d*m+t+a).toFixed(2)+' for '+(d-1)+' nights'}
dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left||e.target===dlg&&!dlg.matches(':hover'))dlg.close()}
document.querySelectorAll('#mapObj text').forEach(el=>{const i=R.indexOf(el.textContent);if(i>=0){el.style.pointerEvents='auto';el.style.cursor='pointer';el.onclick=()=>region(i)}})
