// One small world and one pinhole camera for every film scene. A move changes only the camera.
// World units are metres: x right, y up, z forward from the starting camera.
import {PU, INK, rect, text, clamp, lerp, prog, inout} from '../kit.js'
export {PU, INK, rect, text, clamp, lerp, prog, inout}

export const WARM='#ffb454', WARM_L='#ffd99a', NIGHT='#241c4f'
export const CX=200, CY=128, F=300
export const PERSON={x:0,z:6}, LAMP={x:-1.2,z:3.6,top:1.92}, TOWER={x:3.6,z:30,top:17}
export const BASE={x:0,y:1.55,z:0,yaw:0,pitch:0,roll:0,f:F}
export const cam=o=>({...BASE,...o})
const R=Math.PI/180, n1=v=>Math.round(v*10)/10

/* ---------- camera ---------- */
export function view(c,{lite=false,crop=[0,400]}={}){
  const sy=Math.sin(c.yaw*R), cy=Math.cos(c.yaw*R), sp=Math.sin(c.pitch*R), cp=Math.cos(c.pitch*R)
  const rot=(dx,dy,dz)=>{const x=dx*cy-dz*sy, z=dx*sy+dz*cy;return [x, dy*cp-z*sp, dy*sp+z*cp]}
  const to=p=>rot(p[0]-c.x,p[1]-c.y,p[2]-c.z)
  const scr=q=>[CX+c.f*q[0]/q[2], CY-c.f*q[1]/q[2]]
  const box=[crop[0]-14,crop[1]+14,-18,268]
  return {c, lite, box, rot, to, scr, pt:p=>{const q=to(p);return q[2]>.12?[...scr(q),q[2]]:null}, depth:p=>to(p)[2]}
}
const NEAR=.12
function clip(cs){
  const o=[]
  for(let i=0;i<cs.length;i++){
    const a=cs[i], b=cs[(i+1)%cs.length], ia=a[2]>NEAR, ib=b[2]>NEAR
    if(ia)o.push(a)
    if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),NEAR])}
  }
  return o
}
const path=pts=>'M'+pts.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z'
const seen=(V,pts,m=0)=>{const [x0,x1,y0,y1]=V.box;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of pts){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return b+m>x0&&a-m<x1&&d+m>y0&&c-m<y1}
// Path data for one world polygon, or nothing when it is out of the picture.
const shapeD=(V,pts)=>{const k=clip(pts.map(V.to));if(k.length<3)return '';const q=k.map(V.scr);return seen(V,q)?path(q):''}
const poly=(V,pts,fill,a='')=>{const d=shapeD(V,pts);return d?`<path d="${d}" fill="${fill}" ${a}/>`:''}
const many=(d,fill,a='')=>d?`<path d="${d}" fill="${fill}" ${a}/>`:''
function hull(pts){
  pts=[...pts].sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
  const half=s=>{const h=[];for(const p of s){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p)}h.pop();return h}
  return half(pts).concat(half([...pts].reverse()))
}
// A round limb between two world points: one thick line with round ends.
function limb(V,a,b,ra,rb,fill){
  const p=V.pt(a), q=V.pt(b); if(!p||!q)return ''
  const w=V.c.f*(ra/p[2]+rb/q[2])
  return seen(V,[p,q],w/2)?`<path d="M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}" stroke="${fill}" stroke-width="${n1(w)}" stroke-linecap="round"/>`:''
}
const ball=(V,p,r,fill,a='')=>{const q=V.pt(p);if(!q)return '';const rr=V.c.f*r/q[2];return seen(V,[q],rr)?`<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(rr)}" fill="${fill}" ${a}/>`:''}
const disc=(x,z,r,y=.004)=>Array.from({length:10},(_,i)=>[x+r*Math.cos(i*Math.PI/5),y,z+r*Math.sin(i*Math.PI/5)])

/* ---------- person: built from rounded parts, so a moving camera sees a new side ---------- */
function figure(V,who,flat){
  const {x,z,turn=28,coat='#e4dbff',coat2='#bca7fa',hair='#1e1638',scarf=WARM,wave=false}=who
  const s=Math.sin(turn*R), c=Math.cos(turn*R)
  // local: lx to the person's side, ly up, lz the way the face points (toward the first camera)
  const W=(lx,ly,lz=0)=>[x+lx*c-lz*s, ly, z-lx*s-lz*c]
  const col=v=>flat||v
  const parts=[]
  const add=(at,svg,bias=0)=>parts.push([V.depth(at)+bias,svg])
  const leg=(hip,knee,ankle,toe,fill)=>{
    add(knee,limb(V,hip,knee,.092,.064,col(fill))+limb(V,knee,ankle,.064,.045,col(fill))+limb(V,ankle,toe,.06,.042,col(hair)),.05)
  }
  leg(W(-.095,.9),W(-.11,.5,.0),W(-.12,.08,-.01),W(-.14,.04,.14),'#19123a')
  leg(W(.09,.9),W(.15,.5,.09),W(.19,.08,.03),W(.27,.04,.17),'#241a4d')
  const ell=(cx,y,rx,rz,cz=0)=>Array.from({length:10},(_,i)=>V.pt(W(cx+rx*Math.cos(i*Math.PI/5),y,cz+rz*Math.sin(i*Math.PI/5)))).filter(Boolean)
  const shape=(pts,fill)=>pts.length>2?`<path d="${path(hull(pts))}" fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round"/>`:''
  const sh=[...ell(0,1.4,.215,.115),...ell(0,1.47,.1,.08)], waist=ell(.025,1.04,.14,.1)
  add(W(.02,1.05),shape([...waist,...ell(.035,.68,.235,.16)],col(coat2))+shape([...sh,...ell(.01,1.22,.185,.125),...waist],col(coat)))
  // arms: one hand rests on the bag strap, the other hangs easy or waves
  const arm=(a,b,d,fill)=>add(b,limb(V,a,b,.066,.048,col(fill))+limb(V,b,d,.048,.033,col(fill))+ball(V,d,.042,col('#e8bfc4')),-.02)
  arm(W(-.19,1.39),W(-.3,1.14,-.02),W(-.14,1.13,.14),'#cbbaff')
  if(wave)arm(W(.19,1.39),W(.38,1.32,.04),W(.44,1.62,.08),'#cbbaff')
  else arm(W(.19,1.39),W(.27,1.1,-.03),W(.3,.83,.03),'#cbbaff')
  add(W(.2,.95,-.08),limb(V,W(.2,1.0,-.06),W(.23,.86,-.06),.085,.11,col('#211a47'))+limb(V,W(-.12,1.42,.11),W(.17,1.02,.08),.016,.016,col('#211a47')),-.03)
  // neck, scarf, head, hair
  add(W(0,1.5,.02),limb(V,W(0,1.42),W(.005,1.55,.01),.047,.044,col('#d9aab6'))+limb(V,W(-.085,1.475,.04),W(.085,1.46,.05),.052,.055,col(scarf))+limb(V,W(.06,1.45,.11),W(.11,1.19,.15),.042,.03,col(scarf)),-.1)
  add(W(.012,1.625,.015),ball(V,W(.012,1.625,.015),.108,col('#eec5c6')),-.11)
  add(W(.0,1.66,-.045),ball(V,W(.0,1.655,-.04),.118,col(hair))+ball(V,W(-.02,1.6,-.1),.085,col(hair))+ball(V,W(-.05,1.73,-.09),.062,col(hair)),-.11)
  add(W(.04,1.7,.05),limb(V,W(-.075,1.7,.055),W(.085,1.69,.06),.05,.028,col(hair)),-.13)
  parts.sort((a,b)=>b[0]-a[0])
  return parts.map(p=>p[1]).join('')
}
export function person(V,who=PERSON){
  if(V.depth([who.x,1,who.z])<.4)return ''
  const shadow=V.lite?'':poly(V,disc(who.x+.45,who.z+.25,.55).map(p=>[p[0],p[1],who.z+(p[2]-who.z)*.45]),'#1b1340','opacity=".38"')
  return shadow+`<g data-person>${figure(V,who)}</g>`
}
export const personFlat=(V,who=PERSON,fill='#fff')=>figure(V,who,fill)

/* ---------- things ---------- */
export function lamp(V,l=LAMP,flat){
  if(V.depth([l.x,1.5,l.z])<.25)return ''
  const t=l.top, col=v=>flat||v
  const glow=flat?'':ball(V,[l.x,t,l.z],.42,WARM,'opacity=".13"')+ball(V,[l.x,t,l.z],.25,WARM,'opacity=".2"')
  // a tapered slab that faces the camera: heights h0, h1 and half widths w0, w1
  const q=V.pt([l.x,t,l.z]), k=V.c.f/q[2]
  const slab=(h0,w0,h1,w1,fill)=>{const a=V.pt([l.x,h0,l.z]), b=V.pt([l.x,h1,l.z]);return a&&b&&seen(V,[a,b],w0*k+w1*k)?`<path d="${path([[a[0]-w0*k,a[1]],[a[0]+w0*k,a[1]],[b[0]+w1*k,b[1]],[b[0]-w1*k,b[1]]])}" fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round"/>`:''}
  return glow+slab(0,.11,.2,.055,col('#1d1742'))+limb(V,[l.x,.2,l.z],[l.x,t-.16,l.z],.042,.03,col('#1d1742'))+slab(t-.18,.04,t-.13,.085,col('#1d1742'))
    +slab(t-.13,.075,t+.12,.125,col(WARM))+(flat?'':slab(t-.09,.03,t+.07,.055,'#fff0cf'))+slab(t+.12,.17,t+.24,.03,col('#1d1742'))+ball(V,[l.x,t+.25,l.z],.03,col('#1d1742'))
}
function tree(V,x,z,h,shade){
  return (V.lite?'':poly(V,disc(x+.5,z,.8),'#1b1340','opacity=".22"'))+limb(V,[x,0,z],[x,h*.6,z],.11,.07,'#2a2056')
    +ball(V,[x,h*.72,z],h*.22,shade)+ball(V,[x-h*.13,h*.6,z+.05],h*.16,shade)+ball(V,[x+h*.14,h*.62,z-.05],h*.17,shade)+(V.lite?'':ball(V,[x+.03,h*.9,z],h*.14,shade))
}
// A box drawn as its visible side faces.
function box(V,x,z,w,d,y0,y1,front,side){
  const a=[x-w/2,z-d/2], b=[x+w/2,z-d/2], e=[x+w/2,z+d/2], g=[x-w/2,z+d/2], c=V.c
  const face=(p,q,show,fill)=>show?poly(V,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],fill,`stroke="${fill}" stroke-width=".6"`):''
  const top=c.y>y1?poly(V,[[a[0],y1,a[1]],[b[0],y1,b[1]],[e[0],y1,e[1]],[g[0],y1,g[1]]],'#8d7bd6'):''
  return face(a,b,c.z<a[1],front)+face(g,e,c.z>e[1],front)+face(a,g,c.x<a[0],side)+face(b,e,c.x>b[0],side)+top
}
function tower(V){
  const {x,z,top}=TOWER
  let s=box(V,x,z,3,3,0,top-3,'#5a46a8','#44338c')
  s+=box(V,x,z,3.5,3.5,top-3,top-2.5,'#6d58bd','#55429f')+box(V,x,z,2.4,2.4,top-2.5,top,'#5a46a8','#44338c')
  const tip=[x,top+2.6,z], e=1.35
  const fs=[[[-e,-e],[e,-e]],[[e,-e],[e,e]],[[e,e],[-e,e]],[[-e,e],[-e,-e]]].map(([p,q],i)=>({p,q,i,d:V.depth([x+(p[0]+q[0])/2,top,z+(p[1]+q[1])/2])})).sort((a,b)=>b.d-a.d)
  for(const f of fs)s+=poly(V,[[x+f.p[0],top,z+f.p[1]],[x+f.q[0],top,z+f.q[1]],tip],f.i%2?'#3a2a7a':'#4b3897')
  if(V.c.z<z-1.5)s+=ball(V,[x,top-1.25,z-1.25],.75,WARM,'opacity=".25"')+ball(V,[x,top-1.25,z-1.25],.5,WARM_L)+limb(V,[x,top-1.25,z-1.27],[x,top-.95,z-1.27],.05,.04,NIGHT)+limb(V,[x,top-1.25,z-1.27],[x+.25,top-1.32,z-1.27],.05,.04,NIGHT)
  for(const wy of V.lite?[]:[3,5.6,8.2])for(const wx of [-.65,.65])s+=V.c.z<z-1.5?poly(V,[[x+wx-.25,wy,z-1.52],[x+wx+.25,wy,z-1.52],[x+wx+.25,wy+1.1,z-1.52],[x+wx-.25,wy+1.1,z-1.52]],wy===5.6&&wx>0?WARM:'#33257a'):''
  return s
}
function bench(V){
  const z=6.6, x=2.45
  return (V.lite?'':poly(V,disc(x+.3,z,.75),'#1b1340','opacity=".25"'))+box(V,x-.55,z,.09,.4,0,.45,'#1d1742','#1d1742')+box(V,x+.55,z,.09,.4,0,.45,'#1d1742','#1d1742')
    +box(V,x,z,1.4,.46,.43,.51,'#6b52c4','#513ca5')+box(V,x,z+.24,1.4,.07,.6,.95,'#6b52c4','#513ca5')
}
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)}
const at=(az,r,y)=>[Math.sin(az*R)*r, y, 6+Math.cos(az*R)*r]
function mountains(V){
  let s=''
  for(const [r,n,h0,h1,w,fill,cap,k] of [[300,26,26,52,15,'#9c7fc9','#e3bdd9',0],[240,30,10,24,13,'#7a62b8',null,50]]){
    for(let i=0;i<n;i++){
      const az=i*360/n+rnd(i+k)*7, h=h0+(h1-h0)*rnd(i*3+k+1), m=w*(.8+rnd(i+k+9)*.5)
      if(V.depth(at(az,r,h))<r*.25)continue
      s+=poly(V,[at(az-m,r,-1),at(az-m*.3,r,h*.72),at(az,r,h),at(az+m*.42,r,h*.6),at(az+m,r,-1)],fill)
      if(cap&&!V.lite)s+=poly(V,[at(az-m*.16,r-1,h*.85),at(az,r-1,h),at(az+m*.2,r-1,h*.82),at(az+m*.06,r-1,h*.86),at(az-m*.02,r-1,h*.79)],cap)
    }
  }
  return s
}
function skyline(V){
  const walls=['',''];let lit=''
  for(let i=0;i<64;i++){
    const az=i*5.625+rnd(i+200)*3, r=62+rnd(i+300)*14, h=2.6+rnd(i+400)*rnd(i+401)*8, w=2.3+rnd(i+500)*1.6
    if(Math.abs(((az+540)%360)-180)<4.5||V.depth(at(az,r,2))<8)continue
    const d=shapeD(V,[at(az-w,r,0),at(az+w,r,0),at(az+w,r,h),at(az-w,r,h)])
    if(!d)continue
    walls[i%2]+=d
    if(!V.lite)for(let j=0;j<3;j++)if(rnd(i*7+j+600)>.62){const a=az-w+w*.5*(j+.4), y=.8+rnd(i*5+j)*(h-1.8)
      lit+=shapeD(V,[at(a,r-.3,y),at(a+w*.28,r-.3,y),at(a+w*.28,r-.3,y+.55),at(a,r-.3,y+.55)])}
  }
  return many(walls[0],'#4f3c94')+many(walls[1],'#58449f')+many(lit,WARM_L,'opacity=".85"')
}
// Sky, far things and ground: everything that sits behind the near objects.
function backdrop(V){
  const c=V.c, yAt=e=>CY-c.f*Math.tan((e-c.pitch)*R)
  const hz=yAt(0)
  const band=(e,fill)=>{const y=e>c.pitch+80?-200:yAt(e);return `<rect x="-90" y="${n1(y)}" width="580" height="${n1(Math.max(0,hz-y)+1)}" fill="${fill}"/>`}
  let s=rect(-90,-90,580,430,0,'#31246b')
  ;[[34,'#3b2c7a'],[25,'#493589'],[18,'#5b4298'],[12.5,'#7a54a4'],[8,'#a66aa6'],[4.6,'#d5849b'],[2.2,'#f3a78a']].forEach(([e,f])=>s+=band(e,f))
  const sky=(az,el)=>{const q=V.rot(Math.sin(az*R)*Math.cos(el*R),Math.sin(el*R),Math.cos(az*R)*Math.cos(el*R));return q[2]>.3?V.scr(q):null}
  for(let i=0;i<(V.lite?0:60);i++){const p=sky(rnd(i)*360-180, 13+rnd(i+70)*30);if(p&&seen(V,[p]))s+=`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="${n1((.5+rnd(i+9))*Math.sqrt(c.f/F))}" fill="#fff" opacity="${(.35+rnd(i+5)*.5).toFixed(2)}"/>`}
  const sun=sky(-13,7.5)
  if(sun&&seen(V,[sun],60)){const r=c.f/F;s+=[[26,.14],[18,.25],[11,1]].map(([a,o])=>`<circle cx="${n1(sun[0])}" cy="${n1(sun[1])}" r="${n1(a*r)}" fill="${o<1?WARM:WARM_L}" opacity="${o}"/>`).join('')}
  for(const [az,el,w] of [[9,15,6],[-27,19,5],[34,11,7],[62,17,5],[88,12,6],[-60,13,7]]){const a=sky(az-w,el), b=sky(az+w,el);if(a&&b&&!V.lite&&seen(V,[a,b]))s+=`<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}" stroke="#e7a3b4" stroke-width="${n1(4*c.f/F)}" stroke-linecap="round" opacity=".5"/>`}
  s+=`<rect x="-90" y="${n1(hz)}" width="580" height="${n1(Math.max(0,400-hz))}" fill="#3d2f80"/>`
  s+=mountains(V)+skyline(V)
  // the path, its stones and a small square around the person
  s+=poly(V,[[-1.25,0,-30],[1.25,0,-30],[1.25,0,28.5],[-1.25,0,28.5]],'#9d88d2')
  for(const x of [-1.25,1.17])s+=poly(V,[[x,.002,-30],[x+.08,.002,-30],[x+.08,.002,28.5],[x,.002,28.5]],'#d9cbf2')
  if(!V.lite){
    let stones='', beds=''
    for(let z=-14.6;z<24;z+=1.4)stones+=shapeD(V,[[-1.17,.003,z],[1.17,.003,z],[1.17,.003,z+.07],[-1.17,.003,z+.07]])
    for(const [x,z,r] of [[-2.9,2.6,.55],[2.7,3.2,.4],[-3.6,8,.8],[3.9,11,.9],[-2.4,14,.6],[5.2,5.5,.7],[-5,3.5,.9],[4.4,-1,.8],[-3.5,-3,1]])beds+=shapeD(V,disc(x,z,r))
    s+=many(stones,'#7f69bb')+many(beds,'#5a48a3')
  }
  s+=poly(V,disc(LAMP.x,LAMP.z,.85,.006),WARM,'opacity=".16"')+poly(V,disc(LAMP.x,LAMP.z,.45,.007),WARM,'opacity=".18"')
  return s
}
function items(V,o){
  const list=[]
  const add=(x,y,z,draw)=>{const d=V.depth([x,y,z]);if(d>.25)list.push({d,svg:draw()})}
  add(TOWER.x,4,TOWER.z,()=>tower(V))
  for(const [x,z] of [[-1.9,11],[-1.9,18],[-1.9,25],[1.9,14.5],[1.9,21.5]])add(x,1,z,()=>lamp(V,{x,z,top:1.92}))
  for(const [x,z,h,c] of [[4.2,9,3.6,'#33276f'],[-4.3,12,4.2,'#3b2d7d'],[5,17,4,'#3b2d7d'],[-4,20,3.8,'#43348a'],[-6,7,4.4,'#2f2367'],[7,3,4,'#2f2367'],[-7,-2,4.5,'#2f2367'],[9,11,4.6,'#3b2d7d'],[-10,15,5,'#43348a']])add(x,1.6,z,()=>tree(V,x,z,h,c))
  add(2.45,.5,6.6,()=>bench(V))
  add(LAMP.x,1,LAMP.z,()=>lamp(V))
  add(PERSON.x,1,PERSON.z,()=>person(V))
  if(o.friend)add(o.friend.x,1,o.friend.z,()=>person(V,o.friend))
  return list.sort((a,b)=>b.d-a.d)
}
// Lens blur without filters: a few shifted copies with a soft edge. r is a radius in picture units.
const edge=(svg,r)=>svg.replace(/<(path|circle|rect) (?![^>]*stroke)([^>]*?)fill="(#[0-9a-f]+)"/g,(m,el,a,c)=>`<${el} ${a}fill="${c}" stroke="${c}" stroke-width="${n1(r*.8)}" stroke-opacity=".3"`)
function soft(svg,r,solid){
  if(r<.6||!svg)return svg
  // the far background: one full copy and one shifted half copy
  if(solid)return `<g>${svg}</g><g transform="translate(${n1(r*.9)} ${n1(r*.3)})" opacity=".5">${svg}</g>`
  const e=edge(svg,r), n=svg.length>5000?2:svg.length>3000?4:6
  return Array.from({length:n},(_,i)=>`<g transform="translate(${n1(Math.cos(i*6.283/n)*r*.7)} ${n1(Math.sin(i*6.283/n)*r*.6)})" opacity="${n===2?.45:n===4?.3:.22}">${e}</g>`).join('')
}
export function world(c,o={}){
  const V=view(c,o), r=d=>o.blur?o.blur(d):0
  const back=r(14), L=back<.6?V:view(c,{...o,lite:true})
  let s=soft(backdrop(L),back,true), far='', farR=0
  for(const i of items(V,o)){
    const k=r(i.d)
    // far blurred things share one group; near ones keep their own blur
    if(k>=.6&&i.d>7){far+=items(L,o).find(j=>j.d===i.d)?.svg||'';farR=Math.max(farR,k);continue}
    if(far){s+=soft(far,farR);far=''}
    s+=soft(i.svg,k)
  }
  s+=soft(far,farR)
  return c.roll?`<g transform="rotate(${n1(c.roll)} ${CX} ${CY})">${s}</g>`:s
}

/* ---------- marks on top of the picture ---------- */
export const tag=(x,y,s,a='middle',size=20)=>{const w=s.length*size*.54+18, l=a==='middle'?x-w/2:a==='end'?x-w:x;return rect(n1(l),n1(y-size-4),n1(w),size+12,7,'#fff')+text(n1(l+w/2),n1(y+2),s,size,INK,'text-anchor="middle" font-weight="750"')}
export function arrow(a,b,col='#fff',w=4){
  const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy);if(L<3)return ''
  const ux=dx/L, uy=dy/L, h=Math.min(11,L*.7), base=[b[0]-ux*h,b[1]-uy*h]
  const d=`M${n1(a[0])} ${n1(a[1])}L${n1(base[0])} ${n1(base[1])}`
  const head=`M${n1(b[0])} ${n1(b[1])}L${n1(base[0]-uy*h*.6)} ${n1(base[1]+ux*h*.6)}L${n1(base[0]+uy*h*.6)} ${n1(base[1]-ux*h*.6)}Z`
  return `<path d="${d}" stroke="${INK}" stroke-width="${w+3}" stroke-linecap="round" fill="none"/><path d="${head}" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="${head}" fill="${col}"/>`
}
// Where the start picture had the person and the near lamp.
export const ghost=(c,who=true,l=true)=>{const V=view(c,{lite:true});return `<g opacity=".34">${l?lamp(V,LAMP,'#fff'):''}${who?personFlat(V):''}</g>`}
export const where=(c,p)=>view(c).pt(p)

/* ---------- the small map: where the camera is and which way it looks ---------- */
export function map(c0,c,{side=false,path:trail=[],label=side?'side view':'top view',x=254,y=6,w=140,h=110,focus}={}){
  // side view: z runs right, height runs up. top view: x runs right, z runs up.
  const P=side?p=>[p.z,p.y||0]:p=>[p.x,p.z]
  const pts=[c0,c,...trail].map(P).concat([P({x:PERSON.x,z:PERSON.z,y:0}),P({x:LAMP.x,z:LAMP.z,y:LAMP.top}),P({x:0,z:PERSON.z,y:1.8})])
  if(side)pts.push([c0.z,0])
  const lo=[0,1].map(i=>Math.min(...pts.map(p=>p[i]))), hi=[0,1].map(i=>Math.max(...pts.map(p=>p[i])))
  const iw=w-30, ih=h-42, k=Math.min(iw/Math.max(hi[0]-lo[0],3),ih/Math.max(hi[1]-lo[1],3))
  const M=p=>{const q=P(p);return [x+w/2+(q[0]-(lo[0]+hi[0])/2)*k, y+22+(h-22)/2-(q[1]-(lo[1]+hi[1])/2)*k]}
  const camera=(cc,now)=>{
    const [px,py]=M(cc), half=Math.atan((side?125:200)/cc.f)/R, dir=side?-cc.pitch:cc.yaw-90, L=Math.max(32,Math.min(58,Math.hypot(PERSON.x-cc.x,PERSON.z-cc.z)*k))
    const e=a=>n1(px+Math.cos(a*R)*L)+' '+n1(py+Math.sin(a*R)*L)
    const wedge=`<path d="M${n1(px)} ${n1(py)}L${e(dir-half)}L${e(dir+half)}Z" fill="${now?WARM:'none'}" fill-opacity=".3" stroke="${now?WARM:'#b9b2e6'}" stroke-width="1.2" ${now?'':'stroke-dasharray="3 3"'}/>`
    const body=`<g transform="translate(${n1(px)} ${n1(py)}) rotate(${n1(dir)})" ${now?'':'opacity=".55"'}><rect x="-12" y="-6.5" width="13" height="13" rx="2.5" fill="#fff"/><path d="M0 -3.5L8 -7V7L0 3.5Z" fill="#fff"/></g>`
    return wedge+body
  }
  const who=M({x:PERSON.x,z:PERSON.z,y:side?.9:0}), lp=M({x:LAMP.x,z:LAMP.z,y:side?LAMP.top:0})
  let s=rect(x,y,w,h,10,INK,'opacity=".92"')+text(x+10,y+20,label,17,'#fff','font-weight="650"')
  if(side){const g=M({z:0,y:0})[1];s+=`<path d="M${x+7} ${n1(g)}H${x+w-7}" stroke="#6f679f" stroke-width="2"/><path d="M${n1(who[0])} ${n1(g)}V${n1(M({z:PERSON.z,y:1.72})[1]+4)}" stroke="#a78bfa" stroke-width="5" stroke-linecap="round"/><circle cx="${n1(who[0])}" cy="${n1(M({z:PERSON.z,y:1.72})[1])}" r="4.5" fill="#a78bfa"/>`}
  else s+=`<circle cx="${n1(who[0])}" cy="${n1(who[1])}" r="6" fill="#a78bfa" stroke="#fff" stroke-width="1.5"/><circle cx="${n1(lp[0])}" cy="${n1(lp[1])}" r="3.5" fill="${WARM}"/>`
  if(focus!==undefined){const a=M({x:c.x-1.6,z:c.z+focus}), b=M({x:c.x+1.6,z:c.z+focus});s+=`<path d="M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 3"/>`}
  s+=camera(c0,false)+camera(c,true)
  if(trail.length){const m=trail.map(M);s+=`<path d="M${m.map(p=>n1(p[0])+' '+n1(p[1])).join('L')}" stroke="#fff" stroke-width="1.8" fill="none"/>`+arrow(m.at(-3),m.at(-1),'#fff',1.5)}
  return `<g data-map><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">${s}</svg></g>`
}
// Camera path samples for the map.
export const trail=(at,n=12)=>Array.from({length:n+1},(_,i)=>at(i/n))

// The first picture, small, so a still screenshot shows before and after.
export const before=(svg,word='before',x=8,y=8,w=130)=>{const h=w*.625;return rect(x,y,w+6,h+6,7,'#fff')+`<svg x="${x+3}" y="${y+3}" width="${w}" height="${h}" viewBox="0 0 400 250" overflow="hidden">${svg.replace(/(\d\d+)\.\d/g,'$1')}</svg>`+(x>200?tag(x+w+6,y+h+34,word,'end'):tag(x+3,y+h+34,word,'start'))}
// The sun is very far away: its size on screen shows whether only the lens changed.
export function sunAt(c){const V=view(c), a=-13*R, e=7.5*R, q=V.rot(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e));return [...V.scr(q),11*c.f/F]}
export const sunRing=(c,dash)=>{const [x,y,r]=sunAt(c);return `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r+3)}" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r+3)}" fill="none" stroke="#fff" stroke-width="2.5" ${dash?'stroke-dasharray="4 3"':''}/>`}

// A move that starts at once, eases for 2.6 s and then holds.
export const END=3000, ease=t=>t===null?1:inout(prog(t,0,2600))

// Where a small note about the sun goes: above its ring, or under it near the top edge.
export const sunTag=c=>{const [x,y,r]=sunAt(c);return [Math.max(84,x),y-r<40?y+r+24:y-r-14]}
