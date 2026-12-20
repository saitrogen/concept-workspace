// Temporary camera map. Each sheet has four 768 × 512 panels.
const sheets=['./images/shots.png','./images/angles.png','./images/views.png'].map(src=>{
 const img=new Image()
 img.src=src
 return img
})
export function createPreview(canvas){
const ctx=canvas.getContext('2d',{willReadFrequently:true})
const buffer=document.createElement('canvas')
const brush=buffer.getContext('2d',{willReadFrequently:true})

function drawPreview(shot,angle,light,style){
 let sheet=0, panel=shot, x=4, y=4, w=756
 if(angle!==5){
  if(shot<2){
   sheet=1
   panel=angle===4?0:2
   if(shot===0){
    w=angle===4?363:390
    x=angle===4?180:190
    y=angle===4?54:23
   }
  }else{
   sheet=2
   panel=shot-2+(angle===4?0:2)
  }
 }
 ctx.save()
 ctx.filter=['contrast(0.91) brightness(1.06)','sepia(.45) saturate(1.55) contrast(1.1)','contrast(1.35) brightness(.72)'][light-7]
 ctx.drawImage(sheets[sheet],panel%2*768+x,Math.floor(panel/2)*512+y,w,w*2/3,0,0,768,512)
 ctx.restore()
 if(light!==7){
  const warm=light===8
  const cx=warm?745:[630,530,454,427][shot]
  const cy=warm?115:[103,104,60,angle===5?277:298][shot]
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,warm?780:[420,340,245,172][shot])
  glow.addColorStop(0,warm?'#ffcf78b0':'#fffcecfa')
  glow.addColorStop(.34,warm?'#ff9c354f':'#ffe5af66')
  glow.addColorStop(1,warm?'#fe731516':'#ffedbc00')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,768,512)
 }
 if(style===12){
  buffer.width=126
  buffer.height=84
  brush.drawImage(canvas,0,0,126,84)
  const pixels=brush.getImageData(0,0,126,84)
  for(let i=0;i<pixels.data.length;i+=4)
   for(let j=i;j<i+3;j++)pixels.data[j]=Math.round(pixels.data[j]/32)*32
  brush.putImageData(pixels,0,0)
  ctx.save()
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(buffer,0,0,768,512)
  ctx.restore()
 }
 if(style===11)watercolor()
 if(style===13)facets(shot)
}

// Seeded grain keeps the paper and triangle boundaries stable across light changes.
function randomSequence(){
 let seed=273
 return ()=> (seed=seed*16807%2147483647)/2147483647
}
function watercolor(){
 const random=randomSequence()
 buffer.width=384
 buffer.height=256
 brush.filter='blur(1.15px) saturate(1.6)'
 brush.drawImage(canvas,0,0,384,256)
 const soft=brush.getImageData(0,0,384,256).data
 const image=ctx.getImageData(0,0,768,512)
 const data=image.data
 for(let y=0;y<512;y++)for(let x=0;x<768;x++){
  const i=(y*768+x)*4
  const j=4*((y>>1)*384+(x>>1))
  const edge=j>1540&&j<soft.length-1540?
    Math.abs(soft[j-4]-soft[j+4])+Math.abs(soft[j-1536]-soft[j+1536]):0
  const grain=random()*31-15-Math.min(edge*.68,72)
  for(let c=0;c<3;c++){
   const wash=soft[j+c]
   const pigment=Math.round(wash/38)*38
   data[i+c]=.56*pigment+.16*wash+.28*data[i+c]+grain+43-3*c
  }
 }
 ctx.putImageData(image,0,0)
}
function facets(shot){
 const random=randomSequence()
 const pixels=ctx.getImageData(0,0,768,512).data
 const step=[21,13,9,8][shot]
 function triangle(a,b,c){
  const x=Math.min(767,Math.max(0,Math.floor((a[0]+b[0]+c[0])/3)))
  const y=Math.min(511,Math.max(0,Math.floor((a[1]+b[1]+c[1])/3)))
  const i=4*(768*y+x)
  const shade=Math.round(20*random()-10)
  ctx.fillStyle=ctx.strokeStyle=`rgb(${pixels[i]+shade},${pixels[i+1]+shade},${pixels[i+2]+shade})`
  ctx.beginPath()
  ctx.moveTo(...a)
  ctx.lineTo(...b)
  ctx.lineTo(...c)
  ctx.closePath()
  ctx.stroke()
  ctx.fill()
 }
 let last
 for(let y=-step;y<512+2*step;y+=step){
  const row=[]
  for(let x=-step;x<768+2*step;x+=step){
   const n=row.length
   row.push([x+(random()-.5)*step*.65,y+(random()-.5)*step*.65])
   if(last&&n){
    triangle(last[n-1],last[n],row[n])
    triangle(last[n-1],row[n-1],row[n])
   }
  }
  last=row
 }
}

return {drawPreview,loaded:Promise.all(sheets.map(img=>img.decode()))}
}
