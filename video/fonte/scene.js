import * as THREE from 'three';

// ---------- helpers ----------
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const eseg=(t,a,b)=>ease(seg(t,a,b));
const back=k=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2);};
const pop=(t,t0,d=.22)=>t<t0?0:back(clamp((t-t0)/d));
const win=(t,a,b,fi=.15,fo=.15)=>Math.min(seg(t,a,a+fi),1-seg(t,b-fo,b));
const lerpC=(c1,c2,k)=>new THREE.Color(c1).lerp(new THREE.Color(c2),k);
function rnd(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}

// ---------- renderer ----------
const W=1080,H=1920;
const canvas=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(W,H,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(50,W/H,0.1,800);

// toon gradient
const gm=new THREE.DataTexture(new Uint8Array([110,110,110,255,190,190,190,255,255,255,255,255]),3,1,THREE.RGBAFormat);
gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const LINE=0x2b2118;
const toon=(c,o={})=>new THREE.MeshToonMaterial(Object.assign({color:c,gradientMap:gm},o));
const hullMat=(w)=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(LINE)},w:{value:w},op:{value:1}},
 vertexShader:`uniform float w;void main(){vec3 p=position+normalize(normal)*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
 fragmentShader:`uniform vec3 c;uniform float op;void main(){gl_FragColor=vec4(c,op);}`,side:THREE.BackSide,transparent:true});
const edgeMat=new THREE.LineBasicMaterial({color:LINE,transparent:true});

function M(parent,geom,color,o={}){
  const mat=o.mat||toon(color,o.matOpts||{});
  const m=new THREE.Mesh(geom,mat);
  if(o.pos)m.position.set(...o.pos);
  if(o.scale)m.scale.set(...o.scale);
  if(o.rot)m.rotation.set(...o.rot);
  if(o.outline!==false){const h=new THREE.Mesh(geom,hullMat(o.w??0.018));h.renderOrder=-1;m.add(h);m.userData.hull=h;}
  if(o.edges!==false){const e=new THREE.LineSegments(new THREE.EdgesGeometry(geom,o.edgeAng??38),edgeMat);m.add(e);m.userData.edge=e;}
  parent.add(m);return m;
}
const G=(parent,pos=[0,0,0])=>{const g=new THREE.Group();g.position.set(...pos);parent.add(g);return g;};

// ---------- sky ----------
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{top:{value:new THREE.Color()},bot:{value:new THREE.Color()}},
 vertexShader:`varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform vec3 top;uniform vec3 bot;varying vec3 vp;void main(){float k=clamp(vp.y*1.6+0.15,0.0,1.0);gl_FragColor=vec4(mix(bot,top,k),1.0);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),skyMat);scene.add(sky);
const starG=new THREE.BufferGeometry();{const r=rnd(7),a=[];for(let i=0;i<500;i++){const th=r()*Math.PI*2,ph=r()*1.2+0.08;a.push(500*Math.cos(ph)*Math.cos(th),500*Math.sin(ph),500*Math.cos(ph)*Math.sin(th));}starG.setAttribute('position',new THREE.Float32BufferAttribute(a,3));}
const stars=new THREE.Points(starG,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true}));scene.add(stars);
const sun=new THREE.Mesh(new THREE.SphereGeometry(14,20,14),new THREE.MeshBasicMaterial({color:0xfff1a8}));scene.add(sun);
const moon=new THREE.Mesh(new THREE.SphereGeometry(9,20,14),new THREE.MeshBasicMaterial({color:0xf4f1e0}));scene.add(moon);

const hemi=new THREE.HemisphereLight(0xfff4e0,0xd9a860,1.3);scene.add(hemi);
const dir=new THREE.DirectionalLight(0xffffff,2.2);dir.position.set(30,60,40);scene.add(dir);
scene.fog=new THREE.Fog(0xf6d9a6,60,260);

// ---------- ground ----------
const FLAT=34;
function groundH(x,z){const d=Math.hypot(x,z);const k=clamp((d-FLAT)/40);
  return k*k*(6*Math.sin(x*0.045+1.3)+5*Math.sin(z*0.06+x*0.02)+3*Math.sin((x+z)*0.09))+k*6;}
{const g=new THREE.PlaneGeometry(700,700,180,180);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){p.setY(i,groundH(p.getX(i),p.getZ(i)));}g.computeVertexNormals();
 const m=new THREE.Mesh(g,toon(0xf2c27b));scene.add(m);}
// ripples (sand lines) near center
{const r=rnd(3);for(let i=0;i<60;i++){const x=(r()-.5)*70,z=(r()-.5)*60;const l=new THREE.Mesh(new THREE.BoxGeometry(1.4+r()*2,0.02,0.06),new THREE.MeshBasicMaterial({color:0xd9a460}));l.position.set(x,0.01,z);l.rotation.y=0.3+r()*0.3;scene.add(l);}}

// cactus
function cactus(x,z,s=1,rot=0){const g=G(scene,[x,0,z]);g.scale.setScalar(s);g.rotation.y=rot;const c=0x5da85a;
  M(g,new THREE.CylinderGeometry(.32,.36,3,8),c,{pos:[0,1.5,0]});M(g,new THREE.SphereGeometry(.32,8,6,0,Math.PI*2,0,Math.PI/2),c,{pos:[0,3,0]});
  const a=G(g,[0.3,1.4,0]);M(a,new THREE.CylinderGeometry(.2,.2,.7,8),c,{pos:[.35,0,0],rot:[0,0,Math.PI/2]});M(a,new THREE.CylinderGeometry(.2,.2,1,8),c,{pos:[.68,.45,0]});M(a,new THREE.SphereGeometry(.2,8,6,0,Math.PI*2,0,Math.PI/2),c,{pos:[.68,.95,0]});
  const b=G(g,[-0.3,1.9,0]);M(b,new THREE.CylinderGeometry(.18,.18,.6,8),c,{pos:[-.3,0,0],rot:[0,0,Math.PI/2]});M(b,new THREE.CylinderGeometry(.18,.18,.8,8),c,{pos:[-.58,.38,0]});M(b,new THREE.SphereGeometry(.18,8,6,0,Math.PI*2,0,Math.PI/2),c,{pos:[-.58,.78,0]});
  return g;}
function rock(x,z,s){M(scene,new THREE.DodecahedronGeometry(s,0),0xc98d55,{pos:[x,s*0.4,z],scale:[1.3,.7,1]});}
[[-9,-8,1.1],[14,-12,1.3],[-16,-14,.9],[22,6,1],[-30,-6,1.4],[3,-18,1.2],[-26,22,1],[8,20,1]].forEach(([x,z,s],i)=>cactus(x,z,s,i));
[[-5,-6,.6],[10,-7,.9],[-14,4,.5],[18,-3,.7],[-24,14,.8],[2,9,.4]].forEach(a=>rock(...a));
// eat cactus (S8)
const eatCactus=cactus(-15.35,10.0,0.92,0.4);
// oasis
const pondG=G(scene,[10.2,0,0]);
M(pondG,new THREE.CylinderGeometry(3.6,3.9,.06,24),0xd9a460,{pos:[0,.02,0],edges:false});
const pond=M(pondG,new THREE.CylinderGeometry(3.1,3.1,.08,24),0x4fb3e8,{pos:[0,.05,0],edges:false,w:0.03});
function palm(x,z,lean){const g=G(scene,[x,0,z]);g.rotation.z=lean;for(let i=0;i<5;i++)M(g,new THREE.CylinderGeometry(.22-i*.02,.26-i*.02,1.1,7),0x9c6b3d,{pos:[i*0.12,0.55+i*1.05,0],rot:[0,0,-i*0.05]});
  const top=G(g,[0.6,5.5,0]);for(let i=0;i<7;i++){const l=M(top,new THREE.ConeGeometry(.45,3,4),0x3f9e4c,{rot:[0,i*0.9,Math.PI/2+0.5]});l.position.set(Math.cos(i*0.9)*1.2,-.3,-Math.sin(i*0.9)*1.2);l.rotation.set(0,i*0.9,Math.PI/2+0.45);l.scale.set(1,1,.35);}}
palm(13.5,-2.5,-0.12);palm(12,3.2,0.1);palm(15,-6,0.05);

// ---------- camel ----------
const CAM_C=0xd9a25f, CAM_D=0xb9803f;
function buildCamel(){
  const root=G(scene);const body=G(root,[0,0.12,0]);
  const mats=[];const mk=(p,g,c,o={})=>{const m=M(p,g,c,o);mats.push(m);return m;};
  const torso=mk(body,new THREE.SphereGeometry(1,14,10),CAM_C,{pos:[0,2.2,0],scale:[1.5,.8,.75],w:0.014});
  const hump=G(body,[-0.05,2.78,0]);
  const humpM=mk(hump,new THREE.SphereGeometry(.72,14,10,0,Math.PI*2,0,Math.PI*0.6),CAM_C,{pos:[0,-0.08,0],scale:[1.05,1.15,.85],w:0.014});
  mk(body,new THREE.SphereGeometry(.25,10,8),CAM_D,{pos:[0.6,1.42,0],scale:[1.2,.35,1]}); // chest callus
  const tail=G(body,[-1.45,2.35,0]);tail.rotation.z=-0.35;mk(tail,new THREE.CylinderGeometry(.05,.06,.8,6),CAM_C,{pos:[0,-.4,0]});mk(tail,new THREE.SphereGeometry(.1,6,5),0x8a5a2b,{pos:[0,-.82,0],scale:[1,1.6,1]});
  // neck
  const neck=G(body,[1.15,2.45,0]);neck.rotation.z=-0.55;
  mk(neck,new THREE.CylinderGeometry(.24,.36,1.6,10),CAM_C,{pos:[0,.75,0],w:0.014});
  const head=G(neck,[0,1.55,0]);head.rotation.z=0.55;
  mk(head,new THREE.SphereGeometry(.28,10,8),CAM_C,{pos:[0,0,0]});
  mk(head,new THREE.SphereGeometry(1,12,9),CAM_C,{pos:[.32,.02,0],scale:[.48,.27,.25],w:0.012});
  mk(head,new THREE.SphereGeometry(1,12,9),CAM_C,{pos:[.72,-.06,0],scale:[.26,.2,.21],w:0.012});
  const lip=mk(head,new THREE.BoxGeometry(.28,.025,.2),0x6b4423,{pos:[.82,-.17,0],outline:false});
  const nost=[];for(const s of[-1,1]){nost.push(mk(head,new THREE.SphereGeometry(.04,8,6),0x3a2414,{pos:[.95,.02,s*.08],scale:[.5,1,.7],outline:false,edges:false}));}
  const eyes=[],lids=[];
  for(const s of[-1,1]){const e=G(head,[.3,.14,s*.2]);mk(e,new THREE.SphereGeometry(.085,10,8),0xffffff,{w:0.008,edges:false});
    mk(e,new THREE.SphereGeometry(.05,10,8),0x1b1410,{pos:[.03,.0,s*.05],outline:false,edges:false});
    mk(e,new THREE.BoxGeometry(.2,.025,.04),0x3a2414,{pos:[0,.1,0],rot:[0,0,-0.15],outline:false}); // brow lashes
    const lidPivot=G(e,[-0.09,0,0]);const lid=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:0x9fd8ff,transparent:true,opacity:.8}));lid.position.set(.09,0,s*.02);lid.scale.set(1,1,.6);lidPivot.add(lid);lidPivot.scale.x=0.001;lids.push(lidPivot);eyes.push(e);}
  for(const s of[-1,1])mk(head,new THREE.ConeGeometry(.07,.2,5),CAM_C,{pos:[-.05,.27,s*.15],rot:[s*0.4,0,0.3]});
  // legs
  const legs=[];
  for(const [x,z,side] of [[.85,.38,1],[.85,-.38,-1],[-.9,.38,1],[-.9,-.38,-1]]){
    const hip=G(body,[x,1.95,z]);mk(hip,new THREE.CylinderGeometry(.14,.2,1.0,8),CAM_C,{pos:[0,-.5,0]});
    const knee=G(hip,[0,-1.0,0]);const call=mk(knee,new THREE.SphereGeometry(.13,8,6),CAM_D,{pos:[x>0?.08:-.06,0,0],scale:[.6,1,1]});
    mk(knee,new THREE.CylinderGeometry(.09,.11,.95,8),CAM_C,{pos:[0,-.475,0]});
    const foot=G(knee,[0,-.95,0]);const pad=mk(foot,new THREE.SphereGeometry(.2,10,6),CAM_D,{pos:[.04,-.0,0],scale:[1.25,.35,1.1]});
    legs.push({hip,knee,foot,pad,x,side,call});}
  // fat blobs
  const fat=[];const r=rnd(11);
  for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),toon(0xffd43b));
    const sp=new THREE.Vector3((r()-.5)*2.2,2.2+(r()-.5)*.9,(r()-.5)*.8);if(i>=8)sp.set(x0(i),1.3,(r()-.5)*.4);
    m.userData.a=sp;m.userData.b=new THREE.Vector3((r()-.5)*.9,2.85+r()*.35,(r()-.5)*.5);m.visible=false;body.add(m);fat.push(m);}
  function x0(i){return [.85,-.9,.85,-.9][i-8];}
  return {root,body,torso,hump,humpM,neck,head,legs,lids,nost,mats,fat,tail,lip};
}
const camel=buildCamel();

// ---------- cow / horse ----------
function buildQuad(type){
  const root=G(scene);const b=G(root);
  const cow=type==='cow';const C=cow?0xf4f1ea:0x9b5a2e, D=cow?0x2b2b2b:0x4a2a14;const mats=[];
  const mk=(p,g,c,o={})=>{const m=M(p,g,c,o);mats.push(m);return m;};
  const torso=mk(b,new THREE.BoxGeometry(2.3,1.1,1.0),C,{pos:[0,1.55,0]});
  if(cow){const r=rnd(5);for(let i=0;i<5;i++)mk(b,new THREE.SphereGeometry(.28,8,6),D,{pos:[-.9+i*.45,1.5+(r()-.5)*.5,.5*(i%2?1:-1)],scale:[1,1,.12],outline:false,edges:false});
    mk(b,new THREE.SphereGeometry(.2,8,6),0xf7a1b5,{pos:[-.6,.95,0]});}
  const neck=G(b,[1.05,1.9,0]);
  const head=mk(neck,new THREE.BoxGeometry(cow?.7:.9,.55,.5),C,{pos:[cow?.4:.5,cow?.1:.3,0],rot:[0,0,cow?-.2:-.5]});
  mk(neck,new THREE.BoxGeometry(.32,.32,.46),cow?0xf7a1b5:C,{pos:[cow?.78:.95,cow?-.05:0,0]});
  if(cow){for(const s of[-1,1])mk(neck,new THREE.ConeGeometry(.07,.3,5),0xf0e3c0,{pos:[.25,.48,s*.2],rot:[s*.5,0,0]});}
  else mk(b,new THREE.BoxGeometry(.9,.25,.12),D,{pos:[.95,2.05,0],rot:[0,0,-.7]});
  for(const s of[-1,1]){mk(neck,new THREE.SphereGeometry(.06,8,6),0x111111,{pos:[cow?.5:.6,cow?.25:.48,s*.26],outline:false,edges:false});}
  const legs=[];for(const [x,z] of [[.85,.35],[.85,-.35],[-.85,.35],[-.85,-.35]]){const h=G(b,[x,1.05,z]);mk(h,new THREE.BoxGeometry(.28,1.0,.28),C,{pos:[0,-.5,0]});mk(h,new THREE.BoxGeometry(.3,.15,.3),D,{pos:[0,-.98,0]});legs.push(h);}
  const tail=G(b,[-1.15,1.95,0]);mk(tail,new THREE.BoxGeometry(.08,.8,.08),cow?C:D,{pos:[0,-.4,0]});tail.rotation.z=-.2;
  return {root,b,torso,legs,neck,mats};
}
const cow=buildQuad('cow');const horse=buildQuad('horse');

// sweat drops
const drops=[];{const r=rnd(21);for(let i=0;i<14;i++){const d=M(scene,new THREE.SphereGeometry(.07,8,6),0x7fd3ff,{w:0.01,edges:false,scale:[1,1.5,1]});d.userData.o=[(r()-.5)*2,1.6+r()*.5,(r()>.5?.52:-.52),r()];drops.push(d);}}
// sand particles (storm)
const sandG=new THREE.BufferGeometry();const SN=2200;{const a=new Float32Array(SN*3);sandG.setAttribute('position',new THREE.BufferAttribute(a,3));}
const sand=new THREE.Points(sandG,new THREE.PointsMaterial({color:0xe7b46a,size:5,sizeAttenuation:false,transparent:true,opacity:.9}));scene.add(sand);
const sandSeed=(()=>{const r=rnd(99),a=[];for(let i=0;i<SN;i++)a.push([r(),r(),r(),r()]);return a;})();
// puffs (sand dust)
const puffs=[];for(let i=0;i<10;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.25,7,5),new THREE.MeshBasicMaterial({color:0xf6dcae,transparent:true}));scene.add(p);puffs.push(p);}
// water drops recycled (nose)
const ndrops=[];for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),new THREE.MeshBasicMaterial({color:0x3fa9f5}));camel.head.add(d);ndrops.push(d);}

// ---------- timeline params ----------
function nightF(t){let n=Math.min(eseg(t,12.8,13.5),1-eseg(t,14.9,15.6));
  if(t>16.3&&t<17.7)n=Math.max(n,(1-Math.cos((t-16.3)/1.4*Math.PI*4))/2*0.9);
  if(t>72.6&&t<75.3)n=Math.max(n,(1-Math.cos((t-72.6)/2.7*Math.PI*4))/2*0.85);
  return n;}
const stormF=t=>Math.min(eseg(t,41.9,42.8),1-eseg(t,52.9,53.3));

function walkLegs(L,phase,amp=.35){L.forEach((l,i)=>{const ph=phase+(l.side>0?0:Math.PI);l.hip.rotation.z=Math.sin(ph)*amp;l.knee.rotation.z=(l.x>0?-1:1)*Math.max(0,Math.sin(ph+0.6))*amp*1.2;});}
function standLegs(L){L.forEach(l=>{l.hip.rotation.z=0;l.knee.rotation.z=0;});}

// camera keys: [t, pos, look]
const CK=[
 [0,[-2,3,13],[-1,1.0,0],'w'],[2.4,[0,2.8,10],[0,1.0,0],'w'],[3.6,[0.5,2.6,8.5],[0,0.9,0],'w'],[4.9,[0.8,2.4,7.5],[0,0.8,0],'w'],
 [5.0,[3,3,9],[0,1.1,0],'w'],[9.1,[3.5,2.6,7],[0,1.2,0],'w'],
 [9.16,[0.6,3.5,15],[0.6,1.6,0],'c'],[11.5,[1.5,3.2,13],[0.6,1.6,0],'c'],[15.6,[2.5,3,12],[0.6,1.7,0],'c'],
 [15.7,[-1,3.5,13],[0.3,1.8,0],'c'],[18,[0,3.2,10.5],[0.2,2.0,0],'c'],[21,[0.5,3.5,9.5],[0.2,2.2,0],'c'],[24.8,[0,4,8],[0.1,2.4,0],'c'],[26.6,[-0.5,3.8,9],[0.1,2.3,0],'c'],
 [26.8,[3,4,15],[3,1.6,0],'w'],[28.7,[7,3.6,13],[7,1.6,0],'w'],[29.8,[8,2.5,9],[8.2,1.4,0],'w'],
 [38.44,[6,3.8,14],[7.5,1.4,0],'w'],[41.9,[7,3.4,12],[7.5,1.6,0],'w'],
 [42.0,[-1,1.0,10],[0.4,-1.6,0],'h'],[43.8,[0.2,0.3,5],[0.4,-0.8,0],'h'],[45.3,[0.8,0.2,3.4],[0.45,-0.55,0],'h'],[50.5,[0.7,0.2,2.8],[0.4,-0.5,0],'h'],[53.2,[0.8,0.2,3.2],[0.45,-0.55,0],'h'],
 [53.24,[0.6,1.2,9],[0.1,0.5,0],'c'],[55.5,[0.6,1.0,8.2],[0.1,0.3,0],'c'],[58.9,[0.5,1.3,8.6],[0.1,0.6,0],'c'],
 [60.96,[-20,5,31],[-20,1.4,10],'w'],[63.7,[-19.5,4.6,29],[-19.5,1.4,10],'w'],
 [63.78,[0.9,0.2,3.2],[0.5,-0.55,0],'h'],[66.2,[0.9,0.2,2.8],[0.5,-0.5,0],'h'],
 [66.3,[1.0,1.1,6.0],[0.2,0.8,0],'c'],[68.7,[0.9,1.1,5.4],[0.2,0.8,0],'c'],
 [68.8,[2.6,3.4,8.5],[3.0,2.2,0.2],'c'],[71.4,[2.9,3.1,7.2],[3.0,2.2,0.2],'c'],
 [71.46,[-12,12,32],[0,1.5,0],'w'],[74.8,[3,7,22],[5,2.5,0],'w'],[75.4,[0.4,0.3,4.0],[0.0,-0.45,0],'h'],[77.5,[0.3,0.3,3.4],[0.0,-0.45,0],'h'],
 [77.62,[0.6,3.5,13.5],[0.6,1.4,0],'c'],[81.5,[0.6,3.2,12],[0.6,1.5,0],'c']
];
const CUTS=[5.0,9.16,15.7,26.8,42.0,53.24,60.96,63.78,66.3,68.8,71.46,77.62];
const _hp=new THREE.Vector3();
function keyAbs(k){const base=k[3]==='c'?camel.root.position:k[3]==='h'?(camel.root.updateMatrixWorld(true),camel.head.getWorldPosition(_hp)):null;
  if(!base)return [k[1],k[2]];return [k[1].map((v,j)=>v+base.getComponent(j)),k[2].map((v,j)=>v+base.getComponent(j))];}
function camAt(t){let i=0;while(i<CK.length-1&&CK[i+1][0]<=t)i++;const a=CK[i],b=CK[Math.min(i+1,CK.length-1)];
  const A=keyAbs(a);if(b===a||CUTS.some(c=>Math.abs(c-b[0])<1e-6))return A;const B=keyAbs(b);
  const k=ease(clamp((t-a[0])/(b[0]-a[0])));
  return [A[0].map((v,j)=>lerp(v,B[0][j],k)),A[1].map((v,j)=>lerp(v,B[1][j],k))];}
let shake=[0,0];
function update(t){
  const n=nightF(t),st=stormF(t);
  // sky
  const topD=new THREE.Color(0x6ec3f0),botD=new THREE.Color(0xfde3b0),topN=new THREE.Color(0x101a40),botN=new THREE.Color(0x33396e),stc=new THREE.Color(0xd9a35c);
  let top=topD.clone().lerp(topN,n),bot=botD.clone().lerp(botN,n);top.lerp(stc,st*.85);bot.lerp(new THREE.Color(0xe8be7e),st*.9);
  skyMat.uniforms.top.value.copy(top);skyMat.uniforms.bot.value.copy(bot);
  scene.fog.color.copy(bot);scene.fog.near=lerp(60,8,st);scene.fog.far=lerp(260,55,st);
  stars.material.opacity=n;
  hemi.intensity=lerp(1.3,0.45,n);dir.intensity=lerp(2.2,0.35,n);dir.color.copy(lerpC(0xffffff,0x9fb4ff,n));hemi.color.copy(lerpC(0xfff4e0,0x8090d0,n));
  let sa=-0.3+ (t>72.6&&t<75.3?(t-72.6)/2.7*Math.PI*2*2:0);
  sun.position.set(-120+Math.sin(sa)*40,140*(1-n)+10,-300);moon.position.set(140,160*n-20,-300);sun.visible=n<.95;moon.visible=n>.05;

  // ---- cow ----
  const cowOn=t<9.16;cow.root.visible=cowOn;
  if(cowOn){let x=lerp(-6,0,eseg(t,0,2.4));cow.root.position.set(x,0,0);
    if(t<2.4)cow.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*9+(i%2?Math.PI:0))*.35*(1-seg(t,2.2,2.4)));else cow.legs.forEach(l=>l.rotation.z=0);
    let dry=eseg(t,3.9,4.5);if(t>4.55)dry=1-eseg(t,4.55,4.94); // rewind
    if(t>4.94)dry=0.35*eseg(t,8.0,9.1);
    cow.b.scale.set(lerp(1,1.15,dry),lerp(1,0.18,dry),lerp(1,.45,dry));
    const col=lerpC(0xf4f1ea,0x7a3b1e,dry);cow.torso.material.color.copy(col);
    cow.mats.forEach(m=>{if(m!==cow.torso&&m.material.color){} });
    cow.root.rotation.y=t>4.94?-0.5:0;
  }
  drops.forEach(d=>{const [ox,oy,oz,ph]=d.userData.o;const on=t>5.4&&t<9.16;d.visible=on;if(on){const k=((t*0.9+ph)%1);d.position.set(ox*Math.cos(-0.5)-oz*Math.sin(-0.5)*0, oy-k*1.6, oz);
      const c=Math.cos(0.5),s=Math.sin(0.5);d.position.set(ox*c+oz*s,oy-k*1.6,-ox*s+oz*c);d.scale.setScalar(1-k*.5);}});

  // ---- horse ----
  const horseOn=t>=60.96&&t<63.78;horse.root.visible=horseOn;
  if(horseOn){const hx=lerp(-24,-23.2,seg(t,60.96,62.4));horse.root.position.set(hx,-1.15*eseg(t,62.0,63.3),10.0);
    horse.legs.forEach((l,i)=>l.rotation.z=Math.sin(t*8+(i%2?Math.PI:0))*.3*(1-seg(t,62.3,62.8)));horse.root.rotation.z=0.12*eseg(t,62.4,63.2);}

  // ---- camel ----
  const camOn=t>=9.16;camel.root.visible=camOn;
  if(camOn){
    let px=0,pz=0,ry=0,py=0;let walking=false,phase=0;
    // assembly pop-in
    const asm=t<11;camel.mats.forEach((m,i)=>{const k=pop(t,9.2+(i%14)*0.045,.25);m.scale.copy(m.userData.s0||(m.userData.s0=m.scale.clone())).multiplyScalar(asm?Math.max(k,0.001):1);});
    if(t>=26.74&&t<29.0){px=lerp(0,6,eseg(t,26.8,28.8));walking=true;phase=t*7;}
    else if(t>=29.0&&t<53.24){px=6;}
    else if(t>=53.24&&t<71.46){px=-20;pz=10;if(t>=60.96&&t<63.78){px=lerp(-19.5,-17.5,seg(t,60.96,63.7));walking=true;phase=t*7;}if(t>=63.78){px=-19;}}
    else if(t>=71.46&&t<77.62){px=lerp(-6,6.2,eseg(t,71.46,75.3));walking=t<75.2;phase=t*8;}
    else if(t>=77.62){px=5;}
    // sinking (S7)
    if(t>=53.24&&t<60.96){py=-0.85*eseg(t,54.3,55.4)+0.85*eseg(t,57.4,58.6);}
    camel.root.position.set(px,py,pz);camel.root.rotation.y=ry;
    if(walking){walkLegs(camel.legs,phase);camel.body.position.y=0.12+Math.abs(Math.sin(phase))*0.06;camel.body.rotation.z=Math.sin(phase)*0.02;}else{standLegs(camel.legs);camel.body.position.y=0.12+Math.sin(t*2)*0.01;camel.body.rotation.z=0;}
    // hump size
    let hs=1;if(t>=15.7&&t<24.0)hs=lerp(.25,1,eseg(t,21.4,23.6));
    camel.hump.scale.set(1,hs,1);
    // neck pose
    let nz=-0.55,hz=0.55,ny=0,hy=0;
    if(t>=29.0&&t<41.96){const d=eseg(t,29.0,29.9)*(1-eseg(t,41.4,41.9));nz=lerp(-0.55,-1.65,d);hz=lerp(0.55,1.1,d);} // drink
    if(t>=68.8&&t<71.46){const d=eseg(t,69.2,69.8);nz=lerp(-.55,-1.25,d);hz=lerp(.55,1.05,d);}
    if(t>=75.3&&t<77.62){const d=eseg(t,75.3,75.9);ny=-0.9*d;hy=-0.5*d;}
    camel.neck.rotation.set(0,ny,nz);camel.head.rotation.set(0,hy,hz+(t>=76.4&&t<76.7?-0.25*Math.sin((t-76.4)/0.3*Math.PI):0));
    // feet: hoof->pad
    let fp=1;if(t>=53.24&&t<56.6)fp=0;else if(t>=56.6&&t<58.3)fp=eseg(t,56.6,57.4);
    camel.legs.forEach(l=>{const s=lerp(.45,1,fp)*(t>=56.6&&t<58.3?1+0.25*Math.sin(seg(t,56.6,57.1)*Math.PI):1);l.foot.scale.set(s,1,s);l.pad.material.color.copy(lerpC(0x4a2d16,CAM_D,fp));});
    // calluses highlight
    const ch=(t>=66.3&&t<68.8)?0.5+0.5*Math.sin(t*10):0;camel.legs.forEach(l=>l.call.material.color.copy(lerpC(CAM_D,0xff7a3d,ch)));
    // kneel at callus scene
    // nostrils close
    const nc=(t>=46.5&&t<53.24)?eseg(t,46.5,46.9):0;camel.nost.forEach(m=>m.scale.y=lerp(1,0.12,nc)*(m.userData.s0?m.userData.s0.y:1));
    // third eyelid wiper
    let lw=0;if(t>=47.9&&t<53.2){const k=(t-47.9)%0.85;lw=k<0.42?Math.sin(k/0.42*Math.PI):0;}
    camel.lids.forEach(l=>l.scale.x=Math.max(0.001,lw));
    // fat x-ray
    const xr=(t>=18.1&&t<24.4)?Math.min(eseg(t,18.1,18.5),1-eseg(t,24.0,24.4)):0;
    camel.fat.forEach((f,i)=>{f.visible=xr>0.01;const k=eseg(t,21.3+i*0.08,22.9+i*0.08);f.position.lerpVectors(f.userData.a,f.userData.b,k);f.scale.setScalar(xr*(1+0.08*Math.sin(t*6+i)));});
    const heat=(t>=19.6&&t<21.3)?Math.min(eseg(t,19.6,20),1-eseg(t,21.0,21.3)):0;
    [camel.torso].forEach(m=>{m.material.transparent=xr>0;m.material.opacity=lerp(1,0.35,xr);m.userData.hull.visible=xr<0.5;m.material.color.copy(lerpC(CAM_C,0xff6b3d,heat*.55));m.material.depthWrite=xr<0.5;});
    camel.humpM.material.transparent=xr>0;camel.humpM.material.opacity=lerp(1,0.35,xr);camel.humpM.userData.hull.visible=xr<.5;camel.humpM.material.depthWrite=xr<.5;
    // nose drops (recycle)
    ndrops.forEach((d,i)=>{const on=t>=63.9&&t<66.3;d.visible=on;if(on){const k=((t*0.8+i/6)%1);const a=k*Math.PI*2;d.position.set(.85+Math.cos(a)*.13,.0+Math.sin(a)*.07,.2);}});
    // eat cactus
    const bite=t>=69.8;eatCactus.scale.set(.92,.92*(bite?lerp(1,.9,seg(t,69.8,70.3)):1),.92);
  }
  // sand storm particles
  sand.visible=st>0.01;if(sand.visible){const a=sandG.attributes.position.array;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;
    for(let i=0;i<SN;i++){const s=sandSeed[i];const x=((s[0]+t*(0.9+s[3]*0.8))%1)*30-15;a[i*3]=cx-12+x+ (cz-12)*0;a[i*3+1]=cy-6+s[1]*12+Math.sin(t*3+i)*0.2;a[i*3+2]=cz-2-s[2]*14;}
    sandG.attributes.position.needsUpdate=true;sand.material.opacity=st*.9;}
  // puffs: cow dry, sinking, cactus, spit
  puffs.forEach((p,i)=>{p.visible=false;});
  const puffAt=(t0,cx,cy,cz)=>{const k=seg(t,t0,t0+.7);if(k<=0||k>=1)return;puffs.forEach((p,i)=>{const a=i/puffs.length*Math.PI*2;p.visible=true;p.position.set(cx+Math.cos(a)*k*1.6,cy+k*.6+Math.sin(i)*0.2,cz+Math.sin(a)*k*1.2);p.scale.setScalar(1.2*(1-k)+.3);p.material.opacity=1-k;});};
  puffAt(3.95,0,0.4,0);puffAt(54.4,-20,0.3,10);puffAt(62.6,-18.5,0.3,6);

  // camera
  const [cp,cl]=camAt(t);camera.position.set(...cp);
  // follow walking in S9
  camera.lookAt(...cl);
  if(t>=76.48&&t<77.2){const k=1-seg(t,76.48,77.2);camera.position.x+=Math.sin(t*90)*0.08*k;camera.position.y+=Math.cos(t*77)*0.08*k;}
}

// ---------- overlay ----------
const ov=document.getElementById('ov');
const TERMW=[[14.3,15.7],[24.7,25.4],[37.2,38.4],[51.9,53.2],[59.7,60.9],[77.5,78.2],[79.7,80.45],[80.9,82]];
const LABELS=[[3.94,4.6,'CARNE-SECA',360],[14.38,15.74,'TERMOSTATO FLEXÍVEL',330],[24.8,26.74,'CORCOVA',330],[37.26,38.44,'HEMÁCIAS OVAIS',330],[52.06,53.24,'TERCEIRA PÁLPEBRA',330],[59.78,60.96,'PATA ALMOFADADA',330],[77.62,79.4,'PARABÉNS!',330]];
const PILLS=[[6.0,9.1,'50°C',90,460],[7.14,9.1,'SUANDO SEM PARAR',500,600],[12.28,14.3,'SEM SUAR',90,460],[15.74,18.0,'DIAS SEM COMIDA',90,460],[19.7,21.0,'CALOR PRESO',420,560],
 [26.8,28.7,'OÁSIS',600,520],[42.6,45.3,'TEMPESTADE DE AREIA',90,460],[46.04,47.8,'NARINAS FECHAM',90,460],[54.24,55.6,'AFUNDA NA AREIA',90,460],[63.78,66.3,'NARIZ RECICLA ÁGUA',90,460],[66.32,68.8,'CALOS NOS JOELHOS',90,460],[68.8,71.4,'COME CACTO COM ESPINHO',90,460],[72.62,75.3,'DIAS SEM BEBER',90,460]];
const ICONS=[[2.78,3.62,'x',740,420],[25.58,26.74,'x',720,470],[30.86,31.3,'x',465,1440],[36.0,36.64,'v',465,1440],[62.9,63.78,'v',700,520],[62.9,63.78,'x',190,640]];
const FF=[[16.4,17.6],[39.5,41.9],[72.62,75.3]];
const REW=[[4.55,4.94],[31.15,31.52]];
const FLASH=[9.16,26.8,42.0,53.24,63.78,71.46,77.62];

function capHTML(t){let w=null;for(const x of WORDS){if(t>=x[0]-0.02)w=x;else break;}
  if(!w||t>w[1]+0.35)return '';const term=TERMW.some(([a,b])=>w[0]>=a&&w[0]<b);const d=t-w[0];const s=d<0.07?lerp(.8,1.1,d/.07):lerp(1.1,1,clamp((d-.07)/.08));
  return `<div class="cap" style="color:${term?'#FFD43B':'#fff'};transform:scale(${s.toFixed(3)})">${w[2]}</div>`;}
function labelHTML(t){let h='';for(const [a,b,txt,y] of LABELS){if(t<a||t>b)continue;const s=pop(t,a,.25)*(1-seg(t,b-.12,b));const fs=Math.min(118,Math.floor(920/(txt.length*0.66)));
  h+=`<svg class="full" viewBox="0 0 1080 1920" style="transform:scale(${s.toFixed(3)});transform-origin:540px ${y}px"><defs><path id="arc${a}" d="M 60 ${y+60} Q 540 ${y-70} 1020 ${y+60}"/></defs>
  <text font-family="N" font-weight="900" font-size="${fs}" fill="#FFD43B" stroke="#3b2a10" stroke-width="16" paint-order="stroke" stroke-linejoin="round" text-anchor="middle"><textPath href="#arc${a}" startOffset="50%">${txt}</textPath></text></svg>`;}return h;}
function pillHTML(t){let h='';let row=0;for(const [a,b,txt,x,y] of PILLS){if(t<a||t>b)continue;const s=pop(t,a,.2)*(1-seg(t,b-.1,b));h+=`<div class="pill" style="left:${x}px;top:${y}px;transform:scale(${s.toFixed(3)})"><i></i>${txt}</div>`;}return h;}
function iconHTML(t){let h='';for(const [a,b,k,x,y] of ICONS){if(t<a||t>b)continue;const s=pop(t,a,.2)*(1-seg(t,b-.1,b));
  h+=`<div class="ico" style="left:${x}px;top:${y}px;background:${k==='v'?'#2fbf55':'#e63946'};transform:scale(${s.toFixed(3)})">${k==='v'?'✓':'✕'}</div>`;
  if(a===25.58&&k==='x')h+=`<svg class="full" style="transform:scale(${s})"><path d="M560 530 q -55 80 -55 118 a 55 55 0 0 0 110 0 q 0 -38 -55 -118z" fill="#4fb3e8" stroke="#2b2118" stroke-width="6"/></svg>`;}return h;}
function ffHTML(t){let h='';for(const [a,b] of FF)if(t>=a&&t<b)h+=`<svg class="full"><g transform="translate(900,120)" opacity="${(0.6+0.4*Math.round((t*3)%1)).toFixed(2)}"><path d="M0 0 L50 35 L0 70Z M50 0 L100 35 L50 70Z" fill="#fff" stroke="#2b2118" stroke-width="5"/></g></svg>`;
  for(const [a,b] of REW)if(t>=a&&t<b){let lines='';for(let i=0;i<14;i++){const y=((i*140+t*2400)%1920);lines+=`<rect x="0" y="${y}" width="1080" height="${6+i%3*4}" fill="rgba(255,255,255,.35)"/>`;}
   h+=`<svg class="full">${lines}<g transform="translate(70,120)"><path d="M100 0 L50 35 L100 70Z M50 0 L0 35 L50 70Z" fill="#fff" stroke="#2b2118" stroke-width="5"/></g></svg><div class="full" style="background:rgba(80,120,255,.12)"></div>`;}
  return h;}
function stormHTML(t){const st=stormF(t);if(st<.02)return '';const r=rnd(31);let h='<svg class="full" viewBox="0 0 1080 1920" style="opacity:'+(st*.9).toFixed(3)+'">';
  for(let i=0;i<120;i++){const y0=r()*1920,sp=1400+r()*1600,len=40+r()*120,ph=r();const x=((ph*1300+t*sp)%1400)-160;const y=y0+((t*sp*0.18)%200);
    h+='<line x1="'+x+'" y1="'+y+'" x2="'+(x+len)+'" y2="'+(y+len*0.18)+'" stroke="'+(i%3?'#e9bd7a':'#fff1d6')+'" stroke-width="'+(3+i%4*2)+'" stroke-linecap="round" opacity=".8"/>';}
  return h+'</svg><div class="full" style="background:rgba(214,160,90,'+(st*.18).toFixed(3)+')"></div>';}
function flashHTML(t){let o=0;for(const f of FLASH){if(t>=f-0.06&&t<f+0.22)o=Math.max(o,t<f?seg(t,f-.06,f):1-seg(t,f,f+.22));}return o>0?`<div class="full" style="background:#fff;opacity:${o.toFixed(3)}"></div>`:'';}
function cardHTML(t){let h='';
  // thermometer
  if(t>=10.6&&t<15.7){const s=pop(t,10.6,.22)*(1-seg(t,15.55,15.7));const n=nightF(t);const temp=Math.round(lerp(41,34,n));const fill=lerp(0.92,0.45,n);
    h+=`<div class="card" style="left:690px;top:300px;width:300px;height:420px;transform:scale(${s.toFixed(3)})"><svg width="300" height="420"><rect x="120" y="40" width="60" height="260" rx="30" fill="#eee" stroke="#2b2118" stroke-width="6"/><rect x="132" y="${40+260*(1-fill)+12}" width="36" height="${260*fill-12}" rx="18" fill="#e63946"/><circle cx="150" cy="300" r="46" fill="#e63946" stroke="#2b2118" stroke-width="6"/>
    <text x="150" y="395" font-family="N" font-weight="900" font-size="64" text-anchor="middle" fill="#222">${temp}°C</text>${n>.5?'<circle cx="60" cy="70" r="30" fill="#f4f1e0" stroke="#2b2118" stroke-width="5"/><circle cx="75" cy="60" r="26" fill="#fff"/>':'<circle cx="60" cy="70" r="28" fill="#FFD43B" stroke="#2b2118" stroke-width="5"/>'}</svg></div>`;}
  if(t>=39.46&&t<41.9){const s=pop(t,39.46,.22)*(1-seg(t,41.75,41.9));const L=Math.round(lerp(0,100,eseg(t,39.5,41.2))),mi=Math.round(lerp(0,10,eseg(t,39.5,41.2)));
    h+=`<div class="card" style="left:240px;top:330px;width:600px;height:250px;transform:scale(${s.toFixed(3)})"><div style="font-size:120px;line-height:150px;color:#1f8fd6">${L} L</div><div style="font-size:52px;color:#444">em 10 minutos</div></div>`;}
  return h;}
function bloodHTML(t){if(t<29.86||t>=38.6)return '';const o=Math.min(seg(t,29.86,30.15),1-seg(t,38.3,38.6));const sc=lerp(1.4,1,eseg(t,29.86,30.2));
  let s=`<svg class="full" viewBox="0 0 1080 1920" style="opacity:${o.toFixed(3)};transform:scale(${sc.toFixed(3)})"><defs><radialGradient id="bg"><stop offset="0" stop-color="#8f1d24"/><stop offset="1" stop-color="#3a0609"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/>`;
  const pos=[[260,560],[540,480],[820,580],[330,830],[700,820],[200,1080],[540,1020],[880,1070]];
  const r=rnd(4);
  if(t<31.52){ // round cells swelling then burst, rewind un-burst
    let sw=eseg(t,29.9,30.86);let burst=seg(t,30.86,31.15);if(t>=31.15){burst=1-seg(t,31.15,31.45);}
    pos.forEach(([x,y],i)=>{const R=70*(1+0.55*sw);if(burst<0.05){s+=`<circle cx="${x}" cy="${y}" r="${R}" fill="#e63946" stroke="#2b2118" stroke-width="5"/><circle cx="${x}" cy="${y}" r="${R*.45}" fill="#c1121f"/>`;}
      else for(let k=0;k<7;k++){const a=k/7*6.28+i;const d=burst*150;s+=`<circle cx="${x+Math.cos(a)*d}" cy="${y+Math.sin(a)*d}" r="${18*(1-burst*.5)}" fill="#e63946" opacity="${1-burst*.6}"/>`;}});
    for(let i=0;i<22;i++){const x=r()*1080,y=((r()*1300+t*500)%1300)+250;s+=`<circle cx="${x}" cy="${y}" r="10" fill="#7fd3ff" opacity="${seg(t,29.9,30.2)}"/>`;}
  } else {
    const ap=t;const inflate=eseg(t,35.42,36.0);
    pos.forEach(([x,y],i)=>{const k=pop(t,32.3+i*0.12,.25);const wob=Math.sin(t*7+i)*0.06*inflate;
      s+=`<g transform="translate(${x},${y}) rotate(${(i*23)%50-25}) scale(${k.toFixed(3)})"><ellipse rx="${105*(1-0.15*inflate)}" ry="${55*(1+0.7*inflate+wob)}" fill="#e63946" stroke="#2b2118" stroke-width="5"/><ellipse rx="${50}" ry="${18*(1+0.7*inflate)}" fill="#c1121f"/></g>`;});
    for(let i=0;i<22;i++){const x=r()*1080,y=((r()*1300+t*500)%1300)+250;s+=`<circle cx="${x}" cy="${y}" r="10" fill="#7fd3ff" opacity="${seg(t,35.3,35.6)*(1-seg(t,36.6,36.9))}"/>`;}
  }
  s+=`</svg>`;
  s+=`<div class="pill" style="left:90px;top:300px;opacity:${o*(1-seg(t,37.1,37.26))}"><i></i>DENTRO DO SANGUE</div>`;
  return s;}
function spitHTML(t){if(t<76.5||t>77.65)return '';const k=seg(t,76.5,76.62);const drip=seg(t,76.62,77.6);const r=rnd(8);let s=`<svg class="full" viewBox="0 0 1080 1920" style="opacity:${1-seg(t,77.45,77.65)}">`;
  for(let i=0;i<9;i++){const x=150+r()*780,y=300+r()*900,R=(40+r()*90)*k;s+=`<g fill="#eef6e4" stroke="#2b2118" stroke-width="4" opacity=".9"><circle cx="${x}" cy="${y}" r="${R}"/><ellipse cx="${x+R*.2}" cy="${y+R*.9+drip*160}" rx="${R*.22}" ry="${R*.4+drip*80}"/></g>`;}
  return s+`</svg>`;}
function confettiHTML(t){if(t<77.62)return '';const r=rnd(12);let s='<svg class="full" viewBox="0 0 1080 1920">';const cols=['#FFD43B','#e63946','#2fbf55','#4fb3e8','#ff7ad9','#ff9f1c'];
  for(let i=0;i<140;i++){const x0=r()*1080,sp=250+r()*400,d=r()*0.5,rot=r()*360,c=cols[i%6];const tt=t-77.62-d;if(tt<0)continue;const y=-40+tt*sp;const x=x0+Math.sin(tt*3+i)*40;
    s+=`<rect x="-10" y="-5" width="22" height="11" fill="${c}" transform="translate(${x},${y}) rotate(${rot+tt*300})"/>`;}return s+'</svg>';}
function ctaHTML(t){let h='';if(t>=79.5){const s=pop(t,79.5,.25);
  h+=`<svg class="full" viewBox="0 0 1080 1920" style="transform:scale(${s});transform-origin:540px 300px"><defs><path id="ctaarc" d="M 80 360 Q 540 230 1000 360"/></defs><text font-family="N" font-weight="900" font-size="78" fill="#FFD43B" stroke="#3b2a10" stroke-width="16" paint-order="stroke" stroke-linejoin="round" text-anchor="middle"><textPath href="#ctaarc" startOffset="50%">COMENTA “DESERTO”</textPath></text></svg>`;}
  if(t>=80.4){const s=pop(t,80.4,.25);h+=`<div style="position:absolute;left:0;width:1080px;top:1300px;text-align:center;transform:scale(${s})"><span style="display:inline-block;background:#fff;border:5px solid #2b2118;border-radius:30px;padding:10px 40px;font-size:64px;color:#222;box-shadow:0 8px 0 rgba(0,0,0,.2)">ZOOLÂNDIA</span></div>`;}
  return h;}

window.renderAt=(t)=>{
  update(t);renderer.render(scene,camera);
  ov.innerHTML=bloodHTML(t)+cardHTML(t)+labelHTML(t)+pillHTML(t)+iconHTML(t)+ffHTML(t)+stormHTML(t)+spitHTML(t)+confettiHTML(t)+ctaHTML(t)+capHTML(t)+`<div class="wm">@zoolandia</div>`+flashHTML(t);
  return true;};
window.headPos=()=>{camel.root.updateMatrixWorld(true);const v=new THREE.Vector3();camel.head.localToWorld(v.set(0.85,-0.1,0));return v.toArray().map(x=>+x.toFixed(2));};
window.READY=true;
