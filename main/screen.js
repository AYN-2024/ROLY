// The play screen, the same on every deck. From the top: the game (name, refills, pause), the
// deck (number, tiles left), the board, the level's options (hint, flip sign, restart), and last
// what the thumbs need (spin left, moves left, spin right). Settings and the other decks are on
// the pause screen. build.mjs places this inside the game's own closure, screen.mjs connects it.
const layOn=()=>labMode==='mix'&&!intro,layFlipDeck=()=>deckIndex>=labPanFrom;
const layDrop=-62,layTextY=240,layMovesY=900;
const layBarY=910,laySpinY=1066;
// Where a spin button sits: centre, width, height.
const laySpot=side=>layOn()?[360+side*213,laySpinY,238,124]:[360+side*161,1089,296,122];
const layResultY=()=>layOn()?laySpinY-1076:0;
// The board fills the width at rest and draws back while it turns, so its corners stay on screen.
// A wider board gets less of the zoom.
function layZoom(draw){
 if(!layOn()){draw();return}
 const y=618+layDrop,tiles=sqrt(decks[deckIndex].b.length),rest=min(1.2,612/min(640,arenaScale*(tiles+.5))),z=rest-(rest-1)*sin(2*theta)**2;
 scope(()=>{c.translate(360,y);c.scale(z,z);c.translate(-360,-y);draw()})
}
function layHit(x,y){
 for(const s of [-1,1]){const [a,b,w,h]=laySpot(s);if(abs(x-a)<w/2+6&&abs(y-b)<h/2+10)return s}
 return 0
}
// Flips to show, spins made toward the next, and how many it needs. The number changes when the spin lands.
function layStock(){
 const fresh=t<mainGainAt,n=mainStock-(fresh?1:0),cost=mainCost(n);
 return {n,cost,wound:fresh?cost-1:coilWind}
}
// Stuck: one button to go back. Restart is already in its own place.
function layRewind(){
 rect(228,1192,264,68,24,'#041529');rect(228,1188,264,68,24,'#ffcd5f','#fff2ab',2.5);label('REWIND',360,1236,42,ink,'TitleBar')
}
const layReady=()=>layStock().n>0&&spinsLeft>0&&!finished();
const layBeat=()=>{const b=performance.now()/1000%1.5;return layReady()&&!action&&b<.36?sin(pi*b/.36):0};

// The counters: an icon and a number. The refill icon fills with the saved moves.
function layTile(x,y,s){
 rect(x-s,y-s+5,2*s,2*s,s*.36,'#5d7c97',ink,3);
 rect(x-s,y-s-2,2*s,2*s,s*.36,grad(y-s,y+s,'#f5fbff','#b4d2e6'),white,2);
 diamond(x,y-2,s*.56,s*.5,'#2a5476')
}
function layRefill(x,y,r){
 const at=sevenEarned&&victory<Infinity?U((t-victory-.35)/1.1):1,have=sevenSaved-(1-at)*sevenEarned;
 const n=floor(have/startingSpins+1e-6),part=max(0,have/startingSpins-n);
 round(x,y,r,r,'#07172f');
 scope(()=>{c.beginPath();c.arc(x,y,r,0,TAU);c.clip();rect(x-r,y+r-2*r*part,2*r,2*r,0,grad(y-r,y+r,'#7fe0ff','#2f8fd8'))});
 for(let i=0;i<startingSpins;i++){
  const a=-pi/2+i/startingSpins*TAU+.09,b=-pi/2+(i+1)/startingSpins*TAU-.09;
  c.beginPath();c.arc(x,y,r+5,a,b);c.lineCap='butt';c.lineWidth=5;c.strokeStyle=i/startingSpins<part-1e-3?'#7fd4ff':'#2b4c69';c.stroke()
 }
 c.lineCap='round';
 turnIcon(x,y,1,r*.5,white,r*.17);
 return n
}
function layPill(x,y,w,h){rect(x-w/2,y-h/2+4,w,h,h*.36,'#04162b');rect(x-w/2,y-h/2,w,h,h*.36,'#0c2a45','#375978',2)}
// The number that matters most in a level: big, between the two buttons that spend it. One ring piece per move.
function layMoveDial(){
 if(t>=resultAt())return;
 const gain=trail&&t>=trail.when&&t-trail.when<.82&&lastSpin<trail.when?trail.earned:0,low=spinsLeft<=1&&!finished()&&!gain;
 const tint=gain?mint:low?'#ff9382':gold,slots=max(startingSpins,spinsLeft),x=360,y=laySpinY-2,r=74;
 const beat=low?.5+.5*sin(t*7):0,pop=1+(gain?.16*bounce(t-trail.when):0)+.03*beat;
 scope(()=>{c.translate(x,y);c.scale(pop,pop);
  if(low||gain)glow(0,0,130,tint,.25+.2*beat);
  round(0,5,r+2,r+2,'#020e21');round(0,0,r,r,grad(-r,r,'#123350','#071a30'),'#07172b',3);
  c.lineCap='butt';
  for(let i=0;i<slots;i++){
   const a=-pi/2+i/slots*TAU+.05,b=-pi/2+(i+1)/slots*TAU-.05,on=i<spinsLeft;
   c.beginPath();c.arc(0,0,r-8,a,b);c.lineWidth=11;c.strokeStyle=on?i>=spinsLeft-gain?mint:tint:'#1f3f5a';c.stroke()
  }
  c.lineCap='round';
  label(String(spinsLeft),0,20,spinsLeft>9?64:80,spinsLeft?tint:ice,'TitleBar');
  label(spinsLeft===1?'MOVE':'MOVES',0,44,22,ice,'TitleBar')
 })
}
// The two rows above the board.
function layTop(){
 brand();
 layPill(520,76,124,70);const n=layRefill(490,76,18);label(String(n),550,91,42,n?white:'#9db8cc','TitleBar');
 smallButton(639,76,()=>{if(paused)poly([[630,59],[630,93],[655,76]],white);else for(const d of [-1,1])rect(634+d*10,60,10,30,3,white)});
 heavy('DECK '+(deckIndex+1),276,186,54,completed.has(deckIndex)?mint:white,'center',190,'#061627',2);
 const left=goal-displayed;
 layPill(454,167,136,70);layTile(422,167,20);label(String(left),488,184,46,left?white:mint,'TitleBar')
}
// The level's own options sit on both sides of the flip: a hint on the left, restart on the right.
function layAside(){
 for(const [x,from,draw] of [[72,451,mainBulbDraw],[648,545,()=>smallButton(545,76,()=>turnIcon(545,76,-1,17,white,5))]])
  scope(()=>{c.translate(x,layBarY);c.scale(1.22,1.22);c.translate(-from,-72);draw()})
}
function layAsideTap(x,y){
 if(!layOn()||lesson||abs(y-layBarY)>58)return false;
 if(x<126)mainHint();else if(x>594)selectDeck(deckIndex);else return false;
 render(t);return true
}
function layPaused(){
 if(!layOn())return;
 heavy('DECK '+(deckIndex+1),360,848,54,white,'center',248,'#061627',2);
 for(const s of [-1,1]){round(360+s*174,830,42,42,'#102e4b','#375978',2);chevron(360+s*172,830,s,14,ice,6)}
}
function layPausedTap(x,y){
 if(!layOn()||abs(y-830)>56||abs(abs(x-360)-174)>60)return false;
 const to=deckIndex+(x<360?-1:1);resume();selectDeck(to);return true
}
// One lamp per spin that the next flip needs.
function layLoad(x,y,gap,r){
 const {cost,wound}=layStock();
 for(let i=0;i<cost;i++){
  const a=x+(i-(cost-1)/2)*gap,lit=i<wound;if(lit)glow(a,y,r*2.2,mint,.45);
  round(a,y,r,r,lit?mint:'#07172f',lit?white:'#54789a',2.5);turnIcon(a,y,1,r*.47,lit?ink:'#7b97ae',r*.19)
 }
}
function layCount(x,y,r){
 const {n}=layStock(),pop=1+.3*bounce(t-mainGainAt);
 scope(()=>{c.translate(x,y);c.scale(pop,pop);round(0,3,r+3,r+3,'#020e21');round(0,0,r,r,n?'#063f4a':'#0a2036',n?mint:'#446080',3);label(String(n),0,r*.42,r*1.25,n?white:'#7b97ae','TitleBar')})
}
// A clear is called out on the sign.
const layCall=()=>action?action.call??coilMatch():'';
function layWord(x,y,size,wide){
 const call=layCall(),on=layReady()||!!call,col=call?gold:mint,word=call||'FLIP';
 scope(()=>{font(size,'TitleBar');c.textAlign='center';c.lineJoin='round';
  if(on){c.shadowColor=col;c.shadowBlur=20*scale;c.strokeStyle=col;c.lineWidth=5;c.strokeText(word,x,y+size*.35,wide);c.shadowBlur=0}
  c.fillStyle=on?white:'#6f8da6';c.fillText(word,x,y+size*.35,wide)
 })
}
function layBulbs(x,y,w,h,on){
 const n=2*Math.round((w+h)/34),a=w-22,b=h-18,all=2*(a+b),now=performance.now()/1000;
 for(let i=0;i<n;i++){
  let s=i/n*all,p,q;
  if(s<a){p=-a/2+s;q=-b/2}else if(s<a+b){p=a/2;q=-b/2+s-a}else if(s<2*a+b){p=a/2-(s-a-b);q=b/2}else{p=-a/2;q=b/2-(s-2*a-b)}
  const run=on&&(i-floor(now*9))%3===0;
  round(x+p,y+q,run?4.6:3.4,run?4.6:3.4,run?white:on?mint:'#1c3c58')
 }
}
// The flip sign: a lamp per spin made, the word in neon, and how many flips wait. Always there.
function layBar(){
 const on=layReady(),hop=layBeat(),call=layCall(),col=call?gold:mint,lit=on||!!call,w=440,h=84;
 scope(()=>{c.translate(360,layBarY-5*hop+(activeTouch?.lay?4:0));c.scale(1+.02*hop,1+.02*hop);
  if(lit)glow(0,0,300,col,.24);
  rect(-w/2,-h/2+7,w,h,30,'#020e21');rect(-w/2,-h/2,w,h,30,grad(-h/2,h/2,'#123350','#071a30'),lit?col:'#446080',3.5);
  layBulbs(0,0,w,h,on);
  if(call){layWord(0,0,54,390);return}
  layLoad(-142,0,42,17);layWord(26,0,58,200);layCount(158,0,26)
 })
}
function layConsole(){
 layAside();if(!labTeaching||labAsk.help||!labWay[labAsk.step])layMoveDial();
 if(!layFlipDeck()||labTeaching&&!labAsk.help||mainCounts())return;
 layBar()
}
// Spin buttons in the place and size of the layout.
function laySpin(side,look,down){
 const [x,y,w,h]=laySpot(side),off=look==='off',lit=look==='lit';
 scope(()=>{c.translate(x,y+(down?8:0));
  rect(-w/2,-h/2+12,w,h,30,'#020e21');
  if(!off)rect(-w/2,-h/2+8,w,h,30,lit?'#119b91':'#af6109','#07172b',4);
  rect(-w/2,-h/2,w,h,30,off?grad(-h/2,h/2,'#1e3c55','#112c47'):lit?grad(-h/2,h/2,'#acfff2','#56f8d8','#23dbbe'):grad(-h/2,h/2,'#fff19a','#ffda52','#ffac2c'),off?'#375572':lit?'#d0fff3':'#fff1a6',3);
  const col=off?'#7b97ae':ink;
  turnIcon(0,-20,side,25,col,8.5);label(side>0?'SPIN RIGHT':'SPIN LEFT',0,46,42,col,'TitleBar','center',200)
 })
}
function layRing(side){const [x,y,w,h]=laySpot(side);rect(x-w/2-7,y-h/2-8,w+14,h+27,37,null,mint,5)}
// The bar is a sign. A slide that starts on it still flips, and a tap says how.
function layPress(x,y,e){
 if(!layOn()||finished()||lesson||!layFlipDeck()||x<130||x>590||abs(y-layBarY)>50)return false;
 activeTouch={id:e.pointerId,x,y,lay:1};
 if(canvas.setPointerCapture&&e.pointerId!==undefined)try{canvas.setPointerCapture(e.pointerId)}catch{}
 return true
}
function layRelease(e){
 const o=activeTouch;if(!o?.lay||e.pointerId!==o.id||paused)return;
 activeTouch=null;advance(time());
 if(layReady())labSay(labTilt.seen?'SLIDE ON THE BOARD, OR FLICK YOUR PHONE':'SLIDE ON THE BOARD');else flickRefuse();
 render(t)
}
