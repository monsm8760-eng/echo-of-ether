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
 // slimes, harmless until approached
 for(let i=0;i<9;i++){const x=(Math.random()-.5)*48,z=(Math.random()-.5)*48;if(Math.hypot(x,z)<12)continue;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const body=makeMesh(new THREE.SphereGeometry(.72,16,12),new THREE.MeshStandardMaterial({color:i%2?0x64b6a1:0x7795c8,roughness:.45}),0,.65,0,g);body.scale.y=.8;const eyeMat=mat(0x152333);makeMesh(new THREE.SphereGeometry(.09,8,8),eyeMat,-.23,.82,.58,g);makeMesh(new THREE.SphereGeometry(.09,8,8),eyeMat,.23,.82,.58,g);world.enemies.push({name:'Эфирный слизень',group:g,hp:38,maxHp:38,damage:7,x,z,alive:true,attackTimer:0,respawn:0});}
 // ancient gate guardian boss, awakened after the valley quest
 const boss=new THREE.Group();boss.position.set(28,0,-34);scene.add(boss);
 const bossBody=makeMesh(new THREE.SphereGeometry(1.35,16,12),mat(0x465b68),0,1.55,0,boss);bossBody.scale.set(1,1.25,.9);
 makeMesh(new THREE.BoxGeometry(1.7,.45,.8),mat(0x647b83),0,2.25,0,boss);
 makeMesh(new THREE.ConeGeometry(.35,1.1,7),mat(0xb68b55),-.8,3.05,.05,boss).rotation.z=.4;
 makeMesh(new THREE.ConeGeometry(.35,1.1,7),mat(0xb68b55),.8,3.05,.05,boss).rotation.z=-.4;
 const bossEye=mat(0x9be8e4);makeMesh(new THREE.SphereGeometry(.14,8,8),bossEye,-.38,1.9,.92,boss);makeMesh(new THREE.SphereGeometry(.14,8,8),bossEye,.38,1.9,.92,boss);
 boss.visible=false;world.enemies.push({name:'Страж врат',group:boss,hp:260,maxHp:260,damage:16,x:28,z:-34,alive:true,dormant:true,boss:true,attackTimer:1.2,respawn:0});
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
 const palette={
  warrior:{cloth:'#263e58',trim:'#d8b66d',metal:'#647b8d',dark:'#182838',glow:0x9bdde7},
  mage:{cloth:'#493d70',trim:'#8fe0eb',metal:'#6b6791',dark:'#241d40',glow:0xb8a5ff},
  ranger:{cloth:'#345a45',trim:'#b8d68b',metal:'#6b8060',dark:'#20382c',glow:0xb9e7a0}
 }[classId]||{cloth:'#263e58',trim:'#d8b66d',metal:'#647b8d',dark:'#182838',glow:0x9bdde7};
 const cloth=new THREE.MeshStandardMaterial({map:paintedTexture(palette.cloth,palette.trim,'cloth'),roughness:.88});
 const metal=new THREE.MeshStandardMaterial({map:paintedTexture(palette.metal,palette.trim,'metal'),metalness:.62,roughness:.34});
 const leather=new THREE.MeshStandardMaterial({map:paintedTexture(palette.dark,palette.trim,'leather'),roughness:.94});
 const trim=new THREE.MeshStandardMaterial({color:palette.trim,metalness:.55,roughness:.38});
 const skin=mat(0xc99572,.82),dark=mat(0x171b25),glow=new THREE.MeshStandardMaterial({color:palette.glow,emissive:palette.glow,emissiveIntensity:1.15,roughness:.28});
 const part=(geo,m,x,y,z,scale)=>{const o=makeMesh(geo,m,x,y,z,hero);if(scale)o.scale.set(...scale);return o;};
 // boots, greaves and articulated legs
 for(const x of [-.24,.24]){
  part(new THREE.BoxGeometry(.37,.34,.54),leather,x,.2,.11);
  part(new THREE.CylinderGeometry(.17,.2,.58,10),metal,x,.63,0);
  part(new THREE.SphereGeometry(.205,12,10),trim,x,.88,.015,[1,.38,1]);
  part(new THREE.CylinderGeometry(.155,.19,.42,10),cloth,x,1.12,0);
  part(new THREE.BoxGeometry(.34,.09,.38),trim,x,.49,.13);
 }
 // torso, layered cuirass and waist
 part(new THREE.CylinderGeometry(.36,.48,.88,12),cloth,0,1.62,0);
 part(new THREE.CylinderGeometry(.39,.43,.62,12),metal,0,1.67,.035,[1,1,.72]);
 part(new THREE.BoxGeometry(.47,.12,.08),trim,0,1.91,.31);
 part(new THREE.BoxGeometry(.24,.38,.07),trim,0,1.62,.345);
 part(new THREE.BoxGeometry(.76,.2,.52),leather,0,1.19,0);
 part(new THREE.BoxGeometry(.18,.22,.57),trim,0,1.19,.04);
 // shoulder plates, upper arms, bracers and gloves
 for(const side of [-1,1]){
  const x=side*.51;
  part(new THREE.SphereGeometry(.29,12,10),metal,x,2.02,0,[1.12,.78,1]);
  part(new THREE.SphereGeometry(.22,10,8),trim,x,2.08,.06,[1,.24,1]);
  part(new THREE.CylinderGeometry(.14,.17,.48,10),cloth,side*.57,1.62,0);
  part(new THREE.CylinderGeometry(.17,.19,.27,10),metal,side*.61,1.34,.015);
  part(new THREE.BoxGeometry(.25,.17,.24),leather,side*.61,1.16,.04);
  part(new THREE.ConeGeometry(.11,.35,7),trim,side*.67,2.28,.02);
 }
 // neck, face, ears, hair/hood and readable facial features
 part(new THREE.CylinderGeometry(.13,.15,.22,10),skin,0,2.12,0);
 part(new THREE.SphereGeometry(.29,16,14),skin,0,2.39,.015,[.88,1.12,.86]);
 part(new THREE.SphereGeometry(.3,12,10),leather,0,2.58,-.045,[1.02,.58,.96]);
 part(new THREE.BoxGeometry(.42,.12,.16),trim,0,2.55,.18);
 for(const x of [-.105,.105]){part(new THREE.SphereGeometry(.035,8,8),dark,x,2.42,.258);part(new THREE.SphereGeometry(.018,8,8),glow,x,2.425,.285);}
 part(new THREE.BoxGeometry(.09,.035,.025),dark,0,2.32,.265);
 for(const x of [-.29,.29])part(new THREE.SphereGeometry(.075,8,8),skin,x,2.38,0);
 // class silhouette: mantle and back cloth panels
 const cape=part(new THREE.BoxGeometry(.72,.94,.08),cloth,0,1.47,-.31);cape.rotation.x=-.12;
 part(new THREE.ConeGeometry(.22,.42,8),trim,0,2.82,-.02);
 // class weapon, kept distinct from the body
 let weapon;
 if(classId==='mage'){
  weapon=part(new THREE.CylinderGeometry(.045,.065,1.55,9),leather,.72,1.14,.08);weapon.rotation.z=-.12;
  part(new THREE.OctahedronGeometry(.2),glow,.72,1.98,.08);
  part(new THREE.TorusGeometry(.24,.025,6,20),trim,.72,1.98,.08).rotation.x=Math.PI/2;
 }else if(classId==='ranger'){
  weapon=part(new THREE.TorusGeometry(.48,.045,8,24,Math.PI),trim,.72,1.3,-.03);weapon.rotation.z=Math.PI/2;
  part(new THREE.CylinderGeometry(.025,.025,1.15,6),leather,.72,1.3,-.03);
 }else{
  weapon=part(new THREE.BoxGeometry(.095,1.12,.12),metal,.72,1.25,.12);weapon.rotation.z=-.35;
  part(new THREE.BoxGeometry(.22,.12,.18),trim,.72,1.72,.12);
  part(new THREE.BoxGeometry(.12,.22,.17),trim,.72,.68,.12);
  part(new THREE.CylinderGeometry(.045,.045,.52,8),leather,.72,.91,.12);
 }
 hero.userData.weapon=weapon;hero.userData.moving=false;hero.position.set(0,0,7);return hero;
}
