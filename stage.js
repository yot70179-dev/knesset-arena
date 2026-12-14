const T=THREE,V=(...a)=>new T.Vector3(...a),pi=Math.PI,Z=V(0,0,1),scene=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.1,110)
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true})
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
const drops=[],blood=std(0x780b14),bead=new T.SphereGeometry(.029,6,5)
function splash(pt,dir){
 for(let i=0;i<15;i++){
  let o=mesh(bead,blood,pt);o.scale.setScalar(.55+Math.random())
  drops.push({o,v:dir.clone().multiplyScalar(Math.random()*2.5).add(V(Math.random()-.5,Math.random()*3-1.5,Math.random()*2.8))})
 }
}
function effects(dt){for(let i=drops.length-1;i>=0;i--){let {o,v}=drops[i];v.z-=12*dt;o.position.addScaledVector(v,dt);if(o.position.z<.012){o.position.z=.008;o.scale.set(1.8,1.2,.12);floorMarks.push(o);drops.splice(i,1);if(floorMarks.length>150)scene.remove(floorMarks.shift())}}}

cam.up.copy(Z)
scene.add(new T.HemisphereLight(0xfff4ea,0xaeaeba,1.58))
for(let [x,y,z,c,p] of [[-4,-6,8,0xfff5dd,1.87],[2,-5,4,0xc2d7ff,.94],[-4,4,5,0xffb16a,3.4]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
}
const faces=new T.TextureLoader().load(location.protocol==='file:'?offlinePortrait:'faces.png')
faces.colorSpace=T.SRGBColorSpace
const shade=texture(128,(c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#1b100cdd');g.addColorStop(.55,'#27131277');g.addColorStop(1,'#1e122000');c.fillStyle=g;c.fillRect(0,0,n,n)})
function portrait(i){
 const geo=new T.PlaneGeometry(3.16,2.52),uv=geo.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setX(j,(uv.getX(j)+i)*.5)
 return mesh(geo,new T.MeshBasicMaterial({map:faces,alphaTest:.24,transparent:true,depthWrite:true}),V())
}
