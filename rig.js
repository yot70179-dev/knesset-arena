function build(asset,i){
 const group=new T.Group(),bones={},joints={},mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,side:T.DoubleSide})
 scene.add(group)
 for(const [name,[v,c,idx]] of Object.entries(asset)){
  if(name==='hair')continue;
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));geo.setAttribute('color',new T.Uint8BufferAttribute(c.flat(),3,true));geo.setIndex(idx.flat());geo.computeVertexNormals()
  const b=bones[name]=new T.Bone();group.add(b);b.name=name
  let part=mesh(geo,name==='Head'?new T.MeshStandardMaterial({vertexColors:true,roughness:.64,side:T.DoubleSide}):mat,V(),b);if(name.startsWith("Fist."))part.visible=false;part.castShadow=true;part.receiveShadow=true
 }
 const strands=[]
 for(const line of asset.hair)for(let j=1;j<line.length;j++)strands.push(...line[j-1],...line[j])
 const hair=new T.BufferGeometry();hair.setAttribute('position',new T.Float32BufferAttribute(strands,3))
 bones.Head.add(new T.LineSegments(hair,new T.LineBasicMaterial({color:i?0x999697:0xb9b5b2,transparent:true,opacity:.51})))
 const shadow=mesh(new T.PlaneGeometry(2.45,1.24),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),V())
 for(let side of ['L','R']){
  let glove=mesh(new T.SphereGeometry(1,24,16),i?blue:red,V(0,.174,-.014),bones['Fist.'+side]);glove.scale.set(.223,.232,.228);glove.castShadow=true
  const thumb=mesh(new T.SphereGeometry(1,16,12),i?blue:red,V(side==='L'?-.126:.126,.148,.124),bones['Fist.'+side])
  thumb.scale.set(.116,.16,.103)
  const seam=mesh(new T.TorusGeometry(.169,.011,8,32),white,V(0,.043,0),bones['Fist.'+side]);seam.rotation.x=pi/2
  let cuff=mesh(new T.CylinderGeometry(.159,.164,.13,20),dark,V(0,.014,0),bones['Fist.'+side])
  let stripe=mesh(new T.CylinderGeometry(.164,.165,.02,20),white,V(0,.051,0),bones['Fist.'+side])
 }
 return {shadow,group,bones,i,pos:V(),forward:V(),hp:100}
}
const smooth=(a,b,t)=>a+(b-a)*t
function pose(p,f,t){
 const {bones:b,group:g}=p
 let n=Math.floor(f)-1,k=f-n-1
 for(let [name,o] of Object.entries(b)){
  let a=frames[n][name],d=frames[n+1]?.[name]||a
  o.position.fromArray(a).lerp(V().fromArray(d),k)
  o.quaternion.set(a[4],a[5],a[6],a[3]).slerp(new T.Quaternion(d[4],d[5],d[6],d[3]),k)
  o.scale.setScalar(1)
 }
 let z=p.forward,angle=Math.atan2(z.x,-z.y)
 g.position.copy(p.pos);g.rotation.set(-p.hit*.78,0,angle,'ZXY')
 let w=p.move?Math.pow(Math.sin(pi*clamp((f-p.move[4])/(p.move[6]-p.move[4]),0,1)),1.9):0
 let id=moves.indexOf(p.move),breath=.026*Math.sin(t*3.5+p.i*2)
 for(let [name,o] of Object.entries(b)){
  if(!/Foot|Shin|Thigh/.test(name))o.position.z+=breath
 }
 b.Head.scale.setScalar(.985)
 const side=p.i?-1:1,offset=Math.max(0,2.07-players[0].pos.distanceTo(players[1].pos))*.5
 b.Head.position.add(V(-side*offset,0,0).applyAxisAngle(Z,-angle))
 b.Head.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(Z,side*(lobby?turn:.52+.13*w)-angle))
 b.Head.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-side*p.hit*.7))
 if(!p.walk&&!lobby){
  b.Chest.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(Z,(p.i?.83:-.83)*(1-.55*w)))
 
 }
 if(!p.walk){
  for(let s of [-1,1]){
   const suffix=s===1?'.L':'.R',u=b['Upper'+suffix],l=b['Lower'+suffix],hand=b['Fist'+suffix]
   const from=u.position.clone(),low=p.guard===2
   const target=V(s*(p.guard?.215:lobby?.55:.42),p.guard?-.76:-.59,(low?1.99:p.guard?3.24:lobby?2.53:2.78)+breath)
   if((id===0||id===2||id===4)&&s===1||(id===1||id===3||id===5)&&s===-1){
    let hook=id===2||id===5,upper=id===3
    target.lerp(V(hook?-.08:s*.09,upper?-1.08:hook?-1.02:-1.55,id>=4?2.04:upper?3.38:hook?3.22:3.04),w)
    if(hook)target.x+=s*.52*Math.sin(2*pi*(f-p.move[4])/(p.move[6]-p.move[4]))*w
    if(upper)target.z-=.61*Math.sin(2*pi*(f-233)/23)*w
   }
   const d=target.sub(from),dist=clamp(d.length(),.19,1.146);d.normalize()
   const bend=V(s*(id===2?w*1.7:.45),.025,-1);bend.addScaledVector(d,-bend.dot(d)).normalize()
   const half=(.61**2-.54**2+dist**2)/(2*dist)
   l.position.copy(from).addScaledVector(d,half).addScaledVector(bend,Math.sqrt(Math.max(.001,.61**2-half**2)))
   hand.position.copy(from).addScaledVector(d,dist)
   for(let [bone,end] of [[u,l],[l,hand]])bone.quaternion.setFromUnitVectors(V(0,1,0),end.position.clone().sub(bone.position).normalize())
   hand.quaternion.copy(l.quaternion)
  }
 }

 if(!p.walk){
  for(let s of [1,-1]){
   const k=s>0?".L":".R",th=b["Thigh"+k],shin=b["Shin"+k],foot=b["Foot"+k]
   const check=false
   const lower=check?.53:.147
   foot.position.set(.32*s,s>0?-.355:.36,lower)
   th.position.z=1.163
   shin.position.copy(th.position).lerp(foot.position,.5)
   shin.position.y-=check?.416:.125
   for(let [a,e] of [[th,shin],[shin,foot]]){
    let dir=e.position.clone().sub(a.position)
    a.scale.y=dir.length()/.56
    a.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
   }
   foot.quaternion.setFromEuler(new T.Euler(-2.858,0,s*.08,"ZXY"))
  }
 }
 g.updateMatrixWorld(true)
 const world=(n,y=0)=>b[n].localToWorld(V(0,y,0))
 p.head=world('Head',.87);p.torso=world('Chest',.65)
 p.gloves=['L','R'].map(s=>world('Fist.'+s,.185))
 p.arms=['L','R'].map(s=>world('Lower.'+s))
 p.shadow.position.set(p.pos.x,0,.015)
 p.tip=p.gloves[id===4||id===0||id===2?0:1]
}
function strike(p,q){
 if(!p.move||p.scored||Math.abs(p.t-p.move[5])>4.5)return
 let id=moves.indexOf(p.move),tip=p.tip
 let blocked=false
 const low=id>=4
 if(q.guard===(low?2:1)){
  const path=new T.Line3(tip.clone().addScaledVector(p.forward,-.77),tip)
  for(let j=0;j<2;j++)for(let t=0;t<=1;t+=.2){
   let point=q.arms[j].clone().lerp(q.gloves[j],t)
   if(path.closestPointToPoint(point,true,V()).distanceTo(point)<(low?.72:.56))blocked=true
  }
 }
 let hitHead=tip.distanceTo(q.head)<1.05,body=tip.distanceTo(q.torso)<.78
 if(!hitHead&&!body)return
 blocked=q.guard===(low?2:1)
 impact(p,q,blocked)
 cue(blocked?'block':p.finisher?'heavy':'hit');p.scored=true
 if(!blocked&&p.finisher){victorySound(p.fighter===0?0:1);flash=performance.now()+450}
 let damage=blocked?0:p.move[7]+(p.finisher?(mode==='career'&&p.i===0&&!bonus?10:4):0)
 q.hp=Math.max(0,q.hp-damage);q.hit=blocked?.03:.18
 q.pos.addScaledVector(p.forward,blocked?.025:p.finisher?.22:.09)
 if(!blocked&&hitHead&&bleed)splash(tip,p.forward)
 msg.textContent=blocked?'חסימה':(p.finisher?'אגרוף מיוחד':p.move[0])+'  −'+damage;notice=.5;msg.hidden=false
}










