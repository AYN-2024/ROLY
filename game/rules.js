// The rules of Holy Roly, no drawing. A board is N*N numbers: 0 empty, 1 and up colors, -1 metal.
// Directions: 0 right, 1 down, 2 left, 3 up.
// A push slides every tile to the end. 3 or more of a color that touch pop, and the rest slide on.
// Then one new tile rolls in from the side the push came from. The run ends when nothing can move.
const Rules=(()=>{
 const step=(q,d,N)=>d===0?(q%N<N-1?q+1:-1):d===1?(q+N<N*N?q+N:-1):d===2?(q%N?q-1:-1):(q>=N?q-N:-1);
 // Per board size: metal blocks, and how many pushes lie between new colors after the 4th.
 // A run starts with 3 colors, the 4th joins after EARLY pushes, and it can reach 10, so it gets
 // harder until it ends. Measured with game/size.js.
 const SETUP={4:{metal:2,every:90},5:{metal:3,every:80},6:{metal:5,every:60},7:{metal:8,every:50}};
 const FIRST=3,EARLY=25,MOST=10,HOLD=3,colors=(N,pushes)=>pushes<EARLY?FIRST:Math.min(MOST,FIRST+1+Math.floor((pushes-EARLY)/SETUP[N].every));
 // Pushes that load the next flip: 15, then 5 more each time.
 const load=earned=>15+5*earned;
 function slide(b,N,d){
  const a=b.slice(),moves=[];
  for(let i=0;i<N*N;i++){const q=d<2?N*N-1-i:i;if(a[q]<1)continue;
   let z=q,n;while((n=step(z,d,N))>=0&&!a[n])z=n;
   if(z!==q){a[z]=a[q];a[q]=0;moves.push([q,z])}}
  return {b:a,moves}
 }
 function groups(b,N){
  const seen=new Set(),out=[];
  for(let q=0;q<N*N;q++){if(b[q]<1||seen.has(q))continue;
   const g=[q];seen.add(q);for(const z of g)for(let d=0;d<4;d++){const w=step(z,d,N);if(w>=0&&b[w]===b[q]&&!seen.has(w)){seen.add(w);g.push(w)}}
   if(g.length>2)out.push(g)}
  return out
 }
 // Pops, and slides on after each pop until nothing pops. Points: 3 tiles 60, 4 are 120, 5 are 200,
 // times the link of the chain.
 function settle(b,N,d,phases,links){
  let score=0;
  for(;;){
   const g=groups(b,N);if(!g.length)break;
   links++;const was=b;b=b.slice();let gain=0;for(const c of g)gain+=10*c.length*(c.length-1);gain*=links;score+=gain;
   for(const q of g.flat())b[q]=0;phases.push({pops:g,colors:g.map(c=>was[c[0]]),link:links,gain,b});
   const s=slide(b,N,d);if(!s.moves.length)break;b=s.b;phases.push({moves:s.moves,b})
  }
  return {b,links,score,phases}
 }
 function push(b,N,d){const s=slide(b,N,d);return s.moves.length?settle(s.b,N,d,[{moves:s.moves,b:s.b}],0):null}
 // The new tile. It comes over the edge the push came from, in a random line that has room there.
 // `path` is every square it rolls over, the last one is where it lands. If that whole edge is
 // taken it drops on a free square. A push made while it rolls catches it on the square it is on.
 function door(b,N,d,kinds,rnd=Math.random,color=0){
  const free=[...b.keys()].filter(q=>!b[q]);if(!free.length)return null;
  const pick=a=>a[Math.floor(rnd()*a.length)],v=color||1+Math.floor(rnd()*kinds),edge=d<0?[]:free.filter(q=>step(q,(d+2)%4,N)<0);
  if(edge.length){const path=[pick(edge)];let n;while((n=step(path[path.length-1],d,N))>=0&&!b[n])path.push(n);return {v,d,path,rolled:true}}
  const calm=free.filter(q=>!groups(put(b,q,v),N).length);return {v,d:Math.max(d,0),path:[pick(calm.length?calm:free)],rolled:false}
 }
 const put=(b,q,v)=>{const a=b.slice();a[q]=v;return a};
 // It lands. `links` lets a pop it makes carry on the chain of the push.
 function land(b,N,e,links=0){const a=put(b,e.path[e.path.length-1],e.v);return settle(a,N,e.d,[],groups(a,N).length?links:0)}
 // The flip: a tile jumps over gaps and metal, lands on the next tile that way, and that one pops.
 function target(b,N,q,d){let z=q;while((z=step(z,d,N))>=0)if(b[z]>0)return z;return -1}
 function flip(b,N,q,d){
  const to=b[q]>0?target(b,N,q,d):-1;if(to<0)return null;
  const a=b.slice();a[to]=a[q];a[q]=0;const r=settle(a,N,d,[],1);return {...r,score:r.score+20,gain:20,to}
 }
 const anyFlip=(b,N)=>b.some((v,q)=>v>0&&[0,1,2,3].some(d=>target(b,N,q,d)>=0));
 const stuck=(b,N)=>[0,1,2,3].every(d=>!slide(b,N,d).moves.length);
 const empty=b=>!b.some(v=>v>0),clearPrize=N=>20*N*N;
 // Metal stays off the corners and no two blocks touch, so no square is ever shut in.
 function begin(N,rnd=Math.random){
  let b=Array(N*N).fill(0);
  for(let k=0;k<SETUP[N].metal;k++){const c=[...b.keys()].filter(q=>!b[q]&&!((q%N===0||q%N===N-1)&&(q<N||q>=N*N-N))&&[0,1,2,3].every(d=>{const w=step(q,d,N);return w<0||b[w]>=0}));if(c.length)b[c[Math.floor(rnd()*c.length)]]=-1}
  for(let k=0;k<N-2;k++){const e=door(b,N,-1,FIRST,rnd);b=put(b,e.path[0],e.v)}return b
 }
 return {step,slide,groups,push,door,put,land,flip,target,anyFlip,stuck,empty,clearPrize,begin,colors,load,EARLY,SETUP,FIRST,MOST,HOLD}
})();
if(typeof module!=='undefined')module.exports=Rules;
