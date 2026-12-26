// The AYN shell around ROLY: opening screen, home, decks and settings.
// build.mjs places this inside the game's own closure. It never touches the rules.
let shellPick=0,shellNote='';
function shellRefresh(){
 ui('shellCount').textContent=completed.size+' / '+decks.length;
 ui('homePlay').firstChild.textContent='PLAY DECK '+(shellPick+1);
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
// Going home keeps the deck you were on, or moves on if you had just cleared it.
function shellHome(){
 if(settings.open)settings.close();
 shellPick=victory<Infinity?firstOpen():deckIndex;
 // Someone already playing by swiping is not told about motion a second time.
 const warned=ui('lab').dataset.warned;
 labHome();shellShow('home');ui('homeNote').textContent=shellNote;
 if(warned)ui('lab').dataset.warned=warned
}
function shellOpen(){
 shellNote=ui('homeNote').textContent;
 // Anyone who played this game on the test page keeps their decks and best scores.
 try{
  const from='roly.lab.mix.v2',to='roly.shell.mix.v2',store=window.localStorage;
  if(!store.getItem(to)&&store.getItem(from))for(const end of ['','.best']){
   const v=store.getItem(from+end);if(v)store.setItem(to+end,v)
  }
 }catch{}
 labLoad('mix');shellPick=firstOpen();shellShow('home');
 ui('shellBack').addEventListener('click',()=>shellShow('home'));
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
  if(e.key==='Escape'&&!ui('home').hidden&&!settings.open)shellShow('home')
 },true);
 setTimeout(leave,1400)
}
