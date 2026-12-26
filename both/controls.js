// Decks that need both moves. build.mjs places this inside the game's own closure.
// A flick can send the tiles any way a spin can, so with plenty of flicks nobody needs a
// spin. These decks start with a few of each: spins alone cannot win, flicks alone cannot
// win, both together can. That was checked by trying every line of play.
const bothDecks=DECKS;
const bothPlenty={spins:startingSpins,flicks:labFull};
const bothStart=()=>labMode==='mix'&&deckIndex>labPanFrom?decks[deckIndex]:bothPlenty;
const bothFew=()=>bothStart()!==bothPlenty;
// These decks refill only when nothing is left, or one move alone could go on forever.
const bothEmpty=(spins,flicks)=>bothFew()?!spins&&!flicks:!spins||!flicks;
function bothHint(){
 const {spins,flicks}=bothStart(),n=(k,word)=>k+' '+word+(k===1?'':'s');
 return n(spins,'spin')+' and '+n(flicks,'flick')+'. You need both.'
}
