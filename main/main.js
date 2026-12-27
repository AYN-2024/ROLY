// The main game around the loaded flick: the lit rim, the 1, 2, 3 lesson on deck 4 and the move from the 7
// moves game's saves. build.mjs places this inside the game's own closure.
const mainLesson=()=>deckIndex===labPanFrom&&labOnLine&&!labDid&&!!labLines[deckIndex][rollId-1];
const mainWrong=(way,step)=>way?'SLIDE '+way.toUpperCase():step==='L'?'SPIN LEFT':'SPIN RIGHT';
// Decks 1 to 4 are demos: a clear there gives no moves, and nothing is saved from them.
const mainDemo=()=>deckIndex<=labPanFrom;
const mainNote=()=>['Any 2 spins load the flick.','One more spin loads it.','Loaded. Let it go!'][rollId-1]||'';
// Deck 4 introduces the flick, so its spins clear nothing: they stack three columns with one
// gap, and the flick closes all three at once. The older games keep the board made for two flicks.
const mainDeck4={b:'.BRY.BRY........BRY......',g:9,hint:'',seq:'',practice:true,walls:[]};
// The count to the flick: 1 spin, 2 spin, 3 flick. Done steps get a tick, the step to make is lit.
// It stays up while a move plays out, already on the next step.
const mainCounts=()=>deckIndex===labPanFrom&&labOnLine&&!finished()&&!noRoute&&rollId<4&&(!labDid||labDid===labLines[deckIndex][rollId-1])&&!labTries;
function mainCount(){
 const step=rollId-1+(labDid?1:0);
 [['SPIN',132],['SPIN',342],['FLICK',570]].forEach(([word,x],i)=>{
  const now=i===step,done=i<step,wide=i===2?232:192,col=now?i===2?mint:gold:done?'#18b6ac':'#446080';
  if(now)glow(x,930,150,col,.3);
  rect(x-wide/2,901,wide,60,22,now?grad(901,961,...(i===2?['#ddfff8',mint,'#08b79a']:['#fff1a6',gold,'#f0a02c'])):'#07172f',now?white:col,3);
  if(done)line([x-68,931],[x-58,942],mint,7),line([x-58,942],[x-40,918],mint,7);
  else label(String(i+1),x-wide/2+36,944,38,now?ink:'#7b97ae','TitleBar');
  label(word,x+18,944,38,now?ink:done?mint:'#7b97ae','TitleBar')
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
// The flick ready sign, between the board and the buttons. The first spin lights half the
// word, the second lights all of it and the bulbs run. Lessons and lost boards have words of
// their own in its place.
const mainSigned=()=>coilDrawn()&&t<victory&&t<defeat&&!labTeaching&&!mainCounts()&&(!noRoute||!!spin||!!action);
// 0 to 1, eased with the spin that adds to it.
const mainCharge=()=>coilLoaded()?U(.5+(coilDown-.7)/2.6):U(coilDown/1.4);
function mainSign(){
 if(!mainSigned())return;
 const k=mainCharge(),full=k>.98,x=360,y=910,w=470,h=82,now=performance.now()/1000,away=t-flickAt,gone=away>=0&&away<.45?1-away/.45:0;
 // A clear is called out on the sign too.
 const call=action?coilMatch():'',word=call||(full?'FLICK READY':'FLICK'),lit=call||full,col=call?gold:mint,size=lit?58:54;
 if(lit)glow(x,y,300,col,.28+.07*sin(now*4));
 rect(x-w/2,y-h/2+7,w,h,24,'#020e21');
 rect(x-w/2,y-h/2,w,h,24,grad(y-h/2,y+h/2,'#123350','#071a30'),lit?col:'#446080',3);
 // Bulbs, evenly round the edge.
 const n=34,a=w-26,b=h-18,all=2*(a+b);
 for(let i=0;i<n;i++){
  let s=i/n*all,p,q;
  if(s<a){p=-a/2+s;q=-b/2}else if(s<a+b){p=a/2;q=-b/2+s-a}else if(s<2*a+b){p=a/2-(s-a-b);q=b/2}else{p=-a/2;q=b/2-(s-2*a-b)}
  const run=lit&&(i-floor(now*9))%3===0,on=lit||i/n<k;
  round(x+p,y+q,run?5.4:4,run?5.4:4,on?run?white:lit?col:'#2fb7a8':'#1c3c58')
 }
 scope(()=>{
  font(size,'TitleBar');c.textAlign='center';c.lineJoin='round';
  const wide=min(410,c.measureText(word).width);
  if(!lit){c.fillStyle='#07172f';c.fillText(word,x,y+20,410);c.strokeStyle='#3d5f7c';c.lineWidth=2;c.strokeText(word,x,y+20,410)}
  // One spin lights the first half of the word.
  c.beginPath();c.rect(x-w/2,y-h/2,lit||gone?w:w/2-wide/2+wide*k,h);c.clip();
  if(lit||gone||k>.02){
   if(!lit&&k<.02)c.globalAlpha*=gone;
   c.shadowColor=col;c.shadowBlur=(lit?22:10)*scale;c.strokeStyle=lit?col:'#2fb7a8';c.lineWidth=lit?5:3;c.strokeText(word,x,y+20,410);
   c.shadowBlur=0;c.fillStyle=lit?white:'#bff5ea';c.fillText(word,x,y+20,410)
  }
 })
}
