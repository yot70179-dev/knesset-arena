let mode='solo',old2={},shakeEnd=0,saveGame={},bonus=0,club,statues,visual,historyKey='Knesset.boxing.1'
const secondKeys=['Numpad1','Numpad2','Numpad4','Numpad5','Numpad7','Numpad8']
const setup=document.getElementById('setup')
const choices=['נתניהו','איזנקוט',...'הנץ|הסופה|המצפן|הברק|הטורקיז|האצן|הקוסמת|הבז|המגן|השועל|הצוק|החץ|הלביאה|הגשם|הענק|הצל|הפנתר|הגל|הפרופסור|הנמר|הפלא|הלהבה|הרעם|הירח|השמש|הרוח|הפלדה|השחר|הקפטן|הקרחון|האופק|ההד|הצפע|האלוף|השביט|הנגב|הכרמל|הכוכב|הסלע|הדרקון'.split('|')]
const tones=[[.71,.41,.285],[.57,.27,.143],[.38,.153,.072],[.205,.078,.039],[.105,.039,.02]]
const skill=id=>id===0?'נאום הניצחון':id===1?'סיבוב הכרעה':['ברק','סערה','תנופה','הדף','רעם','סחרור','זינוק','מחץ'][id%8]+' '+['זהב','כסף','אדום','כחול','לילה'][Math.floor((id-2)/8)]
const cache={}
function loadPack(name){
 if(!cache[name])cache[name]=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=name+'.js?v=7';s.onerror=()=>{delete cache[name];reject(Error('הטעינה נכשלה, נסו שוב'))}
  s.onload=async()=>{try{const str=atob(name==='club'?clubData:museum),bytes=new Uint8Array(str.length)
   for(let j=0;j<str.length;j++)bytes[j]=str.charCodeAt(j)
   resolve(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).json())
  }catch(e){reject(e)}}
  document.head.append(s)
 })
 return cache[name]
}
function makeHead(id,tone=-1){
 if(id<2)return players[id].source.clone()
 const [v,c,t,base]=club[id-2],geo=new T.BufferGeometry(),cols=new Uint8Array(c)
 if(tone>=0)for(let j=0;j<c.length;j+=3){
  const ratio=c[j]/base[0]
  if(ratio>.32&&ratio<1.16&&Math.abs(c[j+1]-ratio*base[1])<3&&Math.abs(c[j+2]-ratio*base[2])<3)
   for(let l=0;l<3;l++)cols[j+l]=Math.round(tones[tone][l]*255*ratio)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v.map(n=>n*.001),3));geo.setAttribute('color',new T.Uint8BufferAttribute(cols,3,true));geo.setIndex(t);geo.computeVertexNormals()
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.73}));o.userData.custom=true;return o
}
function dispose(o){if(o?.userData.custom){o.geometry.dispose();o.material.dispose()}}
function assign(i,id,tone=-1,nick=''){
 const a=players[i],b=a.bones.Head
 for(const o of [...b.children]){dispose(o);b.remove(o)}
 b.add(makeHead(id,tone));a.fighter=id;a.label=nick||choices[id]
 $('#name'+i).textContent=a.label+'  ·  '+skill(id)
 const chest=a.bones.Chest.children[0]
 if(!a.jacket){a.jacket=chest.material.clone();chest.material=a.jacket}
 a.jacket.color.set(id<2?0xffffff:[0xaccfff,0xffcebd,0xd2ffd9,0xebc6ff][id%4])
}
function burst(p,label,block){
 const v=p.head.clone().project(cam),holder=$('#bursts')
 for(const tag of ['b','span']){
  let o=document.createElement(tag);o.style.left=clamp((1+v.x)*50,14,86)+'%';o.style.top=clamp((1-v.y)*50+6,24,76)+'%'
  if(tag==='span')o.textContent=label
  if(block)o.style.filter='hue-rotate(155deg)'
  holder.append(o);setTimeout(()=>o.remove(),720)
 }
}
function impact(p,q,b){
 shakeEnd=performance.now()+(b?34:p.finisher?230:98)
 burst(q,b?'חסימה':p.finisher?'★ '+skill(p.fighter):'−'+p.move[7],b)
}
function preview(canvas,obj,ang,portrait=false){
 if(!visual){visual=new T.WebGLRenderer({antialias:true,alpha:true});visual.setSize(460,400,false)}
 let sc=new T.Scene(),camera=new T.OrthographicCamera(-1.78,1.78,1.55,-1.55,.01,20)
 camera.position.set(0,0,6)
 let l=new T.DirectionalLight(0xfff0e8,2.15);l.position.set(-3,4,5);sc.add(l,new T.HemisphereLight(0xfffaff,0xcddefe,1.9))
 let pivot=new T.Group();pivot.add(obj);sc.add(pivot)
 if(portrait){obj.rotation.x=-Math.PI/2;obj.position.y=.31;pivot.scale.setScalar(.85)}
 else obj.position.y=-1.05
 pivot.rotation.y=ang
 visual.render(sc,camera);canvas.width=460;canvas.height=400;canvas.getContext('2d').drawImage(visual.domElement,0,0)
}
function initModes(){
 for(const a of players){a.source=new T.Group();for(const o of [...a.bones.Head.children])a.source.add(o);assign(a.i,a.i)}
 $('#career').onclick=()=>config(true);$('#duo').onclick=()=>config(false);$('#leave').onclick=()=>setup.close()
 $('#reset').onclick=()=>{if(mode==='career'&&over)return $('#advance').click();reset();toggle()}
 $('#cards').querySelectorAll('img').forEach((el,i)=>el.onclick=async e=>{
  e.preventDefault();$('#loadMuseum').textContent='טוען את אוסף הפסלים…';dialog.scrollTop=0
  try{
   statues=await loadPack('museum')
   const [name,v,c,idx]=statues[i],geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v.flat(),3));geo.setAttribute('color',new T.Uint8BufferAttribute(c.flat(),3,true));geo.setIndex(idx);geo.computeVertexNormals()
   const statue=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
   $('#titleBust').textContent=name;$('#display').hidden=false;$('#spin').value=0
   $('#loadMuseum').textContent='פסל סטטי · גררו את המחוון לבדיקת הזווית'
   const show=()=>preview($('#bust'),statue,Number($('#spin').value),true)
   $('#spin').oninput=show;show();dialog.scrollTop=0
  }catch(err){$('#loadMuseum').textContent=err.message}
 })
 try{saveGame=JSON.parse(localStorage.getItem(historyKey))||{}}catch{}
}
const storeProgress=()=>{try{localStorage.setItem(historyKey,JSON.stringify(saveGame))}catch{$('#hint').textContent='שמירה מקומית חסומה בדפדפן זה'}}
const options=(start=0)=>choices.map((v,i)=>i<start?'':'<option value="'+i+'">'+String(i+1-start).padStart(2,'0')+' · '+v+'</option>').join('')
async function config(career){
 if(go.disabled)return
 setup.showModal();$('#setupTitle').textContent=career?'קריירה · 42 קרבות':'אחד נגד אחד'
 $('#fields').textContent='טוען את מועדון הלוחמים…';$('#hint').textContent='';$('#begin').disabled=true
 try{club=await loadPack('club')}catch(err){$('#fields').textContent=err.message;return}
 if(!setup.open)return
 $('#fields').innerHTML='<div class="preview"><canvas id="previewL"></canvas>'+(career?'':'<canvas id="previewR"></canvas>')+'</div>'+
 (career?'<label>שם במה<input maxlength="16" id="nickname" placeholder="אלוף הרחבה"></label>':'')+
 '<label>'+(career?'מבנה פנים':'שחקן 1 · אדום')+'<select id="selL">'+options(career?2:0)+'</select></label>'+
 (career?'<label>גוון עור<select id="skin"><option>שנהב</option><option>דבש</option><option>נחושת</option><option>ערמון</option><option>קפה</option></select></label>':'<label>שחקן 2 · כחול<select id="selR">'+options()+'</select></label>')
 if(career){
  $('#nickname').value=saveGame.nick||'';$('#selL').value=saveGame.head||2;$('#skin').selectedIndex=saveGame.tone||0
 }else $('#selR').value=1
 const update=()=>{
  for(const side of career?['L']:['L','R']){
   const obj=makeHead(+$('#sel'+side).value,career?$('#skin').selectedIndex:-1);preview($('#preview'+side),obj,side==='L'?.23:-.23);dispose(obj)
  }
  $('#hint').textContent=career?'הדמות שלך בדיונית. בדרך לגמר תפגשו 40 יריבים בדיוניים, את איזנקוט ואת נתניהו. ההתקדמות נשמרת בדפדפן.':'שני שלטים או מקלדת משותפת. שחקן 1 משתמש ב־A/D, מקשי המכות ורווח. שחקן 2 משתמש בחצים לתנועה ולהגנה ובמקשי לוח המספרים 1,2,4,5,7,8 לאגרופים ו־0 למיוחדת.'
 }
 $('#fields').onchange=update;update()
 $('#begin').disabled=false;$('#begin').textContent=career?(saveGame.level>0&&saveGame.level<42?'המשך לקרב '+(saveGame.level+1):'פתיחת קריירה'):'כניסה לקרב מקומי'
 if(career&&saveGame.level>0&&saveGame.level<42){
  const fresh=document.createElement('button');fresh.textContent='קריירה חדשה';fresh.onclick=()=>{if(confirm('להחליף את שמירת הקריירה הקיימת?')){saveGame.level=0;$('#begin').click()}};$('#fields').append(fresh)
 }
 $('#begin').onclick=()=>{
  $('#fields').onchange=null;user=0
  if(career){
   saveGame={head:+$('#selL').value,tone:$('#skin').selectedIndex,nick:$('#nickname').value.trim()||'אלוף הרחבה',level:saveGame.level<42?saveGame.level:0}
   saveGame.level=saveGame.level||0;storeProgress();interview()
  }else{
   mode='duo';assign(0,+$('#selL').value);assign(1,+$('#selR').value);setup.close();enter(false)
  }
 }
}
const questions=[
 ['היריב אמר שאין לך סיכוי. מה התגובה שלך?','שישמור את הכותרת למחר.','אין בעיה, ניפגש ברחבה.'],
 ['אמרו שהניצחון האחרון היה מזל.','מזל לא מתאמן כל בוקר.','מעדיף להתמקד בקרב הבא.'],
 ['יש מי שטוען שההגנה שלך חלשה.','שינסה לעבור אותה.','צפינו בהקלטות ועשינו שינויים.'],
 ['הקהל קורא בשם של היריב. זה מלחיץ?','בסוף הערב יקראו בשם שלי.','אני שומע רק את הפעמון.'],
 ['היריב דורש קרב חוזר עוד לפני שהתחלתם.','קודם שיסיים את הראשון.','בשבילי כל קרב מתחיל מאפס.']]
function opponent(){return saveGame.level<40?saveGame.level+2:41-saveGame.level}
function interview(){
 if(!setup.open)setup.showModal()
 let n=saveGame.level,q=questions[n%questions.length],rival=opponent()
 $('#setupTitle').textContent='ריאיון לפני הקרב · '+(n+1)+' / 42'
 $('#fields').innerHTML='<div class="preview"><canvas id="previewL"></canvas><canvas id="previewR"></canvas></div><h3></h3>'
 $('#fields h3').textContent=saveGame.nick+' נגד '+choices[rival]+'  •  '+q[0]
 for(let j=0;j<2;j++){
  let o=j?makeHead(rival):makeHead(saveGame.head,saveGame.tone);preview($(j?'#previewR':'#previewL'),o,j?-.3:.3);dispose(o)
  const reply=document.createElement('button');reply.className='reply';reply.textContent=q[j+1]+(j?'  •  תוספת 10 חיים':'  •  אגרוף מיוחד מחוזק')
  reply.onclick=()=>{bonus=j?10:0;setup.close();mode='career';user=0;assign(0,saveGame.head,saveGame.tone,saveGame.nick);assign(1,rival);enter(false)}
  $('#fields').append(reply)
 }
 $('#hint').textContent='ריאיון סאטירי בדיוני. בחרו תגובה כדי להתחיל את הקרב מול '+choices[rival]+'. המהלך המיוחד של היריב הוא '+skill(rival)+'.'
 $('#begin').hidden=true;setup.onclose=()=>{$('#begin').hidden=false;setup.onclose=null}
}
function finishRound(){
 const tie=players[0].hp===players[1].hp,won=players[0].hp>players[1].hp
 msg.textContent=tie?'תיקו':'ניצחון · '+players[won?0:1].label;go.textContent='קרב חוזר'
 if(mode!=='career')return
 if(won){saveGame.level++;storeProgress()}
 $('#next').hidden=false
 const end=saveGame.level>=42
 if(end)msg.textContent='אליפות הכנסת · 42 ניצחונות'
 $('#advance').textContent=end?'חזרה הביתה':won?'לריאיון הבא':'ניסיון נוסף'
 $('#advance').onclick=()=>{$('#lobby').click();if(!end)interview()}
}
