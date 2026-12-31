'use strict'
const Towns=(()=>{
 const cities=[
  ['上海','Shanghai','#62ccfa','#fff1c2','#a4dbea','#5d9aca','#2a688b','#19bfa5','#ffb467','外滩','The Bund'],
  ['东京','Tokyo','#cea7ff','#ffdbcd','#e99cc1','#ab79ac','#614981','#ee6182','#edbe93','樱花坂','Sakura Hill'],
  ['巴黎','Paris','#84c7fe','#fff3c8','#a9d2e9','#8a9ec8','#616da2','#5685c8','#f2c98f','塞纳河','The Seine'],
  ['伦敦','London','#94d7ec','#fbefd0','#aacacb','#7095ac','#4d6788','#e46762','#db9d73','泰晤士河','Thames'],
  ['纽约','New York','#5966ce','#ffaf9e','#a299d7','#7865ac','#3f4a85','#4ebfbd','#ce868d','曼哈顿','Manhattan'],
  ['开罗','Cairo','#ffac60','#fff2af','#ebac74','#cb8065','#99564a','#1bafbb','#ffd17f','金色沙丘','Golden Dunes'],
  ['悉尼','Sydney','#54cbe9','#eefff2','#b2e0df','#6eb5d8','#4b7ca9','#5888cd','#fff0a4','海湾','Harbour'],
  ['里约','Rio','#52d7da','#ffed9b','#8aceab','#30a0a0','#337587','#ff8657','#ffe67c','糖面包山','Sugarloaf'],
  ['威尼斯','Venice','#ef9bb3','#ffe0a2','#eeab9c','#c5798b','#8b5c81','#c0576d','#ffbd87','大运河','Grand Canal'],
  ['香港','Hong Kong','#393474','#ed87cd','#9b70be','#625ea7','#373772','#ab74f5','#4e86c0','维港','Victoria Harbour']
 ]
 const ink='#33283a'
 function tools(g){
  g.lineCap=g.lineJoin='round'
  function path(p,f,s=ink,w=3){
   if(typeof p==='string')p=new Path2D(p)
   if(f){g.fillStyle=f;g.fill(p)}
   if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}
  }
  function rect(x,y,w,h,f,s=null,l=2,r=0){
   if(!r&&!s){g.fillStyle=f;g.fillRect(x,y,w,h);return}
   const p=new Path2D();p.roundRect(x,y,w,h,r);path(p,f,s,l)
  }
  function oval(x,y,a,b,f,s=null,l=3,angle=0){
   const p=new Path2D();p.ellipse(x,y,a,b,angle,0,Math.PI*2);path(p,f,s,l)
  }
  const line=(d,color=ink,w=3)=>path(d,null,color,w)
  function gradient(a,b,c,d){const h=g.createLinearGradient(0,a,0,b);h.addColorStop(0,c);h.addColorStop(1,d);return h}
  function star(x,y,size,f='#ffdf5c',border=ink){
   let p=new Path2D()
   for(let i=0;i<10;i++){
    const a=-Math.PI/2+Math.PI*i/5,r=size*(i%2?.56:1);p.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))
   }
   p.closePath();path(p,f,border,Math.max(1,size/7))
  }
  return {path,rect,oval,line,gradient,star}
 }
 function landmark(g,id,x,y,z){
  const {path,rect,oval,line,star}=tools(g)
  const a=cities[id],s=a[6],p=a[5],h=a[4],cream='#fff4d0',red='#f17a71',sky=a[3]
  g.save();g.translate(x,y);g.scale(z,z)
  const box=(x,y,w,h,f)=>rect(x,y,w,h,f,p,2)
  const spire=(x,y,w,h)=>{box(x,y,w,h,cream);rect(x+w*.54,y+2,w*.42,h-2,s);line('M'+(x+w*.5)+' '+y+'v-35',p,3)}
  if(id===0){
   for(const dir of [-1,1]){line('M0 -149L'+dir*55+' 0',p,15);line('M0 -149L'+dir*55+' 0',cream,8)}
   spire(-9,-225,18,225)
   line('M0 -300V-205',p,4);line('M0 -304V-259',red,2)
   for(let [yy,r] of [[-236,10],[-181,26],[-74,39]]){
    oval(0,yy,r,r,'#e9829c',p,3)
    oval(-r*.24,yy-r*.35,r*.51,r*.31,'#ffc6c1')
    rect(-r-2,yy,r*2+4,7,'#9c6388',p,1.5,3)
    for(let k=0;k<r*2-1;k+=6)rect(-r+k,yy+2,3,2,cream)
   }
   for(let i=0;i<3;i++)box(-14,-129+14*i,28,7,red)
   path('M74 0L84 -165L123 -198L113 -79L119 0Z',s,p,3)
   line('M84 -114l26 -19M87 -144l24 -19M93 -61l12 -11',cream,3)
   path('M-100 0L-100 -145H-68L-65 0Z',s,p,2)
   path('M-93 -136H-74L-80 -117H-91Z',sky,null)
  }else if(id===1){
   path('M-270 0L-100 -167L69 0Z',s,null)
   path('M-160 -108L-100 -167L-44 -111L-85 -128L-106 -109L-126 -130Z',cream,null)
   g.translate(35,0)
   for(let i=0;i<4;i++){
    let w=82-i*10,y=-44-i*47
    box(-w*.69,y,1.38*w,40,red)
    for(let j=-2;j<=2;j++)rect(j*14-4,y+9,8,18,cream)
    path('M-'+w+' '+y+'q'+w*.74+' 1 '+w+' -38q'+w*.34+' 38 '+w+' 38q-18 14 -'+w+' 14q-'+w*.86+' 0 -'+w+' -14Z',p,p,3)
    line('M-'+w+' '+y+'q'+w+' 20 '+w*2+' 0','#ffcda9',3)
   }
   line('M0 -222v-54',p,5);for(let i=0;i<4;i++)oval(0,-234-9*i,9-i,3,p)
  }else if(id===2){
   path('M-99 0Q-24 -84 -6 -241L6 -241Q22 -85 100 0H62Q0 -94 -61 0Z',s,p,4)
   path('M-31 -81L0 -191L31 -81Z',sky,p,3)
   line('M0 -238v-31M-52 -86H52M-26 -161H26M-9 -231H9',p,8)
   line('M-42 -85l66 -56M43 -85l-66 -56M-45 -61h90',p,4)
   for(let i=0;i<4;i++)line('M-'+(3+i*4)+' '+(-221+i*16)+'h'+(6+i*8),cream,3)
  }else if(id===3||id===8){
   box(-31,-197,62,197,'#ebb670')
   for(let x=-20;x<=20;x+=10)rect(x-2,-117,4,117,p)
   box(-37,-201,74,20,cream)
   path('M-34 -203L0 -264L34 -203Z',p,p,2)
   spire(-5,-262,10,19)
   if(id===3){
    oval(0,-151,24,24,cream,p,4);line('M1 -168v17l12 5',p,4)
    oval(116,-93,83,83,null,s,5)
    for(let i=0;i<12;i++){
     let x=116+83*Math.cos(i*Math.PI/6),y=-93+83*Math.sin(i*Math.PI/6)
     line('M116 -93L'+x+' '+y,s,2);oval(x,y,7,7,p)
    }
    line('M85 0L116 -93L150 0',p,6)
   }else{
    for(let i=-1;i<=1;i++)rect(i*17-5,-170,10,33,p,null,0,5)
    for(let i=0;i<4;i++){const x=59+i*44;box(x,-58,48,58,cream);oval(x+23,-56,24,40,s,p,2);line('M'+(x+23)+' -96v-20',p,3)}
   }
  }else if(id===4||id===9){
   for(let j=-2;j<=2;j++){
    const hei=[123,194,237,155,120][j+2],x=j*65-27
    spire(x,-hei,53,hei)
    if(!j){box(x+8,-hei-27,37,28,s);line('M0 -299v44',cream,3)}
    if(id===9&&j%2===0)line('M'+x+' 0l52 -71l-52 -55l52 -68M'+x+' -180l50 55l-50 59l52 66','#8ffafa',3)
    else for(let n=0;n<4;n++)for(let k=1;k<hei/17;k++)rect(x+6+n*11,-hei+17*k-6,6,9,(j+n+k)%3===0?cream:p)
   }
  }else if(id===5){
   for(let [x,hgt] of [[-110,120],[119,150],[0,224]]){
    path('M'+(x-hgt*.76)+' 0L'+x+' -'+hgt+'L'+(x+hgt*.76)+' 0Z','#ffe2a1',s,2)
    path('M'+x+' -'+hgt+'L'+(x+hgt*.76)+' 0H'+(x-hgt*.22)+'Z','#d8874a',s,2)
    for(let j=1;j<=6;j++)rect(x-hgt*.15-j*7,-.79*hgt+j*14,8+j*2,3,'#dea464')
   }
  }else if(id===6){
   line('M-244 -52Q-32 -300 179 -52',s,11)
   for(let i=-5;i<=5;i++)rect(i*33-33,-171+i*i*3,4,146,s)
   for(let i=0;i<4;i++){
    g.save();g.translate(-110+63*i,4);g.scale(1,[.63,1,.84,.58][i])
    path('M-49 -8Q-60 -104 -109 -161Q-8 -149 43 -41L55 -8Z',cream,p,2)
    path('M-50 -8Q-6 -69 84 -96Q75 -36 34 -8Z','#efdbb4',p,2)
    g.restore()
   }
  }else{
   path('M-166 0 Q-86 -179 -27 -155 Q46 -205 170 0Z',s,null,0)
   path('M-25 -145L-14 -216L-83 -224L-80 -239H78L80 -223L17 -216L26 -145Z',cream,p,3)
   oval(0,-252,12,16,cream,p,3);line('M-6 -213l-8 55M6 -213l8 55',h,3)
  }
  g.restore()
 }
 function cloud(g,x,y,w){
  const {path}=tools(g);g.save();g.translate(x,y);g.scale(w,w)
  path('M-84 8 Q-94 -6 -57 -12 Q-51 -46 -12 -34 C3 -78 65 -47 54 -19 Q86 -24 91 8 Q25 21 -84 8Z','#ffffffbc',null)
  path('M-76 8 Q44 -8 91 8 Q13 22 -76 8Z','#ffebd3a6',null)
  g.restore()
 }
 function sky(g,id,level,w,top,bottom,cam,t){
  const a=cities[id],{rect,oval,path,line,gradient,star}=tools(g),rnd=Rooftops.random(41+id)
  rect(-2,top-2,w+4,445-top,gradient(top,a[1]==='Cairo'?380:342,a[2],a[3]))
  const sun=w*.79-cam*.006,sy=top+(366-top)*.37
  oval(sun,sy,82,82,'#fff6c53b');oval(sun,sy,62,62,'#fffecf')
  if([4,9].includes(id)){oval(sun-20,sy-17,58,55,a[2]);for(let j=0;j<60;j++)star(rnd()*w,top+rnd()*(340-top),rnd()*3+1,'#fff5df',null)}
  for(let j=0;j<8;j++){const x=((rnd()*(w+480)-cam*.09+t*4+100*(w+480))%(w+480))-230;cloud(g,x,top+(345-top)*(.12+rnd()*.72),.34+rnd()*.84)}
  // Distant buildings form the first parallax layer.
  const far=Math.floor(cam*.071/39),near=Math.floor(cam*.16/46)
  for(let i=far-1;i<far+Math.ceil(w/39)+2;i++){
   const ht=56+Rooftops.random(Math.imul(903479,i)+id)()*128
   rect(i*39-cam*.071,401-ht,42,ht,a[4],null,0,4)
  }
  const center=Math.floor(cam*.115/Math.max(900,w*1.1))
  for(let k=center-1;k<center+3;k++){
   let x=w*(w<700?.58:.59)+Math.max(900,w*1.1)*k-cam*.115
   if(x<-230||x>w+250)continue
   landmark(g,id,x,370,Math.min(1.16,(355-top)*.00255))
  }
  for(let j=0;j<4;j++){const bx=(w*.21+j*21+t*7-cam*.14+w*100)%w,by=top+(360-top)*.38+Math.sin(j)*12;line('M'+bx+' '+by+'q6 -4 10 3q5 -7 11 -3',a[6],2)}
  for(let j=near;j<near+w/46+2;j++){
   let x=j*46-cam*.16,h=24+Rooftops.random(Math.imul(j+9,314159)+id)()*64
   rect(x,387-h,47,h,a[5],null,0,3)
   if(j%3===0)rect(x+11,375-h,21,17,a[5])
   for(let m=0;m<3;m++)for(let l=0;l<h/16-1;l++)rect(x+6+m*14,394-h+l*16,6,8,(m+l+j)%4?'#ffffff44':'#fff0b0')
  }
  rect(-1,380,w+2,bottom-375,gradient(380,Math.max(bottom,605),id===5?'#ffe199':a[4],a[6]))
  for(let i=0;i<65;i++){
   const y=384+rnd()*(bottom-373);rect(((100*w+rnd()*w-cam*.29+Math.sin(t*1.6+i)*7)%w),y,12+rnd()*70,2+rnd()*4,'#ffffff63',null,0,2)
  }
  if(id!==5){
   for(let i=0;i<3;i++){
    const x=((i*426+262-cam*.23+2200+13200+t*8)%1320)-80,y=400+26*i+Math.sin(t+i)*2
    g.save();g.translate(x,y);path('M-34 0H34L25 12H-23Z',a[6],null);path('M-18 -2L0 -37V-2Z',creamColor(),null);path('M4 -29L22 -3H4Z','#fff3cd',null);g.restore()
   }
  }
 }
 function creamColor(){return '#fffdf3'}
 return {cities,tools,landmark,sky,cloud,ink}
})()
if(typeof module!=='undefined')module.exports=Towns
