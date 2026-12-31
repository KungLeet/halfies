'use strict';
const $=q=>document.querySelector(q),board=$('#board'),c=board.getContext('2d')
function get(k){try{return localStorage.getItem('hf-'+k)}catch{return null}}
function set(k,v){try{localStorage.setItem('hf-'+k,v)}catch{}}
const query=new URLSearchParams(location.search)
const newSeed=()=>Math.floor(Math.random()*0x100000000)
let seed=/^\d{1,10}$/.test(query.get('s'))?Number(query.get('s'))>>>0:newSeed()
let target=/^\d{1,3}(\.\d)?$/.test(query.get('beat'))?Number(query.get('beat')):null
let zh=get('lang')?get('lang')==='zh':navigator.language.toLowerCase().startsWith('zh')
let muted=get('mute')==='1'
let stage=0,scores=[],mask,cut=null,drag=null,pin=null,aim=null,mode='playing',warning='',ticket=0,beep,frame,anim=0
const names=[['donut','甜甜圈'],['pizza','披萨'],['egg','煎蛋'],['ice cream','冰淇淋'],['cookie','曲奇']]
const t=(en,cn)=>zh?cn:en
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
const site='https://kungleet.github.io/halfies/'
const buffer=(n)=>{let e=document.createElement('canvas');e.width=e.height=n;return e}
const snack=buffer(1200),stencil=buffer(1000)
const ctx=el=>{let g=el.getContext('2d');g.setTransform(el.width/500,0,0,el.width/500,el.width/2,el.height/2);g.clearRect(-250,-250,500,500);return g}
function pop(high=false){
 if(muted)return
 try{
  beep??=new (window.AudioContext||window.webkitAudioContext)()
  if(beep.state==='suspended')beep.resume()
  const osc=beep.createOscillator(),gain=beep.createGain(),now=beep.currentTime
  osc.frequency.setValueAtTime(high?470:310,now);osc.frequency.exponentialRampToValueAtTime(high?990:145,now+.09)
  gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.08,now+.012);gain.gain.exponentialRampToValueAtTime(.001,now+.14)
  osc.connect(gain);gain.connect(beep.destination);osc.start();osc.stop(now+.15)
 }catch{}
}
// Old score and seed links retain Classic. New visitors land on the cookie challenge.
const modeKeys=[...Modes.keys,'draw']
let kind=modeKeys.includes(query.get('mode'))?query.get('mode'):query.has('s')||query.has('beat')?'classic':'draw'
const doodling=()=>kind==='draw'
if(target!==null&&target>(Modes.length(kind)===5?100:999999))target=null
const labels={
 draw:['Draw','画饼','Draw a cookie and challenge a friend.','自己画饼，和好友比谁切得准。'],
 classic:['Classic','经典','Five snacks, five even splits.','切五份点心，争取每刀都平分。'],
 orders:['Orders','点单','Match each cat’s requested share.','按两只猫各自的要求分点心。'],
 spin:['Spin','转盘','Time your cut as the snack speeds up.','点心越转越快，找准时机松手。'],
 bombs:['Bombs','炸弹','Cut around the bombs or lose the round.','避开炸弹，碰到就丢掉本轮分数。'],
 rush:['Rush','限时','Score as much as you can in 30 seconds.','30 秒内连续切，高分连击有奖励。'],
 survival:['Survival','生存','Three lives. Tighter cuts. No round limit.','三条命无限闯关，误差越来越小。']
}
const textFor=(k,i=0)=>labels[k][i+(zh?1:0)]
const drawings=[
 '<circle cx="16" cy="16" r="12" fill="#ffb2bd"/><path d="M16 4v24M8 11l2 2M21 19l2 2M9 22l1-2M21 12l2-2"/>',
 '<path d="M5 16a11 11 0 1 0 11-11v11Z" fill="#ffc653"/><path d="M20 2v10h10Q29 3 20 2Z" fill="#ff839e"/>',
 '<path d="M23 7a12 12 0 1 0 4 13" stroke-width="4"/><path d="M26 1l1 11-11-1Z" fill="#fff"/><circle cx="15" cy="17" r="5" fill="#ff7394"/>',
 '<path d="M17 9q1-8 7-4" /><path d="M26 1v8M22 5h8" stroke="#db542c"/><circle cx="14" cy="19" r="10" fill="#574f64"/><path d="M8 18q1-4 4-4" stroke="white"/>',
 '<path d="M15 2h10l-7 11h9L9 30l4-12H5Z" fill="#ffd44d"/>',
 '<path d="M16 28C15 27 2 19 2 11C2 3 12 2 16 9C20 2 30 3 30 11C30 19 17 27 16 28Z" fill="#ff6583"/><path d="M7 12Q7 9 10 9" stroke="#fff"/>'
]
drawings.push('<path d="M5 19L21 3Q24 0 28 5Q32 9 29 12L13 27L2 30Z" fill="#ffce4c"/><path d="M5 19L13 27L2 30Z" fill="#fffaef"/><path d="M17 7L25 15M20 4L28 12" stroke="#e65e73"/>')
const icon=k=>'<svg aria-hidden="true" width="26" height="26" viewBox="0 0 32 32">'+drawings[modeKeys.indexOf(k)]+'</svg>'
const bestKey=()=>kind==='classic'?'best':'best-'+kind
const best=()=>Number(get(bestKey()))||0
const isRush=()=>kind==='rush',endless=()=>kind==='survival',short=()=>Modes.length(kind)===5
const fmt=v=>short()?v.toFixed(1):String(Math.round(v))
let dish,obstacles,pose,hearts=3,combo=0,elapsed=0,runTime=0,running=false,previous=0,resultMs=0,transition=0
const serveDelay=()=>isRush()?460:doodling()?1450:1100
const pastryShadow=buffer(960)
function buildMenus(){
 const add=(k,expanded)=>{
   const el=document.createElement('button')
   el.dataset.kind=k;el.title=textFor(k,2)
   el.innerHTML=icon(k)+'<span>'+textFor(k)+'</span>'+(expanded?'<small>'+textFor(k,2)+'</small>':'')
   el.setAttribute('aria-pressed',String(k===kind))
   el.onclick=()=>{
    if(expanded)$('#picker').close()
    if(expanded||k!==kind)fresh(k,false)
    else openPicker()
   }
   return el
 }
 $('#feature').replaceChildren(add('draw',false))
 $('#modes').ariaLabel=t('Game modes','游戏模式')
 $('#modes').replaceChildren(...Modes.keys.map(k=>add(k,false)))
 $('#choose').textContent=t('Choose a mode','选择模式')
 $('#choices').replaceChildren(...['draw',...Modes.keys].map(k=>add(k,true)))
 $('#picker .cross').ariaLabel=t('Close','关闭')
}
function cats(gaze=0){
 for(let ginger of [true,false]){
  const el=$(ginger?'#l':'#r'),g=el.querySelector('canvas').getContext('2d')
  g.setTransform(2,0,0,2,260,240);g.clearRect(-130,-120,260,240)
  let mood=0
  if(cut){
   const shortfall=(cut.ratio-dish.goal/100)*(ginger?1:-1)
   mood=cut.hit||shortfall<-.025?-1:1
  }
  Art.cat(g,ginger,mood,ginger?gaze:-gaze)
  const tenth=cut?Math.round(1000*cut.ratio):dish.goal*10
  const pct=(ginger?tenth:1000-tenth)/10
  if(doodling()&&cut){
   const left=Math.round(cut.ratio*10000)
   el.querySelector('output').textContent=((ginger?left:10000-left)/100).toFixed(2)+'%'
   continue
  }
  el.querySelector('output').textContent=cut?pct.toFixed(1)+'%':kind==='orders'?pct+'%':''
 }
}
function rules(){
 $('#how').textContent=doodling()?t('Cookie duel','你画我切'):textFor(kind)
 const instructions={
 classic:t('Aim for 50/50. Each point of difference between the two shares costs one point. Your five scores are averaged.','目标是平分。两份占比每相差 1 个百分点扣 1 分，取五轮平均分。'),
 orders:t('Match the two requests. The orange side goes to the ginger cat. Each percentage point away from its order costs 3 points.','看猫爪下方的目标，橙色一侧给橘猫，紫色一侧给黑猫。橘猫那份每偏离目标 1 个百分点扣 3 分。'),
 spin:t('The snack moves even while you aim. Release when the two sides look equal. Each round is faster.','点心会边转边移动，瞄准时也不会停。松手的瞬间决定分数，每轮加速。'),
 bombs:t('Split the food evenly without touching a bomb’s round body. A hit scores zero. The fuse is safe.','平分点心并避开所有弹体，碰到弹体本轮零分。引线可以切过。'),
 rush:t('The 30-second clock starts on your first touch. Each snack is served automatically. Chain cuts worth 90+ for bonuses of 10, 20, up to 50 extra points.','首次落指开始计时，30 秒内自动上菜。连续切出 90 分以上（含 90 分），从第二刀起依次奖励 10、20 分，最高每刀奖励 50 分。'),
 survival:t('Keep each share within the range shown. You lose a heart for a miss or a bomb. The window shrinks every two rounds. Bombs arrive in round 4 and spinning starts in round 7.','让两份占比都在给定范围内。超出范围或碰到炸弹扣一颗心，每两轮收紧一次范围。第 4 轮出现炸弹，第 7 轮开始旋转。')
 }
 let hints=[t('Drag a line and release, or tap two points on the plate.','拖出直线再松手，或在盘子上点两下。'),instructions[kind],
  endless()?t('Your score is the number of successful cuts before you lose all three lives.','三颗心用完就结束，按成功切分的次数计分。'):
  isRush()?t('Faster cuts help, but a bad split breaks your combo.','速度和精度都重要，低于 90 分会中断连击。'):
  kind==='classic'?t('Holes and missing bites don’t count toward the area.','缺口和中间的洞都不计入面积。'):
  t('Each cut is worth up to 100. Your score is the average of five rounds.','每轮满分 100，最后取五轮平均分。')]
 if(doodling())hints=duel.instructions()
 $('#steps').innerHTML=hints.map(x=>'<li>'+x+'</li>').join('')
 $('#keys').textContent=t('Keyboard: focus the plate. Left and right move the line, up and down rotate it. Enter cuts. Esc resets your aim.','键盘操作：选中盘子，左右移动刀线，上下旋转，回车切开，Esc 取消。')
 $('#ok').textContent=t('Got it','知道了')
 $('#rules .cross').ariaLabel=t('Close','关闭')
 document.querySelectorAll('.hire').forEach(el=>el.textContent=t('Want a custom game? Ask @kunlee2024 on X','想定制小游戏？在 X 联系 @kunlee2024'))
}
function tickClock(){
 const remain=Math.max(0,Modes.duration-runTime)
 $('#timer').textContent=(remain/1000).toFixed(1)+'s'
 $('#track div').style.transform='scaleX('+remain/Modes.duration+')'
 $('#track').classList.toggle('low',remain<6000)
}
function ui(){
 document.documentElement.lang=zh?'zh':'en'
 document.body.dataset.mode=kind
 document.title='Halfies • '+textFor(kind)
 $('#lang').textContent=t('中文','EN')
 $('#help').ariaLabel=t('How to play','玩法')
 $('#sound').ariaLabel=muted?t('Enable sound','打开音效'):t('Mute sound','关闭音效')
 $('#waves').setAttribute('d',muted?'M17 9L23 15M17 15L23 9':'M16 8Q20 12 16 16M19 5Q26 12 19 19')
 $('#duelBar').hidden=!doodling()
 if(doodling()){duel.ui();rules();return}
 board.setAttribute("aria-describedby","hint")
 const total=Modes.total(kind,scores)
 $('#counter').textContent=short()?t('Round '+(stage+1)+' / 5','第 '+(stage+1)+' / 5 轮'):endless()?t('Round '+(stage+1),'第 '+(stage+1)+' 轮'):t(total+' pts',total+' 分')
 $('#dots').hidden=!short()
 $('#dots').innerHTML=names.map((_,i)=>'<i class="'+(stage>i||stage===i&&cut?'done':stage===i?'now':'')+'"></i>').join('')
 $('#hearts').hidden=!endless()
 $('#hearts').innerHTML=Array.from({length:3},(_,i)=>'<i class="'+(i>=hearts?'lost':'')+'">'+icon('survival')+'</i>').join('')
 $('#hearts').ariaLabel=t(hearts+' lives',hearts+' 颗心')
 $('#timer').hidden=$('#track').hidden=!isRush()
 if(isRush())tickClock()
 const pts=cut?cut.points:0
 const rank=pts>=99.95?t('Perfect!','完美一刀！'):pts>=97?t('So close!','就差一点！'):pts>=92?t('Nice cut!','切得漂亮！'):pts>=80?t('Almost!','还差一点！'):t('One grumpy cat!','有只猫不开心了')
 const range=(50-dish.tolerance)+'–'+(50+dish.tolerance)+'%'
 let title=t('Split it <b>50/50!</b>','一刀切成 <b>50/50!</b>')
 let hint=t('One cut. Two hungry cats.','两只馋猫，每份点心只能切一刀。')
 if(kind==='orders'){title=t('Serve ','按单切 ')+'<b>'+dish.goal+'/'+(100-dish.goal)+'</b>';hint=t('Orange for ginger. Purple for tuxedo.','橙色给橘猫，紫色给黑猫。')}
 if(kind==='spin')hint=t('Release at the right moment.','找准时机松手，按落刀时的位置算分。')
 if(kind==='bombs')hint=t('Dodge all '+obstacles.length+' bombs. A hit scores zero.','避开 '+obstacles.length+' 颗炸弹，碰到本轮零分。')
 if(endless()){title=t('Keep it ','控制在 ')+'<b>'+range+'</b>';hint=t(total+' cleared  ·  ', '已过 '+total+' 关  ·  ')+(obstacles.length?t('Dodge the bombs!','避开炸弹！'):t('Outside the range costs a heart.','超出范围扣一颗心。'))}
 if(isRush())hint=running?t('90+ to chain  ·  Combo ×'+combo,'90 分起连击  ·  当前 ×'+combo):t('30 seconds. Chain cuts of 90 or more.','限时 30 秒，连续 90 分以上有奖励。')
 if(cut){
  title=cut.hit?t('Boom!','炸到啦！'):endless()?(cut.pass?t('Cleared!','过关！'):t('Lost a life!','掉了一颗心！')):isRush()?'<b>+'+cut.earned+'</b>':rank
  hint=endless()?t(total+' cleared  ·  Target '+range,'已过 '+total+' 关  ·  目标 '+range):isRush()?t('Combo ×'+combo+'  ·  Bonus +'+cut.bonus,'连击 ×'+combo+'  ·  奖励 +'+cut.bonus):t(pts.toFixed(1)+' points this round','本轮 '+pts.toFixed(1)+' 分')+(kind==='orders'?t('  ·  Order ','  ·  目标 ')+dish.goal+'/'+(100-dish.goal):'')
 }
 $('#call').innerHTML=title
 $('#sub').textContent=hint
 $('#hint').hidden=!!cut
 $('#hint span').textContent=warning==='miss'?t('Missed! Try again','没切到，再试一次！'):pin?t('Tap again to cut','再点一下，切开点心'):isRush()&&!running?t('Slice to start','划一刀开始计时'):t('Drag a line to cut','按住并划一刀')
 $('#next').hidden=!cut||isRush()
 if(cut&&!isRush()){
  $('#next span').textContent=finished()?t('Results coming up…','即将结算…'):t('Serving next snack…','自动上菜中…')
  $('#next').title=t('Tap to skip the wait','点按跳过等待')
 }
 const tips={
  classic:t('5 snacks  ·  1 cut each','共 5 轮  ·  每轮 1 刀'),
  orders:t('1 percentage point off costs 3 points','占比每差 1 个百分点扣 3 分'),
  bombs:t('Red line? Move your cut.','刀线变红时，换个角度试试。'),
  spin:t('5 speeds  ·  Clockwise or counterclockwise','速度分 5 档  ·  每轮反向旋转'),
  rush:t('Combo bonus  ·  Up to +50 per cut','连击奖励  ·  每刀最多加 50 分'),
  survival:t('Bombs in round 4  ·  Spin in round 7','第 4 轮加炸弹  ·  第 7 轮开始旋转')
 }
 const status=short()&&scores.length?t('Average  ·  ','当前均分  ·  ')+fmt(total):best()?t('Best  ·  ','最高纪录  ·  ')+fmt(best()):tips[kind]
 $('#best').textContent=target!==null?t('Score to beat  ·  ','挑战目标  ·  ')+fmt(target)+(short()&&scores.length?'    ·    '+status:''):status
 board.ariaLabel=cut?(finished()?t('Showing your results shortly.','即将显示成绩。'):t('The next snack arrives automatically.','下一份点心会自动上桌。')):t('Slice the '+names[dish.id][0]+'. Arrow keys aim, Enter cuts.','切开'+names[dish.id][1]+'，方向键瞄准，回车切开。')
 rules()
}
const finished=()=>endless()?hearts===0:short()?scores.length===5:runTime>=Modes.duration
function reset(){
 cancelAnimationFrame(transition);cancelAnimationFrame(frame);frame=0
 ticket++;pin=aim=drag=cut=null;warning='';mode='playing';anim=0;elapsed=0
 dish=doodling()?{goal:50,speed:0,count:0}:Modes.dish(kind,seed,stage)
 pose=Modes.pose(dish,0)
 const g=ctx(snack),m=ctx(stencil)
 if(doodling()){duel.paint(g,m)}
 else{Engine.draw(g,dish.seed,dish.id);Engine.draw(m,dish.seed,dish.id,true)}
 const shaded=ctx(pastryShadow)
 shaded.shadowColor='#91381045';shaded.shadowOffsetY=11;shaded.shadowBlur=7
 shaded.drawImage(snack,-250,-250,500,500)
 mask=m.getImageData(0,0,1000,1000)
 if(doodling())duel.checkTarget(mask)
 obstacles=Modes.bombs(dish,mask)
 const pl=ctx($('#plate'));Art.plate(pl)
 const {star,oval}=Art.tools(pl)
 star(-203,-147,.92);star(-181,-176,.48,'#fff');star(208,128,.85);star(181,157,.48,'white')
 oval(-228,-110,4,4,'white',Art.ink,2);oval(226,96,4,4,'white',Art.ink,2)
 cats();ui();draw()
 if(!isRush()&&motion())board.animate([{opacity:.5},{opacity:1}],{duration:180})
 resume()
}
function hazard(g,b,hit,boom){
 g.save();g.translate(b.x,b.y);g.scale(b.r/24,b.r/24);g.rotate(.28)
 const {path,line,oval,star}=Art.tools(g)
 if(boom){
  path('M-37 -23L-13 -18L-11 -45L4 -26L26 -42L23 -16L48 -7L24 6L38 33L9 23L-6 41L-15 19L-44 24L-27 1Z','#ff6441',Art.ink,4)
  star(0,-1,1.36,'#ffed74')
 }else{
  line('M0 -20Q-5 -41 9 -37',Art.ink,6)
  star(11,-36,.53,'#ffdc39')
  oval(0,0,24,24,hit?'#ec3544':'#383045',hit?'#ffce2e':'#fff7dc',5)
  oval(0,0,24,24,null,Art.ink,2.5)
  line('M-15 -5Q-14 -12 -7 -14','#aa99b3',4)
  line('M3 -9V2M3 10V11','#fff5d7',5)
 }
 g.restore()
}
function draw(){
 ctx(board)
 const n=cut||aim,theta=n?Math.atan2(n.y,n.x):0
 const local=n?Modes.local(n,pose):null
 function fillFood(side){
  c.save();c.translate(pose.x,pose.y);c.rotate(pose.a);c.scale(pose.z,pose.z)
  c.drawImage(pastryShadow,-250,-250,500,500)
  for(const b of obstacles){
   const hit=local&&Modes.distance(b,local)<=b.r
   if(cut&&!hit&&Math.sign(local.x*b.x+local.y*b.y-local.d)!==side)continue
   if(!cut||!hit)hazard(c,b,hit,false)
  }
  c.restore()
 }
 if(!n)fillFood(0)
 else{
  for(let side of [-1,1]){
   c.save();c.translate(side*n.x*anim*17,side*n.y*anim*17)
   c.save();c.rotate(theta);c.beginPath();c.rect(n.d,-440,side*820,880);c.restore();c.clip()
   fillFood(side)
   c.rotate(theta)
   const color=side<0?'#ffae25':'#a38aff'
   if(cut){c.globalCompositeOperation='source-atop';c.fillStyle=color;c.fillRect(n.d,-350,side*6,700)}
   else {c.fillStyle=color+'55';c.beginPath();c.arc(0,0,192,0,Math.PI*2);c.fill()}
   c.restore()
  }
  if(!cut){
   c.save();c.rotate(theta)
   const h=Math.sqrt(Math.max(0,216**2-n.d**2))
   const {line,oval}=Art.tools(c)
   const hazardLine=obstacles.some(b=>Modes.distance(b,local)<=b.r)
   c.translate(n.d,0);if(h>0){let d='M0 '+(-h)+'V'+h;line(d,hazardLine?'#e92a31':Art.ink,7);c.setLineDash([10,10]);line(d,'#fff',3.3);c.setLineDash([]);for(let j of [h,-h])oval(0,j,8,8,'white',Art.ink,3)}
   c.restore()
  }else if(cut.hit){
   c.save();c.translate(pose.x,pose.y);c.rotate(pose.a);c.scale(pose.z,pose.z)
   for(const b of obstacles)if(Modes.distance(b,local)<=b.r)hazard(c,b,true,true)
   c.restore()
  }
 }
 if(doodling()&&cut)duel.ghost(c)
 if(pin&&!cut){const {oval}=Art.tools(c);oval(pin.x,pin.y,10,10,'#ff819c',Art.ink,4)}
}
const paused=()=>document.hidden||$('#card').open||$('#editor').open||$('#rules').open||$('#picker').open||mode==='done'
const needsFrame=()=>mode==='cut'||running||(mode==='playing'&&dish.speed)
function pause(){cancelAnimationFrame(frame);frame=0;previous=0}
function resume(){
 pause()
 if(!paused()&&needsFrame()){
  previous=performance.now();frame=requestAnimationFrame(loop)
 }
}
function loop(now){
 frame=0
 if(paused())return
 const delta=Math.max(0,now-previous);previous=now
 if(running){
  runTime+=delta;tickClock()
  if(finished()){finish();return}
 }
 // Count only visible play time. Resetting or changing modes cancels this loop.
 if(mode==='cut'){
  resultMs+=delta
  if(resultMs>=serveDelay()){next();return}
  if(!isRush()&&!doodling())$('#next i').style.transform='scaleX('+resultMs/serveDelay()+')'
 }
 if(mode==='playing'&&dish.speed){
   elapsed+=delta;pose=Modes.pose(dish,elapsed);draw()
 }
 if(needsFrame())frame=requestAnimationFrame(loop)
}
function startRush(){
 if(!isRush()||running||mode!=='playing')return
 running=true;ui();resume()
}
function slice(n){
 pin=drag=aim=null
 if(!n||mode!=='playing'){ui();draw();return}
 if(running&&runTime+performance.now()-previous>=Modes.duration){finish();return}
 if(doodling())n=Cookies.readLine(Cookies.lineCode(n))
 if(!n){warning='miss';ui();draw();return}
 const local=Modes.local(n,pose)
 const ratio=Engine.coverage(mask,local)
 if(ratio<=.0001||ratio>=.9999){warning='miss';ui();draw();return}
 const hit=obstacles.some(b=>Modes.distance(b,local)<=b.r)
 const r=Modes.result(kind,dish,ratio,hit,combo)
 cut={...n,ratio,hit,...r};mode='cut'
 if(doodling())duel.scored(n,ratio)
 else scores.push({...r,hit,id:dish.id,seed:dish.seed})
 combo=r.combo
 if(endless()&&!r.pass)hearts--
 resultMs=0
 if(!isRush()){
  $('#next i').style.transform='scaleX(0)'
  resume()
 }
 pop(r.points>=90&&!hit);cats();ui()
 if(motion()&&r.points>=97){
  document.querySelectorAll('.kitty').forEach(el=>el.animate([{transform:'translateY(0)'},{transform:'translateY(-12%) rotate(-5deg)'},{transform:'translateY(0)'}],{duration:420,easing:'ease-in-out'}))
 }
 if(hit&&motion())$('#dish').animate([{transform:'translateX(5px)'},{transform:'translateX(-5px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:210})
 const time=performance.now()
 const step=now=>{let u=motion()?Math.min(1,Math.max(0,(now-time)/260)):1;anim=1-Math.pow(1-u,3);draw();if(u<1)transition=requestAnimationFrame(step)}
 step(time)
}
function point(e){const rect=board.getBoundingClientRect();return {x:500*(e.clientX-rect.left)/rect.width-250,y:500*(e.clientY-rect.top)/rect.height-250}}
const clearAim=()=>{aim=drag=pin=null;warning='';cats();draw();ui()}
board.onpointerdown=e=>{
 if(mode!=='playing'||drag||e.button!==0||!e.isPrimary)return
 startRush();e.preventDefault();board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});warning='';aim=null
 drag={id:e.pointerId,a:pin||point(e)};draw()
}
board.onpointermove=e=>{
 if(mode!=='playing'||drag&&drag.id!==e.pointerId)return
 const p=point(e);cats(Math.max(-4,Math.min(4,p.x/43)))
 if(drag||pin){aim=Engine.normal(drag?.a||pin,p);draw()}
}
board.onpointerup=e=>{
 if(drag?.id!==e.pointerId||mode!=='playing')return
 const n=Engine.normal(drag.a,point(e))
 if(!n){pin=pin?null:drag.a;drag=aim=null;ui();draw();return}
 slice(n)
}
board.onpointercancel=()=>{if(drag)clearAim()}
board.onlostpointercapture=()=>{if(drag)clearAim()}
board.oncontextmenu=e=>e.preventDefault()
board.onkeydown=e=>{
 if(e.key==='Escape'&&mode==='playing'){clearAim();return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key)||drag)return
 e.preventDefault()
 if(e.key==='Enter'||e.key===' '){
   if(e.repeat)return
   if(cut){if(!isRush())next();return}
   if(aim){slice(aim);return}
 }
 if(mode!=='playing')return
 startRush();pin=null;warning=''
 let a=aim?Math.atan2(aim.y,aim.x):0,d=aim?aim.d:-48
 if(e.key==='ArrowLeft')d-=3
 if(e.key==='ArrowRight')d+=3
 if(e.key==='ArrowUp')a-=Math.PI/60
 if(e.key==='ArrowDown')a+=Math.PI/60
 if(Math.cos(a)<0){a+=Math.PI;d=-d}
 aim={x:Math.cos(a),y:Math.sin(a),d:Math.max(-180,Math.min(180,d))}
 ui();draw()
}
function next(){
 if(mode!=='cut')return
 const focus=$('#next').matches(':focus-visible')||board.matches(':focus-visible')
 if(doodling()){reset();return}
 if(finished())return finish()
 stage++;reset();if(focus)board.focus({preventScroll:true})
}
function finish(){
 if(mode==='done')return
 mode='done';running=false;pin=drag=aim=null;pause()
 const score=Modes.total(kind,scores)
 const prev=best()
 set(bestKey(),Math.max(score,prev))
 $('#results').textContent=isRush()?t('Time’s up!','时间到！'):endless()?t('Out of lives!','挑战结束！'):textFor(kind)+t(' results','成绩单')
 $('#score').textContent=fmt(score)
 $('#unit').textContent=isRush()?t(' pts',' 分'):endless()?t(' cleared',' 关'):' / 100'
 const record=score>prev?t('New best!','刷新纪录！'):t('Best  ·  ','最高纪录  ·  ')+fmt(best())
 const compare=target===null?record:score===target?t('A tie!','平局！'):score>target?t('Beat the target of ','超过目标 ')+fmt(target):t('Score to beat  ·  ','挑战目标  ·  ')+fmt(target)
 const peak=Math.max(0,...scores.map(r=>r.combo))
 const rushSummary=t(scores.length+(scores.length===1?' cut':' cuts'),scores.length+' 刀')+(peak>1?t('  ·  Combo ×','  ·  最高连击 ×')+peak:'')
 const note=isRush()?rushSummary:endless()?t('Reached round '+scores.length,'闯到第 '+scores.length+' 轮'):t('Five-cut average','五轮平均分')
 $('#verdict').textContent=note+'  ·  '+compare
 $('#breakdown').replaceChildren()
 $('#breakdown').ariaLabel=short()?t('Round scores','各轮分数'):t('Last five cuts','最后五刀')
 scores.slice(-5).forEach(r=>{
   let el=document.createElement('div'),pic=buffer(160),g=ctx(pic);g.scale(1.29,1.29);Engine.draw(g,r.seed,r.id)
   el.append(pic,endless()?(r.pass?'✓':'×'):isRush()?'+'+r.earned:r.points.toFixed(1));$('#breakdown').append(el)
 })
 $('#again').textContent=target!==null?t('Retry','再挑战'):t('Play again','再来一局')
 $('#change').textContent=t('Modes','换模式')
 $('#copy').textContent=t('Copy link','复制链接')
 $('#post').textContent=t('Share on X','分享到 X')
 const url=site+'?s='+seed+'&beat='+fmt(score)+(kind==='classic'?'':'&mode='+kind)
 const phrase=t('Halfies • '+textFor(kind)+' — '+fmt(score)+$('#unit').textContent+'. Can you beat my run? 🐱','我在 Halfies「'+textFor(kind)+'」拿到 '+fmt(score)+$('#unit').textContent+'。同一组题，来挑战吗？🐱')
 $('#post').href='https://x.com/intent/post?text='+encodeURIComponent(phrase)+'&url='+encodeURIComponent(url)
 $('#manual').hidden=true
 $('#copy').onclick=async()=>{
   const turn=ticket
   try{
    await navigator.clipboard.writeText(url)
    $('#copy').textContent=t('Link copied!','链接已复制')
    setTimeout(()=>{if(turn===ticket)$('#copy').textContent=t('Copy link','复制链接')},2000)
   }catch{
    $('#manual').hidden=false;$('#manual').value=url;$('#manual').select()
   }
 }
 $('#finish').showModal()
}
function fresh(k,retry){
 if($('#finish').open)$('#finish').close()
 if(!retry){
  kind=k;seed=newSeed();target=null
  try{history.replaceState(null,'',location.pathname+'?mode='+k)}catch{}
 }
 stage=0;scores=[];hearts=3;combo=0;running=false;runTime=0
 if(doodling())duel.reset()
 buildMenus();reset()
}
function openPicker(){pause();$('#picker').showModal()}
$('#finish').oncancel=e=>{e.preventDefault();openPicker()}
$('#change').onclick=openPicker
$('#picker .cross').onclick=()=>$('#picker').close()
$('#picker').onclose=resume
$('#again').onclick=()=>fresh(kind,target!==null)
$('#next').onclick=next
$('#lang').onclick=()=>{zh=!zh;set('lang',zh?'zh':'en');buildMenus();ui()}
$('#sound').onclick=()=>{muted=!muted;set('mute',muted?'1':'0');if(!muted)pop();ui()}
$('#hint').onclick=$('#help').onclick=()=>{pause();$('#rules').showModal()}
$('#ok').onclick=$('#rules .cross').onclick=()=>$('#rules').close()
$('#rules').onclose=resume
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(drag)clearAim();pause()}else resume()})
const duel=createDuel()
buildMenus();reset()
// A second challenge may open in the same tab with only its fragment changed.
if(typeof window!=='undefined')window.addEventListener('hashchange',()=>{
 if(doodling()&&(location.hash.startsWith('#p=')||!location.hash))location.reload()
})
