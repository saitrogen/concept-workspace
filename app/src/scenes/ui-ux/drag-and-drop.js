import {PU,INK,SOFT,rect,prog,out,inout,lerp,pressed,stage,bar,bold,line,hand,cursor,raised,n} from './_shared.js'
// Grab a note in To do, carry it to Done, let go: it settles into the gap and stays.
const GRAB=600, GO=800, MOVE=1500, DROP=2400, SNAP=200
const X1=30, X2=208, W=162, H=42
const from=[X1,66], to=[X2,122]
const face=(x,y,color,extra='')=>rect(x,y,W,H,9,color,extra)+bar(x+14,y+11,110,8,INK,'opacity=".55"')+bar(x+14,y+25,78,8,INK,'opacity=".3"')
const note=(x,y,color)=>rect(x,y+3,W,H,9,INK,'opacity=".13"')+face(x,y,color)
const slot=(o)=>rect(to[0],to[1],W,H,9,SOFT,`data-slot stroke="${PU}" stroke-width="3.5" stroke-dasharray="9 6" opacity="${n(o)}"`)
const carried=(x,y,tilt,lift)=>`<g data-carried transform="translate(${n(x)} ${n(y)}) rotate(${n(-7*tilt)} ${W/2} ${H/2})">`
  +rect(4,4+10*lift,W,H,9,INK,`opacity="${n(.24*lift)}"`)+face(0,0,'#ffd166',lift?`stroke="${INK}" stroke-width="2.5"`:'')+'</g>'
function view(t){
  const rest=t===null
  const open=rest?1:out(prog(t,1500,250)), close=rest?0:out(prog(t,GO+300,300))
  let s=stage('#cfe8d6')
  s+=rect(24,22,174,206,12,'#eef0f5')+rect(202,22,174,206,12,'#eef0f5')+bold(38,50,'To do',21)+bold(216,50,'Done',21)
  s+=note(X1,n(lerp(122,66,close)),'#bcd3f5')+note(X1,n(lerp(178,122,close)),'#f6c3b2')
  s+=note(X2,66,'#c5e4c3')+note(X2,n(lerp(122,178,open)),'#dcc9f0')
  const gap=open*(rest?1:1-prog(t,DROP,SNAP))
  if(gap>0)s+=slot(gap)
  return s
}
export default {
  end: 3600,
  draw(t){
    if(t===null)return view(t)
      +rect(from[0],from[1],W,H,9,'none','stroke="#80869a" stroke-width="2.5" stroke-dasharray="7 6"')
      +carried(112,88,1,1)+line('M262 92q34 0 36 24M290 108l8 9 8-10',PU,5)+cursor(208,108,true)
    const p=inout(prog(t,GO,MOVE)), snap=out(prog(t,DROP,SNAP))
    const lift=out(prog(t,GRAB,150))*(1-snap)
    // The note hangs a little above the gap until the button is released.
    const x=lerp(from[0],to[0],p)-8*p*(1-snap), y=lerp(from[1],to[1],p)-(26*Math.sin(Math.PI*p)+12*p)*(1-snap)
    let s=view(t)+carried(x,y,lift,lift)
    const gx=110, gy=22
    if(t>=GRAB&&t<DROP){
      const cx=n(x+gx), cy=n(y+gy), r=prog(t,GRAB,320)
      s+=`<circle cx="${cx}" cy="${cy}" r="${n(t<GRAB+320?8+20*out(r):15)}" fill="${PU}" fill-opacity=".22" stroke="${PU}" stroke-width="4.5"/>`+cursor(cx,cy,true)
    }else{
      s+=hand(t,t<GRAB?[[0,330,225],[550,from[0]+gx,from[1]+gy]]:[[DROP,to[0]+gx-8,to[1]+gy-12],[2600,318,196],[2850,318,196],[3300,350,220]])
      // Release has its own sign: short marks burst from the note, and the pointer comes away.
      if(t>=DROP&&t<DROP+450)s+=line('M204 118l-10-9M204 168l-10 9M374 118l10-9M374 168l10 9M289 116v-12M250 168v12',PU,4,'data-release')
    }
    return s
  },
  frames: [[700,'Grab a note'],[1700,'Carry it across'],[2600,'Let go'],[3600,'It stays there']],
  label: 'A pointer grabs a yellow note in the To do column, carries it tilted to a dashed gap in the Done column and releases it, and the note settles there.'
}
