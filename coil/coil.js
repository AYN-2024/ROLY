// Four versions of one page, to compare what a move does to the board.
// 0 today, 1 the board reacts by the same rules. In 2 and 3 a flick is the trophy move:
// spins wind a spring under the tray and a full spring holds one flick. Version 2 needs
// 2 spins, any way. Version 3 needs 3 spins the same way, and a spin the other way starts
// a new count. build.mjs places this inside the game's own closure.
const coilNames=['TODAY','BOARD','2 SPINS','3 SPINS'];
let coilPick=2;
{
 const v=new URL(window.location.href).searchParams.get('v');
 let was=null;try{was=window.localStorage.getItem('roly.coil.pick')}catch{}
 const n=Number(v??was??2);if(coilNames[n])coilPick=n
}
const coilMoves=()=>coilPick>0,coilEarns=()=>coilPick>1,coilDrawn=()=>coilEarns()&&labPans()&&!intro;
const coilSave=()=>['two','two','any2','same3'][coilPick];

// In versions 2 and 3, flickRun is 1 with a flick loaded and 2 with an empty spring.
// coilWind counts the spins so far: in version 3 right is above zero and left below.
let coilWind=0,coilLoadAt=-9,coilSlamAt=-9;
const coilFewest=()=>coilPick===2?FEWEST2:coilPick===3?FEWEST3:labFewest;
// The spring as one number, for the search and for Rewind.
const coilCode=(used,wind)=>used+10*(wind+3),coilRun=()=>coilEarns()?coilCode(flickRun,coilWind):flickRun;
function coilAfter(run,turn,flick){
 if(!coilEarns())return (turn?0:run)+flick;
 let used=run%10,wind=floor(run/10)-3;
 // A loaded spring is full. More spins do not store a second flick.
 if(turn&&used===maxFlicks){
  wind=coilPick===2?wind+1:Math.sign(wind)===turn?wind+turn:turn;
  if(abs(wind)>=coilPick){used=1;wind=0}
 }
 return coilCode(used+flick,wind)
}
const coilCan=(run,turn)=>coilAfter(run,turn,0)%10<maxFlicks;
function coilTake(run){flickRun=run%10;coilWind=coilEarns()?floor(run/10)-3:0}
function coilStart(){flickAt=-9;coilTake(coilEarns()?coilCode(maxFlicks,0):0)}
const coilLoaded=()=>coilDrawn()&&flickRun<maxFlicks;
// How far down the spring is pushed, 0 to 2.
const coilPress=()=>coilLoaded()?2:abs(coilWind)/coilPick*1.4;

// The board's answer to each move: a short push that swings back and dies out.
// tx, ty tip the tray, z lifts it, x slides it. f is swings a second, d how fast it dies.
let coilKicks=[],coilEase={from:0,to:0,at:-9,long:.1},coilDown=0;
let kickA=0,kickP=0,kickZ=0,kickX=0,kickHold=1;
function coilKick(at,o){if(coilMoves())coilKicks.push({at,tx:0,ty:0,z:0,x:0,f:2.6,d:7,...o})}
function coilClear(){
 coilKicks=[];coilSlamAt=coilLoadAt=-9;kickA=kickP=kickZ=kickX=0;kickHold=1;
 coilDown=coilDrawn()?coilPress():0;coilEase={from:coilDown,to:coilDown,at:-9,long:.1}
}
function coilStep(){
 kickA=kickP=kickZ=kickX=0;
 coilKicks=coilKicks.filter(k=>t-k.at<1.1);
 for(const k of coilKicks){
  const age=t-k.at;if(age<0)continue;
  const w=TAU*k.f,top=Math.atan(w/k.d)/w,v=sin(w*age)*exp(-k.d*age)/(sin(w*top)*exp(-k.d*top));
  kickA+=k.tx*v;kickP+=k.ty*v;kickZ+=k.z*v;kickX+=k.x*v
 }
 const to=coilDrawn()?coilPress():0;
 if(to!==coilEase.to)coilEase={from:coilDown,to,at:t,long:to>coilEase.to?turnTime:.07};
 coilDown=lerp(coilEase.from,coilEase.to,E((t-coilEase.at)/coilEase.long));
 kickZ-=.1*coilDown;
 // Today the tray goes on tipping its own way under a flick. Here it levels first.
 if(coilMoves()&&path.toss)angle*=1-S((t-startSlide)/.09)*(1-S((t-landAt)/.4))
}
function coilSpin(side,now){
 const had=coilLoaded();
 coilTake(coilAfter(coilRun(),side,0));
 if(!coilMoves())return;
 labBuzz(10);coilKick(now+turnTime,{z:-.05,f:3.4,d:10});
 if(coilLoaded()&&!had){coilLoadAt=now+turnTime;labSay('FLICK LOADED');labNote.until=now+1.9;snd('lockR',coilLoadAt,.7);labBuzz([10,60,30])}
}
// The far edge kicks up and throws the tiles, so the tray tips the way they fly.
function coilLaunch(way,now){
 const dx=way%5,dy=Math.trunc(way/5);
 const k=coilEarns()?1.5:1;
 if(coilEarns())labNote=null;
 coilKick(now,{tx:.088*dx*k,ty:.088*dy*k,z:.17*k,x:-6*dx*k});
 if(coilMoves())snd(way>0?'lockR':'lockL',now,.5*k)
}
// Every landing has weight: more tiles, more push. A flick lands from the air, a roll slides in.
function coilLand(now){
 const n=path.tiles.filter(o=>o.from!==o.to).length;
 if(!n)return;
 const w=min(1.3,.55+n*.09),way=path.toss;
 if(way){
  const dx=way%5,dy=Math.trunc(way/5);
  const k=coilEarns()?1.6:1;
  coilKick(now-.03,{tx:.05*dx*w*k,ty:.05*dy*w*k,z:-.13*w*k,x:5*dx*w*k,f:3,d:9});
  if(coilMoves())labBuzz(coilEarns()?45:20);
  // The slam: every tile lands together, a ring runs over the tray and the view shakes.
  if(coilEarns()){coilSlamAt=now;snd('landL',now,1);snd('landR',now,1)}
 }else coilKick(now,{tx:.014*dir*w,z:-.025*w,x:3*dir*w,f:3.2,d:10})
}
const coilLandSide=()=>coilMoves()&&path.toss?path.toss>0:dir>0;
function coilPop(at,removed,winning){
 coilKick(at,{z:-.09*min(2,removed/3),f:3.2,d:9});
 if(coilMoves())labBuzz(winning?[20,40,40]:24);
 if(winning)coilKick(at+.5,{z:.2,f:2.2,d:5})
}
function coilRefuse(now){coilKick(now,{x:5,z:-.03,f:8,d:11})}

// A loaded flick flies higher and longer than today's, and the tiles come down as one.
const coilAir=()=>coilEarns()?.64:.52,coilHigh=()=>coilEarns()?1.5:1.25,coilLag=()=>coilEarns()?0:.012;
function coilSlam(){
 const age=t-coilSlamAt;
 if(!coilDrawn()||age<0||age>.5)return;
 const u=E(age/.42),[x,y]=P(0,0,.02);
 for(const [late,w] of [[0,13],[.14,6]]){
  const k=u-late;if(k<=0)continue;
  opacity((1-U(age/.42))*.85,()=>round(x,y,330*k,330*.755*k,null,'#e9fbff',w*(1-u*.6)))
 }
}
// The whole scene, for a quarter of a second, only when a trophy flick lands.
const coilQuake=()=>{const a=t-coilSlamAt;return coilEarns()&&a>=0&&a<.26?7*(1-a/.26)*sin(a*95):0};

// Words.
function coilLine(){
 if(coilLoaded())return 'Flick loaded. Save it for the big one.';
 if(coilPick===2)return coilWind?'1 more spin loads the flick.':'2 spins load a flick.';
 const n=abs(coilWind);
 return n?n+' of 3 '+(coilWind>0?'right':'left')+' spins. The other way starts over.':'3 spins the same way load a flick.'
}
const coilRefused=()=>coilEarns()?'NOT LOADED YET':'SPIN FIRST';
const coilMatch=()=>coilEarns()&&path.toss?'DUNK!':'MATCH!';

// The spring and its foot, under the tray. The foot never moves, the top follows the tray.
const coilFoot=-2.7,coilWide=2.15,coilTurns=4;
function coilPoint(a,h){
 const top=P(coilWide*cos(a),coilWide*sin(a),-.4);
 const p=90*24/(24-coilWide*sin(a)*.656059-coilFoot*.75471);
 return [lerp(360+coilWide*cos(a)*p,top[0],h),lerp(588+(coilWide*sin(a)*.75471-coilFoot*.656059)*p,top[1],h)]
}
function coilDraw(){
 if(!coilDrawn())return;
 const full=coilLoaded(),turned=full?coilTurns:abs(coilWind)/coilPick*coilTurns,floorY=588-coilFoot*.656059*90*.93;
 round(360,floorY+13,223,160,'#04101f');
 round(360,floorY+8,216,156,'#142b49','#0a1b30',3);
 round(360,floorY,216,156,'#223f5c','#547794',2.5);
 round(360,floorY,176,126,'#0b1f36','#0a1b30',2);
 // Back of each loop first, then the front. The turn of the tray twists the top.
 const steps=36,seg=[];
 for(let i=0;i<coilTurns*steps;i++){
  const at=j=>{const h=j/(coilTurns*steps),a=h*coilTurns*TAU-pi/2;return coilPoint(a-theta*(1-h),h)};
  const mid=(i+.5)/steps*TAU-pi/2;
  seg.push({a:at(i),b:at(i+1),front:sin(mid)>-.05,lit:i/steps<turned})
 }
 for(const front of [false,true])for(const [w,pick] of [[19,()=>'#071a2e'],[13,s=>s.lit?front?full?'#1fb99f':'#e59a1f':full?'#0f6f68':'#8a5a12':front?'#5b7891':'#33495f'],[4,s=>s.lit?front?full?'#c9fff2':'#fff1a6':full?'#2fa392':'#c98a2a':front?'#b9d0e0':'#4c6579']])
  for(const s of seg)if(s.front===front)line([s.a[0],s.a[1]-(w===4?3:0)],[s.b[0],s.b[1]-(w===4?3:0)],pick(s),w);
 // One light on the foot for each spin the spring needs.
 for(let i=0;i<coilPick;i++){
  const x=360+(i-(coilPick-1)/2)*42,y=floorY+146,on=full||i<abs(coilWind),col=full?mint:gold;
  if(on)glow(x,y,full?30+5*sin(t*6):22,col,.5);
  round(x,y,11,9,on?col:'#07172f',on?white:'#446080',2.5)
 }
}

// Changing version. Today and Board can be swapped mid game. The other two have their own
// rules, so they start the deck again and keep their own saves.
function coilChoose(n){
 const was=coilSave();
 coilPick=n;const other=coilSave()!==was;try{window.localStorage.setItem('roly.coil.pick',String(n))}catch{}
 if(other){shellPick=ui('home').hidden?deckIndex:shellPick;labLoad('mix');if(!ui('home').hidden){shellPick=firstOpen();pause()}}
 if(!other)coilClear();coilShow();if(!ui('home').hidden)shellRefresh();else render(t)
}
function coilShow(){for(let i=0;i<4;i++)ui('coil'+i).setAttribute('aria-pressed',String(i===coilPick))}
function coilOpen(){for(let i=0;i<4;i++)ui('coil'+i).addEventListener('click',()=>coilChoose(i));coilShow()}
function coilBadge(){
 rect(262,42,136,68,20,'#04162b');rect(262,38,136,68,20,grad(38,106,'#30516e','#173451'),'#456887',1.55);
 label('VERSION',330,62,19,ice);label(coilNames[coilPick],330,94,29,mint,'TitleBar','center',122)
}
