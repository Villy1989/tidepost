// Tidepost • island construction, shore rings and animated sea
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.1,850)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
renderer.setSize(innerWidth,innerHeight)
document.body.prepend(renderer.domElement)
scene.background=new T.Color(0x86dbfc)
scene.fog=new T.FogExp2(0xa6e3f2,.0044)
scene.add(new T.HemisphereLight(0xfff6eb,0xb5d8fd,1.85))
const sun=new T.DirectionalLight(0xffecd5,2.2)
sun.position.set(-60,95,32);scene.add(sun)
let state=97
const rand=()=> (state=(state*16807)%2147483647)/2147483647
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos
function group(parent,x,y,z){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const terrain=group(scene,0,0,0),rotors=[],materials=new Map()
const cube=new T.BoxGeometry(), stone=new T.DodecahedronGeometry(1),ball=new T.SphereGeometry(1,12,8)
function mesh(parent,geo,color,x,y,z,w,h,d){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
 const obj=new T.Mesh(geo,materials.get(color))
 obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
}
const box=(g,c,...dims)=>mesh(g,cube,c,...dims)
const lump=(g,c,...dims)=>mesh(g,stone,c,...dims)
const shapes={}
function cyl(g,c,x,y,z,rt,rb,h,n=12){
 const key=rt/rb+':'+n
 return mesh(g,shapes[key]??=new T.CylinderGeometry(rt/rb,1,1,n),c,x,y,z,rb,h,rb)
}
const pine=0x155d57,wood=0x673d34,cream=0xffefc4,red=0xdc4332,ink=0x16344a,gold=0xffba35
function tree(g,x,y,z,s){
 cyl(g,wood,x,y+s,z,.15*s,.24*s,s*2,6)
 for(let i=0;i<3;i++)cyl(g,[pine,0x218066,0x42a564][i],x,y+s*(1.7+i*.9),z,0,s*(1.23-i*.21),s*2.7,7)
}
function house(g,x,y,z,c){
 box(g,cream,x,y+1.8,z,5,3.6,4)
 for(const side of [-1,1]){
  box(g,c,x+side*1.45,y+4.3,z,3.7,.34,5.2).rotation.z=-side*.53
  box(g,ink,x+side*1.5,y+2,z+2.03,.8,1,.12)
 }
 box(g,wood,x,y+1.2,z+2.05,1,2.4,.15)
 box(g,cream,x+1.5,y+5,z-1,.7,2,.7)
}
function tower(g,y,type){
 if(type===2){
  for(const x of [-6,6]){box(g,0x6d5261,x,y+8,0,4,18,5);cyl(g,gold,x,y+20,0,0,4,6,4)}
  box(g,0xbe6446,0,y+15,0,18,3,5)
  cyl(g,gold,0,y+21,0,0,3,9,5)
 }else{
  for(let i=0;i<5;i++)cyl(g,i%2&&type===0?red:cream,0,y+i*3+1.5,0,3.6-i*.35,4-i*.35,3.03)
  cyl(g,ink,0,y+15,0,3.4,3.4,.7)
  cyl(g,0xffc631,0,y+17,0,1.9,2.2,3)
  cyl(g,red,0,y+20,0,0,3.4,4)
  if(type===1){
   const r=group(scene,g.position.x,y+12,g.position.z+4);rotors.push(r)
   for(let i=0;i<4;i++){
    const arm=group(r,0,0,0);arm.rotation.z=i*tau/4
    box(arm,wood,0,5,0,.42,11,.4);box(arm,cream,1.1,6,0,2,8,.18)
   }
  }
 }
}
const ports=[
 {name:'Ember Light',x:-17,z:-51,r:23,type:0},
 {name:'Windfall',x:102,z:-128,r:24,type:1},
 {name:'Sun Gate',x:143,z:35,r:28,type:2},
 {name:'Northstar',x:-93,z:91,r:22,type:1},
 {name:'Home Quay',x:-95,z:-109,r:26,type:0}
]
const islands=[...ports]
function island(p){
 const {x,z,r,type}=p,g=group(terrain,x,0,z)
 const base=type===undefined?r*.55:6
 cyl(g,0x37dac8,0,.025,0,r*1.2,r*1.2,.1,20)
 cyl(g,0xfff8d9,0,.12,0,r,r*1.04,.1,20)
 cyl(g,0xfad58b,0,.58,0,r*.83,r,1.22,20)
 cyl(g,0x856658,0,base/2,0,r*.61,r*.78,base,12)
 cyl(g,0x90bd50,0,base,0,r*.62,r*.68,1.1,12)
 for(let i=0;i<23;i++){
  const a=i*tau/23,scale=.8+rand()*.4
  lump(g,[0x776161,0x554e59,0xa17e66][i%3],r*.77*sin(a),1,r*.77*cos(a),r*.18,base*.63*scale,r*.18)
  tree(g,sin(a)*r*.53,base,cos(a)*r*.53,.55+rand()*1.45)
 }
 if(type===undefined){
  cyl(g,0x706172,0,base*1.42,0,0,r*.6,base*2,7)
  return
 }
 tower(g,base,type)
 house(g,-r*.33,base+.4,r*.23,red);house(g,r*.29,base+.4,r*.32,0x258591)
 p.dock={x,z:z+r+4}
 for(let i=0;i<13;i++)box(g,0xb67548,0,1,r-8+i,4,.35,.92)
 for(let i=0;i<4;i++)for(const s of [-2,2])cyl(g,wood,s,.9,r-7+i*3.5,.19,.23,2.8)
}
ports.forEach(island)
for(const [x,z,r] of [[39,-42,12],[-59,15,14],[42,62,17],[-154,-8,19],[12,-162,16],[165,-52,19],[0,145,22],[-174,134,14]]){
 const p={x,z,r};islands.push(p);island(p)
}
for(let i=0;i<40;i++){
 const a=i*tau/40,r=298+rand()*50,h=30+rand()*95
 cyl(terrain,0x446483,r*sin(a),h/2-5,r*cos(a),0,56,h,6)
 cyl(terrain,0xe5f7ff,r*sin(a),h*.86-5,r*cos(a),0,16,h*.28,6)
 for(let j=0;j<5;j++)lump(terrain,0xfffaf0,r*sin(a)+j*11,h+28+rand()*9,r*cos(a),18,8+rand()*9,14)
}
// Batch the static scenery by geometry for one draw per shape.
terrain.updateMatrixWorld(true)
const batches=new Map()
terrain.traverse(o=>{if(o.isMesh){if(!batches.has(o.geometry))batches.set(o.geometry,[]);batches.get(o.geometry).push(o)}})
for(const [geo,items] of batches){
 const batch=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),items.length)
 items.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);batch.setColorAt(i,o.material.color)})
 scene.add(batch)
}
scene.remove(terrain)
const sea=new T.Mesh(new T.PlaneGeometry(1100,1100),new T.ShaderMaterial({
 uniforms:{time:{value:0}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;uniform float time;
 void main(){
 vec2 q=p.xz;float d=distance(cameraPosition,p);
 float a=sin(q.x*.077+cos(q.y*.11))+sin(q.y*.125+time*.3);
 vec3 c=mix(vec3(.028,.30,.54),vec3(.03,.74,.75),.46+.17*a);
 float w=sin(q.y*3.+sin(q.x*1.3+time)+time*2.)+sin(q.x*.95+q.y*1.7-time);
 c+=vec3(.44,.36,.28)*smoothstep(1.77,1.99,w);
 gl_FragColor=vec4(mix(c,vec3(.64,.87,.94),smoothstep(60.,330.,d)),1.);
 }`
}))
sea.rotation.x=-Math.PI/2;scene.add(sea)

