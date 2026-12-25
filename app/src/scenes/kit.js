// Shared drawing kit for moving scenes. Every scene draws inside viewBox 0 0 400 250.
export const PU='#6741e7', INK='#191b28', SUB='#565d6e', LAV='#b5a5f3', PALE='#e6e5ef';
export const pct=v=>Math.round(v*100), secs=ms=>(ms/1000).toFixed(1)+' s';
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,p)=>a+(b-a)*p;
export const prog=(t,from,len)=>clamp((t-from)/len);
export const out=p=>1-(1-p)**3, inout=p=>p<.5?4*p*p*p:1-(-2*p+2)**3/2;
export const rect=(x,y,w,h,r,fill,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${a}/>`;
export const text=(x,y,s,size=13,fill=INK,a='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${a}>${s}</text>`;
export const cursor=(x,y,down)=>`<g data-cursor transform="translate(${x} ${y}) scale(${down?1.05:1.3})"><path d="M0 0v22l5.5-5 4 9 4.5-2-4-8.5h7.5z" fill="#fff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/></g>`;


// Movement curves: 0 is the start and 1 is the end line.
export function backFor(p){let a=0,b=10;for(let i=0;i<60;i++){const s=(a+b)/2;(4*s**3/(27*(s+1)**2)<p)?a=s:b=s}return +a.toFixed(3)}
export function overshootCurve(past,D){
  const s=backFor(past), f=t=>{if(t>=D)return 1;const u=t/D-1;return 1+(s+1)*u**3+s*u*u};
  const tPeak=D*(1-2*s/(3*(s+1)));
  return {f,end:D,peak:f(tPeak)-1,tPeak,tCross:D*(1-s/(s+1)),y1:+((s+3)/3).toFixed(2)};
}
export function springCurve(z,time){
  const w0=4/(z*time/1000), k=Math.round(w0*w0), c=+(2*z*Math.sqrt(k)).toFixed(1);
  const w=Math.sqrt(k), zz=c/(2*w), wd=w*Math.sqrt(1-zz*zz);
  const raw=t=>1-Math.exp(-zz*w*t/1000)*(Math.cos(wd*t/1000)+zz*w/wd*Math.sin(wd*t/1000));
  let settle=0,end=0;for(let t=0;t<8000;t++){const d=Math.abs(raw(t)-1);if(d>.02)settle=t;if(d>.004)end=t}
  const tPeak=1000*Math.PI/wd;
  return {f:t=>t>=end?1:raw(t),end,settle,k,c,peak:raw(tPeak)-1,tPeak,tBack:2*tPeak,short:1-raw(2*tPeak)};
}
export function bounceCurve(q,D){
  const hops=[q,q*q,q*q*q], Tf=D/(1+2*hops.reduce((a,h)=>a+Math.sqrt(h),0));
  const f=t=>{
    if(t<=Tf)return (t/Tf)**2;
    let at=Tf;
    for(const h of hops){const half=Tf*Math.sqrt(h);if(t<=at+2*half){const u=(t-at-half)/half;return 1-h*(1-u*u)}at+=2*half}
    return 1;
  };
  return {f,end:D,hops,tHit:Tf,tTop:Tf*(1+Math.sqrt(q))};
}


// The shared movement scene: same object, distance, end line and time axis.
export const TOP=12, CH=42, TRAVEL=118, LINE=TOP+CH+TRAVEL, X0=162, X1=390, AXIS=1200;
export const yAt=p=>TOP+CH+p*TRAVEL;
export function note(y,a=''){return `<g ${a} transform="translate(16 ${y})">${rect(0,0,134,CH,11,INK,'data-box')}${rect(9,9,24,24,6,'#8f73f0')}<path d="M12 29l6-8 4 5 3-3 5 6z" fill="#fff"/>${text(42,26,'Photo saved',13,'#fff','font-weight="650"')}</g>`}
export function mover(c,t){
  const T=Math.max(AXIS,c.end), path=upto=>{let d='';for(let s=0;;s+=5){const u=Math.min(s,upto);d+=(d?'L':'M')+(X0+(X1-X0)*u/T).toFixed(1)+' '+yAt(c.f(u)).toFixed(1);if(u>=upto)break}return d};
  const rest=t===null, p=rest?1:c.f(t), y=yAt(p), x=X0+(X1-X0)*Math.min(rest?0:t,T)/T;
  return rect(0,LINE,400,250-LINE,0,PALE)
    +`<line data-line x1="0" x2="400" y1="${LINE}" y2="${LINE}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>`
    +text(390,242,'end line',14,INK,'text-anchor="end" font-weight="750"')
    +rect(16,TOP,134,CH,11,'none','stroke="#7d8294" stroke-width="1.5" stroke-dasharray="4 4"')
    +text(83,TOP+26,'start',13,SUB,'text-anchor="middle"')
    +`<path d="${path(T)}" fill="none" stroke="${rest?PU:'#cfc6f6'}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`
    +(rest?'':`<path d="${path(Math.min(t,T))}" fill="none" stroke="${PU}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/><line x1="150" x2="${x}" y1="${y}" y2="${y}" stroke="${PU}" opacity=".45"/>`)
    +note((y-CH).toFixed(2),'data-card')
    +(rest?'':`<circle cx="${x}" cy="${y}" r="6" fill="${PU}" stroke="#fff" stroke-width="2"/>`);
}

