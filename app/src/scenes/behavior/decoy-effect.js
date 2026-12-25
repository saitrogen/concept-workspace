import {PU,INK,SUB,rect} from '../kit.js'
import {tinted,SKIN,say,show,hand,move,path,dot,ramp,pop,prog,RED,WHITE,LINE,arrow} from './_shared.js'
const END=3800
const cup=(x,h,w,price,name,mark)=>{const b=178, top=b-h
  return move(x,0,[-.32,0,.32].map((k,i)=>dot(k*w,top-(i===1?7:2),w*.2,'#fff2c4',`stroke="${INK}" stroke-width="2"`)).join('')
    +path(`M${-w/2} ${top}H${w/2}L${w*.38} ${b}H${-w*.38}z`,mark||WHITE,INK,2.5)
    +say(0,200,price,21)+say(0,218,name,15,SUB))}
export default tinted('#f6dbe6',{
  end:END,
  draw(t){
    if(t===null)t=END
    const inP=pop(t,1500,450), big=t>2650
    let s=cup(70,54,52,'$3','small',t<2100&&t>600?'#e4defb':null)
    s+=cup(330,126,88,'$7','large',big?'#e4defb':null)
    s+=show(inP,move(0,(1-inP)*-30,cup(200,86,70,'$6.50','medium')+rect(154,30,92,28,14,RED)+say(200,49,'added',16,WHITE)))
    const a=ramp(t,100,600), b=ramp(t,2400,650)
    const hx=200+(96-200)*a+(356-96)*b
    s+=show(pop(t,1000)*(t<2400?1:0),say(70,58,'this one',18,PU))
    s+=show(pop(t,3000),say(322,22,'now picks large',18,PU)+say(70,74,'before',17,SUB)+arrow(104,68,262,68,PU,5)+`<g opacity=".35">${hand(96,128,false,.85,SKIN[2])}</g>`)
    s+=hand(hx,128-(b>0&&b<1?40*Math.sin(b*Math.PI):0),t>750&&t<900||t>3150&&t<3300,.85,SKIN[2])
    return s
  },
  frames:[[1100,'Picks small'],[2000,'Medium appears'],[2750,'Only 50c more'],[END,'Picks large']],
  label:'A hand picks the small popcorn. A medium that costs almost as much as the large is added, and the hand moves to the large.'
})
