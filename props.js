// B 面 • Small props crossing from the moving panels to the page.
// The objects use model-space coordinates, perspective projection and depth-sorted faces.
// Their trajectory is evaluated at scroll position, including reverse travel.
(()=>{
 'use strict';
 const {sin,cos,PI}=Math, tau=PI*2;
 const limit=(x,a=0,b=1)=>clamp((x-a)/(b-a),0,1),ease=a=>a*a*(3-2*a);
 const bez=(a,b,c,d,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3;
 const dark='#17151e',white='#fffaf2',rose='#ff86ad',silver='#b4b6ce';
 function project(ctx,ax,ay,az){
  const A=cos(ax),B=sin(ax),C=cos(ay),D=sin(ay),E=cos(az),F=sin(az);
  const faces=[];
  function coord([x,y,z]){
   const x1=x*C+z*D,z1=z*C-x*D,y1=y*A-z1*B,z2=y*B+z1*A;
   const f=4.85/(4.85-z2);return [f*(x1*E-y1*F),f*(x1*F+y1*E),z2]
  }
  function poly(list,fill,stroke=dark,size=.022,rank=0){
   const v=list.map(coord);faces.push([rank+v.reduce((a,c)=>a+c[2],0)/v.length,v,fill,stroke,size])
  }
  function plate(x,y,z,w,h,fill,stroke=dark,size=.016,rank=0){
   poly([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],fill,stroke,size,rank)
  }
  function circle(x,y,z,r,fill,stroke=dark,size=.018,rank=0,n=26){
   poly(Array.from({length:n},(_,j)=>[x+cos(j*tau/n)*r,y+sin(j*tau/n)*r,z]),fill,stroke,size,rank)
  }
  function extrude(shape,bottom,top,colA,colB,side,edge=.022){
   const lo=shape.map(([x,y])=>[x,y,bottom]),hi=shape.map(([x,y])=>[x,y,top]);
   for(let i=0;i<shape.length;i++){
    const j=(i+1)%shape.length;poly([lo[i],lo[j],hi[j],hi[i]],side,dark,.01)
   }
   poly(lo,colB,dark,edge);poly(hi,colA,dark,edge)
  }
  function draw(){
   ctx.lineCap='round';ctx.lineJoin='round';
   faces.sort((a,b)=>a[0]-b[0]);
   for(const [depth,list,fill,stroke,size] of faces){
    ctx.beginPath();list.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&size>0){ctx.lineWidth=size;ctx.strokeStyle=stroke;ctx.stroke()}
   }
  }
  return {poly,plate,circle,extrude,draw}
 }
 function cassette(ctx,t){
  const {poly,plate,circle,extrude,draw}=project(ctx,-.55+.83*sin(PI*t),.67*cos(t*PI),-.31+sin(t*PI*1.19)*.43);
  const mint='#72e4bd';
  extrude([[-.97,-.583],[.966,-.583],[1,-.543],[1,.543],[.966,.583],[-.966,.583],[-1,.543],[-1,-.543]],-.107,.085,'#204340','#15534e',dark,.039);
  plate(0,-.072,.105,1.83,.838,mint,dark,.022,.35);
  plate(0,-.307,.116,1.826,.145,white,null,0,.68);
  plate(0,.044,.13,1.338,.413,dark,dark,.025,.64);
  plate(.01,.046,.14,.45,.168,'#799e90',dark,.014,.76);
  for(const s of [-1,1]){
   circle(.447*s,.047,.144,.175,'#f5e9da',dark,.015,1);
   circle(.447*s,.047,.153,.128,'#1e2426',null,0,1.24);
   for(let j=0;j<6;j++){
    let a=t*6*PI+j*tau/6;
    circle(.447*s+cos(a)*.12,.047+sin(a)*.12,.172,.025,white,null,0,1.48,6)
   }
   for(const k of [-1,1])circle(.939*s,.517*k,.165,.024,silver,dark,.01,.77,8);
  }
  for(let i=0;i<15;i++)plate(-.58+i*.083,-.308,.122,.038,.087*(i%3===0?1:.62),dark,null,0,1.04);
  poly([[-.664,.568,.166],[-.591,.355,.13],[.591,.355,.13],[.664,.568,.166]],'#355653',dark,.019,.71);
  for(let k=0;k<4;k++)circle([-.498,-.251,.251,.498][k],.487,.185,.046,dark,dark,.01,1.25);
  draw()
 }
 function board(ctx,t){
  const {poly,plate,circle,extrude,draw}=project(ctx,-.728+sin(tau*t)*1.84,.32*cos(t*PI),-.407+t*PI*2);
  const blue='#79ceff',outline=[[-1,.02],[-.99,-.094],[-.933,-.183],[-.78,-.229],[.759,-.23],[.937,-.18],[.998,-.076],[1,.084],[.939,.164],[.801,.23],[-.783,.229],[-.93,.19],[-.987,.107]];
  extrude(outline,-.043,.041,blue,'#302e3e',white,.026);
  const front=cos(-.728+sin(tau*t)*1.84)>0;
  const r=front?1:-1;
  for(let j=0;j<3;j++){
   const x=j*.196-.247;poly([[x-.16,.198,r*.047],[x+.067,-.198,r*.047],[x+.181,-.198,r*.047],[x-.043,.198,r*.047]],front?dark:'#71758e',null,0,.91)
  }
  for(const v of [-1,1]){
   plate(v*.632,0,.158,.144,.35,silver,dark,.015,front?1:-1);
   for(const k of [-1,1]){
    const x=v*.628,y=k*.185;
    circle(x,y,.163,.104,dark,dark,.019,front?1.2:-1.4);
    circle(x,y,.207,.097,white,dark,.014,front?1.4:-1.6);
    circle(x,y,.21,.039,dark,null,0,front?1.6:-1.8)
   }
  }
  draw()
 }
 function letter(ctx,t){
  const {poly,plate,circle,extrude,draw}=project(ctx,-.36*cos(PI*t),.65-.68*t,-.32+.52*sin(PI*t));
  const lilac='#c8a6ff',k=sin(t*PI),ang=k*PI*.953;
  const ext=[[-.975,-.591],[.975,-.591],[.975,.588],[-.975,.588]];
  extrude(ext,-.038,0,'#aa89d5',silver,'#9c7acd',.024);
  const y=-.591+.767*cos(ang),z=.023+.703*sin(ang);
  const flap=[[-.971,-.587,.043],[.974,-.587,.043],[.034,y,z],[-.036,y,z]];
  poly(flap,k>.73?'#d5bef8':white,dark,.019,k>.73?-.66:1.7);
  plate(0,-.12-.45*k,.028,1.79,.786,'#fbf4ee',dark,.015,.32);
  for(let j=0;j<3;j++)plate(-.266,-.36-.45*k+.107*j,.037,.933-j*.122,.024,'#9779bb',null,0,.45);
  plate(.575,-.266-.45*k,.039,.282,.26,lilac,dark,.007,.48);
  poly([[-.977,-.563,.055],[-.974,.583,.055],[.974,.583,.055],[.974,-.563,.055],[.03,.022,.07]],'#eee6ff',dark,.017,.92);
  poly([[-.963,.581,.079],[0,-.056,.079],[.963,.581,.079]],'#fbf4f1',dark,.018,1.03);
  if(k<.74){circle(-.015,y-.04,z+.017,.145,'#8f66ca',dark,.013,2.36);circle(-.015,y-.04,z+.04,.083,lilac,null,0,2.62,6)}
  draw()
 }
 function sheet(s){
  const canvas=document.createElement('canvas');canvas.className='object-flight';canvas.hidden=true;
  canvas.setAttribute('aria-hidden','true');document.body.append(canvas);s.prop=canvas;s.paperCtx=canvas.getContext('2d');
 }
 function pass(s,t){
  if(!s.i)return;
  if(t<=.009||t>=.992||!s.coat||!s.coat.offsetWidth){if(s.prop)s.prop.hidden=true;return}
  if(!s.prop)sheet(s);
  const {prop,small,paperCtx:ctx,w,h,i}=s;
  prop.hidden=false;
  const to=s.coat.getBoundingClientRect();
  const f=sin(PI*t),q=ease(t);
  const size=Math.floor(Math.min(736,w*.66,h*.67)*(i===2?1.09:1));
  const pix=Math.round(Math.min(1.8,devicePixelRatio||1)*size);
  if(prop.width!==pix){prop.width=pix;prop.height=pix;prop.style.width=size+'px';prop.style.height=size+'px'}
  const ex=to.left+to.width*[0,.49,.25,.58][i], ey=to.top+to.height*[0,.34,.35,.38][i];
  const nav=$('.bar').offsetHeight,sx=s.state?.prop?.[0]??w*(small?[0,.616,.496,.604][i]:[0,.706,.512,.695][i]);
  const sy=nav+(s.state?.prop?.[1]??h*(small?[0,.806,.838,.744][i]:[0,.627,.821,.721][i]));
  const xx=bez(sx,w*(i===1?.88:.28),w*(i===2?.71:.125),ex,q);
  const yy=bez(sy,sy-h*(i===2?.72:.55),nav+h*.228,ey,q);
  const v=ease(limit(t,.036,.189))*(1-ease(limit(t,.772,.99)));
  const r=limit(t,0,.14)*(.17+f*.57)*(1-.52*ease(limit(t,.66,1)));
  prop.style.opacity=v;prop.style.transform='translate3d('+(xx-size/2)+'px,'+(yy-size/2)+'px,0)';
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pix,pix);ctx.translate(pix/2,pix/2);ctx.scale(pix*r*.475,pix*r*.475);
  [null,cassette,board,letter][i](ctx,t)
 }
 function clear(s){if(s.prop)s.prop.hidden=true}
 window.airMail={clear,pass}
})();
