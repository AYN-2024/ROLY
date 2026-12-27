// Holy Roly control tests. build.mjs places this file inside the game's own closure,
// so it can read and change the live game state. Only the /lab/ page has it.
const labTests={
 mix:{name:'FLICK+SPIN',from:0,title:'Flick and spin',
  how:'The tray rolls by itself. Tap to turn it. From deck 4, flick your phone to send the tiles flying.',cost:'10 spins and 10 flicks. You can also swipe the board.',
  hint:'Tap to turn. Flick your phone to move the tiles.',motion:true},
 tilt:{name:'TILT',from:3,title:'Hold the tray',
  how:'The tray rolls by itself. Tilt your phone the other way and the tiles stay put.',cost:'Each hold costs 1 spin.',
  hint:'Tilt against the roll to hold the tiles.',motion:true},
 push:{name:'PUSH',from:3,title:'Push one tile',
  how:'Put a finger on a tile and flick it one square, any direction.',cost:'Each push costs 1 spin.',
  hint:'Flick one tile to push it a square.'},
 pan:{name:'FLICK',from:0,title:'Flick only',
  how:'The tray waits for you. Flick your phone left, right, up or down and the tiles fly that way.',cost:'Each flick costs 1 spin. You can also swipe the board.',
  hint:'Flick your phone. The tiles fly that way.',motion:true}
};
const labStep={left:-1,right:1,up:-5,down:5};
// The tray only waits in 'pan'. A turn there would change nothing, so 'mix' keeps the roll.
const labFlicks=()=>labMode==='pan'||labPans();
// Pan and spin: decks 1 to 3 are the published game with its own spin lessons.
// The pan arrives on deck 4 with a count of its own.
const labPanFrom=3,labFull=10;
const labClassic=()=>labMode==='mix'&&deckIndex<labPanFrom;
const labPans=()=>labMode==='mix'&&deckIndex>=labPanFrom;
let pansLeft=0,labTeaching=false,labWrong=-9;
// Deck order for pan and spin, easiest first by scripted play with both moves.
const labOrder=[1,2,3,4,5,7,10,12,14,8,13,11,6,18,16,9,20,19,15,17],labDecks=[...decks];
// Fewest moves, spins plus flicks, that can clear each deck in this order. Found by
// exhaustive search. Decks 1 to 3 have spins only.
// Up to this level an empty count refills, so nobody runs out of moves while learning.
const labRefillTo=10;
const labFewest=[1,1,2,2,2,2,3,3,3,2,3,3,2,3,5,3,4,4,4,4];
let labMoved=0,labBests=[];
let labMode='',labNote=null,labGrab=null,labPushed=null,labPushNext=null,labTossNext=0,labJolt=null,labStarting=false;

// Phone attitude. x is the lean to the right, y is the top edge coming up, in degrees,
// both measured from however the player normally holds the phone.
const labTilt={x:0,y:0,base:null,at:0,seen:false,armed:true,fired:-1};
const labWrap=a=>((a+540)%360)-180;
function labReadTilt(e){
 if(e.beta==null||e.gamma==null)return;
 const r=pi/180,b=e.beta*r,g=e.gamma*r;
 // Gravity in the phone's own axes. This stays steady when the phone is upright,
 // where the raw gamma angle jumps.
 const x=Math.asin(max(-1,min(1,cos(b)*sin(g))))/r,y=atan2(sin(b),cos(b)*cos(g))/r;
 const now=performance.now()/1000,o=labTilt;
 if(!o.base||now-o.at>1)o.base=[x,y];
 const dt=min(.1,max(0,now-o.at));o.at=now;o.seen=true;
 o.x=x-o.base[0];o.y=labWrap(y-o.base[1]);
 // Follow slow changes of grip. A deliberate tilt moves the baseline far less.
 const k=1-exp(-dt/(max(abs(o.x),abs(o.y))<6?.8:2.5));
 o.base[0]+=o.x*k;o.base[1]=labWrap(o.base[1]+o.y*k);
 if(labFlicks())labFlick(now)
}
function labFlick(now){
 const o=labTilt,ax=abs(o.x),ay=abs(o.y);
 if(!o.armed){if(max(ax,ay)<6&&now-o.fired>.4)o.armed=true;return}
 if(max(ax,ay)<13)return;
 o.armed=false;o.fired=now;
 if(paused||settings.open||intro)return;
 labToss(ax>ay?(o.x>0?'right':'left'):(o.y>0?'down':'up'))
}
async function labMotion(){
 if(typeof DeviceOrientationEvent==='undefined')return false;
 // iPhone shows its question only when this runs straight from a tap.
 if(typeof DeviceOrientationEvent.requestPermission==='function'){
  try{if(await DeviceOrientationEvent.requestPermission()!=='granted')return false}catch{return false}
 }
 window.removeEventListener('deviceorientation',labReadTilt);
 window.addEventListener('deviceorientation',labReadTilt);
 for(let i=0;i<12&&!labTilt.seen;i++)await new Promise(r=>setTimeout(r,100));
 return labTilt.seen
}
const labBuzz=n=>{try{navigator.vibrate?.(n)}catch{}};
function labSay(text,color=mint){labNote={text,color,until:t+1.1}}
function labBroke(){
 if((labPans()?pansLeft:spinsLeft)>0)return false;
 labSay(labPans()?'NO FLICKS LEFT':'No spins left for that.','#ff9382');labBuzz([30,60,30]);return true
}
const labMoves=()=>spinsLeft+(labPans()?pansLeft:0);
// A clear pays back the kind of move that made it. A combo, more than 3 tiles at
// once, pays one of each. Neither count goes above ten.
function labPay(removed,flick,spins,pans){
 const both=removed>3;
 return [min(labFull,spins+(both||!flick?1:0)),min(labFull,pans+(both||flick?1:0))]
}
function labEarned(removed,normal){
 if(!labPans())return normal;
 path.pays=labPay(removed,!!path.toss,spinsLeft,pansLeft);
 return path.pays[0]-spinsLeft
}
function labCredit(){
 if(!labPans()){spinsLeft+=action.earned;return}
 if(action.pays)[spinsLeft,pansLeft]=action.pays
}
function labRefill(){if(labPans())pansLeft=labFull}
// Practice levels refill as soon as either count is empty. A player who only flicks
// would otherwise sit at zero flicks with every spin unused.
const labEmpty=()=>labPans()?!spinsLeft||!pansLeft:!spinsLeft;
// Running low is easy to miss while watching the tiles, so say it where they look.
let labSpentAt=-9;
function labSpent(left){
 if(!labPans()||left>1)return;
 labSpentAt=t;snd('landR',t+.12,.6);labBuzz([30,60,30])
}
function labWarning(){
 if(!labPans()||finished()||labTeaching||noRoute||decks[deckIndex].practice&&t<refillUntil)return null;
 if(!pansLeft)return ['NO FLICKS LEFT','Spins still work. Clear 4 tiles to get a flick.'];
 if(!spinsLeft)return ['NO SPINS LEFT','Flicks still work. Clear 4 tiles to get a spin.'];
 // One left: the big words go after a moment, the line under the buttons stays.
 const loud=t-labSpentAt<2.6;
 if(pansLeft===1)return [loud?'ONE FLICK LEFT':'','One flick left. Use it carefully.'];
 if(spinsLeft===1)return [loud?'ONE SPIN LEFT':'','One spin left. Use it carefully.'];
 return null
}
function labLowRow(y,left){
 if(left>2||finished())return;
 const beat=.5+.5*sin(t*7);
 opacity(.35+.65*beat,()=>rect(48,y-20,612,42,14,'#ff7a5c33','#ff9382',4))
}
// Deck 4 stops the tray until the player makes the two flicks that clear it.
const labTeach=()=>labPans()&&!labSkipTeach&&(deckIndex===labPanFrom&&rollId<3||labHelps());
let labSkipTeach=false,labAsk=null;
// After a failed try, the next one stops the tray and shows the winning move: the
// first move on the second try, every move from the third. One letter per roll:
// L and R spin, l r u d flick, a dot lets the roll pass. Found by exhaustive search.
const labLines=['','','','','.d.R','Lr.','.dd.d.','..l.d.L','.d.d.r.','.d.d.','.Ll.u.','L.d.l','u.l','.L.u.r.','Lu.Ll.R','u.d.L','u.u.l.l','..Lr.r.d.','Lr.r.R','.L.u.r.L'];
const labWay={l:'left',r:'right',u:'up',d:'down'};
let labTries=0,labDid='',labOnLine=true;
function labCount(i){
 const same=(i+decks.length)%decks.length===deckIndex&&victory===Infinity;
 if(!same)labTries=0;else if(labMoved)labTries++;
 labDid='';labOnLine=true
}
// Each new roll checks that the last one followed the line.
function labFollowLine(){
 if(rollId>1&&(labDid||'.')!==(labLines[deckIndex]||'')[rollId-2])labOnLine=false;
 labDid=''
}
function labHelps(){
 const line=labLines[deckIndex]||'',step=line[rollId-1];
 if(!labTries||!labOnLine||labDid||!step||step==='.')return false;
 return labTries>1||!line.slice(0,rollId-1).replace(/\./g,'')
}
function labHoldTeach(){
 if(!labTeach())return false;
 const help=deckIndex!==labPanFrom;
 labAsk={help,step:help?labLines[deckIndex][rollId-1]:'d'};
 if(help)usedGuide=true;
 labTeaching=true;guideHold=true;guideStop=Infinity;tip={side:99};
 activeTouch=null;displayed=score;events=[];return true
}
// The lesson only takes a flick down. Any other flick gets a sound and a reminder.
// The game clock is stopped here, so this keeps its own time.
const labWrongAge=()=>performance.now()/1000-labWrong;
function labRefuse(){
 labWrong=performance.now()/1000;
 snd('landR',t,.5);labBuzz(18)
}
function labTeachText(){
 const wrong=labWrongAge()<1.1,{help,step}=labAsk,way=labWay[step];
 heavy(wrong?'SLIDE DOWN':help?'WATCH, THEN TRY':rollId===1?'SLIDE DOWN':'AND AGAIN',360,934,51,wrong?'#ff9382':mint,'center',622,ink,3);
 label(!way?'Tap Spin '+(step==='L'?'Left.':'Right.')
  :!help&&labTilt.seen?'Or flick your phone toward you.'
  :'Slide '+way+' on the board'+(labTilt.seen?', or flick your phone '+({down:'toward you',up:'away from you'}[way]||way):'')+'.',360,986,33,ice,'Geo','center',650)
}
function labTeachControls(){
 const {help,step}=labAsk;
 if(help){
  const side='L.R'.indexOf(step)-1;
  if(side===1||side===-1)rect(360+side*161-155,1020,310,149,38,null,mint,5);
  uiButton(-1);uiButton(1);
  label('Or play your own move.',360,1220,33,ice);return
 }
 inactiveTurn(-1);inactiveTurn(1);
 label('Flicks have their own count. You get 10.',360,1220,33,ice)
}
// A move of your own ends the help for this try.
function labOwnSpin(side){
 if(!labTeaching||!labAsk.help)return false;
 labTeaching=false;releaseGuide();input(side);render(t);return true
}
// The ghost: while the tray waits, the move being taught plays over the board at half
// opacity, again and again, until the player makes it.
const labGhostTop=300,labGhostTall=610;
let labGhost=null,labGhostSheet=null;
function labGhostSteps(){
 if(paused||!guideHold||lesson||finished())return '';
 if(labTeaching)return labAsk.step;
 if(!openingTip||!labClassic()||!tip||abs(tip.side)!==1)return '';
 // Deck 3 teaches two quick spins, so its ghost shows both.
 return deckIndex===2&&rollId===1?tip.seq.slice(0,2):tip.side>0?'R':'L'
}
function labGhostPlan(steps){
 let board=state,d=dir,h=heading,at=.55;
 const parts=[];
 for(const step of steps){
  const way=labStep[labWay[step]],side=way?0:step==='R'?1:step==='L'?-1:0;
  const p=way?labThrow(way,board,h):move(board,d,h+side);
  if(way)p.toss=way;
  const slide=way?at:at+turnTime+.12,land=slide+(way?.52:.6);
  parts.push({step,side,at,tap:parts.length?parts[0].at+.43:at,from:h,dir:d,path:p,slide,land,end:land+(p.removed?.62:.2)});
  board=p.state.board;d*=-1;h+=side;at=parts.at(-1).end
 }
 return {parts,end:at+.55}
}
function labGhostNow(){
 const steps=labGhostSteps();
 if(!steps){labGhost=null;return null}
 const key=deckIndex+'/'+rollId+'/'+steps,now=performance.now()/1000;
 if(labGhost?.key!==key)labGhost={key,start:now,...labGhostPlan(steps)};
 const g=(now-labGhost.start)%(labGhost.end+.25);
 return {g,parts:labGhost.parts,shown:rise(g,.08,.3)*(1-rise(g,labGhost.end-.35,labGhost.end))}
}
// Borrow the game's own drawing for one frame of the ghost, then put everything back.
function labGhostDraw({g,parts},draw){
 const keep=[t,phase,heading,theta,ca,sa,angle,dir,path,action,startAt,startSlide,landAt,born,events,openingTip];
 const o=parts.findLast(o=>g>=o.at)||parts[0],yaw=o.from+o.side*spinEase(U((g-o.at)/turnTime));
 t=g;born=-9;openingTip=false;
 heading=o.from+o.side;theta=yaw*pi/2;ca=cos(theta);sa=sin(theta);
 dir=o.dir;path=o.path;startSlide=o.slide;landAt=o.land;startAt=o.land-period;
 phase=U((g-startAt)/period)*period;angle=-dir*.0785*cos(pi*phase/period);
 const pop=o.land+.36;
 action=path.removed&&g>=o.land?{now:o.land,popAt:pop}:null;
 events=action&&g>=pop?[{at:pop,score:0,matches:path.matches,cells:path.tiles.filter(e=>e.clear).map(e=>({q:e.to,color:e.color}))}]:[];
 draw();
 [t,phase,heading,theta,ca,sa,angle,dir,path,action,startAt,startSlide,landAt,born,events,openingTip]=keep
}
function labScene(draw,solid){
 const now=labGhostNow();
 if(!now){draw();return}
 // The 3D page has one scene, so there the tray itself plays the move.
 if(solid){if(now.shown>.5)labGhostDraw(now,draw);else draw();return}
 labGhostDraw(now,draw);
 labGhostSheet??=document.createElement('canvas');
 const w=canvas.width,h=Math.round(labGhostTall*scale),top=Math.round(labGhostTop*scale);
 if(labGhostSheet.width!==w||labGhostSheet.height!==h){labGhostSheet.width=w;labGhostSheet.height=h}
 labGhostSheet.getContext('2d').drawImage(canvas,0,top,w,h,0,0,w,h);
 draw();
 opacity(.5*now.shown,()=>c.drawImage(labGhostSheet,0,labGhostTop,W,labGhostTall))
}
// The hand that makes the ghost's move: a tap with rings, or a slide with a trail. It is
// the pointing hand of Google's Material Icons (Apache 2.0, material-icons-LICENSE.txt),
// the symbol most phones use for touch.
const labHand=new Path2D('m18.89 14.75-4.09-2.04c-.28-.14-.58-.21-.89-.21H13v-6c0-.83-.67-1.5-1.5-1.5S10 5.67 10 6.5v10.74l-3.25-.74a.99.99 0 0 0-.92.28l-.83.84 4.54 4.79c.38.38 1.14.59 1.67.59h6.16c1 0 1.84-.73 1.98-1.72l.63-4.46c.12-.85-.32-1.68-1.09-2.07z');
// x, y is the fingertip.
function labGhostFinger(x,y,press){
 scope(()=>{
  c.translate(x,y);const k=8.6-.7*press;c.scale(k,k);c.translate(-11.5,-5.6);
  c.strokeStyle=ink;c.lineWidth=1.5;c.stroke(labHand);c.fillStyle=white;c.fill(labHand)
 })
}
function labGhostHand(){
 const now=labGhostNow();
 if(!now)return;
 for(const o of now.parts){
  const age=now.g-o.tap,way=labWay[o.step];
  if(age<-.5||age>.95)continue;
  opacity(rise(age,-.5,-.28)*(1-rise(age,.7,.95)),()=>{
   if(way){
    const [u,v]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[way],go=S((age+.14)/.56);
    const at=k=>[360+u*300*(k-.5),570+v*300*(k-.5)],[x,y]=at(go),[a,b]=at(max(0,go-.75));
    // The trail is widest under the finger and thins out behind it.
    for(let i=0;i<9;i++)round(lerp(a,x,i/8),lerp(b,y,i/8),7+2.6*i,7+2.6*i,'#ffffff'+(48+12*i).toString(16));
    round(x,y,34,34,'#ffffff59',white,4);
    labGhostFinger(x,y,1);return
   }
   const x=360+o.side*161,y=1078+26*(1-rise(age,-.4,-.08)),press=1-rise(abs(age-.04),.05,.22);
   for(const late of [0,.14]){
    const k=U((age-late)/.5);
    if(k>0&&k<1)opacity(1-k,()=>round(x,1078,20+72*k,20+72*k,null,white,6))
   }
   labGhostFinger(x,y,press)
  })
 }
}
function labPanRow(){
 if(labMode==='mix'&&!lesson)labLowRow(281,spinsLeft);
 if(!labPans()||lesson)return;
 labLowRow(333,pansLeft);
 const gain=trail&&trail.pans&&t>=trail.when&&t-trail.when<.82,low=pansLeft<=1&&!finished()&&!gain;
 const tint=gain?mint:low?'#ff9382':ice;
 label('FLICKS',106,344,29,tint);
 for(let i=0;i<labFull;i++){
  const w=340/labFull,x=187+(i+.5)*w,lit=i>=labFull-pansLeft;
  rect(x-w*.46,319,w*.92,28,7,'#07172f','#446080',1.5);
  if(lit)rect(x-w*.46+2,321,w*.92-4,24,5,gain?grad(321,345,'#ddfff8',mint,'#08b79a'):low?grad(321,345,'#ffd2a8','#ff7965','#df4d3e'):grad(321,345,'#e4fbff','#7fd4ff','#2f8fd8'),white,i===labFull-pansLeft?3:1);
  scope(()=>{c.translate(x,335);c.rotate(-pi/2);chevron(0,0,1,6,lit?'#0b3a5c':'#314e69',3.2)})
 }
 label(String(pansLeft),612,345,34,pansLeft?tint:ice)
}
function labBonus(){
 if(!labPans())return bonusText(trail.earned);
 const s=trail.earned,p=trail.pans;
 return s&&p?'+1 BOTH':s?'+1 SPIN':'+1 FLICK'
}
// The badge shows the same sign as the counter it fills.
function labBonusIcon(){
 const flick=labPans()&&trail.pans,spins=!flick||trail.earned;
 if(spins)turnIcon(flick?-122:-107,0,1,flick?15:20,gold,flick?6:7.5);
 if(flick)scope(()=>{c.translate(spins?-84:-107,0);c.rotate(-pi/2);chevron(0,0,1,spins?12:16,'#7fd4ff',spins?6:8)})
}
// Best score: spins and flicks used, counting any that were undone with Rewind.
const labBestKey=()=>progressKey+'.best';
function labBest(){
 if(labMode!=='mix'||usedGuide)return;
 labBests[deckIndex]=min(labBests[deckIndex]??Infinity,labMoved);
 try{window.localStorage.setItem(labBestKey(),JSON.stringify(labBests))}catch{}
}
function labResult(){
 if(labMode!=='mix')return completed.size===decks.length?'All 20 cleared!':score+' tiles  •  '+(usedGuide?'Guided':'Solo');
 const fewest=labFewest[deckIndex],moves=n=>n+(n===1?' move':' moves');
 if(usedGuide)return 'Guided  •  Perfect is '+moves(fewest);
 if(labMoved===fewest)return 'PERFECT!  '+moves(labMoved);
 return 'You '+labMoved+'  •  Best '+labBests[deckIndex]+'  •  Perfect '+fewest
}
function labSmooth(before){labJolt={by:before-labLean()-angle,at:t}}

// 1. Tilt: level the tray before the tiles have gone far and they stay.
function labHold(sec){
 if(labMode!=='tilt'||action||finished()||path.held!=null)return;
 if(sec<startSlide-.25||sec>startSlide+.33||sec>=landAt)return;
 if(labTilt.x*dir>-10||!path.tiles.some(o=>o.from!==o.to))return;
 if(!spinsLeft){labBroke();return}
 spinsLeft--;
 const slid=progress({start:startSlide-startAt},U((sec-startAt)/period)*period,period);
 path={start:path.start,removed:0,matches:[],sound:true,held:sec,slid,
  state:{board:state,dir:-dir},
  tiles:path.tiles.map(o=>({from:o.from,to:o.from,toward:o.to,color:o.color,clear:false}))};
 snd('lockR',sec,.9);labBuzz(18);labSay('HELD')
}

// 2. Push: one tile, one square, then the roll carries on.
function labTileAt(x,y){
 if(labMode!=='push'||finished()||action)return null;
 let best=null,near=52;
 for(const e of poses()){
  const [a,b]=P(e.x,e.y,.28),d=Math.hypot(x-a,y-b);
  if(d<near){near=d;best=e}
 }
 return best&&{roll:rollId,from:best.from}
}
function labPushSwipe(dx,dy){
 const grab=labGrab;
 if(!grab)return;
 // Screen direction to board direction, for however the board is turned now.
 const n=heading*pi/2,x=dx*cos(n)+dy*sin(n),y=dy*cos(n)-dx*sin(n);
 const by=abs(x)>abs(y)?(x>0?1:-1):(y>0?5:-5);
 labGrab=null;
 let from=grab.from;
 if(grab.roll!==rollId){
  // The tile moved on while the finger was down.
  if(grab.roll!==rollId-1||grab.to==null)return;
  from=grab.to
 }
 if(action||t>=startSlide){
  const o=!action&&path.tiles.find(o=>o.from===from);
  if(o&&!o.clear){labPushNext={q:o.to,by};snd('landR',t,.38);labSay('PUSH READY')}
  return
 }
 labPush(from,by)
}
function labPush(q,by){
 if(state[q]==='.'||labBroke())return;
 const inside=by===1?q%5!==4:by===-1?q%5!==0:by===5?q<20:q>=5;
 if(!inside||state[q+by]!=='.'||decks[deckIndex].walls.includes(q+by)){
  labPushed={q,by,at:t,blocked:true};snd('landR',t,.5);labSay('BLOCKED','#ff9382');return
 }
 spinsLeft--;
 const board=[...state],to=q+by;
 board[to]=board[q];board[q]='.';
 labPushed={q:to,by,at:t};snd('pin1',t,.72);labBuzz(12);
 const matches=RollMatch.lines(board);
 if(!matches.length){
  state=board.join('');path=move(state,dir,heading);
  startSlide=max(startSlide,t+.17);return
 }
 const gone=new Set(matches.flatMap(m=>m.cells));
 const tiles=board.flatMap((color,i)=>color==='.'?[]:[{from:i,to:i,color,clear:gone.has(i)}]);
 path={tiles,matches,removed:gone.size,state:{board:board.map((v,i)=>gone.has(i)?'.':v).join(''),dir}};
 settle(t+.15);
 // The roll was interrupted, not finished, so it starts again the same way.
 if(action)action.keep=true
}

// 3. Pan: nothing moves until the player flicks. Every tile leaves the tray.
function labToss(way){
 if(!labFlicks()||paused||finished()||lesson)return;
 const by=labStep[way];
 if(labTeaching){
  if(!labAsk.help&&way!=='down'){labRefuse();return}
  if(labStays(by)){labNoRoom(t);return}
  labTeaching=false;labWrong=-9;releaseGuide()
 }
 if(action||path.toss||labMode==='mix'&&t>=startSlide){
  // Too late for this roll, so it waits for the next one. FLICK READY says so.
  const due=labPans()?path.toss||path.removed>3:path.removed;
  if(!due&&labBroke())return;
  if(!labTossNext){snd('landR',t,.38);labBuzz(8)}
  labTossNext=by;return
 }
 labFly(by,t)
}
// A flick that can move no tile is not a move: nothing flies and nothing is spent.
const labStays=way=>labThrow(way,state,heading).tiles.every(o=>o.from===o.to);
function labNoRoom(now){labSay('NO ROOM THAT WAY','#ff9382');snd('landR',now,.5);labBuzz(18)}
function labFly(way,now){
 if(labBroke())return;
 if(labStays(way)){labNoRoom(now);return}
 if(labPans())labSpent(--pansLeft);else spinsLeft--;
 labMoved++;labDid+={'-1':'l',1:'r','-5':'u',5:'d'}[way];
 path=labThrow(way,state,heading);
 path.toss=way;path.sound=true;
 startSlide=now;landAt=now+.52;
 snd(way>0?'slideR':'slideL',now,.98);labBuzz(12)
}
// The flick is a screen direction. The board may be turned any way under it.
function labThrow(way,board,turned){
 const dx=way%5,dy=Math.trunc(way/5),n=mod4(turned),u=[1,0,-1,0][n],v=[0,1,0,-1][n];
 const by=dx*u+dy*v+5*(dy*u-dx*v);
 return RollMatch.step({board,walls:decks[deckIndex].walls,dir:Math.sign(by)},abs(by)===5)
}
// Tell the player when the deck can no longer be won. The published solver does not
// know the new moves, so this searches them, a little every frame. It only speaks
// when it has tried everything: an unfinished search says nothing.
let labScan=null,labSafe=[];
const labShort=b=>['B','R','Y'].some(k=>{const n=b.split(k).length-1;return n>0&&n<3});
function labWatch(){
 labFollowLine();
 if(labClassic()){noRoute=!canWin(state,dir,heading,score,spinsLeft,deckIndex);rememberRoll();return}
 const now={state,dir,heading,score,spinsLeft,rollId,pansLeft};
 // A lost deck stays lost, so an earlier answer still holds.
 if(noRoute){labScan=null;return}
 if(labShort(state)){noRoute=true;labScan=null;return}
 labScan=labFlicks()?labSearch(now):null;
 labSafe.push(now);if(labSafe.length>40)labSafe.shift()
}
function* labSearch(s){
 const walls=decks[deckIndex].walls,practice=decks[deckIndex].practice,still=labMode==='pan';
 const tiles=b=>25-(b.split('.').length-1),slides=new Map();
 const slide=(b,g)=>{
  const k=b+g;let v=slides.get(k);
  if(v===undefined){v=RollMatch.step({board:b,walls,dir:g<2?1:-1},g%2===1).state.board;slides.set(k,v)}
  return v
 };
 // Boards wait in piles by tiles left, so the search heads for a clear board first.
 // More spins or more flicks is never worse, so keep only the best pairs per board.
 const pans=labPans(),best=new Map(),piles=Array.from({length:26},()=>[]);
 const add=(b,g,left,flicks)=>{
  if(labShort(b))return;
  const k=b+g,had=best.get(k)||[];
  if(had.some(([x,y])=>x>=left&&y>=flicks))return;
  const kept=had.filter(([x,y])=>x>left||y>flicks);
  kept.push([left,flicks]);best.set(k,kept);
  piles[tiles(b)].push([b,g,left,flicks])
 };
 // g counts quarter turns of the slide on the board: right, down, left, up.
 add(s.state,still?0:mod4((s.dir>0?0:2)-s.heading),s.spinsLeft,pans?s.pansLeft:0);
 for(;;){
  const pile=piles.find(p=>p.length);
  if(!pile)return false;
  const [b,g,left,flicks]=pile.pop();
  if(!best.get(b+g).some(([x,y])=>x===left&&y===flicks))continue;
  const go=(way,next,turn,flick)=>{
   let rest=left-turn-(pans?0:flick),more=pans?flicks-flick:0;
   if(rest<0||more<0)return false;
   const to=slide(b,way);
   if(to===emptyDeck)return true;
   // A flick with no room is refused, so it is never a way to hold the tiles.
   if(flick&&to===b)return false;
   const had=goal-tiles(b),has=goal-tiles(to);
   if(pans){if(has>had)[rest,more]=labPay(has-had,flick,rest,more)}
   else rest+=floor(has/tilesPerSpin)-floor(had/tilesPerSpin);
   if(practice&&(!rest||pans&&!more)){rest=startingSpins;more=pans?labFull:0}
   if(rest+more||has>had)add(to,next,rest,more);
   return false
  };
  if(still){
   for(let w=0;w<4;w++)if(go(w,0,0,1))return true
  }else for(const turn of [0,1,-1]){
   const h=mod4(g-turn),next=mod4(h+2);
   if(go(h,next,abs(turn),0))return true;
   for(let w=0;w<4;w++)if(go(w,next,abs(turn),1))return true
  }
  yield
 }
}
function labThink(){
 if(!labScan||paused||finished())return;
 const end=performance.now()+4;
 while(performance.now()<end){
  const r=labScan.next();
  if(!r.done)continue;
  labScan=null;
  if(!r.value){noRoute=true;labSafe.pop()}
  return
 }
}
function labRewind(){
 if(!noRoute||finished()||!labSafe.length)return;
 // A few rolls before the mistake, so there is time to see it coming.
 const back=labSafe[max(0,labSafe.length-3)];
 labReset();noRoute=false;labSkipTeach=true;pansLeft=back.pansLeft;restoreRoll(back,t);render(t)
}
function labStuckText(){
 const count=['B','R','Y'].map(k=>state.split(k).length-1),i=count.findIndex(n=>n>0&&n<3);
 if(i>=0)return 'Only '+count[i]+' '+['blue','red','yellow'][i]+' left. You need 3.';
 return labTrapped()?'These tiles can never line up.':labPans()?'Not enough moves left to win.':'Not enough spins left to win.'
}
// Would more spins help? Only asked once the deck is known to be lost.
let labTrapFor='',labTrapIs=false;
function labTrapped(){
 if(labTrapFor===state)return labTrapIs;
 const seen=new Set([state]),line=[state];
 labTrapFor=state;labTrapIs=true;
 for(const b of line){
  if(line.length>1500){labTrapIs=false;break}
  for(const [dir,pitch] of [[1,false],[1,true],[-1,false],[-1,true]]){
   const to=RollMatch.step({board:b,walls:decks[deckIndex].walls,dir},pitch).state.board;
   if(to===emptyDeck){labTrapIs=false;return false}
   if(!seen.has(to)&&!labShort(to)){seen.add(to);line.push(to)}
  }
 }
 return labTrapIs
}
// How far a tile has travelled, plus how high it is above the tray.
function labPose(o,slide,x,y,a,b){
 let px=lerp(x,a,slide),py=lerp(y,b,slide),lift=0;
 if(path.held!=null&&!action){
  const [u,v]=point(o.toward),k=path.slid*(1-E((t-path.held)/.2));
  px=lerp(x,u,k);py=lerp(y,v,k)
 }
 if(labMode==='pan'&&!path.toss)[px,py]=[x,y];
 if(path.toss&&!action){
  const k=U((t-startSlide)/(landAt-startSlide)),q=o.from%5+floor(o.from/5);
  // A tile with no room stays down.
  px=lerp(x,a,S(k));py=lerp(y,b,S(k));lift=o.from===o.to?0:1.25*sin(pi*U(k*1.12-.012*q))
 }
 const p=labPushed;
 if(p&&p.q===o.from){
  const k=U((t-p.at)/.15),dx=p.by%5,dy=Math.trunc(p.by/5);
  const back=p.blocked?.16*sin(pi*k):-(1-E(k));
  px+=dx*back;py+=dy*back
 }
 return [px,py,lift]
}
// One full flip in the air on a flick, tumbling the way the tile travels.
let labTurning=null;
const labMiddle=.1455;
function labFlip(e){
 if(labMode!=='mix'||!path.toss||action||e.still)return null;
 const k=U((t-startSlide)/(landAt-startSlide))*1.12-.012*(e.from%5+floor(e.from/5)),turn=TAU*S((k-.06)/.88);
 if(turn<=0||turn>=TAU)return null;
 // The flick is a screen direction. Turn it into a board direction, as labFly does.
 const dx=path.toss%5,dy=Math.trunc(path.toss/5),n=mod4(heading),u=[1,0,-1,0][n],v=[0,1,0,-1][n];
 return {x:e.x,y:e.y,u:dx*u+dy*v,v:dy*u-dx*v,turn}
}
function labPoint(x,y,z){
 const f=labTurning;
 if(!f)return P(x,y,z+elevation);
 // Turn around the middle of the tile's body.
 const a=(x-f.x)*f.u+(y-f.y)*f.v,h=z-labMiddle,far=a*cos(f.turn)+h*sin(f.turn)-a;
 return P(x+far*f.u,y+far*f.v,labMiddle+h*cos(f.turn)-a*sin(f.turn)+elevation)
}
// Both sides of a tile carry the same shape: when the underside comes round,
// draw the lid there, half a turn on.
function labTurn(e){
 labTurning=labFlip(e);
 if(!labTurning)return;
 const o=labPoint(e.x,e.y,.275),a=labPoint(e.x+.3,e.y,.275),b=labPoint(e.x,e.y+.3,.275);
 if((a[0]-o[0])*(b[1]-o[1])<=(a[1]-o[1])*(b[0]-o[0]))labTurning.turn+=TAU/2
}
// 1 while a tile is turning over, 0 at rest.
const labFace=()=>labTurning?1:0;
function labBox(e){
 if(e.lift>.01){
  // A shadow stays on the tray under a flying tile.
  const [x,y]=P(e.x,e.y,.01),s=K*(.44-.1*e.lift);
  opacity(.42-.16*e.lift,()=>round(x,y,s,s*.76,'#04101f'))
 }
 elevation=e.lift||0;labTurn(e);
 box(e.x,e.y,e.color,e.size,false,false,e.flash*.59);
 elevation=0;labTurning=null;
 if(labGrab&&labGrab.roll===rollId&&labGrab.from===e.from)
  rounded(e.x,e.y,.3,.95,.95,.13,null,white,4)
}
const labLean=()=>labMode==='tilt'||labFlicks()?.0052*max(-22,min(22,labTilt.x))*(1-rise(t-resultAt(),0,.6)):0;
function labAngle(){
 if(labMode==='pan')angle=0;
 angle+=labLean();
 if(labJolt)angle+=labJolt.by*(1-S((t-labJolt.at)/.3))
}
const labLift=()=>labFlicks()?1.4*max(-20,min(20,labTilt.y)):0;
function labTurnBegins(){
 if(labGrab&&labGrab.roll===rollId-1&&labGrab.to==null)labGrab=null;
 if(labMode==='pan'){
  startSlide=landAt=startAt+1e9;
 }
 if(labTossNext){const way=labTossNext;labTossNext=0;labFly(way,startAt)}
 if(labPushNext){
  const {q,by}=labPushNext,was=t;labPushNext=null;
  t=startAt;labPush(q,by);t=was
 }
}
function labReset(){labTeaching=false;labScan=null;labSafe=[];labNote=labGrab=labPushed=labPushNext=labJolt=null;labTossNext=0}
// Remember where a held tile is about to land, so a slow finger still pushes it.
function labFollow(){
 if(labGrab&&labGrab.roll===rollId&&!action){
  const o=path.tiles.find(o=>o.from===labGrab.from);
  labGrab.to=o&&!o.clear?o.to:null
 }
}
function labMeter(){
 // Shows what the phone is doing and which way to lean for this roll.
 const y=952,half=190,x=360+half*max(-1,min(1,labTilt.x/24)),edge=half*10/24;
 const live=!action&&!finished(),held=path.held!=null&&!action;
 rect(360-half-12,y-15,half*2+24,30,15,'#07172f','#446080',2);
 if(live){
  const left=dir>0?360-half-6:360+edge;
  rect(left,y-9,half-edge+6,18,9,held?mint:'#5ffcdc59')
 }
 line([360,y-9],[360,y+9],'#446080',2);
 round(x,y,14,14,held?mint:gold,ink,3)
}
function labText(){
 if(finished())return;
 if(noRoute&&!spin&&!action)return;
 if(labMode==='tilt')labMeter();
 const y=labMode==='tilt'?917:960;
 if(labTossNext){heavy('FLICK READY',360,y,46,gold,'center',622,ink,3);return}
 if(labNote&&t<labNote.until&&!action)heavy(labNote.text,360,y,labNote.text.length>12?38:46,labNote.color,'center',622,ink,3);
 else if(!action&&labWarning()?.[0])heavy(labWarning()[0],360,y,50,'#ff9382','center',622,ink,3)
}
function labControls(){
 if(labMode!=='pan')return false;
 for(const [way,x,y] of [['up',360,1040],['left',250,1095],['right',470,1095],['down',360,1150]]){
  const on=path.toss===labStep[way];
  scope(()=>{c.translate(x,y);c.rotate({right:0,down:pi/2,left:pi,up:-pi/2}[way]);chevron(0,0,1,24,on?mint:gold,11)})
 }
 label(labTilt.seen?'FLICK':'SWIPE',360,1108,40,white,'TitleBar');
 return true
}
function labHint(){
 if(labMode==='pan'&&!labTilt.seen)return 'Swipe the board. The tiles fly that way.';
 if(labClassic())return decks[deckIndex].hint;
 if(labMode==='mix'&&!labTilt.seen)return 'Tap to turn. Swipe the board to flick.';
 if(labMode==='tilt'&&!labTilt.seen)return 'No motion here. Open this on a phone.';
 return labTests[labMode]?.hint||''
}
function labLoad(mode){
 labMode=mode;labReset();labTries=labMoved=0;
 progressKey='roly.lab.'+mode+(mode==='mix'?'.v2':'.v1');
 const order=mode==='mix'?labOrder.map(n=>labDecks[n-1]):labDecks;
 order.forEach((d,i)=>decks[i]=mode==='mix'&&i>4&&i<labRefillTo?{...d,practice:true}:d);
 completed.clear();solo.clear();labBests=[];
 try{
  const saved=JSON.parse(window.localStorage.getItem(progressKey)||'null');
  for(const i of saved?.all||[])if(decks[i]){completed.add(i);solo.add(i)}
  const best=JSON.parse(window.localStorage.getItem(labBestKey())||'null');
  if(Array.isArray(best))best.forEach((n,i)=>{if(decks[i]&&Number.isInteger(n)&&n>=labFewest[i])labBests[i]=n})
 }catch{}
 let first=labTests[mode].from;
 while(completed.has(first)&&first<decks.length-1)first++;
 selectDeck(first,false)
}
async function labStart(mode){
 if(labStarting)return;
 labStarting=true;
 openSound();
 const home=!ui('home').hidden,box=ui('lab'),note=ui(home?'homeNote':'labNote');
 let ok=true;
 if(labTests[mode].motion){
  note.textContent='Turning motion on. Allow it if your phone asks.';
  ok=await labMotion()
 }
 labStarting=false;
 if(!ok&&!box.dataset.warned){
  box.dataset.warned='1';
  note.textContent='Motion is off, so tilting will not work. On iPhone, close this tab, open the link again in Safari and tap Allow. Or tap '+(home?'Play':'the test')+' again to play '+(mode==='pan'||mode==='mix'?'by swiping.':'without it.');
  return
 }
 box.hidden=ui('home').hidden=true;gear.hidden=false;
 labLoad(mode);labTilt.base=null;
 resume()
}
// Pan and spin opens on the shared home page. The other tests keep the list.
function labHome(){
 pause();gear.hidden=true;ui('lab').hidden=true;
 delete ui('lab').dataset.warned;
 ui('home').hidden=false
}
function labMenu(){
 labReset();
 if(settings.open)settings.close();
 pause();gear.hidden=ui('home').hidden=true;
 ui('labNote').textContent='Turn on portrait lock first, so the screen does not flip.';
 delete ui('lab').dataset.warned;
 ui('lab').hidden=false
}
function labOpen(){
 const only=new URL(window.location.href).searchParams.get('try');
 for(const [mode,test] of Object.entries(labTests)){
  if(labTests[only]&&mode!==only)continue;
  const b=document.createElement('button');
  b.type='button';b.id='lab-'+mode;
  for(const [tag,text] of [['strong',test.title],['span',test.how],['em',test.cost]]){
   const n=document.createElement(tag);n.textContent=text;b.append(n)
  }
  b.addEventListener('click',()=>labStart(mode));
  ui('labList').append(b)
 }
 ui('labBack').addEventListener('click',labMenu);
 ui('homeTests').addEventListener('click',labMenu);
 ui('homeTests').hidden=only==='mix';
 if(only&&only!=='mix'&&labTests[only])labMenu();else labHome()
}
window.addEventListener('keydown',e=>{
 // Arrow keys flick the pan on a computer.
 // With spins in play, left and right arrows turn the tray and I J K L flick.
 const way=(labMode==='pan'?{ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}:{j:'left',l:'right',i:'up',k:'down'})[e.key];
 if(labFlicks()&&way&&!paused&&!settings.open&&!e.repeat){
  e.preventDefault();e.stopImmediatePropagation();advance(time());labToss(way)
 }
 if(!ui('lab').hidden)e.stopImmediatePropagation()
},true);
