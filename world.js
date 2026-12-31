'use strict'
;(async()=>{
 const host=globalThis.RooftopHost
 if(host)await host.ready
 const $=q=>document.querySelector(q), game=$('#world'), ctx=game.getContext('2d',{alpha:false})
 const modal=$('#modal'), panel=$('#panel'), status=$('#status')
 const {create,clamp,day,dailyLevel,ticksText,step,bossAlive}=Rooftops
 const cities=Towns.cities, key='halfies.cats.v1', api='https://halfies-tiny.lovablecup128.chatgpt.site/api/race'
 let data={lang:/^zh/i.test(navigator.language)?0:1,last:1,hat:0,records:{},races:{},sound:true}
 let storage
 try{storage=host?host.storage(key):localStorage;Object.assign(data,JSON.parse(storage.getItem(key)||'{}'))}catch{}
 const params=new URLSearchParams(location.search)
 if(/^zh|^en/.test(params.get('lang')))data.lang=Number(params.get('lang').startsWith('en'))
 let saved=true
 function save(){
  try{storage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }
 const L=(cn,en)=>data.lang?en:cn
 const town=i=>cities[i][data.lang],spot=i=>cities[i][9+data.lang]
 const stage=n=>Math.ceil(n/10)+'–'+((n-1)%10+1)
 const best=n=>data.records[n]
 const unlocked=n=>n===1||!!best(n-1)
 const totalStars=(i=0,len=100)=>Array.from({length:len},(_,j)=>best(i+j+1)?.stars||0).reduce((a,b)=>a+b,0)
 const race=d=>data.races[d]
 let s,cam=0,lift=0,fx=[],next=0,notice=0,log=[],ghost=null,rival=null,arenaHint=false,hintShown=false
 let held=0,tap=0,keys=new Set(),touches=new Map(),audio=null,stamp=0,stack=0
 let storyTicks=0,losses=0,offerAfter=3600,adBusy=false,master=null
 function syncSound(){if(master)master.gain.value=data.sound&&!host?.muted?1:0}
 host?.onMute(syncSound)
 const heart=on=>'<svg viewBox="0 0 24 24"><path fill="'+(on?'#ff5578':'#ffeeda')+'" d="M12 21C-10 6 7-3 12 6C17-3 34 6 12 21Z"/></svg>'
 const stars=n=>[1,2,3].map(i=>'<svg viewBox="0 0 24 24"><path fill="'+(i<=n?'#ffdb3c':'#fff7e5')+'" d="M12 1 15.4 8 23 9 17.5 14.5 19 22 12 18.4 5 22 6.5 14.5 1 9 8.6 8Z"/></svg>').join('')
 const fishIcon='<svg viewBox="0 0 30 24"><path fill="#ffcb46" d="M8 9 1 5v14l7-4q10 9 21-3Q18 0 8 9Z"/><circle cx="21" cy="11" r="1" fill="currentColor"/></svg>'
 const controls=[...document.querySelectorAll('[data-bit]')]
 function labels(){
  document.documentElement.lang=L('zh-CN','en')
  document.title=L('Halfies · 猫咪环游记','Halfies · Rooftop Cats')
  game.setAttribute('aria-label',document.title)
  const set=(id,cn,en)=>{
   const el=$('#'+id),name=L(cn,en)
   el.title=name;el.setAttribute('aria-label',name)
   if(el.querySelector('span'))el.querySelector('span').textContent=name
  }
  set('race','每日赛','Daily race');set('rank','排行榜','Ranks');set('pause','暂停','Pause')
  set('left','向左','Left');set('right','向右','Right');set('jump','跳跃','Jump');set('close','关闭','Close')
  $('#dress').textContent=L('猫咪衣橱','Outfits')
  $('#arcade').textContent=L('切饼小游戏','Slice games')
  $('#map span').textContent=town(s.city)+'  '+stage(s.level)
  $('#map').title=L('城市地图','World map')
  $('#route b').textContent=s.daily?L('竞速','Daily'):s.boss?L('首领','Boss'):spot(s.city)
  $('h1').innerHTML=s.daily?L('每日<b>竞速</b>','Daily <b>Race</b>'):L('猫咪<b>环游记</b>','Rooftop <b>Cats</b>')
  guide()
  document.body.classList.toggle('night',s.city===4||s.city===9)
 }
 function guide(){
  const touch=matchMedia('(pointer:coarse)').matches||innerWidth<620
  const text=touch?L('按住 → 跑，连按两次跳跃换猫','Hold → to run · Tap jump twice to swap'):L('按住 → 奔跑，空格跳跃，再按一次换猫','Hold → to run · Space to jump · Jump twice to swap')
  $('#guide').textContent=s.daily&&rival?L('追上朋友的影子！','Chase your friend’s ghost!')+' '+rival.points+' pts':text
 }
 function hud(){
  $('#hearts').innerHTML=heart(s.hp>0)+heart(s.hp>1)+heart(s.hp>2)
  $('#fish').innerHTML=fishIcon+s.fishes;$('#stars').innerHTML=stars(s.got)
 }
 function clock(){
  const pct=clamp(100*(s.x-127)/(s.exit-16-127),0,100)+'%'
  $('#route i').style.width=pct;$('#route em').style.left=pct
  $('#clock').textContent=ticksText(s.daily?Math.max(0,9000-s.steps):s.steps)
 }
 function toast(msg,time=1560){
  status.hidden=!msg;status.textContent=msg;notice=performance.now()+time
 }
 function prepareAudio(){
  if(!data.sound||host?.muted)return
  try{if(!audio){
    audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);syncSound()
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
 }
 function sound(type){
  if(!data.sound||host?.muted||!audio||audio.state!=='running')return
  const tone={jump:[292,578,.14],swap:[516,1130,.14],fish:[850,1280,.095],spring:[215,1050,.23],save:[590,928,.26],star:[728,1700,.21],stomp:[227,86,.15],hurt:[291,56,.32],win:[335,1520,.49]}[type]
  if(!tone)return
  const [a,b,d]=tone,now=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain()
  osc.type=type==='hurt'||type==='stomp'?'triangle':'sine'
  osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+d)
  gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.055,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+d)
  osc.connect(gain).connect(master);osc.start();osc.stop(now+d+.02)
 }
 function effect(e){
  sound(e.type)
  const big=e.type==='win',col={fish:'#ffcc3d',jump:'#fff9df',hurt:'#ff6284',swap:s.shadow?'#ab9bff':'#ff993e',stomp:'#fc8cae',save:'#52f9c3',star:'#ffe438'}[e.type]||'#fefcd6'
  for(let j=0;j<(big?90:e.type==='star'?19:8);j++){
   const r=Math.random()*2-1
   fx.push({x:e.x,y:e.y,vx:r*(big?8:3),vy:-Math.random()*(big?11:5),size:2+Math.random()*5,star:j%3===0||e.type==='star',
    col:big?['#fa638a','#38d3c6','#ffd947','#fffbe7'][j%4]:col,life:1,decay:big?.015:.045})
  }
  if(e.type==='save'){
   if(!s.daily){
    data.check={level:s.level,steps:s.steps,shadow:s.shadow,fish:s.fish.map(o=>o.got),stars:s.stars.map(o=>o.got)}
    save()
   }
   toast(L('中途旗已点亮','Checkpoint!'))
  }
  if(e.type==='swap'&&!hintShown){
   toast(s.shadow?L('黑猫能踩紫色屋顶','Shadow cat · Purple rooftops'):L('橘猫能踩橙色屋顶','Ginger cat · Orange rooftops'),1250)
   hintShown=true
  }
  if(e.type==='hurt'&&s.hp===1)toast(L('还有一颗心！','One heart left!'))
  if(e.type==='stomp'&&s.boss&&!bossAlive(s))toast(L('守卫倒下了！冲向绿旗','Gate open! Run to the green flag'))
 }
 function updateFx(){
  for(const p of fx){p.x+=p.vx;p.y+=p.vy;p.vy+=.21;p.life-=p.decay}
  fx=fx.filter(p=>p.life>0)
 }
 function restore(c){
  const p=s.plats[s.checkpoint]
  s.check=s.ground=s.checkpoint;s.x=p.x+55;s.y=s.prev=p.y;s.steps=c.steps;s.shadow=c.shadow
  s.fish.forEach((o,i)=>{if(c.fish[i]){o.got=true;s.fishes++}})
  s.stars.forEach((o,i)=>{if(c.stars[i]){o.got=true;s.got++}})
 }
 function start(n,d=0,fromFlag=false,auto=false,carryInput=false){
  if(modal.open)modal.close()
  if(!carryInput)release()
  else tap=0
  toast('');fx=[];next=0;cam=0;lift=0;stack=0;log=[];arenaHint=false;ghost=null
  s=create(n,d)
  host?.active(!document.hidden)
  if(!d){
   data.last=n
   if(fromFlag&&data.check?.level===n)restore(data.check)
   else delete data.check
   save()
  }else{
   const other=rival?.day===d?rival:race(d)
   if(other?.moves&&Rooftops.replay(d,other.moves))ghost={s:create(n,d),moves:other.moves,i:0,left:0}
  }
  document.body.classList.toggle('playing',auto)
  labels();hud();clock()
  if(auto)toast(town(s.city)+'  '+stage(n)+'  ·  '+(s.check?L('从中途旗继续','Continue from flag'):levelHint()),2000)
  game.focus({preventScroll:true})
 }
 function levelHint(){
  const tips=[
   L('踩在怪物头顶就能弹起','Stomp enemies to bounce'),L('红色弹簧送你上云端','Hit the red spring to fly'),
   L('看准移动平台的方向','Time the moving rooftops'),L('裂纹砖会塌，赶紧跳！','Cracked tiles crumble!'),
   L('走云端路线找星星','Look for stars above the clouds'),L('二段跳换猫，踩同色屋顶','Double jump to match colored roofs'),
   L('按住跳跃能跳得更高','Hold jump for more height'),L('落地前再跳一次换猫','Swap cats before landing'),
   L('瞄准下一座屋顶','Aim for the next roof'),L('踩败守卫，解锁装扮','Stomp the guardian to win an outfit')]
  return tips[s.round-1]
 }
 function runStory(){start(data.last,0,true,true)}
 function runDaily(){const d=day();start(dailyLevel(d),d)}
 function record(bits){
  if(log.at(-1)%8===bits)log[log.length-1]+=8
  else log.push(bits+8)
  if(ghost&&!ghost.s.done){
   if(!ghost.left){const code=ghost.moves[ghost.i++];ghost.bits=code%8;ghost.left=Math.floor(code/8)}
   step(ghost.s,ghost.bits);ghost.left--
  }
 }
 function tick(){
  updateFx()
  if(next){
   if(!--next)start(s.level+1,0,false,true,true)
   return
  }
  const bits=held|tap;tap=0
  if(!s.started&&!bits)return
  if(!s.started&&!document.body.classList.contains('playing')){
   document.body.classList.add('playing')
   toast(s.check?L('从中途旗继续','Continuing from the flag'):levelHint())
  }
  step(s,bits)
  if(s.daily)record(bits)
  else{
   storyTicks++
   const surface=s.plats[s.ground]
   if(!s.failed&&surface&&['roof','goal','spring'].includes(surface.type)&&
     s.x>=surface.x+20&&s.x<=surface.x+surface.w-20){
    s.safe={ground:s.ground,x:s.x}
   }
  }
  for(const e of s.events)effect(e)
  if(s.events.length)hud()
  if(bossAlive(s)&&s.x>s.arena.x-90&&!arenaHint){
   arenaHint=true;toast(L('从上往下踩守卫，直到绿旗升起！','Stomp the guardian until the flag turns green!'),2600)
  }
  if(s.done)finish()
  else if(s.failed||s.daily&&(s.steps>=9000||log.length>2000))lost()
 }
 function finish(){
  host?.active(false)
  if(s.daily){
   const result=Rooftops.replay(s.daily,log)
   if(!result)return lost()
   const prev=race(s.daily)
   if(!prev||prev.points<result.points){
    data.races[s.daily]={...result,moves:log,tag:prev?.tag}
    for(const d in data.races)if(+d<s.daily-13)delete data.races[d]
    save()
   }
   return dailyResult(result)
  }
  const old=best(s.level),newHat=s.boss&&!old
  data.records[s.level]={stars:Math.max(s.got,old?.stars||0),time:Math.min(s.steps,old?.time||Infinity)}
  data.last=Math.min(100,s.level+1);delete data.check;save()
  if(s.level===100)return victory()
  next=newHat?150:94
  const message=newHat?L('获得装扮 · ','Outfit unlocked · ')+town(s.city):L('过关！','Clear! ')+ticksText(s.steps)
  toast(message+'  '+('★'.repeat(s.got)+'☆'.repeat(3-s.got))+'   →   '+town(Math.floor(s.level/10))+' '+stage(s.level+1),4000)
 }
 // Menus share one native dialog. The scene and simulation pause together.
 function make(tag,txt,cls){
  const node=document.createElement(tag)
  if(txt!=null)node.textContent=txt
  if(cls)node.className=cls
  return node
 }
 const p=txt=>make('p',txt),fine=txt=>make('small',txt)
 function button(text,fn,cls){
  const node=make('button',text,cls);node.onclick=()=>fn();return node
 }
 function row(...nodes){const div=make('div','','row');div.append(...nodes);return div}
 function open(title,...nodes){
  host?.active(false)
  release();toast('');$('#title').textContent=title;panel.replaceChildren(...nodes)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function resume(){
  if(adBusy)return
  if(s.done&&!next||s.failed||s.daily&&(s.steps>=9000||log.length>2000)){
   if(s.daily)runDaily()
   else start(s.level,0,true)
  }else{modal.close();host?.active(!s.done&&!document.hidden);game.focus({preventScroll:true})}
 }
 function cityCard(i,cls){
  const canvas=make('canvas','',cls);canvas.width=430;canvas.height=200
  const g=canvas.getContext('2d')
  g.setTransform(.47,0,0,.47,0,13)
  Towns.sky(g,i,i*10+1,920,-30,405,100,1)
  return canvas
 }
 function map(){
  const grid=make('div','','cities')
  for(let i=0;i<10;i++){
   const ok=unlocked(i*10+1)
   const btn=button('',()=>chapters(i),'city'+(ok?'':' locked'))
   const name=make('span',town(i))
   name.append(fine(ok?'★ '+totalStars(i*10,10)+'/30':L('未解锁','Locked')))
   btn.append(cityCard(i),name);grid.append(btn)
  }
  const count=Object.keys(data.records).length
  open(L('城市地图','World map'),p(L('已通关 ','Cleared ')+count+'/100　★ '+totalStars()+'/300'),
   button(L('继续冒险  ·  ','Continue  ·  ')+town(Math.floor((data.last-1)/10))+' '+stage(data.last),
    ()=>s.level===data.last&&!s.daily&&!s.done&&!s.failed?resume():runStory(),'primary'),grid)
 }
 function chapters(i){
  const grid=make('div','','tiles')
  for(let j=1;j<=10;j++){
   const n=i*10+j,ok=unlocked(n),record=best(n)
   const btn=button(j===10?L('首领','Boss'):j,()=>start(n,0,n===data.check?.level),ok?(record?'clear':'current'):'locked')
   btn.disabled=!ok
   const line=make('span')
   line.innerHTML=stars(record?.stars||0);btn.append(line)
   btn.title=record?ticksText(record.time):ok?stage(n):L('先通过上一关','Finish the previous stage')
   grid.append(btn)
  }
  const desc=unlocked(i*10+1)?L('重玩关卡可以补星，击败首领可解锁装扮。','Replay for stars. Beat the guardian to unlock a look.'):
   L('通过','Beat the ')+town(i-1)+L('的首领关后开放。',' guardian to unlock.')
  open(town(i)+' · '+spot(i),cityCard(i,'wide'),grid,p(desc),button(L('返回地图','World map'),map,'gold'))
 }
 function portrait(i){
  const canvas=make('canvas');canvas.width=192;canvas.height=156
  const g=canvas.getContext('2d');g.scale(1.55,1.55)
  KittyArt.hero(g,67,93,false,1,0,1,0,false,i)
  return canvas
 }
 function wardrobe(){
  const grid=make('div','','tiles hatGrid')
  for(let i=0;i<KittyArt.outfits.length;i++){
   const ok=!i||best(i*10)
   const btn=button('',()=>{data.hat=i;save();wardrobe()},ok?(data.hat===i?'current':''):'locked')
   btn.disabled=!ok
   btn.append(portrait(i),make('span',i?town(i-1):L('红围巾','Red scarf')))
   btn.setAttribute('aria-pressed',String(data.hat===i))
   grid.append(btn)
  }
  open(L('猫咪衣橱','Cat outfits'),p(L('打败每座城市的守卫，收集当地装扮。','Defeat each city’s guardian to collect its outfit.')),grid,
   button(L('穿好了','All set'),resume,'primary'))
 }
 function pause(){
  if(modal.open||s.done||s.failed)return
  const slice=make('a',L('切饼小游戏','Slice games'));slice.href='arcade.html?mode=draw'
  const record=best(s.level)
  open(town(s.city)+'  '+stage(s.level),p(L('方向键或 A / D 左右跑，长按空格跳得更高。空中再跳一次，切换橘猫和黑猫。橘猫踩橙色平台，黑猫踩紫色平台。踩怪物的头能弹起。','Run with ← → or A / D. Hold Space to jump higher. Jump again in the air to swap cats. Orange roofs hold Ginger, purple roofs hold Shadow. Bounce off enemies.')),
   fine(s.daily?scoring():record?L('最快用时 ','Best ')+ticksText(record.time)+'    ★ '+record.stars+'/3':levelHint()),
   button(L('继续游戏','Resume'),resume,'primary'),
   row(button(L('本关重来','Restart'),()=>start(s.level,s.daily)),button(s.daily?L('回到冒险','Story mode'):L('城市地图','Map'),s.daily?runStory:map)),
   row(button(L('猫咪衣橱','Outfits'),wardrobe),slice),
   row(button(data.sound?L('音效开','Sound on'):L('音效关','Sound off'),()=>{data.sound=!data.sound;syncSound();save();pause()}),
    button(L('English','中文'),()=>{data.lang=1-data.lang;save();labels();pause()})),
   fine(saved?(host?L('进度已自动保存。','Progress saved.'):L('闯关进度保存在当前浏览器。','Progress stays in this browser.')):L('当前浏览器无法保存进度。','Storage is unavailable.')))
 }
 function resultCard(text){
  const card=make('div','','result')
  card.innerHTML=stars(s.got)
  card.append(make('strong',text),fine(town(s.city)+'  '+stage(s.level)+'  ·  '+ticksText(s.steps)+'  ·  '+s.fishes+L(' 条鱼',' fish')))
  return card
 }
 // A rescue returns to the last solid rooftop with the same boss and collectibles.
 // Never alter the physics or the input log of a ranked run.
 function rescue(run,cost){
  if(run!==s||!s.failed||s.daily||s.rescued||s.fishes<cost||adBusy)return
  const spot=s.safe||{ground:s.check,x:s.check?s.plats[s.check].x+55:127}
  const roof=s.plats[spot.ground]
  let x=spot.x
  if(roof.spike&&Math.abs(x-roof.x-roof.spike)<42)x=roof.x+24
  Object.assign(s,{x,y:roof.y,prev:roof.y,ground:spot.ground,vx:0,vy:0,grace:6,held:0,buffer:0,
   inv:150,hp:1,air:true,failed:false,rescued:true,fishes:s.fishes-cost})
  release();stack=0;hud();clock();modal.close();game.focus({preventScroll:true})
  host?.active(!document.hidden)
  toast(cost?L('用 6 条鱼复活！','Revived for 6 fish!'):L('广告奖励已到账，复活成功！','Ad complete! You’re back!'),1750)
 }
 async function requestLife(run){
  if(adBusy||s!==run||!s.failed||s.daily||s.rescued||!host?.canReward)return
  adBusy=true
  // A native modal sits above the SDK's own overlay. Keep only the game inert.
  const controls=[$('header'),$('#footer'),$('#startTools'),game]
  for(const element of controls)element.inert=true
  modal.close()
  toast(L('正在加载广告…','Loading ad…'),30000)
  let earned=false
  try{earned=await host.showReward()}catch{}
  adBusy=false
  for(const element of controls)element.inert=false
  toast('')
  if(s!==run)return
  if(earned)rescue(run,0)
  else lost(true)
 }
 function lost(unavailable=false){
  s.failed=true
  if(!s.daily&&!unavailable)losses++
  const run=s
  const canRescue=!s.daily&&!s.rescued&&s.hp===0
  const offer=canRescue&&!unavailable&&host?.canReward&&losses%2===0&&storyTicks>=offerAfter
  if(offer)offerAfter=storyTicks+10800
  const actions=[]
  if(canRescue&&s.fishes>=6)actions.push(button(L('用 6 条鱼复活','Revive for 6 fish'),()=>rescue(run,6),'primary'))
  if(offer)actions.push(button(L('看广告复活一次','Watch ad to revive once'),()=>requestLife(run),'primary'))
  const flag=!s.daily&&s.check
  open(s.hp===0?L('差一点！','So close!'):L('竞速结束','Race over'),
   resultCard(Math.floor(clamp((s.x-127)/(s.exit-143),0,1)*100)+'%'),
   unavailable?p(L('暂无广告，请稍后再试。你可以免费重试。','No ad available. Try again later or retry for free.')):p(flag?L('中途旗还亮着，从那里再试一次。','Your checkpoint is active. Try again from the flag.'):levelHint()),
   button(flag?L('免费从中途旗继续','Retry from flag for free'):L('免费重试','Retry for free'),()=>start(s.level,s.daily,!!flag,true),'primary'),
   ...actions,
   row(button(s.daily?L('返回冒险','Story mode'):L('城市地图','World map'),s.daily?runStory:map),button(L('每日榜','Daily ranks'),ranks)))
 }
 function victory(){
  const card=resultCard(L('环游成功！','World complete!'));card.prepend(portrait(10))
  open(L('十城守卫全部击败','All ten guardians beaten'),card,p(L('已解锁香港皇冠。收集星星 ','Hong Kong crown unlocked! Stars ')+totalStars()+'/300'),
   button(L('戴上皇冠','Wear the crown'),()=>{data.hat=10;save();map()},'primary'),
   row(button(L('回去补星','Find stars'),map),button(L('每日赛','Daily race'),dailyMenu)))
 }
 const scoring=()=>L('每天 UTC 零点换赛道，限时 150 秒。起分 12000，每秒减 60，每颗星加 180，每条鱼加 6。','New course at 00:00 UTC. 150 seconds. Start with 12,000 points. Lose 60 per second, gain 180 per star and 6 per fish.')
 const course=d=>town(Math.floor((dailyLevel(d)-1)/10))+'  '+stage(dailyLevel(d))
 const points=n=>n.toLocaleString(data.lang?'en-US':'zh-CN')+L(' 分',' pts')
 function dailyMenu(){
  const d=day(),record=race(d),i=Math.floor((dailyLevel(d)-1)/10)
  open(L('每日竞速 · ','Daily · ')+course(d),cityCard(i,'wide'),p(scoring()),
   fine(record?L('个人最佳 ','Your best ')+points(record.points)+'  ·  '+ticksText(record.time):L('第一次按方向或跳跃时开始计时。','The timer starts on your first move.')),
   button(record?L('挑战最佳影子','Race your ghost'):L('开始竞速','Enter race'),runDaily,'primary'),
   row(button(L('排行榜','Leaderboard'),ranks),button(L('回到冒险','Story mode'),s.daily?runStory:resume)))
 }
 function dailyResult(result){
  const record=race(s.daily)
  const msg=record.points===result.points?L('今日个人最佳！','New daily best!'):L('今日最佳 ','Daily best ')+points(record.points)
  const extra=rival&&rival.day===s.daily?L('　好友 ',' · Friend ')+points(rival.points):''
  open(L('竞速完成','Race complete'),resultCard(points(result.points)),p(msg+extra),
   button(L('查看排名并上榜','View ranks & submit'),ranks,'primary'),
   row(button(L('再来一局','Race again'),runDaily),button(L('回到冒险','Story mode'),runStory)))
  if(s.daily===day())panel.append(shareButton(record,s.daily))
 }
 function readChallenge(){
  const h=location.hash.slice(1)
  if(h.length>4000||!/^\d{5}:[0-9a-z.]+$/.test(h))return
  const [d,body]=h.split(':')
  if(+d!==day())return
  const moves=body.split('.').map(v=>parseInt(v,36)),result=Rooftops.replay(+d,moves)
  if(result)rival={...result,moves,day:+d}
 }
 function shareButton(record,d){
  const b=button(L('复制影子挑战链接','Copy ghost challenge'),async()=>{
   const url=location.origin+location.pathname+'?mode=daily#'+d+':'+record.moves.map(v=>v.toString(36)).join('.')
   if(url.length>4000){b.textContent=L('本次记录太长，请用排行榜','Replay too long. Try rankings.');return}
   try{await navigator.clipboard.writeText(url);b.textContent=L('已复制，今天有效！','Copied! Valid today.')}
   catch{const input=make('input');input.readOnly=true;input.value=url;b.replaceWith(input);input.select()}
  },'gold')
  return b
 }
 function identity(){
  if(!data.key){
   data.key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('')
   save()
  }
  return data.key
 }
 function entry(rank,name,score,mine){
  const e=make('div','#'+rank,'entry'+(mine?' mine':''))
  e.append(make('b',name),make('span',points(score)))
  return e
 }
 async function ranks(upload=false){
  const d=day(),record=race(d),other=rival?.day===d&&rival
  const league=make('div','','league')
  const info=p(L('正在读取排行榜…','Loading ranks…'))
  open(L('每日榜 · ','Daily · ')+course(d),
   button(L('挑战今日赛道','Race today'),runDaily,'primary'),info,league)
  if(record){
   panel.append(fine(L('个人最佳 ','Your best ')+points(record.points)+' · '+ticksText(record.time)),shareButton(record,d))
   if(upload!==true){
    panel.append(button(L('提交最佳成绩','Submit best run'),()=>ranks(true),'gold'),
     fine(L('提交会发送随机设备代号和本局操作记录。服务器回放验证后匿名排名。','Submit a random browser ID and inputs for replay verification and an anonymous ranking.')))
   }
  }
  if(other){
   const duel=[{name:L('好友','Friend'),pts:other.points}]
   if(record)duel.push({name:L('我','You'),pts:record.points,mine:true})
   panel.append(p(L('影子对决','Ghost duel')))
   duel.sort((a,b)=>b.pts-a.pts).forEach((o,i)=>panel.append(entry(o.pts===duel[0].pts?1:2,o.name,o.pts,o.mine)))
  }
  const local=Object.entries(data.races).filter(([when])=>+when>d-14).map(([when,r])=>({when,pts:r.points})).sort((a,b)=>b.pts-a.pts).slice(0,5)
  if(local.length){
   panel.append(p(L('我的近 14 天 · 最高分','My top scores · Last 14 days')))
   local.forEach(({when,pts},i)=>panel.append(entry(i+1,new Date(when*86400000).toISOString().slice(5,10),pts,+when===d)))
  }
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),7500)
  try{
   const opts={credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal}
   if(upload===true&&record){
    info.textContent=L('正在验证操作记录…','Verifying your run…')
    Object.assign(opts,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({day:d,key:identity(),moves:record.moves})})
   }
   const res=await fetch(api,opts)
   if(!res.ok)throw Error()
   const r=await res.json()
   if(r.day!==d||!Array.isArray(r.top))throw Error()
   if(r.me&&record){record.tag=r.me.tag;save()}
   info.textContent=r.total?L('今日上榜 ','Ranked today · ')+r.total+(r.me?L('　我的排名 #',' · You #')+r.me.rank:''):L('今天还没人上榜，来抢第一！','No runs yet. Claim first place!')
   let rank=0
   r.top.forEach(({tag,score},i)=>{
    if(!i||score!==r.top[i-1].score)rank=i+1
    const mine=tag===record?.tag
    league.append(entry(rank,mine?L('我','You'):L('猫 ','Cat ')+tag.toUpperCase(),score,mine))
   })
  }catch{
   info.textContent=L('暂时无法连接每日榜。成绩保留在本机，可稍后重试。','Ranks unavailable. Scores stay here. Try again later.')
   league.append(button(L('重新连接','Reconnect'),ranks))
  }finally{clearTimeout(timer)}
 }
 const codes={KeyA:1,ArrowLeft:1,KeyD:2,ArrowRight:2,ArrowUp:4,KeyW:4,Space:4}
 function readKeys(){
  const prev=held;held=0
  for(const code of keys)held|=codes[code]
  for(const bit of touches.values())held|=bit
  tap|=held&~prev
  for(const b of controls)b.classList.toggle('held',!!(held&Number(b.dataset.bit)))
 }
 function release(){
  keys.clear();touches.clear();readKeys();tap=0
 }
 for(const b of controls){
  b.onpointerdown=e=>{
   if(adBusy||modal.open||e.button>0)return
   e.preventDefault();prepareAudio()
   b.setPointerCapture(e.pointerId);touches.set(e.pointerId,Number(b.dataset.bit));readKeys()
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{touches.delete(e.pointerId);readKeys()}
  b.oncontextmenu=e=>e.preventDefault()
 }
 addEventListener('keydown',e=>{
  if(adBusy||modal.open||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();pause();return}
  if(!codes[e.code]||e.code==='Space'&&e.target.closest?.('button,a')&&!e.target.dataset.bit)return
  e.preventDefault()
  if(!e.repeat){prepareAudio();keys.add(e.code);readKeys()}
 })
 addEventListener('keyup',e=>{keys.delete(e.code);readKeys()})
 function background(){release();if(s.started&&!s.failed&&!s.done)pause()}
 addEventListener('blur',background)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){host?.active(false);background()}
  else if(!modal.open&&!s.done&&!s.failed)host?.active(true)
 })
 $('#map').onclick=map;$('#rank').onclick=()=>ranks();$('#race').onclick=dailyMenu
 $('#pause').onclick=pause;$('#dress').onclick=wardrobe;$('#close').onclick=resume
 modal.oncancel=e=>{e.preventDefault();resume()}
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const b=modal.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)resume()
 })
 let scale,w,h,base
 function resize(){
  const width=game.clientWidth,height=game.clientHeight
  const pixel=Math.min(devicePixelRatio||1,2,Math.sqrt(3700000/(width*height)))
  game.width=Math.round(width*pixel);game.height=Math.round(height*pixel)
  const portrait=height>width
  const zoom=portrait?Math.min(height/650,width/540):Math.min(height/610,width/940)
  scale=zoom*pixel;w=width/zoom;h=height/zoom
  base=443-h*(portrait?.65:.725)
  guide()
 }
 function draw(t){
  const target=clamp(s.x-Math.min(w*.29,360),0,Math.max(0,s.exit+115-w))
  cam=Math.abs(cam-target)>w*.48||!s.started?target:cam+(target-cam)*.22
  const yTarget=clamp(base+145-s.y,0,230)
  lift+=(yTarget-lift)*.2
  const top=base-lift
  ctx.setTransform(scale,0,0,scale,0,-top*scale)
  KittyArt.paint(ctx,s,w,top,top+h,cam,t,data.hat,fx)
  if(ghost&&s.started&&Math.abs(s.x-ghost.s.x)>12){
   const o=ghost.s
   ctx.save();ctx.globalAlpha=.48
   KittyArt.hero(ctx,o.x-cam,o.y,o.shadow,o.face,Math.abs(o.vx)/5,t,o.vy,o.ground<0,0)
   ctx.restore()
  }
 }
 let lastPaint=0
 function frame(now){
  const dt=Math.min(100,now-stamp);stamp=now
  if(!modal.open&&!document.hidden&&!adBusy){
   stack+=dt
   while(stack>=1000/60&&!modal.open){stack-=1000/60;tick()}
   if(!status.hidden&&notice<now)status.hidden=true
   if(s.started||now-lastPaint>33||!lastPaint){
    draw(now/1000);lastPaint=now;clock()
   }
  }else stack=0
  requestAnimationFrame(frame)
 }
 readChallenge()
 if(params.get('mode')==='daily'){
  runDaily()
  if(location.hash&&!rival)toast(L('挑战已过期或无效，已切换到今日赛道','Expired or invalid challenge. Today’s race is ready.'))
 }
 else start(data.last,0,true,!!data.check)
 resize();addEventListener('resize',resize)
 requestAnimationFrame(frame)
})()
