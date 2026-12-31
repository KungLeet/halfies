'use strict';
// One deterministic deck for each challenge. Keep v1's exact first five layouts.
const Modes=(()=>{
 const keys=['classic','orders','spin','bombs','rush','survival']
 const length=k=>k==='rush'||k==='survival'?Infinity:5
 const duration=30000
 function dish(k,seed,i){
  const original=k==='classic',block=Math.floor(i/5)
  const roll=Art.rand(seed+104729*block+847*keys.indexOf(k)+2027)
  const deck=[0,1,2,3,4]
  if(!original)for(let j=4;j>0;j--){const n=Math.floor(roll()*(j+1));[deck[n],deck[j]]=[deck[j],deck[n]]}
  const s=original?seed:(seed+2654435761*(i+1))>>>0
  const random=Art.rand(s+14391)
  let goal=50,speed=0,count=0,tolerance=0
  if(k==='orders'){
   const share=[35,30,25,20,15][i]+Math.floor(random()*5)-2
   goal=(seed+i)%2?share:100-share
  }
  if(k==='spin')speed=[1.1,1.55,2.05,2.6,3.25][i]
  if(k==='bombs')count=i+2
  if(k==='survival'){
   tolerance=Math.max(3,12-Math.floor(i/2))
   if(i>=3)count=Math.min(5,1+Math.floor((i-3)/3))
   if(i>=6)speed=Math.min(3,.8+(i-6)*.16)
  }
  return {id:deck[i%5],seed:s,goal,speed:speed*(i%2?-1:1),count,tolerance,phase:random()*2*Math.PI}
 }
 // Artwork is cached without a transform. Move the cut into that coordinate
 // system, so scoring uses the exact pose visible at the time of release.
 function pose(d,elapsed){
  if(!d.speed)return {a:0,x:0,y:0,z:1}
  const a=d.speed*elapsed*.001
  return {a:-.77*a,x:56*Math.cos(a+d.phase),y:45*Math.sin(a+d.phase),z:.73}
 }
 function local(n,p){
  const cos=Math.cos(p.a),sin=Math.sin(p.a)
  return {x:cos*n.x+sin*n.y,y:-sin*n.x+cos*n.y,d:(n.d-p.x*n.x-p.y*n.y)/p.z}
 }
 const distance=(b,n)=>Math.abs(b.x*n.x+b.y*n.y-n.d)
 function bombs(d,mask){
  if(!d.count)return []
  const rand=Art.rand(d.seed+367)
  // Protect a solution by finding a median in a seeded direction. A histogram
  // avoids re-scanning the full mask during play.
  const a=rand()*Math.PI,cos=Math.cos(a),sin=Math.sin(a)
  const size=mask.width,m=mask.data,scale=500/size,hist=new Float64Array(801)
  let sum=0
  for(let j=0,n=3;j<size;j++){
   const y=(j+.5-size/2)*scale*sin
   for(let i=0;i<size;i++,n+=4)if(m[n]){
    hist[Math.round((i+.5-size/2)*scale*cos+y)+400]+=m[n]
    sum+=m[n]
   }
  }
  let mid=0
  for(sum/=2;sum>hist[mid];mid++)sum-=hist[mid]
  const safe={x:cos,y:sin,d:mid-400},array=[]
  const inside=(x,y)=>m[(Math.floor(y/scale+size/2)*size+Math.floor(x/scale+size/2))*4+3]>150
  for(let j=0;j<1800&&array.length<d.count;j++){
   const x=rand()*284-142,y=rand()*284-142,r=20+(j<500?4:0)
   const b={x,y,r}
   if(!inside(x,y)||distance(b,safe)<r+9||Math.hypot(x,y)>148)continue
   if(j<230&&(!inside(x-12,y)||!inside(x+12,y)||!inside(x,y-12)||!inside(x,y+12)))continue
   if(array.some(p=>Math.hypot(x-p.x,y-p.y)<r+p.r+10))continue
   array.push(b)
  }
  return array
 }
 function result(k,d,ratio,hit,run){
  const error=Math.abs(100*ratio-d.goal)
  const points=hit?0:Math.max(0,100-(k==='orders'?3:2)*error)
  const pass=!hit&&error<=d.tolerance+1e-7
  const combo=points>=90?run+1:0
  const bonus=k==='rush'?Math.min(5,Math.max(0,combo-1))*10:0
  return {points,error,pass,combo,bonus,earned:Math.round(points)+bonus}
 }
 function total(k,records){
  if(k==='survival')return records.filter(r=>r.pass).length
  if(k==='rush')return records.reduce((sum,r)=>sum+r.earned,0)
  return records.length?Number((records.reduce((s,r)=>s+r.points,0)/records.length).toFixed(1)):0
 }
 return {keys,length,dish,duration,pose,local,distance,bombs,result,total}
})()
if(typeof module!=='undefined')module.exports=Modes
