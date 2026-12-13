import * as THREE from '../../three.module.js';

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const makeMesh=(geo,material,x,y,z,parent)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
export function createWorld(scene){
 const world={colliders:[],interactables:[],enemies:[],portals:[],zone:'Изумрудная долина'};
 scene.background=new THREE.Color(0x91b6bb);scene.fog=new THREE.Fog(0x91b6bb,42,145);
 const hemi=new THREE.HemisphereLight(0xc9e9ed,0x43513d,2.0);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe3b3,2.4);sun.position.set(-25,38,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
 const ground=makeMesh(new THREE.PlaneGeometry(180,180,1,1),mat(0x526c4c),0,0,0,scene);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
 const terrain=new THREE.Mesh(new THREE.PlaneGeometry(180,180,90,90),new THREE.MeshStandardMaterial({color:0x617b55,roughness:1,flatShading:true}));terrain.rotation.x=-Math.PI/2;terrain.position.y=-.04;const p=terrain.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*.12)*.38+Math.cos(y*.1)*.42+Math.sin((x+y)*.06)*.25);}terrain.geometry.computeVertexNormals();scene.add(terrain);ground.visible=false;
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
 return world;
}
export function createHero(scene,classId='warrior'){
 const hero=new THREE.Group();scene.add(hero);const colors={warrior:0x5e718b,mage:0x5c4f8e,ranger:0x47745e};const trim={warrior:0xd5b46c,mage:0x8ed9e8,ranger:0xb5d58d};const armor=mat(colors[classId]||colors.warrior),accent=mat(trim[classId]||trim.warrior),skin=mat(0xd9b391);
 makeMesh(new THREE.CylinderGeometry(.38,.48,1.05,9),armor,0,1.1,0,hero);makeMesh(new THREE.SphereGeometry(.32,12,10),skin,0,1.9,0,hero);makeMesh(new THREE.ConeGeometry(.36,.65,8),accent,0,2.42,0,hero);
 for(const x of [-.48,.48]){makeMesh(new THREE.CylinderGeometry(.13,.16,.85,7),armor,x,1.1,0,hero);makeMesh(new THREE.SphereGeometry(.17,8,8),skin,x,.61,0,hero);}
 makeMesh(new THREE.CylinderGeometry(.16,.18,.75,7),armor,-.2,.35,0,hero);makeMesh(new THREE.CylinderGeometry(.16,.18,.75,7),armor,.2,.35,0,hero);
 const weapon=makeMesh(new THREE.BoxGeometry(.1,1.2,.13),accent,.68,1.2,.1,hero);weapon.rotation.z=-.35;
 hero.userData.weapon=weapon;hero.position.set(0,0,7);return hero;
}
