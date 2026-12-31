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
 // A cleared rooftop still counts. Short-course times and platform offsets don't carry over.
 if(data.campaign!==2){
  for(const r of Object.values(data.records)){
   if(r.time)r.legacyTime=r.time
   delete r.time
  }
  delete data.check
  data.campaign=2
 }
 const params=new URLSearchParams(location.search)
 if(/^zh|^en/.test(params.get('lang')))data.lang=Number(params.get('lang').startsWith('en'))
 let saved=true
 function save(){
  try{storage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }
 const L=(cn,en)=>data.lang?en:cn
 // The postmarks and the letter are unlocked by the same stage records as the map.
 const chaptersText=[
  ['午夜来信','Midnight mail','守卫摊开爪子。第一块碎片上写着「小满」。','The guard opens his paw. The first scrap reads “Xiaoman.”'],
  ['樱花里的日期','A date in bloom','花瓣背后露出邮戳。这封信已经迟了二十年。','Under the petals is a postmark. The letter is twenty years late.'],
  ['倒着写的地址','Backwards address','把碎片翻过来，墨点读出「住在海上的人」。','Shadow turns the scrap over. “To the one who lives at sea.”'],
  ['少了一声的钟','The missing chime','守卫把纸递给阿橘。「我们等邮差等了二十年。」','“We’ve waited twenty years for a courier,” says the guard.'],
  ['失物招领','Lost and found','十位守卫各救下一块纸，一直守在风吹散它的地方。','Ten guards each saved one scrap and stayed where it fell.'],
  ['沙里的脚印','Tracks in sand','纸上画着十扇窗。每扇窗里都有一只避雨的猫。','Ten windows are sketched on the scrap. A cat shelters in each.'],
  ['捡星星的人','The star keeper','小满长大后出海了。她在一座灯塔上点灯。','Xiaoman went to sea when she grew up. She lights a lighthouse.'],
  ['风筝上的名字','A name on a kite','收信人也叫小满。这是小时候的她，写给长大后的信。','Both names are Xiaoman. A child wrote to her grown-up self.'],
  ['最后一班夜船','The last night boat','香港，维港尽头的旧灯塔。今天是小满最后一个夜班。','The old lighthouse in Hong Kong. Tonight is Xiaoman’s last shift.'],
  ['天亮以前','Before dawn','天亮了。小满没有锁门。她把钥匙拴在了猫铃上。','At dawn, Xiaoman leaves the door unlocked and ties the key to a cat bell.']
 ]
 const pages=`午夜，一封长着翅膀的信敲响了猫窝。|At midnight, a winged letter knocks on the cats’ door.
「天亮前，送我回家。」信封上却没有地址。|“Get me home by dawn.” But there’s no address.
阿橘叼起信。风从十个破洞里吹了出来。|Ginger picks it up. Wind whistles through ten holes.
「你认识路吗？」墨点问。信指了指屋顶。|“Know the way?” asks Shadow. The letter points up.
屋脊上有枚猫铃，和信上的印记一模一样。|A rooftop bell bears the same mark as the seal.
阿橘没能敲响紫铃。墨点一跳，整条街都亮了。|Ginger misses the violet bell. Shadow lights up the street.
一只戴王冠的家伙顺着铃声探出头来。|A crowned creature peeks out at the sound.
它的爪子底下，压着一小块会动的纸。|A scrap of paper wriggles under its paw.
信扑向那张纸。「那是我的名字！」|The letter flutters. “That’s my name!”
「想拿走它？让我看看你们的爪子有多稳。」|“Want this scrap? Show me how steady your paws are.”
邮筒打了个喷嚏。两只猫滚进东京的花堆。|The mailbox sneezes. Two cats tumble into Tokyo petals.
「小满！」阿橘喊。整条坡道的猫都回了头。|“Xiaoman!” Every cat on the hill looks up.
花店奶奶记得这个名字，还记得一条红围巾。|The florist remembers that name and a red scarf.
小满总把围巾铺在雨棚下，留给流浪猫。|Xiaoman used to lay it out for strays under the awning.
一块红布挂在樱枝上。墨点纵身跃起。|Red cloth flaps in the cherry tree. Shadow leaps.
只是条旧丝带，缠着一片硬邦邦的花瓣。|It’s an old ribbon wrapped around a very stiff petal.
阿橘舔了一口。「呸，是邮票。」|Ginger licks it. “Yuck. A stamp.”
邮票上有小满的画，一只猫睡在月亮里。|Xiaoman drew a cat asleep inside the moon.
守卫把一片纸压进了花册。又是它们！|A guard presses paper into a flower book. Them again!
「手脚轻点，年份已经快看不清啦。」|“Easy now. The date has nearly faded.”
二十年？阿橘用四只爪子也数不过来。|Twenty years? Ginger runs out of toes.
「小满还会住在原来的地方吗？」|“Would Xiaoman still live in the same place?”
塞纳河边有个画摊，挂满了旧日的肖像。|Old portraits line a painter’s stall by the Seine.
画里有条红围巾，围巾里露出两只小猫耳。|Two little cat ears poke out of a painted red scarf.
画家认出了信封。「她还托我写过地址。」|“I helped her write the address,” says the painter.
他递来一张白纸。墨点左看右看，什么也没有。|He hands over a blank page. Shadow squints at it.
「要从水里看。那孩子总爱反着写字。」|“Try the water. She loved writing backwards.”
河里倒映出半行字，另外半行游走了。|Half a line shimmers in the water. The rest swims away.
守卫撑着小伞，追着字一路跑上了屋顶。|A guard chases the words onto a roof, umbrella in paw.
「别踩湿墨水！从我头上跳过去！」|“Mind the wet ink! Jump over my head!”
住在海上？伦敦的钟楼寄来了一张船票。|At sea? A London clock tower sends a boat ticket.
船票写着「第十二声钟响时开船」。|“Sails on the twelfth chime,” it reads.
两只猫等到第十一声。然后，全城安静了。|Eleven bells ring. Then the whole city falls silent.
有东西卡在齿轮间。阿橘闻到了旧纸的味道。|Something jams the gears. Ginger smells old paper.
墨点盯着齿轮，一亮，一暗，一亮……|Shadow watches the gears blink in and out.
齿轮上刻着小字。「失物请交屋顶守卫。」|Tiny print reads “Take lost items to a roof guard.”
「失物？」阿橘迟疑了。「不是赃物吗？」|“Lost?” Ginger pauses. “I thought it was stolen.”
第十二声钟被一只爪子轻轻按住了。|A paw holds back the twelfth chime.
「再等等，」守卫说，「邮差还没上船。」|“Wait,” says the guard. “The couriers aren’t aboard.”
墨点举起信。「我们就是邮差！」|Shadow holds up the letter. “We’re the couriers!”
船停在纽约，一只旧邮袋等在码头上。|An old mailbag waits on a New York pier.
袋子里塞满了退信。唯独这封，退了十次。|One envelope in the bag has been returned ten times.
每张退条上都印着同一场暴风雨的日期。|Every slip bears the date of the same storm.
闪电劈中了屋顶邮局，风把信撕成了碎片。|Lightning struck the roof post office. The wind tore the letter.
阿橘摸了摸信封的伤口。小翅膀抖了一下。|Ginger touches a torn edge. The little wings tremble.
「那晚我没能飞过去。」信第一次说起往事。|“I couldn’t fly that night,” the letter whispers.
「有人替我追，有人替我挡雨。」|“Someone ran after me. Someone kept the rain off.”
墨点发现，退条背后都是王冠形的爪印。|Crown-shaped paw prints cover the backs of the slips.
这回阿橘先鞠了一躬。「请把它交给我们。」|This time Ginger bows. “Will you entrust it to us?”
「接稳了，小邮差。风还没停呢！」|“Hold tight, little couriers. The wind’s still blowing!”
开罗的风把半张画吹进了沙丘。|Wind buries half a drawing in a Cairo dune.
「跟紧我。」墨点踩过的沙子开始往下陷。|“Stay close.” The sand sinks under Shadow.
一串小脚印通向废弃的猫铃铺。|Tiny tracks lead to an abandoned bell shop.
店里挂着九只铃，第十只躺在沙子里。|Nine bells hang in the shop. A tenth lies in the sand.
擦掉沙，铃肚里滚出一截红蜡笔。|A red crayon rolls out of the dusty bell.
蜡笔在画上补了一笔。像窗框，又像笼子。|One red stroke. A window frame, or a cage?
「窗子有把手。」阿橘指着画。「在里面。」|“A window,” says Ginger. “The latch is on the inside.”
墨点用鼻子推了推。画里传来一声猫叫。|Shadow nudges it. A meow comes from the page.
守卫靠着最后一扇窗睡着了，爪下就是画。|A guard naps against the last window, drawing in paw.
「轻轻叫醒我。别惊动窗里的小家伙。」|“Wake me gently. Don’t scare the little ones inside.”
悉尼下雨了。两只猫挤在信的小翅膀下。|Sydney rain. Two cats squeeze under the letter’s wings.
远处一颗星星眨了三下，又眨了三下。|A distant star blinks three times. Then three more.
「它落水了！」阿橘差点跟着跳下去。|“It fell in!” Ginger nearly jumps in after it.
「是倒影。」墨点一把拽住阿橘的围巾。|“A reflection!” Shadow grabs Ginger’s scarf.
老船长说，有个女孩天天把星星捞起来。|A skipper tells of a girl who fishes for stars each day.
她把星光擦亮，等天一黑就挂在海面上。|She polishes the light and hangs it over the sea at dusk.
三闪，停一停。再三闪。船跟着它们回家。|Three flashes. A pause. Three more. Boats follow them home.
「小满以前说，她想给夜里留一盏灯。」|“Xiaoman wanted to leave a light on for the night.”
守卫口袋里有张照片，只露出半截灯塔。|Half a lighthouse peeks from the guard’s pocket.
「看准浪头！照片可不能再湿一次。」|“Watch the waves! I can’t get this photo wet again.”
里约山顶，风筝线绕住了信的左翅。|A kite string catches the letter’s wing above Rio.
阿橘咬断了线。风筝却没有飞走。|Ginger bites through. The kite stays put.
它背着一支笔，沿着风写下两个字。|It carries a pen and writes a name on the wind.
「小满。」墨点认得。和第一张碎片一样。|“Xiaoman.” Shadow knows it from the first scrap.
「奇怪，第一张是落款。」信小声说。|“Odd. That first scrap was the signature.”
阿橘把两个名字重叠。连歪掉的笔画都一样。|Ginger lines up the names. Even the crooked stroke matches.
一个写在「寄给」后面，一个写在「来自」后面。|One follows “To.” The other follows “From.”
「谁会给自己写信？」阿橘问风筝。|“Who writes a letter to themselves?” Ginger asks the kite.
风筝把尾巴一甩，指向守卫的旧书包。|The kite points its tail at the guard’s old schoolbag.
「如果你怕长大以后忘了很重要的事呢？」|“What if you might forget something important when you grow up?”
威尼斯的夜船只剩最后一班。|One night boat is left in Venice.
船夫要一枚硬币。两只猫只有一兜鱼。|The boatman wants a coin. The cats have pockets full of fish.
「那就两条鱼。再讲讲你们要去哪里。」|“Two fish, then. And tell me where you’re headed.”
「有三下闪光的灯塔。」船夫摇摇头。|“A lighthouse with three flashes.” The boatman shakes his head.
「这样的灯塔，我能数出一百座。」|“I can name a hundred like that.”
信急得抖出一粒盐。船夫尝了尝。|A salt crystal falls from the letter. The boatman tastes it.
「维港的味道。可那座旧灯塔明早就要熄了。」|“Victoria Harbour. But that old light goes out tomorrow.”
墨点把围巾系紧。窗外的天已经发白。|Shadow tightens her scarf. The sky is paling.
桥洞下的守卫举着航海图，等得直打哈欠。|Under a bridge, a yawning guard holds out a chart.
「快上来，我知道去香港的近路！」|“Climb aboard! I know a shortcut to Hong Kong!”
维港的霓虹里，那盏灯还在闪。|One light still blinks among the neon signs of Hong Kong.
灯塔里，一个女人在收拾最后一只纸箱。|Inside the tower, a woman packs the last box.
箱子上搭着一条褪成粉色的红围巾。|A red scarf, faded pink, lies across the lid.
「小满！」两只猫的叫声被渡轮汽笛盖住了。|“Xiaoman!” A ferry horn drowns out the cats.
信试着飞起来。最后一个破洞还在漏风。|The letter tries to fly. Air leaks through one last hole.
阿橘把围巾的一头给了墨点。「一起拉！」|Ginger passes Shadow one end of the scarf. “Pull!”
围巾兜住了风。信第一次飞得比猫还快。|The scarf fills with wind. The letter overtakes the cats.
窗里，小满把钥匙插进了锁孔。|Through the window, Xiaoman slides her key into the lock.
最后一位守卫抬起王冠。里面藏着一小块纸。|The last guard lifts his crown. A scrap sits inside.
「敲响最后的铃吧。让她听见你们。」|“Ring the last bell. Let her hear you.”`.split('\n').map(line=>line.trim().split('|'))
 const ending=[
  ['长大后的小满，','Dear grown-up Xiaoman,'],
  ['今天下雨，我把围巾借给了一只猫。妈妈说等我长大，就会有自己的房子。','It rained today. I lent a cat my scarf. Mum says I’ll have a place of my own someday.'],
  ['到那时，能不能留一扇小窗？不用很大，一只猫能钻进来就好。','Could you leave a little window open? Just wide enough for a cat to squeeze through.'],
  ['还有，要是它带了朋友，也让它进来吧。','And if it brings a friend, please let them in too.'],
  ['八岁的小满','Love, Xiaoman, age eight']
 ]
 const readLine=n=>pages[n-1][data.lang]
 const chapter=i=>chaptersText[i][data.lang]
 const reveal=i=>chaptersText[i][data.lang+2]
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
  $('#dress').textContent=L('衣橱','Outfits')
  $('#book').textContent=L('信笺','Letters')
  $('#opening').hidden=!!s.daily
  if(!s.daily){
   $('#chapter').textContent=L('天亮前的信','A Letter Before Dawn')+'  /  '+chapter(s.city)
   $('#line').textContent=readLine(s.level)
  }
  $('#marks').innerHTML=(s.gates||[]).map(p=>'<u style="left:'+((p.gate-127)*100/(s.exit-143))+'%;background:'+(['#ff9a39','#ad86fa'][p.target]||'#fff9e6')+'"></u>').join('')
  $('#arcade').textContent=L('切饼','Slice')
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
  const tone={petal:[527,1250,.2],kite:[435,1510,.26],lock:[288,175,.15],warn:[231,437,.26],jump:[292,578,.14],swap:[516,1130,.14],fish:[850,1280,.095],spring:[215,1050,.23],save:[590,928,.26],star:[728,1700,.21],stomp:[227,86,.15],hurt:[291,56,.32],win:[335,1520,.49]}[type]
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
    data.check={gate:s.passed,level:s.level,steps:s.steps,shadow:s.shadow,fish:s.fish.map(o=>o.got),stars:s.stars.map(o=>o.got)}
    save()
    const here=s.plats[s.check]
    const tip=s.level===1&&s.passed===1?L('「天亮前，送我回家。」下一站要用紫猫敲铃。','“Take me home by dawn.” Use Shadow at the next bell.'):bellHint(here.next)
    toast(L('猫铃 ','Bell ')+s.passed+'/'+s.gates.length+' · '+tip,3100)
   }else toast(L('中途旗已点亮','Checkpoint!'))
  }
  if(e.type==='lock'){
   const dark=s.gates[s.passed].target
   toast((dark?L('紫铃 · 换成墨点','Violet bell · Use Shadow'):L('橙铃 · 换成阿橘','Orange bell · Use Ginger'))+L('，跳起后松开再跳',' · Jump twice'),2500)
  }
  if(e.type==='swap'&&!hintShown&&!s.sign&&(s.daily||s.steps>280)){
   toast(s.shadow?L('黑猫能踩紫色屋顶','Shadow cat · Purple rooftops'):L('橘猫能踩橙色屋顶','Ginger cat · Orange rooftops'),1250)
   hintShown=true
  }
  if(e.type==='hurt'&&s.hp===1)toast(L('还有一颗心！','One heart left!'))
  if(e.type==='stomp'&&s.boss&&!bossAlive(s))toast(L('拿到碎片了！快去红邮筒','Scrap found! Reach the mailbox'))
 }
 function updateFx(){
  for(const p of fx){p.x+=p.vx;p.y+=p.vy;p.vy+=.21;p.life-=p.decay}
  fx=fx.filter(p=>p.life>0)
 }
 function restore(c){
  const p=s.gates[c.gate-1]
  if(!p||c.fish?.length!==s.fish.length||c.stars?.length!==s.stars.length){delete data.check;return}
  s.passed=p.serial;s.check=s.ground=p.index;s.x=p.gate;s.y=s.prev=p.y;s.steps=c.steps;s.shadow=c.shadow
  s.fish.forEach((o,i)=>{if(c.fish[i]){o.got=true;s.fishes++}})
  s.stars.forEach((o,i)=>{if(c.stars[i]){o.got=true;s.got++}})
 }
 function start(n,d=0,fromFlag=false,auto=false,carryInput=false){
  $('#found').hidden=true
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
  if(auto)toast(introLine(),s.check?2600:5300)
  game.focus({preventScroll:true})
 }
 function levelHint(){
  if(!s.daily)return bellHint(s.zones[s.passed]?.kind||'boss')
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
  if(!s.started&&!bits){if(!status.hidden)notice=performance.now()+3600;return}
  if(!s.started&&!document.body.classList.contains('playing')){
   document.body.classList.add('playing')
   toast(s.daily||s.check?introLine():s.level===1?L('天亮前找到收信人 · 敲猫铃存档，跑到红邮筒','Find the recipient by dawn · Ring bells and reach the mailbox'):levelHint(),3000)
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
   arenaHint=true;toast(s.city?L('踩守卫的头，跳过红色冲击波！','Bounce on the guard and jump over red waves!'):bellHint('boss'),2600)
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
  data.records[s.level]={...old,stars:Math.max(s.got,old?.stars||0),time:Math.min(s.steps,old?.time||Infinity)}
  data.last=Math.min(100,s.level+1);delete data.check;save()
  if(s.level===100)return victory()
  if(s.boss){
   next=270
   toast('');showScrap(newHat)
   return
  }
  next=94
  const message=L('过关！','Clear! ')+ticksText(s.steps)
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
 function postcard(){
  const c=make('canvas','','postcard');c.width=880;c.height=312
  const g=c.getContext('2d'),{path,line,rect,oval,star,gradient}=Towns.tools(g)
  const plum='#52375d',wine='#a13650',cream='#fff4d0'
  g.scale(2,2)
  rect(0,0,440,156,gradient(0,114,'#6054a1','#ffad8c'))
  oval(334,56,31,31,'#ffcf8e');oval(334,56,25,25,cream)
  for(let i=0;i<53;i++)star((i*157+4)%440,6+i*73%71,1+i%3,cream,null)
  for(let i=0;i<29;i++){
   const h=12+(i*97%38)
   rect(i*16,110-h,17,h,'#805781')
   for(let j=7;j<h;j+=9)rect(i*16+4,110-h+j,5,3,'#ffc48b')
  }
  rect(0,105,440,51,gradient(105,156,'#e8877e','#5e558a'))
  for(let i=0;i<36;i++)rect(i*77%440,109+i*109%49,6+i%23,1.4,'#ffe0b6a8')
  path('M217 36L0 98V41Z M220 36L440 3V61Z','#fff3b092',null)
  path('M96 147Q131 130 163 131L184 114L266 110Q302 137 341 139L355 147Z',plum,null)
  path('M190 117L206 46H231L249 117Z',cream,plum,2.7)
  path('M195 94L238 76L243 93L191 111ZM202 66L232 53L235 64L199 80Z','#de4c58',null)
  rect(212,99,14,19,plum,null,0,[7,7,0,0])
  rect(205,26,28,20,'#ffa344',plum,2);oval(219,36,7,7,cream)
  rect(197,45,44,5,'#d34a5e',plum,2,2)
  path('M198 26L219 9L241 26Z','#ef5368',plum,2.5)
  rect(242,95,39,24,cream,plum,2)
  path('M236 96L252 81H273L287 96Z','#cb4d5d',plum,2)
  rect(253,99,14,15,'#ffc147',plum,2,3);line('M260 100v14M254 107h12',plum,1.5)
  for(let x of [36,108,361]){
   g.save();g.translate(x,118+x%17)
   path('M-16 0H21L14 7H-9Z',plum,null);path('M-10 -3L4 -21V-3Z',cream,null)
   g.restore()
  }
  // All ten fragments share the same torn edges. The middle pair hides the lighthouse.
  const pieces=[0,9,1,8,2,7,4,6,3,5]
  const edge=(i,y)=>i*44+(i===0||i===10?0:(i*53+y*37)%13-6)
  for(let j=0;j<10;j++){
   const i=pieces[j],owned=!!best((j+1)*10)
   let outline='M'+edge(i,0)+' 0'
   for(let y=0;y<=156;y+=6)outline+='L'+edge(i,y)+' '+y
   for(let y=156;y>=0;y-=6)outline+='L'+edge(i+1,y)+' '+y
   path(outline+'Z',owned?null:'#f7e7c9',owned?'#fff4d042':'#ccad8f',1)
   if(!owned){
    g.fillStyle='#966c60';g.textAlign='center';g.font='bold 17px system-ui'
    g.fillText(j+1,i*44+22,84)
   }
  }
  c.setAttribute?.('aria-label',L('逐城拼回的明信片','The postcard pieced together across ten cities'))
  return c
 }
 const scrapCount=()=>chaptersText.filter((_,j)=>best(j*10+10)).length
 function showScrap(newHat){
  const card=$('#found')
  card.replaceChildren(make('strong',town(s.city)+' · '+L('碎片 ','Scraps ')+scrapCount()+'/10'+(newHat?L(' · 新装扮',' · New outfit'):'')),
   postcard(),p(reveal(s.city)))
  card.hidden=false
 }
 function finalLetter(){
  const letter=make('article','','letter')
  const c=make('canvas');c.width=880;c.height=268
  const g=c.getContext('2d'),{path,line,rect,oval,star,gradient}=Towns.tools(g),ink=Towns.ink
  g.scale(2,2)
  rect(0,0,440,134,gradient(0,130,'#9278d1','#ffc08b'))
  oval(216,73,56,56,'#ffe8a8');oval(216,73,45,45,'#fff4cd')
  for(let i=0;i<22;i++){
   const x=i*21,y=50+Math.sin(i*4)*16+Math.min(48,120-Math.abs(i-10)*12)
   rect(x,y,22,110,'#9e6994')
   for(let j=0;j<3;j++)rect(x+5,y+7+j*12,5,6,'#ffe9a2')
  }
  rect(0,104,440,30,'#ec9a9c')
  for(let j=0;j<5;j++)rect(124+j*17,106+j*5,126-j*12,2,'#ffecb1')
  for(let d of [-1,1]){
   g.save();g.translate(220+d*202,0);g.scale(d,1)
   rect(-10,-8,60,153,'#ffcf86',ink,3)
   path('M-10 0H-75Q-53 52 -22 67Q-49 80 -51 134H-10Z','#cf536a')
   line('M-44 0Q-43 37 -20 60M-30 82L-38 134','#ff95a0',4)
   rect(-34,63,25,9,'#ffda60',ink,2,4);g.restore()
  }
  for(let d of [-1,1]){
   g.save();g.translate(220+d*31,124);g.scale(d,1)
   const fur=d>0?'#59526f':'#ff9f39'
   line('M14 -5Q97 7 70 -27',ink,15);line('M14 -5Q97 7 70 -27',fur,9)
   oval(0,-15,25,31,fur,ink,3)
   path('M-28 -48L-27 -78L-12 -66Q0 -69 9 -65L26 -79L27 -48Q31 -27 0 -27Q-33 -27 -28 -48Z',fur)
   for(let j=-1;j<=1;j++)line('M'+(j*9)+' -64l0 8','#35223455',4)
   rect(-22,-34,44,9,d>0?'#48d0c6':'#ff5876',ink,2,4);g.restore()
  }
  rect(-1,123,442,14,'#985869',ink,3);star(134,31,6,'#fff3d8',null);star(301,16,3,'#fff3d8',null)
  letter.append(c,...ending.map(pair=>p(pair[data.lang])),make('strong',reveal(9)))
  return letter
 }
 function journal(i=Math.floor((data.last-1)/10)){
  const entries=make('div','','entries')
  const stamps=scrapCount()
  const banner=make('div','','mailstrip')
  banner.append(stamps?postcard():cityCard(i),make('span',L('碎片 ','Scraps ')+stamps+'/10'))
  entries.append(make('strong',town(i)+'  ·  '+chapter(i)))
  for(let n=i*10+1;n<=i*10+10&&unlocked(n);n++){
   const item=make('p',readLine(n),n===data.last?'now':'')
   item.prepend(make('b',stage(n)));entries.append(item)
  }
  if(best(i*10+10))entries.append(make('strong',reveal(i)))
  else entries.append(fine(L('通过本城守卫，取回第 ','Get past the guardian for scrap ')+(i+1)+L(' 块信纸。','.')))
  const prev=button(L('上一章','Previous'),()=>journal(i-1))
  const after=button(L('下一章','Next'),()=>journal(i+1))
  prev.disabled=i===0;after.disabled=i===9||!best(i*10+10)
  open(L('天亮前的信','A Letter Before Dawn'),banner,row(prev,after),entries,
   ...(i===9&&best(100)?[finalLetter()]:[]),button(L('继续游戏','Resume'),resume,'primary'))
 }
 function bellHint(kind){
  const hints={
   promenade:['往右跑，跳上屋顶','Run right and jump'],bridges:['跟着鱼群跨过空隙','Follow the fish across gaps'],
   springs:['踩红色弹簧跃上云端','Bounce on red springs'],petals:['踩花垫，借力弹起','Bounce on blossoms'],
   lifts:['看准浮梯再起跳','Time the moving lifts'],crumble:['裂砖会塌，马上跳','Jump off cracked tiles fast'],
   masks:['空中再跳，换成同色猫','Double jump to match colors'],clocks:['钟面消失前跳走','Jump before clocks fade'],
   trains:['留意传送带方向','Watch the belt arrows'],dunes:['沙子会下沉，快跑','Keep off sinking sand'],
   surf:['等浪板升高再跳','Jump as the surf rises'],kites:['风筝能送你飞过长街','Ride a kite over the gap'],
   ferries:['小船会漂，看准落点','Time the drifting boats'],gauntlet:['从上方踩敌人','Bounce on enemies'],
   neon:['二段跳换猫，踩亮霓虹','Swap cats to match neon'],heights:['高处藏着星星','Look for stars up high'],
   sprint:['长按跳跃跨大间隙','Hold jump to clear big gaps'],boss:['从上方踩守卫，取回信纸','Bounce on the guard for a scrap']
  }
  return hints[kind][data.lang]
 }
 function introLine(){
  if(s.daily)return levelHint()
  if(s.check)return L('从猫铃继续','Back at the bell')+' · '+bellHint(s.plats[s.check].next)
  return town(s.city)+' '+stage(s.level)+'  ·  '+readLine(s.level)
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
  panel.append(button(L('翻阅信笺','Read letters'),()=>journal()))
 }
 function chapters(i){
  const grid=make('div','','tiles')
  for(let j=1;j<=10;j++){
   const n=i*10+j,ok=unlocked(n),record=best(n)
   const btn=button(j===10?L('首领','Boss'):j,()=>start(n,0,n===data.check?.level),ok?(record?'clear':'current'):'locked')
   btn.disabled=!ok
   const line=make('span')
   line.innerHTML=stars(record?.stars||0);btn.append(line)
   btn.title=record?.time?ticksText(record.time):ok?stage(n):L('先通过上一关','Finish the previous stage')
   grid.append(btn)
  }
  const desc=unlocked(i*10+1)?L('重玩关卡可以补星，击败首领可解锁装扮。','Replay for stars. Beat the guardian to unlock a look.'):
   L('通过','Beat the ')+town(i-1)+L('的首领关后开放。',' guardian to unlock.')
  open(town(i)+' · '+(unlocked(i*10+1)?chapter(i):spot(i)),cityCard(i,'wide'),grid,p(desc),button(L('返回地图','World map'),map,'gold'))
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
   ...(!s.daily?[p(L('与猫铃同色就能通过，存档并回一颗心。把信送到红邮筒。','Match each bell to save and regain a heart. Reach the red mailbox.')),button(L('翻阅信笺 · ','Letters · ')+chapter(s.city),()=>journal(s.city),'gold')]:[]),
   fine(s.daily?scoring():record?.time?L('最快用时 ','Best ')+ticksText(record.time)+'    ★ '+record.stars+'/3':levelHint()),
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
   unavailable?p(L('暂无广告，请稍后再试。你可以免费重试。','No ad available. Try again later or retry for free.')):p(flag?L('猫铃还亮着，从那里再试一次。','Your bell is still lit. Try again from the bell.'):levelHint()),
   button(flag?L('免费从猫铃继续','Retry from bell for free'):L('免费重试','Retry for free'),()=>start(s.level,s.daily,!!flag,true),'primary'),
   ...actions,
   row(button(s.daily?L('返回冒险','Story mode'):L('城市地图','World map'),s.daily?runStory:map),button(L('每日榜','Daily ranks'),ranks)))
 }
 function victory(){
  const card=resultCard(L('环游成功！','World complete!'));card.prepend(portrait(10))
  open(L('天亮了，信到了','Delivered at dawn'),finalLetter(),postcard(),card,p(L('已解锁香港皇冠。收集星星 ','Hong Kong crown unlocked! Stars ')+totalStars()+'/300'),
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
 $('#book').onclick=()=>journal()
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
