// How long a run lasts and what it scores with each set of switches. node sim.js [colors] [metal]
const fs=require('fs');const C=+process.argv[2]||4,M=+process.argv[3]||2,N=+process.argv[4]||4;
const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/rules.js','utf8').replace('COLORS=4','COLORS='+C))(m);const R=m.exports;
const val=(b,o)=>{let e=0,s=0;for(let q=0;q<N*N;q++){if(!b[q])e++;if(b[q]>0)for(const d of[0,1]){const w=R.step(q,d,N);if(w>=0&&b[w]>0)s-=o.join?Math.abs(b[q]-b[w]):b[q]===b[w]?-1:0}}return e*3+s+(o.join?Math.max(...[0,N-1,N*N-N,N*N-1].map(q=>b[q]))*2:0)};
const look=(b,o,k)=>{let best=-60;for(let d=0;d<4;d++){const r=R.swipe(b,N,d,o);if(!r)continue;let v=0;if(k){for(let i=0;i<3;i++){const f=R.fresh(r.b,N,d,o);v+=f?look(f.b,o,k-1):-50}v/=3}else v=val(r.b,o);best=Math.max(best,v+Math.log2(1+r.score)*.5)}return best};
const careful=(b,o)=>{let g=-1,best=-1e9;for(let d=0;d<4;d++){const r=R.swipe(b,N,d,o);if(!r)continue;let v=0;for(let i=0;i<4;i++){const f=R.fresh(r.b,N,d,o);v+=f?look(f.b,o,0):-50}if(v>best){best=v;g=d}}return g};
const loose=(b,o)=>{const a=[0,1,2,3].filter(d=>R.swipe(b,N,d,o));return a[Math.random()*a.length|0]};
function play(o,bot){let F=1,b=R.begin(N,o,Math.random,M),n=0,s=0,x=0,ev=0;while(n<1500){if(o.flip&&F<3&&n%15===14)F++;if(R.stuck(b,N,o)){if(!o.flip||!F||!R.anyFlip(b,N))break;let g=null;for(const q of b.keys())if(b[q]>0)for(let d=0;d<4;d++){const r=R.flip(b,N,q,d,o);if(r&&(!g||val(r.b,o)>val(g.b,o)))g=r}F--;b=g.b;s+=g.score;continue}const d=bot(b,o),r=R.swipe(b,N,d,o);s+=r.score;const f=R.fresh(r.b,N,d,o,Math.random,r.links);b=f.b;s+=f.score;if(b.every(v=>v<1))b=R.fresh(b,N,-1,o).b;const l=Math.max(r.links,f.links);x=Math.max(x,l);if(l>1)ev++;n++}return[n,s,Math.max(...b),x,ev/n]}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(const k of process.argv[5]?.split(',')||['J','JP','JC','JPC','JM','JL','JPCM','JPCL','JPCML','P','PC','PCM','PCL','PCML']){const o={join:k.includes('J'),pop:k.includes('P'),chain:k.includes('C'),metal:k.includes('M'),lean:k.includes('L'),flip:k.includes('F')};
 const f=(bot,n)=>{const a=Array.from({length:n},()=>play(o,bot));return[0,1,2,3].map(i=>med(a.map(x=>x[i]))).join('/')+' multi '+(100*a.reduce((s,x)=>s+x[4],0)/n).toFixed(0)+'%'};
 console.log(k.padEnd(6),'careless',f(loose,60),' | careful',f(careful,9))}
