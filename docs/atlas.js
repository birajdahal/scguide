(()=>{
const $=id=>document.getElementById(id), panel=$('atlasPanel'), box=$('mapbox'), base=$('base'), layer=$('points'), tip=$('mapTip'), q=$('findPoint'), results=$('found')
let w,h,x=0,y=0,z=1,mode=false,selected=-1,raf=0,drag=false
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const pins=D.map(([name,r,p,m,t,k,url,type],i)=>{
 const el=document.createElement('a'), [lat,lon]=locationsSC[name]
 el.href=url;el.target='_blank';el.rel='noopener';el.className='pin kind'+['Town or island','State park','Attraction'].indexOf(type)
 el.setAttribute('aria-label',name+' guide, '+type);el.dataset.index=i
 el.onmouseenter=()=>{if(!touches.size)label(i)}
 el.onmouseleave=()=>label(selected)
 el.onfocus=()=>{if(el.matches(':focus-visible')){if(!visible(i))focusPin(i);else label(i)}}
 el.onblur=()=>label(selected)
 const caption=document.createElement('span')
 caption.textContent=name;el.append(caption)
 layer.append(el)
 return {el,i,u:(lon+83.85)*.165,v:(35.52-lat)*115/445}
})
function visible(i){let p=pins[i];return p.a>8&&p.a<w-8&&p.b>8&&p.b<h-8}
function label(i){
 tip.hidden=true
 if(!mode||i<0||!visible(i))return
 let p=pins[i];tip.textContent=D[i][0];tip.hidden=false
 tip.style.left=clamp(p.a-tip.offsetWidth/2,5,w-tip.offsetWidth-5)+'px'
 tip.style.top=(p.b<tip.offsetHeight+20?p.b+16:p.b-tip.offsetHeight-16)+'px'
}
const svg=$('mapObj'), artwork=[...svg.querySelectorAll('g[pointer-events] > text, g[pointer-events] > circle, g[pointer-events] > g, g[pointer-events] > path[transform]')]
const captionOrigins=new Map()
const guideLinks=[]
for(const mark of artwork.filter(el=>el.matches('circle,path'))){
 const caption=mark.nextElementSibling
 if(!caption?.matches('text'))continue
 // Scale the label around its marker, including the translated star for Columbia.
 const center=new DOMPoint(mark.cx?.baseVal.value||0,mark.cy?.baseVal.value||0)
 const transform=mark.transform.baseVal.consolidate()
 captionOrigins.set(caption,transform?center.matrixTransform(transform.matrix):center)
 const pin=pins.find(p=>D[p.i][0]===caption.textContent)
 if(!pin)continue
 const link=document.createElementNS(svg.namespaceURI,'a')
 link.setAttribute('class','regionGuide')
 for(const attr of ['href','target','rel','aria-label'])link.setAttribute(attr,pin.el.getAttribute(attr))
 mark.before(link)
 link.append(mark,caption)
 guideLinks.push(link)
}
const names=artwork.map(el=>{
 const origin=captionOrigins.get(el)
 return [el,el.getAttribute('transform')||'',origin?.x??el.getAttribute('x')??el.getAttribute('cx')??0,origin?.y??el.getAttribute('y')??el.getAttribute('cy')??0]
})
function draw(){
 raf=0;if(!box.clientWidth)return;w=box.clientWidth;h=box.clientHeight
 x=clamp(x,w*(1-z),0);y=clamp(y,h*(1-z),0)
 svg.setAttribute('viewBox',[-x*1000/(w*z),-y*445/(h*z),1000/z,445/z].join(' '))
 const scale=Math.min(.79,Math.max(.97,790/w)/z)
 for(const [el,t,px,py] of names){
  el.setAttribute('transform',t+' translate('+px+' '+py+') scale('+(scale*1000*h/(445*w))+' '+scale+') translate('+(-px)+' '+(-py)+')')
 }
 box.classList.toggle('closeup',z>2.2)
 box.style.cursor=z>1?'grab':'default'
 $('zoomOut').disabled=z<=1;$('zoomIn').disabled=z>=20
 if(!mode)return
 const gap=clamp(Math.sqrt(w*z)*.72,14,30)
 layer.style.setProperty('--hit',gap+'px')
 const active=[]
 for(let p of pins){
  p.a=x+p.u*w*z;p.b=y+p.v*h*z
  p.el.hidden=p.a< -32||p.b< -32||p.a>w+32||p.b>h+32
  if(!p.el.hidden)active.push(p)
 }
 // Spread nearby links at the current screen scale. Zoom restores their geographic positions.
 for(let step=0;step<42;step++){
  let done=true
  for(let i=0;i<active.length;i++){
   const p=active[i]
   for(let j=0;j<i;j++){
    const o=active[j];let dx=p.a-o.a,dy=p.b-o.b
    if(Math.abs(dx)>gap||Math.abs(dy)>gap)continue
    if(!dx&&!dy)dx=.01
    let d=Math.hypot(dx,dy)
    if(d>=gap-.08)continue
    done=false;let f=(gap-d)/d*.51
    p.a+=dx*f;p.b+=dy*f;o.a-=dx*f;o.b-=dy*f
   }
   if(z===1){p.a=clamp(p.a,gap/2,w-gap/2);p.b=clamp(p.b,gap/2,h-gap/2)}
  }
  if(done)break
 }
 active.forEach(p=>{p.el.style.left=p.a+'px';p.el.style.top=p.b+'px';p.el.classList.toggle('active',p.i===selected)})
 if(z>2.2){
  const occupied=active.map(p=>[p.a-gap/2,p.b-gap/2,p.a+gap/2,p.b+gap/2])
  for(const p of active){
   const tag=p.el.firstChild
   tag.hidden=true
   if(!visible(p.i)||p.i===selected)continue
   const width=tag.textContent.length*7.4+14
   for(const [left,top] of [[gap/2,-11],[-gap/2-width,-11],[-width/2,gap/2],[-width/2,-gap/2-23]]){
    const l=p.a+left,t=p.b+top,r=l+width,b=t+23
    if(l<3||r>w-4||t<3||b>h-4||occupied.some(([a,d,c,f])=>a<r&&c>l&&d<b&&f>t))continue
    occupied.push([l,t,r,b]);tag.hidden=false;tag.style.cssText='left:'+(left+gap/2)+'px;top:'+(top+gap/2)+'px;width:'+width+'px';break
   }
  }
 }
 label(selected)
}
function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
function zoom(next,cx=w/2,cy=h/2){
 next=clamp(next,1,20);x=cx-(cx-x)*next/z;y=cy-(cy-y)*next/z;z=next;schedule()
}
function reset(){x=y=0;z=1;selected=-1;q.value='';results.hidden=true;schedule()}
function setMode(b){
 mode=b;box.classList.toggle('mapped',b)
 for(const link of guideLinks)link.setAttribute('tabindex',b?'-1':'0')
 $('regionsMode').setAttribute('aria-pressed',!b);$('placesMode').setAttribute('aria-pressed',b)
 layer.hidden=panel.querySelector('.legend').hidden=panel.querySelector('.finder').hidden=!b
 $('hint').hidden=b;tip.hidden=results.hidden=true
 schedule()
}
$('placesMode').onclick=()=>setMode(true);$('regionsMode').onclick=()=>setMode(false)
$('zoomIn').onclick=()=>zoom(z*1.55);$('zoomOut').onclick=()=>zoom(z/1.55);$('fit').onclick=reset
$('full').onclick=()=>{
 const large=panel.classList.toggle('large')
 $('full').setAttribute('aria-pressed',large)
 $('full').title=large?'Exit full screen':'Full screen'
 $('full').setAttribute('aria-label',$('full').title)
 schedule()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!results.hidden)results.hidden=true;else if(panel.classList.contains('large')&&!dlg.open)$('full').click()}})
function focusPin(i){
 let p=pins[i];selected=i;z=Math.max(z,5);x=w/2-p.u*w*z;y=h/2-p.v*h*z
 results.hidden=true;q.value=D[i][0];draw()
}
q.oninput=()=>{
 selected=-1;schedule();results.replaceChildren()
 const str=q.value.trim().toLowerCase().replace(/[’']/g,'')
 results.hidden=!str
 if(!str)return
 for(const i of all.filter(i=>D[i][0].toLowerCase().replace(/[’']/g,'').includes(str)).slice(0,7)){
  const b=document.createElement('button');b.textContent=D[i][0];b.onclick=()=>{focusPin(i);pins[i].el.focus({preventScroll:true})};results.append(b)
 }
 if(!results.childElementCount)results.textContent='No matching destinations'
}
q.onkeydown=e=>{if(e.key==='Enter'&&!results.hidden)results.firstElementChild?.click()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.finder'))results.hidden=true})
box.onkeydown=e=>{
 if(e.target!==box)return
 switch(e.key){case '+':case '=':zoom(z*1.5);break;case '-':zoom(z/1.5);break;case 'Home':reset();break;case 'ArrowLeft':x+=80;break;case 'ArrowRight':x-=80;break;case 'ArrowUp':y+=80;break;case 'ArrowDown':y-=80;break;default:return}
 e.preventDefault();schedule()
}
function local(e){const r=box.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
box.addEventListener('wheel',e=>{
 if(e.deltaY>0&&z===1&&!e.ctrlKey)return
 e.preventDefault();zoom(z*Math.exp(-clamp(e.deltaY,-130,130)*.0026),...local(e))
},{passive:false})
box.ondblclick=e=>{if(!e.target.closest('button,a'))zoom(z*2,...local(e))}
const touches=new Map()
function gesture(){
 let [a,b]=touches.values();if(!b)return [...a,0]
 return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
}
let start
box.onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return
 if(!touches.size){drag=false;start=local(e)}else drag=true
 touches.set(e.pointerId,local(e))
}
box.onpointermove=e=>{
 if(!touches.has(e.pointerId))return
 const pos=local(e)
 if(!drag&&Math.hypot(pos[0]-start[0],pos[1]-start[1])<5)return
 drag=true;box.setPointerCapture(e.pointerId)
 const [a,b,d]=gesture();touches.set(e.pointerId,pos);const [c,f,g]=gesture()
 if(d)zoom(z*g/d,a,b)
 x+=c-a;y+=f-b;schedule()
}
function up(e){touches.delete(e.pointerId)}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
box.addEventListener('click',e=>{if(drag&&e.detail&&!e.target.closest('button')){e.stopPropagation();e.preventDefault()}},true)
box.ondragstart=e=>e.preventDefault()
new ResizeObserver(()=>{if(w&&h&&box.clientWidth){x*=box.clientWidth/w;y*=box.clientHeight/h}draw()}).observe(box)
draw()
})()
