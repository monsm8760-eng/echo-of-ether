import * as THREE from '../../three.module.js';
import {createWorld,createHero} from './world.js';

const CLASSES={warrior:{name:'Страж',hp:140,mp:45,damage:17,def:7},mage:{name:'Маг',hp:90,mp:110,damage:23,def:2},ranger:{name:'Следопыт',hp:110,mp:70,damage:19,def:4}};
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function createFairy(scene){
 const group=new THREE.Group();
 const glow=new THREE.MeshStandardMaterial({color:0xb8fff0,emissive:0x42cbbd,emissiveIntensity:1.8,roughness:.22});
 const petalMat=new THREE.MeshStandardMaterial({color:0xe6b9ff,emissive:0x7145a0,emissiveIntensity:.55,roughness:.35});
 const bodyMat=new THREE.MeshStandardMaterial({color:0xf2e5ce,roughness:.6});
 const wingMat=new THREE.MeshStandardMaterial({color:0x9be8f0,transparent:true,opacity:.58,emissive:0x2d9eae,emissiveIntensity:.5,side:THREE.DoubleSide});
 const body=new THREE.Mesh(new THREE.SphereGeometry(.16,14,12),bodyMat);body.scale.set(.78,1.35,.72);body.position.y=.12;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),bodyMat);head.position.y=.38;group.add(head);
 const eyesMat=new THREE.MeshBasicMaterial({color:0x273b54});
 for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),eyesMat);eye.position.set(s*.065,.39,.145);group.add(eye);}
 const core=new THREE.Mesh(new THREE.OctahedronGeometry(.105),glow);core.position.set(0,.1,.15);group.add(core);
 const petals=[],wings=[];
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),petalMat);p.scale.set(.72,1.5,.65);p.position.set(Math.cos(a)*.2,.62+Math.sin(a)*.055,Math.sin(a)*.2);p.rotation.z=-Math.cos(a)*.55;group.add(p);petals.push(p);}
 for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.SphereGeometry(.19,12,10),wingMat);w.scale.set(1.05,.12,1.85);w.position.set(s*.2,.2,-.12);w.rotation.y=s*.3;group.add(w);wings.push(w);}
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.3,.018,6,28),glow);halo.position.y=.76;halo.rotation.x=Math.PI/2;group.add(halo);
 group.userData={wings,petals,phase:0,halo};scene.add(group);return group;
}

export class Game{
 constructor(canvas){
  this.canvas=canvas;this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,250);
  this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.world=createWorld(this.scene);this.state=this.load();const savedBoss=this.world.enemies.find(e=>e.boss);if(savedBoss&&this.state.quest>=3&&this.state.quest<4){savedBoss.dormant=false;savedBoss.group.visible=true;}this.classId=this.state.classId||'warrior';this.hero=createHero(this.scene,this.classId);this.fairy=createFairy(this.scene);this.fairyCooldown=0;this.hero.position.set(this.state.x||0,0,this.state.z||7);
  this.stats={...CLASSES[this.classId]};this.state.hp=clamp(this.state.hp??this.stats.hp,1,this.stats.hp);this.state.mp=clamp(this.state.mp??this.stats.mp,0,this.stats.mp);
  this.keys={};this.move={x:0,z:0};this.yaw=0;this.pitch=.22;this.last=performance.now();this.attackCd=0;this.hitCooldown=0;this.skillCd=0;this.dodgeTime=0;this.toastTimer=0;this.effects=[];this.near=null;this.dialogueStep=0;this.panel=null;this.drag=null;this.running=true;
  this.bind();this.renderHUD();this.updateQuest();this.animate=this.animate.bind(this);requestAnimationFrame(this.animate);
 }
 load(){try{return JSON.parse(localStorage.getItem('echoEtherRebirthSave'))||{level:1,xp:0,gold:25,inventory:{},kills:0,quest:0};}catch{return {level:1,xp:0,gold:25,inventory:{},kills:0,quest:0};}}
 save(){this.state.x=this.hero.position.x;this.state.z=this.hero.position.z;this.state.classId=this.classId;try{localStorage.setItem('echoEtherRebirthSave',JSON.stringify(this.state));}catch(error){this.toast('Автосохранение недоступно в этом режиме браузера');}}
 bind(){
  addEventListener('resize',()=>{this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix();this.renderer.setSize(innerWidth,innerHeight);});
  this.renderer.setSize(innerWidth,innerHeight);
  addEventListener('keydown',e=>{this.keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyE')this.interact();if(e.code==='KeyF')this.useFairy();if(e.code==='Space'&&!e.repeat)this.attack();if(e.code==='ShiftLeft')this.dodge();});
  addEventListener('keyup',e=>this.keys[e.code]=false);
  this.canvas.addEventListener('pointerdown',e=>{this.drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};this.canvas.setPointerCapture(e.pointerId);});
  this.canvas.addEventListener('pointermove',e=>{if(this.drag){const dx=e.clientX-this.drag.x,dy=e.clientY-this.drag.y;if(Math.hypot(e.clientX-this.drag.startX,e.clientY-this.drag.startY)>7)this.drag.moved=true;this.yaw-=dx*.006;this.pitch=clamp(this.pitch+dy*.002,-.05,.6);this.drag.x=e.clientX;this.drag.y=e.clientY;}});
  this.canvas.addEventListener('pointerup',()=>{if(this.drag&&!this.drag.moved)this.attack();this.drag=null;});
  $('attack-btn').onclick=()=>this.attack();$('skill-btn').onclick=()=>this.skill();$('dodge-btn').onclick=()=>this.dodge();$('interact-btn').onclick=()=>this.interact();
  document.querySelectorAll('.quick-menu button').forEach(b=>b.onclick=()=>this.openPanel(b.dataset.panel));
  $('panel-close').onclick=()=>{$('panel').classList.add('hidden');this.panel=null;};
  document.querySelectorAll('.class-option').forEach(b=>b.onclick=()=>{document.querySelectorAll('.class-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');this.pendingClass=b.dataset.class;});
  $('start-game').onclick=()=>{if(this.pendingClass){this.classId=this.pendingClass;this.stats={...CLASSES[this.classId]};this.state.hp=this.stats.hp;this.state.mp=this.stats.mp;this.state.classId=this.classId;this.hero.parent.remove(this.hero);this.hero=createHero(this.scene,this.classId);} $('class-screen').classList.add('hidden');this.renderHUD();this.save();};
  this.setupJoystick();
  if(this.state.classId){$('class-screen').classList.add('hidden');}
  this.camera.position.set(0,7,15);
 }
 setupJoystick(){
  const base=$('joystick'),stick=$('stick');let active=null;
  base.addEventListener('pointerdown',e=>{active=e.pointerId;base.setPointerCapture(active);this.joyMove(e);});
  base.addEventListener('pointermove',e=>{if(e.pointerId===active)this.joyMove(e);});
  const end=e=>{if(e.pointerId===active){active=null;this.move.x=0;this.move.z=0;stick.style.transform='translate(0px,0px)';}};
  base.addEventListener('pointerup',end);base.addEventListener('pointercancel',end);
 }
 joyMove(e){const r=$('joystick').getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),scale=Math.min(1,42/(len||1));$('stick').style.transform=`translate(${dx*scale}px,${dy*scale}px)`;this.move.x=dx/48;this.move.z=-dy/48;}
 input(){let x=this.move.x,z=this.move.z;if(this.keys.KeyA||this.keys.ArrowLeft)x-=1;if(this.keys.KeyD||this.keys.ArrowRight)x+=1;if(this.keys.KeyW||this.keys.ArrowUp)z+=1;if(this.keys.KeyS||this.keys.ArrowDown)z-=1;const l=Math.hypot(x,z);return l>1?{x:x/l,z:z/l}:{x,z};}
 moveHero(dt){
  const v=this.input(),moving=Math.hypot(v.x,v.z)>.08;this.hero.userData.moving=moving;
  if(moving){const forward=new THREE.Vector3(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),right=new THREE.Vector3(Math.cos(this.yaw),0,-Math.sin(this.yaw));const dir=forward.multiplyScalar(v.z).add(right.multiplyScalar(v.x)).normalize();const speed=this.dodgeTime>0?13:6.4;this.hero.position.addScaledVector(dir,speed*dt);this.hero.rotation.y=Math.atan2(dir.x,dir.z);}
  const pose=this.hero.userData,limbs=pose.limbs;
  if(limbs){pose.animTime+=dt* (moving?9:2.2);const swing=moving?Math.sin(pose.animTime)*.52:Math.sin(pose.animTime)*.025;
   limbs.leftLeg.rotation.x=swing;limbs.rightLeg.rotation.x=-swing;
   limbs.leftArm.rotation.x=-swing*.72;limbs.rightArm.rotation.x=swing*.72;
   pose.cape.rotation.x=Math.sin(pose.animTime*.55)*.055+(moving?.09:0);
   pose.head.rotation.y=Math.sin(pose.animTime*.35)*.035;
   this.hero.position.y=moving?Math.abs(Math.sin(pose.animTime*2))*.035:Math.sin(pose.animTime)*.012;
  }
  this.hero.position.x=clamp(this.hero.position.x,-78,78);this.hero.position.z=clamp(this.hero.position.z,-78,78);
  if(this.dodgeTime>0)this.dodgeTime-=dt;
 }
 nearest(){
  let found=null,best=3.5;const p=this.hero.position;
  for(const item of this.world.interactables){if(item.used)continue;const d=Math.hypot(p.x-item.x,p.z-item.z);if(d<best){best=d;found=item;}}
  for(const portal of this.world.portals){const d=Math.hypot(p.x-portal.x,p.z-portal.z);if(d<best){best=d;found={...portal,type:'portal',hint:'Осмотреть',name:portal.name};}}
  return found;
 }
 interact(){
  if(!this.near){this.toast('Подойди ближе к объекту');return;}
  const o=this.near;
  if(o.type==='npc'){
   if(this.state.quest===0){this.state.quest=1;this.state.questKills=0;this.toast('Элиан: Долину захватили эфирные слизни. Одолей трёх, и я открою путь к Стражу врат.');}
   else if(this.state.quest===1){this.toast('Элиан: Осталось победить ещё '+Math.max(0,3-(this.state.questKills||0))+' слизней.');}
   else if(this.state.quest===2){this.state.quest=3;this.state.gold+=80;this.gainXP(120);const boss=this.world.enemies.find(e=>e.boss);if(boss){boss.dormant=false;boss.group.visible=true;}this.toast('Задание выполнено! +80 ◈, +120 опыта. Страж врат пробудился!');}
   else if(this.state.quest===3){this.toast('Элиан: Страж охраняет врата на востоке руин. Победи его!');}
   else if(this.state.quest===4){this.state.quest=5;this.state.gold+=150;this.gainXP(250);this.toast('Долина спасена! +150 ◈, +250 опыта. Врата открыты.');}
   else this.toast('Элиан: Ты вернул надежду Изумрудной долине. Впереди ждут новые земли.');
   this.updateQuest();this.renderHUD();
  }else if(o.type==='herb'||o.type==='crystal'){
   o.used=true;o.object.visible=false;const key=o.type==='herb'?'Лунная трава':'Кристалл эфира';this.state.inventory[key]=(this.state.inventory[key]||0)+1;this.toast('Получено: '+key);this.renderHUD();this.save();
  }else if(o.type==='portal'){this.toast('Врата запечатаны. Продолжение откроется после восстановления долины.');}
 }
 spawnCombatEffect(target,color=0x9debf0,power=1){
  const group=new THREE.Group();group.position.copy(target);group.position.y+=.75;this.scene.add(group);
  const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.72*power,.045*power,7,32),material);ring.rotation.x=Math.PI/2;group.add(ring);
  const shards=[];
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.09*power),material);mesh.position.set(Math.cos(a)*.35*power,.05,Math.sin(a)*.35*power);group.add(mesh);shards.push({mesh,vx:Math.cos(a)*(2+Math.random())*power,vy:(1+Math.random()*2)*power,vz:Math.sin(a)*(2+Math.random())*power});}
  this.effects.push({group,ring,shards,life:.34,max:.34});
 }
 updateEffects(dt){
  for(let i=this.effects.length-1;i>=0;i--){const fx=this.effects[i];fx.life-=dt;const k=Math.max(0,fx.life/fx.max);fx.ring.scale.setScalar(1+(1-k)*1.8);fx.ring.material.opacity=k;
   for(const p of fx.shards){p.mesh.position.x+=p.vx*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.z+=p.vz*dt;p.vy-=8*dt;p.mesh.rotation.x+=dt*8;p.mesh.rotation.y+=dt*6;}
   if(fx.life<=0){this.scene.remove(fx.group);fx.ring.geometry.dispose();fx.ring.material.dispose();for(const p of fx.shards)p.mesh.geometry.dispose();this.effects.splice(i,1);}
  }
 }
 attack(){
  if(this.attackCd>0)return;this.attackCd=.52;const target=this.closestEnemy(3.8);this.hero.userData.weapon.rotation.x=-.9;setTimeout(()=>{if(this.hero?.userData.weapon)this.hero.userData.weapon.rotation.x=0;},150);
  if(target){const dmg=this.stats.damage+(this.classId==='warrior'?4:0);target.hp-=dmg;this.spawnCombatEffect(target.group.position,0xb7f3f0,1);const dx=target.group.position.x-this.hero.position.x,dz=target.group.position.z-this.hero.position.z,dist=Math.hypot(dx,dz)||1;target.group.position.x+=dx/dist*.42;target.group.position.z+=dz/dist*.42;this.floatText('-'+dmg,target.group.position);if(target.hp<=0)this.kill(target);}
 }
 closestEnemy(range){let t=null,d0=range;for(const e of this.world.enemies){if(!e.alive||e.dormant)continue;const d=Math.hypot(e.group.position.x-this.hero.position.x,e.group.position.z-this.hero.position.z);if(d<d0){d0=d;t=e;}}return t;}
 skill(){
  if(this.skillCd>0||this.state.mp<18){this.toast('Недостаточно эфира или умение перезаряжается');return;}this.skillCd=4.5;this.state.mp-=18;const target=this.closestEnemy(8);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.2,.085,8,40),new THREE.MeshBasicMaterial({color:0x8de5ee,transparent:true,opacity:.9}));ring.rotation.x=Math.PI/2;ring.position.copy(this.hero.position);ring.position.y=.12;this.scene.add(ring);this.effects.push({group:ring,ring,shards:[],life:.5,max:.5});
  if(target){const dmg=this.stats.damage*1.8;target.hp-=dmg;this.spawnCombatEffect(target.group.position,0x9c9bff,1.7);this.floatText('-'+Math.round(dmg),target.group.position);if(target.hp<=0)this.kill(target);}this.renderHUD();
 }
 dodge(){if(this.dodgeTime>0)return;this.dodgeTime=.24;this.toast('Рывок');}
 kill(e){e.alive=false;e.group.visible=false;e.respawn=e.boss?0:12;this.state.gold+=e.boss?50:5;this.gainXP(e.boss?160:22);this.state.kills++;if(e.boss){this.state.inventory['Ядро врат']=(this.state.inventory['Ядро врат']||0)+1;if(this.state.quest===3)this.state.quest=4;this.toast('Страж врат повержен! +160 опыта · +50 ◈ · Ядро врат');}else{if(this.state.quest===1){this.state.questKills=(this.state.questKills||0)+1;if(this.state.questKills>=3)this.state.quest=2;}this.toast('Победа над слизнем · +22 опыта · +5 ◈');}this.updateQuest();this.renderHUD();this.save();}
 gainXP(n){this.state.xp+=n;while(this.state.xp>=this.state.level*100){this.state.xp-=this.state.level*100;this.state.level++;this.state.hp=this.stats.hp;this.state.mp=this.stats.mp;this.toast('Новый уровень: '+this.state.level+'!');}}
 floatText(text,pos){const el=document.createElement('div');el.className='damage-float';el.textContent=text;document.body.appendChild(el);const v=pos.clone();v.y+=1.5;v.project(this.camera);el.style.left=((v.x*.5+.5)*innerWidth)+'px';el.style.top=((-v.y*.5+.5)*innerHeight)+'px';setTimeout(()=>el.remove(),650);}
 toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(this.toastTimer);this.toastTimer=setTimeout(()=>t.classList.remove('show'),2500);}
 updateQuest(){const q=this.state.quest||0;$('quest-title').textContent=q===0?'Голос у древнего моста':q===1?'Очистить долину':q===2?'Возвращение к Элиану':q===3?'Страж запечатанных врат':q===4?'Последний разговор':'Долина спасена';$('quest-copy').textContent=q===0?'Найди хранителя Элиана возле древних руин.':q===1?'Победи эфирных слизней: '+Math.min(3,this.state.questKills||0)+' / 3.':q===2?'Вернись к хранителю и получи награду.':q===3?'Отыщи и победи Стража врат у восточных руин.':q===4?'Вернись к Элиану за последней наградой.':'Основная история первой долины завершена.';$('quest-fill').style.width=(q===0?0:q===1?Math.min(100,(this.state.questKills||0)/3*100):q===2?85:q===3?98:100)+'%';}
 renderHUD(){const hp=this.state.hp??this.stats.hp,mp=this.state.mp??this.stats.mp;$('hero-name').textContent=this.state.name||CLASSES[this.classId].name;$('hero-level').textContent='Ур. '+this.state.level;$('hp-fill').style.width=hp/this.stats.hp*100+'%';$('mp-fill').style.width=mp/this.stats.mp*100+'%';$('hp-text').textContent=Math.round(hp)+' / '+this.stats.hp+' HP';$('mp-text').textContent=Math.round(mp)+' / '+this.stats.mp+' MP';$('xp-fill').style.width=this.state.xp/(this.state.level*100)*100+'%';$('gold').textContent=this.state.gold;}
 openPanel(type){this.panel=type;$('panel').classList.remove('hidden');const c=$('panel-content');const inv=this.state.inventory;
  if(type==='character')c.innerHTML=`<h2>Персонаж</h2><p>${CLASSES[this.classId].name} · Уровень ${this.state.level}</p><div class="stat-grid"><div class="stat">❤ ${this.stats.hp}<span>Здоровье</span></div><div class="stat">✧ ${this.stats.mp}<span>Эфир</span></div><div class="stat">⚔ ${this.stats.damage}<span>Сила атаки</span></div><div class="stat">⬡ ${this.stats.def}<span>Защита</span></div></div><h3>Путь героя</h3><p>Опыт: ${this.state.xp} / ${this.state.level*100}. Побеждено существ: ${this.state.kills}.</p>`;
  if(type==='inventory')c.innerHTML=`<h2>Сумка</h2><p>Золото: ◈ ${this.state.gold}</p><div class="item-grid">${Object.entries(inv).length?Object.entries(inv).map(([k,v])=>'<div class="item">✦ '+k+'<small>Количество: '+v+'</small></div>').join(''):'<div class="item">Пока пусто<small>Собирай ресурсы в долине.</small></div>'}</div><h3>Полевое ремесло</h3><div class="item"><b>Эфирное зелье</b><small>2 Лунная трава + 1 Кристалл эфира · восстанавливает 45 HP</small><button id="craft-potion">Создать</button></div><div class="item"><b>Настой эфира</b><small>1 Лунная трава + 2 Кристалл эфира · восстанавливает 35 MP</small><button id="craft-mana">Создать</button></div>`;
  if(type==='fairy')c.innerHTML=`<h2>Спутник: Искра</h2><p>Маленькая эфирная фея сопровождает тебя в путешествии. Её свет поддерживает героя в трудные моменты.</p><div class="stat-grid"><div class="stat">✧ Эфирное сияние<span>Умение поддержки</span></div><div class="stat">◈ ${this.fairyCooldown>0?Math.ceil(this.fairyCooldown)+' сек.':'Готово'}<span>Перезарядка</span></div></div><p>Восстанавливает часть здоровья и эфира. Перезарядка — 18 секунд.</p><button id="fairy-support" class="panel-action">Использовать помощь феи (F)</button>`;
  if(type==='fairy')$('fairy-support').onclick=()=>{this.useFairy();this.openPanel('fairy');};
  if(type==='journal')c.innerHTML=`<h2>Журнал приключений</h2><h3>Голос у древнего моста</h3><p>${$('quest-copy').textContent}</p><p>Хранитель Элиан просит очистить Изумрудную долину от эфирных слизней. После этого он расскажет о древних вратах.</p><h3>Заметки</h3><p>Лунную траву и кристаллы эфира можно собирать по всей долине. Они нужны для приготовления припасов.</p>`;
  if(type==='map')c.innerHTML=`<h2>Карта мира</h2><div class="map-card"><div class="map-river"></div><div class="map-player">▲</div><span class="map-town">Древние руины</span><span class="map-you">Ты</span></div><p>Изумрудная долина · исследовано частично.</p><p>Затонувший лес — врата пока запечатаны.</p>`;
  if(type==='inventory'){const a=$('craft-potion'),b=$('craft-mana');a.onclick=()=>this.craft('potion');b.onclick=()=>this.craft('mana');}
 }
 craft(which){const inv=this.state.inventory,herb=inv['Лунная трава']||0,crystal=inv['Кристалл эфира']||0;if(which==='potion'&&herb>=2&&crystal>=1){inv['Лунная трава']-=2;inv['Кристалл эфира']--;this.state.hp=Math.min(this.stats.hp,this.state.hp+45);this.toast('Эфирное зелье приготовлено: +45 HP');}else if(which==='mana'&&herb>=1&&crystal>=2){inv['Лунная трава']--;inv['Кристалл эфира']-=2;this.state.mp=Math.min(this.stats.mp,this.state.mp+35);this.toast('Настой эфира приготовлен: +35 MP');}else this.toast('Не хватает материалов');this.openPanel('inventory');this.renderHUD();this.save();}
 respawnHero(){this.state.gold=Math.max(0,this.state.gold-10);this.state.hp=this.stats.hp;this.state.mp=this.stats.mp;this.hero.position.set(0,0,7);this.hitCooldown=2;this.toast('Ты вернулся к древнему мосту. Потеряно 10 ◈.');this.renderHUD();this.save();}
 useFairy(){
  if(this.fairyCooldown>0){this.toast('Фея ещё восстанавливает силы: '+Math.ceil(this.fairyCooldown)+' сек.');return;}
  const hp=Math.min(Math.round(this.stats.hp*.22),this.stats.hp-this.state.hp);
  const mp=Math.min(Math.round(this.stats.mp*.15),this.stats.mp-this.state.mp);
  if(hp<=0&&mp<=0){this.toast('Твои силы уже полностью восстановлены');return;}
  this.state.hp=Math.min(this.stats.hp,this.state.hp+Math.round(this.stats.hp*.22));
  this.state.mp=Math.min(this.stats.mp,this.state.mp+Math.round(this.stats.mp*.15));
  this.fairyCooldown=18;this.spawnCombatEffect(this.hero.position,0x9df6e6,1.35);
  this.toast('Искра делится эфиром: +'+hp+' HP · +'+mp+' MP');this.renderHUD();this.save();
 }
 update(dt,t){
  this.moveHero(dt);
  this.fairyCooldown=Math.max(0,this.fairyCooldown-dt);
  if(this.fairy){
   const f=this.fairy.userData;f.phase+=dt*3.2;
   const side=this.yaw+1.35;
   const target=new THREE.Vector3(this.hero.position.x+Math.sin(side)*1.15,this.hero.position.y+1.65+Math.sin(f.phase)*.13,this.hero.position.z+Math.cos(side)*1.15);
   this.fairy.position.lerp(target,Math.min(1,dt*4.5));
   this.fairy.rotation.y+=dt*.7;
   f.wings[0].rotation.z=Math.sin(f.phase*2.4)*.42-.22;
   f.wings[1].rotation.z=-Math.sin(f.phase*2.4)*.42+.22;
   f.halo.rotation.z+=dt*.9;
   f.petals.forEach((p,i)=>{p.rotation.y+=dt*(.45+i*.05);});
  }this.near=this.nearest();const box=$('interaction');
  if(this.near){box.classList.remove('hidden');$('interaction-title').textContent=this.near.name;$('interaction-copy').textContent=this.near.hint+' · E';}else box.classList.add('hidden');
  for(const e of this.world.enemies){
   if(!e.alive){if(e.boss)continue;e.respawn-=dt;if(e.respawn<=0){e.alive=true;e.hp=e.maxHp;e.group.visible=true;e.attackState='idle';if(e.telegraph)e.telegraph.visible=false;}continue;}
   if(e.dormant)continue;
   const dx=this.hero.position.x-e.group.position.x,dz=this.hero.position.z-e.group.position.z,d=Math.hypot(dx,dz);
   const attackRange=e.boss?3.15:2.05;
   if(e.attackState==='windup'){
    e.windup-=dt;
    if(e.telegraph){const pulse=1+Math.sin(t*.025)*.07;e.telegraph.scale.setScalar(pulse);e.telegraph.material.opacity=.35+Math.sin(t*.02)*.2;}
    if(e.windup<=0){
     if(d<attackRange&&this.dodgeTime<=0&&this.hitCooldown<=0){
      this.hitCooldown=.65;this.state.hp=Math.max(0,this.state.hp-Math.max(2,e.damage-this.stats.def));
      this.spawnCombatEffect(this.hero.position,0xff8e85,.9);
      if(this.state.hp<=0)this.respawnHero();this.renderHUD();
     }else if(d>=attackRange)this.toast('Атака противника промахнулась');
     if(e.telegraph)e.telegraph.visible=false;e.attackState='recover';e.attackTimer=e.boss?.95:.85;
    }
   }else if(e.attackState==='recover'){
    e.attackTimer-=dt;if(e.attackTimer<=0)e.attackState='idle';
   }else{
    if(d<10&&d>attackRange*.82){e.group.position.x+=dx/d*dt*(e.boss?1.15:1.7);e.group.position.z+=dz/d*dt*(e.boss?1.15:1.7);e.group.rotation.y=Math.atan2(dx,dz);}
    if(d<attackRange+0.35){e.attackTimer-=dt;if(e.attackTimer<=0){e.attackState='windup';e.windup=e.boss?1.05:.68;if(e.telegraph)e.telegraph.visible=true;}}
   }
   e.group.position.y=.04+Math.sin(t*.004+(e.x||0))*.08;
   if(e.boss&&e.group.userData.weapon){const weapon=e.group.userData.weapon;const angle=e.attackState==='windup'?-1.12:e.attackState==='recover'?.62:-.22;weapon.rotation.z+=(angle-weapon.rotation.z)*Math.min(1,dt*10);}
   else if(e.body){const pulse=Math.sin(t*.009+(e.x||0))*.045+(e.attackState==='windup'?.09:0);e.body.scale.y=.82-pulse;e.body.scale.x=1.05+pulse*.45;}
  }
  for(const o of this.world.interactables)if(o.object?.userData.float)o.object.rotation.y+=dt*.5;
  this.updateEffects(dt);this.attackCd=Math.max(0,this.attackCd-dt);this.skillCd=Math.max(0,this.skillCd-dt);
 }
 animate(now){if(!this.running)return;const dt=Math.min(.04,(now-this.last)/1000);this.last=now;this.update(dt,now);
  const p=this.hero.position;const target=new THREE.Vector3(p.x+Math.sin(this.yaw)*11,5.8+this.pitch*5,p.z+Math.cos(this.yaw)*11);this.camera.position.lerp(target,.12);this.camera.lookAt(p.x,p.y+1.15,p.z);
  this.renderer.render(this.scene,this.camera);if(now%500<35)this.save();requestAnimationFrame(this.animate);
 }
}
