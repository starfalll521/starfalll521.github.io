/* 04 — rain. One shaft joins the canopy, runner, curved grip and hand.
   The ribs rotate around the crown in perspective. */
(()=>{
'use strict';
const {pi,D,sin,cos,lerp,span,soft,arc,curve,turn,orbit,grad,path,line,poly,oval,at,layer,link,cylinder,cloth,register}=BStage;
const act=curve([
 // grip, shaft pitch, opening fraction, elbow / palm, palm angle / depth, head, coat, drag
 [.065,200,495,-15,0,479,474,408,497,-80,-219,5,5,1],
 [.235,184,467,-8,.015,478,491,394,507,-74,-232,9,3,-5],
 [.323,182,405,-3,.05,477,507,397,517,-70,-231,5,1,-9],
 [.39,151,320,4,.17,469,510,423,525,-59,-219,-3,-3,4],
 [.5,185,266,9,.83,466,488,454,500,-48,-214,-8,-4,13],
 [.555,202,343,10,1,441,476,458,481,-43,-206,-6,-4,15],
 [.608,214,394,7,.977,443,482,467,480,-41,-178,-1,-1,8],
 [.685,220,384,8,.998,449,496,470,478,-30,-159,0,-1,-5],
 [.81,224,396,8,1,465,467,542,431,-4,4,4,1,-10],
 [.898,224,402,9,.994,477,465,546,406,2,64,2,2,4],
 [1,223,396,8,1,479,454,540,406,0,40,0,.5,-1]
]);
const cam=curve([[.045,.082,1.01,-2.5],[.247,.012,.948,-1.4],[.342,.009,.879,.42],[.452,.024,.752,1.28],[.525,.038,.751,1.64],[.625,.021,.884,.49],[.83,.006,.895,.68],[1,-.008,.901,-.33]]);
function view(t,w,h,tail,mode){
 const sm=w<h*1.09,[dx,zoom,angle]=cam(t);
 if(mode==='drawing')return {x:w*.482,y:h*.61,size:w*.75,angle,w,h,mode};
 if(mode==='poster')return {x:w*.663+dx*h*.3,y:h*.611,size:h*.937,angle,w,h,mode};
 const size=Math.min(w*(sm?1.003:.583),h*(sm?.698:.998))*zoom*(1+tail*.113);
 return {x:w*(sm?.488-.052*soft(t,.69,.861):.69)+size*(dx+.064*tail),y:h-size*((sm?.564:.437)-.07*tail),size,angle,w,h,mode}
}
const colours=['#e5d1ff','#bf94e2','#976bbd','#8e63b8','#b582ca','#d0b1f0','#ebcdff','#bf9dea','#a375dc','#d6aaff'];
function parasol(c,open,phase){
 // Ten ribs and the sliding runner share the shaft, first behind the
 // performer, then a separate near edge hangs in front of the hair.
 const a=.068+1.007*open,r=435*sin(a),h=435*cos(a),zTilt=.24;
 const nodes=[];
 for(let j=0;j<=10;j++){
  const b=j*pi/5+phase,z=sin(b),x=r*cos(b)*(1+.027*z),y=h-r*z*zTilt;
  nodes.push({x,y,z,m:x*(.505+.224*open),n:y*(.48-.432*open)-3*open})
 }
 const segments=[...Array(10).keys()].sort((i,j)=>nodes[i].z+nodes[i+1].z-nodes[j].z-nodes[j+1].z);
 const tips=(a,b)=>[(a.x+b.x)*.492,(a.y+b.y)*.5-8-22*open];
 function panel(j){
  const p=nodes[j],q=nodes[j+1],k=(p.z+q.z)*.5;
  const tile=new Path2D();
  tile.moveTo(0,0);tile.quadraticCurveTo(p.m,p.n,p.x,p.y);
  tile.quadraticCurveTo(...tips(p,q),q.x,q.y);tile.quadraticCurveTo(q.m,q.n,0,0);
  c.save();
  const mid=(p.x+q.x)*.5;
  const face=k>0;
  const tint=face?['#f4eaff','#dbc6ff',colours[(j+6)%10],colours[j],'#9873db']:['#342343','#352752','#644692','#9770ba','#b99be6'];
  path(c,tile,grad(c,0,-4,mid,(p.y+q.y)*.517,...tint),'#39263f',1.7);
  c.clip(tile);
  if(k>-.45){
   const mark=grad(c,p.x*.45,0,p.x*.85,h*.65,'#ffffff00','#ffffff7c','#ffffff0d','#faeefeac','#fce8ff19','#ffffff00');
   path(c,'M0 0 L'+p.x+' '+(p.y*1.2)+' L'+q.x+' '+(q.y*.93)+'Z',mark);
   c.globalAlpha=.42;
   c.beginPath();c.moveTo(p.x*.4,p.y*.21);c.lineTo(p.x*.69,p.y*.53);
   c.lineTo(q.x*.85,q.y*.72);c.closePath();c.fillStyle='#faf2ff59';c.fill()
  }
  if(face){
   const hx=p.x*.65+q.x*.06,hy=p.y*.395,jit=sin(phase*21+j*2.4);
   oval(c,hx,hy,Math.max(1,3+2*jit),4+jit,11,'#f9eeffbc','#c4aeddb0',1);
   line(c,'M'+(hx-6)+' '+(hy+4)+' l-1 6','#fff5ffdb',2);
   if(j%2===0){
    at(c,mid*.72,p.y*.42,15,open,()=>{
     path(c,'M0 -18 Q.5 -1 10 0 Q1 .5 0 18 Q-1 1 -10 0 Q-1 -1 0 -18Z','#fff9fd')
    })
   }
  }
  c.restore();
  const rib=new Path2D();rib.moveTo(0,0);rib.quadraticCurveTo(p.m,p.n,p.x,p.y);
  path(c,rib,null,k>0?'#795588':'#2e2035',4.1);
  path(c,rib,null,k>0?'#ffe9ff':'#c9a9e4',1.7);
  const rim=new Path2D();rim.moveTo(p.x,p.y);rim.quadraticCurveTo(...tips(p,q),q.x,q.y);
  path(c,rim,null,'#563c71',5.6);path(c,rim,null,face?'#fff9ff':'#e8c9fa',2.56);
  oval(c,p.x,p.y,3.1,5,-.14*p.x,'#ead3ff','#3c2a48',1.5)
 }
 const near=j=>nodes[j].z+nodes[j+1].z>=0;
 for(const j of segments)if(!near(j))panel(j);
 cylinder(c,[0,-7],[0,446],4,5,['#292433','#e2d5ed','#867789','#5b4e6c','#2c202e']);
 const runner=191-open*86;
 for(let j=0;j<10;j++){
  const u=nodes[j],x=.5*u.m+.25*u.x,y=.5*u.n+.25*u.y;
  if(open>.009){
   const d='M0 '+runner+' L'+x+' '+y;
   line(c,d,'#45334c',4.2);line(c,d,'#decde2',1.6);
   oval(c,x,y,3.2,2.4,0,'#766080','#3a324a',1)
  }
 }
 cylinder(c,[0,runner-4],[0,runner+5],7,7,['#443c4d','#fbf0ff','#705388','#39273e']);
 const front=()=>{
  // Cast the lip's shadow across the crown. It follows the five near ribs
  // without touching the eyes when the hand tilts the shaft.
  if(open>.865){
   c.save();c.globalAlpha=soft(open,.865,.986);
   const shade=new Path2D();
   shade.moveTo(nodes[0].x,nodes[0].y);
   for(let i=0;i<5;i++){
    const p=nodes[i],q=nodes[i+1];shade.quadraticCurveTo(...tips(p,q),q.x,q.y)
   }
   for(let i=5;i>0;i--){
    const p=nodes[i],q=nodes[i-1],m=tips(p,q);
    shade.quadraticCurveTo(m[0],m[1]+21,q.x,q.y+16)
   }
   path(c,shade,grad(c,0,69,0,206,'#22143386','#2b1b4582','#3622533c','#2b1b4517'));
   c.restore()
  }
  for(const j of segments)if(near(j))panel(j);
  cylinder(c,[0,-11],[0,0],4,8,['#352840','#c4abc8','#3a3044'])
 };
 // As the runner opens the fabric crosses the depth of the fringe high
 // above the head. Until then the whole canopy is behind the character.

 if(open<.42){
  c.save();c.globalAlpha=1-soft(open,.09,.42);
  path(c,'M-32 338 Q0 343 32 338 L32 352 Q0 357 -32 352Z',grad(c,-31,339,29,339,'#885f9f','#efcaff','#a786c0'),'#573d62',1);
  oval(c,15,347,3.5,3.5,0,'#eae1ed','#46384a',1);c.restore()
 }
 const left=nodes[5],right=nodes[0];
 return {paintFront:front,tips:[left,right],r,h}
}
function make(cut){
 const head=cut(3,'M241 207 Q240 168 246 144 Q248 93 277 64 Q287 57 311 62 Q325 31 391 78 Q440 112 456 180 L464 219 L440 252 L423 244 L405 234 L391 253 Q383 269 347 255 L308 245 L332 261 L282 259 Q238 259 241 207Z');
 const collar=cut(3,'M213 355 L194 308 L225 262 L293 259 L346 239 L441 248 L463 282 L542 286 L563 378 L512 408 L487 445 L494 528 L545 600 L546 618 L160 618 L154 568 L234 488 L254 397Z');
 const braidA=cut(3,'M399 219 L447 182 Q484 240 468 292 Q464 330 416 326 L400 289Z');
 const braidB=cut(3,'M425 297 Q467 299 443 334 Q405 359 406 387 L386 412 L366 392 Q366 313 425 297Z');
 const braidC=cut(3,'M368 376 Q384 360 413 387 Q382 441 442 509 L399 524 Q313 487 368 376Z');
 const tip=cut(3,'M394 510 Q404 484 438 488 Q523 544 474 618 L388 618 L409 551Z');
 const handle=cut(3,'M211 396 L223 376 L237 368 L263 365 L271 358 L293 381 L274 417 L269 444 L316 442 L308 499 L226 511 L207 456Z');
 const arm=cut(3,'M140 464 Q150 432 202 428 Q231 460 262 469 L259 503 Q228 556 174 557 Q143 524 140 464Z');
 const cuff=cut(3,'M417 455 Q442 401 482 385 Q515 360 553 399 Q479 396 480 477 L494 519 Q416 549 417 455Z');
 const palm=cut(3,'M493 460 Q489 438 512 426 Q521 411 540 410 L568 403 L603 388 L609 419 L565 430 L565 449 Q567 451 609 474 L605 502 L560 462 L568 510 L554 530 L537 482 L532 531 L516 521 L514 478 L489 514 L477 502 L493 471Z');
 return (c,t,v)=>{
  const [hx,hy,a,open,ex,ey,px,py,reach,depth,look,tilt,breeze]=act(t);
  const scale=577/(600-depth);
  c.save();c.translate(345,557);c.rotate(tilt*D);c.translate(-345,-557);
  const [dx,dy]=turn(0,-444,a),hub=[hx+dx,hy+dy];
  let fabric;
  at(c,...hub,a,1,()=>{fabric=parasol(c,open,-.117+.157*t)});
  path(c,'M182 584 L503 586 L529 617 L523 752 L165 752 L163 610Z',grad(c,188,561,485,602,'#3a3144','#211d2c','#43354c','#241a2d'));
  line(c,'M345 591 L346 746','#9c90ab',3.5);
  line(c,'M229 610 L182 702','#654677',5);
  layer(c,collar);
  path(c,'M282 261 Q316 257 327 271 L403 266 L455 277 L394 341 L357 422 L304 349Z',grad(c,318,251,355,352,'#382f44','#1f1b2b','#2d2638'));
  path(c,'M324 242 L399 223 L405 260 Q359 278 329 255Z',grad(c,333,240,340,269,'#ae746e','#efb5a0'));
  path(c,'M393 323 L409 268 L463 296 L427 331 L390 369Z','#4b3861');
  path(c,'M224 277 Q280 245 302 255 Q300 297 319 323 L288 296Z',grad(c,267,259,278,313,'#ba92bd','#6a4e79','#362637'));
  line(c,'M312 268 L351 343 L416 272','#e2d5ef',1.6);
  poly(c,[[339,340],[364,340],[364,356],[342,356]],'#bba6c4','#17111e',1.6);
  poly(c,[[340,341],[362,341],[341,353]],'#eedbfb');
  // Clean backplate under the braid and sleeves.
  path(c,'M203 419 L252 332 Q319 366 341 436 L339 536 Q305 560 249 562 L219 483Z',grad(c,221,399,335,469,'#433244','#241d2c','#211c2b'));
  path(c,'M346 442 Q379 366 488 340 L493 526 L512 618 L346 618Z',grad(c,342,403,462,439,'#282235','#34273a','#1f182a'));
  line(c,'M243 337 Q325 380 345 436 L345 611','#9993a3',3.6);
  line(c,'M347 437 Q388 360 500 336','#bab0c2',3);
  line(c,'M341 451 L341 613','#584958',1.7);
  line(c,'M261 559 L227 615','#774781',4);
  oval(c,261,559,6,6,0,'#ab9fb5','#33273c',1);
  // Behind the cheek a strand leads the inertial motion of the braid.
  at(c,355,244,look,1,()=>{
   path(c,'M-98 -119 Q-175 12 -89 3 Q-154 0 -98 -119Z','#3a3048','#251d33',1);
   path(c,'M60 -124 C126 -46 162 1 66 10 C172 7 123 -55 60 -124Z','#4f445c','#201934',1)
  });
  const elbow=[149+35*soft(t,.265,.66),509+(hy-399)*.68];
  cylinder(c,[245,367],elbow,48,49,cloth);
  cylinder(c,elbow,[hx-8,hy+19],51,32,cloth);
  link(c,arm,[195,501],[242,432],elbow,[hx-13,hy+36],.91);
  cylinder(c,hub,[hx,hy],4,6,['#342a40','#f0e5eb','#574864','#4b3e4c']);
  if(open<.863)at(c,...hub,a,1,fabric.paintFront);
  at(c,hx,hy,a-14,1,()=>{
   oval(c,-15,42,37,34,34,'#1d1a2a','#81588d',5);
   oval(c,-13,34,36,32,34,'#201927','#a480af',4)
  });
  layer(c,handle,255,400,hx,hy,a-14,.997);
  layer(c,head,355,244,355,244,look);
  const root=orbit(438,248,355,244,look);
  const braid=[[braidA,438,248,424,311,breeze*.47+look*.52],[braidB,424,311,386,387,breeze*.75],[braidC,386,387,419,502,breeze*1.165],[tip,419,502,457,590,breeze*1.35+3*sin(t*26)]];
  let anchor=root;
  for(const [part,x,y,endX,endY,angle] of braid){
   layer(c,part,x,y,...anchor,angle);
   const [u,w]=turn(endX-x,endY-y,angle);anchor=[anchor[0]+u,anchor[1]+w]
  }
  // The palm uncurls towards the camera while retaining contact with the cuff.
  const E=[ex,ey],W=[px,py];
  cylinder(c,[476,378],E,47,52,cloth);
  path(c,'M435 395 Q447 337 505 346 L526 388 Q489 368 435 408Z',grad(c,469,349,493,395,'#aa8a9a','#685365','#332a3f','#211a2e'));
  cylinder(c,E,W,51,47*scale,cloth);
  link(c,cuff,[460,484],[516,434],E,W,.94);
  at(c,px,py,reach,scale,()=>{
   oval(c,0,0,48,47,0,'#18141f','#ad83b7',5);
   oval(c,2,0,41,43,0,'#281c32','#63466d',3)
  });
  layer(c,palm,508,447,px,py,reach,scale);
  const [u,w]=turn(42*scale,4*scale,reach),point=[px+u,py+w];
  // Each bead starts at the actual right rib. Use the release and catch
  // poses as world-space anchors so wind and gravity still match the hand
  // if the shot is rewound or held halfway through the fall.
  for(let i=0;i<2;i++){
   const start=.794+i*.086,q=span(t,start,start+.116);
   if(q<=0||q>=1)continue;
   const x=point[0],y=point[1],z=span(q,.66,1);
   if(!z){
    const launch=act(start),[sx,sy,ang,f]=launch,lean=launch[11];
    const r=435*sin(.068+1.007*f),h=435*cos(.068+1.007*f),phase=-.117+.157*start;
    const [dx,dy]=turn(r*cos(phase)*(1+.027*sin(phase)),h-444-r*sin(phase)*.24,ang);
    const [ax,ay]=orbit(sx+dx,sy+dy,345,557,lean);
    const caught=act(start+.116*.66),[,,,,,,cx,cy,rotation,depth]=caught;
    const [tx,ty]=turn(42*577/(600-depth),4*577/(600-depth),rotation);
    const [bx,by]=orbit(cx+tx,cy+ty,345,557,caught[11]);
    const fall=q/.66;
    const [xx,yy]=orbit(lerp(ax,bx,fall),lerp(ay,by,fall*fall),345,557,-tilt);
    oval(c,xx,yy,2.84,3.3+4*fall,10-tilt,'#f2f6ff','#8368ae',.61);
   }
   else{
    c.save();c.globalAlpha=1-z;
    oval(c,x,y,z*22+2,z*7,-22,null,'#f5faff',2.2);
    for(let j=-2;j<=2;j++)oval(c,x+12*j*z,y-57*z*(1-z)*(2-.36*Math.abs(j)),1.5,3,j*28,'#f8f0ff');
    c.restore()
   }
  }
  if(open>=.863)at(c,...hub,a,1,fabric.paintFront);
  const local=(x,y)=>{const [u,v]=turn(x,y,a);return orbit(hub[0]+u,hub[1]+v,345,557,tilt)};
  const roof=[local(0,-3),...fabric.tips.map(p=>local(p.x,p.y))];
  c.restore();
  return {target:orbit(...point,345,557,tilt),open,roof}
 }
}
register(3,make,view)
})();
