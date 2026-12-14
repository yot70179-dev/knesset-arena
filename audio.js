let ctx,muted=false
function armAudio(){
 if(!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
for(const ev of ['keydown','pointerdown'])addEventListener(ev,armAudio)
function cue(id){
 if(muted)return
 armAudio()
 if(!ctx||ctx.state!=='running')return
 function tone(f,to,d,v,delay=0,noise=false){
 const t=ctx.currentTime+delay,g=ctx.createGain()
 let o
 if(noise){
 o=ctx.createBufferSource();o.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate)
 let samples=o.buffer.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 let fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(fl).connect(g)
 }else{o=ctx.createOscillator();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);o.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(ctx.destination);o.start(t);o.stop(t+d+.01)
 }
 if(id==='bell'){[880,1344,2143].forEach((f,i)=>tone(f,f*.99,1.3,.105/(i+1)));return}
 if(id==='red'||id==='blue'){(id==='red'?[220,330,440]:[392,294,196]).forEach((f,i)=>tone(f,f,.26,.115,i*.085));return}
 if(id==='air'){tone(4300,300,.23,.19,.07,true);return}
 let blocked=id==='block'
 tone(blocked?380:156,id==='heavy'?34:65,.27,.29);tone(blocked?1300:6200,425,.19,.36,0,true)
}
document.querySelector('#mute').onclick=document.querySelector('#sound').onclick=()=>{
 muted=!muted;document.querySelector('#sound').textContent=muted?'צלילים כבויים':'♫ צלילים פעילים';document.querySelector('#mute').textContent=muted?'✕ ♫':'♫';cue('red')
}

let flash=0
const line=new Audio('thanks.mp3');line.preload='auto'
function victorySound(i){
 if(muted)return
 if(i===0){line.currentTime=0;line.play().catch(()=>cue('bell'))}
 else cue('blue')
}
for(const id of ['mute','sound'])document.getElementById(id).addEventListener('click',()=>{if(muted)line.pause()})
