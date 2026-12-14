const moves=[
 ['ישר','J','□',2,101,110,120,7,1.95],['קרוס','K','△',3,121,130,140,10,2.07],
 ['הוק','U','L1',4,209,220,232,13,1.92],['אפרקאט','I','R1',5,233,245,256,15,1.87],
 ['ישר לגוף','H','×',0,101,110,120,9,1.8],['הוק לגוף','L','○',1,121,130,140,12,1.78]]
let turn=.29
const $=s=>document.querySelector(s),go=$('#go'),msg=$('#msg'),pad=$('#pad')
const keys=new Set(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let running=false,training=false,user=0,over=false,left=90,players=[],prevButtons=[],cool=1,notice=0
let lobby=true
$('#turn').oninput=e=>turn=Number(e.target.value)

const dialog=$('dialog')
function pick(index){user=typeof index==='number'?index:1-user;$('#redPick').classList.toggle('active',!user);$('#bluePick').classList.toggle('active',!!user);cue(user?'blue':'red');$('#choose').textContent=user?'‹  גדי איזנקוט  ›':'‹  בנימין נתניהו  ›'}
$('#redPick').onclick=()=>pick(0);$('#bluePick').onclick=()=>pick(1)
function special(p=players[user]){
 if(!running||p.wait>0||p.chain.length)return
 if(p.move||p.hit>0){p.queued=true;return}
 const code=p.fighter
 const chain=code===0?[0,1,2]:code===1?[0,2,3]:[code%6,Math.floor(code/6)%6,code>=36?1:code%2?3:2]
 p.chain=chain.slice(1);p.wait=7;p.queued=false;attack(p,chain[0]);cue(p.i?'blue':'red')
 const q=players[1-p.i],gap=q.pos.distanceTo(p.pos)
 if(gap>1.62)p.pos.addScaledVector(q.pos.clone().sub(p.pos).normalize(),Math.min(1.2,gap-1.62))
 burst(p,'★ '+skill(p.fighter),false)
}
$('#combo').onclick=()=>special()
function enter(t){cue('bell');
 if(go.disabled)return
 lobby=false;document.body.classList.remove('lobby');$('#home').hidden=true;resize();wide=false;theta=0;pitch=.105;zoom=11.95;training=t;$('#mode').classList.toggle('on',t);reset();toggle()
}
$('#lobby').onclick=()=>{reset();mode='solo';user=0;pick(0);assign(0,0);assign(1,1);lobby=true;$('#home').hidden=false;document.body.classList.add('lobby');resize()}
$('#choose').onclick=pick;$('#play').onclick=()=>enter(false);$('#practice').onclick=()=>enter(true)
$('#photos').onclick=()=>dialog.showModal();$('#back').onclick=()=>dialog.close()
function decodePad(g){
 const b=i=>!!g?.buttons[i]?.pressed
 return {back:b(1),home:b(8),close:b(11),up:b(12),down:b(13),axis:b(14)?-1:b(15)?1:Math.abs(g?.axes[0])>.21?g.axes[0]:0,run:b(7),block:b(6),start:b(9),special:b(10)||b(7)&&b(3),attack:moves.findIndex(m=>b(m[3]))}
}
function toggle(){if(wide){wide=false;zoom=11.6;pitch=.14}showcase=false;if(go.disabled)return;if(over&&mode==='career')return $('#advance').click();if(over)reset();running=!running;go.textContent=running?'השהיה':'התחלה';msg.hidden=running;msg.textContent='מושהה'}
function reset(){$('#next').hidden=true;$('#bursts').replaceChildren();$('#combo').disabled=false;$('#combo').firstChild.nodeValue='מיוחדת';for(const id of ['swap','mode'])$('#'+id).hidden=mode!=='solo';for(let o of floorMarks)scene.remove(o);floorMarks.length=0;for(let d of drops)scene.remove(d.o);drops.length=0;running=false;left=90;over=false;cool=1;go.textContent='התחלה';msg.hidden=false;msg.textContent='לחצו Enter או START';players.forEach((p,i)=>{p.pos.set(i?1.39:-1.39,0,0);p.walk=false;p.f=101;Object.assign(p,{hp:100+(mode==='career'&&!i?bonus:0),x:i?1.04:-1.04,move:null,hit:0,guard:false,step:0,wait:0,queued:false,chain:[],finisher:false});$('#h'+i).style.width='100%'})}
function attack(p,i){
 if(lobby||!p||i<0||p.move||p.hit>0||over)return
 if(!running)return
 cue("air");p.finisher=false;p.move=moves[i];p.t=p.move[4];p.scored=false;p.guard=false
}

let wide=false,showcase=false,frames,bleed=true,theta=.46,pitch=.14,zoom=11.95,drag=null
async function main(){
 const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate'))
 const [assets,sequence]=await new Response(stream).json()
 frames=sequence;players=assets.map(build);initModes()
 go.disabled=false;$('#play').disabled=false;$('#play').textContent='×   כניסה לקרב';reset();go.onclick=toggle;$('#reset').onclick=reset
 $('#swap').onclick=()=>{pick();reset();msg.textContent='משחקים בתור '+(user?'איזנקוט':'נתניהו')}
 $('#mode').onclick=()=>{training=!training;$('#mode').classList.toggle('on',training);reset();msg.textContent=training?'אימון מול יריב נייח':'קרב מול המחשב'}
 moves.forEach(([n,key,b],i)=>{const el=document.createElement('button');el.innerHTML=n+'<kbd>'+key+' · '+b+'</kbd>';el.onclick=()=>attack(players[user],i);$('nav').append(el)})
 onkeydown=e=>{if(e.repeat||dialog.open||setup.open)return;if(e.target.type==='range'&&e.code.startsWith('Arrow'))return;if(lobby){if(e.code.startsWith('Arrow'))pick(e.code==='ArrowRight'?1:0);if(e.code==='Enter')enter(false);if(e.code==='KeyT')enter(true);if(e.code==='Enter'||e.code.startsWith('Arrow'))e.preventDefault();return}if(mode==='duo'&&e.code==='Numpad0'){e.preventDefault();return special(players[1])}
 if(mode==='duo'&&secondKeys.includes(e.code)){e.preventDefault();return attack(players[1],secondKeys.indexOf(e.code))}
 if(e.code==='KeyF')return special();if(e.code==='Escape')return $('#lobby').click();keys.add(e.code);if(e.code==='Enter'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(e.code==='Enter')toggle();else attack(players[user],moves.findIndex(m=>'Key'+m[1]===e.code))}
 onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();if(running)toggle()}
 let last=performance.now(),old={attack:-1},lb=0
 function loop(now){
  const dt=Math.min(.085,(now-last)/1000);last=now
  const g=Array.from(navigator.getGamepads?.()||[]).find(Boolean),input=decodePad(g)
  pad.textContent=g?g.mapping==='standard'?'שלט מחובר':'מיפוי לא תקני':'מקלדת'
  $('#status').textContent=g?pad.textContent+' · ◀ ▶ לבחירה':'חצים לבחירה · Enter לקרב · T לאימון'
  if(setup.open){if(input.back&&!old.back)setup.close()}else if(dialog.open){if(input.back&&!old.back)dialog.close()}
  else if(lobby){
   if(Math.abs(g?.axes[2]||0)>.2){turn=clamp(turn+g.axes[2]*dt*2,-1.45,1.45);$('#turn').value=turn}
   if(input.axis&&!old.axis)pick(input.axis>0?1:0)
   if(input.start&&!old.start||input.attack===4&&old.attack!==4)enter(false)
   if(input.attack===0&&old.attack!==0)enter(true)
   if(input.attack===1&&old.attack!==1)dialog.showModal()
   lb=0
  }else{
  if(input.home&&!old.home)$('#lobby').click()
  if(input.close&&!old.close){if(zoom<8){zoom=11.95;theta=0}else $('#close').click()}
  if(input.start&&!old.start){toggle();lb=0}
  if(input.special&&!old.special)special();else if(!input.special&&input.attack!==old.attack)attack(players[user],input.attack)
  }
  const second=decodePad(Array.from(navigator.getGamepads?.()||[]).filter(Boolean)[1])
  if(mode==='duo'&&running){
    if(second.special&&!old2.special)special(players[1])
    else if(!second.special&&second.attack!==old2.attack)attack(players[1],second.attack)
  }
  old2=second;old=input
  if(running){
   if(!training)left=Math.max(0,left-dt)
   notice-=dt;if(notice<0)msg.hidden=true
   let p=players[user],bot=players[1-user],dist=p.pos.distanceTo(bot.pos)
   let x=Number(mode!=='duo'&&keys.has('ArrowRight')||keys.has('KeyD'))-Number(mode!=='duo'&&keys.has('ArrowLeft')||keys.has('KeyA'))||input.axis
   let y=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))||(input.up?1:input.down?-1:-(g?.axes[1]||0))
   if(Math.abs(y)<.19)y=0
   theta+=(Math.abs(g?.axes[2]||0)>.18?g.axes[2]:0)*dt*2
   cool-=dt
   for(const a of players){
    a.wait=Math.max(0,a.wait-dt)
    if(!a.move&&a.hit<=0){
     if(a.queued)special(a)
     else if(a.chain.length){const delta=players[1-a.i].pos.clone().sub(a.pos),gap=delta.length();if(gap>1.58)a.pos.addScaledVector(delta.normalize(),Math.min(.24,gap-1.58));attack(a,a.chain.shift());a.finisher=!a.chain.length}
    }
   }
   $('#combo').disabled=p.wait>0;$('#combo').firstChild.nodeValue=p.wait?'מיוחדת '+Math.ceil(p.wait):p.queued?'בתור':'מיוחדת'
   if(mode!=='duo'&&!training&&dist<1.9&&cool<0&&!bot.move){
    if(mode==='career'&&bot.wait===0&&Math.random()<.17+saveGame.level*.009)special(bot)
    else attack(bot,Math.floor(Math.random()*moves.length))
    cool=(mode==='career'?1.59-saveGame.level*.018:1.28)+Math.random()*.57
   }
   function step(a,dir,fast,guard){
    a.hit=Math.max(0,a.hit-dt);a.walk=false
    if(guard&&a.move&&!a.chain.length&&!a.finisher){a.move=null}
    a.guard=a.move?0:guard
    a.f=101
    if(a.move){
     a.t+=dt*(a.finisher||a.chain.length?52:41);a.f=Math.min(a.t,a.move[6])
     if(a.t>=a.move[6])a.move=null
    }else if(!guard&&dir.length()>.1&&!a.hit){
     a.walk=true;a.pos.addScaledVector(dir.clampLength(0,1),dt*(fast?3.8:1.95))
     a.step+=dt*30;a.f=fast?61+a.step%20:1+a.step%30
    }
   }
   step(p,V(x,0,0),input.run||keys.has('ShiftLeft'),keys.has('KeyC')||input.block&&y<-.4?2:input.block||keys.has('Space')?1:0)
   if(mode==='duo')step(bot,V(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))||second.axis,0,0),keys.has('ShiftRight')||second.run,keys.has('ArrowDown')||second.block&&second.down?2:keys.has('ArrowUp')||second.block?1:0)
   else step(bot,!training&&dist>1.61?p.pos.clone().sub(bot.pos).normalize().multiplyScalar(.74):V(),false,!training&&cool>.95&&cool<1.29?1:0)
   const delta=p.pos.clone().sub(bot.pos)
   if(delta.length()<1.5){let push=delta.normalize().multiplyScalar((1.5-p.pos.distanceTo(bot.pos))*.5);p.pos.add(push);bot.pos.sub(push)}
   for(let a of players)a.pos.clampLength(0,6.68)
   effects(dt)
  }
  for(let a of players){
   $('#guard'+a.i).textContent=a.guard===2?'◈ הגנת גוף':a.guard?'◈ הגנת ראש':''
   a.forward.copy(players[1-a.i].pos).sub(a.pos).normalize()
   if(lobby){a.pos.x=a.i?1.3:-1.3;a.forward.set(a.i?-.09:.09,-1,0)}
   pose(a,a.f,running?now/1000:0)
  }
  if(running){
   for(let a of players)strike(a,players[1-a.i])
   if(training&&players[1-user].hp===0)players[1-user].hp=100
   if(!left||players.some(a=>!a.hp)){cue("bell");running=false;over=true;msg.hidden=false;finishRound()}
  }
  $('time').textContent=training?'∞':Math.ceil(left)
  players.forEach((a,i)=>$('#h'+i).style.width=a.hp/(mode==='career'&&!i?100+bonus:100)*100+'%')
  let mid=players[0].pos.clone().lerp(players[1].pos,user?.59:.41).setZ(2.81)
  let dist=players[0].pos.distanceTo(players[1].pos)
  let radius=Math.max(wide?14.8:zoom,(dist+3.4)*1.16)
  if(zoom<8&&!wide){mid.copy(players[user].pos).setZ(3.66);radius=6.65}
  if(lobby){mid.set(1.31,0,3.35);radius=8.67}
  cam.position.copy(mid).add(V(0,-radius,radius*.068))
  if(now<shakeEnd)cam.position.x+=.089*Math.sin(now*.15);cam.lookAt(mid);cam.updateMatrixWorld()
  $('section').classList.toggle('finish',now<flash);renderer.render(scene,cam);requestAnimationFrame(loop)
 }
 const canvas=$('canvas')
 canvas.onwheel=e=>{showcase=false;e.preventDefault();zoom=clamp(zoom+e.deltaY*.007,5.3,22)}
 $('#view').onclick=()=>{showcase=false;wide=false;theta=0;pitch=.1;zoom=11.95}
 $('#blood').onclick=()=>{bleed=!bleed;$('#blood').textContent=bleed?'דם פעיל':'דם כבוי';if(!bleed){for(let o of floorMarks)scene.remove(o);for(let d of drops)scene.remove(d.o);floorMarks.length=drops.length=0}}
 requestAnimationFrame(loop)
}
main().catch(e=>{$('#play').textContent=msg.textContent='שגיאה בטעינה '+e.message;console.error(e)})



$('#wide').onclick=()=>{wide=!wide;showcase=false;theta=.23;zoom=11.4;pitch=.14}
$('#close').onclick=()=>{wide=false;showcase=false;theta=user?-.85:.85;zoom=6.1;pitch=.09}




