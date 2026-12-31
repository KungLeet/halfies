'use strict'
const KittyArt=(()=>{
 const {ink,tools,cities}=Towns,cream='#fff7e2',scarlet='#ff5674'
 const outfits=['#ff405d','#4ccaa1','#f78bba','#52adff','#925ada','#ffdb45','#fa7531','#40eed3','#8de35b','#d94058','#66baff']
 function hero(g,x,y,phase,facing,stride,t,vy,inAir,hat=0){
  g.save();g.translate(x,y);g.scale(facing,1)
  const {path,rect,oval,line,star}=tools(g)
  const fur=phase?'#545271':'#ffa436',stripe=phase?'#36344a':'#ec651f'
  const bob=inAir?0:stride?Math.abs(Math.cos(t*15))*3:Math.sin(t*3)*1.6
  const legs=inAir?(vy>0?-5:5):Math.sin(t*15)*stride*9
  const tail='M-8 -13Q-30 -5 -35 '+(-22+Math.sin(t*8)*6)
  line(tail,ink,13);line(tail,fur,8);oval(-35,-22+Math.sin(t*8)*6,4,4,cream)
  for(const d of [-1,1]){oval(8*d+legs*d,-5-(d*legs>0?4:0),9,6,cream,ink,2.7)}
  g.translate(0,-bob);g.rotate(inAir?vy*.009:stride*.09)
  oval(0,-19,15,14,fur,ink,3);oval(6,-18,9,10,cream)
  const flap=Math.sin(t*12)*4
  path('M-9 -30Q-25 '+(-37+flap)+' -41 '+(-29+flap)+'L-36 '+(-26+flap)+'L-40 '+(-20+flap)+'Q-30 -25 -10 -21Z',outfits[hat],ink,2.8)
  rect(-17,-30,34,9,outfits[hat],ink,2,5)
  oval(12,-17-legs*.3,5,7,cream,ink,2.2,.6)
  oval(-9,-16+legs*.3,5,7,fur,ink,2.2,-.8)
  g.translate(0,-44)
  const face='M-21 -8Q-24 -24 -19 -24L-7 -17Q0 -20 9 -17L19 -24Q24 -25 22 -7C36 20 5 19 0 19Q-35 19 -21 -8Z'
  path(face,fur,ink,3)
  g.save();g.clip(new Path2D(face))
  path('M-6 -19Q-3 -5 0 -20M2 -20Q6 -5 8 -19M-29 -3Q-8 -1 -29 2M-29 4Q-9 7 -29 10',stripe,null)
  oval(6,14,17,10,cream);g.restore()
  path('M-18 -13L-18 -19L-12 -15M14 -15L19 -19L19 -13','#ff8c94',null)
  for(const i of [-1,1]){
   const x=5+i*10
   if(!inAir&&t%4<.14)line('M'+(x-2)+' 1h5',ink,2.5)
   else{oval(x,-.5,3.2,5,ink);oval(x+1,-2,1.25,1.5,'#fff')}
   oval(x+i*4,6,4,2.5,'#ff8c8a')
  }
  line('M2 7q3 4 5 0q2 4 5 0M-18 6l-10 -2M-17 9l-10 3',ink,2)
  oval(7,5,1.8,1.25,ink)
  if(hat){
   g.save();g.translate(-5,-18);g.rotate(-.15)
   const col=outfits[hat]
   if(hat===1||hat===7){path('M-11 1Q-11 -10 0 -12Q11 -11 11 0Z',col);oval(0,-12,5,5,cream,ink,2);rect(-15,-2,30,5,col,ink,2,2)}
   if(hat===2||hat===8){for(let i=0;i<5;i++){g.rotate(1.257);oval(0,6,5,6,col,ink,1.5)}oval(0,0,5,5,'#ffdf53',ink,2)}
   if(hat===3||hat===9){oval(0,-3,15,8,col,ink,2);line('M0 -10l3 -4',ink,3);rect(-12,0,25,4,col,ink,2,2)}
   if(hat===4||hat===6){rect(-10,-16,20,17,col,ink,2,3);rect(-15,-3,30,5,col,ink,2,3);rect(-8,-8,16,4,cream)}
   if(hat===5||hat===10){path('M-10 2L-16 -14L-5 -8L0 -18L7 -8L16 -14L11 2Z',col,ink,2.5);star(0,-4,5,scarlet)}
   g.restore()
  }
  g.restore()
 }
 function enemy(g,f,t,id,step){
  if(!f.hp)return
  const {oval,path,rect,line,star}=tools(g)
  g.save();g.translate(f.x,f.y)
  if(f.touch>step&&step%10<5)g.globalAlpha=.5
  if(f.boss)g.scale(2.15,2)
  g.scale(1+Math.sin(t*8)*.035,1-Math.sin(t*8)*.055)
  const col=['#fd6989','#b68aff','#ee83b3','#64d9ca','#ff814e'][id%5]
  if(f.wing)for(let d of [-1,1])oval(d*24,-26+8*Math.sin(t*17),12,6,cream,ink,2,d*Math.sin(t*17))
  for(let d of [-1,1])oval(d*12,-5+Math.sin(t*15)*d*2,9,5,ink)
  path('M-22 -12Q-19 -35 0 -35Q20 -34 22 -12Q25 -2 0 -3Q-25 -2 -22 -12Z',col)
  oval(-9,-27,5,2.6,'#ffffff95',null,0,-.6)
  for(let d of [-1,1]){oval(d*7,-16,4.8,6,cream);oval(d*6,-16,2.5,4,ink);line('M'+(d*2)+' -19l'+(d*11)+' -5',ink,2.7)}
  line('M-4 -8q3 -4 7 0',ink,2)
  if(f.boss){
   path('M-11 -33L-16 -45L-5 -41L0 -50L6 -41L16 -45L12 -32Z','#ffdb54',ink,2.3);star(0,-38,4,scarlet)
   for(let j=0;j<f.max;j++)rect((j-(f.max-1)/2)*11-4.7,-61,9,4,j<f.hp?'#ff5b79':cream,ink,1,1)
  }
  g.restore()
 }
 function fish(g,x,y,z=1){
  const {path,line,oval}=tools(g)
  g.save();g.translate(x,y);g.scale(z,z)
  path('M-8 -3L-15 -8L-14 8L-8 3C0 13 12 6 14 0C10 -8 -3 -11 -8 -3Z','#ffcc32','#9e531d',2.2)
  line('M-5 -3Q-1 -6 4 -5','#fff6ae',2.4);oval(8,-1,1.7,1.7,ink)
  g.restore()
 }
 function flag(g,x,y,done,exit){
  const {path,rect,oval,line,star}=tools(g)
  g.save();g.translate(x,y);g.scale(exit?1.55:1,exit?1.55:1)
  rect(-3,-90,6,90,cream,ink,2,3);oval(0,-94,6,6,'#ffc63a',ink,2)
  path('M2 -87Q22 -96 49 -83L42 -72L51 -58Q29 -69 2 -57Z',done?'#29d19a':'#ff6073',ink,2.5)
  if(done)line('M13 -74l7 6l12 -13',cream,4)
  else star(23,-75,10,cream,null)
  rect(-12,-8,24,8,'#995953',ink,2,2)
  g.restore()
 }
 function mail(g,x,y,t,scale=1,wing=true){
  const {rect,line,path,oval}=tools(g)
  g.save();g.translate(x,y);g.rotate(.12*Math.sin(t*5));g.scale(scale,scale)
  if(wing)for(let d of [-1,1]){
   g.save();g.scale(d,1);g.translate(15,0);g.rotate(.46*Math.sin(t*13))
   path('M0 5Q18 5 19 -11Q18 -14 14 -11L0 -6Z',cream,ink,2)
   line('M4 0l8 -3','#ceb4bd',2);g.restore()
  }
  rect(-18,-12,36,25,cream,ink,2.5,4)
  line('M-16 10L-3 -1M16 10L3 -1','#d4a473',1.8)
  path('M-17 -10L0 3L17 -10Z','#ffdfab',ink,2)
  oval(0,2,5,5,scarlet,ink,1.4);oval(-1,1,1.5,1.5,cream)
  g.restore()
 }
 function bell(g,p,s,t){
  const {rect,oval,path,line,star}=tools(g),done=s.passed>=p.serial
  const locked=!done&&p.target!=null&&p.target!==Number(s.shadow)
  const color=done?'#56e0ac':p.target==null?'#ffdc63':p.target?'#b693ff':'#ff9c3b'
  const x=p.gate-p.x
  g.save();g.translate(x,0)
  if(locked){
   rect(-6,-250,12,250,color+'70',null,0,6)
   for(let j=0;j<5;j++)star(0,-((j*50+t*54)%250),6,color,cream)
  }
  rect(-7,-108,14,108,'#be7351',ink,3,5)
  for(let j=0;j<5;j++)rect(-6,-12-j*17,12,7,cream)
  rect(-22,-11,44,11,color,ink,3,4)
  g.translate(0,-115+Math.sin(t*4)*3)
  oval(0,0,47,47,'#fffbea55');oval(0,19,9,12,'#ffd655',ink,3)
  path('M-23 -8L-26 -32Q-26 -36 -10 -24Q0 -28 10 -24Q26 -36 26 -32L23 -8L26 10Q40 20 24 22H-24Q-40 20 -26 10Z',color,ink,3.5)
  line('M-26 12H26',ink,3)
  if(done)line('M-11 -7L-3 2L12 -14',ink,5)
  else{
   for(let d of [-1,1])oval(d*10,-8,2.8,4,ink)
   line('M-6 -2q3 6 6 1q3 5 6 -1',ink,2)
   if(locked){rect(-9,-60,18,24,cream,ink,2,8);rect(-14,-49,28,19,color,ink,3,4);oval(0,-40,3,4,ink)}
  }
  g.restore()
 }
 function mailbox(g,s,t){
  const {rect,oval,path,line,star}=tools(g),closed=Rooftops.bossAlive(s)
  g.save();g.translate(s.exit,s.arena.y)
  if(s.level===100){
   rect(-44,-193,116,193,'#fff3ca',ink,4,[55,55,0,0])
   rect(-34,-182,96,180,closed?'#685073':'#ffca70',ink,3,[48,48,0,0])
   line('M14 -181V-5M-33 -138H62',cream,6)
  }
  rect(-11,-82,22,82,'#bf4d57',ink,3,4);rect(-32,-10,64,10,scarlet,ink,3,4)
  rect(-42,-105,84,71,closed?'#947796':'#ec4963',ink,4,[24,24,9,9])
  rect(-45,-82,90,12,'#ff9c84',ink,3,6);rect(-26,-80,52,7,ink,null,0,4)
  if(!closed){
   oval(0,-135,41,40,'#fff8c788')
   mail(g,0,-134+6*Math.sin(t*4),t,1.44,false)
   star(32,-160,8,cream,null);star(-30,-112,5,cream,null)
  }
  for(const d of [-1,0,1])oval(d*9,-61+Math.abs(d)*4,3.3,4,cream)
  oval(0,-49,8,6,cream);g.restore()
 }
 function specialRoof(g,s,p,t,on){
  const {path,rect,oval,line}=tools(g),w=p.w
  const c={petal:'#ff93bd',kite:'#6de4a9',belt:'#ffb752',clock:'#c8a1ff',sand:'#ffcf79',tide:'#50d2ee',boat:'#ee7850'}[p.type]
  if(!c)return false
  if(p.type==='boat'){
   path('M-9 0H'+(w+9)+'l-26 32H17Z','#623c5b',ink,3)
   for(let i=20;i<w-10;i+=26)oval(i,19,6,6,'#fff2c3',ink,2)
  }
  if(p.type==='kite'){
   g.save();g.translate(w/2,0)
   path('M-70 5L0 65L70 5Z',c,ink)
   path('M-45 8L0 65L45 8Z','#ffe570',ink,2)
   line('M0 65Q-5 85 -27 75T-64 95',ink,2)
   for(let j=0;j<2;j++){g.translate(-23,j?4:76);path('M-8 -6L8 6V-6L-8 6Z',scarlet,ink,1.5)}
   g.restore()
  }
  const h=p.type==='boat'?10:28
  rect(0,0,w,h,c,ink,3,8);rect(5,2,w-10,5,'#ffffff88',null,0,3)
  if(p.type==='clock'){
   const left=Rooftops.clockLeft(p,s.steps)
   if(on)rect(2,-5,(w-4)*left/Math.floor(p.period*.72),5,left<35?scarlet:'#66468a')
  }
  for(let i=18;i<w-9;i+=32){
   g.save();g.translate(i,14)
   if(p.type==='clock'){
    oval(0,0,10,10,cream,ink,2);g.rotate(s.steps/p.period*6.28);line('M0 -7V0L5 2',ink,2)
   }
   if(p.type==='belt'){
    g.scale(p.dir,1);g.translate(Math.sin(t*9)*4,0)
    line('M-9 -7l8 7l-8 7M1 -7l8 7l-8 7',ink,3)
   }
   if(p.type==='petal'){
    for(let n=0;n<5;n++){g.rotate(1.257);oval(0,7,4,6,cream,'#ba426c',1.3)}
    oval(0,0,4,4,'#ffda61')
   }
   if(p.type==='kite')line('M-8 6L0 -4L8 6M-6 -2L0 -9L6 -2',ink,2.5)
   if(p.type==='tide')line('M-13 2q7 -12 13 -3t14 -2',cream,4)
   if(p.type==='sand'){
    line('M-6 -4L0 3L6 -4','#ac6133',3)
    oval(3,16+(t*70+i*3)%32,2.8,4,c)
   }
   g.restore()
  }
  return true
 }
 function roof(g,s,p,bottom,t){
  const {rect,oval,line,path,star,gradient}=tools(g)
  const a=cities[s.city],w=p.w,mid=w/2
  g.save();g.translate(p.x,p.y)
  const on=Rooftops.surface(p,s.shadow,s.steps)
  if(!on)g.globalAlpha=.38
  if(specialRoof(g,s,p,t,on)){g.restore();return}
  if(p.type==='cloud'){
   rect(7,0,w-14,24,'#abe0f7','#427093',2.7,12)
   rect(8,1,w-16,16,'#fffef7',null,0,8)
   for(let i=15;i<w-10;i+=26)oval(i,18,12,7,'#d9f6ff')
   g.restore();return
  }
  if(['phase','fade','lift'].includes(p.type)){
   const c=p.type==='phase'?(p.color?'#ac8af5':'#ffae39'):p.type==='lift'?'#5be7dc':'#e98465'
   if(!on)g.setLineDash([8,6])
   rect(0,0,w,32,c,ink,3,9);rect(5,3,w-10,5,'#ffffff88',null,0,3)
   g.setLineDash([])
   for(let x=19;x<w-5;x+=35){
    g.save();g.translate(x,16)
    if(p.type==='lift'){g.rotate(p.axis?0:1.57);line('M-6 6L0 0L6 6M-6 -3L0 -9L6 -3',ink,2.5)}
    if(p.type==='fade'){line('M-3 -16L4 -4L-4 3L3 15',ink,2.3)}
    if(p.type==='phase'){oval(0,4,7,5,cream);for(let j=-1;j<=1;j++)oval(j*7,-5+3*Math.abs(j),2.5,3,cream)}
    g.restore()
   }
   if(p.breakAt>0&&on)rect(0,-5,w*(p.breakAt-s.steps)/(p.delay||49),5,scarlet)
   g.restore();return
  }
  let h=Math.max(128,bottom-p.y+18)
  const wall=a[8],roof=a[7],dark='#433048'
  rect(8,18,w-16,h,gradient(18,h,wall,a[5]),dark,3,3)
  rect(10,20,w-20,28,'#472b4938')
  for(let x=24;x<w-24;x+=58){
   rect(x,66,42,75,'#ffedbe99',dark,2.5,[16,16,2,2])
   rect(x+5,71,32,63,gradient(79,128,'#515276','#87c8cc'),dark,2,[14,14,2,2])
   line('M'+(x+21)+' 74v60M'+(x+4)+' 96h35','#ffe9b1',3)
   rect(x-2,134,46,8,'#ffe8b0',dark,2,3)
   rect(x+2,162,18,7,'#ffffff42',null,0,3);rect(x+12,172,21,7,'#522e5225',null,0,3)
   if(h>205)rect(x,203,39,h-204,'#392e5542',dark,2,[16,16,0,0])
  }
  rect(2,21,w-4,15,roof,dark,3,5)
  rect(-3,0,w+6,25,roof,dark,3.5,7)
  const cols=Math.ceil(w/30)
  for(let j=0;j<cols;j++){
   const x=j*w/cols
   rect(x,2,w/cols,20,j%2?'#ffffff18':'#0a38552a',dark,1.5,[2,2,7,7])
   rect(x+3,4,w/cols-7,5,'#ffffff69',null,0,2)
  }
  if(p.spike){
   for(let i=-1;i<=1;i++){
    let x=p.spike+i*14
    path('M'+(x-8)+' -1l8 -23l8 23Z','#fff4eb',ink,2)
    line('M'+x+' -11v6','#ff696e',3)
   }
  }
  if(p.type==='spring'){
   line('M'+(mid-18)+' 0l36 -5l-36 -6l36 -6',ink,5)
   rect(mid-33,-22,66,11,'#fd547a',ink,2.6,5);rect(mid-15,-19,31,3,cream)
   line('M'+(mid-8)+' -30l8 -7l8 7',ink,3)
  }
  if(p.cp)s.daily?flag(g,45,0,s.check>0,false):bell(g,p,s,t)
  g.restore()
 }
 function paint(g,s,w,top,bottom,cam,t,hat,particles){
  const {rect,line,oval,star}=tools(g)
  Towns.sky(g,s.city,s.level,w,top,bottom,cam,t)
  g.save();g.translate(-cam,0)
  const visible=(x,l=45)=>x>cam-l&&x<cam+w+45
  for(const p of s.plats)if(visible(p.x,p.w+15))roof(g,s,p,bottom,t)
  if(visible(s.exit,110))!s.daily?mailbox(g,s,t):flag(g,s.exit,s.arena.y,!Rooftops.bossAlive(s),true)
  if(visible(40)){
   rect(47,374,9,68,'#c27645',ink,2)
   const {path}=tools(g)
   path('M21 369H72L88 386L72 403H21Z','#ffcf56',ink,3)
   line('M36 386h33m-10 -9l10 9l-10 9',ink,4)
  }
  for(const o of s.fish)if(!o.got&&visible(o.x))fish(g,o.x,o.y+3*Math.sin(t*3.2+o.x),.92)
  for(const o of s.stars)if(!o.got&&visible(o.x)){
   const y=o.y+6*Math.sin(t*3.4+o.x)
   oval(o.x,y,30+Math.sin(t*3)*3,30+Math.sin(t*3)*3,'#fffec654')
   g.save();g.translate(o.x,y);g.rotate(.13*Math.sin(t*3));star(0,0,21,'#ffe341','#ad5322');star(-2,-2,13,'#ffbf24',null)
   oval(-6,-8,4,2,'#fff7b4',null,0,-.6);star(21,-18,6,cream,null);g.restore()
  }
  for(const f of s.foes)if(visible(f.x,110))enemy(g,f,t,s.city,s.steps)
  if(!s.daily){
   const period=188-s.city*8
   if(s.city&&Rooftops.bossAlive(s)&&s.battle%period>=period-34){
    const f=s.foes.at(-1)
    oval(f.x,412,66+13*Math.sin(t*27),10,'#ff43587a',scarlet,3)
    rect(f.x-4,f.y-174,8,20,scarlet,cream,2,3);oval(f.x,f.y-147,4.5,4.5,scarlet,cream,2)
   }
   for(const a of s.waves){
    g.save();g.translate(a.x,415);g.scale(Math.sign(a.v),1)
    line('M-38 -3L0 -4L-6 -28L14 -8',ink,8)
    line('M-38 -3L0 -4L-6 -28L14 -8',scarlet,5)
    star(6,-10,8,'#ffeb70',null);g.restore()
   }
   if(!s.done)mail(g,s.x-64*s.face,s.y-62-43*Math.max(0,1-Math.abs(s.x-127)/90)+Math.sin(t*5)*6,t,.82)
  }
  if(s.ground>=0)oval(s.x,s.y,28,5,'#39243642')
  if(s.inv&&s.steps%10<4)g.globalAlpha=.51
  hero(g,s.x,s.y,s.shadow,s.face,Math.abs(s.vx)/5,t,s.vy,s.ground<0,hat)
  g.globalAlpha=1
  for(let p of particles){
   g.globalAlpha=Math.min(1,p.life*4)
   if(p.star)star(p.x,p.y,p.size,p.col,null)
   else oval(p.x,p.y,p.size,p.size*.7,p.col)
  }
  g.restore()
 }
 return {hero,paint,fish,enemy,outfits}
})()
if(typeof module!=='undefined')module.exports=KittyArt
