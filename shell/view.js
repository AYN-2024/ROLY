// The AYN shell around ROLY: opening screen, home, decks and settings.
// build.mjs places this inside the game's own closure. It never touches the rules.
let shellPick=0,shellNote='';
function shellRefresh(){
 ui('shellCount').textContent=completed.size+' / '+decks.length+' decks';
 ui('homePlay').firstChild.textContent='Play deck '+(shellPick+1);
 ui('shellDecks').replaceChildren(...decks.map((d,i)=>{
  const b=document.createElement('button'),done=completed.has(i);
  b.type='button';b.className='ayn-tile';b.textContent=i+1;
  b.setAttribute('aria-pressed',i===shellPick);
  b.setAttribute('aria-label','Deck '+(i+1)+(done?', cleared':''));
  if(done){const s=document.createElement('small');s.textContent='Cleared';b.append(s)}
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
 labLoad('mix');shellPick=firstOpen();shellShow('home');
 ui('closeSettings').innerHTML=ui('shellBack').innerHTML;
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
