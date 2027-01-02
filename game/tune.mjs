// Picks each level's seed and push limits from scripted tries. node tune.mjs <rules.js> <levels.js> from to   Prints one line per level, then FIT rows as JSON.
import fs from 'fs';import {createRequire} from 'module';const need=createRequire(import.meta.url),[rf,lf,from,to]=process.argv.slice(2),R=need(rf),L=need(lf),CAP=260;
const val=(b,N)=>{let e=0,s=0;for(let q=0;q<N*N;q++){if(!b[q])e++;else if(b[q]>0)for(const d of[0,1]){const w=R.step(q,d,N);if(w>=0&&b[w]===b[q])s++}}return e*3+s};
// A quick player: looks one push ahead, a little careless, never flips and never catches.
function run(m,seed,noise){
 const {N,k,goals}=m;let b=R.begin(N,L.rng(seed,-1)),n=0,score=0,chain=0,clears=0,got={};
 const take=(r,was)=>{score+=r.score;if(r.links>1)chain=Math.max(chain,r.links);let c=was;for(const p of r.phases){if(p.pops)for(const g of p.pops)got[c[g[0]]]=(got[c[g[0]]]||0)+g.length;c=p.b}};
 const ok=()=>goals.every(g=>g.t==='pop'?(got[g.v]||0)>=g.n:g.t==='chain'?chain>=g.n:g.t==='score'?score>=g.n:clears>0);
 while(n<CAP){const w=[0,1,2,3].map(d=>[d,R.push(b,N,d)]).filter(x=>x[1]);if(!w.length)return CAP+1;
  let g,x=-1e9;for(const i of w){const v=val(i[1].b,N)+Math.random()*noise;if(v>x){x=v;g=i}}
  const [d,r]=g;n++;take(r,r.phases[0].b);b=r.b;if(R.empty(b)){clears++;score+=R.clearPrize(N)}if(ok())return n;
  const l=R.land(b,N,R.door(b,N,d,k,L.rng(seed,n)),r.links);take(l,null2(b,l));b=l.b;if(R.empty(b)){clears++;score+=R.clearPrize(N);b=R.land(b,N,R.door(b,N,d,k,L.rng(seed,n+5000))).b}if(ok())return n}
 return CAP+1}
// Landing pops start from the board with the new tile on it.
let door;const D=R.door;R.door=(...a)=>door=D(...a);const null2=b=>{const a=b.slice();a[door.path.at(-1)]=door.v;return a};
const q=(a,p)=>a[Math.min(a.length-1,a.length*p|0)],fit=[];
for(let n=+from;n<=+to;n++){const m=L.level(n),hard=[.93,.9,.9,.86,.84,.82,.88,.8,.78,.74,.84,.76,.74,.74,.82,.74,.7,.7,.68,.64][n-1]??(n%10===0?.7:n%5===0?.95:.82);let pick;
 for(let s=0;s<12;s++){const seed=n*1000+s*37+11,a=Array.from({length:120},()=>run(m,seed,4)).sort((x,y)=>x-y),lim=m.goals[0].t==="clear"?(n>20?90:60):q(a,hard);if(lim>CAP)continue;
  // Prefer a level that takes a fair time and where good play shows.
  let mid=q(a,.5),clr=m.goals[0].t==='clear'&&n>20,want=n<21?12+n*1.6:n%5===0&&n%10?28:45,cost=Math.abs(mid-want)+(q(a,.3)<8?15:0);if(clr)cost=-a.filter(v=>v<=90).length+(q(a,.25)<6?60:0);if(!pick||cost<pick.cost)pick={cost,seed,lim:Math.max(lim,8,Math.ceil(q(a,.3)*(n<9?1.25:1.12))),s3:q(a,.3),s2:q(a,.58),mid}}
 if(!pick){console.log(n,'NO SEED');fit.push([n,CAP,1,2]);continue}
 if(m.goals[0].t==='clear'){pick.s3=12;pick.s2=30}pick.s2=Math.min(pick.lim-1,Math.max(pick.s2,pick.s3+1));fit.push([pick.seed,pick.lim,pick.s3,pick.s2]);
 const test=Array.from({length:200},()=>run(m,pick.seed,4)),loose=Array.from({length:200},()=>run(m,pick.seed,1e6)),p=(a,x)=>Math.round(a.filter(v=>v<=x).length/a.length*100);
 console.log(`L${n} ${m.N}x${m.N} ${JSON.stringify(m.goals)} limit ${pick.lim} 3* ${pick.s3} 2* ${pick.s2} | script wins ${p(test,pick.lim)}% 3* ${p(test,pick.s3)}% | random swipes win ${p(loose,pick.lim)}%`)}
console.log('FIT'+JSON.stringify(fit));
