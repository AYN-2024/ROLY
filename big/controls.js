// Bigger boards. build.mjs places this inside the game's own closure.
// side is the board width in squares. Boards ask for a number of tiles, not all of
// them: on a board this wide the last few tiles are almost never close enough to match.
const bigSets=BOARDS;
let bigView;
function bigSize(n){
 side=n;emptyDeck='.'.repeat(n*n);
 decks.splice(0,Infinity,...bigSets[n].map(d=>({...d,hint:'',seq:'',practice:false,walls:[]})));
 // Outline widths follow the tile size, so small tiles stay crisp.
 bigView=V.paint({lite:true,K:106*bigScale()/arenaScale,ctx:c,face:()=>labFace(),P:(x,y,z=0)=>labPoint(x,y,z),poly,round,grad,line});
 box=bigView.box;stroke=bigView.stroke;
 lampMounts.length=0;
 const half=n/2,k=n/5;
 for(let edge=0;edge<4;edge++){
  const dx=[1,0,-1,0][edge],dy=[0,1,0,-1][edge];
  for(const slot of [-2,-1,1,2]){
   const along=(slot-Math.sign(slot)*.5)*1.22*k;
   lampMounts.push({edge,slot,dx,dy,x:dx*(half+.119)-dy*along,y:dy*(half+.119)+dx*along})
  }
 }
}
// The board fills the screen width while it rests. Its corners would leave the
// screen during a turn, so the view pulls back and returns within the same turn.
const bigScale=()=>604/(side+.5);
const bigZoom=()=>bigScale()*min(1,1.01/(abs(cos(theta))+abs(sin(theta))));
// Lost for certain only when too few tiles are left in colors that can still match.
function bigWatch(){
 const can=['B','R','Y'].map(k=>state.split(k).length-1).filter(n=>n>2).reduce((a,b)=>a+b,0);
 noRoute=can<goal-score;
 if(noRoute)return;
 labSafe.push({state,dir,heading,score,spinsLeft,rollId,pansLeft});
 if(labSafe.length>40)labSafe.shift()
}
// A square under a resting tile cannot be seen, so its floor is not drawn.
function bigHidden(x,y){
 if(action||path.toss||t<born+.2||t>=startSlide)return false;
 return state[(y+(side-1)/2)*side+x+(side-1)/2]!=='.'
}
function bigGoal(count){
 const w=340*count/goal;
 rect(187,214,340,35,9,'#07172f','#446080',1.5);
 if(w>8)rect(189,216,w-4,31,8,grad(216,248,'#b9fff1','#51ebd5','#18b6ac'),'#adfff0',1.4)
}
function bigResult(){
 const moves=n=>n+(n===1?' move':' moves'),left=state.length-(state.split('.').length-1);
 return (labMoved===labBests[deckIndex]?'Best yet: '+moves(labMoved):'You '+labMoved+'  •  Best '+labBests[deckIndex])+'  •  '+left+' left'
}
ui('homeSmall').addEventListener('click',()=>bigStart(7));
ui('homeLarge').addEventListener('click',()=>bigStart(11));
function bigStart(n){bigSize(n);labStart('mix')}
