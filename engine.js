'use strict';
const Engine=(()=>{
 // Coordinates are relative to the center of the plate, which has radius 232.
 function layout(seed,id){
  const r=Art.rand(seed+71*id)
  const angle=(r()-.5)*[.66,4,6,1.8,6][id]
  return {angle,x:(r()-.5)*[37,18,23,11,32][id],y:(r()-.5)*[31,18,26,10,25][id]}
 }
 function draw(c,seed,id,mask=false){
  const t=layout(seed,id)
  c.save();c.translate(t.x,t.y);c.rotate(t.angle)
  if(id===3)c.scale(.94,.94)
  Art.pastry(c,id,seed,mask);c.restore()
 }
 function normal(a,b){
  let x=b.y-a.y,y=a.x-b.x,len=Math.hypot(x,y)
  if(len<8)return null
  if(x<0||(x===0&&y<0))len=-len
  return {x:x/len,y:y/len,d:(x*a.x+y*a.y)/len}
 }
 // Alpha-weighted coverage of a rasterized vector mask. Integrate the boundary
 // pixels across one sample width to reduce quantization on axis-aligned cuts.
 function coverage(mask,n){
  const size=mask.width,alpha=mask.data,scale=size/500
  let sum=0,share=0,base=.5*size
  for(let j=0,i=3;j<size;j++){
    const y=(j+.5-base)*n.y-scale*n.d
    for(let k=0;k<size;k++,i+=4){
      if(!alpha[i])continue
      sum+=alpha[i]
      const f=.5-((k+.5-base)*n.x+y)
      if(f>0)share+=alpha[i]*Math.min(1,f)
    }
  }
  return share/sum
 }
 function points(ratio){return Math.max(0,100-200*Math.abs(.5-ratio))}
 return {layout,draw,normal,coverage,points}
})()
if(typeof module!=='undefined')module.exports=Engine
