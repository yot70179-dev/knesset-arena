const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,Z=V(0,0,1),scene=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.1,110)
scene.background=new T.Color(0x070a13);scene.fog=new T.FogExp2(0x101526,.023)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const floorMarks=[],fences=[]
function resize(){let e=document.querySelector('section');renderer.setSize(Math.min(1920,e.clientWidth*devicePixelRatio),Math.min(1080,e.clientHeight*devicePixelRatio),false)}
resize();addEventListener('resize',resize)
function texture(n,draw){let c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function mesh(g,m,p,parent=scene){let o=new T.Mesh(g,m);parent.add(o);o.position.copy(p);return o}
let std=(color,opt={})=>new T.MeshStandardMaterial({color,...opt}),glow=color=>new T.MeshBasicMaterial({color})
let dark=std(0x161b24),red=std(0xb52132),blue=std(0x1557bf),steel=std(0x546474,{metalness:.65}),white=glow(0xf2faff)
function box(x,y,z,p,m,a=0){let o=mesh(new T.BoxGeometry(x,y,z),m,p);o.rotation.z=a;return o}
function tube(a,b,r,m){let o=mesh(new T.CylinderGeometry(r,r,a.distanceTo(b),10),m,a.clone().lerp(b,.5));o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
const polar=(a,r,z)=>V(Math.cos(a)*r,Math.sin(a)*r,z)
let matTex=texture(2048,(c,n)=>{
 c.fillStyle='#a1afbb';c.fillRect(0,0,n,n)
 for(let i=0;i<120000;i++){c.fillStyle=i%2?'#34415112':'#ffffff17';c.fillRect(Math.random()*n,Math.random()*n,3,2)}
 c.translate(n/2,n/2);c.textAlign='center'
 for(let r of [342,355,860,875]){c.beginPath();c.arc(0,0,r,0,pi*2);c.strokeStyle='#465467';c.lineWidth=4;c.stroke()}
 c.fillStyle='#354559';c.font='italic 900 135px Arial';c.fillText('K / A',0,39)
 for(let i=0;i<8;i++){c.rotate(pi/4);c.fillStyle=i%2?'#25374a':'#84243a';c.font='bold 35px Arial';c.fillText(i%2?'K N E S S E T   •   A R E N A':'F I G H T    N I G H T',0,795)}
})
let floor=mesh(new T.CircleGeometry(8.33,8,pi/8),std(0xffffff,{map:matTex,roughness:.92}),V());floor.receiveShadow=true
let net=texture(128,(c,n)=>{c.strokeStyle='#0a0d14';c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(n,n);c.moveTo(n,0);c.lineTo(0,n);c.stroke()})
net.wrapS=net.wrapT=T.RepeatWrapping;net.repeat.set(20,13)
const dots=[],colors=[]
for(let i=0;i<8;i++){
 let a=i*pi/4,b=a-pi/8,p=polar(b,8.26,0),q=polar(b+pi/4,8.26,0),dir=polar(a,1,0)
 let group=new T.Group();scene.add(group);fences.push({dir,group})
 let panel=mesh(new T.PlaneGeometry(p.distanceTo(q),4.22),new T.MeshBasicMaterial({map:net,transparent:true,opacity:.76,side:T.DoubleSide,depthWrite:false}),polar(a,7.63,2.11),group)
 panel.rotation.order='ZXY';panel.rotation.set(pi/2,0,a+pi/2)
 for(let z of [.09,4.22])group.add(tube(p.clone().setZ(z),q.clone().setZ(z),.095,dark))
 group.add(tube(p,p.clone().setZ(4.32),.19,i===2?red:i===3?blue:dark))
 for(let j=0;j<4;j++)group.add(box(.4,.405,.034,p.clone().setZ(3.35+j*.12),white,b))
 for(let tier=0;tier<11;tier++){
  let r=11+tier*1.18,h=.4+tier*.73
  box(1.24,r*.82,.75,polar(a,r,h-.4),dark,a)
  for(let j=-tier-9;j<=tier+9;j++){
   if(Math.abs(j)%10===0)continue
   let loc=polar(a,r,h+.6).addScaledVector(polar(a+pi/2,1,0),j*.46)
   dots.push(loc);colors.push(Math.random()<.014?0xb1e3ff:Math.random()<.5?0x101728:0x171c2d)
  }
 }
 for(let z of [4.1,4.35,8.58])box(.15,z>8?19:14,.065,polar(a,z>8?24:17,z),glow(i%2?0xd93f55:0x4294e9),a)
 for(let j=0;j<2;j++){
  let l=polar(b,10,7.8+j*.46),r=polar(b+pi/4,10,7.8+j*.46);tube(l,r,.061,steel)
  for(let k=1;k<13;k++)box(.31,.4,.21,l.clone().lerp(r,k/13),white,a)
 }
}
for(let j=0;j<2;j++){
 let crowd=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial(),dots.length),dummy=new T.Object3D()
 dots.forEach((p,i)=>{dummy.position.copy(p);dummy.position.z+=j*.38;dummy.scale.set(...(j?[.135,.135,.174]:[.244,.21,.314]));dummy.updateMatrix();crowd.setMatrixAt(i,dummy.matrix);crowd.setColorAt(i,new T.Color(j&&colors[i]!==0xb1e3ff?0x302633:colors[i]))});scene.add(crowd)
}
scene.add(new T.HemisphereLight(0xe9f2ff,0x93776c,1.28))
for(let [x,y,z,p,c] of [[-4,-5,10,2.42,0xffefde],[4,4,6,2.4,0xc9e1ff],[6,-3,3,.85,0xd8ecff]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
 if(x<0){l.castShadow=true;l.shadow.mapSize.set(1536,1536);Object.assign(l.shadow.camera,{left:-9,right:9,top:9,bottom:-9});l.shadow.normalBias=.018}
}
const drops=[],blood=std(0x780b14),bead=new T.SphereGeometry(.029,6,5)
function splash(pt,dir){
 for(let i=0;i<15;i++){
  let o=mesh(bead,blood,pt);o.scale.setScalar(.55+Math.random())
  drops.push({o,v:dir.clone().multiplyScalar(Math.random()*2.5).add(V(Math.random()-.5,Math.random()*3-1.5,Math.random()*2.8))})
 }
}
function effects(dt){for(let i=drops.length-1;i>=0;i--){let {o,v}=drops[i];v.z-=12*dt;o.position.addScaledVector(v,dt);if(o.position.z<.012){o.position.z=.008;o.scale.set(1.8,1.2,.12);floorMarks.push(o);drops.splice(i,1);if(floorMarks.length>150)scene.remove(floorMarks.shift())}}}
cam.up.copy(Z)
box(16,1.6,3.5,V(0,10,1.47),dark)
function board(text,accent,bg='#091426'){
 return new T.MeshBasicMaterial({map:texture(512,(c,n)=>{
  c.fillStyle=bg;c.fillRect(0,0,n,n);c.fillStyle=accent;c.fillRect(0,0,n,17);c.fillRect(0,n-17,n,17)
  c.textAlign='center';c.translate(256,336);c.scale(1,4.2);c.font='italic 900 52px Arial';c.fillText(text,0,0,470)
 })})
}
let fascia=[board('FIGHT   NIGHT','#ff4657'),board('ARENA   /   01','#78bdff')]
let big=texture(1024,(c,n)=>{
 c.fillStyle='#0c1422';c.fillRect(0,0,n,n)
 for(let i=0;i<1024;i+=12){c.fillStyle='#171e32';c.fillRect(0,i,1024,4)}
 c.textAlign='center';c.font='bold 69px Arial';c.fillStyle='#ffcc58';c.fillText('M A I N   E V E N T',512,178)
 c.font='italic 900 147px Arial';c.fillStyle='white';c.fillText('KNESSET',512,414);c.fillText('ARENA',512,572)
 c.fillStyle='#ff4854';c.fillRect(0,650,512,38);c.fillStyle='#299aff';c.fillRect(512,650,512,38)
 c.font='bold 96px Arial';c.fillStyle='white';c.fillText('01   /   90 SEC',512,866)
})
function sign(a,r,h,w,d,m){
 let o=mesh(new T.PlaneGeometry(w,d),m,polar(a,r,h));o.rotation.order='ZXY';o.rotation.set(pi/2,0,a-pi/2);return o
}
const ledA=glow(0xff3245),ledB=glow(0x2696ff),roof=std(0x141826)
box(60,60,.4,V(0,0,-1),roof)
box(58,58,.26,V(0,0,18.3),roof)
let base=mesh(new T.CylinderGeometry(8.38,8.42,.9,8,1,false,pi/8),dark,V(0,0,-.47));base.rotation.x=pi/2
for(let j=0;j<8;j++){
 let a=j*pi/4,light=j%2?ledB:ledA
 box(.48,22,20,polar(a,25,8.8),roof,a)
 for(let h of [10.4,14.2,17.6]){
  box(1.36,20.8,.62,polar(a,24,h),steel,a)
  box(.16,20.4,.12,polar(a,23.21,h),light,a)
 }
 for(let h of [4.1,8.8])sign(a,h<5?16.76:23,h, h<5?13.9:18.7,.68,fascia[j%2])
 sign(a,23.8,12.4,8.8,2.74,fascia[1-j%2])
 const p=polar(a,10.42,0)
 for(let side of [-1,1]){
  const q=p.clone().addScaledVector(polar(a+pi/2,1,0),side*1.22)
  box(.45,.16,2.84,q.clone().setZ(.68),light,a)
  for(let z of [0,1,2])box(.5,.24,.04,q.clone().setZ(z),steel,a)
 }
 box(.46,2.66,.14,p.clone().setZ(2.13),light,a)
 box(.3,2.44,2.87,p.clone().setZ(.66),glow(0x03050a),a)
 for(let step=0;step<4;step++)box(.4,1.53,.22,polar(a,8.04+.38*step,-.14-step*.217),steel,a)
 for(let j=0;j<2;j++)tube(polar(a,4,13+j*.5),polar(a,24,16+j*.5),.087,steel)
 for(let k=0;k<18;k++)tube(polar(a,4+k,13+.15*k+.5*(k%2)),polar(a,5+k,13+.15*(k+1)+.5*((k+1)%2)),.041,steel)
 for(let rad of [7,13,19]){
  tube(polar(a-pi/8,rad,13+.15*(rad-4)),polar(a+pi/8,rad,13+.15*(rad-4)),.125,steel)
  tube(polar(a,rad,13),polar(a,rad,18),.035,steel)
 }
 for(let k=0;k<12;k++)box(.092,.118,.2,polar(a,10.9+k*1.15,k*.73+.03),white,a)
}
box(5.95,5.95,3.77,V(0,0,11.2),dark)
for(let j=0;j<4;j++){
 let a=j*pi/2
 sign(a+pi,-3,11.2,5.89,3.59,new T.MeshBasicMaterial({map:big}))
 for(let s of [-1,1])box(.08,6,.08,polar(a,3,11.2+1.86*s),j%2?ledA:ledB,a)
 tube(polar(a+pi/4,4,13),polar(a+pi/4,4,18),.065,steel)
}
const halo=texture(128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,clr] of [[0,'#ffffff'],[.12,'#cdf0ff77'],[.34,'#82bcff24'],[1,'#5699ff00']])grad.addColorStop(stop,clr)
 c.fillStyle=grad;c.fillRect(0,0,128,128)
})
const glowMat=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,transparent:true})
for(let i=0;i<32;i++){
 const spr=new T.Sprite(glowMat);spr.position.copy(polar(i*pi/16,9,7.63));spr.scale.setScalar(2.8);scene.add(spr)
}
const sets=new Map()
for(const o of scene.children.slice()){
 if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.material.map)continue
 if(!sets.has(o.material))sets.set(o.material,[])
 sets.get(o.material).push(o)
}
for(const [mat,objs] of sets){
 let batch=new T.InstancedMesh(new T.BoxGeometry(),mat,objs.length)
 objs.forEach((o,i)=>{let dim=o.geometry.parameters;o.scale.set(dim.width,dim.height,dim.depth);o.updateMatrix();batch.setMatrixAt(i,o.matrix);scene.remove(o);o.geometry.dispose()})
 scene.add(batch)
}
const fill=new T.DirectionalLight(0xfff4ed,.87);fill.position.set(0,-8,4);scene.add(fill)
