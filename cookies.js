'use strict'
// Shapes are local vector instructions. Links accept short numeric point lists or
// known stamps only. A shared cut is a line, never a client-supplied score.
const Cookies=(()=>{
 const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
 const stamps={
  rex:'M-162 35 Q-166 16 -145 20 Q-112 32 -87 12 L-95 -10 Q-100 -28 -72 -29 L-71 -51 Q-73 -70 -42 -64 L-38 -91 Q-35 -108 -10 -96 Q-4 -134 48 -139 C97 -145 133 -125 136 -93 Q159 -87 158 -63 C162 -27 136 -17 92 -19 L80 -16 L80 -1 Q122 1 113 27 Q109 39 86 39 Q87 66 72 83 L83 103 Q87 123 65 125 L34 125 Q16 121 16 102 Q0 105 -18 100 Q-20 131 -42 131 L-76 130 Q-94 128 -87 107 L-70 79 Q-139 76 -162 35Z',
  heart:'M-28 154 C-47 120 -175 43 -148 -58 C-127 -136 -41 -155 12 -91 Q75 -149 124 -95 Q84 -71 115 -41 Q98 -8 141 6 C124 69 20 123 -28 154Z',
  duck:'M-150 -22 Q-153 -44 -135 -38 Q-82 -10 -30 -32 C-52 -106 -5 -151 47 -147 Q124 -145 119 -80 L149 -72 Q173 -56 122 -42 Q124 -13 95 4 C127 73 62 137 -41 125 Q-122 118 -144 49 Q-167 35 -143 18Z',
  bolt:'M-8 -147 L88 -147 Q111 -145 99 -124 L40 -34 L117 -40 Q136 -39 122 -17 L-40 151 Q-63 163 -56 138 L-26 35 L-111 42 Q-136 42 -122 21 L-26 -138 Q-19 -147 -8 -147Z',
  bun:'M-92 -27 C-134 -46 -179 -122 -122 -130 C-87 -135 -72 -83 -48 -66 C-49 -169 34 -194 22 -62 C69 -65 99 -34 108 1 C159 -17 166 55 112 56 C120 111 56 133 -12 127 Q-77 139 -94 115 Q-106 102 -91 89 C-149 51 -139 -7 -92 -27Z'
 }
 const list=Object.keys(stamps)
 const colors=[['#a9f3cf','#50d3aa','#248b72'],['#ffbcd4','#ff779d','#c74362'],['#ffef89','#ffba2f','#d7762a'],['#dfceff','#b598fe','#7957b3']]
 const presets=[0,1,2,2,3]
 const fits=(s)=>s.length<=445
 function unpack(s){
  if(!s||!fits(s))return null
  if(list.includes(s))return {id:s,tint:presets[list.indexOf(s)]}
  if(!/^[0-3][0-9A-Za-z_.-]+$/.test(s))return null
  const paths=s.slice(1).split('.')
  if(paths.length>24||paths.some(x=>!x.length||x.length%2))return null
  return {tint:+s[0],strokes:paths.map(line=>Array.from({length:line.length/2},(_,i)=>[alphabet.indexOf(line[2*i]),alphabet.indexOf(line[2*i+1])]))}
 }
 const pack=(strokes,tint)=>String(tint)+strokes.map(line=>line.map(([x,y])=>alphabet[x]+alphabet[y]).join('')).join('.')
 // Drop points that don't change the outline on the 64 × 64 drawing grid.
 function simplify(line){
  if(line.length<3)return line
  const [x,y]=line[0],[a,b]=line[line.length-1],u=a-x,v=b-y
  let best=.85,at=-1
  for(let i=1;i<line.length-1;i++){
   const [X,Y]=line[i],q=Math.max(0,Math.min(1,((X-x)*u+(Y-y)*v)/(u*u+v*v||1)))
   const gap=Math.hypot(X-x-q*u,Y-y-q*v)
   if(gap>best){at=i;best=gap}
  }
  if(at<0)return [line[0],line.at(-1)]
  return [...simplify(line.slice(0,at+1)).slice(0,-1),...simplify(line.slice(at))]
 }
 function pathOf(strokes,editor){
  const points=strokes.flat(),xx=points.map(q=>q[0]),yy=points.map(q=>q[1])
  const mid=arr=>(Math.min(...arr)+Math.max(...arr))/2
  const cx=editor?31.5:mid(xx),cy=editor?31.5:mid(yy)
  const r=Math.max(...points.map(([x,y])=>Math.hypot(x-cx,y-cy)))
  const scale=editor?6.95:Math.min(12,169/(r+4.25))
  const p=new Path2D()
  for(const line of strokes){
   const [x,y]=line[0];p.moveTo((x-cx)*scale,(y-cy)*scale)
   if(line.length===1)p.lineTo((x-cx)*scale+.01,(y-cy)*scale)
   for(let i=1;i<line.length;i++){
    const [a,b]=line[i],[c,d]=line[i+1]||line[i]
    p.quadraticCurveTo((a-cx)*scale,(b-cy)*scale,((a+c)/2-cx)*scale,((b+d)/2-cy)*scale)
   }
  }
  return {p,width:8.5*scale}
 }
 function art(c,recipe,mask=false,editor=false){
  const {id,strokes,tint}=recipe
  const {oval,line,path,grad,star}=Art.tools(c),ink=Art.ink
  const {p,width}=id?{p:new Path2D(stamps[id]),width:0}:pathOf(strokes,editor)
  const [light,dark,edge]=colors[tint]
  c.save()
  if(mask){
   c.fillStyle=c.strokeStyle='white'
   if(id)c.fill(p)
   else {c.lineWidth=width;c.stroke(p)}
   c.restore();return
  }
  if(!id){
   // Paint a whole layer across every stroke before the next, joining crossings.
   const layer=(color,w,dy=0)=>{
    c.save();c.translate(0,dy);c.strokeStyle=color;c.lineWidth=w*width;c.stroke(p);c.restore()
   }
   layer(ink,1.10);layer('#b5612e',.99);layer('#ffc474',.92,-width*.042)
   layer(edge,.73,-width*.052);layer(grad(light,dark),.64,-width*.052)
   layer('#ffffff59',.095,-width*.22)
   if(!editor){
    c.globalCompositeOperation='source-atop'
    const rand=Art.rand(3025)
    for(let j=0;j<160;j++){
     c.save();c.translate(rand()*360-180,rand()*360-180);c.rotate(rand()*Math.PI)
     line('M-3 0H3',['#fff8ec','#fd6688','#854938','#ffeb43'][j%4],3.4);c.restore()
    }
   }
   c.restore();return
  }
  path(p,'#ba6234',ink,7)
  c.save();c.clip(p)
  c.translate(0,-7);path(p,grad('#ffe698','#ffb65f'),null)
  path(p,grad(light,dark),edge,26);line(p,'#ffcb74',20);line(p,'#ffedb5',10)
  c.translate(0,7)
  const eye=(x,y)=>{oval(x,y,7,10,ink);oval(x+2,y-3,2.5,3,'#fff')}
  const blush=(x,y)=>oval(x,y,12,6,'#ff8c9b')
  if(id==='rex'){
   path('M-101 -23Q-75 -24 -61 16 Q-57 -50 -22 -37 Q-28 -89 3 -69 L-8 -117L-88 -86Z','#ff8da1',edge,3)
   path('M-38 81 Q-36 6 41 -15 Q65 -24 64 6 Q56 61 34 71 Q0 91 -38 81Z','#fff4bc',null)
   line('M53 -6Q65 4 59 20Q89 36 97 17M-54 50Q-37 65 -43 79L-55 103',edge,4)
   eye(53,-85);blush(31,-64)
   oval(122,-66,3.5,4.3,ink)
   line('M84 -55Q96 -40 111 -55',ink,4)
   for(const [x,y,r] of [[-48,5,9],[-74,26,6],[-31,-18,5],[-25,15,5]])oval(x,y,r,r,'#25b58a')
   line('M16 -103 Q36 -124 68 -117 M80 -114L86 -113','#f5fff3',7)
   line('M-128 39l12 8 M-58 103l7 -9','#f6fff0',5)
  }else if(id==='duck'){
   path('M89 -69L160 -80L160 -46L91 -49Q80 -52 89 -69Z','#ff8539','#ce5f25',3)
   eye(53,-78);blush(35,-60)
   path('M-98 16Q-71 28 -35 10 C15 -8 26 61 -24 70Q-76 75 -98 16Z','#fff195','#e58427',4)
   line('M-71 36Q-46 43 -30 32','#ffe064',6);line('M-2 -100Q12 -128 51 -125 M63 -124L70 -122','#fffde1',7)
  }else if(id==='bun'){
   path('M-87 -74Q-141 -99 -113 -112Q-95 -109 -87 -74 M-22 -80Q-21 -127 -3 -129Q1 -111 -22 -80','#ff92b0',null)
   eye(-73,17);eye(7,17);blush(-88,40);blush(23,40)
   line('M-49 37Q-42 47 -34 37Q-27 47 -20 37',ink,5)
   line('M-89 -17Q-67 -38 -38 -37 M-27 -37L-19 -37','#fef5ff',8)
   oval(65,47,20,21,'#ffe8ff','#a873df',4)
  }else{
   for(const [x,y] of [[-47,-38],[50,-60],[-31,70],[21,45],[-75,-4],[72,-13],[1,-91]]){
    c.save();c.translate(x,y);c.rotate(x);line('M-7 0H7',edge,8);line('M-7 -2H7','#fff1cd',7);c.restore()
   }
   star(-6,-1,1.05,'#fff5b3')
   if(id==='heart')line('M-116 -47Q-104 -93 -65 -95 M-52 -94L-45 -91','#fff0f2',8)
  }
  c.restore();line(p,ink,6);c.restore()
 }
 function lineCode(n){
  return Math.round(Math.atan2(n.y,n.x)*1e6).toString(36)+'_'+Math.round(n.d*10000).toString(36)
 }
 function readLine(code){
  if(!/^-?[a-z0-9]{1,5}_-?[a-z0-9]{1,5}$/.test(code||''))return null
  const [a,d]=code.split('_').map(k=>parseInt(k,36))
  if(Math.abs(a)>1570797||Math.abs(d)>1850000)return null
  return {x:Math.cos(a/1e6),y:Math.sin(a/1e6),d:d/1e4}
 }
 function measure(mask,n){
  const ratio=Engine.coverage(mask,n),left=Math.round(ratio*10000)
  return {n,ratio,left,off:Math.abs(5000-left)}
 }
 const pair=r=>(r.left/100).toFixed(2)+' / '+((10000-r.left)/100).toFixed(2)
 return {art,unpack,pack,simplify,fits,list,colors,lineCode,readLine,measure,pair}
})()
if(typeof module!=='undefined')module.exports=Cookies
