/* 01 — a shoulder leads a throw, the paper carries the momentum across the page. */
(()=>{
'use strict';
const {pi,D,sin,cos,lerp,span,soft,arc,curve,turn,orbit,grad,path,line,poly,oval,at,layer,link,cylinder,cloth,register}=BStage;
const keys=curve([
 // elbow, wrist, wrist rotation, head inclination, thorax, hair lag
 [0,119,359,133,232,4,-2,-4,6],
 [.071,129,378,139,240,4,-2,-3,4],
 [.149,164,441,215,309,4,5,-1,2],
 [.237,192,477,249,336,3,9,-1,3],
 [.338,147,410,210,270,1,1,-1,5],
 [.414,120,368,137,232,3,-3,-4,1],
 [.466,126,358,107,226,7,-4,-5,-3],
 [.497,153,343,113,226,8,-4,-4,-4],
 [.532,211,328,156,222,6,-4,-3,-3],
 [.563,274,320,245,211,4,-5,-2,0],
 [.592,334,308,362,194,5,-5,0,6],
 [.618,378,282,466,171,8,-6,2.5,10],
 [.649,411,270,535,167,26,-7,4.7,13],
 [.695,413,281,557,218,43,-8,6,12],
 [.756,399,311,555,296,57,-8,6,9],
 [.84,348,381,495,395,71,-7,4,5],
 [.935,282,438,423,479,81,-7,1,4],
 [1,266,452,409,493,86,-6,0,5]
]);
const camera=curve([[.06,-.04,1.16,-2.8],[.335,-.014,1.048,-.94],[.467,.008,1.047,-1.5],[.546,-.001,1.035,-.67],[.626,-.033,1.018,.09],[.705,-.064,.988,.84],[.839,-.117,1.01,1.2],[1,-.141,1.083,-.54]]);
function view(t,w,h,tail,mode){
 const small=w<=h*1.09,[dx,scale,angle]=camera(t);
 if(mode==='drawing')return {x:w*.468,y:h*.555,size:w*.841,angle,w,h,mode};
 if(mode==='poster')return {x:w*(.698-.071*soft(t,.495,.616))+dx*h*.277,y:h*.566,size:h*1.017,angle,w,h,mode};
 const size=Math.min(w*(small?1.03:.613),h*(small?.698:1.01))*scale*(1+tail*.095);
 return {x:w*(small?.458-.221*soft(t,.47,.644)-.065*soft(t,.617,.683)+.147*soft(t,.742,1):.31)+size*(dx*.88-.039*tail),y:h-size*(.421-.102*tail),size,angle,w,h,mode}
}
// Object origin is the actual finger contact on the narrow central fin.
function dart(c,x,y,roll,heading,yaw,s){
 const cr=cos(roll*D),sr=sin(roll*D),cy=cos(yaw*D),sy=sin(yaw*D);
 function project(X,Y,Z){
  const depth=Y*sr+Z*cr,z=X*sy+depth*cy,f=590/(590+z);
  return [(X*cy-depth*sy)*f,(Y*cr-Z*sr)*f]
 }
 const nose=project(131,-17,0),hinge=project(-19,-17,0),L=project(-47,-26,41),R=project(-47,-26,-41),keel=project(-7,11,0);
 const fold=project(-11,-4,0),edge=project(-8,-25,32);
 at(c,x,y,heading,s,()=>{
  poly(c,[R,hinge,nose],'#ffe5f0','#742445',1.5);
  poly(c,[keel,hinge,nose],'#aa254e','#581435',1.45);
  poly(c,[fold,keel,nose],'#f886b1');
  poly(c,[L,hinge,nose],grad(c,-51,-27,60,-7,'#ffdbf4','#ff86bb','#d14180'),'#68203d',1.33);
  poly(c,[L,edge,nose],'#ffeef6');
  poly(c,[hinge,fold,nose],'#d64c8d');
  poly(c,[R,project(-14,-22,-29),nose],'#f9bbdc')
 })
}
BStage.dart=dart;
const flick=.618;
function contact(t){
 const [,,x,y,a,,tilt]=keys(t);
 const [u,v]=turn(45,-69,a);
 return orbit(x+u,y+v,374,513,tilt)
}
// After release the lens is following the plane, not the wrist. Keep
// the flight in screen space so an upright crop cannot shorten the toss
// or drag the plane backwards across the fingers when the camera pans.
function flightPath(v){
 const {w,h,size,x,y,angle,mode}=v;
 const portrait=w<=h*1.09,stage=mode==='stage';
 function imageOfGrip(time){
  const [u,b]=contact(time),cam=view(time,w,h,0,mode);
  const [xi,yi]=turn(u-313.5,b-313.5,cam.angle);
  return [cam.x+xi*cam.size/627,cam.y+yi*cam.size/627]
 }
 const [ax,ay]=imageOfGrip(flick);
 const [px]=imageOfGrip(flick-.003);
 const ex=w*(stage?(portrait?.813:.828):.923),ey=stage?(portrait?Math.max(h*.392,ay-w*.186):h*.249):h*.186;
 const run=Math.max(.084*w,ex-ax);
 // Initial velocity follows the last 3/1000 of the throw, then the
 // foreshortened paper glides up, banks and settles into the next page.
 const drag=Math.min(10.2,Math.max(2.28,(ax-px)*(1-flick)/(.003*run)));
 const lift=Math.min(h*.071,run*.178),cruise=portrait?.205:.126;
 const k=drag/(1-cruise);
 return t=>{
  const q=span(t,flick,1),u=cruise*q+(1-cruise)*(1-Math.exp(-q*k))/(1-Math.exp(-k));
  const dx=ax+run*u,dy=ay+(ey-ay)*soft(q,0,.823)-lift*(1-Math.exp(-u*2.94))*(1-soft(q,.29,1));
  const [a,b]=turn(dx-x,dy-y,-angle);
  return [313.5+a*627/size,313.5+b*627/size]
 }
}
// A right hand viewed from the back. Local coordinates are relative
// to the carpal joint. The thumb goes BEHIND the keel, index above it.
// Each digit is a chain of three bones, not a picture of a spread hand.
function digit(c,A,angles,measure,radii){
 const pts=[A];
 for(let k=0;k<3;k++){
  const a=angles[k]*D;
  pts.push([pts[k][0]+measure[k]*cos(a),pts[k][1]+measure[k]*sin(a)])
 }
 const rim=(s)=>pts.map(([x,y],k)=>{
  const a=(angles[k===3?2:k]+angles[k?k-1:0])*.5*D,r=radii[k];
  return [x+sin(a)*r*s,y-cos(a)*r*s]
 });
 const U=rim(1),L=rim(-1),dir=angles[2]*D,E=pts[3];
 const skin=grad(c,U[1][0],U[1][1],L[1][0],L[1][1],'#fff3db','#fcd6c9','#f3c3b9','#dfa5a1','#c58e90');
 const p=new Path2D();
 p.moveTo(...U[0]);p.lineTo(...U[1]);p.lineTo(...U[2]);p.lineTo(...U[3]);
 p.quadraticCurveTo(E[0]+8*cos(dir),E[1]+8*sin(dir),...L[3]);
 p.lineTo(...L[2]);p.lineTo(...L[1]);p.lineTo(...L[0]);
 path(c,p,skin,'#774b58',1.15);
 c.beginPath();c.moveTo(...U[0]);c.lineTo(...U[1]);c.lineTo(...U[2]);c.strokeStyle='#fff1dd';c.lineWidth=1.18;c.stroke();
 at(c,E[0],E[1],angles[2],1,()=>{
  path(c,'M-9 -3 L-2 -3 Q4 -2 4 .6 Q-1 3 -7 2Z','#ebafad','#b16c78',.64);
  line(c,'M-6 -2 L-2 -2','#ffefda',.85)
 })
}
function handBack(c,u){
 path(c,'M-17 5 Q-22 -7 -20 -25 L-17 -45 L-9 -57 Q1 -66 16 -53 L25 -41 L27 -27 L21 -12 L16 3 Q-3 22 -17 5Z',grad(c,-21,-31,28,-24,'#ffefd9','#f8d0bf','#f2bdb0','#d9908f'),'#774756',1.2);
 at(c,22,-29,u*43,1,()=>{
  path(c,'M-9 -1 Q2 -27 21 -38 Q28 -42 32 -37 Q35 -33 25 -25 L17 -14 Q12 5 -7 15Z',grad(c,6,-38,17,2,'#fff3de','#ecb2a9','#cb8880'),'#764454',1.24)
 })
}
function knuckles(c,t){
 const f=soft(t,.613,.682),g=soft(t,.621,.716),l=soft(t,.628,.725);
 // The index releases first. Distal joints trail the knuckles by a beat.
 digit(c,[0,-51],[-42-41*f,-3-77*f,-2-64*g],[26,17,15],[10,7.7,6.4,4.1]);
 digit(c,[-11,-43],[-24-35*g,28-84*g,49-99*l],[29,19,14],[9.1,7.7,6.7,4.5]);
 digit(c,[-14,-31],[-21-24*g,37-74*l,68-96*l],[28,16,13],[9,7.4,6.2,3.8]);
 digit(c,[-15,-19],[-18-12*l,41-57*l,65-71*l],[21,13,11],[8,6.25,5.4,3.8]);
 path(c,'M-18 -7 L-17 -29 Q-17 -36 -15 -45 L-5 -53 L3 -48 Q-4 -29 -1 -20 L-5 -4Z',grad(c,-17,-37,-4,-41,'#ffe8d4','#f7cdbd','#edb7a900'));
 line(c,'M-17 -8 Q-21 -34 -15 -46 L2 -58','#ffe8d5',1.8);
 line(c,'M-5 -29 L4 -32 M-12 -18 L-3 -22','#d69291',.8)
}
function objects(cut){
 const tail=cut(7,'M1 356 Q66 309 145 276 L167 305 L159 369 Q172 407 177 444 L132 491 Q123 490 112 534 Q94 567 148 607 L0 602Z');
 const stream=cut(7,'M0 102 L129 110 L210 146 Q222 137 258 118 L278 197 Q249 270 176 300 Q77 307 0 376Z');
 const fringe=cut(7,'M0 222 C52 248 129 239 177 219 L266 170 L221 269 L159 320 L144 327 Q73 335 0 409Z');
 const head=cut(5,'M129 112 L261 0 L436 0 L519 186 L510 293 Q463 281 435 249 Q418 211 417 193 L414 214 Q413 222 396 222 Q356 226 336 215 L332 239 L322 241 L322 219 L302 212 L291 241 L258 259 L273 194 L278 172 L227 178 L184 166 L122 142Z');
 const shell='M126 580 L151 493 Q192 459 201 463 L225 422 Q269 394 251 325 L230 292 L211 279 Q236 259 268 265 Q277 239 321 251 L346 255 L347 241 L416 244 L431 255 Q455 288 476 294 L588 318 L595 435 L625 590 L624 618 L128 618Z';
 const jacket=cut(5,shell);
 // Sew the jacket to the seated skirt along the lower edge of the belt.
 // The soft edge is baked once in garment space. The buckle stays opaque.
 const jacketHem=cut(5,shell,c=>{
  c.save();c.globalCompositeOperation='destination-in';
  const shade=c.createLinearGradient(388,542,386,588);
  shade.addColorStop(0,'#000');shade.addColorStop(.2,'#000e');
  shade.addColorStop(.75,'#0001');shade.addColorStop(1,'#0000');
  c.fillStyle=shade;c.fillRect(0,0,632,632);
  c.restore()
 });
 const flap=cut(5,'M199 287 Q203 254 244 248 L274 245 Q308 248 332 321 L352 363 L319 331 Q291 296 232 299 L194 307Z');
 const upperCloth=cut(5,'M120 428 C136 404 139 373 134 317 Q184 294 225 307 Q262 307 290 337 Q319 369 271 414 L235 438 Q201 418 155 431Z');
 const lower=cut(7,'M188 455 Q206 426 268 407 Q331 383 355 386 Q369 391 381 407 L401 411 Q381 417 378 432 Q375 467 394 470 L350 477 Q341 518 282 519 Q197 522 187 493 Q179 474 188 455Z');
 const root=grad;
 return (c,t,v)=>{
  const [ex,ey,hx,hy,ha,tiltHead,lean,drag]=keys(t);
  const sh=[256,353],E=[ex,ey],hand=[hx,hy];
  v.seat?.rear(c,t);
  c.save();c.translate(374,513);c.rotate(lean*D);c.translate(-374,-513);
  // Rear locks overlap at the crown; the ends lag behind the shoulder.
  const sweep=drag*.78+1.6*sin(18*t);
  path(c,'M136 342 Q205 219 309 157 L423 163 Q440 268 479 325 L213 531 C137 585 110 606 100 641 Q66 583 124 429 Q86 474 89 510 Q71 456 136 342Z',grad(c,81,373,281,422,'#45364e','#251e32','#161623'));
  path(c,'M247 340 Q85 509 110 574 Q115 483 285 367Z','#524159');
  layer(c,tail,174,338,167,337,sweep-3);
  path(c,'M77 384 Q185 272 198 187 Q244 90 360 106 L412 192 L477 305 L337 461 L184 481 Q179 412 207 343 Q85 361 44 465 Q57 411 77 384Z',root(c,91,380,346,287,'#252135','#382e43','#161624'));
  layer(c,stream,237,188,250,187,sweep*.4-2);
  layer(c,fringe,237,234,242,223,sweep+1.1);
  path(c,'M228 422 Q298 377 285 275 L379 256 L394 454 L215 519 L166 487Z','#242030');
  path(c,'M331 195 L399 181 L397 265 L349 259Z',grad(c,355,201,359,253,'#aa7277','#f0beb3','#ae7881'),'#3b2431',.9);
  if(v.seat&&t<.247){
   // The raised knee hides the outer lapel only in the seated crop.
   // Release that contour *before* the forearm travels down.
   const reveal=soft(t,.068,.148);
   c.save();
   if(reveal<1){
    const x=538+reveal*126;
    c.beginPath();c.moveTo(90,100);c.lineTo(650,100);c.lineTo(650,332);
    c.bezierCurveTo(600,375,x,427,x,494);c.lineTo(x+21,642);
    c.lineTo(90,642);c.closePath();c.clip()
   }
   layer(c,jacketHem);c.restore();
   const edge=soft(t,.176,.247);
   if(edge){
    c.save();c.beginPath();c.rect(0,535,640,102);c.clip();
    c.globalAlpha=edge;layer(c,jacket);c.restore()
   }
  }else layer(c,jacket);
  path(c,'M344 244 Q380 249 402 247 L409 263 Q366 263 343 259Z','#201b2a');
  layer(c,head,359,212,359,213,tiltHead);
  const [ax,ay]=orbit(327,214,359,212,tiltHead);
  at(c,ax,ay,-lean+sin(21*t)*6+5*arc(t,.52,.7),1,()=>{
   path(c,'M-1 -1 L2 0 L3 19 L-2 19Z','#ddd6ea','#342938',1);oval(c,0,0,2.9,2.9,0,'#f4dae7','#371c2c',1)
  });
  if(v.seat){
   c.save();c.translate(374,513);c.rotate(-lean*D);c.translate(-374,-513);
   v.seat.near(c,t);c.restore()
  }
  // The near sleeve passes over the jacket and disappears under the loose lapel.
  const upper=arc(t,.50,.76);
  cylinder(c,sh,E,51,50,cloth);
  link(c,upperCloth,[243,367],[133,370],sh,E,.92);
  layer(c,flap,261,277,261,277,-3+7*upper);
  cylinder(c,E,hand,49,24,cloth,null);
  link(c,lower,[245,453],[381,440],E,hand,.92+.1*upper);
  // Thumb and palm pass behind the folded spine, then the index on top.
  const q=span(t,flick,1),flight=q>0?flightPath(v):null;
  const target=flight?flight(t):contact(t);
  const bank=-18+3*sin(t*12)-31*soft(q,.012,.334)+39*soft(q,.35,1);
  const rise=v.w<=v.h*1.09&&v.mode==='stage';
  const angle=3-7*soft(t,.301,.46)-8*soft(t,.516,flick)
    +(rise?-10*soft(q,.035,.31)+23*soft(q,.32,.925):17*soft(q,.105,.643))+7*soft(q,.738,1);
  const size=.93-.48*soft(q,.0,1),yaw=2+36*soft(q,.1,.78);
  at(c,hx,hy,ha,1,()=>handBack(c,soft(t,.612,.71)));
  c.restore();
  if(q>0&&v.mode==='stage'&&!v.tail){
   c.save();c.lineWidth=1.86;c.strokeStyle='rgba(255,247,251,.84)';c.setLineDash([8,9]);c.beginPath();
   for(let j=0;j<=24;j++)c.lineTo(...flight(lerp(Math.max(flick,t-.244),t,j/24)));
   c.stroke();c.restore()
  }
  if(v.mode!=='stage'||!v.tail)dart(c,...target,bank,angle,yaw,size);
  const [u,w]=orbit(hx,hy,374,513,lean);
  at(c,u,w,ha+lean,1,()=>knuckles(c,t));
  return {target,angleD:angle,roll:bank,dartSize:size,yaw}
 }
}
register(0,objects,view);
})();
