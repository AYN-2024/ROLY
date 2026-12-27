// Holy Roly as a flicking game, in two versions. build.mjs places this inside the game's own
// closure. The player never spins. In the second version the tray turns itself, a quarter
// to the right, every 7 seconds. That turn is free.
const flickEvery=7;
let flickAuto=false,flickAt=Infinity;
const flickOn=()=>flickAuto&&deckIndex>0;
function flickPick(auto){
 flickAuto=auto;
 try{window.localStorage.setItem('roly.flick.pick',auto?'spin':'only')}catch{}
}
// ?v=1 and ?v=2 open a version directly. Otherwise the last one played is picked.
function flickOpen(){
 let pick=new URL(window.location.href).searchParams.get('v');
 try{pick??=window.localStorage.getItem('roly.flick.pick')}catch{}
 flickAuto=pick==='2'||pick==='spin';
 for(const id of ['flickOnly','flickSpin'])ui(id).addEventListener('click',()=>{
  flickPick(id==='flickSpin');
  labLoad('mix');shellPick=firstOpen();ui('homeNote').textContent='';shellRefresh()
 })
}
function flickShow(){
 ui('flickOnly').setAttribute('aria-pressed',!flickAuto);
 ui('flickSpin').setAttribute('aria-pressed',flickAuto)
}
// The tray can only turn as a roll starts, so it takes the start nearest to the 7 seconds.
// The next turn still counts from the full 7, so the beat does not drift. A flick that is
// already waiting goes first, on the board the player aimed at.
const flickDue=now=>flickOn()&&!lesson&&!labTossNext&&now>=flickAt-.6;
function flickTurn(now){
 while(flickAt<=now+.6)flickAt+=flickEvery;
 labOnLine=false;
 spin={side:1,start:now,from:heading};heading++;
 lastSpin=now;
 startSlide=max(startAt+.65,now+turnTime);
 path=move(state,dir,heading);
 snd('pin1',now,.72);labBuzz(24);
 if(audioReady)audio.dip(now,false)
}
// Four arrows to tap, in place of the spin buttons, and the countdown beside them.
const flickPad=[['up',360,1038],['left',250,1093],['right',470,1093],['down',360,1148]];
function flickControls(only=''){
 for(const [way,x,y] of flickPad){
  const on=only?way===only:path.toss===labStep[way];
  opacity(only&&!on?.3:1,()=>{
   c.translate(x,y);c.rotate({right:0,down:pi/2,left:pi,up:-pi/2}[way]);chevron(0,0,1,24,on?mint:gold,11)
  })
 }
 label(labTilt.seen?'FLICK':'SWIPE',360,1106,40,white,'TitleBar');
 if(!flickOn()||only)return;
 const left=max(0,min(flickEvery,flickAt-t)),turning=spin&&t-spin.start<turnTime,soon=left<=2;
 const x=112,y=1080,tint=turning?mint:soon?'#ff9382':gold;
 round(x,y,52,52,'#07172f','#446080',3);
 c.beginPath();c.arc(x,y,45,-pi/2,-pi/2+TAU*left/flickEvery);style(null,tint,9);
 if(turning)turnIcon(x,y,1,18,mint,6);
 else label(String(max(1,Math.ceil(left))),x,y+18,52,tint,'TitleBar');
 label('SPIN IN',x,1160,28,tint)
}
