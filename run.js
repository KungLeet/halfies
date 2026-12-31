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
 function create(level,daily=0){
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
 function surface(p,shadow,t){
  if(p.type==='phase')return p.color===Number(shadow)
  return p.type!=='fade'||p.breakAt<0||t<p.breakAt
 }
 function movePlatform(p,t){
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
  if(jump&&!s.held)s.buffer=7
  if(!jump&&s.held&&s.vy<-6)s.vy=-6
  s.held=jump
  for(let i=0;i<s.plats.length;i++){
   const p=s.plats[i],xx=p.x,yy=p.y
   movePlatform(p,t)
   if(i===s.ground){
    s.x+=p.x-xx;s.y+=p.y-yy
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
  s.vy=Math.min(15.4,s.vy+.54)
  s.prev=s.y;s.y+=s.vy;s.ground=-1
  for(let i=0;i<s.plats.length;i++){
   const p=s.plats[i]
   if(!surface(p,s.shadow,t)||s.x<p.x-12||s.x>p.x+p.w+12||s.vy<0||s.prev>p.y+1.2||s.y<p.y)continue
   s.ground=i;s.y=p.y;s.vy=0;s.air=true
   if(p.type==='spring'&&Math.abs(s.x-p.x-p.w*.5)<36){
    s.vy=-17.5;s.ground=-1;s.grace=0;emit('spring',s.x,s.y)
   }
   if(p.type==='fade'&&p.breakAt<0)p.breakAt=t+49
   if(p.cp&&s.x>p.x+3&&!s.check){s.check=i;emit('save',p.x+48,p.y-44)}
  }
  function hurt(fall){
   if(s.inv>0&&!fall)return
   s.hp--;emit('hurt')
   if(s.hp<=0){s.failed=true;return}
   s.inv=92;s.air=true;s.grace=0
   if(fall){
    const p=s.plats[s.check];s.x=s.check?p.x+55:127;s.y=p.y;s.ground=s.check;s.vx=0;s.vy=0
   }else{s.vy=-9;s.vx=-s.face*3;s.ground=-1}
  }
  if(s.y>592){hurt(true);return}
  const floor=s.plats[s.ground]
  if(floor?.spike&&Math.abs(s.x-floor.x-floor.spike)<26)hurt(false)
  for(const f of s.foes){
   if(f.hp<=0)continue
   const time=t*f.speed+f.phase
   f.x=f.home+f.span*Math.sin(time)
   if(f.boss)f.y=415-36*Math.max(0,Math.sin(time*2.75))
   else if(f.wing)f.y=365-50*Math.sin(time*.83)
   const h=f.boss?66:33
   if(s.failed||f.touch>t||Math.abs(f.x-s.x)>(f.boss?50:31)||s.y<f.y-h||s.y>f.y+41)continue
   if(s.vy>0&&s.prev<=f.y-h+15){
    s.vy=-12.5;s.y=f.y-h;s.ground=-1;s.air=true;s.grace=0
    f.hp--;f.touch=t+36;s.stomps++;emit('stomp',f.x,f.y-h)
   }else hurt(false)
  }
  if(s.failed)return
  for(const o of s.fish){
   if(!o.got&&Math.abs(o.x-s.x)<25&&Math.abs(o.y-s.y+26)<40){s.fishes++;o.got=true;emit('fish',o.x,o.y)}
  }
  for(const o of s.stars){
   if(!o.got&&Math.abs(o.x-s.x)<31&&Math.abs(o.y-s.y+26)<47){s.got++;o.got=true;emit('star',o.x,o.y)}
  }
  if(s.x>=s.exit-16&&!bossAlive(s)&&s.y<=s.arena.y+2){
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
 return {create,step,replay,day,dailyLevel,ticksText,bossAlive,surface,clamp,random}
})()
if(typeof module!=='undefined')module.exports=Rooftops
