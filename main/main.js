// The main game around the loaded flick: the lit rim, the 1, 2, 3 lesson on deck 4 and the move from the 7
// moves game's saves. build.mjs places this inside the game's own closure.
const mainLesson=()=>deckIndex===labPanFrom&&labOnLine&&!labDid&&!!labLines[deckIndex][rollId-1];
const mainWrong=(way,step)=>way?'SLIDE '+way.toUpperCase():step==='L'?'SPIN LEFT':'SPIN RIGHT';
// Decks 1 to 4 are demos: a clear there gives no moves, and nothing is saved from them.
const mainDemo=()=>deckIndex<=labPanFrom;
const mainNote=()=>['Any 2 spins load the flip.','One more spin loads it.','Loaded. Let it go!'][rollId-1]||'';
// Deck 4 introduces the flick, so its spins clear nothing: they stack three columns with one
// gap, and the flick closes all three at once. The older games keep the board made for two flicks.
const mainDeck4={b:'.BRY.BRY........BRY......',g:9,hint:'',seq:'',practice:true,walls:[]};
// The count to the flick: 1 spin, 2 spin, 3 flick. Done steps get a tick, the step to make is lit.
// It stays up while a move plays out, already on the next step.
const mainCounts=()=>deckIndex===labPanFrom&&labOnLine&&!finished()&&!noRoute&&rollId<4&&(!labDid||labDid===labLines[deckIndex][rollId-1]);
function mainCount(){
 const step=rollId-1+(labDid?1:0);
 [['SPIN',132],['SPIN',342],['FLIP',570]].forEach(([word,x],i)=>{
  const now=i===step,done=i<step,wide=i===2?232:192,col=now?i===2?mint:gold:done?'#18b6ac':'#446080';
  if(now)glow(x,mainSignY,150,col,.3);
  rect(x-wide/2,mainSignY-30,wide,60,22,now?grad(mainSignY-30,mainSignY+30,...(i===2?['#ddfff8',mint,'#08b79a']:['#fff1a6',gold,'#f0a02c'])):'#07172f',now?white:col,3);
  if(done)line([x-68,mainSignY],[x-58,mainSignY+11],mint,7),line([x-58,mainSignY+11],[x-40,mainSignY-13],mint,7);
  else label(String(i+1),x-wide/2+36,mainSignY+13,38,now?ink:'#7b97ae','TitleBar');
  label(word,x+18,mainSignY+13,38,now?ink:done?mint:'#7b97ae','TitleBar')
 })
}
// The third step takes the place of the spin buttons, so nothing but the flick is left to do.
function mainSlide(way){
 const turn={right:0,down:pi/2,left:pi,up:-pi/2}[way],beat=performance.now()/1000%1.2/1.2;
 heavy('SLIDE '+way.toUpperCase(),360,1108,74,mint,'center',400,ink,3);
 for(const x of [92,628])for(let i=0;i<3;i++)scope(()=>{
  c.translate(x,1085);c.rotate(turn);
  opacity(.3+.7*max(0,1-abs(beat*4-.5-i)),()=>chevron((i-1)*34,0,1,24,mint,11))
 });
 if(labTilt.seen)label('or flick your phone',360,1160,31,ice)
}
// A taught flick tips and slams the tray as the real one does.
function mainGhostKick(o){
 const way=o.path.toss;kickA=kickP=kickZ=kickX=0;coilSlamAt=way?o.land:-9;
 if(!way)return;
 const dx=way%5,dy=Math.trunc(way/5);
 for(const [at,f,d,tip,z] of [[o.slide,2.6,7,.132,.25],[o.land,3,9,.08,-.2]]){
  const age=t-at,w=TAU*f,top=Math.atan(w/d)/w;
  if(age<0||age>1.1)continue;
  const v=sin(w*age)*exp(-d*age)/(sin(w*top)*exp(-d*top));
  kickA+=tip*dx*v;kickP+=tip*dy*v;kickZ+=z*v
 }
}
// First visit: cleared decks and saved moves come along from the 7 moves game. Its best
// scores do not, because they were made under another rule. A refill there was 7 saved
// moves and is 9 here, so each whole one stays whole. Nothing old is deleted.
function mainCarry(){
 try{
  const to='roly.main.v1',from='roly.shell.seven.v1',store=window.localStorage;
  if(store.getItem(to))return;
  const was=JSON.parse(store.getItem(from)||'null');
  if(!was?.all?.length)return;
  const had=store.getItem(from+'.saved'),n=had===null?Number(store.getItem(from+'.refills'))*7:Number(had);
  const saved=Number.isInteger(n)&&n>0?floor(n/7)*startingSpins+n%7:0;
  store.setItem(to,JSON.stringify({all:was.all,solo:was.solo||[]}));
  store.setItem(to+'.saved',String(saved))
 }catch{}
}
// The charge shows on the board itself: a lit line runs round the rim, half way for each
// spin, dim on the way and bright when the flick is loaded. Gold is for the lights that show
// where the tiles slide. It is fixed to the tray, so it
// turns and tips with it. On the side near the player it sits lower, to clear the tray's edge.
let mainGhost=false;
function mainRim(){
 // The ghost of a taught spin plays over the board. A second rim there would flicker. A
 // taught flick is solid, so it keeps the rim until the tiles go.
 if(mainGhost&&!(path.toss&&t<startSlide)||!coilDrawn()||finished())return;
 const full=coilLoaded(),k=U(full?.5+(coilDown-.7)/2.6:coilDown/1.4);
 if(k<.02)return;
 const h=2.86,at=u=>{const s=u*8*h;return s<=h?[s,h]:s<=3*h?[h,2*h-s]:s<=5*h?[4*h-s,-h]:s<=7*h?[-h,s-6*h]:[s-8*h,h]};
 const pts=[],col=full?mint:'#2fb7a8';
 for(let i=0;i<=64;i++){const [x,y]=at(i/64*k);pts.push(P(x,y,-.05-.24*U((x*sa+y*ca)/h*.5+.5)))}
 for(const [w,color,a] of [[24,col,.22],[11,col,1],[3.5,'#ffffff',.85]])opacity(a,()=>{
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke()
 })
}
// The sign and the count to the flick hang above the board, so from deck 4 on the board sits
// lower to make room. Decks 1 to 3 have neither.
const mainSignY=395,mainDrop=()=>deckIndex>=labPanFrom&&!intro?74:0;
// Players read "flip" for this move. The code's own names still say flick.
// The flick counter. An empty spring needs 2 spins for its first flick. While flicks wait,
// every 3 more spins add one, with no limit but the moves. mainStock is the flicks ready,
// coilWind the spins toward the next one, and flickRun only says ready or not to older code.
let mainStock=0,mainGainAt=-9;
const mainCost=stock=>stock?3:2;
const mainCode=(stock,wound,chain=0)=>(stock?1:maxFlicks)+10*(wound+3*stock)+1000*chain;
const mainRead=run=>{const n=floor(run%1000/10);return [floor(n/3),n%3,floor(run/1000)]};
function mainAfter(run,turn,flick){
 if(!turn&&!flick)return run;
 let [stock,wound]=mainRead(run);
 if(turn&&++wound>=mainCost(stock)){stock++;wound=0}
 // The spins already made toward an extra flick are enough for a first one.
 if(flick&&!--stock&&wound>=2){stock=1;wound=0}
 return mainCode(stock,wound)
}
// Leftovers. The last 2 of a color clear as soon as they touch. When every color left has only
// one tile, those tiles go by themselves. So no deck is ever lost for lack of a third tile.
// Takes the board after a landing, empties the leftover cells and returns them as matches.
function mainLeftovers(a){
 const found=[],take=(cells,color)=>{for(const q of cells)a[q]='.';found.push({cells,color,left:true})};
 const of=color=>a.flatMap((v,q)=>v===color?[q]:[]),colors=['B','R','Y'];
 for(const color of colors){
  const [p,q,more]=of(color);
  if(q!==undefined&&more===undefined&&(q-p===5||q-p===1&&p%5<4))take([p,q],color)
 }
 const last=colors.map(of);
 if(last.every(cells=>cells.length<2))last.forEach((cells,i)=>{if(cells.length)take(cells,colors[i])});
 return found
}
// What a clear is worth in moves: 1 for 3 tiles in a line, 1 more for each tile beyond, and
// each separate group pays on its own. Lines that cross are one group. Leftovers pay nothing
// by themselves. Every link of a chain adds its number less one.
function mainGroups(matches){
 const groups=[];
 for(const m of matches)if(!m.left){
  const cells=new Set(m.cells);
  for(let i=groups.length;i--;)if(m.cells.some(q=>groups[i].has(q))){for(const q of groups[i])cells.add(q);groups.splice(i,1)}
  groups.push(cells)
 }
 return groups.map(g=>g.size)
}
const mainWorth=(matches,chain)=>mainGroups(matches).reduce((n,k)=>n+k-2,0)+chain;
// Chains. After a clear the board stays tipped, so the tiles keep sliding the same way, one
// square at a time, until nothing can move. Each clear on the way is the next link. The chain
// goes on through the free rolls too, and ends with a roll that clears nothing or with a move.
let mainChain=0;
const mainLink=(run,cleared)=>cleared?run+(run<9000?1000:0):run%1000;
const mainFallTime=.2,mainFalls=()=>!mainDemo();
function mainFall(now){
 if(!mainFalls()||state===emptyDeck)return false;
 const way=path.toss||path.way||0,next=way?labThrow(way,state,heading):move(state,dir,heading);
 if(next.tiles.every(o=>o.from===o.to))return false;
 if(!path.fall)snd(way?(way>0?'slideR':'slideL'):dir>0?'slideR':'slideL',now,.8);
 // After a flip the board leans the way the tiles were thrown.
 if(way&&!path.fall)coilKick(now,{tx:.075*(way%5),ty:.075*Math.trunc(way/5),f:.8,d:1.6});
 next.fall=next.sound=true;next.way=way;
 action=null;path=next;startSlide=now;landAt=now+mainFallTime;return true
}
// Everything a move sets off before the player is asked again: the board it leaves and the
// worth and number of the clears.
function mainLand(board,walls,g){
 const o={board,walls,dir:g<2?1:-1},pitch=g%2===1;
 let now=RollMatch.step(o,pitch),worth=0,links=0;
 if(!now.removed)return [now.state.board,0,0];
 for(;;){
  if(now.removed)worth+=mainWorth(now.matches,links++);
  const was=now.state.board;
  if(!mainFalls()||was===emptyDeck)return [was,worth,links];
  now=RollMatch.step({...o,board:was},pitch);
  if(!now.removed&&now.state.board===was)return [was,worth,links]
 }
}
// Each link sounds a step higher.
let mainPitch=1;
function mainPop(at){mainPitch=2**([0,2,4,5,7,9,11,12][min(7,mainChain)]/12);snd('match2',at,.77);mainPitch=1}
// The longest chain of this try, and the best one kept for each deck.
let mainTop=0,mainTops=[],mainLeft=0;
const mainTopsKey=()=>'roly.main.v1.chains';
function mainTopsLoad(){try{const a=JSON.parse(window.localStorage.getItem(mainTopsKey())||'[]');mainTops=Array.isArray(a)?a:[]}catch{mainTops=[]}}
function mainTopKeep(){
 mainTop=max(mainTop,mainChain);
 if(mainChain<2||usedGuide||mainChain<=(mainTops[deckIndex]||1))return;
 mainTops[deckIndex]=mainChain;try{window.localStorage.setItem(mainTopsKey(),JSON.stringify(mainTops))}catch{}
}
// On the win card: this try's chain and the best one, the number to beat.
const mainTopLine=()=>'CHAIN x'+mainTop+(mainTops[deckIndex]>mainTop?'  •  BEST x'+mainTops[deckIndex]:'');
// The number of the link, over the board, bigger with every link.
function mainChainDraw(){
 if(!action?.link||action.link<2)return;
 const age=t-action.popAt+.08,n=action.link;
 if(age<0||age>.75)return;
 const grow=.75+.25*min(1,age/.12)+.35*bounce(age-.1),size=min(210,96+22*n),col=['#ffd84d','#ffb02e','#ff8a3c','#ff6a5e','#ff5fa8','#c08bff'][min(5,n-2)];
 opacity(U(age/.06)*(1-U((age-.5)/.25)),()=>{
  c.translate(360,588+mainDrop()-26*age);c.rotate(-.06);c.scale(grow,grow);
  glow(0,-size*.3,size*1.6,col,.5);heavy('x'+n,0,size*.12,size,col,'center',500,ink,9)
 })
}
function mainPaid(){
 const n=mainWorth(path.matches,mainChain);
 return mainDemo()?0:min(startingSpins,spinsLeft+n)-spinsLeft
}
// The word on the sign for this clear.
function mainCall(){
 const g=mainGroups(path.matches),n=g.length,big=max(0,...g),dunk=!!(path.toss||path.way);
 if(mainChain)return 'CHAIN x'+(mainChain+1);
 if(!n)return 'SWEEP!';
 const much=n>2?'TRIPLE':n>1?'DOUBLE':big>4?'HUGE':big>3?'BIG':'';
 return much?much+(dunk?' DUNK!':' MATCH!'):dunk?'DUNK!':'MATCH!'
}
function mainSpun(had,now){
 if(mainStock<=had)return;
 mainGainAt=now+turnTime;
 if(had)labSay('+1 FLIP')
}
const mainMany=(n,word)=>n+' '+word+(n===1?'':'s');
function mainLine(){
 const need=mainCost(mainStock)-coilWind;
 return mainStock?mainMany(mainStock,'flip')+' ready. '+mainMany(need,'more spin')+(need===1?' adds':' add')+' another.':need===1?'1 more spin loads a flip.':'2 spins load a flip.'
}
// The flick ready sign, above the board. The first spin lights half the word, the second
// lights all of it and the bulbs run. The bubble at its end counts the flicks, and the ring
// round the bubble fills with the spins toward the next one. It stays up from the
// first roll to the result. Only a lesson or a hint puts its own words there. With no moves
// left it goes dark, since a flip needs one.
const mainSigned=()=>coilDrawn()&&!labTeaching&&!mainCounts();
// 0 to 1, eased with the spin that adds to it.
const mainCharge=()=>coilLoaded()?U(.5+(coilDown-.7)/2.6):U(coilDown/1.4);
function mainSign(){
 if(!mainSigned())return;
 const k=spinsLeft||action||t-flickAt<.45?mainCharge():0,full=k>.98,w=430,h=66,now=performance.now()/1000,away=t-flickAt,gone=away>=0&&away<.45?1-away/.45:0;
 // A clear is called out on the sign too.
 const call=action?action.call:'',word=call||(full?'FLIP READY':'FLIP'),lit=call||full,col=call?gold:mint,size=lit?50:47;
 // While a flick waits, the sign gives a small bump every 1.5 seconds.
 const beat=now%1.5,hop=full&&!call&&beat<.36?sin(pi*beat/.36):0;
 scope(()=>{
  const x=-30,y=0;
  c.translate(360,mainSignY-7*hop);c.rotate(-.022*hop);c.scale(1+.035*hop,1+.035*hop);
  if(lit)glow(x,y,280,col,.26+.07*sin(now*4));
  rect(x-w/2,y-h/2+6,w,h,22,'#020e21');
  rect(x-w/2,y-h/2,w,h,22,grad(y-h/2,y+h/2,'#123350','#071a30'),lit?col:'#446080',3);
  // Bulbs, evenly round the edge.
  const n=32,a=w-24,b=h-16,all=2*(a+b);
  for(let i=0;i<n;i++){
   let s=i/n*all,p,q;
   if(s<a){p=-a/2+s;q=-b/2}else if(s<a+b){p=a/2;q=-b/2+s-a}else if(s<2*a+b){p=a/2-(s-a-b);q=b/2}else{p=-a/2;q=b/2-(s-2*a-b)}
   const run=lit&&(i-floor(now*9))%3===0,on=lit||i/n<k;
   round(x+p,y+q,run?4.8:3.5,run?4.8:3.5,on?run?white:lit?col:'#2fb7a8':'#1c3c58')
  }
  scope(()=>{
   font(size,'TitleBar');c.textAlign='center';c.lineJoin='round';
   const tx=x-8,wide=min(345,c.measureText(word).width);
   if(!lit){c.fillStyle='#07172f';c.fillText(word,tx,y+17,345);c.strokeStyle='#3d5f7c';c.lineWidth=2;c.strokeText(word,tx,y+17,345)}
   // One spin lights the first half of the word.
   c.beginPath();c.rect(x-w/2,y-h/2,lit||gone?w:tx-x+w/2-wide/2+wide*k,h);c.clip();
   if(lit||gone||k>.02){
    if(!lit&&k<.02)c.globalAlpha*=gone;
    c.shadowColor=col;c.shadowBlur=(lit?20:10)*scale;c.strokeStyle=lit?col:'#2fb7a8';c.lineWidth=lit?5:3;c.strokeText(word,tx,y+17,345);
    c.shadowBlur=0;c.fillStyle=lit?white:'#bff5ea';c.fillText(word,tx,y+17,345)
   }
  });
  // The counter. The number changes when the spin that earned it has landed.
  const fresh=t<mainGainAt,shown=mainStock-(fresh?1:0),cost=mainCost(shown),wound=fresh?cost-1:coilWind,cx=199,r=33;
  c.translate(cx,0);const pop=1+.3*bounce(t-mainGainAt);c.scale(pop,pop);
  round(0,5,r+4,r+4,'#020e21');round(0,0,r+4,r+4,'#071a30',shown?mint:'#446080',2.5);
  for(let i=0;i<cost;i++){
   const from=-pi/2+(i/cost)*TAU+.14,to=-pi/2+((i+1)/cost)*TAU-.14;
   c.beginPath();c.arc(0,0,r-4,from,to);c.lineWidth=7;c.lineCap='round';c.strokeStyle=i<wound?mint:'#1c3c58';c.stroke()
  }
  label(String(shown),0,14,shown>9?30:40,shown?white:'#7b97ae','TitleBar')
 })
}
// Hints. The player has a few, keeps them from deck to deck and chooses when to use one. A
// hint starts the deck again and shows its winning moves one by one, as often as needed until
// the deck is cleared. Decks 1 to 4 teach their own moves and need none.
const mainFirstHints=3;
let mainHints=mainFirstHints,mainHintDeck=-1,mainHintWon=false;
const mainHintKey='roly.main.v1.hints';
function mainHintsLoad(){
 try{
  const [n,deck]=JSON.parse(window.localStorage.getItem(mainHintKey)||'null')||[];
  if(Number.isInteger(n)&&n>=0)mainHints=n;
  if(Number.isInteger(deck))mainHintDeck=deck
 }catch{}
}
function mainHintsSave(){try{window.localStorage.setItem(mainHintKey,JSON.stringify([mainHints,mainHintDeck]))}catch{}}
const mainBulb=()=>deckIndex>labPanFrom&&!intro&&!lesson;
function mainHint(){
 if(!mainBulb()||victory<Infinity||labTeaching)return;
 if(mainHintDeck!==deckIndex){
  if(!mainHints){labSay('NO HINTS LEFT','#ff9382');snd('landR',t,.5);labBuzz(18);return}
  mainHints--;mainHintDeck=deckIndex;mainHintsSave();tally('hint')
 }
 snd('lockR',t,.7);labBuzz(12);selectDeck(deckIndex)
}
// Called for every clear, before it is marked. Each fifth deck gives a hint the first time.
function mainHintClear(){
 mainHintWon=deckIndex%5===4&&!completed.has(deckIndex);
 if(mainHintWon)mainHints++;
 if(mainHintDeck===deckIndex)mainHintDeck=-1;
 mainHintsSave()
}
function mainBulbDraw(){
 if(!mainBulb())return;
 const x=357,on=mainHintDeck===deckIndex,some=on||mainHints>0,won=mainHintWon&&victory<Infinity&&t>=victory;
 // After a lost try the bulb glows, so help is easy to find without a guide popping up.
 if(some&&t>=defeat||won)glow(x,76,95,gold,.4+.15*sin(performance.now()/180));
 smallButton(x,76,()=>{
  const col=some?gold:'#5d7990';
  round(x,69,15,15,on?gold:null,col,4.5);
  line([x-6,88],[x+6,88],col,4.5);line([x-4,96],[x+4,96],col,4.5);
  const pop=won?1+.35*bounce(t-victory):1;
  scope(()=>{c.translate(x+27,46);c.scale(pop,pop);round(0,0,17,17,some?'#e94f5f':'#33506a','#04162b',3);label(String(won&&t<victory+.3?mainHints-1:mainHints),0,9,mainHints>9?21:26,white,'TitleBar')})
 })
}
