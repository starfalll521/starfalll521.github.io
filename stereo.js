/* 02 — the near arm reaches along the optical axis, while the far hand
   uses the rotating ear cup as its target. */
(()=>{
'use strict';
const {pi,D,sin,cos,lerp,span,soft,arc,curve,turn,orbit,grad,path,line,poly,oval,at,layer,link,cylinder,cloth,sleeve,register}=BStage;
const motion=curve([
 // elbow, gloved wrist, cassette in-plane angle, depth (positive is nearer), nod, shoulder
 [.08,144,428,293,573,55,-351,-17,-3],
 [.245,137,442,302,552,50,-331,-19,-3],
 [.323,141,475,315,468,34,-286,-12,-2],
 [.43,170,491,301,384,5,-245,-4,2],
 [.51,180,476,294,371,-3,-168,0,3],
 [.605,235,438,311,356,5,208,4,5],
 [.667,244,438,324,354,9,234,5,5],
 [.726,210,453,309,378,8,115,2,3],
 [.811,165,493,290,441,-9,-226,-6,-1],
 [.885,165,495,298,426,-4,-234,-1,-3],
 [.945,157,498,301,439,-7,-257,-5,-2],
 [1,166,504,304,441,-3,-263,1,-3]
]);
const cam=curve([[.08,.095,1.12,1.6],[.323,.001,1.02,.3],[.48,-.017,1.01,-1.3],[.62,-.051,1.09,-2.5],[.757,-.047,1.046,-1.6],[.899,.008,1.033,1.1],[1,.023,1.073,1.35]]);
function view(t,w,h,tail,mode){
 const sm=w<=h*1.09,[dx,zoom,angle]=cam(t);
 if(mode==='drawing')return {x:w*.46,y:h*.55,size:w*.884,angle,w,h,mode};
 if(mode==='poster')return {x:w*.69+dx*h*.38,y:h*.552,size:h*1.128,angle,w,h,mode};
 const size=Math.min(w*(sm?1.12:.62),h*(sm?.717:1.014))*zoom*(1+.06*tail);
 return {x:w*(sm?.437:.662)+size*(dx+.056*tail),y:h-size*(.417-.088*tail),size,angle,w,h,mode}
}
function eyelids(c,v){
 if(v<.002)return;
 // Grow the upper lids down to the lower lash line. The original iris
 // remains visible under the moving contour until contact, even mid-scrub.
 const w=soft(v,0,.96),alpha=soft(v,0,.112);
 c.save();c.globalAlpha=alpha;
 let a=lerp(140.6,155.3,w),b=lerp(134,153.8,w),y=lerp(131.8,142.6,w);
 const tint=grad(c,340,132,347,152,'#d5a094','#e9b3a6','#f5cdbb','#f0ccbf');
 path(c,'M321.9 150 Q325 142 326 139.6 Q346 128.6 357 128.7 L369 128.6 L364 '+y+' C355 '+b+' 338 '+a+' 321.9 151.2Z',tint);
 path(c,'M322 150.4 C330 '+(a-3.5)+' 349 '+(b-2.9)+' 363 '+(y-2.3)+' L368.5 '+(y-3.6)+' L364 '+(y+.44)+' L368 '+(y-.55)+' C353 '+(b+1.25)+' 339 '+(a+1.8)+' 322 151.5Z','#2e1c24');
 c.globalAlpha=soft(v,.24,.9)*.49;
 line(c,'M327 145 Q344 141 359 135.5','#a3655b',.86);
 c.globalAlpha=alpha;
 a=lerp(164,177.8,w);b=lerp(161,173.8,w);y=lerp(169.5,173,w);
 path(c,'M271 167.5 Q288 154.7 299.8 161 L300.4 167 C293 '+b+' 280 '+a+' 273 '+(y+.7)+'Z',grad(c,282,161,286,175,'#a76565','#d49f90','#e8bdaf','#edc5b7'));
 path(c,'M300.8 '+(161+6*w)+' C293 '+(b-2.32)+' 281 '+(a-3.94)+' 273 '+(y-2.5)+' L269 '+(y-2.9)+' L272 '+y+' L269 '+(y+1.1)+' C279 '+(a+1.52)+' 290 '+(b+1)+' 300.8 '+(162.5+5*w)+'Z','#241820');
 c.restore()
}
function make(cut){
 const face=cut(5,'M139 0 L499 0 L510 183 L458 238 L417 242 L396 267 L376 244 L364 214 L331 228 Q309 226 279 188 L284 215 L233 209 L228 199 L151 183Z');
 const main=cut(5,'M153 402 L163 348 L141 322 L126 220 L221 194 L256 213 Q302 209 357 252 Q410 243 461 294 L512 455 L553 553 L565 617 L172 617 L157 549 L195 474Z');
 const strap=cut(6,'M364 415 L382 404 L446 506 L469 549 L498 546 L528 616 L425 616 L421 567 L389 465Z');
 const cuff=cut(5,'M88 480 L106 445 Q162 391 237 353 Q263 352 282 348 L312 387 L295 446 Q236 511 144 537 Q95 520 88 480Z');
 const jacket=cut(5,'M92 426 L98 390 Q122 369 134 355 Q157 318 177 290 L226 261 L259 277 L244 350 Q168 389 142 456Z');
 const tab=cut(5,'M151 337 Q180 263 243 245 Q284 238 314 287 Q269 262 218 286 Q184 305 151 337Z');
 const hpFingers=cut(6,'M418 225 Q425 222 430 237 L440 255 Q448 243 447 220 L425 213 Q410 205 426 203 L442 202 L415 190 Q403 182 417 180 L436 185 L428 169 Q428 153 438 168 Q454 181 461 190 L482 226 L486 266 L499 310 L451 328 L436 280Z');
 const right=cut(6,'M436 337 L458 326 L497 304 L522 346 L541 343 L550 391 L588 408 L562 509 L531 533 L477 545 L446 512 L434 436 L451 361Z');
 const grip=cut(2,'M335 350 L347 308 Q348 293 349 281 L350 265 Q355 251 367 246 L370 211 Q381 188 409 193 L520 153 L549 157 L571 268 L499 301 Q459 314 457 336 L432 368 L399 390 L374 390 L357 379Z');
 return (c,t,v)=>{
  const [ex,ey,hx,hy,a,depth,nod,lean]=motion(t),arm=soft(t,.57,.826);
  const k=525/(761-depth);
  const E=[ex,ey],P=[hx,hy],neck=[339,232],sh=[222,348];
  c.save();c.translate(322,567);c.rotate(lean*D);c.translate(-322,-567);
  // Build the jacket underneath the two moving hands and their props.
  path(c,'M151 468 Q111 370 185 287 L347 274 L424 304 L486 407 L443 553 L228 573Z',grad(c,151,378,447,421,'#151622','#322b36','#25222c'),'#27212c',1.1);
  layer(c,main);
  path(c,'M209 449 Q252 339 300 294 L348 249 Q394 249 436 278 L452 331 Q434 314 398 341 L341 478 L291 503 L221 531 L181 550Z',grad(c,172,388,435,373,'#211c28','#282432','#332d37','#191924'));
  path(c,'M338 248 L372 249 L375 293 L359 421 L356 480 L348 475 L353 411Z','#29212d');
  line(c,'M357 250 L355 335 L347 437 L355 504','#8c8389',5);
  line(c,'M358 253 L358 330 L350 435 L358 508','#423543',2);
  path(c,'M277 220 L314 189 L381 185 L382 253 L342 246Z',grad(c,330,207,343,256,'#b17371','#db988d','#f8ccb5'));
  c.save();c.translate(...neck);c.rotate(nod*D);c.translate(-333,-224);
  layer(c,face);
  eyelids(c,Math.max(arc(t,.356,.395),soft(t,.732,.814)));
  // Headphone indicator runs to the track and stays on the ear cup.
  const v1=.08+soft(t,.56,.82)*(.5+.35*sin(66*t));c.globalAlpha=v1;
  c.beginPath();c.ellipse(420,144,22,36,-.13,1.72,4.48);c.strokeStyle='#89ffcd';c.lineWidth=3;c.stroke();
  c.restore();
  path(c,'M141 295 Q220 189 308 235 L355 250 L306 287 Q235 250 149 310Z',grad(c,210,223,220,285,'#483d47','#26222e','#17161d'));
  line(c,'M141 296 Q220 192 308 235','#e8c5b1',2.8);
  poly(c,[[352,249],[368,250],[364,286],[350,286]],'#afaab5','#1e1b25',1.35);
  poly(c,[[356,260],[363,261],[361,278],[354,278]],'#2b2431');
  // Diagonal webbing and a double-slider buckle.
  line(c,'M234 253 L411 514 L439 580','#14131d',31);
  line(c,'M234 253 L411 514 L439 580','#35313d',25);
  line(c,'M244 248 L422 508','#8f7374',1.2);
  layer(c,strap,423,525,419,529,0,.98);
  at(c,317,375,-34,1,()=>{
   path(c,'M-18 -22 L18 -22 L18 22 L-18 22Z',null,'#b7a9a4',5);
   line(c,'M-17 0 L17 0','#dfd5c9',4)
  });
  // Free hand meets a moving point on the headset. No pose swap at contact.
  const contact=orbit(423,170,333,224,nod);
  const earX=contact[0]+6,earY=contact[1]+8;
  const spin=lerp(-25,0,arm)+5*arc(t,.61,.775);
  const [gx,gy]=turn(42,91,spin);
  const edx=lerp(450,earX+gx,arm)+62*sin(pi*arm),edy=lerp(457,earY+gy,arm)-20*arc(t,.60,.812);
  const hE=[526-32*arm+36*arc(t,.575,.828),542-102*arm];
  cylinder(c,[426,349],hE,48,55,cloth);
  const rw=[edx,edy];
  cylinder(c,hE,rw,50,23,cloth);
  layer(c,hpFingers,457,271,edx,edy,spin,1);
  link(c,right,[507,487],[480,312],hE,[edx+16,edy+39],1);
  // The front sleeve reaches towards the viewer, its cuff expanding in perspective.
  cylinder(c,sh,E,58,58,cloth);
  link(c,jacket,[217,306],[135,428],sh,E,1.06);
  layer(c,tab,229,292,224,290,-1+7*arc(t,.445,.78));
  const big=soft(t,.448,.618)*(1-soft(t,.683,.81));
  cylinder(c,E,P,54,26+10*big,cloth);
  link(c,cuff,[153,474],[285,368],E,P,1+.139*big);
  const [tx,ty]=turn(89*k,-115*k,a);
  layer(c,grip,391,358,hx,hy,a,k);
  at(c,hx,hy,a,k,()=>{
   c.translate(-391,-358);
   for(const [x,y] of [[450,237],[513,222]]){
    c.save();c.translate(x,y);c.rotate(t*14);c.fillStyle='#e5eee5a6';
    for(let n=0;n<6;n++){c.rotate(pi/3);c.fillRect(6,-1.5,3,3)}
    c.restore()
   }
  });
  c.restore();
  return {target:orbit(hx+tx,hy+ty,322,567,lean)}
 }
}
register(1,make,view);
})();
