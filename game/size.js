// How long runs last on a board size. node game/size.js N [pushes between new colors] [metal]
const R=require('./rules.js'),[N,E,M]=process.argv.slice(2).map(Number);if(E)R.SETUP[N].every=E;if(M)R.SETUP[N].metal=M;
const val=b=>{let e=0,s=0;for(let q=0;q<N*N;q++){if(!b[q])e++;else if(b[q]>0)for(const d of[0,1]){const w=R.step(q,d,N);if(w>=0&&b[w]===b[q])s++}}return e*3+s};
const ways=b=>[0,1,2,3].map(d=>[d,R.push(b,N,d)]).filter(x=>x[1]),best=(a,f)=>{let g,x=-1e9;for(const i of a){const v=f(i);if(v>x){x=v;g=i}}return g};
const loose=b=>{const a=ways(b);return a[Math.random()*a.length|0]};
const quick=b=>best(ways(b),([,r])=>val(r.b)+Math.random()*.5);
const careful=(b,k)=>best(ways(b),([d,r])=>{let v=0;for(let i=0;i<4;i++){const f=R.enter(r.b,N,d,k);v+=f?Math.max(-60,...ways(f.b).map(x=>val(x[1].b))):-60}return v});
const CAP=1200;
function play(bot,flips){
 let F=1,L=0,earned=0,b=R.begin(N),n=0,s=0,ch=0,cl=0,drop=0;
 while(n<CAP){
  if(R.stuck(b,N)){if(!flips||!F||!R.anyFlip(b,N))break;const all=[];for(const q of b.keys())if(b[q]>0)for(let d=0;d<4;d++){const r=R.flip(b,N,q,d);if(r)all.push(r)}const r=best(all,r=>val(r.b));F--;b=r.b;s+=r.score;if(R.empty(b))b=R.enter(b,N,-1,4).b;continue}
  n++;if(F<R.HOLD&&++L>=R.load(earned)){L=0;F++;earned++}
  const k=R.colors(N,n),[d,r]=bot(b,k),f=R.enter(r.b,N,d,k,Math.random,r.links);if(R.empty(r.b)){cl++;s+=R.clearPrize(N)}
  b=f.b;s+=r.score+f.score;if(!f.rolled)drop++;if(Math.max(r.links,f.links)>1)ch++;if(R.empty(b))b=R.enter(b,N,-1,k).b
 }
 return [n,s,ch,cl,drop,n>=CAP?1:0]
}
const out=(name,bot,f,n)=>{const a=Array.from({length:n},()=>play(bot,f)),q=(i,p)=>a.map(x=>x[i]).sort((x,y)=>x-y)[a.length*p|0],sum=i=>a.reduce((s,x)=>s+x[i],0);return `${name} ${q(0,.1)}/${q(0,.5)}/${q(0,.9)} pushes ${q(1,.5)}pt chain ${(100*sum(2)/sum(0)).toFixed(1)}% clears ${(sum(3)/n).toFixed(1)} drops ${(100*sum(4)/sum(0)).toFixed(1)}% endless ${sum(5)}/${n}`};
console.log(`${N}x${N} every ${R.SETUP[N].every} metal ${R.SETUP[N].metal}\n  `+[out('random',loose,0,60),out('quick',quick,0,60),out('quick+flips',quick,1,60),out('careful+flips',careful,1,20)].join('\n  '));
