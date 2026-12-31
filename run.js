'use strict'
// Physics are in world pixels at a fixed 60 ticks per second. Shared with the
// score service so the server can run the inputs instead of accepting a time.
const Rooftops=(()=>{
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
 function random(s){
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
 }
 const day=()=>Math.floor(Date.now()/86400000)
 const dailyLevel=d=>1+10*((d*7+1)%10)+(d*5+2)%9
 const ticksText=t=>Math.floor(t/3600)+':'+(Math.floor(t/60)%60+'').padStart(2,'0')+'.'+String(Math.floor((t%60)*100/60)).padStart(2,'0')
 // Each character describes one landing. A phrase is one district between two bells.
 // Platforms are laid out by hand in groups, with seeded gaps and heights.
 const phrases={
  promenade:['rrrurrdr','rrduurr','rurrddur','rrurrdur'],
  bridges:['rcrrcur','urrcddcr','ccurrcur','rccuudrr'],
  springs:['rsurdssr','surssuur','ssursurd','usrussur'],
  petals:['rbubdrbr','buruubdr','urbburb','rbuubbrd'],
  lifts:['rluvlrur','urvlldvr','llurvlur','vlruldvl'],
  crumble:['rfuffrdr','urfffdrf','ffrdfruf','furuffdr'],
  masks:['rpdrprup','purqpdrp','rqpupqdr','rpupprqd'],
  clocks:['rttrutdr','rturtrtt','urtdtrtu','ttrduurt'],
  trains:['rxxdrxur','xurxxdru','rxdxxurx','rxxuxdxr'],
  dunes:['rauraadr','arrfauda','audarafr','aafruuaa'],
  surf:['rwwurwdw','urwwldwr','wdrwlwru','wwruwldw'],
  kites:['rkdrukur','kdkurdkr','kurdrkdu','rkdkkudr'],
  ferries:['rhyhrudh','hyruhhyd','urhyhdrh','rhdyuhhy'],
  gauntlet:['ufrdpsur','pfrludvf','slrudpfr','furpvldr'],
  neon:['pxulprtf','purbpkdu','ftuphqdr','krupdxtp'],
  heights:['uucuuddd','duuuucdd','uudcruud','uucrdduf'],
  sprint:['rdurdurd','rxdkrdxu','rxdsxufr','dfuxkdfr']
 }
 // A city's defining obstacle returns in different combinations, not in every jump.
 const themes=['bridges','petals','lifts','clocks','trains','dunes','surf','kites','ferries','neon']
 const routes=[
  'ABCAE','BCADB','CBDAE','DBECA','EDABC','ADCBE','BEDCA','CEBAD','DAECB','ECDBA'
 ]
 function campaign(level){
  const city=Math.floor((level-1)/10),round=(level-1)%10+1,boss=round===10
  const seed=(Math.imul(level,890123)+511)>>>0,r=random(seed)
  const hard=Math.min(1,city*.081+(round-1)*.027)
  const plats=[],fish=[],stars=[],foes=[],gates=[],zones=[]
  const sections=level===1?3:level<5?4:5+Math.floor(city/3)+(round===9?1:0)
  const coin=(x,y)=>fish.push({x,y,got:false})
  function add(x,y,w,type,extra={}){
   const p={x,y,w,type,x0:x,y0:y,phase:r()*6.28,breakAt:-1,...extra}
   plats.push(p);return p
  }
  let last=add(-200,443,602,'roof'),number=0
  for(let j=0;j<3;j++)coin(231+j*44,399)
  const lead=['promenade','springs','lifts','crumble','heights','masks','gauntlet','sprint','neon','gauntlet'][round-1]
  const unlocked=['promenade','bridges','heights','springs','lifts','crumble','masks','gauntlet',...themes.slice(1,city+1)]
  const sequence=[]
  if(level===1)sequence.push('promenade','bridges','heights')
  else if(level===2)sequence.push('springs','bridges','heights','springs')
  else if(level===3)sequence.push('lifts','springs','bridges','lifts')
  else{
   const back=city?themes[city-1]:'springs'
   const focus=city&&round===1?themes[city]:lead
   const choices=[focus,themes[city],back,unlocked[(city+round*3)%unlocked.length],round>=7?'gauntlet':'heights']
   for(let i=0;i<sections;i++){
    let kind=i===0?focus:choices[routes[round-1].charCodeAt((i+city)%5)-65]
    if(i===2||i===sections-2)kind=themes[city]
    if(kind===sequence.at(-1)||i>=5&&i!==sections-2){
     const options=unlocked.filter(k=>k!==sequence.at(-1)&&!sequence.slice(-3).includes(k))
     kind=options[Math.floor(r()*options.length)]
    }
    sequence.push(kind)
   }
  }
  const special={c:'cloud',s:'spring',l:'lift',v:'lift',f:'fade',p:'phase',q:'phase',b:'petal',t:'clock',x:'belt',a:'sand',w:'tide',k:'kite',h:'boat',y:'boat'}
  const starZones=[0,Math.floor(sections/2),sections-1]
  let lastColor=1
  for(let z=0;z<sections;z++){
   const kind=sequence[z]
   const phrase=level===1&&z===0?'rrurdr':phrases[kind][(city+round+z+Math.floor(r()*3))%4]
   const zone={kind,from:z===0?0:last.x+last.w*.6,order:z+1}
   zones.push(zone)
   const starIndex=starZones.includes(z)?(z===0?1:4+Math.floor(r()*2)):-1
   const fork=(level>1||z>0)&&(starIndex>=0||z%2===1)
   let upper=0
   for(let j=0;j<phrase.length;j++){
    const c=phrase[j],type=special[c]||'roof'
    number++
    const first=level===1&&z===0
    const up=c==='u',down=c==='d',moving='lvwyh'.includes(c),boost=['spring','kite','petal'].includes(last.type)
    let gap=first?74+j*5:Math.round(86+hard*61+r()*44)
    if(boost)gap+=last.type==='spring'?49:86
    if(type==='phase'||type==='clock')gap+=9
    if(moving)gap-=14
    if(kind==='sprint')gap+=28
    let y=clamp(last.y+Math.round(up?-81:down?90:(r()-.49)*(first?105:146)),278,474)
    if(boost)y=clamp(y-66,244,414)
    if(y<290&&up)y=413
    if(moving)y=clamp(y,320,425)
    if(first)y=[403,433,380,414,455,410][j]
    let width=first?244:Math.floor((type==='roof'?224:194)-hard*57+r()*42)
    if(kind==='sprint')width-=19
    if(type==='phase')width+=12
    if(type==='belt')width+=65
    if(type==='kite')width=148
    const x=last.x+last.w+gap,mid=x+width*.5
    const color=c==='p'?1-lastColor:lastColor
    if(type==='phase')lastColor=color
    const p=add(x,y,width,type,{color,axis:c==='l'||c==='h'?1:0,amp:26+hard*20,dir:(j+round)%3?1:-1,period:170-city*5,zone:z})
    if(type==='fade')p.delay=Math.round(54-hard*19)
    // The high lane has its own gaps, color changes, rewards and re-entry point.
    if(fork&&j>=2&&j<=5){
     upper=clamp(j===2?y-147:upper+Math.round((r()-.55)*89),125,Math.min(295,y-110))
     const highType=city>=2&&j===3&&round%2===0?'phase':j===4&&city>4?'fade':'cloud'
     add(mid-98,upper,180,highType,{color:(z+city)%2,delay:44,high:true})
     for(let k=-1;k<=1;k++)coin(mid+k*44,upper-39)
    }
    if(j===starIndex){
     const high=fork&&j>=2
     stars.push({x:mid,y:high?upper-56:y-(first?77:98),got:false})
    }
    if(type==='roof'&&number>1&&((number+level)%4===0||first&&j===1||r()<.16+hard*.15)){
     foes.push({x:mid,y,home:mid,span:width*.30,phase:r()*6,speed:.023+r()*.01+hard*.016,
      wing:city>=1&&number%3===0,base:y,hp:1,touch:0})
    }else if(type==='roof'&&level>=5&&j>0&&r()<.14+hard*.24){
     p.spike=Math.round(width*(.37+r()*.26))
    }
    for(let k=1;k<=3;k++){
     const u=k/4
     coin(x-gap*(1-u),last.y*(1-u)+y*u-40-(boost?142:86)*Math.sin(u*Math.PI))
    }
    last=p
   }
   if(z<sections-1||boss){
    const isBoss=boss&&z===sections-1
    const lock=!isBoss&&(level>3?(z+level)%3!==0||city>=6:z===sections-2)
    const target=lock?(gates.filter(p=>p.target!=null).length+(level%2))%2:null
    const p=add(last.x+last.w+104,clamp(last.y+18,355,442),420,'roof',
      {cp:true,serial:gates.length+1,target,zone:z})
    p.gate=p.x+169;p.index=plats.length-1;p.next=isBoss?'boss':sequence[z+1]
    gates.push(p);last=p
   }
  }
  const arena=add(last.x+last.w+81,415,boss?990:440,'goal'),exit=arena.x+arena.w-113
  if(boss){
   const hp=3+Math.floor(city/3)
   foes.push({x:arena.x+465,y:415,home:arena.x+465,span:178+city*6,phase:0,speed:.014+city*.0011,
    boss:true,hp,max:hp,touch:0,style:city%4})
  }
  return {level,city,round,seed,daily:0,boss,plats,arena,exit,fish,stars,foes,gates,zones,waves:[],battle:0,
   checkpoint:gates[0].index,check:0,passed:0,sign:0,blocked:false,
   x:127,y:443,prev:443,vx:0,vy:0,ground:0,face:1,air:true,shadow:false,hp:3,inv:0,grace:6,buffer:0,held:0,
   steps:0,started:false,done:false,failed:false,events:[],fishes:0,got:0,stomps:0}
 }
 // The timed course keeps the original generator and input physics for score replay.
 function create(level,daily=0){
  if(!daily)return campaign(level)
  const city=Math.floor((level-1)/10),round=(level-1)%10+1,boss=round===10
  const seed=(Math.imul(level,890123)+daily*17077+511)>>>0,r=random(seed)
  const plats=[],fish=[],stars=[],foes=[]
  const add=(x,y,w,type='roof',data={})=>{
   const p={x,y,w,type,x0:x,y0:y,phase:r()*6,breakAt:-1,...data}
   plats.push(p);return p
  }
  const coin=(x,y)=>fish.push({x,y,got:false})
  const easy=level===1&&!daily,hard=Math.min(1,(level-1)/100+(round-1)*.024)
  const count=easy?6:boss?6+Math.floor(city/3):8+Math.floor(city*.58)+(round%3)+(daily?2:0)
  const spawn=add(-200,443,602)
  let last=spawn,checkpoint=0
  coin(231,399);coin(275,399);coin(319,399)
  const groups=[
   [0,0,0,0,0,0,0,0],[0,1,0,0,1,0,0,1],[0,0,2,0,0,2,0,1],
   [0,3,0,3,0,1,0,3],[1,0,2,2,0,1,2,0],[0,4,0,1,4,0,2,0],
   [1,2,0,3,2,0,1,3],[2,0,4,0,2,3,0,4],[0,3,1,2,4,1,3,2],[0,1,0,2,0,0,0,1]
  ]
  for(let i=1;i<=count;i++){
   const cp=i===Math.ceil(count/2)
   const pattern=groups[round-1]
   let m=pattern[(i-1+city)%pattern.length]
   if(!easy&&city>0&&i%4===2)m=(city%4)+1
   if(easy||cp||i===count)m=0
   const type=['roof','spring','lift','fade','phase'][m]
   let gap=easy?[72,90,83,100,94,74][i-1]:Math.round(73+hard*47+r()*45)
   let y=easy?[403,433,382,439,401,428][i-1]:clamp(last.y+Math.round((r()-.51)*(160+50*hard)),331,475)
   if(last.type==='spring'){gap+=38;y=clamp(y-58,302,413)}
   if(type==='phase'){gap+=12;y=clamp(y,365,450)}
   const w=cp?292:easy?244:Math.floor((m===0?218:187)-hard*44+r()*48)
   const x=last.x+last.w+gap
   const p=add(x,y,w,type,{cp,axis:(level+i)%2,amp:18+hard*16,color:(city+i)%2})
   if(cp)checkpoint=plats.length-1
   const mid=x+w*.5
   if(i===1||i===Math.ceil(count*.54)||i===count-1){
    // Both early stars follow the main path. Later cities put stars in the high lane.
    const high=!easy&&i>1&&(level+i)%3!==0
    if(high){
     add(mid-78,y-142,156,'cloud')
     stars.push({x:mid,y:y-185,got:false})
     coin(x-12,y-130)
    }else stars.push({x:mid,y:y-86,got:false})
   }else if(i%3===0||i===2){
    add(x-22,y-137,132,'cloud')
    coin(x+4,y-178);coin(x+45,y-178);coin(x+86,y-178)
   }
   if(!cp&&m===0&&i>=2&&(easy?i===2||i===5:(i+level)%3!==1)){
    foes.push({x:mid,y,home:mid,span:w*.31,phase:r()*5,speed:.024+r()*.013+hard*.014,wing:city>=1&&i%2===0,hp:1,touch:0})
   }
   if(!cp&&m!==4&&m!==2&&m!==1&&i>3&&hard>.38&&r()<.40)p.spike=61+Math.floor(r()*Math.max(0,w-115))
   for(let k=1;k<=3;k++){
    const u=k/4
    coin(x-gap*(1-u),last.y*(1-u)+y*u-44-(last.type==='spring'?137:90)*Math.sin(u*Math.PI))
   }
   last=p
  }
  const arena=add(last.x+last.w+75,415,boss?930:410,'goal')
  const exit=arena.x+arena.w-112
  if(boss){
   const hp=3+Math.floor(city/4)
   foes.push({x:arena.x+435,y:415,home:arena.x+435,span:200,phase:0,speed:.016+city*.001,boss:true,hp,max:hp,touch:0})
  }
  return {level,city,round,seed,daily,boss,plats,arena,exit,fish,stars,foes,checkpoint,check:0,
   x:127,y:443,prev:443,vx:0,vy:0,ground:0,face:1,air:true,shadow:false,hp:3,inv:0,grace:6,buffer:0,held:0,
   steps:0,started:false,done:false,failed:false,events:[],fishes:0,got:0,stomps:0}
 }
 function clockLeft(p,t){
  return Math.floor(p.period*.72)-(t+Math.floor(p.phase*27))%p.period
 }
 function surface(p,shadow,t){
  if(p.type==='clock')return clockLeft(p,t)>0
  if(p.type==='phase')return p.color===Number(shadow)
  return p.type!=='fade'||p.breakAt<0||t<p.breakAt
 }
 function movePlatform(p,t){
  if(p.type==='tide')p.y=p.y0+Math.sin(p.phase+t*.033)*63
  if(p.type==='boat'){
   p.x=p.x0+Math.sin(p.phase+t*.022)*(p.axis?66:38)
   p.y=p.y0+Math.sin(p.phase+t*.038)*20
  }
  if(p.type==='sand'){
   if(p.sunkAt!=null){
    const age=t-p.sunkAt
    p.y=p.y0+Math.min(143,age*1.8,Math.max(0,(215-age)*3))
    if(age>=215)p.sunkAt=null
   }
  }
  if(p.type==='lift'){
    const delta=p.amp*Math.sin(p.phase+t*.028)
    if(p.axis)p.x=p.x0+delta
    else p.y=p.y0+delta
  }
  if(p.type==='fade'&&p.breakAt>0&&t>p.breakAt+150)p.breakAt=-1
 }
 const bossAlive=s=>s.boss&&s.foes[s.foes.length-1].hp>0
 function step(s,bits){
  s.events.length=0
  if(s.done||s.failed)return
  if(!s.started){if(!(bits&7))return;s.started=true}
  const t=++s.steps,dir=Number(!!(bits&2))-Number(!!(bits&1))
  const jump=bits&4,emit=(type,x=s.x,y=s.y-30)=>s.events.push({type,x,y})
  if(s.inv>0)s.inv--
  if(!s.daily&&s.sign>0)s.sign--
  if(jump&&!s.held)s.buffer=7
  if(!jump&&s.held&&s.vy<-6)s.vy=-6
  s.held=jump
  for(let i=0;i<s.plats.length;i++){
   const p=s.plats[i],xx=p.x,yy=p.y
   movePlatform(p,t)
   if(i===s.ground){
    s.x+=p.x-xx;s.y+=p.y-yy
    if(p.type==='belt')s.x+=p.dir*1.85
    if(!surface(p,s.shadow,t))s.ground=-1
   }
  }
  const on=s.ground>=0
  if(on){s.grace=6;s.air=true}
  if(dir)s.face=dir
  const max=4.9,accel=on?.88:.59
  s.vx=dir?clamp(s.vx+dir*accel,-max,max):s.vx*(on?.65:.90)
  if(s.buffer>0){
   if(s.grace>0||s.air){
    if(!s.grace){s.air=false;s.shadow=!s.shadow;emit('swap',s.x,s.y)}
    else emit('jump',s.x,s.y)
    s.vy=-13.85;s.ground=-1;s.grace=0;s.buffer=0
   }else s.buffer--
  }
  s.grace=Math.max(0,s.grace-1)
  s.x=clamp(s.x+s.vx,17,bossAlive(s)?s.exit-64:s.exit+24)
  // Color locks cannot be skipped by jumping over the post. Air swaps work at the gate.
  const gate=s.gates?.[s.passed]
  if(gate&&s.x>=gate.gate-36&&gate.target!=null&&gate.target!==Number(s.shadow)){
   s.x=gate.gate-36;s.vx=Math.min(0,s.vx)
   if(!s.sign){emit('lock',gate.gate,gate.y-85);s.sign=124}
   s.blocked=true
  }else if(gate)s.blocked=false
  s.vy=Math.min(15.4,s.vy+.54)
  s.prev=s.y;s.y+=s.vy;s.ground=-1
  for(let i=0;i<s.plats.length;i++){
   const p=s.plats[i]
   if(!surface(p,s.shadow,t)||s.x<p.x-12||s.x>p.x+p.w+12||s.vy<0||s.prev>p.y+1.2||s.y<p.y)continue
   s.ground=i;s.y=p.y;s.vy=0;s.air=true
   if(p.type==='spring'&&Math.abs(s.x-p.x-p.w*.5)<36){
    s.vy=-17.5;s.ground=-1;s.grace=0;emit('spring',s.x,s.y)
   }
   if(p.type==='fade'&&p.breakAt<0)p.breakAt=t+(p.delay||49)
   if(p.type==='sand'&&p.sunkAt==null)p.sunkAt=t
   if(p.type==='kite'||p.type==='petal'){
    s.vy=p.type==='kite'?-18.3:-16.9;s.ground=-1;s.grace=0
    if(p.type==='kite')s.vx=Math.max(s.vx,4.9)
    emit(p.type,s.x,s.y)
   }
   if(s.daily&&p.cp&&s.x>p.x+3&&!s.check){s.check=i;emit('save',p.x+48,p.y-44)}
  }
  if(gate&&s.x>=gate.gate&&s.y<=gate.y+1&&(gate.target==null||gate.target===Number(s.shadow))){
   s.check=gate.index;s.passed++;s.hp=Math.min(3,s.hp+1);s.sign=0
   emit('save',gate.gate,gate.y-85)
  }
  function hurt(fall){
   if(s.inv>0&&!fall)return
   s.hp--;emit('hurt')
   if(s.hp<=0){s.failed=true;return}
   s.inv=92;s.air=true;s.grace=0
   if(fall){
    const p=s.plats[s.check];s.x=s.check?(p.gate||p.x+55):127;s.y=p.y;s.ground=s.check;s.vx=0;s.vy=0
   }else{s.vy=-9;s.vx=-s.face*3;s.ground=-1}
  }
  if(s.y>592){hurt(true);return}
  if(s.waves&&bossAlive(s)&&s.x>s.arena.x-46){
   s.battle++
   const period=188-8*s.city
   if(s.city>=1&&s.battle%period===period-34)emit('warn',s.arena.x+475,350)
   if(s.city>=1&&s.battle%period===0){
    const f=s.foes[s.foes.length-1]
    for(const d of [-1,1])s.waves.push({x:f.x,v:d*(3.1+s.city*.24),age:0})
   }
   for(const a of s.waves){
    a.x+=a.v;a.age++
    if(a.age>9&&s.y>389&&s.y<=417&&Math.abs(s.x-a.x)<23)hurt(false)
   }
   s.waves=s.waves.filter(a=>a.x>s.arena.x&&a.x<s.exit&&a.age<260)
   if(s.failed)return
  }
  const floor=s.plats[s.ground]
  if(floor?.spike&&Math.abs(s.x-floor.x-floor.spike)<26)hurt(false)
  for(const f of s.foes){
   if(f.hp<=0)continue
   const time=t*f.speed+f.phase
   f.x=f.home+f.span*Math.sin(time)
   if(f.boss){
    const phase=time*(f.style===1?3.6:f.style===3?1.9:2.75)
    const height=f.style===1?71:f.style===2?14:f.style===3?94:36
    f.y=415-height*Math.max(0,Math.sin(phase))
    if(f.style===2)f.x=f.home+f.span*Math.tanh(1.7*Math.sin(time))
    if(f.style===3)f.x+=41*Math.sin(time*3)
   }else if(f.wing)f.y=(f.base?f.base-78:365)-50*Math.sin(time*.83)
   const h=f.boss?66:33
   if(s.failed||f.touch>t||Math.abs(f.x-s.x)>(f.boss?50:31)||s.y<f.y-h||s.y>f.y+41)continue
   if(s.vy>0&&s.prev<=f.y-h+15){
    s.vy=-12.5;s.y=f.y-h;s.ground=-1;s.air=true;s.grace=0
    f.hp--;if(f.boss&&!f.hp&&s.waves)s.waves=[];f.touch=t+36;s.stomps++;emit('stomp',f.x,f.y-h)
   }else hurt(false)
  }
  if(s.failed)return
  for(const o of s.fish){
   if(!o.got&&Math.abs(o.x-s.x)<25&&Math.abs(o.y-s.y+26)<40){s.fishes++;o.got=true;emit('fish',o.x,o.y)}
  }
  for(const o of s.stars){
   if(!o.got&&Math.abs(o.x-s.x)<31&&Math.abs(o.y-s.y+26)<47){s.got++;o.got=true;emit('star',o.x,o.y)}
  }
  if((s.daily||s.passed===s.gates.length)&&s.x>=s.exit-16&&!bossAlive(s)&&s.y<=s.arena.y+2){
   s.done=true;emit('win',s.exit,s.arena.y-70)
  }
 }
 function replay(d,log){
  if(!Array.isArray(log)||log.length>2000||log.length<2||!Number.isInteger(d)||d<18000||d>50000)return null
  const s=create(dailyLevel(d),d)
  for(let j=0;j<log.length;j++){
   const input=log[j]
   if(!Number.isInteger(input)||input<8||input>8*9000+7)return null
   const bits=input%8,n=Math.floor(input/8)
   if(!j&&!bits||s.steps+n>9000)return null
   for(let i=0;i<n;i++){
    step(s,bits)
    if(s.failed)return null
    if(s.done)return i===n-1&&j===log.length-1?{time:s.steps,stars:s.got,points:Math.max(1,12000-s.steps+180*s.got+6*s.fishes)}:null
   }
  }
  return null
 }
 return {create,step,replay,day,dailyLevel,ticksText,bossAlive,surface,clockLeft,clamp,random}
})()
if(typeof module!=='undefined')module.exports=Rooftops
