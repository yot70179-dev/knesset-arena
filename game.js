const moves=[
 ['ישר','J','□',2,101,110,120,7,1.95],['קרוס','K','△',3,121,130,140,10,2.07],
 ['הוק','U','L1',4,209,220,232,13,1.92],['אפרקאט','I','R1',5,233,245,256,15,1.87],
 ['קדמית','L','×',0,141,158,174,14,2.35],['מעגלית','O','○',1,175,192,208,16,2.26],
 ['לראש','P','L1+×',10,257,275,292,20,2.17]]
const $=s=>document.querySelector(s),go=$('#go'),msg=$('#msg'),pad=$('#pad')
const keys=new Set(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let running=false,training=false,user=0,over=false,left=90,players=[],prevButtons=[],cool=1,notice=0
let lobby=true
const dialog=$('dialog')
function pick(index){user=typeof index==='number'?index:1-user;$('#redPick').classList.toggle('active',!user);$('#bluePick').classList.toggle('active',!!user);cue(user?'blue':'red');$('#choose').textContent=user?'‹  גדי איזנקוט  ›':'‹  בנימין נתניהו  ›'}
$('#redPick').onclick=()=>pick(0);$('#bluePick').onclick=()=>pick(1)
let remaining=[],wait=0
function special(){
 if(!running||wait>0||players[user].move||players[user].hit>0)return
 remaining=user?[2,3]:[1,2];attack(players[user],0);wait=7;cue(user?'blue':'red')
}
$('#combo').onclick=special
function enter(t){cue('bell');
 if(go.disabled)return
 lobby=false;document.body.classList.remove('lobby');$('#home').hidden=true;resize();wide=false;theta=0;pitch=.105;zoom=11.65;training=t;$('#mode').classList.toggle('on',t);reset();toggle()
}
$('#lobby').onclick=()=>{reset();lobby=true;$('#home').hidden=false;document.body.classList.add('lobby');resize()}
$('#choose').onclick=pick;$('#play').onclick=()=>enter(false);$('#practice').onclick=()=>enter(true)
$('#photos').onclick=()=>dialog.showModal();$('#back').onclick=()=>dialog.close()
function decodePad(g){
 const b=i=>!!g?.buttons[i]?.pressed
 return {back:b(1),home:b(8),close:b(11),up:b(12),down:b(13),axis:b(14)?-1:b(15)?1:Math.abs(g?.axes[0])>.21?g.axes[0]:0,run:b(7),block:b(6),start:b(9),attack:(b(4)&&b(0))||b(10)?6:moves.findIndex(m=>b(m[3]))}
}
function toggle(){if(wide){wide=false;zoom=11.6;pitch=.14}showcase=false;if(go.disabled)return;if(over)reset();running=!running;go.textContent=running?'השהיה':'התחלה';msg.hidden=running;msg.textContent='מושהה'}
function reset(){wait=0;remaining=[];for(let o of floorMarks)scene.remove(o);floorMarks.length=0;for(let d of drops)scene.remove(d.o);drops.length=0;running=false;left=90;over=false;cool=1;go.textContent='התחלה';msg.hidden=false;msg.textContent='לחצו Enter או START';players.forEach((p,i)=>{p.pos.set(i?1.39:-1.39,0,0);p.walk=false;p.f=101;Object.assign(p,{hp:100,x:i?1.04:-1.04,move:null,hit:0,guard:false,step:0});$('#h'+i).style.width='100%'})}
function attack(p,i){
 if(!p||i<0||p.move||p.hit>0||over)return
 if(!running)return
 cue(i>3?"kick":"air");p.move=moves[i];p.t=p.move[4];p.scored=false;p.guard=false
}

let wide=false,showcase=false,frames,bleed=true,theta=.46,pitch=.14,zoom=11.3,drag=null
async function main(){
 const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))
 const [assets,sequence]=await new Response(stream).json()
 frames=sequence;players=assets.map(build)
 go.disabled=false;$('#play').disabled=false;$('#play').textContent='×   כניסה לקרב';reset();go.onclick=toggle;$('#reset').onclick=reset
 $('#swap').onclick=()=>{pick();reset();msg.textContent='משחקים בתור '+(user?'איזנקוט':'נתניהו')}
 $('#mode').onclick=()=>{training=!training;$('#mode').classList.toggle('on',training);reset();msg.textContent=training?'אימון מול יריב נייח':'קרב מול המחשב'}
 moves.forEach(([n,key,b],i)=>{const el=document.createElement('button');el.innerHTML=n+'<kbd>'+key+' · '+b+'</kbd>';el.onclick=()=>attack(players[user],i);$('nav').append(el)})
 onkeydown=e=>{if(e.repeat||dialog.open)return;if(lobby){if(e.code.startsWith('Arrow'))pick(e.code==='ArrowRight'?1:0);if(e.code==='Enter')enter(false);if(e.code==='KeyT')enter(true);if(e.code==='Enter'||e.code.startsWith('Arrow'))e.preventDefault();return}if(e.code==='KeyF')return special();if(e.code==='Escape')return $('#lobby').click();keys.add(e.code);if(e.code==='Enter'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='Enter')toggle();else attack(players[user],moves.findIndex(m=>'Key'+m[1]===e.code))}
 onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();if(running)toggle()}
 let last=performance.now(),old={attack:-1},lb=0
 function loop(now){
  const dt=Math.min(.085,(now-last)/1000);last=now
  const g=Array.from(navigator.getGamepads?.()||[]).find(Boolean),input=decodePad(g)
  pad.textContent=g?g.mapping==='standard'?'שלט מחובר':'מיפוי לא תקני':'מקלדת'
  $('#status').textContent=g?pad.textContent+' · ◀ ▶ לבחירה':'חצים לבחירה · Enter לקרב · T לאימון'
  if(dialog.open){if(input.back&&!old.back)dialog.close()}
  else if(lobby){
   if(input.axis&&!old.axis)pick(input.axis>0?1:0)
   if(input.start&&!old.start||input.attack===4&&old.attack!==4)enter(false)
   if(input.attack===0&&old.attack!==0)enter(true)
   if(input.attack===1&&old.attack!==1)dialog.showModal()
   lb=0
  }else{
  if(input.home&&!old.home)$('#lobby').click()
  if(input.close&&!old.close){if(zoom<8){zoom=11.65;theta=0}else $('#close').click()}
  if(input.start&&!old.start){toggle();lb=0}
  if(running&&input.attack===2&&old.attack!==2)lb=now+105
  if(input.attack===6)lb=0
  if(lb&&now>lb){attack(players[user],2);lb=0}
  if(input.run&&input.attack===1&&old.attack!==1)special();else if(input.attack!==old.attack&&input.attack!==2)attack(players[user],input.attack)
  }
  old=input
  if(running){
   if(!training)left=Math.max(0,left-dt)
   notice-=dt;if(notice<0)msg.hidden=true
   let p=players[user],bot=players[1-user],dist=p.pos.distanceTo(bot.pos)
   let x=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))||input.axis
   let y=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))||(input.up?1:input.down?-1:-(g?.axes[1]||0))
   if(Math.abs(y)<.19)y=0
   theta+=(Math.abs(g?.axes[2]||0)>.18?g.axes[2]:0)*dt*2
   cool-=dt;wait=Math.max(0,wait-dt)
   $('#combo').disabled=wait>0;$('#combo').firstChild.nodeValue=wait?'מיוחדת '+Math.ceil(wait):'מיוחדת'
   if(p.hit>0)remaining=[]
   if(!p.move&&remaining.length)attack(p,remaining.shift())
   if(!training&&dist<1.91&&cool<0){attack(bot,Math.floor(Math.random()*7));cool=1.32+Math.random()*.81}
   function step(a,dir,fast,guard){
    a.hit=Math.max(0,a.hit-dt);a.walk=false;a.guard=a.move?0:guard
    a.f=101
    if(a.move){
     a.t+=dt*34;a.f=Math.min(a.t,a.move[6])
     if(a.t>=a.move[6])a.move=null
    }else if(!guard&&dir.length()>.1&&!a.hit){
     a.walk=true;a.pos.addScaledVector(dir.clampLength(0,1),dt*(fast?3.8:1.95))
     a.step+=dt*30;a.f=fast?61+a.step%20:1+a.step%30
    }
   }
   step(p,V(x,y,0).applyAxisAngle(Z,theta),input.run||keys.has('ShiftLeft'),keys.has('KeyC')||input.block&&y<-.4?2:input.block||keys.has('Space')?1:0)
   step(bot,!training&&dist>1.61?p.pos.clone().sub(bot.pos).normalize().multiplyScalar(.74):V(),false,!training&&cool>.95&&cool<1.29?1:0)
   const delta=p.pos.clone().sub(bot.pos)
   if(delta.length()<1.24){let push=delta.normalize().multiplyScalar((1.24-p.pos.distanceTo(bot.pos))*.5);p.pos.add(push);bot.pos.sub(push)}
   for(let a of players)a.pos.clampLength(0,6.68)
   effects(dt)
  }
  for(let a of players){
   a.forward.copy(players[1-a.i].pos).sub(a.pos).normalize()
   if(lobby){a.pos.x=a.i?1.04:-1.04;a.forward.set(a.i?-.09:.09,-1,0)}
   pose(a,a.f,running?now/1000:0)
  }
  if(running){
   for(let a of players)strike(a,players[1-a.i])
   if(training&&players[1-user].hp===0)players[1-user].hp=100
   if(!left||players.some(a=>!a.hp)){cue("bell");running=false;over=true;msg.hidden=false;msg.textContent=players[0].hp===players[1].hp?'תיקו':(players[0].hp>players[1].hp?'נתניהו':'איזנקוט')+' ניצח';go.textContent='קרב חוזר'}
  }
  $('time').textContent=training?'∞':Math.ceil(left)
  players.forEach((a,i)=>$('#h'+i).style.width=a.hp+'%')
  if(showcase)theta=.6*Math.cos(now*.00041)
  let mid=players[0].pos.clone().lerp(players[1].pos,user?.66:.34).setZ(2.62)
  if(zoom<8&&!wide)mid.copy(players[user].pos).setZ(3.78)
  let radius=Math.max(zoom,players[0].pos.distanceTo(players[1].pos)*1.45)
  cam.position.copy(mid).add(polar(theta-pi/2,radius*Math.cos(pitch),radius*Math.sin(pitch)))
  if(wide){mid.set(0,0,4.8);cam.position.copy(polar(theta-pi/2,20.7,10.35))}
  if(lobby){mid.set(1.05,0,3.28);cam.position.set(1.05,-6.55,3.55)}
  cam.lookAt(mid);cam.updateMatrixWorld()
  for(let {dir,group} of fences)group.visible=dir.dot(cam.position)<7.12
  renderer.render(scene,cam);requestAnimationFrame(loop)
 }
 const canvas=$('canvas')
 canvas.onpointerdown=e=>{showcase=false;canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{if(drag){theta-=(e.clientX-drag[0])*.008;pitch=clamp(pitch+(e.clientY-drag[1])*.006,.04,1.18);drag=[e.clientX,e.clientY]}}
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null
 canvas.onwheel=e=>{showcase=false;e.preventDefault();zoom=clamp(zoom+e.deltaY*.007,5.3,22)}
 $('#view').onclick=()=>{showcase=false;wide=false;theta+=pi/4;pitch=.19;zoom=11.3}
 $('#blood').onclick=()=>{bleed=!bleed;$('#blood').textContent=bleed?'דם פעיל':'דם כבוי';if(!bleed){for(let o of floorMarks)scene.remove(o);for(let d of drops)scene.remove(d.o);floorMarks.length=drops.length=0}}
 requestAnimationFrame(loop)
}
main().catch(e=>{$('#play').textContent=msg.textContent='שגיאה בטעינה '+e.message;console.error(e)})



$('#wide').onclick=()=>{wide=!wide;showcase=false;theta=.23;zoom=11.4;pitch=.14}
$('#close').onclick=()=>{wide=false;showcase=false;theta=user?-.85:.85;zoom=6.1;pitch=.09}

