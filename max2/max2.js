// At most 2 flicks in a row, from deck 4. A spin makes room for 2 more, and spins have no
// limit. build.mjs places this inside the game's own closure. A refused flick is free.
const maxFlicks=2;
let flickRun=0,flickAt=-9;
// How many flicks in a row the board will have seen when the next flick flies. A spin
// that is already queued goes first.
const flickRoom=()=>(queued?0:flickRun)<maxFlicks;
function flickRefuse(){
 labSay('SPIN FIRST','#ff9382');snd('landR',t,.5);labBuzz(18)
}
const flickSpent=()=>labPans()&&flickRun===maxFlicks&&!queued&&!finished();
// The line under the buttons. The big words come once, when the second flick has landed.
const flickLine=()=>flickRun===maxFlicks?'2 flicks in a row. Now spin.':flickRun?'1 more flick, then you need a spin.':'Spin any time. Up to 2 flicks in a row.';
const flickLoud=()=>flickSpent()&&t-flickAt>.6&&t-flickAt<3.2;
// Spin buttons light up when only a spin can come next.
function flickGlow(){
 if(!flickSpent()||t-flickAt<.5)return;
 opacity(.45+.55*(.5+.5*sin(t*6)),()=>{for(const side of [-1,1])rect(360+side*161-155,1020,310,149,38,null,mint,5)})
}
