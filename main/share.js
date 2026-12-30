// The player counter and the Share button. build.mjs places this inside the game's own
// closure, ahead of the saves. The rules never read it.
// Anonymous counts on GoatCounter: no names, no cookies. Each step is sent once per
// browser, so the numbers read as players. A link ending in ?from=clip-a keeps that
// label on every step. Opening ?count=off once stops counting on that phone.
// Nothing is sent until counterCode is the code of a goatcounter.com account, and
// never from the store apps or a local copy.
const counterCode='',pageUrl='https://ayn-2024.github.io/ROLY/nine/',tallyKey='roly.tally.main';
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const tallied=(()=>{
 let saved=null;
 const q=new URLSearchParams(window.location?.search||'');
 try{
  const store=window.localStorage;
  if(q.has('count'))store.setItem('roly.count',q.get('count')==='off'?'off':'on');
  saved=JSON.parse(store.getItem(tallyKey)||'null')
 }catch{}
 if(Array.isArray(saved?.sent)&&Number.isInteger(saved.first))return saved;
 const from=(q.get('from')||'').toLowerCase();
 return {first:today(),from:/^[a-z0-9-]{1,20}$/.test(from)?from:'direct',sent:[]}
})();
function tally(step){
 if(!counterCode||window.location?.hostname!=='ayn-2024.github.io'||tallied.sent.includes(step))return;
 try{if(window.localStorage.getItem('roly.count')==='off')return}catch{}
 tallied.sent.push(step);
 try{
  window.localStorage.setItem(tallyKey,JSON.stringify(tallied))
 }catch{}
 const hit=new Image(),path=[step,tallied.from].join('/');
 hit.src='https://'+counterCode+'.goatcounter.com/count?e=true&p='+encodeURIComponent(path)+'&rnd='+Math.random().toString(36).slice(2)
}
function tallyVisit(){tally('open');if(today()===tallied.first+1)tally('next-day')}
let playedSeconds=0;
const playClock=setInterval(()=>{
 if(paused||document.hidden||settings.open)return;
 playedSeconds+=5;
 if(playedSeconds>=60){tally('one-minute');clearInterval(playClock)}
},5000);
async function shareGame(button){
 const url=new URL(pageUrl);url.searchParams.set('from','share');
 const text='Can you clear all 20 decks in Holy Roly?';
 tally('share');
 if(navigator.share){
  try{await navigator.share({title:'Holy Roly',text,url:url.href});return}
  catch(e){if(e.name==='AbortError')return}
 }
 let copied=true;
 try{await navigator.clipboard.writeText(text+' '+url.href)}catch{copied=false}
 button.textContent=copied?'LINK COPIED':'COPY FAILED';
 setTimeout(()=>button.textContent='SHARE',1800)
}
// A link with ?start=flip, for clips: a player with no cleared deck starts on the spin, spin,
// flip lesson, then goes back to deck 1. From there each clear leads to the next uncleared deck.
const flipStart=new URLSearchParams(window.location?.search||'').get('start')==='flip';
const startDeck=()=>flipStart&&!completed.size?labPanFrom:firstOpen();
const nextDeck=()=>flipStart||deckIndex===decks.length-1?firstOpen():deckIndex+1;
function shareReady(){
 for(const id of ['winShare','setShare'])ui(id).addEventListener('click',()=>shareGame(ui(id)));
 tallyVisit();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tallyVisit()})
}
