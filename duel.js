'use strict'
function createDuel(){
 const params=new URLSearchParams((location.hash||'').slice(1))
 const valid=Cookies.unpack(params.get('p'))
 let code=valid?params.get('p'):'rex',recipe=valid||Cookies.unpack('rex')
 let vsLine=valid?Cookies.readLine(params.get('vs')):null
 let rival=null,champ=null,round=null,tries=0,checked=false,link='',note=''
 const records=new Map()
 function instructions(){
  return [
    t('Drag to cut the cookie exactly in half. Holes don’t count. The same cookie comes back automatically.','划一刀平分曲奇，镂空不算面积。同一块饼会自动回来，随时再试。'),
    t('Draw a cookie with a few strokes. Use Challenge to send the recipe and your best cut to a friend.','点「画一块」随手画饼，点「挑战朋友」就能把形状和你的最佳一刀发出去。'),
    t('The blue dashed line reveals their cut after you slice. Closest to 50.00% wins. Ties are possible.','好友出刀后，蓝色虚线会揭晓你的切法。最接近 50.00% 的人赢，精确到小数点后两位。')
  ]
 }
 function choose(s,opponent=null){
  code=s;recipe=Cookies.unpack(s);vsLine=opponent;checked=false
  rival=champ=round=null;tries=0
  try{history.replaceState(null,'',location.pathname+'?mode=draw#p='+s+(opponent?'&vs='+Cookies.lineCode(opponent):''))}catch{}
 }
 function paint(g,m){
  Cookies.art(g,recipe)
  Cookies.art(m,recipe,true)
 }
 function readScore(n,mask){
  if(!n)return null
  const a=Cookies.measure(mask,n)
  return a.ratio>.0001&&a.ratio<.9999?a:null
 }
 function checkTarget(mask){
  if(checked)return
  checked=true
  rival=readScore(vsLine,mask)
  const local=records.get(code)||(recipe.id&&Cookies.readLine(get('cookie-'+code)))
  champ=readScore(local,mask)
 }
 function scored(n,ratio){
  const left=Math.round(ratio*10000)
  const off=Math.abs(left-5000)
  tries++
  const record=!champ||off<champ.off
  round={n,left,ratio,off,record}
  if(record){
   champ=round;records.set(code,n)
   if(recipe.id)set('cookie-'+code,Cookies.lineCode(n))
  }
  if(off<=50&&motion())celebrate()
 }
 function celebrate(){
  const colors=['#f35883','#f3bb08','#715bfb','#109f83','#fff7d5']
  for(let i=0;i<32;i++){
   const flake=document.createElement('i')
   flake.className='crumb';flake.style.background=colors[i%colors.length]
   $('#dish').append(flake)
   const angle=2*Math.PI*i/32,s=36+Math.random()*27,x=Math.cos(angle)*s,y=Math.sin(angle)*s
   const pos=(x,y,r)=>'translate('+x+'%,'+y+'%) rotate('+r+'deg)'
   const fly=flake.animate([{transform:pos(0,0,0),opacity:0},{opacity:1,offset:.12},
    {transform:pos(45*x,34*(y-28),i*18),opacity:1,offset:.64},
    {transform:pos(52*x,34*(y+5),i*31),opacity:0}],{duration:980,easing:'ease-out'})
   fly.onfinish=()=>flake.remove()
  }
 }
 function ghost(g){
  if(!rival)return
  const n=rival.n,h=Math.sqrt(Math.max(0,199*199-n.d*n.d))
  g.save();g.rotate(Math.atan2(n.y,n.x));g.translate(n.d,0)
  const {line,oval}=Art.tools(g)
  const path='M0 '+(-h)+'V'+h
  g.setLineDash([11,8]);line(path,'white',8);line(path,'#2169d6',5);g.setLineDash([])
  for(const y of [-h,h])oval(0,y,7,7,'#2169d6','white',3)
  g.restore()
 }
 function uiDuel(){
  $('#dots').hidden=$('#timer').hidden=$('#track').hidden=$('#hearts').hidden=true
  $('#hint').hidden=$('#next').hidden=true
  $('#counter').textContent=(rival?t('Friend duel','好友对决'):t('Cookie duel','你画我切'))+'  ·  '+t('Cut '+(tries+(cut?0:1)),'第 '+(tries+(cut?0:1))+' 刀')
  $('#swap span').textContent=t('Swap','换一块')
  $('#make span').textContent=t('Draw one','画一块')
  $('#invite span').textContent=t('Challenge','挑战朋友')
  let title=t('Hit <b>50.00%</b>','一刀切出 <b>50.00%</b>')
  let hint=rival?t('Beat this cut  ·  ','对手的成绩  ·  ')+Cookies.pair(rival):t('Swipe to split it, or draw your own.','划一刀平分，或画一块让朋友切。')
  if(!cut&&round){
   const last=t('Last cut ','上一刀 ')+Cookies.pair(round)
   hint=rival?t('Opponent ','对手 ')+Cookies.pair(rival):last+t('  ·  Try again','  ·  再划一刀')
  }
  if(!cut&&warning)hint=t('Missed! Try cutting through the cookie.','没切到曲奇，再试一次。')
  if(!cut&&pin)hint=t('Tap again to cut.','再点一下，切开曲奇。')
  if(cut){
   title='<b>'+Cookies.pair(round)+'</b>'
   hint=rival?((round.off===rival.off?t('Tie!','平手！'):round.off<rival.off?t('You win!','你赢了！'):t('Try again!','再来一刀！'))+t('  ·  Blue is their cut','  ·  蓝线是对手的切法')):
    round.off===0?t('Perfect! Can a friend match it?','完美平分！谁能打平你？'):
    round.off<=50?t('So close! Send this to a friend.','就差一点！拿这刀考考朋友。'):
    round.record&&tries>1?t('New best!','刷新纪录！'):t('Another try coming right up.','马上再来一刀。')
  }
  $('#call').innerHTML=title;$('#sub').textContent=hint
  $('#best').textContent=champ?t('Best  ·  ','最佳一刀  ·  ')+Cookies.pair(champ)+(rival?(champ.off<rival.off?t('  ·  Ahead','  ·  领先'):champ.off===rival.off?t('  ·  Tied','  ·  平手'):t('  ·  Behind','  ·  落后')):''):
    rival?t('Their cut appears after yours.','出刀后揭晓对手的切线。'):t('Draw a cookie. Dare a friend to split it.','朋友扫码就能挑战同一块曲奇。')
  board.ariaLabel=cut?t('Your cut ','本次切分 ')+Cookies.pair(round):t('Slice this cookie. Arrow keys aim, Enter cuts.','切开这块曲奇。方向键瞄准，回车切开。')
  board.setAttribute('aria-describedby','sub')
  $('#editor .cross').ariaLabel=$('#card .cross').ariaLabel=t('Close','关闭')
 }
 $('#swap').onclick=()=>{
  choose(Cookies.list[(Cookies.list.indexOf(code)+1)%Cookies.list.length]);reset()
 }
 // The editor stores only grid points and a flavor. It makes no network requests.
 const pad=$('#pad')
 let strokes=[],pen=null,tint=0,full=false
 const inkNames=[['Mint','薄荷'],['Berry','草莓'],['Lemon','柠檬'],['Grape','葡萄']]
 function updatePad(){
  const g=ctx(pad),recipe={strokes,tint}
  if(strokes.length)Cookies.art(g,recipe,false,true)
  else{
   g.font='600 28px Baloo, sans-serif';g.textAlign='center';g.fillStyle='#856157'
   g.fillText(t('Draw here','在这里随手画'),0,8)
  }
  $('#bake').disabled=$('#wipe').disabled=$('#undo').disabled=!strokes.length
  $('#penTip').textContent=full?t('Out of dough. Undo or bake it!','面团用完啦，试试撤销或直接烤！'):t('Draw a letter, a face or a squiggle.','画个表情、写个字，怎么画都能烤。')
 }
 function swatches(){
  $('#flavors').replaceChildren(...inkNames.map((name,i)=>{
   const b=document.createElement('button')
   b.style.background=Cookies.colors[i][1];b.ariaLabel=t(...name)
   b.setAttribute('aria-pressed',String(tint===i))
   b.onclick=()=>{tint=i;swatches();updatePad()}
   return b
  }))
 }
 function locate(e){
  const r=pad.getBoundingClientRect()
  const unit=v=>Math.min(63,Math.max(0,Math.round((500*v-250)/6.95+31.5)))
  return [unit((e.clientX-r.left)/r.width),unit((e.clientY-r.top)/r.height)]
 }
 pad.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||pen!==null)return
  e.preventDefault()
  const first=[locate(e)]
  if(strokes.length>=24||!Cookies.fits(Cookies.pack([...strokes,first],tint))){full=true;updatePad();return}
  strokes.push(first);pen=e.pointerId;pad.setPointerCapture(pen);updatePad()
 }
 pad.onpointermove=e=>{
  if(e.pointerId!==pen)return
  const line=strokes.at(-1),[x,y]=locate(e),last=line.at(-1)
  if(x===last[0]&&y===last[1])return
  line.push([x,y])
  if(!Cookies.fits(Cookies.pack(strokes,tint))){
   const simple=Cookies.simplify(line)
   if(simple.length>=line.length){line.pop();full=true}
   else strokes[strokes.length-1]=simple
  }
  updatePad()
 }
 function endPen(e){
  if(e.pointerId!==pen)return
  if(e.type==='pointerup')pad.onpointermove(e)
  const simplified=Cookies.simplify(strokes.at(-1))
  strokes[strokes.length-1]=simplified;pen=null;updatePad()
 }
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=endPen
 pad.oncontextmenu=e=>e.preventDefault()
 $('#make').onclick=()=>{
  pause();pen=null;full=false;tint=recipe.id?1:recipe.tint
  strokes=recipe.id?[]:recipe.strokes.map(s=>s.slice())
  $('#drawLabel').textContent=t('Bake a doodle','画块曲奇')
  $('#undo').textContent=t('Undo','撤销');$('#wipe').textContent=t('Clear','重画')
  $('#bake').textContent=t('Bake my cookie','烤好，开切！')
  pad.ariaLabel=t('Draw with your finger or mouse','用手指或鼠标画饼')
  swatches();updatePad();$('#editor').showModal()
 }
 $('#undo').onclick=()=>{strokes.pop();full=false;pen=null;updatePad()}
 $('#wipe').onclick=()=>{strokes=[];pen=null;full=false;updatePad()}
 $('#bake').onclick=()=>{
  if(!strokes.length)return
  const s=Cookies.pack(strokes,tint)
  if(!Cookies.unpack(s))return
  $('#editor').close();choose(s);reset();pop(true)
 }
 for(const id of ['#editor','#card']){
  $(id+' .cross').onclick=()=>$(id).close()
  $(id).onclose=resume
 }
 function drawCard(){
  const panel=$('#poster'),g=panel.getContext('2d')
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#bcebdc';g.fillRect(0,0,1080,1296)
  g.fillStyle='#ffffff42'
  for(let i=0;i<1296;i+=100){g.fillRect(i,0,50,1296);g.fillRect(0,i,1080,50)}
  const {star,line,oval}=Art.tools(g)
  function label(text,x,y,sz,max,fill=Art.ink,border=null){
   g.save();g.fillStyle=fill
   g.font='800 '+sz+'px Baloo, "PingFang SC", "Microsoft YaHei", sans-serif'
   g.textAlign='center';g.textBaseline='middle'
   if(border){g.strokeStyle=border;g.lineWidth=sz*.105;g.strokeText(text,x,y,max)}
   g.fillText(text,x,y,max);g.restore()
  }
  label(champ?t('Can you beat my cut?','你能比我切得更准吗？'):t('Can you split this?','你敢切这块饼吗？'),540,103,75,980,Art.ink,'#fff7e8')
  label(champ?Cookies.pair(champ):'50.00 / 50.00',540,224,116,992,'#ff809b',Art.ink)
  for(const j of [-1,1]){
   g.save();g.translate(540+405*j,555);g.scale(1.11,1.11)
   Art.cat(g,j<0,champ&&champ.off<100?1:0,1);g.restore()
   star(540+j*414,345,1.9);star(540+j*350,389,.84,'#fff')
  }
  g.save();g.translate(540,564);g.scale(1.16,1.16);Art.plate(g)
  if(champ){
   const n=champ.n
   for(const side of [-1,1]){
    g.save();g.translate(side*n.x*15,side*n.y*15)
    g.save();g.rotate(Math.atan2(n.y,n.x));g.beginPath();g.rect(n.d,-300,side*600,600);g.restore();g.clip()
    g.drawImage(snack,-250,-250,500,500);g.restore()
   }
  }else g.drawImage(snack,-250,-250,500,500)
  g.restore()
  g.fillStyle='#fff9ec';g.strokeStyle=Art.ink;g.lineWidth=7
  g.beginPath();g.roundRect(42,883,996,370,54);g.fill();g.stroke()
  const qr=qrcode(0,'M');qr.addData(link);qr.make()
  const n=qr.getModuleCount(),px=Math.floor(343/(n+8)),w=n*px
  const x=Math.round(243-w/2),y=Math.round(1068-w/2)
  g.fillStyle='white';g.fillRect(x-4*px,y-4*px,w+8*px,w+8*px)
  g.fillStyle='#241720'
  for(let r=0;r<n;r++)for(let i=0;i<n;i++)if(qr.isDark(r,i))g.fillRect(x+i*px,y+r*px,px,px)
  label('Halfies',718,978,85,530,Art.ink)
  label(t('Scan to try my cookie','扫码来切同一块饼'),718,1085,53,530,'#b84065')
  label(t('One cut. Two hungry cats.','两只馋猫，一刀平分。'),718,1172,38,510)
 }
 $('#invite').onclick=()=>{
  pause()
  link=site+'?mode=draw#p='+code+(champ?'&vs='+Cookies.lineCode(champ.n):'')
  const pitch=champ?t('I cut this cookie '+Cookies.pair(champ)+'. Can you get closer to 50.00%? 🍪','我把这块曲奇切成了 '+Cookies.pair(champ)+'。你能更接近 50.00% 吗？🍪'):
    t('One cut. Can you split this cookie exactly in half? 🍪','只用一刀，你能平分这块曲奇吗？🍪')
  $('#inviteTitle').textContent=t('Challenge a friend','挑战朋友')
  $('#poster').ariaLabel=pitch
  $('#tweet').href='https://x.com/intent/post?text='+encodeURIComponent(pitch)+'&url='+encodeURIComponent(link)
  $('#tweet').textContent=t('Post on X','发到 X')
  $('#link').textContent=t('Copy link','复制链接')
  $('#saveImage').textContent=t('Save card','保存图片')
  $('#inviteURL').hidden=true
  note=champ?t('The link includes this cookie and your best cut.','链接含饼的形状和你的最佳一刀。'):t('The link includes this cookie. Anyone with it can play.','链接包含这块饼，朋友扫码就能玩。')
  $('#note').textContent=note
  drawCard()
  const shareButton=$('#nativeShare')
  shareButton.hidden=typeof navigator.share!=='function'
  shareButton.textContent=t('Send to a friend','分享给好友')
  shareButton.onclick=async()=>{
   const data={title:'Halfies',text:pitch,url:link}
   try{
    if(typeof navigator.canShare==='function'){
     const png=$('#poster').toDataURL('image/png').split(',')[1]
     const bytes=Uint8Array.from(atob(png),v=>v.charCodeAt(0))
     const files=[new File([bytes],'Halfies-duel.png',{type:'image/png'})]
     if(navigator.canShare({...data,files}))data.files=files
    }
    await navigator.share(data)
   }catch(e){
    if(e.name!=='AbortError')$('#note').textContent=t('Use Copy link or Save card to share.','请复制链接或保存图片发给朋友。')
   }
  }
  $('#card').showModal()
 }
 $('#link').onclick=async()=>{
  try{await navigator.clipboard.writeText(link);$('#link').textContent=t('Copied!','已复制！')}
  catch{$('#inviteURL').hidden=false;$('#inviteURL').value=link;$('#inviteURL').select()}
 }
 $('#saveImage').onclick=()=>{
  const a=document.createElement('a')
  a.download='Halfies-duel.png';a.href=$('#poster').toDataURL('image/png');a.click()
 }
 return {paint,ui:uiDuel,instructions,ghost,scored,checkTarget,reset:()=>choose('rex')}
}
