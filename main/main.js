// The main game around the spring: the 1, 2, 3 lesson on deck 4 and the move from the 7
// moves game's saves. build.mjs places this inside the game's own closure.
const mainLesson=()=>deckIndex===labPanFrom&&labOnLine&&!labDid&&!!labLines[deckIndex][rollId-1];
const mainWrong=(way,step)=>way?'SLIDE '+way.toUpperCase():step==='L'?'SPIN LEFT':'SPIN RIGHT';
const mainStep=()=>['1.  SPIN','2.  SPIN','3.  FLICK!'][rollId-1]||'';
const mainNote=()=>['Any 2 spins load the spring.','One more spin and the flick is loaded.','The flick is loaded. Let it go.'][rollId-1]||'';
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
