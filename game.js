'use strict'
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
document.body.classList.toggle('touch',touch)
const keys={}, clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let mode='home',panel='',back=null,elapsed=0,floor=1,p,stage=0,stun=0,cool=0,danger=false,grace=0,heard=0
let introTimer=0,nextStep=0,nextPulse=0,wander=1,near=null,toast=0,runTouch=false,joyX=0,joyY=0,drag=null,stickId=null,redTimer=0
const goals=[[[2,'取备用保险丝'],[5,'接通电源']],[[1,'领取值班卡'],[6,'重启电梯']],[[4,'取电池'],[3,'启动手术灯'],[7,'解除门禁']],[[6,'关闭隔离锁'],[7,'解救阿辰']]]
const diary=[
 '护士的便签｜走廊里有脚步声。朝它闪一下灯，就有几秒钟可以从它身边跑过去。',
 '转院记录｜阿辰，短发，白衬衫。凌晨三点转往 408。送他上楼的人，穿着一件红色的旧制服。',
 '录音残片｜“我在四楼听见你的声音了。等等，你还在三楼？那门外的是谁？”',
 '最后一页｜别理会墙后的敲击声。解开隔离锁，带他乘电梯离开。']
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('ward04.'+key))??d}catch{return d}}
const save=(key,v)=>{try{localStorage.setItem('ward04.'+key,JSON.stringify(v))}catch{}}
let checkpoint=read('floor',0),config=read('config',{volume:64,sensitivity:55,light:108,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches})
let ac,master,drone
function audio(){
 if(!window.AudioContext)return
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)
  drone=ac.createGain();drone.connect(master)
  for(let f of [42,43.4,81,119.7]){let o=ac.createOscillator();o.frequency.value=f;o.connect(drone);o.start()}
 }
 ac.resume().catch(()=>{});mix()
}
function mix(){
 $('volume').querySelector('use').setAttribute('href',config.volume?'#sound':'#mute')
 $('art').style.animationPlayState=config.reduce?'paused':'running'
 if(ac){master.gain.setTargetAtTime(config.volume/100,ac.currentTime,.03);drone.gain.setTargetAtTime(mode==='play'?.046:.009,ac.currentTime,.18)}
 save('config',config)
}
function tone(from,to,duration,gain=.12,type='sine',delay=0){
 if(!ac)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.017);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.02)
}
function ping(){tone(749,749,1.1,.115);tone(1120,1120,.86,.052,'sine',.15)}
function tell(msg,t=3.4){$('notice').textContent=msg;toast=t}
function choose(el){
 for(let button of $('menu').children)button.classList.toggle('active',button===el)
}
for(let b of $('menu').children){
 b.onmouseenter=b.onfocus=()=>{choose(b);tone(311,207,.095,.055)}
}
function home(){
 mode='home';panel='';$('home').hidden=false;$('hud').hidden=$('overlay').hidden=true
 $('load').hidden=!checkpoint;choose(checkpoint?$('load'):$('start'));mix()
 $('vignette').style.background='';if(document.pointerLockElement)document.exitPointerLock()
}
function buttons(title,html,choices,close){
 panel=title;back=close;$('overlay').hidden=false;$('closePanel').hidden=!close
 $('caption').textContent=title;$('content').innerHTML=html;$('choices').replaceChildren()
 for(let [label,fn] of choices){let b=document.createElement('button');b.textContent=label;b.onclick=fn;$('choices').append(b)}
 if(mode==='play'){
  mode='pause';resetInput();mix()
  if(document.pointerLockElement)document.exitPointerLock()
 }
 $('overlay').querySelector('article').scrollTop=0
}
$('closePanel').onclick=()=>back?.()
function guide(ret){
 let controls=touch?[['左侧摇杆','移动'],['拖动右侧','转向'],['点按提示','互动'],['按住疾跑','加速'],['闪光','击退异形']]:[['W A S D','移动'],['鼠标 / 方向键','转向'],['E','互动'],['Shift','疾跑'],['空格','闪光'],['M / Esc','楼层图 / 暂停']]
 buttons('操作指南',controls.map(([k,v])=>'<div class="row"><b>'+k+'</b>'+v+'</div>').join('')+'<p>按任务提示找门牌，靠近青色物品互动。面朝红衣异形，在十米内闪光，趁它僵住时穿过去。</p><p>每层自动存档。含追逐、突发音效和短暂闪光，可在设置中减弱闪烁。</p>',[['知道了',ret]],ret)
}
function options(ret){
 buttons('游戏设置',[['volume','音量',0,100],['sensitivity','转向灵敏度',10,100],['light','场景亮度',70,170],['reduce','减弱闪烁']].map(([k,name,a,b])=>'<label class="row">'+name+'<input id="opt'+k+'" '+(b?'type="range" min="'+a+'" max="'+b+'" value="'+config[k]+'"':'type="checkbox" '+(config[k]?'checked':''))+'></label>').join(''),[['完成',ret]],ret)
 for(let key of Object.keys(config)){
  let el=$('opt'+key);el.oninput=()=>{config[key]=el.type==='checkbox'?el.checked:+el.value;audio();mix();if(p&&mode==='pause')paint()}
 }
}
function pause(){buttons('游戏暂停','<p>'+floor+'F　'+depts[floor-1]+'　·　'+mission()+'</p>',[['继续游戏',resume],['操作指南',()=>guide(pause)],['游戏设置',()=>options(pause)],['返回主菜单',home]],resume)}
function resume(){
 mode='play';panel='';$('overlay').hidden=$('home').hidden=true;$('hud').hidden=false;audio()
 if(!touch&&!document.pointerLockElement)try{renderer.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function current(){return goals[floor-1][stage]}
function mission(){
 let goal=current()
 return goal?'前往 '+floor+'0'+(goal[0]+1)+' · '+goal[1]:floor===4?'带阿辰到走廊尽头乘电梯':'前往走廊尽头的电梯'
}
function showMap(){
 let str='<div class="planGrid">',index=clamp(Math.round((9-p.z)/6),0,3),goal=current()?.[0]
 for(let k=3;k>=0;k--){
  for(let j=0;j<3;j++){
   let i=k*2+(j===2?1:0),here=k===index&&(j===1?Math.abs(p.x)<2.2:j===0?p.x<=-2.2:p.x>=2.2)
   str+='<div class="'+(j===1?'aisle':'room'+(goal===i?' goal':''))+(here?' here':'')+'">'+(j===1?(here?'你':k===3?'电梯':'·'):(here?'你 · ':'')+roomName(floor,i))+'</div>'
  }
 }
 buttons(floor+'F　'+depts[floor-1],str+'</div><p>'+mission()+'</p><p>绿色为当前位置，红框为目标。电梯在 07、08 号房一侧。</p>',[['收起地图',resume]],resume)
}
function nextGoal(){
 $('task').textContent=mission()
 let target=current()
 if(target&&target[1]!=='解救阿辰')item(target[0],'goal',target[1])
 if(!target){liftSign.material.color.set(0xbbffee);glow(0,1.95,-13.2,0x67ffda,3,.6)}
}
function enter(f){
 $('glare').style.opacity=0;$('vignette').style.background=''
 audio();try{setup();build(f)}catch(e){console.error(e);buttons('场景加载失败','<p>请在支持 WebGL 的浏览器开启硬件加速后重试。</p>',[['返回主菜单',home]],home);return}
 checkpoint=f;save('floor',f);floor=f;stage=0;stun=cool=heard=redTimer=0
 p={x:0,z:12.55,yaw:0,pitch:0,bob:0};hunter.position.set(0,0,-10.65);wander=1
 danger=f>1;hunter.visible=danger;grace=4;near=null;$('action').hidden=true
 $('where').textContent=f+'F  '+depts[f-1];$('warning').textContent=''
 nextGoal();item([0,2,1,4][f-1],'note','阅读记录')
 tell(f===1?(touch?'左手移动，右手转向 · 点右上角查看地图':'WASD 移动 · 鼠标转向 · E 互动 · M 地图'):['','它开始巡逻了。朝它闪光，再跑过去。','它比刚才更快了。','阿辰就在 408。别让它靠近。'][f-1],5)
 introTimer=f===1?5.15:0;ping();resetInput();resume();paint()
}
function start(){
 const go=()=>enter(1)
 if(checkpoint)buttons('重新开始','<p>将从一楼重新开始，覆盖目前的楼层记录。</p>',[['开始游戏',go],['取消',home]],home)
 else go()
}
$('start').onclick=start;$('load').onclick=()=>enter(checkpoint)
$('options').onclick=()=>options(home);$('guide').onclick=()=>guide(home)
$('volume').onclick=()=>{config.volume=config.volume?0:64;audio();tone(400,540,.2)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{buttons('全屏不可用','<p>当前浏览器不支持全屏，可横屏游玩。</p>',[['返回',home]],home)}}
$('plan').onclick=showMap;$('hold').onclick=pause
function interact(){
 if(!near||mode!=='play')return
 let o=near;near=null;$('action').hidden=true
 if(o.kind==='locked'){tell('“去 407，那里可以打开隔离锁。”');return}
 if(o.kind==='note'){buttons('值班记录','<p>'+diary[floor-1]+'</p>',[['放回原处',resume]],resume);return}
 if(o.kind==='exit'){
  if(current()){tell('电梯无法启动 · '+mission());return}
  if(floor<4){enter(floor+1);return}
  if(!stun&&dist(hunter.position,{x:0,z:-12})<4){tell('异形堵住了出口，先用闪光逼退它！');return}
  checkpoint=0;save('floor',0);ping()
  buttons('成功撤离','<p>04:08　电梯在一楼打开。阿辰紧握着你的手，直到你们冲出医院。</p><p>身后传来一声轻响。电梯里，四楼的按钮又亮了。</p>',[['返回主菜单',home]],null);return
 }
 if((floor===1&&stage===1)||(floor===4&&stage===0)){relayPuzzle(o);return}
 finishGoal(o)
}
function relayPuzzle(o){
 const solution=floor===1?[1,3]:[0,2,3,5],n=floor===1?4:6
 let bits=[]
 const toggle=i=>{for(let j=0;j<n;j++)if(Math.abs(i-j)<2)bits[j]=!bits[j]}
 const reset=()=>{bits=Array(n).fill(true);solution.forEach(toggle)}
 reset()
 buttons(floor===1?'应急配电箱':'隔离锁控制器',
  '<p>点亮所有绿灯。每次按下开关，它和相邻的灯都会改变状态。</p><div id="relays"></div><div id="hint"></div>',
  [['重置开关',()=>{reset();draw()}],['查看维修提示',()=>{$('hint').textContent='重置后，依次按下 '+solution.map(j=>j+1).join('、')+'。'}]],resume)
 function draw(){
  Array.from($('relays').children).forEach((el,i)=>el.setAttribute('aria-pressed',bits[i]))
 }
 for(let j=0;j<n;j++){
  let el=document.createElement('button');el.textContent='0'+(j+1)
  el.onclick=()=>{
   toggle(j);draw();tone(184+j*42,90,.14,.12,'triangle')
   if(bits.every(Boolean)){resume();finishGoal(o)}
  }
  $('relays').append(el)
 }
 draw()
}
function finishGoal(o){
 if(o.kind==='kid'){
  friend.visible=true;danger=true;hunter.visible=true;hunter.position.set(0,0,-11.85);hunter.rotation.y=.7;stun=0;grace=1.25;cool=0;heard=6
  tell('“它堵在电梯口了！”　对准它闪光。',4)
 }else{
  blocks.splice(blocks.indexOf(o.block),1);objects.splice(objects.indexOf(o),1);o.badge.visible=o.halo.visible=o.model.visible=false
  if(!danger){danger=hunter.visible=true;grace=2;tone(178,31,2,.097,'sawtooth');tell('红衣异形出现了！面朝它，'+(touch?'点闪光':'按空格闪光')+'。',5)}
  else tell('已完成 · '+o.label,2.3)
 }
 stage++;ping();nextGoal()
}
$('action').onclick=interact
function flash(){
 if(mode!=='play'||cool>0)return
 cool=6.5;tone(1100,64,.32,.17,'triangle');tone(84,40,.7,.32)
 if(!config.reduce){
  $('glare').style.transition='none';$('glare').style.opacity=.72
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('glare').style.transition='';$('glare').style.opacity=0}))
 }
 let h=hunter.position,d=dist(h,p)
 if(danger&&d<10.5&&(-(h.x-p.x)*Math.sin(p.yaw)-(h.z-p.z)*Math.cos(p.yaw))/d>.55&&visible(h,p)){
  stun=4;heard=0;tell('它暂时动不了，快跑！',2);tone(520,33,1.4,.095,'sawtooth')
 }else tell('闪光未命中 · 靠近并对准异形',1.8)
}
function caught(){
 tone(243,35,1.6,.24,'sawtooth');tone(57,24,1.68,.32)
 let h=hunter.position;p.yaw=Math.atan2(p.x-h.x,p.z-h.z);p.pitch=.37;paint()
 $('vignette').style.background='radial-gradient(transparent,#8b0000bd)'
 buttons('被发现了','<p>对准红衣异形使用闪光，它会僵住四秒。趁这段时间从它身边穿过。</p>',[['从 '+floor+'F 重试',()=>enter(floor)],['返回主菜单',home]],null)
}
function free(x,z,r=.225){
 return !blocks.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)
}
function visible(a,b){
 let n=Math.ceil(dist(a,b)*10)
 for(let i=1;i<n;i++)if(!free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.025))return false
 return true
}
function move(who,x,z,r){
 if(free(who.x+x,who.z,r))who.x+=x
 if(free(who.x,who.z+z,r))who.z+=z
}
function pursue(dt,running){
 let h=hunter.position,d=dist(h,p),sight=d<12&&visible(h,p)
 if(sight||(running&&d<9))heard=4
 else heard=Math.max(0,heard-dt)
 if(stun>0||grace>0)return
 let target=heard?p:{x:0,z:wander*11}
 if(!heard&&dist(target,h)<.5)wander*=-1
 if(!visible(h,target)){
  const door=u=>clamp(9-6*Math.round((9-u.z)/6),-9,9)
  if(Math.abs(h.x)>1.79)target={x:0,z:door(h)}
  else if(Math.abs(target.x)>1.84&&Math.abs(h.z-door(target))<.28)target={x:target.x,z:door(target)}
  else target={x:0,z:Math.abs(target.x)>1.84?door(target):target.z}
 }
 let a=Math.atan2(target.x-h.x,target.z-h.z),speed=heard?1.34+floor*.235:1.14
 hunter.rotation.y=a
 let dx=Math.sin(a)*speed*dt,dz=Math.cos(a)*speed*dt
 let bx=h.x,bz=h.z;move(h,dx,dz,.154)
 if(bx===h.x&&bz===h.z)move(h,-Math.sign(h.x)*speed*dt,0,.154)
 if(d<.88&&sight)caught()
}
function resetInput(){
 for(let k in keys)keys[k]=false
 joyX=joyY=0;runTouch=false;drag=stickId=null;$('stick').firstChild.style.transform=''
}
function update(dt){
 elapsed+=dt;toast-=dt;if(toast<0)$('notice').textContent=''
 if(introTimer>0){introTimer-=dt;if(introTimer<=0&&!danger)tell('阿辰的语音 · “我在 408……别让红衣服的人看见你。”',4.4)}
 cool=Math.max(0,cool-dt);stun=Math.max(0,stun-dt);grace=Math.max(0,grace-dt)
 let k=n=>keys[n]?1:0
 p.yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*2.24
 let a=k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')-joyY,b=k('KeyD')-k('KeyA')+joyX
 let running=k('ShiftLeft')||k('ShiftRight')||runTouch,len=Math.hypot(a,b)
 let s=(running?5.6:3.18)*dt/Math.max(1,len)
 let x=p.x,z=p.z
 move(p,(b*Math.cos(p.yaw)-a*Math.sin(p.yaw))*s,(-a*Math.cos(p.yaw)-b*Math.sin(p.yaw))*s)
 let walk=Math.hypot(p.x-x,p.z-z)
 p.bob+=walk*3.5;nextStep-=walk
 if(nextStep<0){tone(95+rand()*24,39,.18,.12,'triangle');nextStep=1.46}
 if(floor===4&&stage>=2){
  const q=friend.position
  const dest=visible(q,p)?p:(q.x>1.75?{x:1.36,z:-9}:p)
  const ang=Math.atan2(dest.x-q.x,dest.z-q.z)
  friend.rotation.y=ang;friend.walking=dist(q,p)>1.3
  if(friend.walking)move(q,Math.sin(ang)*dt*5.7,Math.cos(ang)*dt*5.7,.16)
 }
 let i=clamp(2*Math.round((9-p.z)/6)+(p.x>0?1:0),0,7)
 $('where').textContent=floor+'F  '+(Math.abs(p.x)>2.2?roomName(floor,i):depts[floor-1])
 near=objects.find(o=>dist(p,o)<1.83)
 if(floor===4&&stage===0&&dist(p,friend.position)<2.07)near={kind:'locked',label:'检查隔离锁'}
 if(floor===4&&stage===1&&dist(p,friend.position)<2.07)near={kind:'kid',label:'解救阿辰'}
 if(p.z< -11.42&&Math.abs(p.x)<1.86)near={kind:'exit',label:current()?'检查电梯':floor===4?'一起撤离':'乘电梯上楼'}
 $('action').hidden=!near
 if(near)$('action').textContent=(touch?'':'[ E ]　')+near.label
 if(danger)pursue(dt,running&&walk>.01)
 if(danger&&heard>0&&elapsed>redTimer&&!stun){
  redTimer=elapsed+3.4+rand()*2
  tone(123,46,1.3,.067,'triangle');tone(105,40,1.5,.05,'sawtooth',.09)
 }
 if(mode!=='play')return
 let d=dist(p,hunter.position),threat=danger&&!stun&&grace<=0?clamp((9-d)/8,0,1):0
 nextPulse-=dt
 if(threat&&nextPulse<=0){nextPulse=1.4-.95*threat;tone(75,42,.22,.3*threat);tone(68,37,.21,.19*threat,'sine',.14)}
 $('vignette').style.background=threat?'radial-gradient(ellipse,transparent 42%,rgba(120,6,4,'+threat*.86+'))':''
 $('warning').textContent=stun?'异形僵直 '+Math.ceil(stun)+' 秒':threat>.29?(heard?'它发现你了！':'附近有脚步声'):''
 $('ready').textContent=cool?'充能 '+cool.toFixed(1)+' s':touch?'闪光就绪':'空格 · 闪光就绪'
 $('power').style.width=(1-cool/6.5)*100+'%'
}
function paint(){render(elapsed,p,stun,danger&&grace<=0&&stun<=0?1:0,config.light/100,config.reduce)}
function look(dx,dy){
 let factor=config.sensitivity*(touch?.000102:.000047)
 p.yaw-=dx*factor;p.pitch=clamp(p.pitch-dy*factor,-1.24,1.23)
}
addEventListener('keydown',e=>{
 if(e.repeat)return
 let k=e.code
 if(panel){
  if(k==='Escape'||(k==='KeyM'&&panel.includes('F')))back?.()
  return
 }
 if(mode==='home'){
  let list=[...$('menu').querySelectorAll('button:not([hidden])')],n=list.findIndex(b=>b.classList.contains('active'))
  if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();list[(n+(k==='ArrowUp'?-1:1)+list.length)%list.length].focus()}
  if(k==='Enter'&&document.activeElement===document.body)list[n]?.click()
  return
 }
 if(mode!=='play')return
 keys[k]=true
 if(k==='Space'){e.preventDefault();flash()}
 if(k==='KeyM')showMap()
 if(k==='Escape'||k==='KeyP')pause()
 if(k==='KeyE')interact()
})
addEventListener('keyup',e=>{keys[e.code]=false})
addEventListener('blur',()=>{resetInput();if(mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play')pause()})
$('world').onpointerdown=e=>{
 if(mode!=='play')return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 if(e.pointerType==='mouse'&&!document.pointerLockElement)try{renderer.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
addEventListener('pointermove',e=>{
 if(mode!=='play')return
 if(e.pointerId===stickId){stick(e);return}
 if(document.pointerLockElement)look(e.movementX,e.movementY)
 else if(drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}
})
function stick(e){
 let rect=$('stick').getBoundingClientRect(),dx=e.clientX-rect.x-rect.width*.5,dy=e.clientY-rect.y-rect.height*.5
 let l=Math.max(Math.hypot(dx,dy),rect.width*.33)
 joyX=dx/l;joyY=dy/l;$('stick').firstChild.style.transform='translate('+joyX*30+'px,'+joyY*30+'px)'
}
$('stick').onpointerdown=e=>{stickId=e.pointerId;stick(e)}
for(let event of ['pointerup','pointercancel'])addEventListener(event,e=>{
 if(drag?.id===e.pointerId)drag=null
 if(e.pointerId===stickId){stickId=null;joyX=joyY=0;$('stick').firstChild.style.transform=''}
})
$('dash').onpointerdown=e=>{runTouch=true;e.target.setPointerCapture(e.pointerId)}
$('dash').onpointerup=$('dash').onpointercancel=()=>runTouch=false
$('zap').onclick=flash
let last=performance.now()
function tick(now){
 let dt=Math.min((now-last)*.001,.06);last=now
 if(mode==='play'){update(dt);if(mode==='play')paint()}
 requestAnimationFrame(tick)
}
home();requestAnimationFrame(tick)
setInterval(()=>{$('clock').textContent=new Date(11824000+performance.now()).toISOString().slice(11,19)},1000)
