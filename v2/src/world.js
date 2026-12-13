import * as THREE from '../../three.module.js';

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});

function groundTexture(){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#667b4d';ctx.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){const x=Math.random()*512,y=Math.random()*512,r=.4+Math.random()*2.2;ctx.fillStyle=Math.random()>.52?'rgba(181,170,112,.13)':'rgba(24,49,35,.16)';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 for(let i=0;i<150;i++){const x=Math.random()*512,y=Math.random()*512;ctx.strokeStyle='rgba(190,190,130,.13)';ctx.lineWidth=1+Math.random()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.random()*12-6,y+Math.random()*16);ctx.stroke();}
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(8,8);tex.anisotropy=8;return tex;
}

const makeMesh=(geo,material,x,y,z,parent)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
export function createWorld(scene){
 const world={colliders:[],interactables:[],enemies:[],portals:[],zone:'Изумрудная долина'};
 scene.background=new THREE.Color(0x91b6bb);scene.fog=new THREE.Fog(0x91b6bb,42,145);
 const hemi=new THREE.HemisphereLight(0xc9e9ed,0x43513d,2.0);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe3b3,2.4);sun.position.set(-25,38,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
 const ground=makeMesh(new THREE.PlaneGeometry(180,180,1,1),mat(0x526c4c),0,0,0,scene);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
 const terrain=new THREE.Mesh(new THREE.PlaneGeometry(180,180,90,90),new THREE.MeshStandardMaterial({map:groundTexture(),color:0xffffff,roughness:1,flatShading:true}));terrain.rotation.x=-Math.PI/2;terrain.position.y=-.04;const p=terrain.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*.12)*.38+Math.cos(y*.1)*.42+Math.sin((x+y)*.06)*.25);}terrain.geometry.computeVertexNormals();scene.add(terrain);ground.visible=false;
 const water=makeMesh(new THREE.PlaneGeometry(30,180),new THREE.MeshStandardMaterial({color:0x3b9ca9,transparent:true,opacity:.78,roughness:.25,metalness:.1}),-27,.08,0,scene);water.rotation.x=-Math.PI/2;water.rotation.z=.18;
 const rockMat=mat(0x66716d),bark=mat(0x554235),leafA=mat(0x315e4c),leafB=mat(0x47765a),stone=mat(0x777d78),glow= new THREE.MeshStandardMaterial({color:0x64d8dc,emissive:0x1b9aa8,emissiveIntensity:1.8});
 // distant ridges
 for(let i=0;i<19;i++){const a=i/19*Math.PI*2,r=70+Math.random()*12,h=10+Math.random()*18;const m=makeMesh(new THREE.ConeGeometry(9+Math.random()*8,h,5),rockMat,Math.cos(a)*r,h/2-1,Math.sin(a)*r,scene);m.rotation.y=Math.random()*2;}
 // trees and rocks
 for(let i=0;i<115;i++){const x=(Math.random()-.5)*120,z=(Math.random()-.5)*120;if(Math.hypot(x,z)<12||x<-19&&x>-36)continue;const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);makeMesh(new THREE.CylinderGeometry(.22,.42,2.6,7),bark,0,1.3,0,group);for(let j=0;j<3;j++){const crown=makeMesh(new THREE.ConeGeometry(1.35-j*.18,2.7,7),Math.random()>.5?leafA:leafB,0,2.9+j*.75,0,group);crown.rotation.y=j*.7;}if(i%7===0){const b=makeMesh(new THREE.DodecahedronGeometry(.8+Math.random()*.6),rockMat,x,0,z,scene);b.position.y=.55;}}
 // old road
 const road=makeMesh(new THREE.PlaneGeometry(9,92),mat(0x887e68),-2,.025,-12,scene);road.rotation.x=-Math.PI/2;road.rotation.z=-.12;
 // ancient bridge/ruin
 const ruin=new THREE.Group();ruin.position.set(15,0,-24);scene.add(ruin);for(let i=0;i<7;i++){const x=(i-3)*2.2;makeMesh(new THREE.BoxGeometry(1.3,6,1.4),stone,x,3,0,ruin);}makeMesh(new THREE.BoxGeometry(16,.9,1.6),stone,0,6.2,0,ruin);for(let i=0;i<4;i++)makeMesh(new THREE.BoxGeometry(1.6,.5,1.6),mat(0x9b8d70),(i-1.5)*3,6.8,0,ruin);
 // glowing ancient obelisk
 const ob=makeMesh(new THREE.OctahedronGeometry(1.25),glow,8,3,-15,scene);ob.userData.float=true;
 // portal to next region, closed until later
 const portal=new THREE.Group();portal.position.set(34,0,-38);scene.add(portal);const ring=makeMesh(new THREE.TorusGeometry(3.1,.35,12,48),mat(0x8a9caa),0,4,0,portal);ring.rotation.x=Math.PI/2;const inner=makeMesh(new THREE.CircleGeometry(2.7,40),new THREE.MeshBasicMaterial({color:0x247c8e,transparent:true,opacity:.35,side:THREE.DoubleSide}),0,4,0,portal);inner.rotation.x=Math.PI/2;world.portals.push({group:portal,name:'Переход в Затонувший лес',x:34,z:-38});
 // NPC guardian
 const npc=new THREE.Group();npc.position.set(10,0,-8);scene.add(npc);makeMesh(new THREE.CylinderGeometry(.36,.48,1.6,8),mat(0x405b78),0,1,0,npc);makeMesh(new THREE.SphereGeometry(.36,12,10),mat(0xd7b18c),0,2.05,0,npc);makeMesh(new THREE.ConeGeometry(.42,.8,8),mat(0xc6a45f),0,2.72,0,npc);const marker=makeMesh(new THREE.OctahedronGeometry(.22),glow,0,3.25,0,npc);marker.userData.float=true;world.interactables.push({type:'npc',name:'Хранитель Элиан',hint:'Поговорить',x:10,z:-8,object:npc});
 // gatherable ether flowers
 for(let i=0;i<13;i++){const x=(Math.random()-.5)*60,z=(Math.random()-.5)*60;if(Math.hypot(x,z)<10)continue;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);makeMesh(new THREE.CylinderGeometry(.045,.06,.65,5),mat(0x547c53),0,.32,0,g);for(let k=0;k<5;k++){const petal=makeMesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshStandardMaterial({color:0x8de2dc,emissive:0x267f80,emissiveIntensity:.7}),Math.cos(k*1.256)*.2,.7,Math.sin(k*1.256)*.2,g);petal.scale.set(.8,1.1,.7);}world.interactables.push({type:'herb',name:'Лунная трава',hint:'Собрать',x,z,object:g,used:false});}
 for(let i=0;i<8;i++){const x=(Math.random()-.5)*60,z=(Math.random()-.5)*60;if(Math.hypot(x,z)<14)continue;const crystal=makeMesh(new THREE.OctahedronGeometry(.65),glow,x,.75,z,scene);crystal.scale.set(.7,1.8,.7);world.interactables.push({type:'crystal',name:'Кристалл эфира',hint:'Добыть',x,z,object:crystal,used:false});}
 // Ether slimes: translucent jewel bodies, luminous cores, expressive eyes and small crests.
 for(let i=0;i<9;i++){
  const x=(Math.random()-.5)*48,z=(Math.random()-.5)*48;if(Math.hypot(x,z)<12)continue;
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const hue=i%3===0?0x8b9fe0:i%3===1?0x65c9b3:0x9b83d0;
  const slimeMat=new THREE.MeshPhysicalMaterial({color:hue,roughness:.22,metalness:.08,transparent:true,opacity:.88,clearcoat:1,clearcoatRoughness:.12});
  const body=makeMesh(new THREE.SphereGeometry(.72,24,18),slimeMat,0,.62,0,g);body.scale.set(1.05,.82,.92);
  const coreMat=new THREE.MeshStandardMaterial({color:0xc9fff4,emissive:hue,emissiveIntensity:1.15,roughness:.2});
  makeMesh(new THREE.OctahedronGeometry(.22),coreMat,0,.66,.54,g);
  const eyeWhite=mat(0xf7fbff,.3),eyeDark=mat(0x1d2940,.3);
  for(const side of [-1,1]){makeMesh(new THREE.SphereGeometry(.13,12,10),eyeWhite,side*.23,.84,.57,g);makeMesh(new THREE.SphereGeometry(.075,10,8),eyeDark,side*.23,.83,.68,g);}
  makeMesh(new THREE.TorusGeometry(.45,.035,7,24),coreMat,0,.16,0,g).rotation.x=Math.PI/2;
  const crest=makeMesh(new THREE.ConeGeometry(.19,.42,7),coreMat,0,1.29,-.03,g);crest.rotation.z=.12;
  const telegraph=makeMesh(new THREE.TorusGeometry(1.75,.045,7,36),new THREE.MeshBasicMaterial({color:0xff9a83,transparent:true,opacity:.48,depthWrite:false}),0,.055,0,g);telegraph.rotation.x=Math.PI/2;telegraph.visible=false;world.enemies.push({name:'Эфирный слизень',group:g,body,hp:38,maxHp:38,damage:7,x,z,alive:true,attackTimer:.7+Math.random(),attackState:'idle',windup:0,telegraph,respawn:0});
 }
 // Gate guardian: a towering ancient knight with layered stone armor and an exposed ether heart.
 const boss=new THREE.Group();boss.position.set(28,0,-34);scene.add(boss);
 const armor=mat(0x536d78,.48),armorLight=mat(0x8da7a8,.36),darkStone=mat(0x283e4a,.76),bronze=new THREE.MeshStandardMaterial({color:0xc39a5c,metalness:.7,roughness:.3});
 const bossGlow=new THREE.MeshStandardMaterial({color:0x9af5ed,emissive:0x35d5d0,emissiveIntensity:2.1,roughness:.2});
 const body=makeMesh(new THREE.SphereGeometry(1,18,14),darkStone,0,2.1,0,boss);body.scale.set(.86,1.15,.62);
 makeMesh(new THREE.BoxGeometry(1.65,1.05,.48),armor,0,2.22,.02,boss);
 makeMesh(new THREE.BoxGeometry(1.32,.72,.16),armorLight,0,2.25,.29,boss);
 makeMesh(new THREE.OctahedronGeometry(.38),bossGlow,0,2.28,.43,boss);
 makeMesh(new THREE.TorusGeometry(.5,.045,8,32),bronze,0,2.28,.43,boss);
 // Helmet, crest and glowing visor.
 const helmet=makeMesh(new THREE.SphereGeometry(.62,16,12),armorLight,0,3.35,.02,boss);helmet.scale.set(1,.9,.82);
 makeMesh(new THREE.ConeGeometry(.26,.9,7),bronze,0,4.05,-.02,boss);
 makeMesh(new THREE.BoxGeometry(.78,.16,.08),darkStone,0,3.36,.53,boss);
 makeMesh(new THREE.BoxGeometry(.46,.065,.045),bossGlow,0,3.37,.59,boss);
 for(const side of [-1,1]){
  const shoulder=makeMesh(new THREE.DodecahedronGeometry(.58,1),armor,side*1.03,2.83,0,boss);shoulder.scale.set(1.15,.75,1);
  makeMesh(new THREE.ConeGeometry(.22,.72,7),bronze,side*1.28,3.22,.04,boss).rotation.z=side*-.5;
  const arm=makeMesh(new THREE.CylinderGeometry(.23,.3,.92,10),armorLight,side*1.13,2.08,0,boss);arm.rotation.z=side*-.12;
  makeMesh(new THREE.BoxGeometry(.48,.3,.5),darkStone,side*1.13,1.52,.04,boss);
  const leg=makeMesh(new THREE.CylinderGeometry(.24,.3,.88,10),armor,side*.42,.72,0,boss);
  makeMesh(new THREE.BoxGeometry(.58,.34,.8),darkStone,side*.42,.22,.16,boss);
  makeMesh(new THREE.BoxGeometry(.14,.64,.06),bronze,side*1.13,2.09,.29,boss);
 }
 // Rune-lined greaves, back mantle and oversized ceremonial blade.
 for(let i=0;i<3;i++){const rune=makeMesh(new THREE.OctahedronGeometry(.09),bossGlow,(i-1)*.25,1.05,.31,boss);rune.scale.y=1.8;}
 const mantle=makeMesh(new THREE.BoxGeometry(1.3,1.2,.12),darkStone,0,2.0,-.52,boss);mantle.rotation.x=-.14;
 const sword=new THREE.Group();sword.position.set(1.55,1.35,.1);sword.rotation.z=-.22;boss.add(sword);
 makeMesh(new THREE.BoxGeometry(.16,1.85,.13),armorLight,0,.85,0,sword);
 makeMesh(new THREE.ConeGeometry(.15,.55,4),bossGlow,0,2.02,0,sword);
 makeMesh(new THREE.BoxGeometry(.68,.13,.2),bronze,0,.18,0,sword);
 makeMesh(new THREE.CylinderGeometry(.07,.08,.6,8),darkStone,0,-.18,0,sword);
 const aura=makeMesh(new THREE.TorusGeometry(1.65,.055,8,48),bossGlow,0,.08,0,boss);aura.rotation.x=Math.PI/2;
 boss.userData.weapon=sword;const bossTelegraph=makeMesh(new THREE.TorusGeometry(2.85,.065,8,48),new THREE.MeshBasicMaterial({color:0xff745f,transparent:true,opacity:.55,depthWrite:false}),0,.06,0,boss);bossTelegraph.rotation.x=Math.PI/2;bossTelegraph.visible=false;boss.visible=false;world.enemies.push({name:'Страж врат',group:boss,hp:260,maxHp:260,damage:16,x:28,z:-34,alive:true,dormant:true,boss:true,attackTimer:1.2,attackState:'idle',windup:0,telegraph:bossTelegraph,respawn:0});
 // grass flecks
 const grassMat=mat(0x78935d);for(let i=0;i<280;i++){const x=(Math.random()-.5)*130,z=(Math.random()-.5)*130;if(Math.hypot(x,z)<10)continue;const h=.25+Math.random()*.45;const blade=makeMesh(new THREE.ConeGeometry(.045,h,4),grassMat,x,h/2,z,scene);blade.rotation.z=(Math.random()-.5)*.3;}
 // Distant sanctuary skyline: layered towers, luminous windows and roof silhouettes.
 const ivory=mat(0xc9c9b3),roof=mat(0x456b78),windowGlow=new THREE.MeshStandardMaterial({color:0xffd98b,emissive:0xd98b38,emissiveIntensity:1.05}),blueGlow=new THREE.MeshStandardMaterial({color:0x9de8e8,emissive:0x3aa9b0,emissiveIntensity:1.25});
 const sanctuary=new THREE.Group();sanctuary.position.set(-34,0,-53);scene.add(sanctuary);
 for(let i=0;i<9;i++){
  const a=i/9*Math.PI*2,rad=9+(i%3)*3,x=Math.cos(a)*rad,z=Math.sin(a)*rad;
  const h=7+(i%4)*2.5,w=2.3+(i%2)*.7;
  makeMesh(new THREE.BoxGeometry(w,h,w),ivory,x,h/2,z,sanctuary);
  makeMesh(new THREE.ConeGeometry(w*.83,2.7,6),roof,x,h+1.25,z,sanctuary);
  for(let y=2;y<h-1;y+=2.6){const win=makeMesh(new THREE.BoxGeometry(.13,.72,.035),windowGlow,x,y,z+w/2+.025,sanctuary);win.castShadow=false;}
  makeMesh(new THREE.BoxGeometry(w*1.35,.35,w*1.35),stone,x,h+.12,z,sanctuary);
 }
 // The world-tree landmark rises behind the distant city.
 const tree=new THREE.Group();tree.position.set(-34,0,-70);scene.add(tree);
 const trunk=makeMesh(new THREE.CylinderGeometry(1.05,2.15,25,12),bark,0,12.5,0,tree);trunk.rotation.z=-.08;
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2,branch=makeMesh(new THREE.CylinderGeometry(.22,.62,9,8),bark,Math.cos(a)*2.2,17+Math.sin(i*2)*2,Math.sin(a)*2,tree);branch.rotation.z=Math.cos(a)*-.72;branch.rotation.x=Math.sin(a)*.72;}
 const canopyMat=new THREE.MeshStandardMaterial({color:0x4f967d,roughness:.88,emissive:0x123c39,emissiveIntensity:.28});
 for(let i=0;i<16;i++){const a=i*2.399,r=2.2+(i%4)*1.15;const crown=makeMesh(new THREE.IcosahedronGeometry(3.2+(i%3)*.65,1),canopyMat,Math.cos(a)*r,20+(i%4)*2.5,Math.sin(a)*r,tree);crown.scale.y=.8;}
 const heart=makeMesh(new THREE.OctahedronGeometry(1.1),blueGlow,0,25.5,0,tree);heart.userData.float=true;
 // Floating islets frame the skyline and make the valley feel part of a larger realm.
 for(let i=0;i<4;i++){const x=-48+i*18,z=-43-(i%2)*17,y=19+(i%3)*4;const island=new THREE.Group();island.position.set(x,y,z);scene.add(island);
  const rock=makeMesh(new THREE.DodecahedronGeometry(5.2,1),rockMat,0,0,0,island);rock.scale.set(1.45,.62,1.05);
  makeMesh(new THREE.CylinderGeometry(0,.65,4.5,7),rockMat,0,-3.1,0,island);
  const top=makeMesh(new THREE.SphereGeometry(3.5,10,8),leafB,0,1.25,0,island);top.scale.set(1.3,.28,1);
  for(let j=0;j<3;j++){const crystal=makeMesh(new THREE.OctahedronGeometry(.42),blueGlow,(j-1)*1.4,2.1,Math.sin(j*2)*1.1,island);crystal.scale.y=1.8;}
 }
 // A ceremonial approach: stone lamps and a broad stairway toward the sanctuary.
 for(let i=0;i<8;i++){const z=-18-i*3.1,x=-4.5+(i%2)*9;const plinth=makeMesh(new THREE.BoxGeometry(.8,1.5,.8),stone,x,.75,z,scene);makeMesh(new THREE.SphereGeometry(.24,10,8),windowGlow,x,1.65,z,scene);plinth.rotation.y=(i%2)*.12;}
 // Soft luminous motes around the ancient tree.
 const moteMat=new THREE.MeshBasicMaterial({color:0xb8f4e8,transparent:true,opacity:.72});
 for(let i=0;i<42;i++){const mote=makeMesh(new THREE.OctahedronGeometry(.07+Math.random()*.09),moteMat,-34+(Math.random()-.5)*24,3+Math.random()*23,-68+(Math.random()-.5)*24,scene);mote.castShadow=false;}
 return world;
}
function paintedTexture(base, accent, kind='cloth'){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
 for(let i=0;i<850;i++){const x=Math.random()*256,y=Math.random()*256,a=.025+Math.random()*.09;ctx.fillStyle='rgba(255,255,255,'+a+')';ctx.fillRect(x,y,1+Math.random()*3,1+Math.random()*3);}
 if(kind==='metal'){
  for(let y=8;y<256;y+=24){ctx.strokeStyle='rgba(255,255,255,.10)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();}
  ctx.strokeStyle=accent;ctx.lineWidth=5;ctx.strokeRect(9,9,238,238);
 }else if(kind==='cloth'){
  for(let x=0;x<256;x+=12){ctx.strokeStyle='rgba(0,0,0,.12)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke();}
  ctx.fillStyle=accent;ctx.globalAlpha=.55;for(let y=24;y<256;y+=48){ctx.beginPath();ctx.moveTo(128,y);ctx.lineTo(146,y+14);ctx.lineTo(128,y+28);ctx.lineTo(110,y+14);ctx.closePath();ctx.fill();}ctx.globalAlpha=1;
 }else{
  for(let y=0;y<256;y+=8){ctx.strokeStyle='rgba(0,0,0,.12)';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();}
 }
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function createHero(scene,classId='warrior'){
 const hero=new THREE.Group();scene.add(hero);
 const palettes={
  warrior:{cloth:0x263e58,trim:0xe6c47b,metal:0x7892a6,dark:0x172b3b,hair:0x243b52,skin:0xf0c4a4,eye:0x83e2ee,glow:0x65dce8},
  mage:{cloth:0x493d70,trim:0xa8e9f1,metal:0x7771a9,dark:0x241d40,hair:0x29233f,skin:0xf2c9b5,eye:0xbba7ff,glow:0xb8a5ff},
  ranger:{cloth:0x345a45,trim:0xc9e59a,metal:0x80936d,dark:0x20382c,hair:0x60452f,skin:0xeac09b,eye:0xb9e7a0,glow:0x9fe5a9}
 };
 const p=palettes[classId]||palettes.warrior;
 const cloth=new THREE.MeshStandardMaterial({color:p.cloth,roughness:.82});
 const leather=new THREE.MeshStandardMaterial({color:p.dark,roughness:.9});
 const metal=new THREE.MeshStandardMaterial({color:p.metal,metalness:.68,roughness:.3});
 const gold=new THREE.MeshStandardMaterial({color:p.trim,metalness:.72,roughness:.25});
 const skin=new THREE.MeshStandardMaterial({color:p.skin,roughness:.78});
 const hair=new THREE.MeshStandardMaterial({color:p.hair,roughness:.72});
 const hairLight=new THREE.MeshStandardMaterial({color:new THREE.Color(p.hair).multiplyScalar(1.3),roughness:.68});
 const eyeWhite=new THREE.MeshStandardMaterial({color:0xfff4e8,roughness:.28});
 const iris=new THREE.MeshStandardMaterial({color:p.eye,emissive:p.eye,emissiveIntensity:.3,roughness:.2});
 const glow=new THREE.MeshStandardMaterial({color:p.glow,emissive:p.glow,emissiveIntensity:1.35,roughness:.22});
 const dark=mat(0x20202a,.55);
 const add=(parent,geo,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const sphere=(parent,material,x,y,z,sx,sy,sz)=>add(parent,new THREE.SphereGeometry(1,20,16),material,x,y,z,sx,sy,sz);
 // Body silhouette: compact anime proportions, layered clothing and visible waist.
 const pelvis=new THREE.Group();pelvis.position.y=1.18;hero.add(pelvis);
 sphere(pelvis,leather,0,0,0,.39,.27,.29);
 const torso=new THREE.Group();torso.position.y=1.38;hero.add(torso);
 sphere(torso,cloth,0,.05,0,.43,.58,.29);
 sphere(torso,metal,0,.11,.08,.42,.42,.27);
 add(torso,new THREE.BoxGeometry(.52,.12,.08),gold,0,.38,.28);
 add(torso,new THREE.BoxGeometry(.22,.42,.055),gold,0,.05,.337);
 add(torso,new THREE.BoxGeometry(.8,.17,.48),leather,0,-.43,0);
 add(torso,new THREE.BoxGeometry(.18,.22,.52),gold,0,-.43,.04);
 // Layered shoulder pauldrons and decorative engraved plates.
 for(const side of [-1,1]){
  sphere(torso,metal,side*.48,.42,0,.28,.23,.3);
  sphere(torso,gold,side*.48,.48,.12,.2,.08,.22);
  add(torso,new THREE.ConeGeometry(.12,.34,7),gold,side*.57,.66,0);
  add(torso,new THREE.BoxGeometry(.15,.32,.035),gold,side*.48,.14,.27);
 }
 // Neck and expressive anime face.
 add(hero,new THREE.CylinderGeometry(.13,.15,.22,12),skin,0,2.02,0);
 const head=new THREE.Group();head.position.set(0,2.38,.02);hero.add(head);
 sphere(head,skin,0,0,0,.36,.43,.32);
 for(const side of [-1,1]){
  sphere(head,eyeWhite,side*.145,-.015,.275,.105,.13,.055);
  sphere(head,iris,side*.145,-.025,.322,.058,.086,.025);
  sphere(head,dark,side*.145,-.025,.343,.025,.052,.012);
  sphere(head,eyeWhite,side*.13,.012,.357,.018,.025,.009);
  const brow=add(head,new THREE.BoxGeometry(.14,.025,.025),hair,side*.145,.15,.29);brow.rotation.z=side*-.12;
  sphere(head,skin,side*.355,-.03,0,.065,.09,.08);
 }
 add(head,new THREE.BoxGeometry(.09,.018,.025),dark,0,-.19,.314);
 // Hair cap, side locks and layered swept bangs; class-specific silhouette.
 sphere(head,hair,0,.25,-.035,.39,.25,.35);
 for(let i=0;i<5;i++){
  const x=(i-2)*.13;
  const bang=add(head,new THREE.ConeGeometry(.13,.42,7),i%2?hair:hairLight,x,.16,.28,.8,1,.65);
  bang.rotation.x=-.24;bang.rotation.z=(i-2)*-.19;
 }
 for(const side of [-1,1]){
  const lock=add(head,new THREE.ConeGeometry(.105,.57,8),hair,side*.31,-.08,.04,.9,1,.9);
  lock.rotation.z=side*-.18;
 }
 if(classId==='mage'){
  const hood=add(head,new THREE.ConeGeometry(.48,.62,8),cloth,0,.43,-.04,1,1,.9);hood.rotation.x=.12;
  add(head,new THREE.TorusGeometry(.36,.035,8,24),gold,0,.19,.02).rotation.x=Math.PI/2;
 }else if(classId==='ranger'){
  const circlet=add(head,new THREE.TorusGeometry(.31,.035,8,24),gold,0,.2,.02);circlet.rotation.x=Math.PI/2;
  add(head,new THREE.ConeGeometry(.09,.32,7),gold,0,.43,.02);
 }
 // Articulated arm and leg pivots for a readable locomotion cycle.
 const limbs={};
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.48,1.8,0);hero.add(arm);limbs[side<0?'leftArm':'rightArm']=arm;
  add(arm,new THREE.CapsuleGeometry(.14,.35,4,8),cloth,0,-.22,0);
  sphere(arm,metal,0,-.43,.015,.17,.15,.17);
  add(arm,new THREE.CapsuleGeometry(.115,.28,4,8),leather,0,-.64,.015);
  sphere(arm,skin,0,-.82,.05,.13,.13,.13);
  add(arm,new THREE.BoxGeometry(.22,.08,.22),gold,0,-.49,.02);
  const leg=new THREE.Group();leg.position.set(side*.22,1.15,0);hero.add(leg);limbs[side<0?'leftLeg':'rightLeg']=leg;
  add(leg,new THREE.CapsuleGeometry(.17,.39,4,9),cloth,0,-.24,0);
  add(leg,new THREE.CylinderGeometry(.18,.2,.34,10),metal,0,-.52,.015);
  add(leg,new THREE.BoxGeometry(.36,.23,.48),leather,0,-.76,.11);
  add(leg,new THREE.BoxGeometry(.37,.07,.5),gold,0,-.64,.16);
 }
 // Flowing split cape and waist ribbons.
 const cape=new THREE.Group();cape.position.set(0,1.72,-.28);hero.add(cape);
 const capeMesh=add(cape,new THREE.BufferGeometry(),cloth,0,0,0);
 const capeShape=new THREE.Shape();capeShape.moveTo(-.32,.35);capeShape.quadraticCurveTo(0,.5,.32,.35);capeShape.lineTo(.43,-1.02);capeShape.quadraticCurveTo(.12,-.9,0,-1.2);capeShape.quadraticCurveTo(-.12,-.9,-.43,-1.02);capeShape.closePath();
 const capeGeo=new THREE.ShapeGeometry(capeShape,8);capeGeo.computeVertexNormals();capeMesh.geometry.dispose();capeMesh.geometry=capeGeo;capeMesh.position.z=0;capeMesh.material=cloth;capeMesh.castShadow=true;
 const capeTrim=add(cape,new THREE.BoxGeometry(.05,1.28,.025),gold,0,-.28,.018);
 for(const side of [-1,1]){const ribbon=add(pelvis,new THREE.BoxGeometry(.16,.68,.045),cloth,side*.26,-.46,-.19);ribbon.rotation.z=side*.16;add(pelvis,new THREE.BoxGeometry(.17,.05,.055),gold,side*.26,-.15,-.16);}
 // Class weapon attached to the right hand, with a bright signature element.
 const hand=limbs.rightArm;let weapon;
 if(classId==='mage'){
  weapon=add(hand,new THREE.CylinderGeometry(.035,.055,1.45,10),leather,.04,-1.06,.02);weapon.rotation.z=-.12;
  add(hand,new THREE.OctahedronGeometry(.2),glow,.04,-.24,.02);
  const halo=add(hand,new THREE.TorusGeometry(.25,.025,8,24),gold,.04,-.24,.02);halo.rotation.x=Math.PI/2;
 }else if(classId==='ranger'){
  weapon=add(hand,new THREE.TorusGeometry(.42,.045,9,28,Math.PI),gold,.03,-.88,-.02);weapon.rotation.z=Math.PI/2;
  add(hand,new THREE.CylinderGeometry(.025,.025,1.02,8),leather,.03,-.88,-.02);
  for(const side of [-1,1])add(hand,new THREE.ConeGeometry(.055,.2,7),gold,side*.39,-.88,-.02);
 }else{
  weapon=add(hand,new THREE.BoxGeometry(.085,1.08,.12),metal,.04,-1.03,.02);weapon.rotation.z=-.3;
  add(hand,new THREE.BoxGeometry(.25,.11,.18),gold,.04,-.51,.02);
  add(hand,new THREE.BoxGeometry(.12,.18,.16),gold,.04,-1.53,.02);
  add(hand,new THREE.CylinderGeometry(.045,.045,.45,9),leather,.04,-1.28,.02);
  add(hand,new THREE.OctahedronGeometry(.12),glow,.04,-.51,.13);
 }
 // Shoulder emblem and floating class crystal.
 add(torso,new THREE.OctahedronGeometry(.12),glow,0,.1,.37);
 const halo=add(hero,new THREE.TorusGeometry(.55,.018,6,40),glow,0,2.39,0);halo.rotation.x=Math.PI/2;halo.visible=false;
 hero.userData.weapon=weapon;hero.userData.limbs=limbs;hero.userData.cape=cape;hero.userData.head=head;hero.userData.animTime=0;hero.userData.moving=false;
 hero.position.set(0,0,7);return hero;
}
