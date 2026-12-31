'use strict';
// Original illustrations. The same path defines the food, its mask and both pieces.
const Art = (() => {
 const ink='#422734', pink='#ff7395', milk='#fff9ea', tau=2*Math.PI
 function rand(seed) {
   let k=seed|0
   return ()=>{k=k+0x6D2B79F5|0;let v=Math.imul(k^k>>>15,1|k);v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296}
 }
 function tools(c){
   c.lineJoin=c.lineCap='round'
   const path=(d,f,s=ink,w=4)=>{
     const p=typeof d==='string'?new Path2D(d):d
     if(f){c.fillStyle=f;c.fill(p,'evenodd')}
     if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
     return p
   }
   const oval=(x,y,r,h,f,s=null,w=4,a=0)=>{let p=new Path2D();p.ellipse(x,y,r,h,a,0,tau);return path(p,f,s,w)}
   const line=(d,s,w=4)=>path(d,null,s,w)
   const grad=(a,b,top=-145,end=145)=>{let g=c.createLinearGradient(0,top,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g}
   const star=(x,y,z,f='#ffcf47')=>{c.save();c.translate(x,y);c.scale(z,z);path('M0 -21 Q3 -3 17 0 Q3 3 0 21 Q-3 3 -17 0 Q-3 -3 0 -21Z',f,ink,3.4);c.restore()}
   return {path,oval,line,grad,star}
 }
 const shapes=[
  'M-2 -145 C46 -147 79 -130 103 -107 Q73 -97 87 -70 Q51 -56 78 -28 Q71 4 105 6 Q120 31 145 19 C141 90 77 147 -5 147 C-85 147 -153 91 -150 4 C-154 -76 -95 -146 -2 -145Z M-13 -35 C40 -42 43 37 -8 40 C-59 41 -63 -31 -13 -35Z',
  'M-149 -73 Q-165 -86 -148 -105 Q-12 -181 129 -119 Q154 -108 140 -79 L27 155 Q19 181 3 163 L-149 -73Z',
  'M-127 26 C-173 -3 -163 -71 -111 -79 C-58 -87 -84 -141 -23 -146 C37 -151 35 -100 89 -97 C161 -95 178 -31 146 10 C111 54 179 83 112 123 C73 151 35 98 -8 134 C-55 177 -120 133 -102 80 Q-88 51 -127 26Z',
  'M-131 -24 C-165 -47 -158 -124 -101 -125 C-114 -170 -19 -201 9 -155 C56 -195 136 -143 113 -95 C175 -92 177 -23 134 -12 C150 24 100 46 81 25 L-1 177 Q-7 189 -16 175 L-97 31 Q-142 34 -131 -24Z',
  'M-140 -54 Q-116 -128 -51 -140 Q-18 -153 12 -143 C2 -122 19 -102 44 -104 C32 -64 77 -51 97 -65 Q110 -33 144 -48 Q160 -7 140 19 C112 8 86 40 114 66 Q90 71 95 100 C79 147 -13 156 -57 135 C-85 138 -128 91 -125 62 Q-162 15 -140 -54Z'
 ]
 function pastry(c,id,seed,mask=false){
  let p=new Path2D(shapes[id])
  if(mask){c.fillStyle='#fff';c.fill(p,'evenodd');return}
  let {path,line,oval,grad}=tools(c),random=rand(seed+id*593)
  const shade=['#d97b37','#ce5b32','#e0beb0','#cf8643','#c46b32'][id]
  path(p,shade,ink,8)
  c.save();c.clip(p,'evenodd')
  c.save();c.translate(0,-12);path(p,grad('#ffe3a1','#f39738'),null);c.restore()
  function sprinkles(count,x0,y0,w,h,ok){
    let pts=[]
    for(let i=0;i<800&&pts.length<count;i++){
     let x=x0+random()*w,y=y0+random()*h
     if(!ok(x,y)||pts.some(q=>Math.hypot(x-q[0],y-q[1])<21))continue
     pts.push([x,y])
     c.save();c.translate(x,y);c.rotate(random()*3.14)
     line('M-5 2H5','#ae365998',8);line('M-5 0H5',['#fffbd8','#ffc737','#72e2df','#a38cff','#fffbee','#fe4562'][i%6],7);c.restore()
    }
  }
  if(id===0){
    const frosting='M-131 -40 Q-121 -64 -109 -65 C-109 -97 -74 -112 -65 -107 Q-47 -137 -13 -128 Q25 -145 52 -118 Q63 -124 87 -109 Q60 -96 74 -74 Q37 -57 62 -24 Q57 8 94 15 Q109 36 133 28 C131 62 111 51 106 83 C102 111 68 92 54 113 C36 136 -1 115 -21 124 C-48 141 -63 105 -77 108 C-110 105 -97 75 -121 66 C-146 56 -119 17 -136 4 Q-150 -18 -131 -40Z'
    const icing=frosting+' M-56 -2 C-62 -66 34 -72 39 -9 Q48 43 -10 41 C-38 41 -57 23 -56 -2Z'
    c.save();c.translate(0,6);path(icing,'#d94b59','#bd5932',3);c.restore()
    path(icing,grad('#ffb4cb','#ff658c'),'#b33c5e',3.7)
    line('M-122 -30Q-115 -54 -98 -55Q-99 -78 -75 -88M-62 -93L-58 -96M-39 -111Q-27 -119 -12 -116M57 95L65 92','#ffe0e9',8)
    sprinkles(44,-121,-118,246,240,(x,y)=>Math.hypot(x+8,y+2)>64&&Math.hypot(x,y)<115&&(x<49||y>37))
  }
  if(id===1){
    path('M-146 -87Q-22 -151 137 -100L28 126Q12 147 0 131Z','#ef4b36','#af3f2d')
    path('M-135 -78Q-18 -134 131 -87 L108 -47Q88 -55 91 -22L70 14Q68 38 57 44L27 111Q20 123 8 117L-32 64Q-18 38 -50 38L-89 -11Q-84 -37 -108 -42Z',grad('#ffe982','#ffb431'),'#db681e',3)
    for(let [x,y] of [[-64,-48],[48,-58],[-5,7],[24,74],[65,-5]]){
     oval(x,y,24,23,'#e44830','#9b3323',3)
     for(let j=0;j<6;j++)oval(x+random()*23-12,y+random()*20-10,3,3,'#ff9c59')
     line('M'+(x-15)+' '+(y-6)+'q2 -7 10 -9','#ff8b68',4)
    }
    path('M-152 -83Q-167 -99 -134 -115 Q-6 -181 130 -117 Q160 -96 127 -77 Q-19 -123 -125 -70 Q-143 -65 -152 -83Z',grad('#ffe096','#f39b39',-136,-75),'#98412c',4)
    line('M-122 -104 Q-66 -132 5 -130 M21 -129L34 -126','#ffebae',7)
    for(let [x,y] of [[-14,-72],[-45,-10],[30,28],[100,-64]]) {c.save();c.translate(x,y);c.rotate(random()*4);path('M0 0Q-18 -19 7 -26Q18 -8 0 0','#7cc952','#507630',3);c.restore()}
  }
  if(id===2){
    path(p,'#e9cdba',null);c.save();c.translate(0,-8);path(p,grad('#fffef4','#fff1ce'),null);c.restore()
    line('M-132 -21Q-146 -52 -110 -60M63 100Q100 120 114 93M-57 127L-48 130','#fff',10)
    oval(21,-21,81,76,'#f4c784')
    oval(21,-29,76,74,grad('#ffda39','#ff8d19',-96,43),'#c86616',4)
    line('M-32 -45Q-23 -76 7 -80','#fff7b3',13);oval(22,-82,5,5,'#fffbd8')
    for(let j=0;j<52;j++){let x=random()*274-137,y=random()*232-116;if(Math.hypot(x-21,y+29)>91)oval(x,y,2+random()*2,2,'#b68569',null,0,j)}
  }
  if(id===3){
    for(let i=-160;i<240;i+=37){
     line('M-116 '+i+'l248 177M127 '+i+'l-235 174','#cc7230',5)
     line('M-116 '+(i-6)+'l248 177M127 '+(i-6)+'l-235 174','#ffdc89',4)
    }
    path('M-169 -55L-109 -128Q-120 -171 -30 -184Q74 -186 113 -134L180 -64L164 -5Q158 47 84 29 Q65 61 22 28Q-28 57 -54 30Q-146 54 -162 -9Z',grad('#c0f5db','#5ed8bd',-121,41),ink,5)
    path('M-162 -116L-56 -199L98 -198L157 -97Q175 -31 93 -60Q70 -35 70 -18Q58 15 39 -25 Q37 -53 10 -48 Q-22 -22 -48 -52Q-112 -28 -123 -65 Q-172 -56 -162 -116Z',grad('#ffbfd6','#ff7496',-163,-35),'#bb436a',4)
    line('M-81 -122 Q-65 -158 -28 -153M39 -142Q75 -151 85 -118','#ffe6ef',10)
    sprinkles(21,-101,-135,195,120,(x,y)=>y<-65||y>-30)
  }
  if(id===4){
    c.save();c.scale(.92,.90);c.translate(0,-4);path(p,'#ffd080',null);c.restore()
    for(let i=0;i<100;i++)oval(random()*277-135,random()*266-130,random()*4+1,random()*3+2,i%2?'#e08836':'#ffea9b')
    for(let [x,y,r] of [[-38,-108,15],[-93,-54,18],[-35,-25,16],[18,-61,10],[46,9,17],[-87,35,10],[-6,60,22],[57,92,9],[-53,94,12],[-4,1,7],[92,-12,7]]){
     c.save();c.translate(x,y);c.scale(r/20,r/20);c.rotate(random()*5)
     oval(2,4,23,20,'#e69140')
     path('M19 3Q19 20 0 19Q-20 19 -20 1Q-18 -14 -2 -23 Q15 -17 19 3Z','#68362d',ink,4)
     line('M-12 3Q-11 -5 -3 -12','#a9634c',5);c.restore()
    }
  }
  c.restore();line(p,ink,6)
 }
 function plate(c){
  const {oval,line,star,grad}=tools(c)
  oval(4,16,232,230,'#14665832')
  oval(0,9,231,230,'#d7baae',ink,6)
  oval(0,0,232,231,grad('#fffcf1','#fff1dd',-212,219),ink,6)
  oval(0,1,218,217,null,'#f5b896',3)
  oval(0,2,194,194,'#e8cdb7','#b78575',3.5)
  oval(0,7,192,189,grad('#ffe9d2','#fffaf1',-170,152))
  line('M-175 -87 A197 197 0 0 1 -96 -171 M-82 -180L-76 -183 M191 55 A193 193 0 0 1 114 161','#fff',7)
  star(-207,-7,.38,'#e9a982');star(207,-7,.38,'#e9a982')
 }
 function cat(c,ginger,mood=0,gaze=0){
  const {oval,path,line,star}=tools(c)
  const fur=ginger?'#ffb248':'#53506a', stripe=ginger?'#ea7528':'#3a354e',light=ginger?'#ffd689':'#79778e'
  c.save()
  c.scale(ginger?1:-1,1)
  oval(-2,99,103,11,'#286b5e26')
  c.rotate(ginger?.09:.06)
  const face='M-91 -40Q-97 -76 -85 -103Q-81 -111 -72 -108Q-41 -96 -30 -78Q6 -87 36 -75Q55 -95 81 -99 Q94 -102 93 -85Q98 -46 90 -26 C116 30 99 78 24 80 Q-107 90 -103 14 Q-104 -17 -91 -40Z'
  path(face,fur,ink,6)
  c.save();c.clip(new Path2D(face))
  path('M-114 4Q-101 34 -77 41L-64 95L-111 67M107 7Q101 37 74 38L76 77L120 63',stripe,null)
  path('M-33 -88Q-14 -45 -8 -89L7 -90Q24 -39 33 -87 M-5 -85Q4 -26 16 -86',stripe,null)
  path('M-110 -18Q-46 -11 -107 -2M-106 3Q-45 14 -105 21M104 -9Q54 -1 106 8M103 11Q62 14 100 25',stripe,null)
  path(ginger?'M-77 76 Q-55 12 -15 19 Q10 -4 39 19 Q63 18 83 76Z':'M-77 79Q-68 26 -28 19 Q-2 16 5 -13 Q13 -34 21 -10Q25 12 41 15Q70 15 88 77Z',milk,null)
  line('M-80 -48 Q-85 -66 -77 -94M-60 -58L-48 -62M-40 -65L-36 -66',light,5)
  c.restore()
  path('M-75 -49Q-80 -69 -74 -86Q-60 -80 -46 -65 M54 -65Q68 -79 82 -82 Q86 -71 80 -48','#ff98a0',ink,4)
  for(let side of [-1,1]){
    let x=10+side*45
    oval(x+side*8,19,15,9,'#ff8890')
    for(let i=-1;i<=1;i++)line('M'+(x+side*8+i*7)+' 16l-2 5','#ffb6a7',2)
    if(mood===1)line('M'+(x-12)+' 0q12 -23 24 0',ink,6)
    else{
      oval(x+gaze+3,-6,11,15,ink);oval(x+gaze+6,-11,4.2,4.2,'white')
      if(mood===-1){line('M'+(x+side*8)+' -31l'+(-side*19)+' -7',ink,5);oval(x+2,14,6,9,'#71d7ff',ink,2)}
    }
    for(let i=0;i<2;i++)line('M'+(side*88)+' '+(20+i*12)+'l'+(side*(27-i*3))+' '+(i*16-6),ink,4.5)
  }
  if(mood!==-1){path('M-3 26Q10 63 24 26','#ff8799',ink,4);line('M-10 20Q0 33 10 19Q21 33 30 20',ink,4.5)}
  else line('M-1 32 Q10 20 24 32',ink,5)
  path('M3 12 Q2 6 10 8 Q20 7 17 12 Q10 24 3 12Z','#ef7b7c',ink,3.5)
  c.restore()
  c.save();c.scale(ginger?1:-1,1)
  for(let x of [-53,52]){
    c.save();c.translate(x,78)
    path('M-29 10C-31 -32 24 -33 28 1Q31 24 10 22Q-1 29 -11 23Q-29 25 -29 10Z',milk,ink,5)
    line('M-9 22Q-14 17 -10 11M9 22Q6 17 10 10',ink,3.5)
    c.restore()
  }
  c.restore()
 }
 return {rand,pastry,cat,plate,tools,ink}
})()
if(typeof module!=='undefined')module.exports=Art
