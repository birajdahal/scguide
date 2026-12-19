(()=>{
const $=s=>document.getElementById(s),panel=$('atlasPanel'),canvas=$('streets'),ctx=canvas.getContext('2d'),picker=$('cityPicker'),query=$('cityQuery'),results=$('cityResults'),info=$('inspection'),status=$('cityStatus')
const views={
 charleston:[['City Market',-79.9304,32.7804],['The Battery',-79.9286,32.7703],['Marion Square',-79.9369,32.7866],['North Charleston',-79.979,32.8815],['Daniel Island',-79.912,32.8585],['Mount Pleasant',-79.86783,32.7928],['Ravenel Bridge',-79.925,32.8024]],
 greenville:[['Falls Park',-82.40105,34.84495],['Liberty Bridge',-82.40115,34.84465],['West End',-82.4084,34.8424],['Heritage Green',-82.4015,34.8566],['Bob Jones University',-82.365,34.874],['Furman University',-82.4381,34.9264]],
 myrtle_beach:[['Boardwalk',-78.878,33.693],['Conway',-79.04613,33.83497],['CCU',-79.012,33.7948],['Brooks Stadium',-79.0175,33.7935],['Beach',-78.87693,33.6931],['Pier 14',-78.8748,33.6943],['State Park Pier',-78.92784,33.64793],['Airport',-78.92337,33.68147]],
 columbia:[['University of South Carolina',-81.0276,33.99695],['State House',-81.03305,34.00034],['Colonial Life Arena',-81.03735,33.99478],['Williams-Brice Stadium',-81.0191,33.973],['Gervais Street Bridge',-81.051,33.99595]],
 clemson:[['Campus',-82.83853,34.67835],['Memorial Stadium',-82.84338,34.67877],['Botanical Garden',-82.82285,34.6725],['Lake Hartwell',-82.8556,34.67731]],
 congaree:[['Visitor Center',-80.8238,33.8299],['Boardwalk Loop',-80.822,33.8255],['Weston Lake',-80.8178374,33.8216593],['Cedar Creek Canoe Launch',-80.7877536,33.8192227]]
}
// Keep the full point list for map labels and search jumps.
const shortcuts={
 charleston:[0,1,3,4], greenville:[0,2,4,5], myrtle_beach:[0,1,2,7],
 columbia:[0,1,2,3], clemson:[0,1,2,3], congaree:[0,1,2,3]
}
const compactNames={
 charleston:['Market','Battery','N. Charleston','Daniel Is.'],
 greenville:['Falls Park','West End','BJU','Furman'],
 myrtle_beach:['Boardwalk','Conway','CCU','Airport'],
 columbia:['USC','State House','Arena','Stadium'],
 clemson:['Campus','Stadium','Garden','Hartwell'],
 congaree:['Visitor Center','Boardwalk','Lake','Launch']
}
const land={reserve:'#c9e1bb',block:'#e8e3d9',campus:'#e7dfc9',parking:'#dfdfd8',park:'#b5d6a8',woods:'#87b98a',scrub:'#c3d893',marsh:'#abc694',swamp:'#89b99b',sand:'#f6dfa1',water:'#90cdd7',river:'#70becb',ocean:'#419abd',beach:'#ffdfa0'}
const roads={stream:[3,'#86c7d1'],rail:[2,'#919991'],path:[1.7,'#fdf5d9'],lane:[4,'#fff'],street:[8,'#fffef9'],major:[12,'#ffda84'],trail:[2.1,'#436a35'],boardwalk:[2.6,'#b84a18']}
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),sources={osm_height:'OpenStreetMap height',nsi_bldheight:'USACE inventory match',nsi_stories_estimate:'Estimated from USACE stories',osm_levels_estimate:'Estimated from mapped levels',unknown:'No usable height'}
let data,key,seq=0,w=0,h=0,x=0,y=0,z=1,tilt=true,grid,big,features,selected,frame,targets=[],min=.01
let yaw=0,C=1,S=0,F=1,V=0
let dem=null,baseHeight=0,exaggeration=1,anchor=null
const relief=$('relief'),shadeCanvas=document.createElement('canvas'),shadeCtx=shadeCanvas.getContext('2d')
async function readDEM(k){
 const response=await fetch(new URL('city/'+k+'.dem',document.baseURI))
 if(!response.ok)throw Error('Elevation missing')
 const bytes=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const [cols,rows,step,unit]=new Uint16Array(bytes,0,4),values=new Int16Array(bytes,8)
 if(values.length!==cols*rows||!unit||!step)throw Error('Invalid elevation grid')
 for(let i=0;i<values.length;i+=cols)for(let j=i+1;j<i+cols;j++)values[j]+=values[j-1]
 return {cols,rows,step,unit,values}
}
function ground(a,b){
 if(!dem)return 0
 const {cols,rows,step,unit,values}=dem
 const u=clamp(a/step,0,cols-1.001),v=clamp(b/step,0,rows-1.001)
 const i=u|0,j=v|0,t=u-i,q=v-j,k=j*cols+i
 return ((values[k]*(1-t)+values[k+1]*t)*(1-q)+(values[k+cols]*(1-t)+values[k+cols+1]*t)*q)/unit
}
relief.onchange=()=>{exaggeration=Number(relief.value);paint()}
// Project a height field in columns parallel to the camera. Paint from back to front.
function terrain(){
 if(!dem||!exaggeration)return
 const scale=Math.max(2.2,w/540,h/330),W=Math.ceil(w/scale),H=Math.ceil(h/scale)
 if(shadeCanvas.width!==W||shadeCanvas.height!==H){shadeCanvas.width=W;shadeCanvas.height=H}
 const image=shadeCtx.createImageData(W,H),out=image.data
 const dx=w/W/z,dy=h/H/z/F,vertical=V*z*exaggeration*H/h
 const pad=Math.min(H,Math.ceil(vertical*(key==='greenville'?100:50))+3)
 const stride=Math.max(dem.step,dx,dy*.6),contrast=(key==='congaree'?12:5)*Math.sqrt(exaggeration)
 for(let i=0;i<W;i++){
  const across=(i+.5-W/2)*dx,ax=x+C*across,ay=y-S*across
  let last=-1
  for(let j=-pad;j<H+pad;j++){
   const along=(j+.5-H/2)*dy,a=ax+along*S,b=ay+along*C
   const e=ground(a,b),row=Math.floor(j+.5-(e-baseHeight)*vertical)
   if(row>=0&&last<H&&a>=0&&a<data.width&&b>=0&&b<data.height){
    const slope=(ground(a+stride,b+stride)-ground(a-stride,b-stride))/(2.83*stride)
    const light=Math.tanh(contrast*slope)
    const tint=Math.tanh((e-baseHeight)/Math.max(key==='congaree'?2:8,dx*.8))
    const r=light>0?255:16,g=light>0?250:56,blue=light>0?209:64
    const opacity=Math.min(155,Math.abs(light)*127+9)
    for(let y0=Math.max(0,Math.min(row,last+1));y0<=Math.min(H-1,row);y0++){
     const n=(y0*W+i)*4
     const mix=Math.abs(tint)*47,total=opacity+mix
     out[n]=(opacity*r+mix*(tint>0?243:16))/total
     out[n+1]=(opacity*g+mix*(tint>0?201:105))/total
     out[n+2]=(opacity*blue+mix*(tint>0?114:113))/total
     out[n+3]=total
    }
   }
   last=row
  }
 }
 shadeCtx.putImageData(image,0,0)
 ctx.drawImage(shadeCanvas,0,0,w,h)
}

const factor=()=>F, sx=(a,b)=>((a-x)*C-(b-y)*S)*z+w/2,sy=(a,b)=>(((a-x)*S+(b-y)*C)*F-(V&&exaggeration?((anchor??ground(a,b))-baseHeight)*V*exaggeration:0))*z+h/2
function move(dx,dy){x+=dx*C+dy*S/F;y+=dy*C/F-dx*S}
function rotate(angle,pitch=+$('pitch').value){
 yaw=angle;$('pitch').value=clamp(pitch,15,72)
 const rad=(tilt?yaw:0)*Math.PI/180,t=tilt?+$('pitch').value*Math.PI/180:0
 C=Math.cos(rad);S=Math.sin(rad);F=Math.cos(t);V=Math.sin(t)
 $('north').firstElementChild.style.transform='rotate('+yaw+'deg)'
 $('orbit').hidden=!tilt
 if(data)min=.92*Math.min(w/(Math.abs(C)*data.width+Math.abs(S)*data.height),h/F/(Math.abs(S)*data.width+Math.abs(C)*data.height))
 paint()
}
function turn(degrees){$('orbit').classList.add('learned');rotate(yaw+degrees)}
$('leftTurn').onclick=()=>turn(-20)
$('rightTurn').onclick=()=>turn(20)
$('north').onclick=()=>rotate(0,48)
$('pitch').oninput=()=>rotate(yaw)
const title=f=>f.n||(['span','deck','falls'].includes(f.t)?f.m[0][0].toUpperCase()+f.m[0].slice(1):'')||(f.t==='building'?(f.m[8]||'Building'):'')
function index(d){
 grid=new Map();big=[];features=[]
 for(const [t,geometry,n,m] of d.items){
  if((t==='span'||t==='deck')&&!['pier','boardwalk'].includes(m[0]))continue
  let l=Infinity,r=-Infinity,u=Infinity,b=-Infinity
  for(const a of geometry)for(let j=0;j<a.length;j+=2){
   const X=a[j]/10,Y=a[j+1]/10;l=Math.min(l,X);r=Math.max(r,X);u=Math.min(u,Y);b=Math.max(b,Y)
  }
  let f={t,g:geometry,n,m,l,r,u,b,X:(l+r)/2,Y:(u+b)/2}
  features.push(f)
  if((r-l+300)*(b-u+300)>2000000){big.push(f);continue}
  for(let i=Math.floor(l/300);i<=Math.floor(r/300);i++)for(let j=Math.floor(u/300);j<=Math.floor(b/300);j++){
   const k=i*10000+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(f)
  }
 }
 d.items=null
}
function zoomAt(v,cx=w/2,cy=h/2){
 v=clamp(v,min,7);move((cx-w/2)*(1/z-1/v),(cy-h/2)*(1/z-1/v));z=v;paint()
}
function jump(i){
 if(!data)return
 clear();const [,lon,lat]=views[key][i];x=(lon-data.west)*data.dx;y=(data.north-lat)*110950
 z=clamp(w/(key==='myrtle_beach'&&i===3?690:1400),.42,1.3)
 const name=views[key][i][0]
 const span={'Airport':2400,'Memorial Stadium':590,'Botanical Garden':2150,'Lake Hartwell':3400,'Liberty Bridge':245,'Falls Park':705,'Beach':615,'Pier 14':390,'State Park Pier':540,'Ravenel Bridge':3900,'Gervais Street Bridge':880}[name]
 if(span)z=clamp(w/span,.12,4)
 if(key==='congaree'&&i===1)z=Math.min(w/1650,h/F/1750)
 if(key==='clemson'&&i===0)z=clamp(Math.min(w/1560,h/F/1150),.24,1.3)
 if(key==='columbia'&&i===0)z=clamp(Math.min(w/1200,h/F/900),.5,1.3)
 Array.from($('jumps').children).forEach((b,j)=>b.setAttribute('aria-pressed',shortcuts[key][j]===i));paint()
}
function clear(){selected=null;info.hidden=results.hidden=true;query.value='';for(let b of $('jumps').children)b.setAttribute('aria-pressed',false);paint()}
function resize(){
 if(!canvas.clientWidth)return
 w=canvas.clientWidth;h=canvas.clientHeight
 const scale=Math.min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(w*scale))canvas.width=Math.round(w*scale)
 if(canvas.height!==Math.round(h*scale))canvas.height=Math.round(h*scale)
 rotate(yaw)
 paint()
}
async function load(k){
 $('orbit').classList.remove('learned')
 const id=++seq
 picker.value=k;key=k;dem=null;anchor=null
 relief.value=k==='congaree'?'4':'1';exaggeration=+relief.value
 $('terrainPanel').hidden=true
 $('buildingKey').hidden=k==='congaree';$('trailKey').hidden=k!=='congaree';
 data=null;features=null;big=null;grid=null;targets=[];clear();resize();status.hidden=false;status.textContent='Loading '+picker.selectedOptions[0].text+'…'
 $('jumps').replaceChildren(...shortcuts[k].map((i,j)=>{
  const b=document.createElement('button'),name=views[k][i][0]
  b.setAttribute('aria-label',name);b.title=name
  for(const text of [name,compactNames[k][j]]){
   const label=document.createElement('span');label.textContent=text;b.append(label)
  }
  b.onclick=()=>jump(i);return b
 }))
 try{
  const [response,gridData]=await Promise.all([fetch(new URL('city/'+k+'.bin',document.baseURI)),readDEM(k).catch(()=>null)])
  if(!response.ok)throw Error('Missing map')
  const d=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
  if(id!==seq)return
  dem=gridData;relief.disabled=!dem;$('terrainPanel').hidden=false
  if(!dem){relief.value='0';exaggeration=0}
  index(d);data=d;resize();jump(k==='congaree'?1:0)
  cancelAnimationFrame(frame);draw();status.hidden=true
 }catch(e){if(id===seq){status.textContent='The map could not load. Check the connection and use a current browser. ';const b=document.createElement('button');b.textContent='Retry';b.onclick=()=>load(k);status.append(b)}}
}
function showMap(k){
 if(typeof k==='number')k=Object.keys(views)[k]
 if(dlg.open)dlg.close()
 panel.classList.add('urban')
 for(const id of ['regionsMode','placesMode','citiesMode'])$(id).setAttribute('aria-pressed',id==='citiesMode')
 $('mapbox').inert=true
 if(data&&k===key)resize();else load(k)
}
window.openCity=k=>{showMap(k);if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'})}
$('citiesMode').onclick=()=>showMap(key||'myrtle_beach')
for(const id of ['regionsMode','placesMode'])$(id).addEventListener('click',()=>{panel.classList.remove('urban');$('mapbox').inert=false;$('citiesMode').setAttribute('aria-pressed',false)})
picker.onchange=()=>load(picker.value)
$('expandCity').onclick=()=>$('full').click()
new MutationObserver(()=>{let t=panel.classList.contains('large')?'Exit full screen':'Full screen';$('expandCity').title=t;$('expandCity').setAttribute('aria-label',t)}).observe(panel,{attributes:true,attributeFilter:['class']})
new ResizeObserver(resize).observe(canvas)
$('closer').onclick=()=>zoomAt(z*1.6);$('farther').onclick=()=>zoomAt(z/1.6)
$('overview').onclick=()=>{if(data){clear();rotate(0,48);x=data.width/2;y=data.height/2;z=min;paint()}}
function view(on){if(on&&!tilt)$('orbit').classList.remove('learned');tilt=on;$('flat').setAttribute('aria-pressed',!tilt);$('raised').setAttribute('aria-pressed',tilt);resize()}
$('flat').onclick=()=>view(false);$('raised').onclick=()=>view(true);view(true)
let scenicHits=[]
function landscape(layers,trace){
 const ocean=layers.ocean?.[0]
 if(ocean){
  ctx.save();ctx.beginPath();trace(ocean);ctx.clip()
  for(const [meters,color] of [[320,'#55b3c6'],[145,'#65c5ca'],[66,'#81d7d1'],[24,'#b2e7da'],[6,'#ffffed']]){
   ctx.beginPath()
   for(const f of layers.coast||[])trace(f,0,ctx,false)
   ctx.strokeStyle=color;ctx.lineWidth=Math.max(1,meters*z);ctx.stroke()
  }
  if(z>.24){
   for(let i=1;i<=3;i++){
    ctx.save();ctx.translate((C-S)*z*i*12,(S+C)*F*z*i*12);ctx.strokeStyle='#ffffff96';ctx.setLineDash([14,6,4,7,29,26,7]);ctx.lineWidth=1.4
    ctx.beginPath();for(const f of layers.coast||[])trace(f,0,ctx,false);ctx.stroke();ctx.restore()
   }
  }
  ctx.restore()
 }
 for(const f of layers.channel||[]){
  if(f.n==='Reedy River'||f.n==='Congaree River')continue
  ctx.beginPath();trace(f,0,ctx,false);ctx.strokeStyle='#72bbcb';ctx.lineWidth=Math.max(1.6,Math.min(50,f.m[2]||9)*z);ctx.stroke()
 }
}
function drawPiersAndBoardwalks(layers,trace){
 scenicHits=[]
 if(z<.045)return
 for(const f of [...layers.deck||[],...layers.span||[]]){
  const [kind,,width]=f.m,isArea=f.t==='deck',walk=kind==='boardwalk'
  const size=Math.max(walk?2.8:3,width*z),lift=V*z*(walk?1.2:3)
  const path=new Path2D()
  trace(f,lift,path,isArea)
  const color=f===selected?'#ffaf4a':walk?'#c36028':'#c59361'
  if(z>.17){
   ctx.save();ctx.translate(lift*.44,lift+1);ctx.strokeStyle='#14333955';ctx.fillStyle='#14333955'
   if(isArea)ctx.fill(path);else{ctx.lineWidth=size+2;ctx.stroke(path)}ctx.restore()
  }
  ctx.lineWidth=isArea?1:size+Math.max(1.5,1.2*z);ctx.strokeStyle=walk?'#fff2ca':'#734727';ctx.stroke(path)
  if(isArea){ctx.fillStyle=color;ctx.fill(path)}else{ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke(path)}
  if(z>.4&&!isArea&&size>5){
   ctx.save();ctx.strokeStyle='#754b3280';ctx.setLineDash([.7,3]);ctx.lineWidth=size;ctx.stroke(path);ctx.restore()
  }
  scenicHits.push([f,path,isArea?0:size+7])
 }
}

function paint(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(){
 frame=0;if(!data||!canvas.clientWidth)return
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 x=clamp(x,0,data.width);y=clamp(y,0,data.height);z=clamp(z,min,7)
 baseHeight=ground(x,y)
 $('heightReadout').textContent=dem?'Center ≈ '+Math.round(baseHeight)+' m':'Elevation unavailable'
 const far=z<.105,mid=z<.29,up=tilt&&!mid
 const rx=w/(2*z)+12,ry=h/(2*z*F)+(up?200*V/F:0)+15+Math.min(450,exaggeration*65*V/F)
 const ax=Math.abs(C)*rx+Math.abs(S)*ry,ay=Math.abs(S)*rx+Math.abs(C)*ry
 const L=x-ax,R=x+ax,U=y-ay,B=y+ay
 let cand=features
 if(!far){
  let set=new Set(big)
  for(let a=Math.floor(L/300);a<=Math.floor(R/300);a++)for(let b=Math.floor(U/300);b<=Math.floor(B/300);b++){
   const part=grid.get(a*10000+b);if(part)for(const f of part)set.add(f)
  }
  cand=set
 }
 const layers={}
 for(const f of cand){
  if(f.l>R||f.r<L||f.b<U||f.u>B)continue
  if(far&&['parking','path','lane','other'].includes(f.t))continue
  ;(layers[f.t]??=[]).push(f)
 }
 ctx.fillStyle='#eeeade';ctx.fillRect(0,0,w,h)
 function trace(f,dy=0,p=ctx,close=true){
  for(const a of f.g){p.moveTo(sx(a[0]/10,a[1]/10),sy(a[0]/10,a[1]/10)-dy)
   for(let i=2;i<a.length;i+=2)p.lineTo(sx(a[i]/10,a[i+1]/10),sy(a[i]/10,a[i+1]/10)-dy)
   if(close)p.closePath()}
 }
 for(const [kind,col] of Object.entries(land)){
  if(kind===(key==='greenville'?'ocean':'water'))terrain()
  ctx.fillStyle=col;for(const f of layers[kind]||[]){ctx.beginPath();trace(f);ctx.fill('evenodd')}
 }
 ctx.lineJoin='round';ctx.lineCap='round'
 landscape(layers,trace)
 for(const [kind,[width,col]] of Object.entries(roads)){
  if(!layers[kind])continue
  ctx.beginPath();for(const f of layers[kind]){
   if(kind==='stream'&&(f.n==='Reedy River'||f.n==='Congaree River'))continue
   trace(f,0,ctx,false)
  }
  const trail=kind==='trail'||kind==='boardwalk'
  const size=Math.max(trail?(far?1.4:2.8):kind==='major'?1.9:.6,width*z)
  if(trail){ctx.strokeStyle='#fff8e9';ctx.lineWidth=size+1.8;ctx.stroke()}
  if(!far&&!trail&&kind!=='stream'){ctx.strokeStyle='#c2bbaa';ctx.lineWidth=size+1.4;ctx.stroke()}
  ctx.strokeStyle=col;ctx.lineWidth=size;ctx.stroke()
 }
 if((key==='charleston'||key==='congaree')&&z<.3){
  ctx.strokeStyle='#38756d';ctx.lineWidth=1;ctx.setLineDash([4,4])
  for(const f of layers.extent||[]){ctx.beginPath();trace(f);ctx.stroke()}ctx.setLineDash([])
 }
 drawPiersAndBoardwalks(layers,trace)
 targets=[]
 const build=layers.building||[]
 if(up)build.sort((a,b)=>(a.X-b.X)*S+(a.Y-b.Y)*C)
 for(const f of build){
  let [height]=f.m, rise=up?Math.min(height||0,200)*V*z:0
  const active=f===selected
  if(far){ctx.fillStyle=height?'#5f9489':'#a7b0aa';ctx.fillRect(sx(f.X,f.Y),sy(f.X,f.Y),Math.max(.9,13*z),Math.max(.9,13*z*F));continue}
  anchor=ground(f.X,f.Y)
  if(rise>.9){
   ctx.fillStyle=active?'#a65019':'#477b77';ctx.beginPath()
   for(const a of f.g)for(let j=2;j<a.length;j+=2){
    let X=sx(a[j-2]/10,a[j-1]/10),Y=sy(a[j-2]/10,a[j-1]/10),xx=sx(a[j]/10,a[j+1]/10),yy=sy(a[j]/10,a[j+1]/10)
    if(xx===X)continue;if(xx<X){[X,xx]=[xx,X];[Y,yy]=[yy,Y]}ctx.moveTo(X,Y);ctx.lineTo(xx,yy);ctx.lineTo(xx,yy-rise);ctx.lineTo(X,Y-rise);ctx.closePath()
   }
   ctx.fill('nonzero')
  }
  const path=new Path2D();trace(f,rise,path)
  ctx.fillStyle=active?'#ffad45':!height?'#bdc1b9':height>24?'#539795':height>12?'#77afa1':'#a5c9b9'
  ctx.fill(path,'evenodd');ctx.lineWidth=active?2:.65;ctx.strokeStyle=active?'#96350d':height?'#46736b':'#969a94';ctx.stroke(path)
  anchor=null;targets.push([f,path,rise])
 }
 const taken=[]
 function label(f,txt,X,Y,street=false,angle=0){
  if(!txt||txt.length>52||X<10||Y<10||Y>h-8||X>w-10)return
  ctx.font=(street?'500 11px':'bold 12px')+' Arial'
  const width=ctx.measureText(txt).width/2+7,sw=Math.abs(Math.cos(angle))*width+(street?8:26),sh=Math.abs(Math.sin(angle))*width+(street?12:24)
  if(X<sw||X>w-sw||taken.some(([a,b,c,d])=>Math.abs(a-X)<c+sw&&Math.abs(b-Y)<d+sh))return
  taken.push([X,Y,sw,sh]);ctx.save();ctx.translate(X,Y);ctx.rotate(angle);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3.3;ctx.strokeStyle='rgba(255,255,250,.95)';ctx.strokeText(txt,0,0);ctx.fillStyle=street?'#655d50':'#163f3c';ctx.fillText(txt,0,0);ctx.restore()
 }
 if(far){
  for(const [n,lon,lat] of views[key])label(null,n,sx((lon-data.west)*data.dx,(data.north-lat)*110950),sy((lon-data.west)*data.dx,(data.north-lat)*110950))
 }else{
  const names=new Set()
  for(let kind of ['falls','deck','span','beach','campus','park','building','point','other'])for(const f of layers[kind]||[]){
   if(!f.n||names.has(f.n)||f===selected||f.n.length>46)continue
   if(kind==='span'&&!/boardwalk|pier/i.test(f.n))continue
   if(kind==='point'&&f.m?.[1]==='node/582775470')continue
   if(kind==='point'&&((mid&&key!=='congaree')||['traffic_signals','bus_stop'].includes(f.m[0])))continue
   if(kind==='building'&&mid&&(f.r-f.l)*z<12)continue
   const X=sx(f.X,f.Y),Y=sy(f.X,f.Y)-(up&&kind==='building'?(f.m[0]||0)*V*z:0)
   if(X<0||X>w||Y<0||Y>h)continue
   label(f,f.n,X,Y-(kind==='span'?12:0));names.add(f.n)
  }
  for(const kind of ['boardwalk','trail','major','street','lane'])for(const f of layers[kind]||[]){
   if(!f.n||names.has(f.n))continue
   let a=f.g[0],j=a.length-2,X=sx(a[0]/10,a[1]/10),Y=sy(a[0]/10,a[1]/10),dx=sx(a[j]/10,a[j+1]/10)-X,dy=sy(a[j]/10,a[j+1]/10)-Y
   if(kind==='trail'||kind==='boardwalk'){
    // Use a straight portion of the trail instead of the chord across a loop.
    let longest=0
    for(let q=0;q<a.length-2;q+=2){
     const ax=sx(a[q]/10,a[q+1]/10),ay=sy(a[q]/10,a[q+1]/10)
     let dist=0,bx=ax,by=ay
     for(let r=q+2;r<a.length&&dist<190;r+=2){
      const cx=sx(a[r]/10,a[r+1]/10),cy=sy(a[r]/10,a[r+1]/10)
      dist+=Math.hypot(cx-bx,cy-by);bx=cx;by=cy
      const len=Math.hypot(cx-ax,cy-ay)
      if(len<.985*dist)break
      if(len>longest&&ax>0&&ax<w&&ay>0&&ay<h&&cx>0&&cx<w&&cy>0&&cy<h){
       longest=len;X=ax;Y=ay;dx=cx-ax;dy=cy-ay
      }
     }
    }
    if(!longest)continue
   }
   if(Math.hypot(dx,dy)<f.n.length*6.3)continue
   label(f,f.n,X+dx/2,Y+dy/2,true,Math.atan(dy/dx));names.add(f.n)
  }
 }
 if(selected){
  const X=sx(selected.X,selected.Y),Y=sy(selected.X,selected.Y)-(up&&selected.t==='building'?(selected.m[0]||0)*z*V:0)
  ctx.beginPath();ctx.arc(X,Y,6,0,Math.PI*2);ctx.fillStyle='#b0441b';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
 }
 const meters=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000].filter(i=>i*z<120).pop()||1
 $('scaleBar').textContent=meters>=1000?meters/1000+' km':meters+' m';$('scaleBar').style.width=meters*z+'px'
 $('cityHelp').textContent=key==='congaree'?'Mapped trails · Check park alerts before visiting':mid?'Zoom in to inspect buildings':'Select a building, boardwalk or pier'
}
function inspect(f){
 selected=f;paint();info.replaceChildren();info.hidden=false
 function put(t,s){const el=document.createElement(t);el.textContent=s;info.append(el);return el}
 const close=put('button','×');close.setAttribute('aria-label','Dismiss');close.onclick=clear
 put('strong',title(f))
 const m=f.m||[]
 if(f.t==='building'){
  if(m[8]&&f.n)put('div',m[8])
  put('div',m[0]?m[0]+' m · '+sources[m[1]]:'Height unknown')
  if(m[2])put('div','Stories: '+m[2])
  if(!dem&&m[3]!=null&&m[3]>-100)put('div','Ground elevation: '+m[3].toFixed(1)+' m')
  if(m[6]==='near')put('small','Inventory point matched within 6 m of this footprint.')
 }else put('div',String(m[0]||f.t).replaceAll('_',' '))
 if(f.t==='span'||f.t==='deck')put('small','Deck height and structural details are illustrative.')
 if(dem)put('div','USGS ground elevation ≈ '+Math.round(ground(f.X,f.Y))+' m')
 let id=m[f.t==='building'?5:1]
 if(id&&/^(way|node|relation)\/\d+$/.test(id)){const a=put('a','OpenStreetMap');a.href='https://www.openstreetmap.org/'+id;a.target='_blank';a.rel='noopener'}
}
function locate(f){
 if(f.t==='beach'&&f.n==='Myrtle Beach'){jump(4);return}
 if(key==='columbia'&&f.n==='University of South Carolina'){jump(0);return}
 if(key==='congaree'&&f.n==='Boardwalk Loop'){jump(1);return}
 if(key==='congaree'&&f.t==='reserve'){$('overview').click();return}
 x=f.X;y=f.Y;z=Math.max(z,Math.min(2.5,.6*w/Math.max(1,f.r-f.l),.5*h/Math.max(1,f.b-f.u)));z=Math.max(z,.4);results.hidden=true;query.value=title(f);inspect(f)}
const normalized=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'')
query.oninput=()=>{
 results.replaceChildren();let term=normalized(query.value);if(term==='usc')term='universityofsouthcarolina';if(term==='bju')term='bobjonesuniversity';if(term==='ccu')term='coastalcarolinauniversity'
 results.hidden=!term;if(!term||!features)return
 const seen=new Set()
 const matches=features.filter(f=>{if(!f.n&&f.t!=='building')return false;const a=normalized(title(f));return a&&a.includes(term)})
 matches.sort((a,b)=>title(a).length-title(b).length||(b.t==='building')-(a.t==='building'))
 for(const f of matches){
  if(seen.has(title(f)))continue;seen.add(title(f))
  const b=document.createElement('button');b.textContent=title(f)
  const sm=document.createElement('small');sm.textContent=f.t==='building'?'Building':String(f.m?.[0]||f.t).replaceAll('_',' ');b.append(sm)
  b.onclick=()=>locate(f);results.append(b);if(seen.size===8)break
 }
 if(!seen.size)results.textContent='No matching place in this map.'
}
query.onkeydown=e=>{if(e.key==='Enter'&&!results.hidden)results.firstElementChild?.click();if(e.key==='Escape')results.hidden=true}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.citysearch'))results.hidden=true})
const pos=e=>{let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
let fingers=new Map(),start,dragged,turning=false
canvas.oncontextmenu=e=>{if(tilt)e.preventDefault()}
function gesture(){
 let [a,b]=fingers.values()
 return !b?[...a,0]:[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
}
canvas.onpointerdown=e=>{if(!data)return;canvas.setPointerCapture(e.pointerId);turning=tilt&&!fingers.size&&(e.button===2||e.shiftKey);dragged=turning||fingers.size>0;start=pos(e);fingers.set(e.pointerId,start)}
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 const p=pos(e);if(!dragged&&Math.hypot(p[0]-start[0],p[1]-start[1])<4)return
 dragged=true;const [a,b,d]=gesture();fingers.set(e.pointerId,p);const [c,f,g]=gesture()
 if(turning){$('orbit').classList.add('learned');rotate(yaw+(c-a)*.42,+$('pitch').value-(f-b)*.25);return}
 if(d)zoomAt(z*g/d,a,b);move((a-c)/z,(b-f)/z);paint()
}
canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onpointerup=e=>{
 if(!fingers.delete(e.pointerId)||dragged||!data)return
 const [a,b]=pos(e)
 if(z<.29){zoomAt(z*2,a,b);return}
 for(let i=targets.length-1;i>=0;i--){
  const [f,path,rise]=targets[i]
  const width=(f.r-f.l)/2,depth=(f.b-f.u)/2
  if(Math.abs(a-sx(f.X,f.Y))>(Math.abs(C)*width+Math.abs(S)*depth)*z+1||Math.abs(b+rise/2-sy(f.X,f.Y))>(Math.abs(S)*width+Math.abs(C)*depth)*z*F+rise/2+1)continue
  const d=canvas.width/w
  for(let y0=0;y0<=rise+1;y0+=2)if(ctx.isPointInPath(path,a*d,(b-y0)*canvas.height/h,'evenodd')){inspect(f);return}
 }
 for(let i=scenicHits.length-1;i>=0;i--){
  const [f,path,size]=scenicHits[i],X=a*canvas.width/w,Y=b*canvas.height/h
  ctx.lineWidth=size||1
  if(size?ctx.isPointInStroke(path,X,Y):ctx.isPointInPath(path,X,Y)){inspect(f);return}
 }
 clear()
}
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomAt(z*Math.exp(-clamp(e.deltaY,-130,130)*.003),...pos(e))},{passive:false})
canvas.onkeydown=e=>{
 if(!data)return
 switch(e.key){case '+':case '=':zoomAt(z*1.5);break;case '-':zoomAt(z/1.5);break;case 'ArrowUp':move(0,-100/z);break;case 'ArrowDown':move(0,100/z);break;case 'ArrowLeft':move(-100/z,0);break;case 'ArrowRight':move(100/z,0);break;case 'Home':$('overview').click();break;default:return}
 e.preventDefault();paint()
}
})()
