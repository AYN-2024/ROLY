// The rules, no drawing. A board is N*N numbers: 0 empty, 1 and up tiles, -1 metal.
// Directions: 0 right, 1 down, 2 left, 3 up. o = the switches {join,pop,chain,metal,lean}.
const Rules=(()=>{
 const step=(q,d,N)=>d===0?(q%N<N-1?q+1:-1):d===1?(q+N<N*N?q+N:-1):d===2?(q%N?q-1:-1):(q>=N?q-N:-1);
 const COLORS=4; // tiles in play when Join is off
 // Every tile goes to the end. Two of the same join, once per tile per push.
 function push(b,N,d,join){
  const a=b.slice(),moves=[],fused=new Set();
  for(let i=0;i<N*N;i++){
   const q=d<2?N*N-1-i:i;if(a[q]<1)continue;
   let z=q,n;while((n=step(z,d,N))>=0&&!a[n])z=n;
   if(join&&n>=0&&a[n]===a[q]&&!fused.has(n)){a[n]++;a[q]=0;fused.add(n);moves.push([q,n,1])}
   else if(z!==q){a[z]=a[q];a[q]=0;moves.push([q,z,0])}
  }
  return {b:a,moves,fused:[...fused]}
 }
 // Groups of 3 or more of the same that touch.
 function groups(b,N){
  const seen=new Set(),out=[];
  for(let q=0;q<N*N;q++){if(b[q]<1||seen.has(q))continue;
   const g=[q];seen.add(q);for(const z of g)for(let d=0;d<4;d++){const w=step(z,d,N);if(w>=0&&b[w]===b[q]&&!seen.has(w)){seen.add(w);g.push(w)}}
   if(g.length>2)out.push(g)}
  return out
 }
 const worth=(v,o)=>o.join?2**v:10;
 // Finishes a push that has already moved: joins count, threes pop, and with Chain on it all keeps going.
 function settle(b,N,d,o,first,phases,links){
  let s=first,score=0;
  for(;;){
   let hit=false;const p={moves:s.moves,fused:s.fused,b:s.b,pops:[],gain:0,link:links};b=s.b;
   if(s.fused.length){hit=true;links++;p.link=links;p.gain=s.fused.reduce((n,q)=>n+2**b[q],0)*(o.chain?links:1);score+=p.gain}
   phases.push(p);
   const g=o.pop?groups(b,N):[];
   if(g.length){hit=true;links++;b=b.slice();const e={moves:[],fused:[],pops:g,link:links,gain:0};
    for(const c of g)e.gain+=worth(b[c[0]],o)*c.length*(c.length-1);if(o.chain)e.gain*=links;score+=e.gain;
    for(const q of g.flat())b[q]=0;e.b=b;phases.push(e)}
   if(!hit||!o.chain)break;
   s=push(b,N,d,o.join);if(!s.moves.length)break
  }
  return {b,links,score}
 }
 // One swipe. null when nothing would move.
 function swipe(b,N,d,o){
  const s=push(b,N,d,o.join);if(!s.moves.length)return null;
  const phases=[];return {...settle(b,N,d,o,s,phases,0),phases}
 }
 // The new tile. Lean off: it drops on a free square. Lean on: it comes over the high side and rolls to the end.
 function fresh(b,N,d,o,rnd=Math.random,links=0){
  const v=o.join?(rnd()<.9?1:2):1+Math.floor(rnd()*COLORS),free=[...b.keys()].filter(q=>!b[q]);
  if(!free.length)return null;
  const pick=a=>a[Math.floor(rnd()*a.length)],set=q=>{const a=b.slice();a[q]=v;return a};
  if(o.lean&&d>=0){const gate=free.filter(q=>step(q,(d+2)%4,N)<0);
   if(gate.length){const from=pick(gate);let z=from,n;while((n=step(z,d,N))>=0&&!b[n])z=n;
    const phases=[],join=o.join&&n>=0&&b[n]===v,a=b.slice();if(join){a[n]=v+1;z=n}else a[z]=v;
    const r=settle(b,N,d,o,{b:a,moves:[],fused:join?[z]:[]},phases,join||(o.pop&&groups(a,N).length)?links:0);
    return {...r,v,from,to:z,join,phases}}}
  // It never finishes a three by luck, unless no other square is free.
  const calm=o.pop?free.filter(q=>!groups(set(q),N).length):free,q=pick(calm.length?calm:free);
  const phases=[],r=settle(b,N,d,{...o,chain:false},{b:set(q),moves:[],fused:[]},phases,0);
  return {...r,v,from:q,to:q,join:false,phases}
 }
 const stuck=(b,N,o)=>[0,1,2,3].every(d=>!push(b,N,d,o.join).moves.length);
 function begin(N,o,rnd=Math.random,metal=METAL){
  let b=Array(N*N).fill(0);
  // Blocks stay off the corners and never touch, so a corner can still be built on.
  if(o.metal)for(let k=0;k<metal;k++){const c=[...b.keys()].filter(q=>!b[q]&&!((q%N===0||q%N===N-1)&&(q<N||q>=N*N-N))&&[0,1,2,3].every(d=>{const w=step(q,d,N);return w<0||b[w]>=0}));b[c[Math.floor(rnd()*c.length)]]=-1}
  for(let k=0;k<2;k++)b=fresh(b,N,-1,o,rnd).b;return b
 }
 const METAL=2;
 return {step,push,groups,swipe,fresh,stuck,begin,METAL,COLORS}
})();
if(typeof module!=='undefined')module.exports=Rules;
