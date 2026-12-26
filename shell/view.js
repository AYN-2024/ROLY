// The AYN shell around ROLY: opening screen, home, decks, how to play and settings.
// build.mjs places this inside the game's own closure. It never touches the rules.
let shellPick=0,shellFrom='';
function shellRefresh(){
 ui('shellCount').textContent=completed.size+' / '+decks.length;
 ui('homePlay').firstChild.textContent=shellPick||completed.size?'PLAY DECK '+(shellPick+1):'PLAY';
 ui('shellDecks').replaceChildren(...decks.map((d,i)=>{
  const b=document.createElement('button'),done=completed.has(i);
  b.type='button';b.className=done?'done':'';b.textContent=i+1;
  b.setAttribute('aria-pressed',i===shellPick);
  b.setAttribute('aria-label','Deck '+(i+1)+(done?', cleared'+(labBests[i]?', best '+labBests[i]:''):''));
  if(done){const s=document.createElement('small');s.textContent=labBests[i]?'BEST '+labBests[i]:'DONE';b.append(s)}
  // The first tap picks a deck, a second tap plays it.
  b.addEventListener('click',()=>{
   if(i===shellPick){ui('homePlay').click();return}
   shellPick=i;shellRefresh();ui('shellDecks').children[i].focus({preventScroll:true})
  });
  return b
 }))
}
function shellShow(view){ui('home').dataset.view=view;shellRefresh()}
// The notes open over the home screen or over a game, and go back to where they came from.
function shellHelp(){
 shellFrom=ui('home').hidden?paused?'paused':'playing':ui('home').dataset.view;
 closeSettings();
 if(shellFrom==='playing')pause();
 ui('shellHelpDone').firstChild.textContent=ui('home').hidden?'BACK TO GAME':'GOT IT';
 gear.hidden=true;ui('home').hidden=false;shellShow('help')
}
function shellLeaveHelp(){
 if(shellFrom==='home'||shellFrom==='decks'){shellShow(shellFrom);return}
 ui('home').hidden=true;gear.hidden=false;
 if(shellFrom==='playing')resume();else render(t)
}
function shellBack(){if(ui('home').dataset.view==='help')shellLeaveHelp();else shellShow('home')}
// Going home keeps the deck you were on, or moves on if you had just cleared it.
function shellHome(){
 if(settings.open)settings.close();
 shellPick=victory<Infinity?firstOpen():deckIndex;
 // Someone already playing by swiping is not told about motion a second time.
 const warned=ui('lab').dataset.warned;
 labHome();shellShow('home');ui('homeNote').textContent='';
 if(warned)ui('lab').dataset.warned=warned
}
// First visit since 7 moves became the main game. Someone who played its test page keeps
// everything. From the 10 spins and 10 flicks game only decks 1 to 4 count, since the
// others are new boards, and each of those brings the refill it now earns.
function shellCarry(){
 try{
  const to='roly.shell.seven.v1',store=window.localStorage,read=k=>JSON.parse(store.getItem(k)||'null');
  if(store.getItem(to))return;
  const test='roly.seven.v2',mine=read(test),all=new Set(mine?.all),solo=new Set(mine?.solo);
  const best=read(test+'.best')||[];
  let refills=Number(store.getItem(test+'.refills'))||0;
  for(const old of ['roly.shell.mix.v2','roly.lab.mix.v2']){
   const was=read(old),wasBest=read(old+'.best')||[];
   for(const i of was?.all||[])if(i<4){
    if(!all.has(i)){all.add(i);refills++}
    if(was.solo?.includes(i))solo.add(i);
    if(wasBest[i]&&!(best[i]<=wasBest[i]))best[i]=wasBest[i]
   }
  }
  if(!all.size)return;
  store.setItem(to,JSON.stringify({all:[...all],solo:[...solo]}));
  store.setItem(to+'.best',JSON.stringify(best));
  store.setItem(to+'.refills',String(refills))
 }catch{}
}
function shellOpen(){
 shellCarry();
 labLoad('mix');shellPick=firstOpen();shellShow('home');
 ui('shellBack').addEventListener('click',shellBack);
 ui('shellHelpDone').addEventListener('click',shellLeaveHelp);
 ui('shellDecksOpen').addEventListener('click',()=>shellShow('decks'));
 ui('shellGear').addEventListener('click',openSettings);
 ui('home').addEventListener('pointerdown',e=>{if(e.target.closest('button'))labBuzz(8)});
 const splash=ui('splash'),leave=()=>{
  if(splash.classList.contains('out'))return;
  splash.classList.add('out');setTimeout(()=>splash.remove(),300)
 };
 splash.addEventListener('pointerdown',leave);
 window.addEventListener('keydown',e=>{
  if(splash.isConnected){e.preventDefault();e.stopImmediatePropagation();leave();return}
  if(ui('home').hidden||settings.open)return;
  const help=ui('home').dataset.view==='help';
  if(e.key==='Escape'||help&&e.key==='Enter'&&!e.target.closest?.('button')){
   // The game under the notes must not see the key that closed them.
   e.preventDefault();e.stopImmediatePropagation();shellBack()
  }
 },true);
 setTimeout(leave,1400)
}
