/* The full cover and the first close-up have a common shoulder, arm,
   fingers, plane and face. The seat passes below frame during the dolly. */
(()=>{
 const {D,turn,layer,at,grad,path,poly,line,oval,curve,soft,lerp}=BStage;
 const S=.411,OX=25,OY=2;
 const crop=(img,rig,d)=>{
  const v=d.match(/[-+]?(?:\d+\.?\d*|\.\d+)/g).map(Number);
  const X=v.filter((n,j)=>j%2===0),Y=v.filter((n,j)=>j%2===1);
  const x=Math.max(0,Math.min(...X)-2),y=Math.max(0,Math.min(...Y)-2);
  const w=Math.min(350,Math.max(...X)+2)-x,h=Math.min(525,Math.max(...Y)+2)-y;
  const b=rig.make(Math.ceil(w*3),Math.ceil(h*3)),c=b.getContext('2d');
  c.scale(3,3);c.translate(-x,-y);c.clip(new Path2D(d));c.drawImage(img,0,0,350,525);
  return ctx=>ctx.drawImage(b,x,y,b.width/3,b.height/3)
 };
 function makeSeat(rig,img){
  const leg=crop(img,rig,'M147 220 L157 207 L223 208 L218 237 L217 278 L236 300 Q249 319 226 352 L194 402 L189 523 L106 525 L139 411 L166 395 Q171 378 177 365 Q184 350 195 338 Q202 333 189 329 Q169 323 151 317 L142 321 L90 317 L97 291 L114 265Z');
  const boot=crop(img,rig,'M236 200 C246 182 262 154 276 150 C301 151 317 172 298 221 L302 260 L341 291 L323 311 L322 321 L282 328 L247 320 L243 314 L255 284 L263 258 L267 209 L272 179 L255 192 L238 207Z');
  const hips=crop(img,rig,'M137 210 L235 206 L229 228 L200 257 L152 320 L101 319 L97 299 L132 247Z');
  const arm=rig.cut(7,'M381 455 Q376 436 389 422 L413 421 Q423 423 432 429 L473 453 Q485 459 491 467 L510 487 L531 531 Q521 533 516 525 L495 496 L497 550 Q487 554 482 534 L476 506 L480 553 Q468 555 466 541 L462 514 L453 493 L453 541 Q443 542 442 526 L435 489 Q418 480 402 454Z');
  function space(c){c.scale(1/S,1/S);c.translate(-OX,-OY)}
  const motion=curve([[0,0,0,0,0],[.08,0,0,0,1],[.12,1,4,1,2],[.163,3,19,4,3],[.207,6,57,9,5],[.257,18,115,18,10],[.329,26,191,22,14]]);
  function rear(c,t){
   const [px,dy,roll,hang]=motion(t);
   c.save();space(c);
   path(c,'M16 318 L316 318 L336 329 L336 334 L326 340 L326 361 L336 367 L336 370 L15 370 L15 366 L24 359 L24 336 L15 330Z',grad(c,0,316,1,370,'#746077','#312737','#1c1b26','#393040','#191523'),'#1f1927',1.6);
   path(c,'M15 330 L336 330 M16 366 L335 366 M25 361 L326 361','#201b29','#766174',1.4);
   path(c,'M24 336 L326 336 L326 358 L305 343 L42 343 L25 361Z','#0a081473');
   path(c,'M24 366 L52 331 L74 331 L47 366Z','#e74375');
   line(c,'M27 350 L29 336 L46 336 M326 350 L326 358 L319 363','#e4b5b0',.8);
   oval(c,164,323,99,5,-.4,'#1e1728');
   // Underside of the jacket and the wind-blown rear lapel.
   path(c,'M104 119 L204 154 L195 247 L155 319 L96 320 Q60 298 29 314 Q72 273 87 226 Q78 176 104 119Z',grad(c,39,196,147,281,'#514156','#251e38','#201928','#311b33','#140f20'),'#1a1521',1);
   path(c,'M36 309 Q114 240 93 173 L146 217 L96 319 Q81 303 36 309Z','#782145');
   path(c,'M64 295 Q119 247 117 213 L141 225 L99 309Z','#301b30');
   path(c,'M96 320 L37 314 L52 307 Q77 303 96 320Z','#231b2e');
   line(c,'M32 312 Q60 283 73 255','#ad8393',1.25);
   // The sitting and moving drawings have the same buckle and chain.
   // Register their centres once. Sliding the hips independently here
   // would uncover the background or give the character a second belt.
   c.save();c.translate(6.8,10.65);
   path(c,'M125 209 Q152 196 181 201 L211 202 L222 220 L226 244 L198 276 L124 300 L110 268Z',grad(c,135,248,213,240,'#3f3445','#2b2030','#211828'));
   hips(c);leg(c);c.restore();
   c.restore()
  }
  function near(c,t){
   const [px,dy,roll,hang]=motion(t);
   c.save();space(c);
   const shift=soft(t,.126,.235);
   // A heavy seam runs down from the lapel into the skirt.
   if(shift<1){
    c.save();c.globalAlpha=1-shift;
    path(c,'M57 310 Q102 250 107 199 Q129 191 155 163 Q150 202 133 250 L91 318Z',grad(c,97,221,146,240,'#412c42','#2b2338','#171420'),'#211b2a',1);
    path(c,'M71 314 L83 306 Q128 263 143 209 Q136 263 93 320Z','#db346d');
    path(c,'M77 295 Q115 244 111 198 L145 185 Q116 205 111 255 Q93 287 77 295Z','#251d30');
    path(c,'M94 304 Q114 288 134 239 Q136 236 141 224 Q132 268 102 304Z','#342133');
    line(c,'M90 319 Q132 279 151 204','#d0a5a0',1.2);
    line(c,'M89 316 Q130 274 149 204','#766076',1.64);
    c.restore()
   }
   if(t<.313){
    c.save();
    const settle=soft(t,.125,.246);
    BStage.cylinder(c,[230,154+settle*133],[251+px*.43,166+dy],20,21,BStage.cloth);
    c.restore()
   }
   c.translate(206+px,244+dy);c.rotate(roll*D);c.translate(-206,-244);
   boot(c);
   if(t<.3){
    path(c,'M205 228 Q228 197 245 175 Q262 153 283 158 L302 176 Q297 198 274 197 Q264 197 261 211 Q252 252 235 303 Q197 269 205 228Z',grad(c,207,162,246,189,'#45394b','#302533','#241e2c','#312639'),'#191522',.61);
    path(c,'M211 254 Q217 211 259 178 Q231 215 225 243 L228 273Z','#211e29');
    path(c,'M218 279 Q234 252 254 221 Q243 255 235 298 L230 295Z','#231c2b')
   }
   path(c,'M223 164 Q247 121 282 151 L306 166 L287 180 L247 174 L212 209Z',grad(c,249,142,263,182,'#58405b','#2b2338','#19141d','#35273b'),'#241a26',1.12);
   path(c,'M241 150 Q255 132 277 141 L288 148 Q263 144 246 159Z','#f1769f');
   line(c,'M244 153 Q263 138 281 148','#ffabbb',1.27);
   line(c,'M247 161 Q261 150 278 155','#cf3270',2.7);
   // Relaxed far hand resting on the raised knee.
   at(c,276,159,-9+hang,.39,()=>{layer(c,arm,394,441,0,0)});
   c.restore()
  }
  const cover=(x,y,k)=>({x:x+(OX+313.5*S)*k,y:y+(OY+313.5*S)*k,size:627*S*k,angle:0,seat,mode:'seat',w:350*k,h:525*k});
  const seat={rear,near,cover};
  return seat
 }
 function approach(view,t,seat,rect){
  const k=Math.min(rect.width/350,rect.height/525),left=rect.left+(rect.width-k*350)*.5;
  const top=rect.top+(rect.height-k*525)*rect.bottom;
  const a=seat.cover(left,top,k);
  const v=soft(t,.001,.211),z=soft(t,.002,.186);
  const angle=lerp(0,view.angle,z);
  const x=lerp(a.x,view.x,v),size=lerp(a.size,view.size,z);
  const y=lerp(a.y,view.y,soft(t,.001,.188))+.026*view.h*Math.sin(Math.PI*z);
  return {...view,seat,angle,x,y,size}
 }
 BStage.makeSeat=makeSeat;BStage.approach=approach
})();
