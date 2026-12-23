/* Lens tracks and weather are shared between the interactive stage and
   the optional offline movie render. Distances use CSS pixels. */
(()=>{
'use strict';
const range=BStage.span,smooth=BStage.soft,out=t=>1-(1-t)**3;
const PI=Math.PI,TAU=2*PI,frac=n=>n-Math.floor(n),rand=i=>frac(Math.sin(i*71.23+242.77)*631.27);
const camera=[
 // dolly along the backdrop, height, lens, horizon, offset of lettering
 [[0,-.027,.055,1.27,-1.7,.036],[.343,-.006,-.004,1.13,0,.009],[.47,.03,.01,1.17,-.6,.014],[.67,-.062,.010,1.22,.68,-.047],[.867,-.118,.068,1.34,1.84,-.065],[1,-.105,.056,1.31,1.36,-.042]],
 [[0,.077,.016,1.31,1.7,-.075],[.33,-.014,-.016,1.13,.38,.008],[.489,-.023,-.011,1.15,-.9,.001],[.66,.019,.025,1.205,-1.9,-.032],[.799,.013,.011,1.16,.37,-.01],[1,-.034,.019,1.158,1.1,.026]],
 [[0,-.176,-.006,1.48,1.25,.048],[.31,-.073,-.046,1.275,-.68,-.008],[.418,-.05,-.061,1.26,-1.72,-.025],[.642,.043,.077,1.29,2.5,.029],[.863,.12,-.04,1.389,-1.77,.012],[.924,.143,-.02,1.416,-.97,-.007],[1,.175,-.008,1.448,-.42,-.02]],
 [[0,.052,-.029,1.26,-2.2,-.039],[.33,.025,-.033,1.205,-1.22,-.011],[.496,-.013,.063,1.212,1.022,.014],[.651,-.031,.035,1.165,1.57,.03],[.914,-.037,-.014,1.17,.27,-.023],[1,-.023,-.017,1.199,-.2,-.032]]
].map(rows=>BStage.curve(rows));

BStage.lens=(i,p,w,h)=>{
 const [x,y,lens,angle,tx]=camera[i](p);
 // Three independently directed tracks: architecture, type and performance.
 // Pan coverage includes the rotated corners, especially on tall screens.
 const zoom=Math.max(lens,1+Math.max(Math.abs(x)*2.03,Math.abs(y)*2.03)+Math.max(w/h,h/w)*Math.abs(Math.sin(angle*Math.PI/180))+.017);
 return {x,y,zoom,angle,tx}
};
function wind(s,t){
 const {ctx,w,h,state:{flow}}=s;
 for(let j=1;j<=27;j++){
  const f=rand(j+45),a=frac(rand(j+225)-t*(.031+.014*f)-flow*(.33+f*.77)),v=rand(j+7);
  const x=(1.22*a-.11)*w,y=(v+.026*Math.sin(7*f+t*1.15+flow*7)-flow*.118)*h;
  ctx.save();ctx.translate(x,y);ctx.rotate(f*5+t*.46+flow*2.9);ctx.globalAlpha=.22+f*.61;
  const m=(.25+f)*Math.min(w,h)*.019;
  ctx.fillStyle=j%3?'#fff2e8':'#ff749a';
  ctx.beginPath();ctx.moveTo(-m,0);ctx.quadraticCurveTo(0,-m*.36,m*.92,m*.38);
  ctx.quadraticCurveTo(m*.27,m*.43,-m,0);ctx.fill();ctx.restore()
 }
}
function tape(s,p,t){
 const {w,h,ctx,small,state:{flow}}=s;
 const v=range(p,.376,.925);
 if(v<=0)return;
 ctx.save();ctx.scale(w,h);
 ctx.globalAlpha=.86*range(p,.376,.63);
 // The loose tape trails behind the character, then coils into the next page.
 const dy=.033*Math.sin(v*10+t*.48);
 ctx.beginPath();ctx.moveTo(-.06,.81);ctx.bezierCurveTo(.148,.94,.234,.68+dy,.365,.708+dy);
 ctx.bezierCurveTo(.56,.742,.285,.988,.33,.767+dy);ctx.bezierCurveTo(.375,.536,.606,.941,.76,.82+dy);
 ctx.bezierCurveTo(.83,.762,.96,.69+dy,1.04,.771);
 ctx.setLineDash([2.4*v,2.6]);ctx.lineWidth=.008;ctx.strokeStyle='#071c21';ctx.stroke();
 ctx.lineWidth=.0016;ctx.strokeStyle='#b5ffe9';ctx.stroke();ctx.restore();
 const at=(small?.30:.221)*w,bottom=(small?.385:.828)*h;
 ctx.save();ctx.translate(at,bottom);ctx.rotate(-.06);
 const n=45,bw=Math.min(.34*w,.85*h)/n;
 ctx.fillStyle='#77ffd0';ctx.globalAlpha=.9*range(p,.46,.69);
 for(let j=0;j<n;j++){
  let a=rand(j+377),v=.5+.5*Math.sin(t*6+flow*31+Math.sin(j*75)*2.8);
  let size=(.004+.043*a*v)*h;
  ctx.fillRect(bw*(j-n*.5),-size/2,bw*.48,size)
 }
 ctx.restore()
}
function skate(s,p){
 const {w,h,ctx,state:{flow,z,x,y,b}}=s;
 const q=range(p,.421,.821),impact=range(p,.821,.974);
 const strength=Math.sin(q*PI)*.82;
 ctx.save();ctx.globalAlpha=strength;
 for(let j=0;j<22;j++){
  const a=rand(j+1),sx=w*(.55+rand(j+31)*.82-q*.35),sy=h*(a*.84+.08);
  if(sy>y-b*.56&&sy<y-b*.146&&sx<x+b*.41)continue;
  ctx.fillStyle=j%3?'#e8f7ff':'#8cdbff';
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+w*(.14+.19*a),sy-h*.108);ctx.lineTo(sx+w*.185,sy-h*.077+a*3);ctx.fill()
 }
 ctx.restore();
 if(impact>0&&impact<1){
  ctx.save();ctx.globalAlpha=1-impact;
  const [fx,fy]=s.state.prop||[x,y+b*.36];ctx.translate(fx-b*.18,fy+b*.072);ctx.scale(b,b);
  for(let j=0;j<16;j++){
   let f=rand(j+8),a=PI*(.065+f*.87),l=out(impact)*(.13+rand(j)*.53);
   let dx=Math.cos(a)*l,dy=-Math.sin(a)*l*.42;
   ctx.beginPath();ctx.moveTo(dx*.29,dy*.21);ctx.lineTo(dx*.63,dy*.59-.009);ctx.lineTo(dx,dy);
   ctx.fillStyle=j%2?'#fff':'#8cdeff';ctx.fill()
  }
  ctx.restore()
 }
}
function rain(s,p,t){
 const {ctx,w,h,state:v}=s;
 const wet=smooth(range(p,.139,.32));
 if(!wet)return;
 const c=ctx,lean=.157,H=h*1.3;
 let shelter=null;
 if(v.roof){
  const [apex,l,r]=v.roof.map(v.map);
  const makeSide=(edge,portion)=>{
   const centre=apex;
   const mid=[centre[0]+(edge[0]-centre[0])*(.478+.295*v.open),centre[1]+.055*(edge[1]-centre[1])-h*.016];
   const a=1-portion,b=portion;
   return [centre[0]*a*a+2*a*b*mid[0]+b*b*edge[0],centre[1]*a*a+2*a*b*mid[1]+b*b*edge[1]]
  };
  shelter={l,r,makeSide};
  c.save();
  // Extrude the roof footprint *with* the rain vector to obtain its dry zone.
  // Use closed winding so rain remains outside the dome even after camera tilt.
  c.beginPath();c.rect(-w,-H,3*w,4*H);c.moveTo(l[0]-H*lean,l[1]+H);
  for(let k=18;k>=0;k--)c.lineTo(...makeSide(l,k/18));
  for(let k=1;k<=18;k++)c.lineTo(...makeSide(r,k/18));
  c.lineTo(r[0]-H*lean,r[1]+H);c.closePath();c.clip('evenodd')
 }
 c.save();
 for(let j=0;j<207;j++){
  const near=rand(j+120),k=rand(j+786),v=frac(rand(j+94)+t*(.42+.39*k)+p*(1.25+k));
  const X=w*frac(rand(j)-lean*(h/w)*v),Y=h*(v*1.13-.08);
  const len=h*(.009+near**5*.059);
  c.globalAlpha=wet*(.14+near*.48);c.beginPath();c.moveTo(X,Y);c.lineTo(X-len*lean,Y+len);
  c.strokeStyle='#efe8ff';c.lineWidth=.69+1.22*near**10;c.stroke()
 }
 c.restore();
 if(!shelter)return;
 c.restore();
 const open=smooth(range(v.open,.745,.987)),{l,r,makeSide}=shelter;
 if(open<.003)return;
 c.save();c.fillStyle='#fcf7ff';c.strokeStyle='#f8f2ff';
 const k=v.size/627;
 for(let j=0;j<32;j++){
  const side=j%2?r:l,dir=j%2?1:-1,u=frac(t*(.58+rand(j+241)*.54)+rand(256+j)+p*5.4);
  const start=rand(751+j)*.71,m=start+.235*u;
  let [x,y]=makeSide(side,m);
  c.globalAlpha=open*(1-u)*.92;
  x+=dir*k*u*12;y-=k*u*(1-u)*(40+55*rand(j+937));
  c.beginPath();c.ellipse(x,y,k*(1.3+rand(j)),k*(1.4+2.7*u),.31*dir,0,TAU);c.fill()
 }
 for(const [point,sign] of [[l,-1],[r,1]]){
  const [x,y]=point;
  for(let j=0;j<5;j++){
   const q=frac(.97*t+p*3.77+j*.212),v=q*q;
   c.globalAlpha=open*(1-.88*v);
   const ox=(j-2)*1.6,down=(12+155*v)*k;
   c.beginPath();c.ellipse(x+ox+sign*5*k-lean*down,y+down,k*1.25,k*(2+9*q*q),.146,0,TAU);c.fill()
  }
 }
 c.restore()
}

BStage.weather=(s,p,seconds)=>{
 if(s.i===0)wind(s,seconds);
 if(s.i===1)tape(s,p,seconds);
 if(s.i===2)skate(s,p);
 if(s.i===3)rain(s,p,seconds)
}
})();
