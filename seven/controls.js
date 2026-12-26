// One pool of 7 moves, and refills the player earns. build.mjs places this inside the
// game's own closure. Clearing a deck for the first time earns one refill. Saved refills
// carry over from deck to deck, with no limit. One is used when the moves run out.
const sevenDecks=DECKS;
let sevenRefills=0,sevenEarned=false,sevenUsedAt=-9;
function sevenKeep(n){
 sevenRefills=n;
 try{window.localStorage.setItem(progressKey+'.refills',String(n))}catch{}
}
function sevenLoad(){
 let n=0;
 try{n=Number(window.localStorage.getItem(progressKey+'.refills'))}catch{}
 sevenRefills=Number.isInteger(n)&&n>0?n:0
}
function sevenEarn(){
 if(labMode!=='mix'||completed.has(deckIndex))return;
 sevenEarned=true;sevenKeep(sevenRefills+1)
}
// Runs when a roll ends with no clear, before the next one starts.
function sevenRunOut(){
 if(spinsLeft||decks[deckIndex].practice||!sevenRefills||noRoute||!sevenHope())return;
 sevenKeep(sevenRefills-1);
 spinsLeft=startingSpins;sevenUsedAt=t;refillUntil=t+1.25;labSay('REFILL USED');labBuzz(24)
}
// A refill is never spent on a board that cannot be won any more. If the search needs
// too long to be sure, the player gets the benefit of the doubt.
function sevenHope(){
 if(labShort(state))return false;
 const search=labSearch({state,dir:-dir,heading,score,spinsLeft:startingSpins,refills:sevenRefills-1});
 const end=performance.now()+60;
 while(performance.now()<end){const r=search.next();if(r.done)return r.value}
 return true
}
function sevenRow(){
 const n=sevenRefills,shown=min(n,10),fresh=t-sevenUsedAt<1.2,tint=fresh?mint:n?'#7fd4ff':'#7d9bb0';
 label('REFILLS',106,344,29,tint);
 for(let i=0;i<max(1,shown);i++){
  const x=204+i*34,on=i<shown;
  round(x,333,14,14,on?'#2f8fd8':'#07172f',on?white:'#446080',on?2.5:1.5);
  turnIcon(x,333,1,7.5,on?white:'#314e69',3)
 }
 label(String(n),612,345,34,tint)
}
