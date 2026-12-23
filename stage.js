/* B SIDE / live cut-out stage. Parts are prepared once in drawing space.
   Timelines are functions of distance so there is no integrator to unwind. */
(function(g){
'use strict';
const pi=Math.PI,D=pi/180,sin=Math.sin,cos=Math.cos,lerp=(a,b,t)=>a+(b-a)*t;
const unit=x=>Math.max(0,Math.min(1,x)),span=(x,a,b)=>unit((x-a)/(b-a));
function soft(x,a=0,b=1){const u=span(x,a,b);return u*u*(3-2*u)}
function arc(x,a,b){return sin(pi*span(x,a,b))**2}
function curve(rows){
 // Shape-preserving cubic Hermite splines. Extrema have zero velocity.
 const slope=(j,k)=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);
 const d=rows.map((r,j)=>r.map((v,k)=>{
  if(!j||j===rows.length-1)return 0;
  const a=slope(j-1,k),b=slope(j,k);
  return a*b>0?2*a*b/(a+b):0
 }));
 return x=>{
  let i=0;while(i<rows.length-2&&rows[i+1][0]<x)i++;
  const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=unit((x-a[0])/h),u=1-t,res=[];
  for(let k=1;k<a.length;k++)res.push(lerp(a[k],b[k],t*t*(3-2*t))+h*t*u*(u*d[i][k]-t*d[i+1][k]));
  return res
 }
}
function turn(x,y,a){return [x*cos(a*D)-y*sin(a*D),x*sin(a*D)+y*cos(a*D)]}
function point(x,y,len,a){return [x+len*cos(a*D),y+len*sin(a*D)]}
function orbit(x,y,ox,oy,a){const [u,v]=turn(x-ox,y-oy,a);return [ox+u,oy+v]}
function grad(c,x,y,u,v,...cols){
 const g=c.createLinearGradient(x,y,u,v);
 cols.forEach((k,i)=>Array.isArray(k)?g.addColorStop(k[0],k[1]):g.addColorStop(i/(cols.length-1),k));return g
}
function path(c,d,fill,stroke,weight=1){
 const p=typeof d==='string'?new Path2D(d):d;
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke(p)}
}
function line(c,d,stroke,weight=1){path(c,d,null,stroke,weight)}
function poly(c,pts,fill,stroke,width){const p=new Path2D();p.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)p.lineTo(...pts[j]);p.closePath();path(c,p,fill,stroke,width)}
function oval(c,x,y,w,h,a,fill,stroke,l){const p=new Path2D();p.ellipse(x,y,w,h,a*D,0,2*pi);path(c,p,fill,stroke,l)}
function at(c,x,y,deg,scale,fn){
 c.save();c.translate(x,y);c.rotate(deg*D);c.scale(scale,scale);fn(c);c.restore()
}
function cutFactory(main,extra,mk){
 // The matte uses the original pose's local 627-pixel registration.
 // Cropping the buffer keeps a small limb from costing an entire frame.
 return (idx,contour,paint)=>{
  const v=contour.match(/[-+]?(?:\d+\.?\d*|\.\d+)/g).map(Number);
  const X=v.filter((n,j)=>j%2===0),Y=v.filter((n,j)=>j%2===1);
  const x=Math.max(0,Math.floor(Math.min(...X))-4),y=Math.max(0,Math.floor(Math.min(...Y))-4);
  const w=Math.min(627,Math.ceil(Math.max(...X))+4)-x,h=Math.min(627,Math.ceil(Math.max(...Y))+4)-y;
  const b=mk(w,h),ctx=b.getContext('2d');
  ctx.translate(-x,-y);ctx.save();ctx.clip(new Path2D(contour));
  ctx.drawImage(idx>=4?extra:main,(idx%2)*627,((idx%4)>>1)*627,627,627,0,0,627,627);
  ctx.restore();if(paint)paint(ctx);
  return {x,y,b}
 }
}
function layer(c,part,ox=0,oy=0,x=ox,y=oy,a=0,k=1){
 if(!a&&k===1){c.drawImage(part.b,part.x+x-ox,part.y+y-oy);return}
 c.save();c.translate(x,y);c.rotate(a*D);c.scale(k,k);c.drawImage(part.b,part.x-ox,part.y-oy);c.restore()
}
// Parallel transport along a limb, retaining the painted silhouette's width.
function link(c,part,a,b,from,to,thick=1){
 c.save();c.translate(...from);
 const ang=(f,t)=>Math.atan2(t[1]-f[1],t[0]-f[0]);
 const len=(f,t)=>Math.hypot(t[0]-f[0],t[1]-f[1]);
 c.rotate(ang(from,to));c.scale(len(from,to)/len(a,b),thick);c.rotate(-ang(a,b));
 c.drawImage(part.b,part.x-a[0],part.y-a[1]);c.restore()
}
function cylinder(c,u,v,r,R,colors,stroke='#211a2b'){
 const a=Math.atan2(v[1]-u[1],v[0]-u[0]),d=Math.hypot(v[1]-u[1],v[0]-u[0]);
 c.save();c.translate(...u);c.rotate(a);
 c.beginPath();c.moveTo(0,-r);c.lineTo(d,-R);c.arc(d,0,R,-pi/2,pi/2);c.lineTo(0,r);c.arc(0,0,r,pi/2,pi*1.5);c.closePath();
 c.fillStyle=grad(c,0,-r,0,r,...colors);c.fill();
 if(stroke){c.lineWidth=1.25;c.strokeStyle=stroke;c.stroke()}
 c.restore()
}
const cloth=['#524456','#372f40','#292332','#352a3d','#211d29'];
// A gathered two-tone jacket sleeve between projected shoulder and elbow.
// Folds and trim stay attached to the moving arm, including when foreshortened.
function sleeve(c,A,B,r,R,trim,outer=1){
 const angle=Math.atan2(B[1]-A[1],B[0]-A[0]),d=Math.hypot(B[0]-A[0],B[1]-A[1]);
 c.save();c.translate(...A);c.rotate(angle);c.scale(1,outer);
 const q=d*.4,l=d*.74,half=d*.52;
 const edge='M0 '+(-r)+' Q'+q+' '+(-r*1.24)+' '+l+' '+(-R*.97)+' Q'+(d+R*.72)+' '+(-R*1.09)+' '+(d+R*.86)+' 0 Q'+(d+R*.84)+' '+(R*1.1)+' '+l+' '+(R*.98)+' L'+(q+4)+' '+(r*1.1)+' Q'+(q-7)+' '+(r*1.21)+' '+(q-11)+' '+(r*.94)+' L0 '+r+' Q'+(-r*1.46)+' 0 0 '+(-r)+'Z';
 const p=new Path2D(edge);
 path(c,p,grad(c,0,-r,0,R,'#776079',[.084,'#44374c'],[.29,'#393041'],[.64,'#2e2536'],[.91,'#211c2c'],'#453343'),'#171620',1.45);c.clip(p);
 poly(c,[[-r,-r],[d*.18,-r],[q,-r*.92],[half,-R*.73],[q,-R*.79],[-r,-r*.76]],'#ffdfcb');
 poly(c,[[d*.29,-r],[q,-r],[l,-R*.86],[q,-r*.52],[half,-R*.805]],'#a27874');
 poly(c,[[q-6,r],[half,-r*.04],[q+17,r*.73],[l,r],[0,r*1.3]],'#1d1926a6');
 poly(c,[[d-R,r*1.18],[d,r*.63],[d+R*.6,r*.22],[d+R*.75,r],[l,r*1.22]],'#43344e');
 if(trim){
  const s='M-16 '+(-r*.73)+' Q'+half+' '+(-r*.63)+' '+l+' '+(-R*.57)+' T'+(d+R)+' '+(-R*.34);
  line(c,s,trim,5);c.translate(0,10);line(c,s,trim,3.5)
 }
 c.restore()
}
function ring(c,P,angle=0,scale=1){
 at(c,P[0],P[1],angle,scale,()=>{
  path(c,'M-35 -41 Q-2 -49 31 -36 Q24 -4 31 36 Q-4 50 -35 41 Q-47 0 -35 -41Z',grad(c,0,-45,0,45,'#9b7682','#47394d','#211a29','#332b41','#17141e'),'#17141d',1.6);
  for(let i=-31;i<=24;i+=6)line(c,'M'+i+' -37 Q'+(i-11)+' 4 '+i+' 36','#16131c70',1.2);
  oval(c,29,0,7,35,0,'#1a131f','#594354',1.2)
 })
}
const makers=[],layouts=[];
function register(i,parts,layout){makers[i]=parts;layouts[i]=layout}
function build(i,sheet,mid,make){
 const mk=make||((w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q});
 const cut=cutFactory(sheet,mid,mk),paint=makers[i](cut);
 return {cut,make:mk,draw(c,t,w,h,tail=0,mode='stage',view=null){
   const ctx=view||layouts[i](t,w,h,tail,mode),{x,y,size,angle}=ctx;
   ctx.tail=tail;
   const k=size/627;
   c.save();c.translate(x,y);c.rotate(angle*D);c.scale(k,k);c.translate(-313.5,-313.5);
   c.lineJoin='round';c.lineCap='round';c.imageSmoothingEnabled=true;
   const props=paint(c,t,ctx)||{};
   c.restore();
   const map=([u,v])=>{
    const [px,py]=turn((u-313.5)*k,(v-313.5)*k,angle);
    return [x+px,y+py]
   };
   return {...ctx,...props,prop:props.target?map(props.target):null,map}
 }}
}
g.BStage={pi,D,sin,cos,lerp,unit,span,soft,arc,curve,turn,point,orbit,grad,path,line,poly,oval,at,layer,link,cylinder,cloth,sleeve,ring,register,build,layouts}
})(globalThis);
