// The 3D room, tray and tiles. It only draws: every position comes from the game.
// Board units: one cell is 1. The game's x is right, y is toward the player and
// z is up, so a game point (x, y, z) is (x, z, y) here.
import {
 NeutralToneMapping,AdditiveBlending,BoxGeometry,BufferAttribute,CanvasTexture,CircleGeometry,Color,
 CylinderGeometry,DirectionalLight,ExtrudeGeometry,Group,HemisphereLight,InstancedMesh,Matrix4,Mesh,
 MeshBasicMaterial,MeshStandardMaterial,Object3D,PCFShadowMap,Path,PerspectiveCamera,PlaneGeometry,PMREMGenerator,
 PointLight,Scene,Shape,SRGBColorSpace,TorusGeometry,Vector3,WebGLRenderer
} from 'three';
import {mergeGeometries,toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const {PI,sin,cos,abs,min,max}=Math;
// The stage is 720 wide. At the middle of the tray one cell is 86 of those.
const cell=86,distance=15,focal=cell*distance,middle=[360,612],elevation=.835;
const navy='#030d26';
const tileHeight=.36,traySize=5.82,frameAt=2.72;
const colors={
 B:{body:'#1767e0',rib:'#0b3f9c',lid:'#2f9bff',icon:'#f4fbff'},
 R:{body:'#d8202f',rib:'#8c1020',lid:'#ff4c4a',icon:'#fff4ee'},
 Y:{body:'#f5b000',rib:'#a86a00',lid:'#ffe23f',icon:'#fffbe6'}
};

function rounded(w,d,r,to=new Shape()){
 const x=w/2,y=d/2;
 to.moveTo(-x+r,-y);to.lineTo(x-r,-y);to.absarc(x-r,-y+r,r,-PI/2,0);
 to.lineTo(x,y-r);to.absarc(x-r,y-r,r,0,PI/2);
 to.lineTo(-x+r,y);to.absarc(-x+r,y-r,r,PI/2,PI);
 to.lineTo(-x,-y+r);to.absarc(-x+r,-y+r,r,PI,PI*1.5);
 return to
}
// A flat shape given a height and a soft edge. It stands on y=0.
function raise(shape,height,edge,curve=6){
 const g=new ExtrudeGeometry(shape,{depth:height-2*edge,bevelThickness:edge,bevelSize:edge,bevelOffset:-edge,bevelSegments:3,curveSegments:curve});
 g.translate(0,0,edge);g.rotateX(-PI/2);
 const smooth=toCreasedNormals(g,.7);
 smooth.deleteAttribute('uv');
 return smooth
}
const slab=(w,d,h,r,edge,curve)=>raise(rounded(w,d,r),h,edge,curve);
function paintAll(geometry,color){
 const {r,g,b}=new Color(color),n=geometry.attributes.position.count,a=new Float32Array(n*3);
 for(let i=0;i<n;i++)a.set([r,g,b],i*3);
 geometry.setAttribute('color',new BufferAttribute(a,3));
 return geometry
}
function icon(kind){
 const s=new Shape();
 if(kind==='Y'){
  s.absarc(0,0,.215,0,PI*2);
  s.holes.push(new Path().absarc(0,0,.105,0,PI*2,true));
  return s
 }
 const points=kind==='B'?[[0,.27],[-.25,0],[0,-.27],[.25,0]]:[[0,.25],[-.25,-.2],[.25,-.2]];
 points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
 s.closePath();
 return s
}
// One mesh per color: body, side ribs, lid and a raised mark, centered on itself.
function tileGeometry(kind){
 const c=colors[kind],parts=[paintAll(slab(.9,.9,tileHeight,.15,.055),c.body)];
 for(let side=0;side<4;side++)for(let i=-2;i<=2;i++){
  const rib=new BoxGeometry(.05,tileHeight*.52,.02).toNonIndexed();
  rib.deleteAttribute('uv');rib.translate(i*.125,tileHeight*.42,.447);rib.rotateY(side*PI/2);
  parts.push(paintAll(rib,c.rib))
 }
 parts.push(paintAll(slab(.72,.72,.05,.1,.018).translate(0,tileHeight-.025,0),c.lid));
 parts.push(paintAll(raise(icon(kind),.05,.012,14).translate(0,tileHeight+.012,0),c.icon));
 return mergeGeometries(parts).translate(0,-tileHeight/2,0)
}
function softDot(stops){
 const size=128,canvas=document.createElement('canvas');
 canvas.width=canvas.height=size;
 const c=canvas.getContext('2d'),g=c.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
 for(const [at,color] of stops)g.addColorStop(at,color);
 c.fillStyle=g;c.fillRect(0,0,size,size);
 const texture=new CanvasTexture(canvas);
 texture.colorSpace=SRGBColorSpace;
 return texture
}
const chance=i=>{const v=sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};

export function create(canvas){
 const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.toneMapping=NeutralToneMapping;
 renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=PCFShadowMap;
 const scene=new Scene();
 scene.background=new Color(navy);
 const camera=new PerspectiveCamera();
 camera.matrixAutoUpdate=true;

 // Soft boxes that only exist as reflections on the tiles, metal and gold.
 function reflections(){
  const room=new Scene();
  room.background=new Color('#0c2350');
  for(const [x,y,z,w,h,color,power] of [
   [-6,7,-4,7,5,'#fff1da',9],[7,5,2,3,7,'#6fb4ff',4],[0,9,5,9,2,'#dcecff',4],[0,-6,0,14,14,'#04102c',1]
  ]){
   const panel=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(color).multiplyScalar(power),side:2}));
   panel.position.set(x,y,z);panel.lookAt(0,0,0);room.add(panel)
  }
  const maker=new PMREMGenerator(renderer);
  scene.environment=maker.fromScene(room,.05).texture;
  scene.environmentIntensity=.5;
  maker.dispose()
 }
 reflections();

 scene.add(new HemisphereLight('#a9cfff','#0a1c4a',.75));
 const sun=new DirectionalLight('#fff0d8',3.1);
 sun.position.set(-5.2,10,-3.4);
 sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-6.5,right:6.5,top:6.5,bottom:-6.5,near:2,far:22});
 sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;sun.shadow.radius=2.2;
 scene.add(sun);
 const flash=new PointLight('#ffffff',0,7,1.6);
 scene.add(flash);

 const solid=(color,roughness=.5,metalness=0,more)=>new MeshStandardMaterial({color,roughness,metalness,...more});
 const gold=solid('#ffc247',.24,1,{envMapIntensity:2.4,emissive:'#5a3300',emissiveIntensity:.55});
 function add(parent,geometry,material,cast=true,receive=true){
  const mesh=new Mesh(geometry,material);
  mesh.castShadow=cast;mesh.receiveShadow=receive;parent.add(mesh);
  return mesh
 }

 // The room: a dark floor and a stepped round table with a gold line.
 const floor=add(scene,new CircleGeometry(15,64).rotateX(-PI/2),new MeshStandardMaterial({
  color:'#0f2a62',roughness:.9,transparent:true,envMapIntensity:.4,
  map:softDot([[0,'#ffffffff'],[.3,'#ffffffc0'],[.65,'#ffffff38'],[1,'#ffffff00']])
 }),false);
 floor.position.y=-1.75;
 const table=solid('#1c4688',.6,.15),step=solid('#173a76',.55,.2);
 function round(radius,top,height,material){
  const outline=new Shape();outline.absarc(0,0,radius,0,PI*2);
  add(scene,raise(outline,height,.06,80),material).position.y=top-height
 }
 round(5.35,-1.4,.4,step);
 round(4.72,-1.15,.3,table);
 const ring=add(scene,new TorusGeometry(4.12,.035,10,120).rotateX(PI/2),gold,false);
 ring.position.y=-1.145;

 // tray rocks and floats. deck turns inside it.
 const tray=new Group(),deck=new Group();
 scene.add(tray);tray.add(deck);
 const metal=solid('#27508f',.36,.45,{envMapIntensity:1.5});
 const rim=rounded(traySize,traySize,.36);
 rim.holes.push(rounded(5.1,5.1,.1,new Path()));
 add(deck,raise(rim,.52,.05,10),metal).position.y=-.36;
 add(deck,slab(traySize-.1,traySize-.1,.3,.32,.05,10),solid('#132f63',.6,.3)).position.y=-.4;
 add(deck,slab(traySize+.07,traySize+.07,.07,.39,.03,10),gold).position.y=-.4;
 const spot=new Object3D(),cells=slab(.955,.955,.12,.05,.02,4);
 for(const odd of [0,1]){
  const list=[];
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(abs(i+j)%2===odd)list.push([i,j]);
  const mesh=new InstancedMesh(cells,solid(odd?'#7fb2c9':'#cfe2ea',.42,.05),list.length);
  list.forEach(([x,y],i)=>{spot.position.set(x,-.12,y);spot.updateMatrix();mesh.setMatrixAt(i,spot.matrix)});
  mesh.receiveShadow=true;deck.add(mesh)
 }
 const stud=new CylinderGeometry(.115,.125,.1,28);
 for(const x of [-1,1])for(const y of [-1,1])add(deck,stud,gold).position.set(x*2.7,.19,y*2.7);

 // Lamps, with a soft halo in place of a costly glow pass.
 const pill=slab(.92,.2,.09,.098,.03,8),lamps=[];
 const halo=softDot([[0,'#ffffff'],[.25,'#8a8a8a'],[.6,'#1c1c1c'],[1,'#000000']]);
 const haloShape=new PlaneGeometry(1,1).rotateX(-PI/2);
 function lamp(){
  const body=add(deck,pill,solid('#4d79ab',.3,.2,{emissive:'#ffb63d',emissiveIntensity:0}),false);
  const light=add(deck,haloShape,new MeshBasicMaterial({map:halo,color:'#ffae3a',transparent:true,opacity:0,blending:AdditiveBlending,depthWrite:false}),false,false);
  return {body,light}
 }

 // Metal blocks. Neighbors join into one beam, as in the flat game.
 let wallsFor='',beams=new Group();
 deck.add(beams);
 const steel=solid('#8299b4',.32,.75,{envMapIntensity:1.6}),bolt=solid('#dbe8f5',.25,.9);
 const boltShape=new CylinderGeometry(.075,.085,.05,18);
 function buildWalls(walls){
  const key=walls.join();
  if(key===wallsFor)return;
  wallsFor=key;
  for(const m of beams.children)if(m.geometry!==boltShape)m.geometry.dispose();
  beams.clear();
  const left=new Set(walls);
  const run=(q,by)=>{const line=[q];while((by===5||(line.at(-1)%5)<4)&&left.has(line.at(-1)+by))line.push(line.at(-1)+by);return line};
  for(const q of walls){
   if(!left.has(q))continue;
   const across=run(q,1),down=run(q,5),wide=across.length>=down.length,line=wide?across:down;
   for(const k of line)left.delete(k);
   const n=line.length,x=q%5-2+(wide?(n-1)/2:0),y=Math.floor(q/5)-2+(wide?0:(n-1)/2);
   add(beams,slab(wide?n-.07:.92,wide?.92:n-.07,.27,.09,.04),steel).position.set(x,0,y);
   for(const s of [-1,1]){
    const off=s*(n/2-.27);
    add(beams,boltShape,bolt).position.set(x+(wide?off:0),.285,y+(wide?0:off))
   }
  }
 }

 // An empty cell the lesson points at.
 const target=rounded(.9,.9,.1);target.holes.push(rounded(.76,.76,.06,new Path()));
 const targetShape=raise(target,.03,.008),targetPaint=new MeshBasicMaterial({color:'#ffd23c'}),targets=[];

 const shapes={B:tileGeometry('B'),R:tileGeometry('R'),Y:tileGeometry('Y')},tiles=[];
 const axis=new Vector3();
 const chips=new InstancedMesh(new BoxGeometry(1,1,1),new MeshStandardMaterial({roughness:.4}),160);
 chips.castShadow=true;chips.frustumCulled=false;chips.count=0;scene.add(chips);
 chips.setColorAt(0,new Color());
 const tint={B:new Color('#3a9bff'),R:new Color('#ff5148'),Y:new Color('#ffc21c')};

 // Clear tiles break into tumbling cubes. The flight depends only on the clock.
 function burst(events,time){
  let n=0,glow=0;
  for(const e of events){
   const age=time-e.at;
   if(age<0||age>1)continue;
   if(!e.spots){
    tray.updateMatrixWorld(true);
    e.spots=e.cells.map(({q,color})=>({color,at:deck.localToWorld(new Vector3(q%5-2,.25,Math.floor(q/5)-2))}))
   }
   const each=min(14,Math.floor(160/e.spots.length));
   e.spots.forEach(({color,at},k)=>{
    for(let i=0;i<each&&n<160;i++,n++){
     const s=k*61+i*7.3,way=chance(s)*PI*2,out=1+2.6*chance(s+1),up=3.2+3.4*chance(s+2);
     spot.position.set(at.x+cos(way)*(.2+out*age),max(at.y-.12,at.y+up*age-6.2*age*age),at.z+sin(way)*(.2+out*age));
     spot.rotation.set(s+age*9*chance(s+3),s*2+age*11*chance(s+4),0);
     spot.scale.setScalar((.09+.11*chance(s+5))*(1-age*age));
     spot.updateMatrix();chips.setMatrixAt(n,spot.matrix);chips.setColorAt(n,tint[color])
    }
   });
   const power=(1-min(1,age/.35))**2;
   if(power>glow){
    glow=power;flash.color.copy(tint[e.spots[0].color]);flash.position.set(0,0,0);
    for(const {at} of e.spots)flash.position.addScaledVector(at,1/e.spots.length);
    flash.position.y+=1.1
   }
  }
  flash.intensity=26*glow;
  chips.count=n;chips.instanceMatrix.needsUpdate=true;chips.instanceColor.needsUpdate=true
 }

 let sharp=1,width=0,height=0;
 // stage is the game canvas on the page, so both layers share one scale.
 function resize(stage,pixels=sharp){
  sharp=pixels;
  const w=canvas.clientWidth,h=canvas.clientHeight,s=stage.width/720;
  if(!w||!h||!s)return;
  if(w!==width||h!==height||renderer.getPixelRatio()!==pixels){
   width=w;height=h;renderer.setPixelRatio(pixels);renderer.setSize(w,h,false)
  }
  const box=canvas.getBoundingClientRect(),near=1,k=near/(focal*s);
  const x=stage.left-box.left+middle[0]*s,y=stage.top-box.top+middle[1]*s;
  camera.near=near;camera.far=60;
  camera.projectionMatrix.makePerspective(-x*k,(w-x)*k,y*k,(y-h)*k,near,60);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 const toView=new Matrix4(),point=new Vector3();
 function project(x,y,z=0){
  point.set(x,z,y).applyMatrix4(toView);
  return [middle[0]-point.x/point.z*focal,middle[1]+point.y/point.z*focal]
 }
 function pose({theta,roll,lift,orbit}){
  const up=elevation+orbit[1],flat=distance*cos(up);
  camera.position.set(flat*sin(orbit[0]),distance*sin(up),flat*cos(orbit[0]));
  camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
  tray.position.y=lift;tray.rotation.z=-roll;deck.rotation.y=-theta;
  tray.updateMatrixWorld(true);
  toView.multiplyMatrices(camera.matrixWorldInverse,deck.matrixWorld)
 }
 function paint(view){
  pose(view);
  buildWalls(view.walls);
  view.tiles.forEach((o,i)=>{
   const m=tiles[i]||=add(deck,shapes.B,new MeshStandardMaterial({vertexColors:true,roughness:.34,envMapIntensity:1.1,emissive:'#fff2d8',emissiveIntensity:0}));
   m.visible=o.size>.01;
   m.geometry=shapes[o.color];
   m.position.set(o.x,o.lift+tileHeight/2*o.size,o.y);
   m.scale.setScalar(max(.01,o.size));
   m.quaternion.setFromAxisAngle(o.flip?axis.set(o.flip[1],0,-o.flip[0]):axis.set(0,1,0),o.flip?o.flip[2]:0);
   m.material.emissiveIntensity=o.flash*.9
  });
  for(let i=view.tiles.length;i<tiles.length;i++)tiles[i].visible=false;
  view.lamps.forEach((o,i)=>{
   const {body,light}=lamps[i]||=lamp(),side=o.dx!==0;
   const x=o.dx?o.dx*frameAt:o.x,y=o.dy?o.dy*frameAt:o.y;
   body.position.set(x,.13,y);body.rotation.y=side?PI/2:0;
   light.position.set(x,.24,y);light.scale.set(side?1.1:2,1,side?2:1.1);
   body.material.emissive.set(o.done?'#35f5c8':'#ffb63d');light.material.color.set(o.done?'#1fd9ad':'#ff9d24');
   const on=o.lit||o.done?1:0;
   body.material.emissiveIntensity=on*1.9;light.material.opacity=on*.75;light.visible=on>0
  });
  view.targets.forEach(([x,y],i)=>{
   const m=targets[i]||=add(deck,targetShape,targetPaint,false,false);
   m.visible=true;m.position.set(x,.005,y)
  });
  for(let i=view.targets.length;i<targets.length;i++)targets[i].visible=false;
  burst(view.events,view.time);
  renderer.render(scene,camera)
 }
 // The browser may drop the picture memory while the game is in the background.
 canvas.addEventListener('webglcontextrestored',()=>{reflections();renderer.render(scene,camera)});
 return {resize,project,paint}
}
