// Sail, navigate, deliver and return to Home Quay.
const $=id=>document.getElementById(id), craft=group(scene,0,0,0),boat=group(craft,0,0,0)
const hull=cyl(boat,ink,0,.55,0,1.48,.91,1.18,10);hull.scale.z*=2.06
const deck=cyl(boat,0xcd8148,0,1.16,0,1.47,1.47,.18,10);deck.scale.z*=2.06
const trim=cyl(boat,cream,0,1,0,1.45,1.4,.18,10);trim.scale.z*=2.06
cyl(boat,wood,0,4,-.65,.07,.12,7.8)
box(boat,wood,0,2.15,-.65,4.8,.11,.11)
function cloth(y1,y2,w1,w2,color){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-w1,y1,-.63,w1,y1,-.63,w2,y2,-.63,-w2,y2,-.63],3))
 geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
 boat.add(new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide})))
}
cloth(2.24,2.64,2.32,2.14,red);cloth(2.64,6.28,2.14,.55,cream);cloth(6.28,7.48,.55,.025,red)
box(boat,red,.66,7.72,-.65,1.38,.5,.06)
box(boat,red,0,4.15,-.59,1.28,1.28,.05).rotation.z=Math.PI/4
box(boat,cream,0,4.15,-.55,.65,.65,.06).rotation.z=Math.PI/4
for(const x of [-.98,.98]){
 box(boat,wood,x,1.55,.76,.65,.65,.8)
 box(boat,gold,x,1.56,.76,.13,.69,.82)
}
const sailor=group(boat,0,1.28,1.72)
for(const x of [-.18,.18])box(sailor,ink,x,.29,0,.26,.56,.32)
cyl(sailor,gold,0,.82,0,.32,.48,.84)
mesh(sailor,ball,0xad6042,0,1.47,0,.38,.39,.4)
cyl(sailor,red,0,1.77,0,.36,.51,.38);cyl(sailor,red,0,1.61,0,.6,.6,.08)
box(sailor,ink,0,.9,.37,.52,.54,.2)
const wake=Array.from({length:44},()=>lump(craft,0xe2fbf0,0,.08,0,.3,.1,.6))
const parcels=[]
for(let i=0;i<28;i++){
 const a=i*2.4,r=35+(i*43)%148,x=sin(a)*r,z=cos(a)*r
 if(islands.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+5))continue
 const g=group(scene,x,1,z)
 box(g,gold,0,0,0,1.5,1.5,1.5);box(g,cream,0,0,0,.35,1.6,1.6)
 parcels.push(g)
}
const beacon=group(scene,0,0,0)
cyl(beacon,gold,0,4,0,.96,.02,1.35,5)
const ring=new T.Mesh(new T.TorusGeometry(6,.13,6,50),new T.MeshBasicMaterial({color:gold}))
ring.rotation.x=Math.PI/2;beacon.add(ring)
let heading=-.05,look=0,velocity=0,boost=1,time=0,delivered=new Set(),cargo=0,port=ports[0],mode='',last=performance.now(),drag=null,zoom=18
craft.position.z=17
const keys=new Set(),distance=p=>Math.hypot(p.x-craft.position.x,p.z-craft.position.z)
let ctx
function ding(){
 try{
 ctx??=new AudioContext()
 const o=ctx.createOscillator(),gain=ctx.createGain()
 o.frequency.setValueAtTime(860,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(440,ctx.currentTime+.16)
 gain.gain.setValueAtTime(.07,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.27)
 o.connect(gain);gain.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.28)
 }catch{}
}
function remaining(){
 const open=ports.slice(0,4).filter(p=>!delivered.has(p))
 return open.length?open:[ports[4]]
}
function panel(name){
 mode=name;keys.clear()
 $('modal').hidden=!name
 $('map').style.display=name==='map'?'block':'none'
 $('title').textContent=name==='map'?'Sailing chart':name==='win'?'All letters delivered':'Voyage paused'
 $('note').textContent=name==='map'?'Click a gold port to set course. North is up.':name==='win'?'Home safe in '+Math.round(time)+' s • '+cargo+' salvage crates':'Deliver to four docks, then sail home. Collect crates for gusts.'
 $('resume').textContent=name==='win'?'New voyage':'Return to sea'
 if(name==='map')chart($('map'),true)
}
function closePanel(){
 if(mode==='win'){
  delivered.clear();time=0;cargo=0;boost=1;heading=-.12;velocity=0;port=ports[0]
  craft.position.set(0,0,17);parcels.forEach(p=>p.visible=true)
 }
 panel('')
}
function deliver(){
 if(distance(port.dock)>7)return
 ding();delivered.add(port);velocity=0
 if(port===ports[4])return panel('win')
 port=remaining().sort((a,b)=>distance(a.dock)-distance(b.dock))[0]
}
function sail(dt){
 time+=dt
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 heading+=(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'))*dt*1.75
 const gust=held('ShiftLeft','ShiftRight')&&boost>0.025&&velocity>1
 boost=Math.max(0,Math.min(1,boost+dt*(gust?-.32:.065)))
 const desired=held('KeyW','ArrowUp')*(gust?31:16)-held('KeyS','ArrowDown')*9
 velocity+=(desired-velocity)*(1-Math.exp(-dt*3))
 const pos=craft.position
 pos.x+=sin(heading)*velocity*dt;pos.z-=cos(heading)*velocity*dt
 for(const p of islands){
  const d=distance(p)
  if(d<p.r+2){
   pos.x=p.x+(pos.x-p.x)*(p.r+2)/d;pos.z=p.z+(pos.z-p.z)*(p.r+2)/d
   velocity*=.65
  }
 }
 if(pos.length()>225)pos.setLength(225)
 for(const g of parcels){
  g.rotation.y=time;g.position.y=1+.18*sin(time*3+g.position.x)
  if(g.visible&&distance(g.position)<3){cargo++;boost=1;g.visible=false;ding()}
 }
 craft.rotation.y=-heading;boat.position.y=.11*sin(time*2);boat.rotation.z=.035*sin(1.6*time)
 wake.forEach((w,i)=>{
  const t=(i/44+time*.84)%1
  w.position.set((i%2?1:-1)*(1+t*3),.11,1+t*10)
  w.scale.setScalar((1-t)*.54*Math.min(1,Math.abs(velocity)/9));w.scale.z*=2
 })
 for(const r of rotors)r.rotation.z=time*.69
 sea.material.uniforms.time.value=time
 beacon.position.set(port.dock.x,.32,port.dock.z)
 beacon.rotation.y=time
 if(drag===null)look*=Math.exp(-dt*3)
}
function chart(canvas,big){
 const c=canvas.getContext('2d'),s=canvas.width,k=s/(big?480:420)
 c.setTransform(1,0,0,1,s/2,s/2);c.fillStyle='#134055';c.fillRect(-s/2,-s/2,s,s)
 c.strokeStyle='#275567';c.lineWidth=1
 for(let i=-5;i<=5;i++){
  c.beginPath();c.moveTo(i*40*k,-s/2);c.lineTo(i*40*k,s/2);c.moveTo(-s/2,i*40*k);c.lineTo(s/2,i*40*k);c.stroke()
 }
 function dot(p,r,color){
  c.fillStyle=color;c.beginPath();c.arc(p.x*k,p.z*k,r,0,tau);c.fill()
 }
 for(const p of islands){dot(p,p.r*k,'#ecc287');dot(p,p.r*k*.8,'#549a78')}
 if(big)for(const p of parcels)if(p.visible)dot(p.position,3,'#83e6ff')
 c.strokeStyle='#ffdc89';c.setLineDash([4,4]);c.lineWidth=2;c.beginPath();c.moveTo(craft.position.x*k,craft.position.z*k);c.lineTo(port.dock.x*k,port.dock.z*k);c.stroke();c.setLineDash([])
 c.textAlign='center';c.font='bold 17px Trebuchet MS'
 for(const p of ports){
  dot(p.dock,big?8:4,delivered.has(p)?'#58f5b1':remaining().includes(p)?'#ffcb4d':'#8199aa')
  if(big){c.fillStyle='white';c.fillText((delivered.has(p)?'✓ ':'')+p.name,p.x*k,(p.z-p.r)*k-7)}
 }
 c.fillStyle='#fff1cf';c.fillText('N',0,-s/2+20)
 c.save();c.translate(craft.position.x*k,craft.position.z*k);c.rotate(heading);c.fillStyle='white';c.beginPath();c.moveTo(0,-9);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.fill();c.restore()
}
function render(){
 const {x,z}=craft.position,a=heading+look
 camera.position.set(x-sin(a)*zoom,zoom*.54,z+cos(a)*zoom)
 camera.lookAt(x+sin(a)*7,4.2,z-cos(a)*7)
 renderer.render(scene,camera)
 const d=Math.round(distance(port.dock)),delta=Math.atan2(port.dock.x-x,z-port.dock.z)-heading
 const turn=Math.atan2(sin(delta),cos(delta))
 $('compass').textContent=(turn<-.16?'◀  ':turn>.16?'▶  ':'▲  ')+port.name.toUpperCase()+'   '+d+' m'
 $('quest').textContent=delivered.size>=4?'Return home':'Island mail run'
 $('progress').textContent=Math.min(4,delivered.size)+' / 4 delivered　•　'+cargo+' crates'
 $('speed').textContent=Math.round(Math.abs(velocity))+' m/s　⚡ Gust '+Math.round(boost*100)+'%'
 const marker=new T.Vector3(port.dock.x,6,port.dock.z).project(camera)
 $('target').hidden=Math.abs(marker.x)>.8||marker.z>1||marker.y>.6||d<10
 $('target').style.left=(marker.x+1)*50+'%';$('target').style.top=(1-marker.y)*50+'%'
 $('target').textContent=port.name+' · '+d+' m'
 $('prompt').hidden=distance(port.dock)>7&&time>7
 $('prompt').textContent=distance(port.dock)<=7?(port===ports[4]?'E　Finish voyage':'E　Deliver mail'):'Sail to the gold ring'
 chart($('chart'),false)
}
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(!mode){sail(dt);render()}
 requestAnimationFrame(frame)
}
onkeydown=e=>{
 if(e.repeat)return
 if(mode==='win'){if(e.code==='Enter')closePanel();return}
 if(['KeyM','Escape','KeyP'].includes(e.code)){panel(mode?'':e.code==='KeyM'?'map':'pause');return}
 if(!mode){keys.add(e.code);if(e.code==='KeyE')deliver()}
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();drag=null}
$('chart').onclick=()=>{if(!mode)panel('map')}
$('resume').onclick=closePanel
$('map').onclick=e=>{
 const r=e.target.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*480,z=((e.clientY-r.top)/r.height-.5)*480
 const match=remaining().find(p=>Math.hypot(x-p.x,z-p.z)<p.r+12||Math.hypot(x-p.dock.x,z-p.dock.z)<14)
 if(match){port=match;panel('')}
}
renderer.domElement.onpointerdown=e=>drag=e.clientX
onpointermove=e=>{if(drag!==null){look+=(drag-e.clientX)*.006;drag=e.clientX}}
onpointerup=()=>drag=null
onwheel=e=>zoom=Math.max(11,Math.min(24,zoom+e.deltaY*.01))
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);render()}
requestAnimationFrame(frame)
