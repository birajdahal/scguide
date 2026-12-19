(()=>{
const byId=id=>document.getElementById(id)
// Leave a small margin under the first heading as fonts and controls resize.
const header=document.querySelector('header.wrap')
const welcome=document.querySelector('.welcome')
const heading=document.querySelector('.regionsBlock h2')
function fitPanel(){
 const offset=header.getBoundingClientRect().height+
  heading.getBoundingClientRect().bottom-welcome.getBoundingClientRect().top+10
 document.body.style.setProperty('--panel-offset',Math.ceil(offset)+'px')
}
const layoutObserver=new ResizeObserver(fitPanel)
;[header,welcome,heading].forEach(element=>layoutObserver.observe(element))
fitPanel()
const picks=[
 [[0,1,2,3,6,9],['The Battery','Falls Park','The Boardwalk','State House','Bay Street','Folly Beach Pier']],
 [[8,7,13],['Johns Island','Hopkins','Charleston']],
 [[4,5,10],['Pickens','Beaufort County','Myrtle Beach']]
]
const leadText=[
 'Walk along the Battery, then follow the waterfront north to the pastel houses of Rainbow Row.',
 'On Johns Island, the branches of a live oak spread across the ground. Walk the canopy’s edge to see just how far they reach.',
 'Start at Pinnacle Lake for a view of Table Rock. Follow Carrick Creek through the hardwood forest for a shorter hike.'
]
function selectGroup(id,render){
 const buttons=[...byId(id).querySelectorAll('button')]
 function select(index){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  render(index)
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i))
 select(0)
}
selectGroup('collections',i=>{
 const [[first,...others],labels]=picks[i],d=D[first]
 byId('leadPlace').innerHTML=ext('<img loading="lazy" alt="" src="'+d[2]+'.webp"><span><small>'+labels[0]+'</small><b>'+d[0]+'</b><span>'+leadText[i]+'</span><em>Open guide ↗</em></span>',d[6],'leadLink')
 byId('morePlaces').innerHTML=others.map((index,j)=>{
  const [name,,photo,,,,url]=D[index]
  return ext('<img loading="lazy" src="'+photo+'.webp" alt=""><span>'+name+'<small>'+labels[j+1]+'</small></span>'+icon('arrow'),url,'sideLink')
 }).join('')
 byId('morePlaces').classList.toggle('pair',others.length===2)
 byId('moreLink').innerHTML=[
  '<button onclick="list(\'Cities, towns &amp; islands\',towns)">All cities &amp; towns →</button>',
  ext('Discover hidden gems ↗',S+'hidden-gems'),
  '<button onclick="list(\'Parks and attractions\',all.filter(i=>!towns.includes(i)))">More attractions →</button>'
 ][i]
})
const groups=['planning','adventures','parklinks','museums','events','locals']
selectGroup('guideOptions',i=>{
 groups.forEach((id,j)=>byId(id).hidden=i!==j)
 byId('guidePhoto').src=['66_0','25_1','63_1','62_4','64_3','10_1'][i]+'.webp'
 byId('guideHeading').textContent=['Plan Your Trip','Find Your Next Adventure','South Carolina State Parks','Museums & History','What’s Happening','Local Travel Guides'][i]
 byId('parkDirectory').hidden=i!==2
})
})()
