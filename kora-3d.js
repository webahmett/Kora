import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  "use strict";
  const host = document.querySelector("#worlds .city");
  if (!host || host.dataset.kora3dReady) return;
  host.dataset.kora3dReady = "1";
  host.classList.add("kora-3d-city");
  host.innerHTML = '<canvas id="koraCity3D" aria-label="Gezilebilir Kora City 3D dünyası"></canvas><div class="world3d-hud"><div class="world3d-title"><b>KORA CITY</b><span>● CANLI 3D DÜNYA</span></div><div class="world3d-location" id="world3dLocation">Merkez Meydanı</div><button type="button" class="world3d-task-button" id="world3dTaskButton">📋 Şehir görevleri</button><label class="world3d-character">HAZIR KARAKTER <select id="world3dCharacter" aria-label="Hazır karakter seç"><option value="0">Mavi Gezgin</option><option value="1">Pembe Kaykaycı</option><option value="2">Yeşil Kaşif</option><option value="3">Altın Sprinter</option></select></label><div class="world3d-help">WASD / ok tuşlarıyla yürü · Sürükleyerek kamerayı çevir · Noktalara dokun</div><div class="world3d-controls"><button data-world-control="forward">↑</button><div><button data-world-control="left">←</button><button data-world-control="back">↓</button><button data-world-control="right">→</button></div></div></div><div id="missionWorldPanel" class="hidden"><div id="missionWorldMount"></div></div></div>';
  const missionCenter=document.getElementById("missionCenter");\n  const missionMount=document.getElementById("missionWorldMount");\n  const missionPanel=document.getElementById("missionWorldPanel");\n  const taskButton=document.getElementById("world3dTaskButton");\n  if(missionCenter&&missionMount)missionMount.appendChild(missionCenter);\n  const toggleMissions=(force)=>{if(!missionPanel)return;const open=typeof force==="boolean"?force:missionPanel.classList.contains("hidden");missionPanel.classList.toggle("hidden",!open);taskButton?.classList.toggle("active",open)};\n  taskButton?.addEventListener("click",()=>toggleMissions());\n  const canvas = document.getElementById("koraCity3D");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb7c9dc);
  scene.fog = new THREE.Fog(0xb7c9dc, 42, 150);
  const camera = new THREE.PerspectiveCamera(58, 1, .1, 260);
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  scene.add(new THREE.HemisphereLight(0xeaf3ff,0x71836f,2.15));
  const sun = new THREE.DirectionalLight(0xfff0d8,2.5);
  sun.position.set(-24,42,18); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
  const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const M={grass:mat(0x83a88e),road:mat(0x424c5a),side:mat(0xd7dce0),white:mat(0xf6f5ef),blue:mat(0x385b8e,.42,.1),blue2:mat(0x7894ba),glass:mat(0x91b9d0,.25,.2),dark:mat(0x293546),skin:mat(0xd7a47d),gold:mat(0xe5b75f),green:mat(0x4c866b),pink:mat(0xd99ca8),red:mat(0xc96a68),wood:mat(0x87664f),roof:mat(0x4a5b72)};
  const box=(w,h,d,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
  const sphere=(r,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
  const cyl=(a,b,h,m,x,y,z,p=scene)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,18),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
  const ground=box(220,.5,220,M.grass,0,-.35,0);
  // City blocks and a cross-shaped road network.
  box(17,.08,210,M.road,0,-.05,0); box(210,.08,17,M.road,0,-.045,0);
  for(let z=-100;z<110;z+=7){box(.16,.025,2.8,M.side,0,.02,z)}
  for(let x=-100;x<110;x+=7){box(2.8,.025,.16,M.side,x,.02,0)}
  // Sidewalk edges and plazas.
  box(23,.12,23,M.side,-43,.02,-42); box(23,.12,23,M.side,43,.02,-42);
  box(23,.12,23,M.side,-43,.02,42); box(23,.12,23,M.side,43,.02,42);
  // Landmark buildings with windows.
  function building(x,z,w,d,h,color,label){
    const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
    box(w,h,d,mat(color,.72),0,h/2,0,g);
    box(w+1,.65,d+1,M.roof,0,h+.25,0,g);
    const floors=Math.max(2,Math.floor(h/2.4));
    for(let f=0;f<floors;f++)for(let col=0;col<Math.max(2,Math.floor(w/2.2));col++){
      const xx=-w/2+1.2+col*(w-2.4)/Math.max(1,Math.floor(w/2.2)-1);
      box(.82,1.05,.06,M.glass,xx,1.4+f*2.2,d/2+.035,g);
      box(.82,1.05,.06,M.glass,xx,1.4+f*2.2,-d/2-.035,g);
    }
    box(w*.48,.45,.22,M.blue,0,h+.65,d/2+.14,g);
    g.userData.label=label; return g;
  }
  building(-27,-30,13,12,12,0xd5dce7,"Kora Merkezi");
  building(28,-30,14,13,17,0xd4c9b9,"Sohbet Salonu");
  building(-28,30,14,13,9,0xc5d8cf,"Keşif Bahçesi");
  building(29,30,14,13,13,0xd8c6c8,"Avatar Stüdyosu");
  building(-66,-4,16,18,20,0xc0ccd9,"Konut Bölgesi");
  building(66,4,17,18,23,0xc6d1df,"Görev Merkezi");
  // Trees, street lamps, benches, water feature.
  for(let x=-82;x<=82;x+=14)for(let z=-82;z<=82;z+=28){
    if(Math.abs(x)<16||Math.abs(z)<16)continue;
    cyl(.22,.32,1.8,M.wood,x,.9,z);const crown=sphere(1.45,M.green,x,2.55,z);crown.scale.set(1,1.25,1);
  }
  for(let x=-9;x<=9;x+=18)for(let z=-9;z<=9;z+=18){
    cyl(.16,.16,5,M.dark,x,2.5,z);sphere(.48,M.gold,x,5.1,z);
  }
  cyl(5,5,.5,M.blue,0,.32,0);cyl(3.8,3.8,.18,M.glass,0,.68,0);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(3,.25,.45,M.wood,Math.cos(a)*8,.35,Math.sin(a)*8).rotation.y=-a}
  // Small parked vehicles in the neighborhood.
  function car(x,z,color){
    const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
    box(2.2,.65,4,mat(color,.35,.15),0,.72,0,g);box(1.7,.75,1.8,M.glass,0,1.35,-.25,g);
    for(const xx of [-1.12,1.12])for(const zz of [-1.25,1.25]){const w=cyl(.42,.42,.22,M.dark,xx,.45,zz,g);w.rotation.z=Math.PI/2}
    return g;
  }
  car(-10,13,0x567da9);car(10,-13,0xd4a36a);car(49,10,0x789a8a);
  // Four ready-made 3D characters; no custom avatar model is used in the city.
  const player=new THREE.Group();scene.add(player);
  const limbs=[];
  const presets=[
    {name:"Mavi Gezgin",top:0x385b8e,bottom:0x293546,skin:0xd7a47d,hair:0x293546,style:"hair"},
    {name:"Pembe Kaykaycı",top:0xd58da8,bottom:0x34475d,skin:0x9a674d,hair:0x302a32,style:"cap"},
    {name:"Yeşil Kaşif",top:0x4c866b,bottom:0x5d5548,skin:0xf0c59d,hair:0x704b32,style:"hair"},
    {name:"Altın Sprinter",top:0xd4a84e,bottom:0x35445d,skin:0xb77c5b,hair:0x252b36,style:"band"}
  ];
  function buildReadyCharacter(index){
    while(player.children.length){const child=player.children.pop();if(child.geometry)child.geometry.dispose()}
    limbs.length=0;
    const p=presets[index]||presets[0],top=mat(p.top,.55),bottom=mat(p.bottom,.72),skin=mat(p.skin),hairMat=mat(p.hair);
    const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.72,5,12),top);torso.position.y=1.28;torso.castShadow=true;player.add(torso);
    sphere(.36,skin,0,2.05,0,player);
    if(p.style==="cap"){const cap=sphere(.38,top,0,2.29,-.01,player);cap.scale.set(1,.34,1);box(.48,.07,.27,top,0,2.2,.2,player)}
    else if(p.style==="band"){const band=new THREE.Mesh(new THREE.TorusGeometry(.34,.075,8,24),M.gold);band.position.set(0,2.15,0);player.add(band)}
    else {const hair=sphere(.37,hairMat,0,2.2,-.04,player);hair.scale.set(1,.55,1)}
    for(const x of [-.22,.22]){const leg=box(.2,.7,.23,bottom,x,.43,0,player);limbs.push(leg)}
    for(const x of [-.5,.5]){const arm=box(.17,.62,.19,skin,x,1.3,0,player);limbs.push(arm)}
    const shoes=mat(0xf1f1ec);
    for(const x of [-.22,.22])box(.25,.13,.36,shoes,x,.08,.08,player);
    const name=document.getElementById("world3dCharacter");
    if(name)name.value=String(index);
  }
  buildReadyCharacter(0);
  const characterPicker=document.getElementById("world3dCharacter");
  if(characterPicker)characterPicker.addEventListener("change",()=>buildReadyCharacter(Number(characterPicker.value)));
  // Bedüş the white cat follows the avatar.
  const cat=new THREE.Group();scene.add(cat);
  sphere(.38,M.white,0,.38,0,cat);sphere(.27,M.white,0,.75,-.04,cat);
  for(const x of [-.17,.17]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.12,.28,12),M.white);ear.position.set(x,.99,-.02);cat.add(ear)}
  sphere(.045,M.dark,-.1,.78,.2,cat);sphere(.045,M.dark,.1,.78,.2,cat);
  // Mission/location markers.
  const spots=[
    {name:"Kora Merkezi",x:-27,z:-30,tab:"life",desc:"Şehir görevlerini gör"},
    {name:"Sohbet Salonu",x:28,z:-30,tab:"chat",desc:"Sohbet alanına geç"},
    {name:"Keşif Bahçesi",x:-28,z:30,tab:"life",desc:"Doğayı keşfet"},
    {name:"Avatar Stüdyosu",x:29,z:30,tab:"profile",desc:"Avatarını düzenle"},
    {name:"Oyun Meydanı",x:0,z:-62,tab:"games",desc:"Üç oyundan birini seç"},
    {name:"Konut Bölgesi",x:-66,z:-4,tab:"life",desc:"Ev ve yaşam alanları"},
    {name:"Görev Merkezi",x:66,z:4,tab:"life",desc:"Şehir görevlerini burada al",task:true}
  ];
  const markers=[];
  spots.forEach((s,i)=>{
    const g=new THREE.Group();g.position.set(s.x,0,s.z);scene.add(g);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.07,8,32),i%2?M.gold:M.blue2);ring.rotation.x=Math.PI/2;ring.position.y=.18;g.add(ring);
    const orb=sphere(.3,M.gold,0,1.7,0,g);const stem=cyl(.035,.035,1.15,M.white,0,.85,0,g);
    const hit=new THREE.Mesh(new THREE.CylinderGeometry(2.1,2.1,4,16),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.y=1.5;g.add(hit);hit.userData.spot=s;markers.push(hit);
  });
  const keys=new Set();let heading=0,camYaw=0,drag=false,lastX=0,lastY=0,camPitch=.22,walk=0;
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function activateSpot(s){const el=document.getElementById("world3dLocation");if(el)el.textContent=s.name+" · "+s.desc;if(s.task){toggleMissions(true);return}const btn=document.querySelector('[data-tab="'+s.tab+'"]');if(btn)btn.click()}
  canvas.addEventListener("pointerdown",e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;camYaw-=dx*.004;camPitch=THREE.MathUtils.clamp(camPitch+dy*.002,-.05,.7)});
  canvas.addEventListener("pointerup",e=>{if(!drag)return;drag=false;pointer.x=e.offsetX/canvas.clientWidth*2-1;pointer.y=-(e.offsetY/canvas.clientHeight)*2+1;ray.setFromCamera(pointer,camera);const found=ray.intersectObjects(markers,false)[0];if(found)activateSpot(found.object.userData.spot)});
  window.addEventListener("keydown",e=>{if(!document.querySelector("#worlds")?.classList.contains("active"))return;if(e.target.closest("input,textarea,button"))return;const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k)){keys.add(k);e.preventDefault()}});
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  document.querySelectorAll("[data-world-control]").forEach(b=>{const k={forward:"w",back:"s",left:"a",right:"d"}[b.dataset.worldControl];b.addEventListener("pointerdown",e=>{e.preventDefault();keys.add(k)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
  const tabObserver=new MutationObserver(()=>{if(document.querySelector("#worlds")?.classList.contains("active"))resize()});
  tabObserver.observe(document.querySelector("#worlds"),{attributes:true,attributeFilter:["class"]});
  function resize(){const w=host.clientWidth||800,h=host.clientHeight||620;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
  new ResizeObserver(resize).observe(host);resize();
  const clock=new THREE.Clock();
  function frame(){
    requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.04);
    if(document.querySelector("#worlds")?.classList.contains("active")){
      const forward=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0);
      const side=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0);
      const move=new THREE.Vector3(side,0,-forward);
      if(move.lengthSq()>0){move.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),heading);player.position.addScaledVector(move,dt*10);player.position.x=THREE.MathUtils.clamp(player.position.x,-95,95);player.position.z=THREE.MathUtils.clamp(player.position.z,-95,95);heading=Math.atan2(move.x,-move.z);walk+=dt*10;player.rotation.y=heading;limbs[0].rotation.x=Math.sin(walk)*.55;limbs[1].rotation.x=-Math.sin(walk)*.55;limbs[2].rotation.x=-Math.sin(walk)*.42;limbs[3].rotation.x=Math.sin(walk)*.42}
      cat.position.set(player.position.x+Math.sin(clock.elapsedTime*2)*.8,.0,player.position.z+1.7+Math.cos(clock.elapsedTime*2)*.5);
      cat.rotation.y=heading;
      const desired=new THREE.Vector3(player.position.x+Math.sin(camYaw)*10,5.2+camPitch*7,player.position.z+Math.cos(camYaw)*10);
      camera.position.lerp(desired,1-Math.exp(-dt*4));camera.lookAt(player.position.x,1.2,player.position.z);
      markers.forEach((m,i)=>{const d=player.position.distanceTo(m.parent.position);m.parent.children[1].position.y=1.65+Math.sin(clock.elapsedTime*2+i)*.18});
    }
    renderer.render(scene,camera);
  }
  frame();
})();