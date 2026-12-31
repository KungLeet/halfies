'use strict';
const $=q=>document.querySelector(q),board=$('#board'),c=board.getContext('2d')
function get(k){try{return localStorage.getItem('hf-'+k)}catch{return null}}
function set(k,v){try{localStorage.setItem('hf-'+k,v)}catch{}}
const query=new URLSearchParams(location.search)
const newSeed=()=>Math.floor(Math.random()*0x100000000)
let seed=/^\d{1,10}$/.test(query.get('s'))?Number(query.get('s'))>>>0:newSeed()
let target=/^\d{1,3}(\.\d)?$/.test(query.get('beat'))&&Number(query.get('beat'))<=100?Number(query.get('beat')):null
let zh=get('lang')?get('lang')==='zh':navigator.language.toLowerCase().startsWith('zh')
let muted=get('mute')==='1',best=Number(get('best'))||0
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
function cats(gaze=0){
 for(let ginger of [true,false]){
  const el=$(ginger?'#l':'#r'),g=el.querySelector('canvas').getContext('2d')
  g.setTransform(2,0,0,2,260,240);g.clearRect(-130,-120,260,240)
  const ratio=cut?(ginger?cut.ratio:1-cut.ratio):.5
  Art.cat(g,ginger,!cut?0:ratio<.475?-1:1,ginger?gaze:-gaze)
  const tenth=cut?Math.round(1000*cut.ratio):0
  el.querySelector('output').textContent=cut?((ginger?tenth:1000-tenth)/10).toFixed(1)+'%':''
 }
}
function rules(){
 $('#how').textContent=t('How to play','玩法')
 let hints=zh?['每份点心只能切一刀。按住拖一条线，松手切开。也可以点两下确定刀线。','橙色一边归橘猫，紫色一边归黑猫。尽量分成相等的两份。','每轮满分 100，扣掉两份面积占比相差的百分点。最后取五轮平均分。']:['Drag a line across a snack and release to cut. You can also tap two points.','Orange goes to the ginger cat, purple to the tuxedo. Aim for equal areas.','Each cut earns 100 minus the gap in percentage points. Your score is the average of five cuts.']
 $('#steps').innerHTML=hints.map(x=>'<li>'+x+'</li>').join('')
 $('#keys').textContent=t('Keyboard: focus the plate. Left and right move the line, up and down rotate it. Enter cuts. Esc resets your aim.','键盘操作：选中盘子，左右移动刀线，上下旋转，回车切开，Esc 取消。')
 $('#ok').textContent=t('Got it','知道了')
 $('.cross').ariaLabel=t('Close','关闭')
 document.querySelectorAll('.hire').forEach(el=>el.textContent=t('Want a custom game? Ask @kunlee2024 on X','想定制小游戏？在 X 联系 @kunlee2024'))
}
function ui(){
 document.documentElement.lang=zh?'zh':'en'
 document.title=t('Halfies • One cut, two hungry cats','Halfies • 两只馋猫，一刀平分')
 $('#lang').textContent=t('中文','EN')
 $('#help').ariaLabel=t('How to play','玩法')
 $('#sound').ariaLabel=muted?t('Enable sound','打开音效'):t('Mute sound','关闭音效')
 $('#waves').setAttribute('d',muted?'M17 9L23 15M17 15L23 9':'M16 8Q20 12 16 16M19 5Q26 12 19 19')
 $('#counter').textContent=t('Round '+(stage+1)+' / 5','第 '+(stage+1)+' / 5 轮')
 $('#dots').innerHTML=names.map((_,i)=>'<i class="'+(stage>i||stage===i&&cut?'done':stage===i?'now':'')+'"></i>').join('')
 const pts=cut?Engine.points(cut.ratio):0
 const rank=pts>=99.95?t('A perfect split!','神级平分！'):pts>=97?t('So close!','就差一点！'):pts>=92?t('Nice cut!','切得漂亮！'):pts>=80?t('A little uneven','有点偏心啦'):t('One grumpy cat!','有只猫不开心了')
 $('#call').innerHTML=cut?rank:t('Split it <b>50/50!</b>','一刀切成 <b>50/50!</b>')
 $('#sub').textContent=cut?t(pts.toFixed(1)+' points this round','本轮 '+pts.toFixed(1)+' 分'):t('One cut. Two hungry cats.','两只馋猫，每份点心只能切一刀。')
 $('#hint').hidden=!!cut
 $('#hint span').textContent=warning==='miss'?t('Try again. Cut through the snack!','没切到点心，再试一次！'):pin?t('Tap again to finish the cut','再点一下，切开点心'):t('Drag a line to cut','按住并划一刀')
 $('#next').hidden=!cut
 $('#next').textContent=stage===4?t('See my score','查看总分'):t('Next snack','下一份点心')
 $('#best').textContent=target!==null?t('Score to beat  ·  ','挑战目标  ·  ')+target.toFixed(1):scores.length?t('Average  ·  ','当前均分  ·  ')+average().toFixed(1):best?t('Best score  ·  ','最高分  ·  ')+best.toFixed(1):t('5 snacks  ·  1 cut each','共 5 轮  ·  每轮 1 刀')
 board.ariaLabel=cut?t('Cut complete. Enter to continue.','已切开，回车继续'):t('Slice the '+names[stage][0]+'. Arrow keys aim, Enter cuts.','切开'+names[stage][1]+'，方向键瞄准，回车切开。')
 rules()
}
function average(){return scores.reduce((a,b)=>a+b,0)/scores.length}
function reset(){
 cancelAnimationFrame(frame);ticket++;pin=aim=drag=cut=null;warning='';mode='playing';anim=0
 const g=ctx(snack);Engine.draw(g,seed,stage)
 const m=ctx(stencil);Engine.draw(m,seed,stage,true);mask=m.getImageData(0,0,1000,1000)
 const pl=ctx($('#plate'));Art.plate(pl)
 const {star,oval}=Art.tools(pl)
 star(-203,-147,.92);star(-181,-176,.48,'#fff');star(208,128,.85);star(181,157,.48,'white')
 oval(-228,-110,4,4,'white',Art.ink,2);oval(226,96,4,4,'white',Art.ink,2)
 cats();ui();draw()
 if(motion())board.animate([{opacity:.35,transform:'scale(.84) rotate(-7deg)'},{opacity:1,transform:'scale(1.03)'},{transform:'none'}],{duration:285,easing:'ease-out'})
}
function draw(){
 ctx(board)
 const n=cut||aim
 if(!n){
  c.save();c.shadowColor='#91381045';c.shadowOffsetY=15;c.shadowBlur=9;c.drawImage(snack,-250,-250,500,500);c.restore()
 }else{
  const theta=Math.atan2(n.y,n.x)
  for(let side of [-1,1]){
   c.save();c.translate(side*n.x*anim*19,side*n.y*anim*19)
   c.save();c.rotate(theta);c.beginPath();c.rect(n.d,-440,side*820,880);c.restore();c.clip()
   c.shadowColor='#91381045';c.shadowOffsetY=15;c.shadowBlur=9;c.drawImage(snack,-250,-250,500,500)
   c.rotate(theta)
   const color=side<0?'#ffae25':'#a38aff'
   if(cut){c.shadowColor='transparent';c.globalCompositeOperation='source-atop';c.fillStyle=color;c.fillRect(n.d,-350,side*6,700)}
   else {c.fillStyle=color+'60';c.beginPath();c.arc(0,0,192,0,Math.PI*2);c.fill()}
   c.restore()
  }
  if(!cut){
   c.save();c.rotate(theta)
   const h=Math.sqrt(Math.max(0,216**2-n.d**2))
   const {line,oval}=Art.tools(c)
   c.translate(n.d,0);if(h>0){let d='M0 '+(-h)+'V'+h;line(d,Art.ink,7);c.setLineDash([10,10]);line(d,'#fff',3.3);c.setLineDash([]);for(let j of [h,-h])oval(0,j,8,8,'white',Art.ink,3)}
   c.restore()
  }
 }
 if(pin&&!cut){const {oval}=Art.tools(c);oval(pin.x,pin.y,10,10,'#ff819c',Art.ink,4)}
}
function slice(n){
 pin=drag=aim=null
 if(!n||mode!=='playing'){ui();draw();return}
 const ratio=Engine.coverage(mask,n)
 if(ratio<=.0001||ratio>=.9999){warning='miss';ui();draw();return}
 cut={...n,ratio};mode='cut';scores.push(Engine.points(ratio))
 pop(Engine.points(ratio)>=90);cats();ui()
 if(motion()&&Engine.points(ratio)>=97){
  document.querySelectorAll('.kitty').forEach(el=>el.animate([{transform:'translateY(0)'},{transform:'translateY(-12%) rotate(-5deg)'},{transform:'translateY(0)'}],{duration:480,easing:'ease-in-out'}))
 }
 const time=performance.now()
 const step=now=>{let u=motion()?Math.min(1,(now-time)/300):1;anim=1-Math.pow(1-u,3);draw();if(u<1)frame=requestAnimationFrame(step)}
 step(time)
}
function point(e){const rect=board.getBoundingClientRect();return {x:500*(e.clientX-rect.left)/rect.width-250,y:500*(e.clientY-rect.top)/rect.height-250}}
const clearAim=()=>{aim=drag=pin=null;warning='';cats();draw();ui()}
board.onpointerdown=e=>{
 if(mode!=='playing'||drag||e.button!==0||!e.isPrimary)return
 e.preventDefault();board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});warning='';aim=null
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
   if(cut){next();return}
   if(aim){slice(aim);return}
 }
 if(mode!=='playing')return
 pin=null;warning=''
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
 if(stage<4){stage++;reset();if(focus)board.focus({preventScroll:true});return}
 mode='done'
 const score=Number(average().toFixed(1))
 best=Math.max(score,best);set('best',best)
 $('#results').textContent=t('Your five cuts','五刀成绩单')
 $('#score').textContent=score.toFixed(1)
 $('#verdict').textContent=target===null?t('Personal best  ·  ','个人最佳  ·  ')+best.toFixed(1):(target===score?t('A tie!  ·  ','平局  ·  '):target<score?t('You beat ','你超过了 '):t('Score to beat  ·  ','挑战目标  ·  '))+target.toFixed(1)
 $('#breakdown').replaceChildren()
 scores.forEach((pt,id)=>{
   let el=document.createElement('div'),pic=buffer(160),g=ctx(pic);g.scale(1.29,1.29);Engine.draw(g,seed,id)
   el.append(pic,pt.toFixed(1));$('#breakdown').append(el)
 })
 $('#again').textContent=t('Play again','再玩一局')
 $('#copy').textContent=t('Copy challenge','复制挑战链接')
 $('#post').textContent=t('Share on X','分享到 X')
 const url=site+'?s='+seed+'&beat='+score.toFixed(1)
 const phrase=t('I scored '+score.toFixed(1)+'/100 on Halfies. Can you split the same five snacks more evenly? 🐱','我在 Halfies 拿了 '+score.toFixed(1)+' 分。一样的五份点心，你能切得更均匀吗？🐱')
 $('#post').href='https://x.com/intent/post?text='+encodeURIComponent(phrase)+'&url='+encodeURIComponent(url)
 $('#manual').hidden=true
 $('#copy').onclick=async()=>{
   const turn=ticket
   try{
    await navigator.clipboard.writeText(url)
    $('#copy').textContent=t('Link copied!','链接已复制')
    setTimeout(()=>{if(turn===ticket)$('#copy').textContent=t('Copy challenge','复制挑战链接')},2000)
   }catch{
    $('#manual').hidden=false;$('#manual').value=url;$('#manual').select()
   }
 }
 $('#finish').showModal()
}
$('#finish').oncancel=()=>{mode='cut'}
$('#again').onclick=()=>{
 $('#finish').close()
 if(target===null)seed=newSeed()
 stage=0;scores=[];reset()
}
$('#next').onclick=next
$('#lang').onclick=()=>{zh=!zh;set('lang',zh?'zh':'en');ui()}
$('#sound').onclick=()=>{muted=!muted;set('mute',muted?'1':'0');if(!muted)pop();ui()}
$('#hint').onclick=$('#help').onclick=()=>$('#rules').showModal()
$('#ok').onclick=$('.cross').onclick=()=>$('#rules').close()
reset()
