// One pool of 7 moves, and refills the player earns. rules.mjs places this inside the
// game's own closure. The moves left when a deck is cleared for the first time are saved,
// with no limit. Every 7 saved moves make one refill, used when the moves run out.
const sevenDecks=DECKS;
let sevenSaved=0,sevenRefills=0,sevenEarned=0,sevenUsedAt=-9;
function sevenSet(n){sevenSaved=n;sevenRefills=floor(n/startingSpins)}
function sevenKeep(n){
 sevenSet(n);
 try{window.localStorage.setItem(progressKey+'.saved',String(n))}catch{}
}
// Before leftover moves were saved, whole refills were. Each of those is worth 7.
function sevenStored(key){
 const store=window.localStorage,saved=store.getItem(key+'.saved');
 const n=saved===null?Number(store.getItem(key+'.refills'))*startingSpins:Number(saved);
 return Number.isInteger(n)&&n>0?n:0
}
function sevenLoad(){
 let n=0;
 try{n=sevenStored(progressKey)}catch{}
 sevenSet(n)
}
function sevenEarn(){
 if(labMode!=='mix'||completed.has(deckIndex))return;
 // The last clear pays its move back too, even when that has not reached the counter yet.
 sevenEarned=spinsLeft+(action&&!action.credited?action.earned:0);
 sevenKeep(sevenSaved+sevenEarned)
}
// Runs when a roll ends with no clear, before the next one starts.
function sevenRunOut(){
 if(spinsLeft||decks[deckIndex].practice||!sevenRefills||noRoute||!sevenHope())return;
 sevenKeep(sevenSaved-startingSpins);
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
// Saved moves fill a row of 7 under MOVES. A full row turns into one more refill.
function sevenRow(){
 const n=sevenRefills,part=sevenSaved%startingSpins,fresh=t-sevenUsedAt<1.2,tint=fresh?mint:n?'#7fd4ff':'#7d9bb0';
 label('SAVED',111,344,29,sevenSaved?'#7fd4ff':'#7d9bb0');
 const gap=344/startingSpins,full=sevenEarned&&part<sevenEarned;
 for(let i=0;i<startingSpins;i++){
  const on=i<part,now=sevenEarned&&on&&(full||i>=part-sevenEarned);
  rect(189+i*gap,321,gap-5,23,6,on?now?mint:'#2f8fd8':'#07172f',on?white:'#446080',on?2:1.5)
 }
 round(583,333,14,14,n?'#2f8fd8':'#07172f',n?white:'#446080',n?2.5:1.5);
 turnIcon(583,333,1,7.5,n?white:'#314e69',3);
 label(String(n),n>9?624:618,345,34,tint)
}
// On the win card, in the place of the +1 MOVE badge: what was saved and what it adds up to.
function sevenResult(){
 const part=sevenSaved%startingSpins,ready=part<sevenEarned;
 heavy('+'+sevenEarned+' SAVED',0,4,60,gold,'center',380,ink,3);
 label(ready?'REFILL READY':part+' of '+startingSpins+' to a refill',0,54,34,ready?mint:white,ready?'TitleBar':'Geo','center',380)
}
