/* 03 — ollie. The trucks, shoes and hands have separate frames of
   reference. Ankles ride the deck. The knees meet the animated hip. */
(()=>{
'use strict';
const {pi,D,sin,cos,lerp,span,soft,arc,curve,turn,orbit,grad,path,line,poly,oval,at,layer,link,cylinder,cloth,register}=BStage;
// deck pitch, weight shift, hip height relative to deck, torso roll,
// front & back shoulder, front & back elbow, gaze, headwind
const act=curve([
 [.03,0,24,259,-6, 12, 16, -9, 19,  5, 3],
 [.21,0,12,266,-2, 13, 11, -6, 18, -6, 4],
 [.36,0,39,342,-14, 0, 27,-12, 24,  1,12],
 [.421,9,33,290,-8, 8,  9, 7,  1,  5, 8],
 [.505,14,9,265,4, 19,-15, 2,-9, -3,-7],
 [.616,3,-6,321,2, 30, -5,13,-3, 0,-3],
 [.683,-3,-9,310,0, 31, -5,11, -7, 1,-2],
 [.789,-1.2,-13,262,-4, 18,  0, 4,-9, -4,0],
 [.821,0,-4,282,-6, 9,  5,-4,  7, -4, 4],
 [.865,0,11,343,-13, 0,13,-15, 17, 0,12],
 [.947,0,16,283,-5, 6,22,-6,18, 1,1],
 [1,0,12,267,-3, 12, 20,-9,15,  4,-4]
]);
const cam=curve([[.04,.135,1.018,-1],[.285,.039,1.09,-3],[.408,.016,1.19,-3.2],[.526,-.02,1.04,3.6],[.651,-.045,1.014,4.7],[.805,-.094,1.075,-1.6],[.884,-.122,1.146,-2.6],[1,-.154,1.098,0]]);
function jump(t){const u=span(t,.421,.821);return 4*u*(1-u)}
function view(t,w,h,tail,mode){
 const sm=w<h*1.09,[dx,zoom,angle]=cam(t);
 if(mode==='drawing')return {x:w*.485,y:h*.57+jump(t)*h*.08,size:w*.756,angle,w,h,mode};
 if(mode==='poster')return {x:w*.69+dx*h*.33,y:h*(.54+.08*jump(t)),size:h*.88,angle,w,h,mode};
 const size=Math.min(w*(sm?.914:.55),h*(sm?.561:.717))*zoom*(1+.08*tail);
 const lag=jump(t-.033)*.127;
 return {x:w*(sm?.532:.67)+size*(dx*(sm?.61:1)+.035*(1-tail)),y:h*(sm?.599:.485)+size*(lag+.12*tail),size,angle,w,h,mode}
}
const fabric=['#716577','#4d4053','#312d3c','#2c2735','#201e28','#353140'];
function solve(H,A,flip,crouch){
 const dx=A[0]-H[0],dy=A[1]-H[1],d=Math.hypot(dx,dy);
 const a=Math.max(102-10*crouch,d*.445+.2),b=Math.max(135-10*crouch,d*.555+.2);
 const u=(a*a-b*b+d*d)/(2*d),n=Math.sqrt(Math.max(a*a-u*u,0))*flip;
 return [H[0]+(dx*u-dy*n)/d,H[1]+(dy*u+dx*n)/d]
}
function make(cut){
 const board=cut(7,'M57 523 L97 532 L123 552 L198 552 L237 532 L409 532 L431 551 L496 550 L514 515 L586 522 L589 623 L63 623Z');
 const leftBoot=cut(7,'M126 481 L147 463 L151 457 L189 456 L203 462 L214 492 L220 521 L215 550 L137 550Z');
 const rightBoot=cut(7,'M387 478 L431 450 L444 447 L463 470 L504 487 L523 519 L512 543 L433 551 L406 549Z');
 const trouserL=cut(7,'M184 341 Q190 312 214 292 Q267 253 303 289 L303 322 Q290 357 220 366 L175 365Z');

 const leftCalf=cut(6,'M212 294 L254 314 Q244 355 210 405 L174 402 L166 388 L178 323Z');
 const rightCalf=cut(6,'M429 329 L466 350 C461 380 430 409 414 438 L378 429 L387 382 L405 346Z');
 const padL=cut(6,'M247 249 Q274 248 274 283 Q266 311 234 321 Q199 323 208 287 Q215 256 247 249Z');
 const padR=cut(6,'M425 296 Q464 284 480 318 Q481 352 451 367 Q424 369 414 337 Q407 312 425 296Z');
 const hip=cut(6,'M288 287 L319 274 L388 277 L413 313 L374 356 L342 377 L285 366 L264 302Z');
 const head=cut(6,'M135 3 L412 2 L398 110 L362 113 L342 124 L311 130 L323 144 L300 145 L284 153 Q273 171 255 163 L256 177 L217 173 L207 164 L135 168Z');
 const jacket=cut(6,'M233 165 Q267 151 277 152 L333 121 L361 133 L384 166 L390 201 Q383 231 376 252 L397 294 Q348 308 298 281 L296 254 Q266 248 257 211 L237 194Z');
 const flap=cut(6,'M364 175 Q387 196 398 184 Q455 162 480 206 L460 251 Q408 206 369 240Z');
 const upperL=cut(6,'M127 253 Q123 198 232 162 Q258 177 272 224 C239 234 210 253 199 274 L160 286 L139 267Z');
 const upperR=cut(6,'M337 121 L351 112 L381 114 L428 85 L466 88 L484 109 Q448 171 395 184 L352 176Z');
 const armL=cut(6,'M34 325 L99 277 L121 262 Q132 251 159 262 L169 279 L134 310 L133 364 L30 360Z');
 const armR=cut(6,'M458 112 L468 96 L532 51 L595 25 L615 61 L582 131 L501 124 L477 137Z');
 const waist=[342,326],shoes=[[175,474],[434,466]];
 return (c,t,v)=>{
  const [pitch,dx,y,a,l,r,fl,fr,gaze,breeze]=act(t),u=jump(t);
  const height=u*112,hop=u*12-.5*Math.abs(pitch)+122*sin(Math.abs(pitch)*D)*(1-u);
  const X=300-22*soft(t,.35,.87),Y=550-height-hop;
  const deck=(x,y)=>{const [p,q]=turn(x-314,y-550,pitch);return [X+p,Y+q]};
  const [L,R]=shoes.map(s=>deck(...s));
  const P=[X+dx+7,y-height-hop];
  const trunk=(x,y)=>{const [p,q]=turn(x-342,y-326,a);return [P[0]+p,P[1]+q]};
  const LH=trunk(305,333),RH=trunk(371,342);
  const bent=soft(y,264,347);
  const LK=solve(LH,L,1,bent),RK=solve(RH,R,-1,bent);
  // The projected space between the wheels and their shadow measures airtime.
  oval(c,X,604,195-56*u,7+3*u,0,'rgba(10,16,30,'+(.4-.25*u)+')');
  for(const [p,q,dir] of [[0,0,1],[236,1,-1]]){
   at(c,X-169+p,601+q,0,dir,()=>{
    const kick=arc(t,.83,.912);
    for(let j=0;j<3;j++)if(kick>.002)line(c,'M0 -2 Q-31 -3 '+(-60-j*16)*kick+' '+(-21+j*9)*kick,'#e5fbff',3*kick)
   })
  }
  layer(c,board,314,550,X,Y,pitch);
  for(const x of [202,438]){
   const move=deck(x,587);at(c,...move,65+pitch-t*962,1,()=>{
    for(let j=0;j<3;j++){c.rotate(pi*2/3);path(c,'M-2 -11 L-1 -15 L3 -15 L4 -11Z','#6a8c9f')}
   })
  }
  // Jacket and hip follow the centre of mass, the wind lifts the loose hem.
  layer(c,hip,...waist,...P,a);
  cylinder(c,LH,LK,43,31,fabric);
  link(c,trouserL,[273,313],[201,345],LH,LK,1.03);
  cylinder(c,RH,RK,40,31,fabric);
  // Curved seam and a stripe wrapping around the near leg.
  const b=Math.atan2(RK[1]-RH[1],RK[0]-RH[0]);
  const d=Math.hypot(RK[1]-RH[1],RK[0]-RH[0]);
  at(c,...RH,b/D,1,()=>{
   c.scale(d/105,1);
   path(c,'M-28 -10 Q-13 -46 32 -38 L103 -31 Q68 -22 66 14 Q22 13 -23 17Z',grad(c,0,-37,28,36,'#574859','#3e3445','#302834','#302934'));
   path(c,'M7 -41 L25 -39 Q63 -23 68 33 L53 34 Q51 -15 7 -41Z',grad(c,12,-35,62,32,'#fce3cd','#aba5c3','#767990'));
   path(c,'M21 -39 L34 -38 Q73 -20 75 28 L67 32 Q61 -17 21 -39Z','#80c4f2');
   line(c,'M-2 -21 Q14 -10 22 4','#2b2331',2)
  });
  cylinder(c,LK,L,32,17,fabric);
  cylinder(c,RK,R,33,19,fabric);
  link(c,leftCalf,[230,299],[193,398],LK,L,1);
  link(c,rightCalf,[441,338],[394,432],RK,R,1);
  layer(c,leftBoot,175,474,...L,pitch);
  layer(c,rightBoot,434,466,...R,pitch);
  const lean=(A,B)=>Math.atan2(B[1]-A[1],B[0]-A[0])/D;
  layer(c,padL,239,286,...LK,lean(LK,L)-110,.99);
  layer(c,padR,444,329,...RK,lean(RK,R)-112,.99);
  c.save();c.translate(...P);c.rotate(a*D);c.translate(-342,-326);
  layer(c,flap,373,207,373,203,breeze*.85);
  // Wrists are children of their elbows, elbows are children of the shoulders.
  const left=orbit(157,265,238,206,l),right=orbit(463,115,366,150,r);
  layer(c,armL,157,265,...left,l+fl);
  layer(c,armR,463,115,...right,r+fr);
  layer(c,upperL,238,206,238,206,l);
  layer(c,upperR,366,150,366,150,r);
  cylinder(c,[286,144],[294,175],20,22,['#b07674','#f7cbb3','#ba8277']);
  layer(c,jacket);
  layer(c,head,292,154,292,154,gaze-.3*a);
  c.restore();
  return {target:[X,Y+9],air:u,roll:pitch}
 }
}
register(2,make,view)
})();
