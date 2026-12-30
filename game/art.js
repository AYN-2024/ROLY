// Tiles and pop effects, taken as they are from the Holy Roly game page.
const MatchFX=(()=>{
 const pi=Math.PI,tau=2*pi,unit=x=>Math.min(1,Math.max(0,x));
 const palette={
  B:['#4fa3ff','#91fcff','#e4fdff','#ad92ff'],
  R:['#ff5469','#ffbd97','#ffeeda','#ff82be'],
  Y:['#ffb124','#fff17b','#fffbe5','#ff8d50'],
  G:['#4fd05a', '#c8ff9c', '#f2ffe4', '#7affd0'],
  V:['#a566f5', '#dcb8ff', '#f6ecff', '#ff9ce8'],
  T:['#27d9cb', '#a8fff2', '#eafffc', '#8cc8ff'],
  P:['#ff63b4', '#ffc0e2', '#fff0f8', '#c49cff'],
  O:['#ff8c36', '#ffd6a4', '#fff4e6', '#ff6a5a'],
  L:['#c8ec3a', '#efffa0', '#fbffe6', '#7cf0a0'],
  W:['#cfe2f4', '#ffffff', '#ffffff', '#9cd0ff'],
  K:['#7f92c4', '#ffda52', '#fff6d0', '#ff9c50']
 };
 function paint(ctx,K,px,clock,events,quiet){
  if(!events.length)return;
  function glow(x,y,r,color,a){
   if(a<=0||r<=0)return;
   const f=ctx.createRadialGradient(x,y,0,x,y,r);
   f.addColorStop(0,color);f.addColorStop(.31,color+'a0');f.addColorStop(1,color+'00');
   ctx.globalAlpha=unit(a);ctx.fillStyle=f;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function ray(ax,ay,bx,by,w,c,a){
   if(a<=0)return;
   ctx.globalAlpha=unit(a);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()
  }
  function gleam(x,y,r,angle,c,a){
   if(r<=0||a<=0)return;
   ctx.save();ctx.globalAlpha=unit(a);ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle=c;
   ctx.beginPath();ctx.moveTo(0,-r);
   for(let i=0;i<4;i++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(pi/2)}
   ctx.closePath();ctx.fill();ctx.restore()
  }
  for(const b of events){
   const t=clock-b.at;
   if(t<-.12||t>.78)continue;
   ctx.save();ctx.globalCompositeOperation='lighter';
   // A streak snaps the whole run together just before the lids release.
   for(const h of b.matches){
    const [x,y]=px(h.cells[0],.32),[u,v]=px(h.cells.at(-1),.32);
    const slide=unit((t+.12)/.13),envelope=Math.sin(pi*unit((t+.12)/.27));
    if(!envelope)continue;
    const a=x+(u-x)*slide,c=y+(v-y)*slide;
    ray(x,y,a,c,.15*K,palette[h.color][0],envelope*.51);
    ray(x,y,a,c,.036*K,'#f5ffff',envelope*.90);
    if(!quiet)gleam(a,c,.36*K*envelope,t*5,'#fff8dc',envelope)
   }
   for(let i=0;i<b.cells.length;i++){
    const {q,color}=b.cells[i],p=palette[color],d=t-i*.006;
    const [x,y]=px(q,.26),seed=q*2.384+i*1.65+.77;
    if(d<0){
     const j=unit(1+d/.12);
     glow(x,y,.71*K,p[1],.37*j*j);
     if(!quiet)for(let k=0;k<5;k++){
      const a=k*tau/5+seed,l=K*(.80-.54*j);
      gleam(x+Math.cos(a)*l,y+Math.sin(a)*l*.76,.075*K*j,a,'#d3fbff',j)
     }
     continue
    }
    const flash=Math.pow(1-unit(d/.19),2);
    glow(x,y,.9*K,p[0],flash*.88);
    glow(x,y,.55*K,p[2],flash*.87);
    if(quiet)continue;
    // Two different rings, one in the deck plane and one rising above it.
    const wave=unit(d/.33);
    if(wave<1){
     const rad=K*(.17+.76*(1-(1-wave)**3));
     ctx.globalCompositeOperation='source-over';
     ctx.globalAlpha=(1-wave)**1.45*.96;ctx.strokeStyle=p[1];ctx.lineWidth=K*(.06-.043*wave);
     ctx.beginPath();ctx.ellipse(x,y,rad,.75*rad,0,0,tau);ctx.stroke();
     ctx.globalCompositeOperation='lighter';
     gleam(x,y,K*.61*flash,seed+d*3,'#fffdec',.94);
     ray(x-.73*K,y,x+.73*K,y,K*.027,'#fffce8',flash*.9);
    }
    // Short, staggered streaks curve away from each individual lid.
    const n=b.cells.length>7?6:10;
    for(let k=0;k<n;k++){
     const a=seed+2.4*k,rnd=.5+.5*Math.cos(7.13*k+seed*4),time=.38+.35*rnd;
     const v=unit(d/time);if(v>=1)continue;
     const length=K*(.62+.7*rnd),dx=Math.cos(a)*length,dy=Math.sin(a)*length*.86;
     const path=u=>[x+dx*(1-(1-u)**3),y+dy*(1-(1-u)**3)+K*(1.55*u*u-1.14*u)];
     const [u,w]=path(v),[r,s]=path(Math.max(0,v-.078)),alpha=1-v*v;
     const c=p[k%4];
     if(v<.55)ray(r,s,u,w,K*.025,c,(1-v/.55)*.92);
     if(k%2===0){
      const twinkle=.65+.35*Math.cos(15*v+seed);
      gleam(u,w,K*(.063+rnd*.105)*alpha*twinkle,a+v*3,c,alpha);
      gleam(u,w,K*.064*alpha,a+v*3,'#ffffff',alpha)
     }else{
      // The diamond badge breaks into tumbling, two-tone chips.
      const size=K*alpha*(.05+.048*rnd);
      ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=alpha;ctx.translate(u,w);ctx.rotate(a+v*8);
      ctx.scale(size*(.28+.72*Math.abs(Math.cos(v*8+seed))),size);
      ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-1.3);ctx.lineTo(1,0);ctx.lineTo(0,1.3);ctx.lineTo(-1,0);ctx.fill();
      ctx.fillStyle='#ffffffbb';ctx.beginPath();ctx.moveTo(0,-1.3);ctx.lineTo(1,0);ctx.lineTo(-1,0);ctx.fill();ctx.restore()
     }
    }
   }
   ctx.restore()
  }
 }
 return {paint}
})();


const MatchView=(()=>{
 const palettes={
  B:['#7bdbff','#269aff','#1870e6','#194398','#0a2b57','#d7f9ff','#42bbff'],
  Y:['#fff288','#ffce2a','#ffa115','#bf5609','#713410','#fffbd0','#ffd33d'],
  R:['#ff9984','#ff5b59','#e43146','#9e2333','#5c1b34','#ffe1cf','#ff6551'],
  G:['#a8f08c', '#4fd05a', '#25a848', '#14703a', '#0b3f2a', '#e6ffd8', '#5fe06a'],
  V:['#d3a8ff', '#a566f5', '#7d3fd6', '#51259a', '#2c1560', '#f0e0ff', '#b47cff'],
  T:['#9cfff0', '#27d9cb', '#0fa9a6', '#0a6c74', '#063c48', '#dcfffa', '#3fe6d8'],
  P:['#ffb0dc', '#ff63b4', '#dc3690', '#971f66', '#54123f', '#ffe2f2', '#ff7cc2'],
  O:['#ffc890', '#ff8c36', '#e0641a', '#98400f', '#54230c', '#ffecd6', '#ff9c50'],
  L:['#f2ffa0', '#c8ec3a', '#94bd17', '#5c7c10', '#33470c', '#faffdc', '#d6f550'],
  W:['#ffffff', '#dbe8f4', '#aac0d6', '#64809c', '#32465c', '#ffffff', '#e6f0fa'],
  K:['#6d7a96', '#3a4560', '#262f48', '#141a2c', '#080b16', '#aab8d8', '#4c587a']
 };
 const clamp=n=>Math.max(0,Math.min(1,n));
 const pi=Math.PI,TAU=2*pi,mint='#59ffce';
 // Expanded rounded squares on horizontal planes, projected through the deck camera.
 const corners=[];
 for(let i=0;i<4;i++){
  const x=i===0||i===3?-1:1,y=i<2?-1:1;
  for(let k=0;k<=4;k++){
   const a=(i+2+k/4)*pi/2;
   corners.push([x,y,Math.cos(a)-x,Math.sin(a)-y])
  }
 }
 // The board crosses level at half a swing. Give it a little slope, then
 // ease into sliding and come to rest with zero speed at full tilt.
return {palettes,corners,MatchFX,paint:function(o){const {K,ctx,P,poly,round,grad,line,plate,block,wall}=o;   function rounded(x,y,z,w,h,r,fill,edge,size=.022){
    poly(corners.map(([a,b,c,d])=>P(x+a*w/2+c*r,y+b*h/2+d*r,z)),fill,edge,size*K)
   }
   const stroke=(x,y,a,b,z,col,w)=>line(P(x,y,z),P(a,b,z),col,w*K);
   // A colour-independent raised mark on every lid.
   function icon(x,y,z,r,c,p){
    const outline=[];
    const sides={G:4,V:5,T:6,P:8,O:10,L:12,W:16,K:10}[c];
    if(sides){ // The marks of the higher tiles: a square, a pentagon, a hexagon, then stars.
     const star=sides>6;for(let i=0;i<sides;i++){const a=i*TAU/sides-pi/2+(sides===4?pi/4:0),l=star&&i%2?.2:.275;outline.push([l*Math.cos(a),l*Math.sin(a)])}
    }else if(c==='Y'){
     for(let i=0;i<24;i++)outline.push([.211*Math.cos(i*TAU/24),.220*Math.sin(i*TAU/24)])
    }else if(c==='B')outline.push([0,-.273],[.255,0],[0,.273],[-.255,0]);
    else outline.push([-.025,-.24],[.025,-.24],[.244,.174],[.22,.211],[-.22,.211],[-.244,.174]);
    const mark=(dy,size,color,edge,w=0)=>poly(outline.map(([a,b])=>P(x+a*r*size,y+(dy+b*size)*r,z)),color,edge,w*r*K);
    mark(.023,1.10,p[3],p[3],.026);
    mark(0,1.02,'#f6fdff',p[5],.012);
    if(c==='Y'&&!o.step?.())mark(0,.50,'#ffbd11',p[3],.012)
   }
   function box(x,y,color,size,held,hint,lit){
    const r=size,p=palettes[color],z=(held?.22:.275)*r;
    if(r<.01)return;
    const pos=(h,width,radius,fill,edge,w=.02,dy=0)=>rounded(x,y+dy*r,h,width*r,width*r,radius*r,fill,edge,w*r);
    const top=P(x,y,z)[1]-.38*K*r,bot=P(x,y,z)[1]+.38*K*r;
    const face=o.face();
    if(!face)pos(.009,.92,.118,'#0814285e',null,0,.075);
    pos(.022,.891,.11,p[3],p[4],.036);

    const side=.427*r;
    for(let k=0;k<4;k++){
      const dx=[1,0,-1,0][k],dy=[0,1,0,-1][k];
      const V=(s,h)=>P(x+side*dx-s*dy,y+side*dy+s*dx,h);
      const lt=V(-side,z),rt=V(side,z),lb=V(-side,.016*r),rb=V(side,.016*r);
      const vis=(rt[0]-lt[0])*(lb[1]-lt[1])-(rt[1]-lt[1])*(lb[0]-lt[0]);
      if(vis>=0)continue;
      poly([lb,rb,rt,lt],p[3],p[4],r*K*.019);
      for(const [off,lo,hi,col,w] of [[0,.13,.92,p[4],.028],[.022,.16,.93,p[2],.015]]){
       ctx.beginPath();
       for(let j=-2;j<=2;j++){const u=(j*.139+off)*r;ctx.moveTo(...V(u,z*lo));ctx.lineTo(...V(u,z*hi))}
       ctx.strokeStyle=col;ctx.lineWidth=r*K*w;ctx.stroke()
      }
    }
    pos(z,.902,.125,grad(top,bot,p[0],p[1],p[2]),p[4],.026);
    pos(z+.006,.835,.093,null,p[0],.018);
    pos(z+.01,.694,.082,grad(top,bot,p[2],p[1]),p[3],.017);
    ctx.beginPath();
    for(let i of [-1,1])for(let j of [-1,1]){
     const [u,v]=P(x+i*.36*r,y+j*.36*r,z+.013),w=K*.023*r;
     ctx.moveTo(u+w,v);ctx.ellipse(u,v,w,K*.018*r,0,0,TAU)
    }
    ctx.fillStyle=p[3];ctx.fill();
    icon(x,y,z+.019,r,color,p);
    if(lit>0)pos(z+.02,.884,.113,'rgba(255,255,239,'+lit+')');
}
return {box,rounded,stroke}}}})();
