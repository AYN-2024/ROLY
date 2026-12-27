// The main game around the loaded flick: the lit rim, the 1, 2, 3 lesson on deck 4 and the move from the 7
// moves game's saves. build.mjs places this inside the game's own closure.
const mainLesson=()=>deckIndex===labPanFrom&&labOnLine&&!labDid&&!!labLines[deckIndex][rollId-1];
const mainWrong=(way,step)=>way?'SLIDE '+way.toUpperCase():step==='L'?'SPIN LEFT':'SPIN RIGHT';
const mainStep=()=>['1.  SPIN','2.  SPIN','3.  FLICK!'][rollId-1]||'';
const mainNote=()=>['Any 2 spins load the flick.','One more spin loads it.','The flick is loaded. Let it go.'][rollId-1]||'';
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
// spin, gold on the way and mint when the flick is loaded. It is fixed to the tray, so it
// turns and tips with it. On the side near the player it sits lower, to clear the tray's edge.
let mainGhost=false;
function mainRim(){
 // The ghost of a taught move plays over the board. A second rim there would flicker.
 if(mainGhost||!coilDrawn()||finished())return;
 const full=coilLoaded(),k=U(full?.5+(coilDown-.7)/2.6:coilDown/1.4);
 if(k<.02)return;
 const h=2.86,at=u=>{const s=u*8*h;return s<=h?[s,h]:s<=3*h?[h,2*h-s]:s<=5*h?[4*h-s,-h]:s<=7*h?[-h,s-6*h]:[s-8*h,h]};
 const pts=[],col=full?mint:gold;
 for(let i=0;i<=64;i++){const [x,y]=at(i/64*k);pts.push(P(x,y,-.05-.24*U((x*sa+y*ca)/h*.5+.5)))}
 for(const [w,color,a] of [[24,col,.22],[11,col,1],[3.5,'#ffffff',.85]])opacity(a,()=>{
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke()
 })
}
