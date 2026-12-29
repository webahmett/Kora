import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const canvas = $("koraGameCanvas");
  if (!canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9cbe0);
  scene.fog = new THREE.Fog(0xb9cbe0, 28, 125);
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 220);
  camera.position.set(0, 4.6, 8.8);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  const clock = new THREE.Clock();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  scene.add(new THREE.HemisphereLight(0xeaf3ff, 0x65758a, 2.1));
  const sun = new THREE.DirectionalLight(0xfff2dc, 2.5);
  sun.position.set(-8, 16, 10);
  sun.castShadow = false;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const mat = (color, roughness = 0.78, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const mats = {
    grass: mat(0x8fae9a), road: mat(0x333d4c, .92), line: mat(0xf1f3f6),
    blue: mat(0x365b91, .42, .12), white: mat(0xf5f7fb, .38),
    dark: mat(0x202b3a, .55), skin: mat(0xd8a77e), gold: mat(0xf0bb5a),
    red: mat(0xd75a63), green: mat(0x4e9b7a), cone: mat(0xf08a4b)
  };
  const box = (w,h,d,material,x=0,y=0,z=0,parent=scene) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material);
    mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  };
  const sphere = (r,material,x,y,z,parent=scene) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r,18,14),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
  };
  const cylinder = (rt,rb,h,material,x,y,z,parent=scene) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,18),material);
    mesh.position.set(x,y,z); mesh.castShadow=true; parent.add(mesh); return mesh;
  };

  const world = new THREE.Group(); scene.add(world);
  const player = new THREE.Group(); scene.add(player);
  let avatarModel, kartModel, activeMode = "kart", running = false, paused = false;
  let elapsed = 0, score = 0, speed = 0, lane = 0, jumpY = 0, jumpV = 0, distance = 0, hits = 0;
  let obstacles = [], decorations = [], lastSpawn = 0, memoryDeck = [], memoryOpen = [], memoryMatches = 0, memoryMoves = 0, memoryLock = false;
  const keys = new Set();
  const bests = readBests();

  function readBests(){ try{return JSON.parse(localStorage.getItem("kora.arcade.bests.v1")||"{}")}catch(_){return {}} }
  function saveBest(){
    const key = activeMode === "memory" ? "memory" : activeMode;
    if(score > (bests[key]||0)){ bests[key]=score; try{localStorage.setItem("kora.arcade.bests.v1",JSON.stringify(bests))}catch(_){} }
    $("arcadeBest").textContent = String(bests[key]||0);
  }
  function setScore(v){ score=Math.max(0,Math.floor(v)); $("arcadeScore").textContent=String(score); }
  function setTime(){ const t=Math.floor(elapsed); $("arcadeTimer").textContent=String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0"); }

  function clearWorld(){
    while(world.children.length){const obj=world.children.pop();obj.traverse?.(n=>{if(n.geometry)n.geometry.dispose()});}
    obstacles=[]; decorations=[];
  }
  function makeAvatar(){
    const g=new THREE.Group();
    const torso= new THREE.Mesh(new THREE.CapsuleGeometry(.36,.62,5,10),mats.blue); torso.position.y=1.05; torso.castShadow=true;g.add(torso);
    const head=sphere(.31,mats.skin,0,1.72,0,g);
    const hair=sphere(.32,mats.dark,0,1.88,-.035,g); hair.scale.set(1,.56,1);
    const legL=box(.19,.62,.2,mats.dark,-.19,.38,0,g),legR=box(.19,.62,.2,mats.dark,.19,.38,0,g);
    const armL=box(.16,.58,.18,mats.skin,-.46,1.06,0,g),armR=box(.16,.58,.18,mats.skin,.46,1.06,0,g);
    g.userData.limbs=[legL,legR,armL,armR];return g;
  }
  function makeKart(){
    const g=new THREE.Group();
    box(1.55,.34,2.25,mats.red,0,.48,0,g);
    box(1.12,.24,.75,mats.blue,0,.73,-.35,g);
    box(.92,.12,.3,mats.gold,0,.82,-.93,g);
    box(1.48,.14,.24,mats.dark,0,.3,1.02,g);
    for(const x of [-.78,.78])for(const z of [-.7,.72]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.19,20),mats.dark);
      wheel.rotation.z=Math.PI/2;wheel.position.set(x,.31,z);wheel.castShadow=true;g.add(wheel);
    }
    const driver=makeAvatar();driver.scale.set(.72,.72,.72);driver.position.set(0,.42,.12);g.add(driver);
    return g;
  }
  function buildScenery(mode){
    clearWorld();
    const floor=box(180,.2,220,mats.grass,0,-.18,-65,world);
    if(mode==="kart"){
      box(12,.12,190,mats.road,0,-.04,-72,world);
      for(let z=12;z>-170;z-=8){box(.12,.015,3.2,mats.line,0,.03,z,world)}
      for(let side of [-1,1]){
        box(.28,.35,190,mats.white,side*6.15,.12,-72,world);
        for(let z=8;z>-170;z-=12){
          box(.55,.45,.65,side===-1?mats.red:mats.blue,side*6.65,.18,z,world);
        }
      }
      for(let z=0;z>-170;z-=18){
        for(let side of [-1,1]){
          const h=3+Math.random()*5;
          const building=box(4,h,5,mat([0x8c9db5,0xa9b4c3,0x71869e,0xc5ced8][Math.floor(Math.random()*4)]),side*(11+Math.random()*4),h/2,z-10,world);
          box(4.1,.12,5.1,mats.blue,building.position.x,h+.04,z-10,world);
        }
      }
      // Finish arch at the end of the straight circuit.
      box(.35,4,.35,mats.blue,-5,2,-145,world);box(.35,4,.35,mats.blue,5,2,-145,world);box(10,.35,.35,mats.white,0,4,-145,world);
      for(let i=0;i<10;i++)box(1,.12,.38,i%2?mats.dark:mats.white,-4.5+i,-.0,-145,world);
      for(let z=-18;z>-125;z-=18){
        const cone=cylinder(.06,.32,.58,mats.cone,(Math.random()-.5)*4.6,.25,z,world);cone.rotation.x=.04;
      }
    }else{
      box(10,.12,210,mats.road,0,-.04,-78,world);
      for(let x of [-1.65,1.65])box(.06,.02,210,mats.gold,x,.04,-78,world);
      for(let z=-12;z>-190;z-=14){
        for(let side of [-1,1]){
          const trunk=cylinder(.18,.23,1.3,mat(0x725b4b),side*8,.65,z,world);
          const crown=sphere(1.05,mat(0x5b987b),side*8,1.9,z,world); crown.scale.set(1,1.25,1);
        }
      }
      for(let i=0;i<8;i++){
        const platform=box(2.5,.28,2.2,i%2?mats.blue:mats.gold,(i%3-1)*3,.4,-20-i*18,world);
        platform.userData.obstacle=true;
      }
    }
  }
  function makeObstacle(z){
    const g=new THREE.Group();
    const type=Math.random();
    if(type<.5){box(1.45,1.3,1.05,mats.red,0,.65,0,g);box(.8,.18,.1,mats.white,0,.85,.55,g)}
    else{cylinder(.15,.65,1.25,mats.cone,0,.62,0,g);box(.9,.12,.18,mats.white,0,.6,.22,g)}
    g.position.set((Math.floor(Math.random()*3)-1)*2.9,0,z);world.add(g);obstacles.push(g);
  }
  let gameFullscreenActive = false;
  async function enterGameOrientation(){
    const games=$("games");
    if(!games || !games.classList.contains("active")) return;
    document.documentElement.classList.add("kora-game-active");
    // Fullscreen is required by many mobile browsers before they allow orientation locking.
    try{
      if(!document.fullscreenElement && games.requestFullscreen){
        await games.requestFullscreen({navigationUI:"hide"});
        gameFullscreenActive=!!document.fullscreenElement;
      }
    }catch(_){/* Some browsers only allow orientation lock in an installed app. */}
    try{
      if(screen.orientation && typeof screen.orientation.lock==="function"){
        await screen.orientation.lock("landscape");
      }
    }catch(_){
      // Unsupported browsers can still be used by turning the device sideways.
    }
  }
  function leaveGameOrientation(){
    document.documentElement.classList.remove("kora-game-active");
    try{if(screen.orientation && typeof screen.orientation.unlock==="function")screen.orientation.unlock()}catch(_){}
    if(document.fullscreenElement && document.exitFullscreen){
      document.exitFullscreen().catch(()=>{});
    }
    gameFullscreenActive=false;
  }
  document.addEventListener("fullscreenchange",()=>{
    if(gameFullscreenActive && !document.fullscreenElement){
      gameFullscreenActive=false;
      document.documentElement.classList.remove("kora-game-active");
      try{screen.orientation?.unlock?.()}catch(_){}
      if(running){running=false;paused=true;$("arcadePause").textContent="▶ Devam"}
    }
  });
  const gamesSection=$("games");
  if(gamesSection){
    new MutationObserver(()=>{
      if(!gamesSection.classList.contains("active"))leaveGameOrientation();
    }).observe(gamesSection,{attributes:true,attributeFilter:["class"]});
  }
  $("arcadeExit")?.addEventListener("click",()=>{
    leaveGameOrientation();
    document.querySelector('[data-tab="home"]')?.click();
  });

  function resetMode(){
    leaveGameOrientation();
    running=false;paused=false;elapsed=0;setTime();setScore(0);speed=0;lane=0;jumpY=0;jumpV=0;distance=0;hits=0;lastSpawn=0;
    $("arcadeResult").classList.add("hidden");$("arcadeStart").classList.remove("hidden");$("arcadePause").textContent="Ⅱ Duraklat";
    $("memoryOverlay").classList.toggle("hidden",activeMode!=="memory");
    player.clear();player.position.set(0,0,0);player.rotation.set(0,0,0);
    if(avatarModel){avatarModel.traverse(n=>{if(n.geometry)n.geometry.dispose()});avatarModel=null}
    if(kartModel){kartModel.traverse(n=>{if(n.geometry)n.geometry.dispose()});kartModel=null}
    buildScenery(activeMode);
    if(activeMode==="kart"){kartModel=makeKart();player.add(kartModel);player.position.z=0;camera.position.set(0,4.7,9.4)}
    else{avatarModel=makeAvatar();player.add(avatarModel);camera.position.set(0,4.2,8.2)}
    camera.lookAt(0,1,-4);
    if(activeMode==="memory")initMemory();
    updateHud();
  }
  function updateHud(){
    $("arcadeScore").textContent=String(score);
    $("arcadeBest").textContent=String(bests[activeMode]||0);
    $("arcadeTimerWrap").classList.toggle("hidden",activeMode==="memory");
    $("touchControls").classList.toggle("hidden",activeMode==="memory");
    $("arcadePause").classList.toggle("hidden",activeMode==="memory");
    $("arcadeHelp").innerHTML=activeMode==="kart"?"Kontroller: <b>W / ↑</b> gaz · <b>A D / ← →</b> yön · <b>Boşluk</b> fren":activeMode==="rush"?"Kontroller: <b>A D / ← →</b> şerit değiştir · <b>W / ↑ / Boşluk</b> zıpla":"Kontroller: Kartlara dokunarak aynı sembolleri eşleştir.";
  }
  function chooseMode(mode){
    activeMode=mode;
    document.querySelectorAll(".arcade-tab").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
    const labels={
      kart:["KORA KART","Pistte yerini al ve yarışa başla.","🏎️","Pist seni bekliyor.","Üçüncü şahıs kamerayla sürüş yap. Ok tuşları veya WASD ile yön ver.","YARIŞI BAŞLAT"],
      rush:["KORA RUSH","Engelleri aş, parkurun sonuna ulaş.","🏃","Parkur başlıyor.","Üç şerit arasında hareket et, engellerden kaç ve zıplayarak ilerle.","KOŞUYA BAŞLA"],
      memory:["KORA MEMORY","Kartları eşleştir, hafızanı test et.","🧩","Eşleşmeleri bul.","16 kartın içindeki 8 sembol çiftini bul. Hamle sayını düşük tut.","OYNA"]
    }[mode];
    $("arcadeModeTitle").textContent=labels[0];$("arcadeModeSub").textContent=labels[1];$("arcadeStartIcon").textContent=labels[2];$("arcadeStartTitle").textContent=labels[3];$("arcadeStartText").textContent=labels[4];$("arcadeStartBtn").textContent=labels[5]+" →";
    resetMode();
  }
  function startGame(){
    void enterGameOrientation();
    if(activeMode==="memory"){$("arcadeStart").classList.add("hidden");return}
    resetRunState();running=true;paused=false;$("arcadeStart").classList.add("hidden");$("arcadeResult").classList.add("hidden");$("arcadePause").textContent="Ⅱ Duraklat";
  }
  function resetRunState(){elapsed=0;distance=0;speed=0;lane=0;jumpY=0;jumpV=0;hits=0;lastSpawn=0;setScore(0);obstacles.forEach(o=>world.remove(o));obstacles=[]}
  function finishRun(won){
    running=false;saveBest();$("arcadeResult").classList.remove("hidden");
    $("arcadeResultIcon").textContent=won?"🏆":"💫";
    $("arcadeResultTitle").textContent=won?"Parkuru tamamladın!":"Yarış sona erdi";
    $("arcadeResultText").textContent=activeMode==="kart"?(won?"Bitiş çizgisine ulaştın.":"Pistte turunu tamamla.")+" Skor: "+score:"Parkur skoru: "+score+" · Engeller: "+hits;
  }
  function initMemory(){
    const symbols=["🌙","⭐","🪐","🌿","🎧","💎","☁️","🦋"];
    memoryDeck=[...symbols,...symbols].sort(()=>Math.random()-.5).map((v,i)=>({v,i,open:false,done:false}));
    memoryOpen=[];memoryMatches=0;memoryMoves=0;memoryLock=false;
    $("memoryBoard").innerHTML="";$("memoryProgress").textContent="0 / 8 eşleşme";$("memoryMessage").textContent="Aynı sembolleri bul. En az hamleyle tamamla!";
    memoryDeck.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.className="memory-card";b.textContent="✦";b.setAttribute("aria-label","Kapalı kart");b.addEventListener("click",()=>flipMemory(i,b));$("memoryBoard").append(b)});
  }
  function flipMemory(i,button){
    const card=memoryDeck[i];if(memoryLock||card.open||card.done)return;
    card.open=true;button.classList.add("revealed");button.textContent=card.v;button.setAttribute("aria-label",card.v);memoryOpen.push(i);
    if(memoryOpen.length===2){
      memoryMoves++;memoryLock=true;
      const [a,b]=memoryOpen;
      if(memoryDeck[a].v===memoryDeck[b].v){
        memoryDeck[a].done=memoryDeck[b].done=true;
        [a,b].forEach(n=>$("memoryBoard").children[n].classList.add("matched"));
        memoryMatches++;memoryOpen=[];memoryLock=false;
        $("memoryProgress").textContent=memoryMatches+" / 8 eşleşme";
        $("memoryMessage").textContent="Eşleşme! Harika gidiyorsun. · "+memoryMoves+" hamle";
        setScore(memoryMatches*100+Math.max(0,800-memoryMoves*10));
        if(memoryMatches===8){saveBest();$("memoryMessage").textContent="Tebrikler! "+memoryMoves+" hamlede tamamladın. Skor: "+score;$("arcadeResultIcon").textContent="🧠";$("arcadeResultTitle").textContent="Hafızan güçlü!";$("arcadeResultText").textContent=memoryMoves+" hamlede 8 çift buldun.";$("arcadeResult").classList.remove("hidden")}
      }else{
        $("memoryMessage").textContent="Bu kez olmadı. Tekrar dene!";
        setTimeout(()=>{[a,b].forEach(n=>{memoryDeck[n].open=false;const el=$("memoryBoard").children[n];el.classList.remove("revealed");el.textContent="✦";el.setAttribute("aria-label","Kapalı kart")});memoryOpen=[];memoryLock=false},850);
      }
    }
  }
  function moveLeft(){const limit=activeMode==="kart"?4.5:1;lane=Math.max(-limit,lane-(activeMode==="kart"?1.8:1))}
  function moveRight(){const limit=activeMode==="kart"?4.5:1;lane=Math.min(limit,lane+(activeMode==="kart"?1.8:1))}
  function jump(){if(activeMode==="rush"&&jumpY<.05)jumpV=8.8}
  function bindControls(){
    window.addEventListener("keydown",e=>{
      if (!$("games").classList.contains("active") || e.target.closest("input,textarea,select,[contenteditable=true]")) return;
      const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();keys.add(k);
      if(k==="arrowleft"||k==="a")moveLeft();if(k==="arrowright"||k==="d")moveRight();if(k===" "||k==="w"||k==="arrowup")jump();
    });
    window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
    document.querySelectorAll("[data-control]").forEach(btn=>{
      const action=btn.dataset.control;
      const down=e=>{e.preventDefault();if(action==="left")moveLeft();if(action==="right")moveRight();if(action==="jump")jump();if(action==="accelerate")keys.add("arrowup")};
      const up=()=>{if(action==="accelerate")keys.delete("arrowup")};
      btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);
    });
  }
  bindControls();
  document.querySelectorAll(".arcade-tab").forEach(b=>b.addEventListener("click",()=>chooseMode(b.dataset.mode)));
  $("arcadeStartBtn").addEventListener("click",startGame);
  $("arcadeAgain").addEventListener("click",()=>{resetMode();startGame()});
  $("arcadeReset").addEventListener("click",()=>{resetMode()});
  $("arcadePause").addEventListener("click",()=>{if(activeMode==="memory")return;if(!running){if(paused){paused=false;running=true;$("arcadePause").textContent="Ⅱ Duraklat"}return}paused=true;running=false;$("arcadePause").textContent="▶ Devam"});
  window.addEventListener("blur",()=>{keys.clear();if(running){running=false;paused=true;$("arcadePause").textContent="▶ Devam"}});
  function resize(){
    const w=canvas.clientWidth||640,h=canvas.clientHeight||400;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);resize();

  function animate(){
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),0.033);
    if(running&&!paused){
      elapsed+=dt;setTime();
      if(activeMode==="kart"){
        const accelerating=keys.has("arrowup")||keys.has("w");
        speed=THREE.MathUtils.damp(speed,accelerating?18:7,4.8,dt);
        lane=THREE.MathUtils.clamp(lane,-4.5,4.5);
        distance+=speed*dt;player.position.x=THREE.MathUtils.damp(player.position.x,lane,9,dt);player.position.z=0;
        // Keep the kart on the moving straight track while scrolling scenery toward it.
        world.position.z=distance%180;
        if(kartModel)kartModel.rotation.z=THREE.MathUtils.damp(kartModel.rotation.z,-(lane-player.position.x)*.1,.2,dt);
        setScore(distance*3);
        if(distance>=145)finishRun(true);
      }else{
        elapsed+=0;
        distance+=dt*13;
        player.position.x=THREE.MathUtils.damp(player.position.x,lane*2.9,9,dt);
        jumpV-=20*dt;jumpY=Math.max(0,jumpY+jumpV*dt);if(jumpY===0)jumpV=0;
        player.position.y=jumpY;
        if(avatarModel){const limbs=avatarModel.userData.limbs;limbs[0].rotation.x=Math.sin(elapsed*13)*.55;limbs[1].rotation.x=-Math.sin(elapsed*13)*.55;limbs[2].rotation.x=-Math.sin(elapsed*13)*.42;limbs[3].rotation.x=Math.sin(elapsed*13)*.42}
        lastSpawn+=dt;
        if(lastSpawn>1.12){lastSpawn=0;makeObstacle(-115)}
        obstacles.forEach(o=>{
          o.position.z+=dt*19;
          if(o.position.z>-.2&&!o.userData.counted){
            o.userData.counted=true;
            if(Math.abs(o.position.x-player.position.x)<1.5&&jumpY<.85){hits++;setScore(score-35);o.userData.hit=true}
            else setScore(score+100);
          }
        });
        obstacles=obstacles.filter(o=>{if(o.position.z>12){world.remove(o);return false}return true});
        if(distance>115){finishRun(true)}
      }
      camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*.48,5.5,dt);
      camera.lookAt(player.position.x*.35,1.15,-5);
    }
    if($("games").classList.contains("active")) renderer.render(scene,camera);
  }
  chooseMode("kart");animate();
})();